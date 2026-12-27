"""Tests for scripts/publish_release.py, run with `task test`."""

from __future__ import annotations

import base64
import contextlib
import io
import json
import os
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))

import publish_release as pr  # noqa: E402

FIXTURES = ROOT / "tests" / "fixtures" / "publish-release"
DATE = "2026-12-09"


class Workspace(unittest.TestCase):
    """Each test gets a scratch copy of the fixture repository and artifacts."""

    def setUp(self) -> None:
        self.tmp = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, self.tmp)
        self.repo = self.tmp / "repo"
        shutil.copytree(FIXTURES / "repo", self.repo)
        # The site's own routing files, which the schema check reads.
        (self.repo / "public").mkdir(exist_ok=True)
        shutil.copy(ROOT / "public" / "_headers", self.repo / "public" / "_headers")

    def artifact(self, name: str) -> Path:
        dest = self.tmp / name
        shutil.copytree(FIXTURES / name, dest)
        return dest

    def place(self, artifact: Path, component: str = "intentional", version: str = "0.2.0", date: str = DATE) -> dict:
        return pr.place(component, version, artifact, self.repo, date)

    def assertRefused(self, artifact: Path, message: str, **kwargs) -> None:
        with self.assertRaises(pr.PublishError) as caught:
            self.place(artifact, **kwargs)
        self.assertIn(message, str(caught.exception))


class PlaceTest(Workspace):
    def test_places_every_file_where_the_contract_says(self) -> None:
        summary = self.place(self.artifact("intentional-0.2.0"), date="2026-12-01")

        self.assertEqual(
            [(c["path"], c["status"]) for c in summary["changes"]],
            [
                ("public/schemas/0.2/config", "added"),
                ("public/schemas/0.2/intent", "added"),
                ("docs/user/changelogs/intentional.md", "added"),
                ("docs/user/releases/intentional/0.2.0.md", "added"),
                (".intentional/intents/publish-intentional-0.2.0.md", "added"),
            ],
        )
        self.assertEqual(
            (self.repo / ".intentional/intents/publish-intentional-0.2.0.md").read_text(),
            "---\nintentional-foo: patch\n---\n\nPublish the release notes of intentional 0.2.0.\n",
        )
        self.assertEqual(summary["branch"], "publish/intentional/0.2.0")
        self.assertEqual(summary["title"], "docs: publish intentional 0.2.0")
        self.assertEqual(
            (self.repo / "public/schemas/0.2/config").read_bytes(),
            (FIXTURES / "intentional-0.2.0/schemas/0.2/config").read_bytes(),
        )
        self.assertEqual(
            (self.repo / "docs/user/changelogs/intentional.md").read_text(),
            '---\ncomponent: intentional\nversion: "0.2.0"\n---\n\n' + (FIXTURES / "intentional-0.2.0/CHANGELOG.md").read_text(),
        )
        page = (self.repo / "docs/user/releases/intentional/0.2.0.md").read_text()
        self.assertEqual(
            page,
            '---\ncomponent: intentional\nversion: "0.2.0"\ndate: "2026-12-01"\ntitle: "intentional 0.2.0"\n---\n\n'
            + (FIXTURES / "intentional-0.2.0/release-notes.md").read_text(),
        )
        self.assertEqual((self.repo / "public/schemas/0.1/config").read_bytes(), (FIXTURES / "repo/public/schemas/0.1/config").read_bytes())

    def test_a_component_without_schemas(self) -> None:
        summary = self.place(self.artifact("intentional-release-1.0.0"), component="intentional-release", version="1.0.0")
        self.assertEqual(
            [c["path"] for c in summary["changes"]],
            [
                "docs/user/changelogs/intentional-release.md",
                "docs/user/releases/intentional-release/1.0.0.md",
                ".intentional/intents/publish-intentional-release-1.0.0.md",
            ],
        )
        page = (self.repo / "docs/user/releases/intentional-release/1.0.0.md").read_text()
        self.assertIn('title: "Intentional Release 1.0.0"', page)
        self.assertIn('date: "2026-12-09"', page)

    def test_rerun_changes_nothing(self) -> None:
        artifact = self.artifact("intentional-0.2.0")
        self.place(artifact)
        self.assertEqual(self.place(artifact)["changes"], [])

    def test_a_rerun_after_the_site_released_adds_no_intent(self) -> None:
        artifact = self.artifact("intentional-0.2.0")
        self.place(artifact)
        intent = self.repo / ".intentional/intents/publish-intentional-0.2.0.md"
        intent.unlink()
        self.assertEqual(self.place(artifact)["changes"], [])
        self.assertFalse(intent.exists())

    def test_an_explicit_date_updates_the_page(self) -> None:
        artifact = self.artifact("intentional-0.2.0")
        self.place(artifact)
        summary = self.place(artifact, date="2026-12-10")
        self.assertEqual(summary["changes"], [{"path": "docs/user/releases/intentional/0.2.0.md", "status": "updated"}])

    def test_a_new_changelog_updates_the_old_one(self) -> None:
        artifact = self.artifact("intentional-0.2.0")
        self.place(artifact)
        (artifact / "CHANGELOG.md").write_text("# Changelog\n\n## 0.2.1\n\n- Fix.\n")
        summary = self.place(artifact, version="0.2.1")
        self.assertIn({"path": "docs/user/changelogs/intentional.md", "status": "updated"}, summary["changes"])

    def test_an_identical_published_schema_is_left_alone(self) -> None:
        artifact = self.artifact("intentional-0.2.0")
        (artifact / "schemas/0.1").mkdir()
        shutil.copy(FIXTURES / "repo/public/schemas/0.1/config", artifact / "schemas/0.1/config")
        summary = self.place(artifact)
        self.assertNotIn("public/schemas/0.1/config", [c["path"] for c in summary["changes"]])

    def test_refuses_to_change_a_published_schema_and_writes_nothing(self) -> None:
        artifact = self.artifact("intentional-0.2.0")
        (artifact / "schemas/0.1").mkdir()
        (artifact / "schemas/0.1/config").write_text('{"changed": true}\n')
        self.assertRefused(artifact, "public/schemas/0.1/config")
        self.assertFalse((self.repo / "public/schemas/0.2").exists())
        self.assertFalse((self.repo / "docs/user/releases").exists())


