#!/usr/bin/env node
// Copies the Pyodide runtime shipped in node_modules into public/pyodide so the
// browser can load it same-origin. The generated directory is git-ignored and
// recreated by `npm install`, `npm run dev` and `npm run build`.
import { cp, mkdir, readdir, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url)) + '/..';
const from = join(root, 'node_modules/pyodide');
const to = join(root, 'public/pyodide');

const files = [
  'pyodide.mjs',
  'pyodide.asm.mjs',
  'pyodide.asm.wasm',
  'python_stdlib.zip',
  'pyodide-lock.json',
  'pyodide.js',
];

if (!existsSync(from)) {
  console.error('[setup-pyodide] node_modules/pyodide is missing. Run npm install first.');
  process.exit(1);
}

await mkdir(to, { recursive: true });
for (const file of files) {
  const source = join(from, file);
  if (!existsSync(source)) {
    console.error(`[setup-pyodide] missing ${file} in node_modules/pyodide`);
    process.exit(1);
  }
  await cp(source, join(to, file));
}

// Mark the copy as generated so a stale manual copy is obvious.
await cp(join(from, 'README.md'), join(to, 'README.md'));

const { size } = await stat(join(to, 'pyodide.asm.wasm'));
console.log(`[setup-pyodide] copied Pyodide runtime (wasm ${(size / 1024 / 1024).toFixed(1)} MiB)`);
