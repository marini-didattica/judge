import { access, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const TEMPLATE = path.join(ROOT, 'deploy', 'student', '_worker.js');
const ROSTER = path.join(ROOT, 'deploy', 'student', 'roster.json');
const CATALOG = path.join(DIST, 'problems.json');
const CONTESTS = path.join(DIST, 'contests.json');
const ROSTER_MARKER = '/* __STUDENT_ROSTER__ */ []';
const CATALOG_MARKER = '/* __PROBLEM_CATALOG__ */ []';
const CONTESTS_MARKER = '/* __CONTEST_CATALOG__ */ []';

try {
  await access(DIST);
} catch {
  throw new Error('[judge] manca dist/. Esegui prima `astro build`.');
}

const [template, rosterText, catalogText, contestsText] = await Promise.all([
  readFile(TEMPLATE, 'utf8'),
  readFile(ROSTER, 'utf8'),
  readFile(CATALOG, 'utf8').catch(() => {
    throw new Error(
      '[judge] manca dist/problems.json. Controlla src/pages/problems.json.ts e la build Astro.',
    );
  }),
  readFile(CONTESTS, 'utf8').catch(() => '[]'),
]);

if (!template.includes(ROSTER_MARKER)) {
  throw new Error('[judge] segnaposto roster mancante in deploy/student/_worker.js.');
}
if (!template.includes(CATALOG_MARKER)) {
  throw new Error('[judge] segnaposto catalogo mancante in deploy/student/_worker.js.');
}
if (!template.includes(CONTESTS_MARKER)) {
  throw new Error('[judge] segnaposto gare mancante in deploy/student/_worker.js.');
}

const roster = JSON.parse(rosterText);
const catalog = JSON.parse(catalogText);
const contests = JSON.parse(contestsText);
const worker = template
  .replace(ROSTER_MARKER, () => JSON.stringify(roster))
  .replace(CATALOG_MARKER, () => JSON.stringify(catalog))
  .replace(CONTESTS_MARKER, () => JSON.stringify(contests));
await writeFile(path.join(DIST, '_worker.js'), worker, 'utf8');

console.log(
  `[judge] dist/_worker.js pronto (${roster.length} studenti, ${catalog.length} problemi, ${contests.length} gare).`,
);
