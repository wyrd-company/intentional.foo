#!/usr/bin/env python3
"""Place a component release's generated files into an intentional.foo checkout.

The publish-release workflow (.github/workflows/publish-release.yml) runs this
script; docs/developer/publish-release.md documents it for callers. It uses
only the standard library, so it runs on a bare GitHub runner and is tested
without GitHub (tests/test_publish_release.py).

Subcommands:

  place    Validate a release artifact and copy its files into the checkout:
           schemas/**         -> public/schemas/**
           CHANGELOG.md       -> docs/user/changelogs/<component>.md, with
                                 front matter naming the version it is from,
                                 unless the one there is from a newer version
           release-notes.md   -> docs/user/releases/<component>/<version>.md,
                                 with front matter added
           and, when any of these changed, a change intent in
           .intentional/intents/, so that merging them releases the site.
           Writes a JSON summary of what changed, and the pull request body.

  payload  Build the GraphQL createCommitOnBranch request that commits the
           changed files, so the commit is made, and signed, by GitHub.

  check    Check the release notes and changelogs already in a checkout hold
           what place would have allowed, so a hand edit or a merge cannot
           bring in what the workflow refuses. `task check` runs it.
"""

from __future__ import annotations

import argparse
import base64
import datetime as dt
import json
import os
import re
import stat
import sys
import tempfile
from pathlib import Path, PurePosixPath

# The same check the site's CI runs on public/schemas/, so a release is refused
# here, before a pull request, for anything CI would fail it for.
import check_schemas

COMPONENTS = {
    "intentional": "intentional",
    "intentional-release": "Intentional Release",
}

# SemVer 2.0.0, from semver.org, without build metadata: build metadata does
# not distinguish one release from another, so it cannot name a release page.
SEMVER = re.compile(
    r"^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)"
    r"(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)"
    r"(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?$"
)
DATE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
# One segment of a schema's URL path: no leading dot, URL-safe characters.
SEGMENT = re.compile(r"^[A-Za-z0-9_-][A-Za-z0-9._-]*$")

SCHEMAS = "schemas"
CHANGELOG = "CHANGELOG.md"
NOTES = "release-notes.md"
TOP_LEVEL = {SCHEMAS, CHANGELOG, NOTES}

MAX_FILE_BYTES = 1024 * 1024
MAX_FILES = 200


class PublishError(Exception):
    """The release cannot be published as given."""


def validate_component(component: str) -> str:
    if component not in COMPONENTS:
        allowed = ", ".join(sorted(COMPONENTS))
        raise PublishError(f"component {component!r} is not one of: {allowed}")
    return component


def validate_version(version: str) -> str:
    if not SEMVER.fullmatch(version):
        raise PublishError(
            f"version {version!r} is not a SemVer version such as 1.2.3 or 1.2.3-rc.1 (no leading v, no +build metadata)"
        )
    return version


def semver_key(version: str) -> tuple:
    """Return a key that sorts versions by SemVer precedence."""
    match = SEMVER.fullmatch(version)
    if not match:
        raise PublishError(f"version {version!r} is not a SemVer version")
    major, minor, patch, pre = match.groups()
    if pre is None:
        # A release ranks above every pre-release of it.
        return (int(major), int(minor), int(patch), (1,))
    ids = tuple((0, int(part), "") if part.isdigit() else (1, 0, part) for part in pre.split("."))
    return (int(major), int(minor), int(patch), (0, ids))


def validate_date(date: str) -> str:
    if not DATE.fullmatch(date):
        raise PublishError(f"date {date!r} is not YYYY-MM-DD")
    try:
        dt.date.fromisoformat(date)
    except ValueError as error:
        raise PublishError(f"date {date!r} is not a real date: {error}") from None
    return date


def read_text(path: Path, label: str) -> str:
    data = path.read_bytes()
    try:
        text = data.decode("utf-8")
    except UnicodeDecodeError:
        raise PublishError(f"{label} is not UTF-8 text") from None
    if "\x00" in text:
        raise PublishError(f"{label} contains a NUL byte")
    check_line_endings(data, label)
    return text


def check_line_endings(data: bytes, label: str) -> None:
    # The repository stores text with LF endings (.gitattributes), and git would
    # rewrite CR LF on commit, so a published file would not match its artifact.
    if b"\r" in data:
        raise PublishError(f"{label} has CR line endings; give it LF line endings")


