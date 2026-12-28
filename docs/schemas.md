# Published schemas

`public/schemas/` serves the schemas whose addresses the `intentional` command line tool wrote into users' files. The rule: every `$schema` or `$id` address a released version wrote is served at that exact address, forever, and the schema there accepts every document any released version wrote with that address. Where versions shipped different definitions for one address, the served schema accepts what any of them accepts. [CONTRIBUTING.md](../CONTRIBUTING.md) says how a change is checked. The schemas, and the documents in `tests/schema-documents/` that test them, are licensed under the [Apache License 2.0](../LICENSES/Apache-2.0.txt), as in the `intentional` command line tool.

## How the addresses were found

For each version tag `0.1.0` to `0.6.2` of the `intentional` CLI, `git grep` listed every `intentional.foo/schemas` and `wyrd.foo` schema address in the source. Then each address was traced to the code that writes it, such as a `schema: ...to_owned()` field set when serializing, and to the file it lands in. An address that only appears in a schema file's `$id`, a `$ref`, a test or an unused constant was not written. The wyrd.foo search found no address written by the tool: `wyrd.foo/schemas/docs/v1.json` (from `0.3.0`) is the editor hint in the repository's own `docs/user/docs.yml`, and `wyrd.foo/toha/schemas/applied-record/1` (from `0.6.0`) is in the repository's own `.toha.json`.

`wyrd-company/intentional-cli` and `wyrd-company/intentional` on GitHub both have the tags `0.1.0` to `0.6.1`; later releases are in `wyrd-company/intentional-cli`. The survey uses these exact version tags. `0.6.0` is tagged but has no GitHub release and is not on crates.io. `0.6.2` was never published: its GitHub release stayed a draft, crates.io has no `0.6.2`, and `0.6.3` replaced it. It is covered anyway, since a release from that commit would write its addresses: it writes no address `0.6.1` does not, and its only schema change is the stricter `0.2/config` definition in the table below. `0.6.3` changes no schema and writes no address `0.6.2` does not.

## Addresses written, and served

Each address was traced to every tag whose code writes it, and to the definition each of those tags shipped for it (the blob at that tag). The same blob in a run of tags is one definition.

| Address under `https://intentional.foo/schemas/` | Written by | Into | Definitions those tags shipped | Served schema |
|---|---|---|---|---|
| `config.yml` | `0.1.0` to `0.4.1` (by `init`); `0.5.0` to `0.6.2` when `init` upgrades a `contract-1` configuration, which keeps the old address | `.intentional/config.yml` (`$schema`) | none in `0.1.0` and `0.1.1`; `schemas/config.yml` at `0.1.2` (same to `0.2.0`), `0.2.1` (same to `0.3.0`) and `0.4.0` (same to `0.4.1`); from `0.5.0`, `docs/specifications/release-workspace.schema.yml`, whose `$schema` property allows this address | `anyOf` of four definitions under `$defs` (`intentional-0.1.0-to-0.1.1`, `intentional-0.1.2-to-0.2.0`, `intentional-0.2.1-to-0.3.0`, `intentional-0.4.0-to-0.4.1`) and a `$ref` to `0.2/config` for `0.5.0` and later |
| `init-plan.yml` | `0.1.2` to `0.4.1` | `.intentional/init-plan.yml` (`$schema`) | `schemas/init-plan.yml` at `0.1.2` (same to `0.1.3`), `0.1.4` (same to `0.3.0`) and `0.4.0` (same to `0.4.1`) | `anyOf` of the three, under `$defs` (`intentional-0.1.2-to-0.1.3`, `intentional-0.1.4-to-0.3.0`, `intentional-0.4.0-to-0.4.1`). Their `inferred-config` refers to `config.yml`, so it accepts every configuration that address accepts |
| `0.2/config` | `0.5.0` to `0.6.2` | `.intentional/config.yml` (`$schema`, by `init`) | `docs/specifications/release-workspace.schema.yml` at `0.5.0` (same to `0.6.1`) and at `0.6.2`, which made discovery paths stricter | `anyOf` of the two, under `$defs` (`intentional-0.5.0-to-0.6.1`, `intentional-0.6.2`) |
| `0.2/init-plan` | `0.5.0` to `0.6.2` | `.intentional/init-plan.yml` (`$schema`) | `docs/specifications/initialization-plan.schema.yml`, the same blob in every tag | that definition, as it is |
| `0.6/config` | `0.6.7` and later when `init` generates a configuration with a prefixed primary or workspace tag | `.intentional/config.yml` (`$schema`) | `docs/specifications/release-workspace-0.6.schema.yml` | that definition, as it is |
| `0.6/init-plan` | `0.6.7` and later for a plan with a prefixed primary tag suggestion or an inferred configuration that uses prefixed tags or names the `0.6/config` schema | `.intentional/init-plan.yml` or structured `init` output (`$schema`) | `docs/specifications/initialization-plan-0.6.schema.yml` | that definition, as it is |
| `0.3/release-plan` | `0.5.0` to `0.6.2` | the release plan JSON (`$schema`) | `docs/specifications/release-plan.schema.yml`, the same blob in every tag | that definition, as it is |
| `release-model/1` | `0.5.0` to `0.6.2` | `.intentional/release-model.json` (`$schema`) | `docs/specifications/release-model.schema.yml`, the same blob in every tag | that definition, as it is |

