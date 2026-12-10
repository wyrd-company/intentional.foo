---
title: Verify a release
description: Check what was released, and from what, using Git alone.
kind: how-to
order: 50
---

`verify` checks one release from any of its annotated tags. It reads Git history only, so it needs no network and no hosting-platform credentials:

```console
intentional verify sample-library@1.2.3
intentional verify sample-library@1.2.3 --json
```

## What it checks

- The tag is annotated, carries a valid tag record, and is tagged by `Intentional <intentional@wyrd.company>` at the time of the commit it tags.
- The release plan recomputed at the commit the release was planned from has the plan digest the tag record carries.
- The release commit holds the files that applying that plan writes, and none of the intents it consumes.
- Every tag the plan names exists at the release commit, carries a tag record for the same plan digest, and has the same fixed tagger.

## Results

`verify` exits `0` when every check passes and `1` otherwise. Each failure is a diagnostic with a stable code:

| Code | Meaning |
| --- | --- |
| `tag-not-annotated` | The tag is lightweight, so it carries no tag record. |
| `plan-digest-mismatch` | The recomputed plan does not match the digest in the tag record. |
| `materialized-tree-mismatch` | The release commit does not hold what applying the plan writes. |
| `identity-tag-missing` | A tag the plan names is missing at the release commit. |

A tag that another Intentional version produced can recompute to a different digest under this version. That difference is the advisory `producing-version-differs`, and does not fail verification.

## Tags from before Intentional

Lightweight tags, and annotated tags without a tag record, are treated as history from before Intentional: they supply a version and are not checked.
