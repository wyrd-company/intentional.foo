import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "scripts"))

import check_schemas  # noqa: E402


def schema(rel: str, **extra) -> str:
    return json.dumps({"$id": check_schemas.URL_BASE + rel, **extra}) + "\n"


HEADERS = """/*.md
  Content-Type: text/markdown; charset=utf-8

/schemas/*
  Content-Type: application/schema+json
  Access-Control-Allow-Origin: *
"""


class Repo:
    """A throwaway git repository with a main branch."""

    def __init__(self, tmp: str):
        self.root = Path(tmp)
        self.git("init", "-q", "-b", "main")
        self.git("config", "user.email", "test@example.com")
        self.git("config", "user.name", "Test")
        self.git("config", "commit.gpgsign", "false")
        (self.root / "public").mkdir()
        (self.root / "public" / "_headers").write_text(HEADERS, encoding="utf-8")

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


class RoutingTest(unittest.TestCase):
    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self._tmp.cleanup)
        self.repo = Repo(self._tmp.name)
        self.repo.write("0.2/config", schema("0.2/config"))
        self.public = self.repo.root / "public"

    def check(self):
        return check_schemas.check_content(self.repo.root)

    def redirect(self, rule: str):
        (self.public / "_redirects").write_text(f"/old /new 301\n{rule}\n", encoding="utf-8")
        return self.check()

    def test_redirects_that_could_match_a_schema_fail(self):
        for source in (
            "/schemas/0.2/config",
            "/schemas/*",
            "/schemas",
            "/sch*",
            "/*",
            "/:lang/*",
            "/:lang/0.2/config",
            "/SCHEMAS/0.2/config",
            "/%73chemas/*",
            "https://intentional.foo/schemas/*",
            "https://:sub.intentional.foo/*",
        ):
            with self.subTest(source=source):
                problems = self.redirect(f"{source} /elsewhere 301")
                self.assertEqual(len(problems), 1, problems)
                self.assertIn("public/_redirects:2", problems[0])

    def test_redirects_elsewhere_pass(self):
        for source in ("/docs/*", "/schemasx", "/release/:page", "/docs/:page/schemas/*"):
            with self.subTest(source=source):
                self.assertEqual(self.redirect(f"{source} /elsewhere 301"), [])

    def test_comments_in_redirects_are_ignored(self):
        self.assertEqual(self.redirect("# /schemas/* /elsewhere 301"), [])

    def test_a_header_that_changes_the_response_fails(self):
        with (self.public / "_headers").open("a", encoding="utf-8") as headers:
            headers.write("\n/schemas/0.2/*\n  Location: /elsewhere\n")
        problems = self.check()
        self.assertEqual(len(problems), 1, problems)
        self.assertIn("sets location on /schemas/0.2/config", problems[0])

    def test_a_wrong_content_type_fails(self):
        with (self.public / "_headers").open("a", encoding="utf-8") as headers:
            headers.write("\n/*\n  Content-Type: text/html\n")
        problems = self.check()
        self.assertEqual(len(problems), 1, problems)
        self.assertIn("content-type", problems[0])

    def test_a_removed_cors_header_fails(self):
        with (self.public / "_headers").open("a", encoding="utf-8") as headers:
            headers.write("\n/schemas/:version/config\n  ! Access-Control-Allow-Origin\n")
        self.assertIn("access-control-allow-origin", self.check()[0])


class BuiltTest(unittest.TestCase):
    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self._tmp.cleanup)
        self.repo = Repo(self._tmp.name)
        self.repo.write("0.2/config", schema("0.2/config"))
        self.repo.write("config.yml", schema("config.yml"))
        # What Astro does with public/: copy it into dist/.
        self.dist = self.repo.root / "dist"
        shutil.copytree(self.repo.root / "public", self.dist)

    def check(self):
        return check_schemas.check_built(self.repo.root, self.dist)

    def test_an_exact_copy_passes(self):
        self.assertEqual(self.check(), [])

    def test_changed_bytes_fail(self):
        (self.dist / "schemas" / "config.yml").write_text(schema("config.yml", title="x"), encoding="utf-8")
        problems = self.check()
        self.assertEqual(len(problems), 1, problems)
        self.assertIn("dist/schemas/config.yml: differs", problems[0])

    def test_a_missing_file_fails(self):
        (self.dist / "schemas" / "0.2" / "config").unlink()
        self.assertIn("dist/schemas/0.2/config: not built", self.check()[0])

    def test_a_page_beside_a_schema_fails(self):
        (self.dist / "schemas" / "0.2" / "config.html").write_text("<p>hi</p>", encoding="utf-8")
        problems = self.check()
        self.assertEqual(len(problems), 1, problems)
        self.assertIn("dist/schemas/0.2/config.html: built but not in public/schemas/", problems[0])

    def test_a_built_redirect_fails(self):
        (self.dist / "_redirects").write_text("/schemas/* /elsewhere 302\n", encoding="utf-8")
        self.assertIn("dist/_redirects:1", self.check()[0])

    def test_a_worker_fails(self):
        (self.dist / "_worker.js").write_text("export default {}", encoding="utf-8")
        self.assertIn("Pages Function", self.check()[0])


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
