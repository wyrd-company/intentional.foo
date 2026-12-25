#!/usr/bin/env bash
# Checks that every schema in public/schemas/ is served at its own address with
# the same bytes, and the headers editors and validators need.
set -euo pipefail

site="https://$(jq -er --arg env "$ENVIRONMENT" '.env[$env].routes[0].pattern' wrangler.json)"
work="$(mktemp -d)"
failed=0
while IFS= read -r file; do
  url="$site/${file#public/}"
  if ! curl -fsS --max-time 20 "$url" -o "$work/body" -D "$work/headers" ||
    ! cmp -s "$file" "$work/body" ||
    ! grep -qi '^content-type: application/schema+json' "$work/headers" ||
    ! grep -qi '^access-control-allow-origin: \*' "$work/headers"; then
    echo "$url does not serve $file" >&2
    failed=1
  fi
done < <(find public/schemas -type f | sort)
exit "$failed"
