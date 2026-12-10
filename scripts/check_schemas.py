#!/usr/bin/env python3
"""Check the published JSON schemas under public/schemas/.

A schema's URL is permanent: tools write it into users' files and read it back
years later. Three checks protect that.

  content    Every file under public/schemas/ is a regular file of JSON whose
             "$id" is the URL the site serves it at,
             https://intentional.foo/schemas/<path>, and no rule in
             public/_redirects or public/_headers can change that response.
  built      The built site serves each schema file at dist/schemas/<path>
             with the same bytes, adds nothing beside them, and its own
             _redirects and _headers, and any Pages Function, leave them alone.
  immutable  Against a base ref, a change adds files under public/schemas/ and
             never modifies, deletes or renames one.

Usage: check_schemas.py content
       check_schemas.py built [DIST]
       check_schemas.py immutable BASE_REF
"""

import argparse
import json
import os
import re
import stat
import subprocess
import sys
from urllib.parse import unquote, urlsplit
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SCHEMAS = "public/schemas"
URL_BASE = "https://intentional.foo/schemas/"


def reject_constant(name: str):
    """Refuse NaN, Infinity and -Infinity, which Python accepts but JSON does not."""
    raise ValueError(f"{name} is not JSON")


def schema_files(root: Path) -> tuple[list[Path], list[str]]:
    """Return the files under public/schemas/, and one message for each entry that is not a regular file or directory.

    A symlink would publish bytes from outside the protected tree, which the immutability check never sees change, so every symlink is refused: to a file, to a directory, and on the way to public/schemas/ itself.
    """
    problems = []
    for part in (root / "public", root / SCHEMAS):
        if part.is_symlink():
            problems.append(f"{part.relative_to(root).as_posix()}: a symlink. Schemas must be regular files in the repository.")
    if problems:
        return [], problems
    base = root / SCHEMAS
    if not base.is_dir():
        return [], []
    files = []
    for directory, dirnames, filenames in os.walk(base, followlinks=False):
        for name in sorted(dirnames + filenames):
            path = Path(directory) / name
            rel = f"{SCHEMAS}/{path.relative_to(base).as_posix()}"
            mode = path.lstat().st_mode
            if stat.S_ISLNK(mode):
                problems.append(f"{rel}: a symlink. Schemas must be regular files in the repository.")
            elif stat.S_ISREG(mode):
                files.append(path)
            elif not stat.S_ISDIR(mode):
                problems.append(f"{rel}: not a regular file")
        # os.walk lists a symlink to a directory among the directories; it was refused above, and is not entered.
        dirnames[:] = [d for d in dirnames if not (Path(directory) / d).is_symlink()]
    return sorted(files), problems


def check_content(root: Path) -> list[str]:
    """Return one message for each schema file that is not valid and in place."""
    base = root / SCHEMAS
    files, problems = schema_files(root)
    if problems:
        return problems
    if not files:
        return [f"no schemas found under {SCHEMAS}/"]
    for path in files:
        rel = path.relative_to(base).as_posix()
        try:
            document = json.loads(path.read_text(encoding="utf-8"), parse_constant=reject_constant)
        except (ValueError, OSError) as error:
            # JSON is also valid YAML, so a .yml URL serves JSON too.
            problems.append(f"{SCHEMAS}/{rel}: not valid JSON: {error}")
            continue
        if not isinstance(document, dict):
            problems.append(f"{SCHEMAS}/{rel}: a schema must be a JSON object")
            continue
        expected = URL_BASE + rel
        if document.get("$id") != expected:
            problems.append(
                f'{SCHEMAS}/{rel}: "$id" is {document.get("$id")!r}, expected {expected!r}'
            )
    problems.extend(check_routing(root / "public", [p.relative_to(base).as_posix() for p in files]))
    return problems


# Cloudflare Pages routing files. A _redirects rule can send a schema URL elsewhere, and a _headers rule can change how its body is read.
PREFIX = "/schemas/"
# The headers each schema response must carry, and the ones that would change what a client does with the body.
REQUIRED_HEADERS = {"content-type": "application/schema+json", "access-control-allow-origin": "*"}
FORBIDDEN_HEADERS = {"location", "refresh", "content-encoding", "content-disposition"}


def rule_path(source: str) -> str:
    """Return the path part of a rule's source, which may be a full URL, decoded and lower-cased so no spelling slips past."""
    if "://" in source:
        source = urlsplit(source).path or "/"
    return unquote(source).lower()


def could_match_schemas(source: str) -> bool:
    """Whether a rule's source could match /schemas or a path under it, through its literal text, a splat or a placeholder."""
    path = rule_path(source)
    target = PREFIX
    i = j = 0
    while i < len(path):
        if j == len(target):
            return True
        char = path[i]
        if char == "*":
            return True
        # A placeholder is a whole segment, so it can stand for "schemas".
        if char == ":" and path[i - 1 : i] == "/" and re.match(r":[a-z]", path[i:]):
            return True
        if char != target[j]:
            return False
        i += 1
        j += 1
    # The source ended: it names /schemas/, /schemas or the start of a path under it.
    return j >= len(target) - 1


def pattern_regex(source: str) -> re.Pattern:
    """Turn a rule's source into a regular expression for the paths it matches."""
    parts = re.split(r"(\*|(?<=/):[a-z]\w*)", rule_path(source))
    regex = "".join(
        ".*" if part == "*" else "[^/]+" if part.startswith(":") else re.escape(part) for part in parts
    )
    return re.compile(regex)


def redirect_rules(text: str) -> list[tuple[int, str]]:
    """Return the source of each rule in a _redirects file, with its line number."""
    rules = []
    for number, line in enumerate(text.splitlines(), 1):
        fields = line.split("#", 1)[0].split()
        if fields:
            rules.append((number, fields[0]))
    return rules


