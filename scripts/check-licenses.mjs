// Fails when an installed dependency's license is not on the allowlist and has no recorded exception.
// Reads the installed packages through `pnpm licenses list`, so it needs no network.
import { execFileSync } from 'node:child_process';

// Permissive licenses: any package under one of these may be used.
const allowed = new Set([
  '0BSD',
  'Apache-2.0',
  'BlueOak-1.0.0',
  'BSD-2-Clause',
  'BSD-3-Clause',
  'CC0-1.0',
  'ISC',
  'MIT',
  // File-level copyleft: it binds changes to the files themselves, and the site only runs these tools unchanged.
  'MPL-2.0',
  // The fonts, which ship in the site: the licence allows that, with its notice, which is in LICENSES/.
  'OFL-1.1',
]);

// Packages allowed under another license, with the reason.
const exceptions = {
  // sharp's prebuilt libvips. Astro uses it at build time to optimize images; it runs unchanged and no part of it ships in the site.
  '@img/sharp-libvips-linux-x64': 'LGPL-3.0-or-later',
  '@img/sharp-libvips-linuxmusl-x64': 'LGPL-3.0-or-later',
};

const byLicense = JSON.parse(execFileSync('pnpm', ['licenses', 'list', '--json'], { encoding: 'utf8' }));

// An SPDX expression such as "MIT OR Apache-2.0" passes when any of its choices is allowed.
const permits = (license) => license.replace(/[()]/g, '').split(/\s+OR\s+/).some((choice) => allowed.has(choice.trim()));

const refused = [];
for (const [license, packages] of Object.entries(byLicense)) {
  for (const { name } of packages) {
    if (permits(license) || exceptions[name] === license) continue;
    refused.push(`${name}: ${license}`);
  }
}

if (refused.length > 0) {
  console.error('These dependencies have a license that is not allowed. Replace them, or record an exception with its reason in scripts/check-licenses.mjs:');
  for (const line of refused) console.error(`  ${line}`);
  process.exit(1);
}
