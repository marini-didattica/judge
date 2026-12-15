import { access, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const TEMPLATE = path.join(ROOT, 'deploy', 'student', '_worker.js');
const ROSTER = path.join(ROOT, 'deploy', 'student', 'roster.json');
const MARKER = '/* __STUDENT_ROSTER__ */ []';

try {
  await access(DIST);
} catch {
  throw new Error('[judge] manca dist/. Esegui prima `astro build`.');
}

const [template, rosterText] = await Promise.all([
  readFile(TEMPLATE, 'utf8'),
  readFile(ROSTER, 'utf8'),
]);

if (!template.includes(MARKER)) {
  throw new Error('[judge] segnaposto roster mancante in deploy/student/_worker.js.');
}

const roster = JSON.parse(rosterText);
const worker = template.replace(MARKER, () => JSON.stringify(roster));
await writeFile(path.join(DIST, '_worker.js'), worker, 'utf8');

console.log(`[judge] dist/_worker.js pronto (${roster.length} studenti nel roster).`);