class ChangelogVersionTest(Workspace):
    """The changelog on the site is always the one from the newest release."""

    def changelog(self) -> str:
        return (self.repo / "docs/user/changelogs/intentional.md").read_text()

    def release(self, version: str, changelog: bool = True) -> dict:
        artifact = self.artifact("intentional-0.2.0")
        if changelog:
            (artifact / "CHANGELOG.md").write_text(f"# Changelog\n\n## {version}\n\n- Changes.\n")
        else:
            (artifact / "CHANGELOG.md").unlink()
        try:
            return self.place(artifact, version=version)
        finally:
            shutil.rmtree(artifact)

    def test_replaying_an_older_release_keeps_the_newer_changelog(self) -> None:
        first = self.release("0.2.0")
        self.release("0.2.1")
        replay = self.place(self.artifact("intentional-0.2.0"))
        self.assertIsNone(first["changelog_kept"])
        self.assertEqual(replay["changes"], [])
        self.assertEqual(replay["changelog_kept"], "0.2.1")
        self.assertIn('version: "0.2.1"', self.changelog())
        self.assertIn("## 0.2.1", self.changelog())

    def test_an_older_line_adds_its_page_and_keeps_the_newer_changelog(self) -> None:
        self.release("0.2.1")
        summary = self.release("0.1.5")
        self.assertEqual(
            [c["path"] for c in summary["changes"]],
            ["docs/user/releases/intentional/0.1.5.md", ".intentional/intents/publish-intentional-0.1.5.md"],
        )
        self.assertIn('version: "0.2.1"', self.changelog())

    def test_a_pre_release_is_older_than_its_release(self) -> None:
        self.release("1.0.0")
        self.assertEqual(self.release("1.0.0-rc.1")["changelog_kept"], "1.0.0")
        self.assertIsNone(self.release("1.0.1")["changelog_kept"])

    def test_a_newer_release_must_bring_its_changelog(self) -> None:
        self.release("0.2.0")
        with self.assertRaises(pr.PublishError) as caught:
            self.release("0.2.1", changelog=False)
        self.assertIn("is from 0.2.0, and this release has no CHANGELOG.md", str(caught.exception))

    def test_a_component_without_a_changelog_needs_none(self) -> None:
        self.assertEqual(self.release("0.2.0", changelog=False)["changelog_kept"], None)

    def test_check_finds_an_older_changelog_merged_after_a_newer_release(self) -> None:
        # Two release pull requests opened from the same main, merged newest first.
        self.release("0.2.1")
        older = self.tmp / "older"
        shutil.copytree(FIXTURES / "repo", older)
        shutil.copy(ROOT / "public" / "_headers", older / "public" / "_headers")
        artifact = self.artifact("intentional-0.2.0")
        pr.place("intentional", "0.2.0", artifact, older, DATE)
        for rel in ["docs/user/changelogs/intentional.md", "docs/user/releases/intentional/0.2.0.md"]:
            shutil.copy(older / rel, self.repo / rel)
        problems = pr.check_repo(self.repo)
        self.assertEqual(len(problems), 1)
        self.assertIn("is from 0.2.0, but the newest intentional release here is 0.2.1", problems[0])

    def test_check_needs_the_version_in_the_changelog(self) -> None:
        self.release("0.2.0")
        (self.repo / "docs/user/changelogs/intentional.md").write_text("# Changelog\n")
        self.assertIn("must say component: intentional", pr.check_repo(self.repo)[0])

    def test_semver_precedence(self) -> None:
        ordered = ["1.0.0-alpha", "1.0.0-alpha.1", "1.0.0-alpha.beta", "1.0.0-beta", "1.0.0-beta.2", "1.0.0-beta.11", "1.0.0-rc.1", "1.0.0", "1.0.1", "1.10.0"]
        self.assertEqual(sorted(reversed(ordered), key=pr.semver_key), ordered)


