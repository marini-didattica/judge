import { randomBytes, createHash, pbkdf2Sync } from 'node:crypto';

export const PIN_LOOKUP_PREFIX = 'student-pin-lookup:';
export const PIN_PBKDF2_ITERATIONS = 25_000;
export const PIN_PATTERN = /^[A-Z0-9]{8}$/;

export function normalizePin(value) {
  return String(value)
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
}

function slugifyName(value) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function studentOwnerSlug(student) {
  if (typeof student['owner-slug'] === 'string' && student['owner-slug']) {
    return student['owner-slug'];
  }

  return [...student['owner-first-names'], ...student['owner-last-names']]
    .map(slugifyName)
    .filter(Boolean)
    .join('-');
}

function studentFullName(student) {
  return [...student['owner-first-names'], ...student['owner-last-names']].join(' ');
}

function toBase64Url(bytes) {
  return Buffer.from(bytes).toString('base64url');
}

function sha256Hex(value) {
  return createHash('sha256').update(value).digest('hex');
}

/**
 * Build the judge's embedded student roster from materiale's students.json.
 * Only non-staff students are included and PINs are stored as salted hashes.
 */
export function buildStudentRoster(students, iterations = PIN_PBKDF2_ITERATIONS) {
  const roster = [];

  for (const [folder, student] of Object.entries(students)) {
    if (student.staff === true) continue;

    const slug = studentOwnerSlug(student);
    const pin = normalizePin(student.slug);

    if (!PIN_PATTERN.test(pin)) {
      throw new Error(`[roster] PIN non valido per lo studente "${slug}".`);
    }

    const salt = randomBytes(16);
    const hash = pbkdf2Sync(pin, salt, iterations, 32, 'sha256');
    const className = folder.includes('/') ? folder.split('/')[0].toUpperCase() : '';
    const name = studentFullName(student);

    roster.push({
      slug,
      name,
      className,
      lookup: sha256Hex(`${PIN_LOOKUP_PREFIX}${pin}`),
      salt: toBase64Url(salt),
      hash: toBase64Url(hash),
      iterations,
    });
  }

  roster.sort((a, b) => a.slug.localeCompare(b.slug));
  return roster;
}