def scan_artifact(artifact: Path) -> dict[str, Path]:
    """Return every file in the artifact by its POSIX path, refusing anything unexpected."""
    if not artifact.is_dir() or artifact.is_symlink():
        raise PublishError(f"artifact {artifact} is not a directory")
    files: dict[str, Path] = {}
    for root, dirs, names in os.walk(artifact, followlinks=False):
        root_path = Path(root)
        for name in sorted(dirs + names):
            path = root_path / name
            rel = PurePosixPath(path.relative_to(artifact).as_posix())
            mode = path.lstat().st_mode
            if stat.S_ISLNK(mode):
                raise PublishError(f"artifact entry {rel} is a symbolic link")
            if rel.parts[0] not in TOP_LEVEL:
                raise PublishError(
                    f"artifact entry {rel} is not expected; the artifact holds only {', '.join(sorted(TOP_LEVEL))}"
                )
            if stat.S_ISDIR(mode):
                if rel.parts[0] != SCHEMAS:
                    raise PublishError(f"artifact entry {rel} must be a file")
                continue
            if not stat.S_ISREG(mode):
                raise PublishError(f"artifact entry {rel} is not a regular file")
            if len(rel.parts) == 1 and rel.parts[0] == SCHEMAS:
                raise PublishError(f"artifact entry {rel} must be a directory")
            for segment in rel.parts:
                if not SEGMENT.fullmatch(segment):
                    raise PublishError(f"artifact path {rel} has a segment {segment!r} that is not allowed")
            if path.stat().st_size > MAX_FILE_BYTES:
                raise PublishError(f"artifact file {rel} is larger than {MAX_FILE_BYTES} bytes")
            files[str(rel)] = path
            if len(files) > MAX_FILES:
                raise PublishError(f"artifact holds more than {MAX_FILES} files")
    if NOTES not in files:
        raise PublishError(f"artifact has no {NOTES}")
    return files


FENCE_OPEN = re.compile(r"^ {0,3}(`{3,}|~{3,})(.*)$")
# The start of raw HTML in CommonMark: an open or closing tag, a comment, a
# declaration, CDATA or a processing instruction. An autolink such as
# <https://example.com> or <a@example.com> is not matched.
HTML_START = re.compile(r"<(?:[A-Za-z][A-Za-z0-9-]*(?=[\s/>]|$)|/[A-Za-z]|[!?])")


def fenced_lines(lines: list[str]) -> list[bool]:
    """Mark each line that belongs to a fenced code block, its fences included.

    Only a fence indented by at most three spaces counts, as in CommonMark; a
    deeper one may be an indented code block, so it is read as text, which can
    only make a check stricter. An unclosed fence runs to the end, as in CommonMark.
    """
    marks = []
    fence = None
    for line in lines:
        if fence is None:
            opener = FENCE_OPEN.match(line)
            if opener and not (opener.group(1)[0] == "`" and "`" in opener.group(2)):
                fence = opener.group(1)
                marks.append(True)
                continue
            marks.append(False)
        else:
            closer = re.match(r"^ {0,3}(" + re.escape(fence[0]) + r"+)[ \t]*$", line)
            if closer and len(closer.group(1)) >= len(fence):
                fence = None
            marks.append(True)
    return marks


def code_spans(line: str) -> tuple[list[tuple[int, int]], bool]:
    """Return the code spans in a line, as (start, end), and whether every backtick run in it is paired."""
    spans = []
    paired = True
    i = 0
    while i < len(line):
        if line[i] == "\\":
            i += 2
            continue
        if line[i] != "`":
            i += 1
            continue
        n = len(line[i:]) - len(line[i:].lstrip("`"))
        start, i = i, i + n
        closer = re.compile(r"(?<!`)`{%d}(?!`)" % n).search(line, i)
        if closer:
            spans.append((start, closer.end()))
            i = closer.end()
        else:
            paired = False
    return spans, paired


