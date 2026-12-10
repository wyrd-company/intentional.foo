#!/usr/bin/env python3
"""Check the published JSON schemas under public/schemas/.

A schema's URL is permanent: tools write it into users' files and read it back
years later. Two checks protect that.

  content    Every file under public/schemas/ is JSON whose "$id" is the URL the
             site serves it at, https://intentional.foo/schemas/<path>.
  immutable  Against a base ref, a change adds files under public/schemas/ and
             never modifies, deletes or renames one.

Usage: check_schemas.py content
       check_schemas.py immutable BASE_REF
"""

import argparse
import json
import os
import stat
import subprocess
import sys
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
    immutable = sub.add_parser("immutable", help="check no published schema changed")
    immutable.add_argument("base_ref", help="the branch the change merges into, such as origin/main")
    args = parser.parse_args(argv)

    if args.check == "content":
        problems = check_content(ROOT)
    else:
        problems = check_immutable(ROOT, args.base_ref)
    for problem in problems:
        print(f"error: {problem}", file=sys.stderr)
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
