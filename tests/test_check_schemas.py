import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "scripts"))

import check_schemas  # noqa: E402


def schema(rel: str, **extra) -> str:
    return json.dumps({"$id": check_schemas.URL_BASE + rel, **extra}) + "\n"


class Repo:
    """A throwaway git repository with a main branch."""

    def __init__(self, tmp: str):
        self.root = Path(tmp)
        self.git("init", "-q", "-b", "main")
        self.git("config", "user.email", "test@example.com")
        self.git("config", "user.name", "Test")
        self.git("config", "commit.gpgsign", "false")

    def git(self, *args: str) -> None:
        subprocess.run(["git", *args], cwd=self.root, check=True, capture_output=True)

    def write(self, rel: str, text: str) -> None:
        path = self.root / check_schemas.SCHEMAS / rel
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf-8")

    def commit(self, message: str = "change") -> None:
        self.git("add", "-A")
        self.git("commit", "-q", "-m", message)


class ContentTest(unittest.TestCase):
    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self._tmp.cleanup)
        self.repo = Repo(self._tmp.name)

    def check(self):
        return check_schemas.check_content(self.repo.root)

    def test_valid_schemas_pass(self):
        self.repo.write("0.2/config", schema("0.2/config"))
        self.repo.write("config.yml", schema("config.yml"))
        self.assertEqual(self.check(), [])

    def test_no_schemas_fails(self):
        self.assertEqual(len(self.check()), 1)

    def test_invalid_json_fails(self):
        self.repo.write("0.2/config", "{not json")
        self.assertIn("not valid JSON", self.check()[0])

    def test_nan_and_infinity_fail(self):
        for constant in ("NaN", "Infinity", "-Infinity"):
            with self.subTest(constant=constant):
                self.repo.write("0.2/config", schema("0.2/config")[:-2] + f', "default": {constant}}}\n')
                problems = self.check()
                self.assertEqual(len(problems), 1)
                self.assertIn(f"{constant} is not JSON", problems[0])

    def test_non_object_fails(self):
        self.repo.write("0.2/config", "[]\n")
        self.assertIn("JSON object", self.check()[0])

    def test_id_must_match_the_path(self):
        self.repo.write("0.2/config", schema("0.3/config"))
        self.assertIn("expected 'https://intentional.foo/schemas/0.2/config'", self.check()[0])

    def test_missing_id_fails(self):
        self.repo.write("0.2/config", "{}\n")
        self.assertEqual(len(self.check()), 1)


class SymlinkTest(unittest.TestCase):
    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self._tmp.cleanup)
        self.repo = Repo(self._tmp.name)
        self.repo.write("0.2/config", schema("0.2/config"))
        self.outside = self.repo.root / "outside"
        self.outside.mkdir()
        (self.outside / "config").write_text(schema("0.3/config"), encoding="utf-8")

    def check(self):
        return check_schemas.check_content(self.repo.root)

    def test_a_file_symlink_fails(self):
        (self.repo.root / check_schemas.SCHEMAS / "0.2" / "init-plan").symlink_to(self.outside / "config")
        problems = self.check()
        self.assertEqual(len(problems), 1)
        self.assertIn("public/schemas/0.2/init-plan: a symlink", problems[0])

    def test_a_directory_symlink_fails(self):
        (self.repo.root / check_schemas.SCHEMAS / "0.3").symlink_to(self.outside, target_is_directory=True)
        problems = self.check()
        self.assertEqual(len(problems), 1)
        self.assertIn("public/schemas/0.3: a symlink", problems[0])

    def test_a_symlinked_schemas_folder_fails(self):
        base = self.repo.root / check_schemas.SCHEMAS
        real = self.repo.root / "real-schemas"
        base.rename(real)
        base.symlink_to(real, target_is_directory=True)
        problems = self.check()
        self.assertEqual(len(problems), 1)
        self.assertIn("public/schemas: a symlink", problems[0])

    def test_a_symlinked_public_folder_fails(self):
        public = self.repo.root / "public"
        real = self.repo.root / "real-public"
        public.rename(real)
        public.symlink_to(real, target_is_directory=True)
        self.assertIn("public: a symlink", self.check()[0])


class ImmutableTest(unittest.TestCase):
    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self._tmp.cleanup)
        self.repo = Repo(self._tmp.name)
        self.repo.write("0.2/config", schema("0.2/config"))
        (self.repo.root / "README").write_text("x\n")
        self.repo.commit("base")
        self.repo.git("checkout", "-q", "-b", "feature")

    def check(self):
        return check_schemas.check_immutable(self.repo.root, "main")

    def test_no_change_passes(self):
        self.assertEqual(self.check(), [])

    def test_adding_a_schema_passes(self):
        self.repo.write("0.3/config", schema("0.3/config"))
        self.repo.commit()
        self.assertEqual(self.check(), [])

    def test_changes_outside_schemas_pass(self):
        (self.repo.root / "README").write_text("y\n")
        self.repo.commit()
        self.assertEqual(self.check(), [])

    def test_modifying_a_schema_fails(self):
        self.repo.write("0.2/config", schema("0.2/config", title="edited"))
        self.repo.commit()
        problems = self.check()
        self.assertEqual(len(problems), 1)
        self.assertIn("public/schemas/0.2/config: modified", problems[0])

    def test_uncommitted_edit_fails(self):
        self.repo.write("0.2/config", schema("0.2/config", title="edited"))
        self.assertEqual(len(self.check()), 1)

    def test_deleting_a_schema_fails(self):
        (self.repo.root / check_schemas.SCHEMAS / "0.2/config").unlink()
        self.repo.commit()
        self.assertIn("deleted", self.check()[0])

    def test_renaming_a_schema_fails(self):
        self.repo.git("mv", f"{check_schemas.SCHEMAS}/0.2/config", f"{check_schemas.SCHEMAS}/0.2/settings")
        self.repo.commit()
        self.assertIn("deleted", self.check()[0])

    def test_edit_then_revert_in_the_branch_passes(self):
        self.repo.write("0.2/config", schema("0.2/config", title="edited"))
        self.repo.commit()
        self.repo.write("0.2/config", schema("0.2/config"))
        self.repo.commit()
        self.assertEqual(self.check(), [])

    def test_unknown_base_ref_fails(self):
        problems = check_schemas.check_immutable(self.repo.root, "origin/nope")
        self.assertIn("cannot compare with origin/nope", problems[0])


class PublishedSchemasTest(unittest.TestCase):
    def test_the_published_schemas_are_valid(self):
        self.assertEqual(check_schemas.check_content(check_schemas.ROOT), [])


if __name__ == "__main__":
    unittest.main()
