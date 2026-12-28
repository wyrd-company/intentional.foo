import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import Ajv2020 from 'ajv/dist/2020.js';

const root = path.resolve(import.meta.dirname, '..');
const v1 = JSON.parse(readFileSync(path.join(root, 'public', 'schemas', 'release-approval', '1'), 'utf8'));
const v2 = JSON.parse(readFileSync(path.join(root, 'public', 'schemas', 'release-approval', '2'), 'utf8'));
const v3 = JSON.parse(readFileSync(path.join(root, 'public', 'schemas', 'release-approval', '3'), 'utf8'));

test('release-approval/3 accepts all v1, v2, pypi, and nuget examples while v1 and v2 stay frozen', () => {
  assert.equal(v1.$id, 'https://intentional.foo/schemas/release-approval/1');
  assert.equal(v2.$id, 'https://intentional.foo/schemas/release-approval/2');
  assert.equal(v3.$id, 'https://intentional.foo/schemas/release-approval/3');

  const ajv1 = new Ajv2020({ strict: false, validateFormats: false, allErrors: true });
  ajv1.addSchema(v1);
  const ajv2 = new Ajv2020({ strict: false, validateFormats: false, allErrors: true });
  ajv2.addSchema(v2);
  const ajv3 = new Ajv2020({ strict: false, validateFormats: false, allErrors: true });
  ajv3.addSchema(v3);

  for (const [def, spec] of Object.entries(v3.$defs)) {
    const validate = ajv3.getSchema(`${v3.$id}#/$defs/${def}`);
    assert.ok(validate, `v3 defines ${def}`);
    for (const example of spec.examples ?? []) {
      assert.equal(validate(example), true, `v3 ${def} accepts example: ${ajv3.errorsText(validate.errors)}`);
    }
  }

  const v1PlanData = ajv1.getSchema(`${v1.$id}#/$defs/plan-data`);
  const v2PlanData = ajv2.getSchema(`${v2.$id}#/$defs/plan-data`);
  const v3PlanData = ajv3.getSchema(`${v3.$id}#/$defs/plan-data`);

  const pagesPlan = (v3.$defs['plan-data'].examples ?? []).find((ex) => ex.deploy?.kind === 'github-pages');
  assert.ok(pagesPlan, 'v3 carries a github-pages plan-data example');
  assert.equal(v1PlanData(pagesPlan), false, 'frozen v1 rejects github-pages');
  assert.equal(v2PlanData(pagesPlan), true, 'v2 accepts github-pages');
  assert.equal(v3PlanData(pagesPlan), true, 'v3 accepts github-pages');

  for (const kind of ['pypi', 'nuget']) {
    const targetPlan = (v3.$defs['plan-data'].examples ?? []).find((ex) => ex.targets?.[kind]?.kind === kind);
    assert.ok(targetPlan, `v3 carries a ${kind} plan-data example`);
    assert.equal(v1PlanData(targetPlan), false, `frozen v1 rejects ${kind}`);
    assert.equal(v2PlanData(targetPlan), false, `frozen v2 rejects ${kind}`);
    assert.equal(v3PlanData(targetPlan), true, `v3 accepts ${kind}`);
  }

  // Invalid github-pages plan with extra environment must be rejected by v3.
  assert.equal(
    v3PlanData({
      ...pagesPlan,
      environments: ['staging', 'github-pages'],
    }),
    false,
    'v3 rejects github-pages with non-singleton environments',
  );

  // Invalid arbitrary registry URLs and malformed NuGet package IDs must be rejected by v3.
  const pypiPlan = structuredClone(
    (v3.$defs['plan-data'].examples ?? []).find((ex) => ex.targets?.pypi?.kind === 'pypi'),
  );
  pypiPlan.targets.pypi.consumer_path.registry = 'https://example.com';
  assert.equal(v3PlanData(pypiPlan), false, 'v3 rejects arbitrary PyPI registry URL');

  const nugetPlan = structuredClone(
    (v3.$defs['plan-data'].examples ?? []).find((ex) => ex.targets?.nuget?.kind === 'nuget'),
  );
  nugetPlan.targets.nuget.consumer_path.packages = ['Sample..Sdk'];
  assert.equal(v3PlanData(nugetPlan), false, 'v3 rejects consecutive dots in NuGet package ID');
});