def raw_html(text: str) -> list[str]:
    """Return one message for each line of Markdown that holds raw HTML.

    The site renders raw HTML in Markdown as HTML, so release notes and
    changelogs, which come from another repository, must hold none. Text in
    fenced code blocks and in code spans is code, not HTML. A code span is only
    trusted when every backtick in its paragraph pairs up on its own line and it
    holds no table pipe, so the check never reads code where a Markdown parser
    would read HTML; where it cannot be sure, it reads the line as text.
    """
    lines = text.split("\n")
    fenced = fenced_lines(lines)
    problems = []
    group: list[int] = []

    def scan(group: list[int]) -> None:
        found = [(index, *code_spans(lines[index])) for index in group]
        trust = all(paired for _, _, paired in found)
        for index, spans, _ in found:
            line = lines[index]
            if trust:
                for start, end in reversed(spans):
                    if "|" not in line[start:end]:
                        line = line[:start] + " " * (end - start) + line[end:]
            for match in HTML_START.finditer(line):
                backslashes = len(line[: match.start()]) - len(line[: match.start()].rstrip("\\"))
                if backslashes % 2 == 0:
                    problems.append(f"line {index + 1} has raw HTML, starting {lines[index][match.start():match.start() + 12]!r}")
                    break

    for index, line in enumerate(lines):
        if fenced[index] or not line.strip():
            scan(group)
            group = []
        else:
            group.append(index)
    scan(group)
    return problems


def refuse_raw_html(text: str, label: str) -> None:
    problems = raw_html(text)
    if problems:
        raise PublishError(
            f"{label} holds raw HTML, which the site would render: "
            + "; ".join(problems)
            + ". Write it as Markdown, put it in a code span or fenced code block, or escape the < as \\<"
        )


def shift_headings(notes: str) -> str:
    """Shift the notes' Markdown headings so the highest is level 2, under the page's own title.

    Release tooling often starts notes at `###`; a page whose h1 is followed by an h3 skips a level.
    Lines inside fenced code blocks are left alone.
    """
    lines = notes.split("\n")
    fence = None
    levels = []
    marks = []
    for line in lines:
        opener = re.match(r"^\s{0,3}(`{3,}|~{3,})", line)
        if fence is None and opener:
            fence = opener.group(1)[0]
            marks.append(None)
            continue
        if fence is not None:
            if re.match(rf"^\s{{0,3}}{re.escape(fence)}{{3,}}\s*$", line):
                fence = None
            marks.append(None)
            continue
        heading = re.match(r"^(#{1,6})(\s.*|)$", line)
        marks.append(len(heading.group(1)) if heading else None)
        if heading:
            levels.append(len(heading.group(1)))
    if not levels:
        return notes
    shift = 2 - min(levels)
    out = []
    for line, level in zip(lines, marks):
        if level is None:
            out.append(line)
        else:
            out.append("#" * min(6, level + shift) + line[level:])
    return "\n".join(out)


def changelog_page(component: str, version: str, changelog: str) -> str:
    # The version says which release this snapshot of the changelog is from, so
    # an older release's snapshot never replaces a newer one (see check_repo).
    return f'---\ncomponent: {component}\nversion: "{version}"\n---\n\n{changelog.lstrip(chr(10))}'


def release_page(component: str, version: str, date: str, notes: str) -> str:
    title = f"{COMPONENTS[component]} {version}"
    body = shift_headings(notes.lstrip("\n"))
    if not body.endswith("\n"):
        body += "\n"
    return (
        "---\n"
        f"component: {component}\n"
        f'version: "{version}"\n'
        f'date: "{date}"\n'
        f'title: "{title}"\n'
        "---\n\n"
        f"{body}"
    )


def repo_path(repo: Path, rel: str) -> Path:
    """Return the path of rel in the repository, refusing a symbolic link anywhere on the way."""
    path = repo
    for part in PurePosixPath(rel).parts:
        path = path / part
        if path.is_symlink():
            raise PublishError(f"{rel} in the repository passes through a symbolic link")
    return path


def write_if_changed(repo: Path, rel: str, content: bytes, changes: list[dict[str, str]]) -> None:
    target = repo_path(repo, rel)
    if target.exists():
        if target.read_bytes() == content:
            return
        status = "updated"
    else:
        status = "added"
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(content)
    changes.append({"path": rel, "status": status})


