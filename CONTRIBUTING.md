# Contributing to intentional.foo

## Reporting an issue

Report a bug, a wrong or missing page, or an idea in [GitHub issues](https://github.com/wyrd-company/intentional.foo/issues). Say which page or path it concerns, what you expected and what you saw, and the browser and screen width when it is about how the site looks.

## Setting up

Open the repository in its dev container, which brings Node, pnpm and Task. Then install the dependencies, Lefthook among them, and the git hooks, and start the site:

```sh
task install
task dev
```

When resolving dependencies, pnpm waits three days after each dated release, even if some versions of the package have no publish date. [pnpm-workspace.yaml](pnpm-workspace.yaml) lists the packages we maintain that skip the wait. CI and deploys install from the committed lockfile.

## Making a change

Branch from `main` with a short semantic name, such as `fix/docs-nav-overflow`. Write each commit as a [Conventional Commit](https://www.conventionalcommits.org), such as `fix: keep the docs navigation inside the viewport`, and say why in the body. The `commit-msg` hook checks the subject.

Open a pull request against `main`. Its description says what changed and why, and how you checked it. A change to how the site looks includes the page and screen width you checked it at. Every pull request needs `task check` green in CI and a review before it merges.

By submitting a contribution you license it to Wyrd Company as [LICENSE](LICENSE) says.

## Recording a change

The site is versioned with [`intentional`](https://intentional.foo/) as one release unit, `intentional-foo`, whose version lives in `package.json`. A change a visitor can see or use, such as a new page, a fixed page or new documentation, records a change intent in the same pull request:

```sh
pnpm exec intentional add --release-unit intentional-foo:minor --message "Add the install guide for intentional."
```

The bump says how significant the change is: `major` breaks something a reader relied on, `minor` adds a capability and `patch` fixes a defect. Before 1.0.0, `major` gives `0.(x+1).0` and the others give `0.x.(y+1)`. Write the message as the line a reader of the changelog should see, and commit the new file under `.intentional/intents/` with the change. A change nobody sees, such as a tooling or CI change, needs no intent. Never edit the version in `package.json` or `CHANGELOG.md` by hand: `intentional apply` writes both when a release is prepared. `task check` validates the intents.

## Checking a change

Run every check CI runs, before pushing:

```sh
task check
```

To add a docs page, add a Markdown file to `docs/user/cli/` or `docs/user/release/` with `title`, `description`, `kind` (`tutorial`, `how-to`, `explanation` or `reference`) and `order` in its front matter. `task check` builds the site and fails on a link, image or fragment that does not resolve.

Where a page shows the current release of `intentional`, such as the output of `intentional --version`, write `{{intentional-version}}` inside the code. The build fills in the newest version in `docs/user/releases/intentional/` that is not a prerelease.

The GIF on the CLI overview page is recorded from [docs/user/cli/assets/demo.tape](docs/user/cli/assets/demo.tape). When the commands it shows change, edit the tape and run `task docs:demo`. It needs [VHS](https://github.com/charmbracelet/vhs), gifsicle, jq and the `intentional` you want to show on your `PATH`, and it rewrites `demo.gif`.

`task lint` and `task format` run the linters and the formatter on their own, and `task build` builds the site into `dist/`.

Every page also has a Markdown copy beside it (`/docs/cli/install/` is `/docs/cli/install.md`), listed in `/llms.txt`, and the docs and release notes are searchable from the index that `task build` writes with Pagefind (`dist/pagefind/`, so search works in `task preview` and not in `task dev`). To publish a release, add its notes as `docs/user/releases/<component>/<version>.md` with `component` (`intentional` or `intentional-release`), `version`, `date` and `title` in its front matter, and the component's whole changelog as `docs/user/changelogs/<component>.md`, with `component` and the `version` of that newest release in its front matter. The publish workflow shifts the notes' headings so the highest is `##`, under the page's own title. Neither file may hold raw HTML outside code, which `task check:releases` checks. They appear at `/releases/` and in `/releases.xml`.

## Published schemas

`public/schemas/` holds the JSON schemas the `intentional` command line tool and Intentional Release write into users' files, each at the path of its URL: `public/schemas/0.2/config` is `https://intentional.foo/schemas/0.2/config`. Published schemas never change and are never deleted, because tools and users depend on the URL for good. To change one, add the new version at a new path. A pull request that modifies, renames or deletes an existing schema fails CI.

Each schema is a regular file (never a symlink) of JSON, and its `$id` is its URL. No rule in `public/_redirects` may match a path under `/schemas/`, and `public/_headers` must give each schema `Content-Type: application/schema+json` and `Access-Control-Allow-Origin: *` and nothing that changes how its body is read. Run `task check:schemas` to check that, which `task check` does too. After the build, `task check` also checks that `dist/schemas/` holds exactly the same files with the same bytes, and that the built `_redirects`, `_headers` and any Pages Function leave them alone. To check a branch against its base, run `task check:schemas:immutable BASE=origin/main`.

## Publishing a component release

A release of `intentional` or Intentional Release opens a pull request here with its schemas, changelog and release notes, through the reusable workflow `publish-release.yml`. [docs/developer/publish-release.md](docs/developer/publish-release.md) says how a release workflow calls it. `task test` tests the script it runs. `task lint` checks every workflow with actionlint and zizmor, so both must be installed to run it locally.
