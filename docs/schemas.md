# Published schemas

`public/schemas/` serves the schemas whose addresses the `intentional` command line tool wrote into users' files. The rule: every `$schema` or `$id` address a released version wrote is served at that exact address, forever, with the content of the latest released tag that wrote it. [CONTRIBUTING.md](../CONTRIBUTING.md) says how a change is checked.

## How the addresses were found

For each tag `0.1.0` to `0.6.2` in `wyrd-company/intentional-cli` (the tags match those of `wyrd-company/intentional`, which has no `0.6.2`), `git grep` listed every `intentional.foo/schemas` and `wyrd.foo` schema address in the source. Then each address was traced to the code that writes it, such as a `schema: ...to_owned()` field set when serializing, and to the file it lands in. An address that only appears in a schema file's `$id`, a `$ref`, a test or an unused constant was not written. The wyrd.foo search found no address written by the tool: `wyrd.foo/schemas/docs/v1.json` (from `0.3.0`) is the editor hint in the repository's own `docs/user/docs.yml`, and `wyrd.foo/toha/schemas/applied-record/1` (from `0.6.0`) is in the repository's own `.toha.json`.

## Addresses written, and served

| Address under `https://intentional.foo/schemas/` | Written by | Into | Served from |
|---|---|---|---|
| `config.yml` | `0.1.0` to `0.4.1` | `.intentional/config.yml` (`$schema`) | tag `0.4.1`, `schemas/config.yml` |
| `init-plan.yml` | `0.1.2` to `0.4.1` | `.intentional/init-plan.yml` (`$schema`) | tag `0.4.1`, `schemas/init-plan.yml` |
| `0.2/config` | `0.5.0` to `0.6.2` | `.intentional/config.yml` (`$schema`, by `init`) | tag `0.6.2`, `docs/specifications/release-workspace.schema.yml` |
| `0.2/init-plan` | `0.5.0` to `0.6.2` | `.intentional/init-plan.yml` (`$schema`) | tag `0.6.2`, `docs/specifications/initialization-plan.schema.yml` |
| `0.3/release-plan` | `0.5.0` to `0.6.2` | the release plan JSON (`$schema`) | tag `0.6.2`, `docs/specifications/release-plan.schema.yml` |
| `release-model/1` | `0.5.0` to `0.6.2` | `.intentional/release-model.json` (`$schema`) | tag `0.6.2`, `docs/specifications/release-model.schema.yml` |

`0.2/config` changed between `0.6.1` and `0.6.2` (discovery path validation). No version of this site ever served it, so the `0.6.2` content is the first published.

## Addresses not written by any release

Released versions never wrote these, so they are not required. The first three are still served because the tool's schemas and Intentional Release name them.

| Address | Why served or not |
|---|---|
| `0.2/change-intent`, `0.2/tag-record` | Served. The `$id` of schemas that `0.5.0` and later embed, but no code writes them into a file. |
| `release-messages/1` | Served. The `$id` of Intentional Release's message schema. |
| `release-plan.yml`, `tag-record.yml` (`0.1.2` to `0.4.1`) | Not served. Only the `$id` of the schema files of those tags, and the code never wrote them. |
| `change-intent.yml` (`0.5.0` to `0.6.2`) | Not served. An unused constant, and no schema ever had it as `$id`. |
| `0.2/release-plan`, `0.3/config`, `1/config`, `release-model/2` | Not served. Only in tests, fixtures and design text. |

## Content

The repository YAML is converted to JSON with the key order kept and comments dropped. `config.yml` and `init-plan.yml` are served as JSON too, which is valid YAML. Each file's `$id` equals its address.
