import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import Ajv2020 from 'ajv/dist/2020.js';

const root = path.resolve(import.meta.dirname, '..');
const v1 = JSON.parse(readFileSync(path.join(root, 'public', 'schemas', 'release-approval', '1'), 'utf8'));
const v2 = JSON.parse(readFileSync(path.join(root, 'public', 'schemas', 'release-approval', '2'), 'utf8'));

test('release-approval/2 accepts all v1 and github-pages examples while release-approval/1 stays frozen', () => {
  assert.equal(v1.$id, 'https://intentional.foo/schemas/release-approval/1');
  assert.equal(v2.$id, 'https://intentional.foo/schemas/release-approval/2');

  const ajv1 = new Ajv2020({ strict: false, validateFormats: false, allErrors: true });
  ajv1.addSchema(v1);
  const ajv2 = new Ajv2020({ strict: false, validateFormats: false, allErrors: true });
  ajv2.addSchema(v2);

  for (const [def, spec] of Object.entries(v2.$defs)) {
    const validate = ajv2.getSchema(`${v2.$id}#/$defs/${def}`);
    assert.ok(validate, `v2 defines ${def}`);
    for (const example of spec.examples ?? []) {
      assert.equal(validate(example), true, `v2 ${def} accepts example: ${ajv2.errorsText(validate.errors)}`);
    }
  }

  const v1PlanData = ajv1.getSchema(`${v1.$id}#/$defs/plan-data`);
  const v2PlanData = ajv2.getSchema(`${v2.$id}#/$defs/plan-data`);
  const pagesPlan = (v2.$defs['plan-data'].examples ?? []).find((ex) => ex.deploy?.kind === 'github-pages');
  assert.ok(pagesPlan, 'v2 carries a github-pages plan-data example');
  assert.equal(v1PlanData(pagesPlan), false, 'frozen v1 rejects github-pages');
  assert.equal(v2PlanData(pagesPlan), true, 'v2 accepts github-pages');

  // Invalid github-pages plan with extra environment must be rejected by v2.
  assert.equal(
    v2PlanData({
      ...pagesPlan,
      environments: ['staging', 'github-pages'],
    }),
    false,
    'v2 rejects github-pages with non-singleton environments',
  );
});