def header_rules(text: str) -> list[tuple[str, list[tuple[str, str | None]]]]:
    """Return each rule in a _headers file: its source, and its headers, with None for a header the rule removes."""
    rules = []
    for line in text.splitlines():
        if not line.strip() or line.lstrip().startswith("#"):
            continue
        if not line[0].isspace():
            rules.append((line.strip(), []))
        elif rules:
            entry = line.strip()
            if entry.startswith("!"):
                rules[-1][1].append((entry[1:].strip().lower(), None))
            else:
                name, _, value = entry.partition(":")
                rules[-1][1].append((name.strip().lower(), value.strip()))
    return rules


def check_routing(folder: Path, schema_paths: list[str]) -> list[str]:
    """Return one message for each rule in folder's _redirects and _headers that could change a schema's response."""
    problems = []
    shown = folder.name
    redirects = folder / "_redirects"
    if redirects.is_file():
        for number, source in redirect_rules(redirects.read_text(encoding="utf-8")):
            if could_match_schemas(source):
                problems.append(
                    f"{shown}/_redirects:{number}: {source} could match a path under {PREFIX}. A published schema URL must never redirect."
                )
    headers = folder / "_headers"
    rules = header_rules(headers.read_text(encoding="utf-8")) if headers.is_file() else []
    for rel in schema_paths:
        url = PREFIX + rel
        applied: dict[str, str] = {}
        for source, entries in rules:
            if not pattern_regex(source).fullmatch(url.lower()):
                continue
            for name, value in entries:
                if value is None:
                    applied.pop(name, None)
                else:
                    applied[name] = f"{applied[name]}, {value}" if name in applied else value
        for name in sorted(FORBIDDEN_HEADERS & applied.keys()):
            problems.append(f"{shown}/_headers: sets {name} on {url}, which changes what a client does with the schema")
        for name, value in REQUIRED_HEADERS.items():
            if applied.get(name) != value:
                problems.append(f"{shown}/_headers: {url} gets {name}: {applied.get(name)!r}, expected {value!r}")
    return problems


def check_built(root: Path, dist: Path) -> list[str]:
    """Return one message for each way the built site does not serve the schema files exactly as they are in public/schemas/."""
    files, problems = schema_files(root)
    if problems:
        return problems
    base = root / SCHEMAS
    built = dist / "schemas"
    expected = {path.relative_to(base).as_posix() for path in files}
    for path in files:
        rel = path.relative_to(base).as_posix()
        target = built / rel
        if target.is_symlink() or not target.is_file():
            problems.append(f"dist/schemas/{rel}: not built as a file")
        elif target.read_bytes() != path.read_bytes():
            problems.append(f"dist/schemas/{rel}: differs from {SCHEMAS}/{rel}")
    # Anything else under dist/schemas/, such as a page Astro rendered at config.html or config/index.html, could answer a schema URL.
    if built.is_dir():
        for directory, dirnames, filenames in os.walk(built):
            for name in filenames:
                rel = (Path(directory) / name).relative_to(built).as_posix()
                if rel not in expected:
                    problems.append(f"dist/schemas/{rel}: built but not in {SCHEMAS}/, so it could answer a schema URL")
    # A Pages Function runs before the static files and can answer any URL.
    for function in (dist / "_worker.js", root / "functions"):
        if function.exists():
            problems.append(f"{function.relative_to(root).as_posix()}: a Pages Function could answer a schema URL; this site serves static files only")
    problems.extend(check_routing(dist, sorted(expected)))
    return problems


def git(root: Path, *args: str) -> str:
    result = subprocess.run(
        ["git", *args], cwd=root, capture_output=True, text=True, check=False
    )
    if result.returncode != 0:
        raise RuntimeError(f"git {' '.join(args)} failed: {result.stderr.strip()}")
    return result.stdout


def check_immutable(root: Path, base_ref: str) -> list[str]:
    """Return one message for each published schema changed since the merge base."""
    try:
        merge_base = git(root, "merge-base", base_ref, "HEAD").strip()
        # Compared with the working tree, so an uncommitted edit fails too.
        # --no-renames reports a move as a delete and an add: the old URL is gone.
        diff = git(root, "diff", "--name-status", "--no-renames", "-z", merge_base, "--", SCHEMAS)
    except RuntimeError as error:
        return [f"cannot compare with {base_ref}: {error}"]
    problems = []
    fields = [f for f in diff.split("\0") if f]
    for status, path in zip(fields[0::2], fields[1::2]):
        if status != "A":
            what = {"M": "modified", "D": "deleted", "T": "changed type of"}.get(status, status)
            problems.append(
                f"{path}: {what}. A published schema never changes: add a new version at a new path."
            )
    return problems


def main(argv: list[str]) -> int:
    parser = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    sub = parser.add_subparsers(dest="check", required=True)
    sub.add_parser("content", help="check each schema is JSON whose $id is its URL")
    built = sub.add_parser("built", help="check the built site serves each schema unchanged")
    built.add_argument("dist", nargs="?", default="dist", help="the built site, dist/ by default")
    immutable = sub.add_parser("immutable", help="check no published schema changed")
    immutable.add_argument("base_ref", help="the branch the change merges into, such as origin/main")
    args = parser.parse_args(argv)

    if args.check == "content":
        problems = check_content(ROOT)
    elif args.check == "built":
        problems = check_built(ROOT, Path(args.dist).resolve())
    else:
        problems = check_immutable(ROOT, args.base_ref)
    for problem in problems:
        print(f"error: {problem}", file=sys.stderr)
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
