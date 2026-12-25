import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newestStable } from '../src/lib/versions.mjs';

test('takes the newest stable version, by number', () => {
  assert.equal(newestStable(['0.6.7', '0.10.0', '0.9.1']), '0.10.0');
});

test('a newer prerelease does not replace the stable release a plain install gives', () => {
  assert.equal(newestStable(['0.6.7', '0.7.0-rc.1']), '0.6.7');
});
