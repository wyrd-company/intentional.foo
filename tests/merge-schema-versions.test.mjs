import { test } from 'node:test';
import assert from 'node:assert/strict';
import { merge } from '../scripts/merge-schema-versions.mjs';

const address = 'https://intentional.foo/schemas/example';
const older = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: address,
  title: 'Older',
  properties: { id: { $ref: '#/$defs/id' }, other: { $ref: 'other.yml' }, again: { $ref: `${address}#/$defs/id` } },
  $defs: { id: { type: 'string' }, gone: { const: { $ref: '#/kept-as-data' } } },
};
const newer = { ...older, title: 'Newer', $defs: { id: { type: 'string', maxLength: 3 } } };

test('each definition becomes a branch under its label', () => {
  const merged = merge(address, [
    { label: 'v2', schema: newer },
    { label: 'v1', schema: older },
    { label: 'v0', ref: 'https://intentional.foo/schemas/elsewhere' },
  ]);
  assert.equal(merged.$id, address);
  assert.equal(merged.title, 'Newer');
  assert.deepEqual(merged.anyOf, [{ $ref: '#/$defs/v2' }, { $ref: '#/$defs/v1' }, { $ref: 'https://intentional.foo/schemas/elsewhere' }]);
  assert.equal(merged.$defs.v1.$id, undefined);
  assert.equal(merged.$defs.v1.$schema, undefined);
});

test('references to the definition itself point inside its label, and others are kept', () => {
  const { $defs } = merge(address, [{ label: 'v1', schema: older }]);
  assert.equal($defs.v1.properties.id.$ref, '#/$defs/v1/$defs/id');
  assert.equal($defs.v1.properties.again.$ref, '#/$defs/v1/$defs/id');
  assert.equal($defs.v1.properties.other.$ref, 'other.yml');
  assert.deepEqual($defs.v1.$defs.gone.const, { $ref: '#/kept-as-data' });
});

test('each $defs name is exported, accepting what any version accepted', () => {
  const { $defs } = merge(address, [
    { label: 'v2', schema: newer },
    { label: 'v1', schema: older },
  ]);
  assert.deepEqual($defs.id, { anyOf: [{ $ref: '#/$defs/v2/$defs/id' }, { $ref: '#/$defs/v1/$defs/id' }] });
  assert.deepEqual($defs.gone, { $ref: '#/$defs/v1/$defs/gone' });
});

test('a definition with another $id is refused', () => {
  assert.throws(() => merge(address, [{ label: 'v1', schema: { $id: `${address}-x` } }]), /expected/);
});
