# Astro site template

Create a repository from this template, open it in the devcontainer, and run:

```sh
./init.sh
```

The initializer derives the site name from the Git origin, prepares the package
metadata and starter README, removes the default Astro favicon, and commits the
initialized scaffold. Rebuild the devcontainer afterward.

## Design workflow

1. Fill in the concept in `docs/concepts/`: what the product is, its parts, what
   it does and what it leaves out. If the product already has a concept, in its
   product repository for example, use that one and delete the starter.
2. Prompt your AI agent: "Use the design-prototyping skill and create N alternatives."
3. Compare the alternatives with the switcher, and refine them with the agent
   until one is chosen.

The method comes from the `designing` skill in
[wyrd-company/skills](https://github.com/wyrd-company/skills); the
`design-prototyping` skill adds what is specific to this template.

## Deployment configuration

Set the `DEPLOY_TARGET` repository variable to `cf_pages` or `gh_pages`. Leaving
it unset skips deployment.

Cloudflare Pages deployments require these repository secrets:

- `CLOUDFLARE_ACCOUNT_ID`
- `CLOUDFLARE_PROJECT_ID`
- `CLOUDFLARE_PAGES_API_TOKEN`
