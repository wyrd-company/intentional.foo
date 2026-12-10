import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isDesignLink } from './design-links.mjs';

const base = 'https://github.com/wyrd-company';

test('rejects links into design documents', () => {
  for (const ref of [
    `${base}/intentional-cli/blob/main/docs/specifications/change-intent.yml`,
    `${base}/intentional-cli/tree/main/docs/decisions`,
    `${base}/intentional-release/blob/main/docs/technical-designs/release-chain.yml`,
    `${base}/intentional-release/tree/main/docs/risks/`,
    `${base}/intentional-cli/blob/main/docs/adr/0001.md`,
    `${base}/intentional-cli/blob/main/docs/specs/cli.md#flags`,
    `${base}/intentional-cli/blob/main/docs/designs/x.md`,
    'https://raw.githubusercontent.com/wyrd-company/intentional-cli/main/docs/specifications/a.yml',
  ]) assert.ok(isDesignLink(ref), ref);
});

test('rejects design links on a ref that contains slashes', () => {
  for (const ref of [
    `${base}/intentional-cli/blob/epic/cli-move/docs/specifications/command-line-interface.yml`,
    `${base}/intentional-cli/tree/epic/cli-move/docs/decisions/`,
    `${base}/intentional-release/blob/feature/a/b/docs/technical-designs/x.yml`,
    'https://raw.githubusercontent.com/wyrd-company/intentional-cli/epic/cli-move/docs/policies/a.yml',
  ]) assert.ok(isDesignLink(ref), ref);
});

test('allows everything else', () => {
  for (const ref of [
    `${base}/intentional-cli/blob/main/docs/user/overview.md`,
    `${base}/intentional-cli/blob/epic/cli-move/docs/user/cli/overview.md`,
    `${base}/intentional-cli/releases`,
    `${base}/intentional/blob/main/concepts/intentional-cli.yml`,
    `${base}/intentional/tree/main/terms`,
    `${base}/intentional-cli/blob/main/docs/specifications-notes.md`,
    'https://example.com/a/blob/main/docs/specifications/x',
    '/docs/cli/overview/',
  ]) assert.ok(!isDesignLink(ref), ref);
});
