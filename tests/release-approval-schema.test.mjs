import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import Ajv2020 from 'ajv/dist/2020.js';

const root = path.resolve(import.meta.dirname, '..');
const v1 = JSON.parse(readFileSync(path.join(root, 'public', 'schemas', 'release-approval', '1'), 'utf8'));
const v2 = JSON.parse(readFileSync(path.join(root, 'public', 'schemas', 'release-approval', '2'), 'utf8'));
const v3 = JSON.parse(readFileSync(path.join(root, 'public', 'schemas', 'release-approval', '3'), 'utf8'));
const v4 = JSON.parse(readFileSync(path.join(root, 'public', 'schemas', 'release-approval', '4'), 'utf8'));

test('release-approval/4 accepts all v1, v2, v3, scoop, winget, and chocolatey examples while v1, v2, and v3 stay frozen', () => {
  assert.equal(v1.$id, 'https://intentional.foo/schemas/release-approval/1');
  assert.equal(v2.$id, 'https://intentional.foo/schemas/release-approval/2');
  assert.equal(v3.$id, 'https://intentional.foo/schemas/release-approval/3');
  assert.equal(v4.$id, 'https://intentional.foo/schemas/release-approval/4');

  const ajv1 = new Ajv2020({ strict: false, validateFormats: false, allErrors: true });
  ajv1.addSchema(v1);
  const ajv2 = new Ajv2020({ strict: false, validateFormats: false, allErrors: true });
  ajv2.addSchema(v2);
  const ajv3 = new Ajv2020({ strict: false, validateFormats: false, allErrors: true });
  ajv3.addSchema(v3);
  const ajv4 = new Ajv2020({ strict: false, validateFormats: false, allErrors: true });
  ajv4.addSchema(v4);

  for (const [def, spec] of Object.entries(v4.$defs)) {
    const validate = ajv4.getSchema(`${v4.$id}#/$defs/${def}`);
    assert.ok(validate, `v4 defines ${def}`);
    for (const example of spec.examples ?? []) {
      assert.equal(validate(example), true, `v4 ${def} accepts example: ${ajv4.errorsText(validate.errors)}`);
    }
  }

  const v1PlanData = ajv1.getSchema(`${v1.$id}#/$defs/plan-data`);
  const v2PlanData = ajv2.getSchema(`${v2.$id}#/$defs/plan-data`);
  const v3PlanData = ajv3.getSchema(`${v3.$id}#/$defs/plan-data`);
  const v4PlanData = ajv4.getSchema(`${v4.$id}#/$defs/plan-data`);

  const pagesPlan = (v4.$defs['plan-data'].examples ?? []).find((ex) => ex.deploy?.kind === 'github-pages');
  assert.ok(pagesPlan, 'v4 carries a github-pages plan-data example');
  assert.equal(v1PlanData(pagesPlan), false, 'frozen v1 rejects github-pages');
  assert.equal(v2PlanData(pagesPlan), true, 'v2 accepts github-pages');
  assert.equal(v3PlanData(pagesPlan), true, 'v3 accepts github-pages');
  assert.equal(v4PlanData(pagesPlan), true, 'v4 accepts github-pages');

  for (const kind of ['pypi', 'nuget']) {
    const targetPlan = (v4.$defs['plan-data'].examples ?? []).find((ex) => ex.targets?.[kind]?.kind === kind);
    assert.ok(targetPlan, `v4 carries a ${kind} plan-data example`);
    assert.equal(v1PlanData(targetPlan), false, `frozen v1 rejects ${kind}`);
    assert.equal(v2PlanData(targetPlan), false, `frozen v2 rejects ${kind}`);
    assert.equal(v3PlanData(targetPlan), true, `v3 accepts ${kind}`);
    assert.equal(v4PlanData(targetPlan), true, `v4 accepts ${kind}`);
  }

  for (const kind of ['scoop', 'winget', 'chocolatey']) {
    const targetPlan = (v4.$defs['plan-data'].examples ?? []).find((ex) => ex.targets?.[kind]?.kind === kind);
    assert.ok(targetPlan, `v4 carries a ${kind} plan-data example`);
    assert.equal(v1PlanData(targetPlan), false, `frozen v1 rejects ${kind}`);
    assert.equal(v2PlanData(targetPlan), false, `frozen v2 rejects ${kind}`);
    assert.equal(v3PlanData(targetPlan), false, `frozen v3 rejects ${kind}`);
    assert.equal(v4PlanData(targetPlan), true, `v4 accepts ${kind}`);
  }

  // Invalid github-pages plan with extra environment must be rejected by v4.
  assert.equal(
    v4PlanData({
      ...pagesPlan,
      environments: ['staging', 'github-pages'],
    }),
    false,
    'v4 rejects github-pages with non-singleton environments',
  );

  // Invalid arbitrary registry URLs and malformed package identifiers must be rejected by v4.
  const pypiPlan = structuredClone(
    (v4.$defs['plan-data'].examples ?? []).find((ex) => ex.targets?.pypi?.kind === 'pypi'),
  );
  pypiPlan.targets.pypi.consumer_path.registry = 'https://example.com';
  assert.equal(v4PlanData(pypiPlan), false, 'v4 rejects arbitrary PyPI registry URL');

  const nugetPlan = structuredClone(
    (v4.$defs['plan-data'].examples ?? []).find((ex) => ex.targets?.nuget?.kind === 'nuget'),
  );
  nugetPlan.targets.nuget.consumer_path.packages = ['Sample..Sdk'];
  assert.equal(v4PlanData(nugetPlan), false, 'v4 rejects consecutive dots in NuGet package ID');

  const scoopPlan = structuredClone(
    (v4.$defs['plan-data'].examples ?? []).find((ex) => ex.targets?.scoop?.kind === 'scoop'),
  );
  scoopPlan.targets.scoop.consumer_path.path = '../escape.json';
  assert.equal(v4PlanData(scoopPlan), false, 'v4 rejects path traversal in Scoop manifest path');

  const wingetPlan = structuredClone(
    (v4.$defs['plan-data'].examples ?? []).find((ex) => ex.targets?.winget?.kind === 'winget'),
  );
  wingetPlan.targets.winget.consumer_path.package_identifier = 'SingleSegment';
  assert.equal(v4PlanData(wingetPlan), false, 'v4 rejects single-segment WinGet PackageIdentifier');

  const chocoPlan = structuredClone(
    (v4.$defs['plan-data'].examples ?? []).find((ex) => ex.targets?.chocolatey?.kind === 'chocolatey'),
  );
  chocoPlan.targets.chocolatey.consumer_path.registry = 'https://example.com/api/v2/';
  assert.equal(v4PlanData(chocoPlan), false, 'v4 rejects non-Chocolatey registry URL');
});