class InputTest(Workspace):
    def test_component_allowlist(self) -> None:
        artifact = self.artifact("intentional-release-1.0.0")
        for component in ["intentional-cli", "Intentional", "../intentional", ""]:
            with self.subTest(component=component):
                self.assertRefused(artifact, "is not one of", component=component)

    def test_semver(self) -> None:
        for version in ["1.0.0", "0.2.0-rc.1", "1.0.0-alpha.beta-2"]:
            with self.subTest(version=version):
                self.assertIs(pr.validate_version(version), version)
        for version in ["v1.0.0", "1.0", "01.0.0", "1.0.0+build.1", "1.0.0-", "1.0.0/../x", "1.0.0\n", " 1.0.0"]:
            with self.subTest(version=version), self.assertRaises(pr.PublishError):
                pr.validate_version(version)

    def test_a_date_is_required(self) -> None:
        self.assertRefused(self.artifact("intentional-0.2.0"), "is not YYYY-MM-DD", date="")

    def test_date(self) -> None:
        self.assertEqual(pr.validate_date("2026-02-28"), "2026-02-28")
        for date in ["2026-02-30", "26-12-09", "2026-12-09T00:00", "today"]:
            with self.subTest(date=date), self.assertRaises(pr.PublishError):
                pr.validate_date(date)


