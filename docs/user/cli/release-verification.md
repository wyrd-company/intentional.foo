---
title: Verify a release
description: Check what was released, and from what, from any of a release's annotated tags, with Git history alone.
kind: how-to
order: 5
---

`verify` checks one established release from any of its annotated identity tags. It reads Git history only, so it needs no network and no hosting-platform credentials. Fetch the release's tags and the history they point at first.

## Verify a release

```console
intentional verify sample-library@1.2.3
```

A release that passes prints its commit, the guarantees it checked, and its identity tags, and exits `0`:

```text
verified sample-library@1.2.3 at 0fa718419f6887abe6db0e38cd0feb253562d0e3
guarantee: tag-record
guarantee: plan-reconstruction
guarantee: materialized-source
guarantee: identity-tags
identity tag: sample-library@1.2.3
```

`--json` prints the same result as one JSON object, with `verified`, `baseline`, `target`, `plan_digest`, `generator`, `identity_tags`, `guarantees` and `diagnostics`:

```console
intentional verify sample-library@1.2.3 --json
```

It checks four things, one for each guarantee:

- `tag-record`: the tag is annotated, carries a valid tag record, and is tagged by `Intentional <intentional@wyrd.company>` at the time of the commit it tags.
- `plan-reconstruction`: the release plan recomputed at the commit the release was planned from has the plan digest the tag record carries.
- `materialized-source`: the release commit holds the files that applying that plan writes, and none of the intents it consumes.
- `identity-tags`: every tag the plan names exists at the release commit, carries a tag record for the same plan digest, and has the same fixed tagger.

A release made under `contract-1` is rebuilt by that contract's rules, including the `component` bump mapping, so that it verifies exactly.

## Verify a baseline

`verify` takes a baseline tag the same way:

```console
intentional verify sample-library@1.2.3
```

A verified baseline reports the `baseline-reconstruction` guarantee in place of `plan-reconstruction` and `materialized-source`:

```text
verified sample-library@1.2.3 at d1452d041b3c1f1e82afcbd5e26e687542c95eaf
guarantee: tag-record
guarantee: baseline-reconstruction
guarantee: identity-tags
identity tag: sample-library@1.2.3
```

For a baseline it checks four things:

- The tag is annotated, carries a valid baseline tag record, and has the fixed tagger.
- The baseline set recomputed at the commit the tag marks, from the configuration and the tags in its history, has the baseline digest the tag record carries. The digest is computed under the generator version the tag record names.
- Every tag that `tag --baseline` creates for that set exists at that commit, carries a baseline tag record for the same digest, and has the same fixed tagger.
- Each release unit whose primary tag the baseline created has every version-bearing projection at that commit at its baseline version, as `tag --baseline` requires.

`verify` accepts what `tag --baseline` leaves out of the set and in place:

- A stream already established by a tag record is outside the set. The tag record must have the fixed tagger and agree with the tag it occupies, and either sit on an earlier commit or be a tag of a release that `verify` reconstructs at the baseline commit itself.
- A tag without a tag record, lightweight or annotated, is history from before Intentional: it supplies its version and is not checked as a baseline tag.

Any other tag of a stream keeps the stream in the set, so its tags are checked as baseline tags and fail with `identity-tag-mismatch` or `identity-tag-missing`. A tag that only later history holds counts as missing.

Commit the configuration and every version-bearing projection before `tag --baseline`: `verify` reads Git history only, so a baseline created from uncommitted configuration fails with `reconstruction-failed`, and one created from an uncommitted projection version fails with `baseline-projection-mismatch`.

## Diagnostics

`verify` exits `0` when every check passes and `1` otherwise. Each failure is a diagnostic with a stable code, such as:

```text
verification failed for v1.2.3
error [tag-not-annotated] tag v1.2.3 is lightweight; a Release tag is an annotated tag
```

The codes are:

| Code | Meaning |
| --- | --- |
| `tag-missing` | The tag does not exist. |
| `tag-not-annotated` | The tag is lightweight, so it carries no tag record. |
| `tag-record-missing` | The annotated tag carries no tag record. |
| `tag-record-invalid` | The tag record is partial or corrupt. |
| `tagger-mismatch` | The tag has no tagger, or a tagger other than `Intentional <intentional@wyrd.company>`. Tags that Intentional wrote before 0.1.6 have no tagger. |
| `reconstruction-failed` | The release or baseline cannot be rebuilt from Git history, such as a baseline created from uncommitted configuration, or one whose only source for a version is a deleted tag. |
| `plan-digest-mismatch` | The recomputed plan does not match the digest in the tag record. |
| `baseline-digest-mismatch` | The recomputed baseline set does not match the digest in the tag record. |
| `baseline-projection-mismatch` | A version-bearing projection at the baseline commit does not hold the baseline version. |
| `materialized-tree-mismatch` | The release commit does not hold what applying the plan writes. |
| `identity-tag-missing` | A tag the plan or baseline names is missing at the release commit. |
| `identity-tag-mismatch` | A tag the plan or baseline names carries no tag record, or a tag record for another release, version or digest. |

A tag that another Intentional version produced can recompute to a different digest under this version. That difference is the advisory `producing-version-differs`, and does not fail verification.

## Tags from before Intentional

Lightweight tags, and annotated tags without a tag record, are history from before Intentional. `status`, `check` and `tag --baseline` take their version from them without checking them. `verify` does not verify such a tag itself: given one, it fails with `tag-not-annotated` or `tag-record-missing`.