def check_schema_content(planned: list[tuple[str, bytes]], repo: Path) -> None:
    """Run the site's own schema check (scripts/check_schemas.py) on the schemas about to be placed, under the site's own routing files."""
    if not planned:
        return
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        for name in ("_headers", "_redirects"):
            routing = repo / "public" / name
            if routing.is_file():
                (root / "public").mkdir(parents=True, exist_ok=True)
                (root / "public" / name).write_bytes(routing.read_bytes())
        for dest, data in planned:
            path = root / dest
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(data)
        problems = check_schemas.check_content(root)
    if problems:
        raise PublishError("artifact schemas fail the site's schema check: " + "; ".join(problems))


def place(component: str, version: str, artifact: Path, repo: Path, date: str) -> dict:
    validate_component(component)
    validate_version(version)
    validate_date(date)
    files = scan_artifact(artifact)

    notes = read_text(files[NOTES], NOTES)
    if notes.startswith("---\n"):
        raise PublishError(f"{NOTES} starts with front matter; give only the notes, and the page's front matter is added")
    if not notes.strip():
        raise PublishError(f"{NOTES} is empty")
    refuse_raw_html(notes, NOTES)

    planned: list[tuple[str, bytes]] = []
    conflicts: list[str] = []

    # Published schemas never change: a new one may be added, an existing one
    # must match byte for byte. Check them all before writing anything.
    for rel in sorted(name for name in files if name.startswith(SCHEMAS + "/")):
        data = files[rel].read_bytes()
        check_line_endings(data, f"artifact schema {rel}")
        try:
            json.loads(data.decode("utf-8"))
        except (UnicodeDecodeError, ValueError) as error:
            raise PublishError(f"artifact schema {rel} is not JSON: {error}") from None
        dest = f"public/{rel}"
        existing = repo_path(repo, dest)
        if existing.exists() and existing.read_bytes() != data:
            conflicts.append(dest)
        planned.append((dest, data))
    if conflicts:
        raise PublishError(
            "these schemas are already published with different content, and a published schema never changes: "
            + ", ".join(conflicts)
            + ". Publish the change under a new schema version instead."
        )
    check_schema_content(planned, repo)

    changelog_dest = f"{CHANGELOGS_DIR}/{component}.md"
    existing_changelog = repo_path(repo, changelog_dest)
    placed_version = None
    if existing_changelog.is_file():
        fields, _ = split_front_matter(existing_changelog.read_text("utf-8"))
        placed_version = front_matter_fields(fields).get("version")
        if placed_version and not SEMVER.fullmatch(placed_version):
            raise PublishError(f"{changelog_dest} records version {placed_version!r}, which is not SemVer; fix it on main first")
    newer_changelog = placed_version if placed_version and semver_key(placed_version) > semver_key(version) else None
    if CHANGELOG in files:
        changelog = read_text(files[CHANGELOG], CHANGELOG)
        if changelog.startswith("---\n"):
            raise PublishError(f"{CHANGELOG} starts with front matter; give only the changelog")
        refuse_raw_html(changelog, CHANGELOG)
        # The changelog on the site is from the newest release. Replaying an
        # older release, or publishing a fix to an older line, keeps it.
        if not newer_changelog:
            planned.append((changelog_dest, changelog_page(component, version, changelog).encode("utf-8")))
    elif placed_version and not newer_changelog:
        raise PublishError(
            f"{changelog_dest} is from {placed_version}, and this release has no {CHANGELOG}: "
            f"include the changelog, so the site's changelog stays that of its newest release"
        )

    notes_dest = f"docs/user/releases/{component}/{version}.md"
    planned.append((notes_dest, release_page(component, version, date, notes).encode("utf-8")))

    changes: list[dict[str, str]] = []
    for dest, data in planned:
        write_if_changed(repo, dest, data, changes)
    if changes:
        # The site deploys what a change intent releases, so the pull request
        # carries one. The site's own release then removes it.
        intent = f"---\n{RELEASE_UNIT}: patch\n---\n\nPublish the release notes of {COMPONENTS[component]} {version}.\n"
        write_if_changed(repo, f"{INTENTS_DIR}/publish-{component}-{version}.md", intent.encode("utf-8"), changes)
    problems = check_repo(repo)
    if problems:
        raise PublishError("the placed files fail the site's release check: " + "; ".join(problems))

    return {
        "component": component,
        "product": COMPONENTS[component],
        "version": version,
        "date": date,
        "branch": f"publish/{component}/{version}",
        "title": f"docs: publish {COMPONENTS[component]} {version}",
        "changes": changes,
        "changelog_kept": newer_changelog,
    }