class ArtifactTest(Workspace):
    def setUp(self) -> None:
        super().setUp()
        self.art = self.artifact("intentional-0.2.0")

    def test_requires_release_notes(self) -> None:
        (self.art / "release-notes.md").unlink()
        self.assertRefused(self.art, "has no release-notes.md")

    def test_rejects_unexpected_files(self) -> None:
        (self.art / "README.md").write_text("x\n")
        self.assertRefused(self.art, "is not expected")

    def test_rejects_hidden_and_odd_schema_paths(self) -> None:
        for name in [".hidden", "with space", "semi;colon"]:
            with self.subTest(name=name):
                path = self.art / "schemas" / name
                path.write_text("{}\n")
                self.assertRefused(self.art, "is not allowed")
                path.unlink()

    def test_rejects_symlinks(self) -> None:
        outside = self.tmp / "secret"
        outside.write_text("{}\n")
        os.symlink(outside, self.art / "schemas/0.2/link")
        self.assertRefused(self.art, "symbolic link")

    def test_rejects_a_symlinked_directory(self) -> None:
        os.symlink(self.tmp, self.art / "schemas/escape")
        self.assertRefused(self.art, "symbolic link")

    def test_rejects_a_schema_that_is_not_json(self) -> None:
        (self.art / "schemas/0.2/config").write_text("not json\n")
        self.assertRefused(self.art, "is not JSON")

    def test_rejects_a_schema_whose_id_is_not_its_url(self) -> None:
        (self.art / "schemas/0.2/config").write_text('{"$id": "https://intentional.foo/schemas/0.2/other"}\n')
        self.assertRefused(self.art, "fail the site's schema check")
        self.assertFalse((self.repo / "public/schemas/0.2").exists())

    def test_rejects_a_schema_that_is_not_an_object(self) -> None:
        (self.art / "schemas/0.2/config").write_text("[]\n")
        self.assertRefused(self.art, "must be a JSON object")

    def test_rejects_schemas_as_a_file(self) -> None:
        shutil.rmtree(self.art / "schemas")
        (self.art / "schemas").write_text("{}\n")
        self.assertRefused(self.art, "must be a directory")

    def test_rejects_a_changelog_directory(self) -> None:
        (self.art / "CHANGELOG.md").unlink()
        (self.art / "CHANGELOG.md").mkdir()
        self.assertRefused(self.art, "must be a file")

    def test_rejects_front_matter_in_the_notes(self) -> None:
        (self.art / "release-notes.md").write_text("---\ntitle: x\n---\n\nNotes\n")
        self.assertRefused(self.art, "front matter")

    def test_rejects_empty_notes(self) -> None:
        (self.art / "release-notes.md").write_text("\n\n")
        self.assertRefused(self.art, "is empty")

    def test_rejects_binary_text(self) -> None:
        (self.art / "CHANGELOG.md").write_bytes(b"\xff\xfe")
        self.assertRefused(self.art, "not UTF-8")

    def test_rejects_crlf_line_endings(self) -> None:
        for name in ["CHANGELOG.md", "release-notes.md", "schemas/0.2/config"]:
            with self.subTest(name=name):
                original = (self.art / name).read_bytes()
                (self.art / name).write_bytes(b"{}\r\n")
                self.assertRefused(self.art, "CR line endings")
                (self.art / name).write_bytes(original)

    def test_rejects_large_files(self) -> None:
        (self.art / "CHANGELOG.md").write_bytes(b"a" * (pr.MAX_FILE_BYTES + 1))
        self.assertRefused(self.art, "larger than")

    def test_rejects_a_missing_artifact(self) -> None:
        self.assertRefused(self.tmp / "nope", "is not a directory")

    def test_refuses_a_symlink_in_the_repository(self) -> None:
        target = self.repo / "public/schemas/0.2"
        os.symlink(self.tmp, target)
        self.assertRefused(self.art, "symbolic link")


