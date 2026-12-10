// Builds the schema to serve at an address that several released versions wrote with different definitions.
// The result accepts a document when any of the definitions does: a top-level anyOf with one branch per definition.
//
// Usage: node scripts/merge-schema-versions.mjs ADDRESS LABEL=FILE... [LABEL=@URL...] > public/schemas/PATH
//
// LABEL=FILE is a definition (YAML or JSON) and the versions that shipped it, such as intentional-0.4.0-to-0.4.1=config.yml.
// List the newest first: its title is kept. Each definition goes under $defs/LABEL without its $schema and $id, and every
// reference it makes to itself ("#/...", or ADDRESS#/...) is rewritten to point inside $defs/LABEL, so it means what it meant
// at its own address. Relative and other references keep resolving against ADDRESS, as they did.
// LABEL=@URL adds a branch that is only a $ref, for versions whose definition is served at another address.
// Each name in a definition's $defs is also exported at the top level, as an anyOf of every definition that has it, so a
// reference such as ADDRESS#/$defs/stable-id from another schema keeps working and accepts what any version accepted.
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';

const DRAFT = 'https://json-schema.org/draft/2020-12/schema';
// Keywords whose values are data, not schemas: a "$ref" inside them is not a reference.
const DATA = new Set(['const', 'enum', 'default', 'examples']);

export function merge(address, versions) {
  const defs = {};
  const branches = [];
  const exported = new Map();
  let title;
  for (const { label, schema, ref } of versions) {
    if (label in defs) throw new Error(`label ${label} given twice`);
    if (ref) {
      branches.push({ $ref: ref });
      continue;
    }
    const { $schema, $id, ...definition } = structuredClone(schema);
    if ($id !== undefined && $id !== address) throw new Error(`${label}: $id is ${$id}, expected ${address}`);
    title ??= definition.title;
    rewrite(definition, address, label);
    defs[label] = definition;
    branches.push({ $ref: `#/$defs/${label}` });
    for (const name of Object.keys(definition.$defs ?? {})) {
      exported.set(name, [...(exported.get(name) ?? []), label]);
    }
  }
  for (const [name, labels] of exported) {
    if (name in defs) throw new Error(`$defs name ${name} is also a version label`);
    const refs = labels.map((label) => ({ $ref: `#/$defs/${label}/$defs/${name}` }));
    defs[name] = refs.length === 1 ? refs[0] : { anyOf: refs };
  }
  return {
    $schema: DRAFT,
    $id: address,
    title,
    description: `Accepts every document that a released version wrote with this address. Each branch of anyOf is one definition those versions shipped, kept under $defs by the versions that shipped it.`,
    anyOf: branches,
    $defs: defs,
  };
}

function rewrite(node, address, label) {
  if (Array.isArray(node)) return node.forEach((item) => rewrite(item, address, label));
  if (node === null || typeof node !== 'object') return;
  for (const [key, value] of Object.entries(node)) {
    if (key === '$ref' && typeof value === 'string') node[key] = local(value, address, label);
    else if (!DATA.has(key)) rewrite(value, address, label);
  }
}

function local(ref, address, label) {
  let fragment;
  if (ref.startsWith('#')) fragment = ref.slice(1);
  else if (ref === address) fragment = '';
  else if (ref.startsWith(`${address}#`)) fragment = ref.slice(address.length + 1);
  else return ref;
  if (fragment !== '' && !fragment.startsWith('/')) throw new Error(`${label}: anchor reference ${ref} is not supported`);
  return `#/$defs/${label}${fragment}`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [address, ...args] = process.argv.slice(2);
  if (!address || args.length === 0) {
    console.error('usage: merge-schema-versions.mjs ADDRESS LABEL=FILE... [LABEL=@URL...]');
    process.exit(2);
  }
  const versions = args.map((arg) => {
    const [label, source] = [arg.slice(0, arg.indexOf('=')), arg.slice(arg.indexOf('=') + 1)];
    if (source.startsWith('@')) return { label, ref: source.slice(1) };
    return { label, schema: parse(readFileSync(source, 'utf8')) };
  });
  process.stdout.write(JSON.stringify(merge(address, versions), null, 2) + '\n');
}