RELEASE_UNIT = "intentional-foo"
INTENTS_DIR = ".intentional/intents"
RELEASES_DIR = "docs/user/releases"
CHANGELOGS_DIR = "docs/user/changelogs"


def split_front_matter(text: str) -> tuple[str, str]:
    """Return a page's front matter and its body; the front matter is empty when there is none."""
    match = re.match(r"^---\n(.*?\n)?---\n", text, re.DOTALL)
    if not match:
        return "", text
    # Keep the body's line numbers: blank out the front matter rather than drop it.
    return match.group(1) or "", "\n" * match.group(0).count("\n") + text[match.end():]


def front_matter_fields(front_matter: str) -> dict[str, str]:
    """Read the simple `key: value` lines of front matter, with any quotes removed."""
    fields = {}
    for line in front_matter.splitlines():
        found = re.match(r"^([A-Za-z_-]+):\s*(.*?)\s*$", line)
        if found:
            fields[found.group(1)] = re.sub(r'^"(.*)"$', r"\1", found.group(2))
    return fields


def check_repo(repo: Path) -> list[str]:
    """Return one message for each release page or changelog in the checkout that place would refuse.

    Each changelog must be the snapshot from its component's newest release
    here, so two release pull requests merged out of order cannot leave an
    older changelog in place of a newer one.
    """
    problems = []
    pages = sorted((repo / RELEASES_DIR).glob("*/*.md")) + sorted((repo / CHANGELOGS_DIR).glob("*.md"))
    for path in pages:
        rel = path.relative_to(repo).as_posix()
        _, body = split_front_matter(path.read_text("utf-8"))
        problems += [f"{rel}: {problem}" for problem in raw_html(body)]

    newest: dict[str, str] = {}
    for path in sorted((repo / RELEASES_DIR).glob("*/*.md")):
        version = path.stem
        if not SEMVER.fullmatch(version):
            problems.append(f"{path.relative_to(repo).as_posix()}: {version!r} is not a SemVer version")
            continue
        component = path.parent.name
        if component not in newest or semver_key(version) > semver_key(newest[component]):
            newest[component] = version
    for path in sorted((repo / CHANGELOGS_DIR).glob("*.md")):
        rel = path.relative_to(repo).as_posix()
        component = path.stem
        fields = front_matter_fields(split_front_matter(path.read_text("utf-8"))[0])
        version = fields.get("version")
        if fields.get("component") != component:
            problems.append(f"{rel}: its front matter must say component: {component}")
        elif not version or not SEMVER.fullmatch(version):
            problems.append(f"{rel}: its front matter must say which release it is from, such as version: \"1.2.3\"")
        elif component not in newest:
            problems.append(f"{rel}: is from {version}, but there is no release page for {component}")
        elif version != newest[component]:
            problems.append(
                f"{rel}: is from {version}, but the newest {component} release here is {newest[component]}; "
                f"publish the changelog from {newest[component]}"
            )
    return problems


def pr_body(summary: dict, run_url: str | None) -> str:
    lines = [
        f"Publishes the generated files of **{summary['product']} {summary['version']}** (released {summary['date']}): its JSON schemas, changelog and release notes.",
        "",
        "| File | Change |",
        "|---|---|",
    ]
    lines += [f"| `{change['path']}` | {change['status']} |" for change in summary["changes"]]
    if not summary["changes"]:
        lines.append("| (none) | everything is already on `main` |")
    lines += [
        "",
        "Every schema here is new, or identical to the one already on `main`: a published schema never changes, and the workflow refuses an artifact that would change one.",
    ]
    if summary.get("changelog_kept"):
        lines += ["", f"The changelog on `main` is from {summary['changelog_kept']}, a newer release, so it is kept."]
    if run_url:
        lines += ["", f"Opened by the publish-release workflow in {run_url}."]
    return "\n".join(lines) + "\n"