class PayloadTest(Workspace):
    def test_commits_the_changed_files(self) -> None:
        summary = self.place(self.artifact("intentional-0.2.0"))
        payload = pr.commit_payload(summary, self.repo, "wyrd-company/intentional.foo", "a" * 40, "https://example.test/run")
        data = payload["variables"]["input"]
        self.assertEqual(data["branch"], {"repositoryNameWithOwner": "wyrd-company/intentional.foo", "branchName": "publish/intentional/0.2.0"})
        self.assertEqual(data["expectedHeadOid"], "a" * 40)
        self.assertEqual(data["message"]["headline"], "docs: publish intentional 0.2.0")
        self.assertIn("https://example.test/run", data["message"]["body"])
        paths = [a["path"] for a in data["fileChanges"]["additions"]]
        self.assertEqual(paths, [c["path"] for c in summary["changes"]])
        first = data["fileChanges"]["additions"][0]
        self.assertEqual(base64.b64decode(first["contents"]), (self.repo / first["path"]).read_bytes())
        self.assertNotIn("deletions", data["fileChanges"])

    def test_commits_on_another_branch(self) -> None:
        summary = self.place(self.artifact("intentional-0.2.0"))
        payload = pr.commit_payload(summary, self.repo, "o/r", "a" * 40, None, "publish-tmp/intentional/0.2.0/1-1")
        self.assertEqual(payload["variables"]["input"]["branch"]["branchName"], "publish-tmp/intentional/0.2.0/1-1")

    def test_refuses_a_path_outside_the_repository(self) -> None:
        summary = {"product": "x", "version": "1.0.0", "branch": "b", "title": "t", "changes": [{"path": "../escape", "status": "added"}]}
        with self.assertRaises(pr.PublishError):
            pr.commit_payload(summary, self.repo, "o/r", "a" * 40, None)

    def test_refuses_a_bad_head_or_repository(self) -> None:
        summary = self.place(self.artifact("intentional-0.2.0"))
        with self.assertRaises(pr.PublishError):
            pr.commit_payload(summary, self.repo, "o/r", "main", None)
        with self.assertRaises(pr.PublishError):
            pr.commit_payload(summary, self.repo, "o/r; rm", "a" * 40, None)

    def test_refuses_an_empty_commit(self) -> None:
        summary = {"product": "x", "version": "1.0.0", "branch": "b", "title": "t", "changes": []}
        with self.assertRaises(pr.PublishError):
            pr.commit_payload(summary, self.repo, "o/r", "a" * 40, None)


class CommandLineTest(Workspace):
    def run_main(self, *argv: str) -> tuple[int, str, str]:
        out, err = io.StringIO(), io.StringIO()
        with contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
            code = pr.main(list(argv))
        return code, out.getvalue(), err.getvalue()

    def test_place_then_payload(self) -> None:
        summary, body, payload = self.tmp / "summary.json", self.tmp / "body.md", self.tmp / "payload.json"
        code, out, _ = self.run_main(
            "place", "--component", "intentional", "--version", "0.2.0", "--artifact", str(self.artifact("intentional-0.2.0")),
            "--repo", str(self.repo), "--date", "2026-12-01", "--summary", str(summary), "--body", str(body), "--run-url", "https://example.test/run",
        )
        self.assertEqual(code, 0)
        self.assertIn("added: public/schemas/0.2/config", out)
        self.assertEqual(json.loads(summary.read_text())["branch"], "publish/intentional/0.2.0")
        text = body.read_text()
        self.assertIn("**intentional 0.2.0** (released 2026-12-01)", text)
        self.assertIn("| `docs/user/releases/intentional/0.2.0.md` | added |", text)
        self.assertIn("https://example.test/run", text)

        code, _, _ = self.run_main(
            "payload", "--summary", str(summary), "--repo", str(self.repo), "--repository", "wyrd-company/intentional.foo",
            "--head-oid", "b" * 40, "--output", str(payload),
        )
        self.assertEqual(code, 0)
        self.assertEqual(len(json.loads(payload.read_text())["variables"]["input"]["fileChanges"]["additions"]), 5)

    def test_an_error_exits_nonzero_with_a_message(self) -> None:
        code, _, err = self.run_main(
            "place", "--component", "nope", "--version", "0.2.0", "--artifact", str(self.tmp),
            "--repo", str(self.repo), "--date", DATE, "--summary", str(self.tmp / "s.json"),
        )
        self.assertEqual(code, 1)
        self.assertIn("error: component 'nope'", err)