`0.1.0` and `0.1.1` shipped no schema, and their configuration has another shape (`packages` instead of `contract` and `release-units`). The `intentional-0.1.0-to-0.1.1` definition was written for this site from the `Config`, `Settings`, `PackageConfig` and `Projection` types in `crates/core/src/config.rs` and the `Adapter`, `Bump` and `ProjectionMode` types in `crates/core/src/model.rs` at `0.1.0`, which `0.1.1` did not change, and from the checks in `Config::validate`. Its `$comment` says so.

### How a schema with several definitions is assembled

`scripts/merge-schema-versions.mjs` builds it from the definitions, newest first: `node scripts/merge-schema-versions.mjs ADDRESS LABEL=FILE... [LABEL=@URL...]`. Each definition goes under `$defs/<label>`, named for the tags that shipped it, without its own `$schema` and `$id`. Every reference it makes to itself (`#/...` or `ADDRESS#/...`) is rewritten to point inside its label, so it means what it meant on its own; relative references such as `config.yml` still resolve against the address. The top level is an `anyOf` with one `$ref` per definition, plus a `$ref` to another address for versions whose definition is served there. Every name in a definition's `$defs` is also kept at the top level as an `anyOf` of each definition that has it, so a reference from another schema, such as `0.2/config#/$defs/stable-id` from `0.2/init-plan`, keeps working and accepts what any version accepted. The `$id` is the address and the title is the newest definition's.

### Tests

`tests/schema-documents/valid/<address>/` holds documents released versions wrote, each named for the version that wrote it, and `tests/schema-documents.test.mjs` (in `task test`) checks the schema served at that address accepts each one. `tests/schema-documents/invalid/<address>/` holds documents each schema must reject, so a schema that accepts anything fails. The documents come from:

- the release binaries of `wyrd-company/intentional`, checksum-verified against each release's `SHA256SUMS`: `init` in a sample workspace with an npm package and a Cargo crate (`<version>-init`), `init` in a Changesets workspace with one pending changeset (`<version>-changesets`), `init` on the configuration `0.3.0` wrote (`<version>-upgrade-from-0.3.0`), and `plan` after one change intent (`<version>-plan`);
- the CLI repository's own fixtures: `docs/specifications/fixtures/released-<version>/config.yml` (`<version>-cli-fixture`), and the release plan and Release Model fixtures (`0.5.0-fixture-*`, the same in every later tag).

The `0.6/config` and `0.6/init-plan` fixtures come from initializing a repository with a prefixed primary tag template using Intentional 0.6.7. `0.6.2` has no release binary, so its documents are the fixtures only.

## Addresses not written by any release

Released versions never wrote these, so they are not required. The rows marked Served are still served because the tool's schemas and Intentional Release name them, or to keep a retired address frozen.

| Address | Why served or not |
|---|---|
| `0.2/change-intent`, `0.2/tag-record` | Served. The `$id` of schemas that `0.5.0` and later embed, but no code writes them into a file. Each is the same blob in every tag from `0.5.0` to `0.6.2`, served as it is. |
| `release-approval/1` | Served (frozen). The v1 `$id` of Intentional Release's approval service and standalone plan schema, `docs/specifications/release-approval.schema.v1.json` on `wyrd-company/intentional-release` (publish-only and `cloudflare-worker` plans). Kept frozen at this address under the schema immutability rule. |
| `release-approval/2` | Served (frozen). The v2 `$id` of Intentional Release's approval service and standalone plan schema, `docs/specifications/release-approval.schema.v2.json` on `wyrd-company/intentional-release`, extending `release-approval/1` with `github-pages` deployment plans. Kept frozen at this address under the schema immutability rule. |
| `release-approval/3` | Served (frozen). The v3 `$id` of Intentional Release's approval service and standalone plan schema, `docs/specifications/release-approval.schema.v3.json` on `wyrd-company/intentional-release`, extending `release-approval/2` with `pypi` and `nuget` publish targets. Kept frozen at this address under the schema immutability rule. |
| `release-approval/4` | Served. The v4 `$id` of Intentional Release's approval service and standalone plan schema, `docs/specifications/release-approval.schema.v4.json` on `wyrd-company/intentional-release`, extending `release-approval/3` with `scoop`, `winget` and `chocolatey` Windows package manager publish targets and served from a byte-identical copy in this repository. |
| `release-messages/1` | Served (frozen). The retired saga message schema of Intentional Release, removed in `wyrd-company/intentional-release#156` and superseded by `release-approval/1`. Kept frozen at this address under the schema immutability rule. |
| `release-plan.yml`, `tag-record.yml` (`0.1.2` to `0.4.1`) | Not served. Only the `$id` of the schema files of those tags, and the code never wrote them. |
| `change-intent.yml` (`0.5.0` to `0.6.2`) | Not served. An unused constant, and no schema ever had it as `$id`. |
| `0.2/release-plan`, `0.3/config`, `1/config`, `release-model/2` | Not served. Only in tests, fixtures and design text. |

## Content

The repository YAML is converted to JSON with the key order kept and comments dropped. `config.yml` and `init-plan.yml` are served as JSON too, which is valid YAML. Each file's `$id` equals its address.

A definition at a published address can never change, so a released version that ships a different definition must write a new address.