def commit_payload(summary: dict, repo: Path, repository: str, head_oid: str, run_url: str | None, branch: str | None = None) -> dict:
    """Build the request that commits the changed files on top of head_oid, on branch (default: the publication branch)."""
    if not re.fullmatch(r"[0-9a-f]{40}", head_oid):
        raise PublishError(f"head oid {head_oid!r} is not a commit SHA")
    if not re.fullmatch(r"[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+", repository):
        raise PublishError(f"repository {repository!r} is not owner/name")
    root = repo.resolve()
    additions = []
    for change in summary["changes"]:
        path = (root / change["path"]).resolve()
        if root not in path.parents:
            raise PublishError(f"changed path {change['path']} is outside the repository")
        additions.append({"path": change["path"], "contents": base64.b64encode(path.read_bytes()).decode("ascii")})
    if not additions:
        raise PublishError("there is nothing to commit")
    body = f"Generated by the {summary['product']} {summary['version']} release."
    if run_url:
        body += f"\n\nWorkflow run: {run_url}"
    return {
        "query": (
            "mutation($input: CreateCommitOnBranchInput!) {"
            " createCommitOnBranch(input: $input) { commit { oid url } } }"
        ),
        "variables": {
            "input": {
                "branch": {"repositoryNameWithOwner": repository, "branchName": branch or summary["branch"]},
                "message": {"headline": summary["title"], "body": body},
                "expectedHeadOid": head_oid,
                "fileChanges": {"additions": additions},
            }
        },
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    commands = parser.add_subparsers(dest="command", required=True)

    place_cmd = commands.add_parser("place", help="validate the artifact and place its files")
    place_cmd.add_argument("--component", required=True)
    place_cmd.add_argument("--version", required=True)
    place_cmd.add_argument("--artifact", required=True, type=Path, help="the extracted artifact directory")
    place_cmd.add_argument("--repo", required=True, type=Path, help="the intentional.foo checkout")
    place_cmd.add_argument("--date", required=True, help="the release date, YYYY-MM-DD")
    place_cmd.add_argument("--summary", required=True, type=Path, help="where to write the JSON summary")
    place_cmd.add_argument("--body", type=Path, help="where to write the pull request body")
    place_cmd.add_argument("--run-url", default="", help="the workflow run that published it, for the pull request body")

    payload_cmd = commands.add_parser("payload", help="build the createCommitOnBranch GraphQL request")
    payload_cmd.add_argument("--summary", required=True, type=Path)
    payload_cmd.add_argument("--repo", required=True, type=Path)
    payload_cmd.add_argument("--repository", required=True, help="owner/name")
    payload_cmd.add_argument("--head-oid", required=True, help="the commit the branch points at")
    payload_cmd.add_argument("--branch", default="", help="the branch to commit on; default: the publication branch")
    payload_cmd.add_argument("--run-url", default="")
    payload_cmd.add_argument("--output", required=True, type=Path)

    check_cmd = commands.add_parser("check", help="check the release notes and changelogs in a checkout")
    check_cmd.add_argument("--repo", type=Path, default=Path(__file__).resolve().parent.parent, help="the intentional.foo checkout; default: this one")

    args = parser.parse_args(argv)
    try:
        if args.command == "place":
            summary = place(args.component, args.version, args.artifact, args.repo, args.date)
            args.summary.write_text(json.dumps(summary, indent=2) + "\n", "utf-8")
            if args.body:
                args.body.write_text(pr_body(summary, args.run_url or None), "utf-8")
            for change in summary["changes"]:
                print(f"{change['status']}: {change['path']}")
            if summary["changelog_kept"]:
                print(f"kept: the changelog on main, which is from the newer release {summary['changelog_kept']}")
            if not summary["changes"]:
                print("nothing to change: the release is already published")
        elif args.command == "check":
            problems = check_repo(args.repo)
            for problem in problems:
                print(f"error: {problem}", file=sys.stderr)
            if problems:
                print("error: release notes and changelogs hold no raw HTML; see docs/developer/publish-release.md", file=sys.stderr)
                return 1
        else:
            summary = json.loads(args.summary.read_text("utf-8"))
            payload = commit_payload(summary, args.repo, args.repository, args.head_oid, args.run_url or None, args.branch or None)
            args.output.write_text(json.dumps(payload) + "\n", "utf-8")
    except PublishError as error:
        print(f"error: {error}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
