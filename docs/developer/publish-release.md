# Publishing a release to intentional.foo

Each component release opens a pull request on intentional.foo with the files it generates: its JSON schemas, its changelog and its release notes. The release workflow of the component calls the reusable workflow [`publish-release.yml`](../../.github/workflows/publish-release.yml), which runs in the caller's own workflow run.

The components are `intentional`, the command line tool in [wyrd-company/intentional-cli](https://github.com/wyrd-company/intentional-cli), and `intentional-release`, Intentional Release in [wyrd-company/intentional-release](https://github.com/wyrd-company/intentional-release).

## What it does

1. Downloads the artifact the caller uploaded earlier in the same run.
2. Mints a token for wyrd-company/intentional.foo alone, with contents and pull requests write, from the GitHub App's credentials.
3. Checks out [`scripts/publish_release.py`](../../scripts/publish_release.py) at the commit the caller pinned the workflow to, and `main` beside it. The script validates the artifact and places its files in `main`:

   | Artifact | Placed at |
   |---|---|
   | `schemas/<path>` | `public/schemas/<path>`, served at `https://intentional.foo/schemas/<path>` |
   | `CHANGELOG.md` | `docs/user/changelogs/<component>.md`, with front matter `component` and `version` added, unless the changelog there is from a newer release (see below) |
   | `release-notes.md` | `docs/user/releases/<component>/<version>.md`, with front matter `component`, `version`, `date` and `title` added |

   When any of these files changed, the script also writes a change intent, `.intentional/intents/publish-<component>-<version>.md`, because the site deploys only what an intent releases. Merging the pull request then releases the site with the new pages and schemas.

4. Commits the files through the GitHub API, so GitHub signs the commit as the App, as one commit on top of `main`. It makes the commit on a temporary branch, `publish-tmp/<component>/<version>/<run id>-<attempt>`, then, in one atomic update, points the branch `publish/<component>/<version>` at it and deletes the temporary branch.
5. Opens a pull request against `main`, or updates the open one from that branch of wyrd-company/intentional.foo, and returns its URL. A pull request from a fork's branch of the same name is never taken for it.

A rerun with the same artifact changes nothing. A rerun after `main` moved, or with a different artifact, replaces the branch's commit with a new one on top of `main`, so commits pushed to the branch by hand are lost. The branch only moves once the new commit exists, and only if it still points where it did when the run read it: a run that fails, or finds that the branch moved meanwhile, leaves the branch and its pull request as they were, and a rerun tries again. When everything is already on `main`, it opens no pull request and returns an empty URL.

## Inputs, secrets and outputs

| Name | Kind | Required | Meaning |
|---|---|---|---|
| `component` | input, string | yes | `intentional` or `intentional-release` |
| `version` | input, string | yes | The version released, SemVer without a leading `v` or build metadata, such as `0.2.0` or `1.0.0-rc.1` |
| `artifact` | input, string | yes | The name of the artifact uploaded earlier in the same run |
| `date` | input, string | yes | The release date, `YYYY-MM-DD`, such as the date of the release's tag. It is the date on the release page, so pass the same date on every retry of a release |
| `dry-run` | input, boolean | no | Validate and place the files and show the diff, but open no pull request. Default `false`. Needs no secrets |
| `app-client-id` | secret | unless dry run | The Client ID of the GitHub App |
| `app-private-key` | secret | unless dry run | A private key of the GitHub App |
| `pull-request-url` | output | | The URL of the pull request opened or updated, or empty |

## The artifact

```tree
.
├── release-notes.md   # Required. The release notes as Markdown, without front matter
├── CHANGELOG.md       # Optional. The component's full generated changelog
└── schemas/           # Optional. JSON schemas, laid out as their URL path under /schemas/
    └── 0.2/
        └── config     # Served at https://intentional.foo/schemas/0.2/config
```

The workflow refuses the artifact, and opens nothing, when:

- it holds anything else at the top level, a symbolic link, or a path segment that starts with a dot or uses characters other than letters, digits, `.`, `_` and `-`;
- a schema is not a JSON object whose `$id` is its URL, `https://intentional.foo/schemas/<path>`, which is the check the site's CI runs ([`scripts/check_schemas.py`](../../scripts/check_schemas.py)), so a dry run fails where the pull request would;
- a schema already published under the same path has different content: a published schema never changes, so publish the change under a new schema version;
- a file is not UTF-8, has CR line endings, or is larger than 1 MiB, or the artifact holds more than 200 files;
- `release-notes.md` is missing, empty, or starts with front matter, or `CHANGELOG.md` starts with front matter;
- `release-notes.md` or `CHANGELOG.md` holds raw HTML outside code spans and fenced code blocks, such as `<div>`, `<img>` or `<!-- -->`. The site would render it as HTML, and these files come from another repository. Write it as Markdown, put it in code, or escape the `<` as `\<`. Where the check cannot tell a code span from HTML the way a Markdown parser would, it reads the text as HTML: an indented code block, a code span in a table that holds a `|`, or a paragraph with an unpaired backtick. Use a fenced code block there.

## The changelog is the newest release's

The changelog on the site is the whole changelog as of the component's newest release, and its front matter `version` says which release that is. So that replaying an older release, or releasing a fix on an older line, never rolls it back:

- When the changelog there is from a newer version than the one being published (by SemVer precedence, so `1.0.0-rc.1` is older than `1.0.0`), the workflow keeps it, places the older release's page and schemas, and says so in the pull request. A replay of an already published older release then changes nothing.
- When the changelog there is from an older version, the release must include `CHANGELOG.md`, or the workflow refuses it. A component that has never published a changelog needs none.

`task check:releases`, part of `task check` and so of CI, runs the same HTML check over every file in `docs/user/releases/` and `docs/user/changelogs/`, and checks each changelog's `version` is the newest release page of its component in `docs/user/releases/`. A hand edit or two release pull requests merged out of order, which would leave an older changelog in place of a newer one, then fail it. The workflow runs the check on what it placed before it opens a pull request.

## Calling it

```yaml
jobs:
  release:
    runs-on: ubuntu-latest
    permissions:
      contents: write
    outputs:
      version: ${{ steps.release.outputs.version }}
      date: ${{ steps.release.outputs.date }}
    steps:
      # ... release, then gather the generated files:
      - uses: actions/upload-artifact@<sha>  # vX.Y.Z
        with:
          name: intentional-foo
          path: site-files/
          if-no-files-found: error

  publish-site:
    needs: release
    permissions: {}
    uses: wyrd-company/intentional.foo/.github/workflows/publish-release.yml@<sha>  # main
    with:
      component: intentional
      version: ${{ needs.release.outputs.version }}
      artifact: intentional-foo
      date: ${{ needs.release.outputs.date }}
    secrets:
      app-client-id: ${{ secrets.INTENTIONAL_FOO_APP_CLIENT_ID }}
      app-private-key: ${{ secrets.INTENTIONAL_FOO_APP_PRIVATE_KEY }}
```

`site-files/` holds `release-notes.md`, `CHANGELOG.md` and `schemas/` at its top level. Pin the reusable workflow to a commit SHA, as every action is pinned. The workflow runs `scripts/publish_release.py` from that same commit, found from `job.workflow_sha`, so the pin fixes the code that runs as well as the workflow, and the files are compared with and committed on top of `main`. The pull request's CI on intentional.foo still checks the result against `main`'s own checks.

## The GitHub App

- **Permissions:** repository Contents read and write, and Pull requests read and write. Metadata read comes with them. It needs nothing else, and no organisation permissions.
- **Branches:** it creates and updates `publish/*` branches, and creates and deletes `publish-tmp/*` branches. A ruleset that restricts creating, updating or deleting branches must let the App do that for both.
- **Installation:** on wyrd-company/intentional.foo only. The token the workflow mints is scoped to that one repository and those two permissions, whatever the installation allows.
- **Secrets:** the App's Client ID and a private key, stored as Actions secrets in each calling repository (wyrd-company/intentional-cli and wyrd-company/intentional-release), or as organisation secrets shared with those two repositories only.
- A pull request opened with the App's token triggers CI on intentional.foo, which a pull request opened with a `GITHUB_TOKEN` would not.