class RawHtmlTest(Workspace):
    def test_finds_raw_html(self) -> None:
        for text in [
            "<div>x</div>",
            "Some <b>bold</b> text.",
            "</p>",
            "<!-- hidden -->",
            "<img src=x onerror=alert(1)>",
            "<a\nhref='x'>link</a>",
            "- item <span>",
            "| a | <b>c</b> |",
        ]:
            with self.subTest(text=text):
                self.assertTrue(pr.raw_html(text))

    def test_allows_markdown_code_and_autolinks(self) -> None:
        for text in [
            "## Features\n\n- Add `verify`. See [docs](https://intentional.foo/docs/).",
            "Use `<config>` as the path, and ``a`<b>`` too.",
            "```html\n<div>code</div>\n```",
            "~~~\n<script>\n~~~",
            "See <https://intentional.foo> or <team@example.com>.",
            "Escaped \\<b> is text, and 1 < 2, a<3.",
            "| Option | Value |\n|---|---|\n| `<path>` | a path |",
        ]:
            with self.subTest(text=text):
                self.assertEqual(pr.raw_html(text), [])

    def test_does_not_trust_a_code_span_a_parser_could_read_differently(self) -> None:
        for text in [
            # The parser ends the paragraph at the list item, so the first backtick pairs with nothing.
            "x `\n- a ` <b>",
            # A table splits cells on pipes before it reads code spans.
            "| `a | <b> | c` |",
            # An indented fence is an indented code block, so what follows is HTML.
            "    ```\n<script>\n```",
        ]:
            with self.subTest(text=text):
                self.assertTrue(pr.raw_html(text))

    def test_place_refuses_html_in_the_notes_and_writes_nothing(self) -> None:
        artifact = self.artifact("intentional-0.2.0")
        (artifact / "release-notes.md").write_text("## Features\n\n<script>alert(1)</script>\n")
        self.assertRefused(artifact, "release-notes.md holds raw HTML")
        self.assertFalse((self.repo / "docs/user/releases").exists())

    def test_place_refuses_html_in_the_changelog(self) -> None:
        artifact = self.artifact("intentional-0.2.0")
        (artifact / "CHANGELOG.md").write_text("# Changelog\n\n<iframe src=x>\n")
        self.assertRefused(artifact, "CHANGELOG.md holds raw HTML")

    def test_place_refuses_front_matter_in_the_changelog(self) -> None:
        artifact = self.artifact("intentional-0.2.0")
        (artifact / "CHANGELOG.md").write_text("---\ntitle: x\n---\n\n# Changelog\n")
        self.assertRefused(artifact, "CHANGELOG.md starts with front matter")

    def test_check_finds_html_merged_into_a_release_page(self) -> None:
        self.place(self.artifact("intentional-0.2.0"))
        self.assertEqual(pr.check_repo(self.repo), [])
        page = self.repo / "docs/user/releases/intentional/0.2.0.md"
        page.write_text(page.read_text() + "\n<div>added by hand</div>\n")
        problems = pr.check_repo(self.repo)
        self.assertEqual(len(problems), 1)
        self.assertIn("docs/user/releases/intentional/0.2.0.md: line 12 has raw HTML", problems[0])


class HeadingTest(unittest.TestCase):
    def test_notes_starting_at_h3_start_at_h2(self) -> None:
        notes = "### Features\n\n- one\n\n#### Detail\n"
        self.assertEqual(pr.shift_headings(notes), "## Features\n\n- one\n\n### Detail\n")

    def test_notes_starting_at_h1_start_at_h2(self) -> None:
        self.assertEqual(pr.shift_headings("# Fixes\n"), "## Fixes\n")

    def test_fenced_code_is_left_alone(self) -> None:
        notes = "### Changed\n\n```sh\n# a shell comment\n```\n"
        self.assertEqual(pr.shift_headings(notes), "## Changed\n\n```sh\n# a shell comment\n```\n")

    def test_notes_without_headings_are_unchanged(self) -> None:
        self.assertEqual(pr.shift_headings("Fixed a bug.\n"), "Fixed a bug.\n")

    def test_hash_without_a_space_is_not_a_heading(self) -> None:
        self.assertEqual(pr.shift_headings("### A\n#tag\n"), "## A\n#tag\n")


if __name__ == "__main__":
    unittest.main()
