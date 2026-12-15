import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildStudentRoster } from './lib/student-roster.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source =
  process.argv[2] ??
  process.env.STUDENTS_JSON ??
  path.join(ROOT, '..', 'materiale', 'content', 'students.json');
const destination = path.join(ROOT, 'deploy', 'student', 'roster.json');

const students = JSON.parse(await readFile(source, 'utf8'));
const roster = buildStudentRoster(students);

await mkdir(path.dirname(destination), { recursive: true });
await writeFile(destination, `${JSON.stringify(roster, null, '\t')}\n`, 'utf8');

console.log(
  `[judge] roster aggiornato: ${roster.length} studenti da ${path.relative(ROOT, source)}`,
);
