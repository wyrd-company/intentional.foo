// Validates documents that released versions wrote against the schema the site serves at the address they name.
// tests/schema-documents/valid/<address>/ holds documents the schema must accept: each file is named for the version that
// wrote it, and docs/schemas.md says where they come from. tests/schema-documents/invalid/<address>/ holds documents it must
// reject, so a schema that accepts everything fails too. References between schemas resolve against public/schemas/ only.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import Ajv2020 from 'ajv/dist/2020.js';
import { parse } from 'yaml';

const root = path.resolve(import.meta.dirname, '..');
const schemas = path.join(root, 'public', 'schemas');
const documents = path.join(root, 'tests', 'schema-documents');
const base = 'https://intentional.foo/schemas/';

const files = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const p = path.join(dir, name);
    return statSync(p).isDirectory() ? files(p) : [p];
  });

// Formats are annotations in draft 2020-12, so they are not asserted; strict mode would refuse the annotations the schemas carry, such as $comment beside $ref.
const ajv = new Ajv2020({ strict: false, validateFormats: false, allErrors: true });
for (const file of files(schemas)) ajv.addSchema(JSON.parse(readFileSync(file, 'utf8')));

// The address is the document's folder: valid/0.2/config/0.5.0-init.yml names https://intentional.foo/schemas/0.2/config.
function load(kind) {
  return files(path.join(documents, kind)).map((file) => {
    const address = base + path.relative(path.join(documents, kind), path.dirname(file)).split(path.sep).join('/');
    const text = readFileSync(file, 'utf8');
    return { name: path.relative(documents, file), address, document: file.endsWith('.json') ? JSON.parse(text) : parse(text) };
  });
}

const errors = (validate) => JSON.stringify(validate.errors?.slice(0, 5), null, 2);

for (const { name, address, document } of load('valid')) {
  test(`${name} is accepted`, () => {
    const validate = ajv.getSchema(address);
    assert.ok(validate, `no schema is served at ${address}`);
    assert.ok(validate(document), `${address} rejects it:\n${errors(validate)}`);
  });
}

for (const { name, address, document } of load('invalid')) {
  test(`${name} is rejected`, () => {
    const validate = ajv.getSchema(address);
    assert.ok(validate, `no schema is served at ${address}`);
    assert.equal(validate(document), false, `${address} accepts it`);
  });
}

test('every served address that a released version wrote has documents', () => {
  const tested = new Set(load('valid').map(({ address }) => address));
  for (const address of ['config.yml', 'init-plan.yml', '0.2/config', '0.2/init-plan', '0.3/release-plan', '0.6/config', '0.6/init-plan', 'release-model/1']) {
    assert.ok(tested.has(base + address), `no document tests ${address}`);
  }
});
