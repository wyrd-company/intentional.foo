#!/usr/bin/env bash
# Checks that the site at the environment's domain in wrangler.json serves the
# release TAG. Nothing here is about this site alone.
set -euo pipefail

site="https://$(jq -er --arg env "$ENVIRONMENT" '.env[$env].routes[0].pattern' wrangler.json)"
work="$(mktemp -d)"

# A first deployment can wait about five minutes for DNS and TLS.
for ((attempt = 1; ; attempt++)); do
  served="$(curl -fsS --max-time 10 "$site/version.txt" || true)"
  [[ "$served" == "$TAG" ]] && break
  echo "Attempt $attempt: $site serves ${served:-no version}, expected $TAG (Cloudflare version $VERSION)" >&2
  ((attempt < 30)) || exit 1
  sleep 10
done

curl -fsS --max-time 20 "$site/" -o "$work/home"
grep -qi '<html' "$work/home" || { echo "$site/ is not an HTML page" >&2; exit 1; }

# A missing page gets the site's own 404 page.
curl -fsS --max-time 20 -L "$site/404" -o "$work/404"
status="$(curl -sS --max-time 20 "$site/missing-$TAG/" -o "$work/missing" -w '%{http_code}')"
if [[ "$status" != 404 ]] || ! cmp -s "$work/404" "$work/missing"; then
  echo "$site answers a missing page with $status, not with its own 404 page" >&2
  exit 1
fi
echo "$site serves $TAG" | tee -a "$GITHUB_STEP_SUMMARY"
