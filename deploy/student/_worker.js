/**
 * Cloudflare Pages advanced-mode worker for the judge deployment.
 *
 * The whole site requires either a student session (login with the personal
 * PIN) or a guest session ("Continua come ospite"). Sessions live in D1 so
 * submissions, history and profile statistics can be persisted.
 *
 * Bindings required on the `marini-didattica-judge` Pages project:
 *
 *   DB  D1 database (sessions, submissions, login throttling)
 *
 * This file is a template: `scripts/build-worker.mjs` replaces the roster
 * placeholder with the hashed roster before writing `dist/_worker.js`.
 * The roster is created from materiale's students.json by
 * `scripts/sync-roster.mjs`; PINs are never stored in plaintext.
 */

const COOKIE_NAME = '__Host-judge_session';
const CONTEST_COOKIE_NAME = '__Host-judge_contest';
const CONTEST_SESSION_SECONDS = 30 * 24 * 60 * 60;
const HINT_COOKIE_NAME = '__Secure-judge_hint';
const SESSION_SECONDS = 30 * 24 * 60 * 60;
const GUEST_SESSION_SECONDS = 30 * 24 * 60 * 60;
const LOGIN_PATH = '/accedi/';
const LOGIN_POST_PATH = '/__login';
const GUEST_POST_PATH = '/__guest';
const LOGOUT_POST_PATH = '/__logout';
const PIN_LOOKUP_PREFIX = 'student-pin-lookup:';
const PIN_PATTERN = /^[A-Z0-9]{8}$/;
const MAX_FAILURES = 30;
const FAILURE_WINDOW_SECONDS = 10 * 60;
const MAX_CODE_LENGTH = 200_000;
const MAX_BODY_BYTES = 300_000;

const BUILD_ROSTER = /* __STUDENT_ROSTER__ */ [];
const BUILD_CATALOG = /* __PROBLEM_CATALOG__ */ [];
const BUILD_CONTESTS = /* __CONTEST_CATALOG__ */ [];

const PUBLIC_PREFIXES = ['/fonts/', '/_astro/', '/pyodide/'];
const PUBLIC_FILES = new Set(['/favicon.svg', '/favicon.ico', '/robots.txt']);

// D1 `exec()` splits input by newline, so multi-line DDL goes through
// prepared statements instead.
const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS judge_sessions (
    token_hash TEXT PRIMARY KEY,
    student_slug TEXT,
    guest_id TEXT,
    created_at INTEGER NOT NULL,
    expires_at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_judge_sessions_expires
    ON judge_sessions (expires_at)`,
  `CREATE TABLE IF NOT EXISTS judge_submissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_slug TEXT,
    guest_id TEXT,
    problem_id TEXT,
    problem_version TEXT,
    problem_slug TEXT NOT NULL,
    problem_title TEXT NOT NULL,
    code TEXT NOT NULL,
    score INTEGER NOT NULL,
    max_score INTEGER NOT NULL,
    passed INTEGER NOT NULL,
    total INTEGER NOT NULL,
    duration_ms INTEGER NOT NULL,
    compile_error TEXT,
    created_at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_judge_submissions_student
    ON judge_submissions (student_slug, problem_slug, created_at)`,
  `CREATE TABLE IF NOT EXISTS student_login_attempts (
    key TEXT PRIMARY KEY,
    failures INTEGER NOT NULL,
    reset_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS contest_sessions (
    token_hash TEXT PRIMARY KEY,
    contest_id TEXT NOT NULL,
    team_id TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    expires_at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_contest_sessions_expires
    ON contest_sessions (expires_at)`,
  `CREATE TABLE IF NOT EXISTS contest_submissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    contest_id TEXT NOT NULL,
    team_id TEXT NOT NULL,
    problem_id TEXT NOT NULL,
    problem_version TEXT,
    problem_slug TEXT NOT NULL,
    problem_title TEXT NOT NULL,
    code TEXT NOT NULL,
    score INTEGER NOT NULL,
    max_score INTEGER NOT NULL,
    passed INTEGER NOT NULL,
    total INTEGER NOT NULL,
    duration_ms INTEGER NOT NULL,
    compile_error TEXT,
    created_at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_contest_submissions_contest
    ON contest_submissions (contest_id, problem_id, team_id, created_at)`,
];

const schemaByDatabase = new WeakMap();
const backfilledDatabases = new WeakSet();

export function constantTimeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;

  let difference = a.length ^ b.length;
  const length = Math.max(a.length, b.length);

  for (let index = 0; index < length; index += 1) {
    difference |= (a.charCodeAt(index) || 0) ^ (b.charCodeAt(index) || 0);
  }

  return difference === 0;
}

function constantTimeEqualBytes(a, b) {
  if (!(a instanceof Uint8Array) || !(b instanceof Uint8Array)) return false;
  if (a.length !== b.length) return false;

  let difference = 0;

  for (let index = 0; index < a.length; index += 1) {
    difference |= a[index] ^ b[index];
  }

  return difference === 0;
}

function toBase64Url(bytes) {
  let binary = '';

  for (const byte of bytes) binary += String.fromCharCode(byte);

  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(value) {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
  const binary = atob(padded);

  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(value),
  );

  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

export function normalizePin(value) {
  return String(value)
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
}

/** Only allow local paths as post-login destinations. */
export function safeNext(value, fallback = '/') {
  if (
    typeof value !== 'string' ||
    !value.startsWith('/') ||
    value.startsWith('//') ||
    value.includes('\\') ||
    /[\u0000-\u001f]/.test(value)
  ) {
    return fallback;
  }

  return value;
}

export function resolveNext(next) {
  const value = safeNext(next, '');

  if (
    !value ||
    value === '/' ||
    value === LOGIN_PATH ||
    value.startsWith('/accedi') ||
    value.startsWith('/__')
  ) {
    return '/';
  }

  return value;
}

function getCookie(request, name) {
  const header = request.headers.get('Cookie');

  if (!header) return null;

  for (const part of header.split(';')) {
    const separator = part.indexOf('=');

    if (separator < 0) continue;

    if (part.slice(0, separator).trim() === name) {
      return part.slice(separator + 1).trim();
    }
  }

  return null;
}

function sessionCookie(token, maxAge) {
  return `${COOKIE_NAME}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}

function contestCookie(token, maxAge) {
  return `${CONTEST_COOKIE_NAME}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}

/** Non-secret display hint so the navbar renders before its fetch completes. */
function hintCookie(student, maxAge) {
  const value = student
    ? encodeURIComponent(JSON.stringify({ slug: student.slug, name: student.name }))
    : '';
  return `${HINT_COOKIE_NAME}=${value}; Path=/; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}

function securedHeaders(extra = {}) {
  return {
    'Cache-Control': 'no-store',
    'X-Robots-Tag': 'noindex, nofollow',
    'Strict-Transport-Security': 'max-age=31536000',
    'X-Frame-Options': 'DENY',
    'Content-Security-Policy': "frame-ancestors 'none'",
    'Referrer-Policy': 'no-referrer',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    ...extra,
  };
}

function withPrivateHeaders(response) {
  const headers = new Headers(response.headers);

  headers.set('Cache-Control', 'private, no-store');
  headers.set('Vary', 'Cookie');
  headers.set('X-Robots-Tag', 'noindex, nofollow');
  headers.set('Strict-Transport-Security', 'max-age=31536000');
  headers.set('X-Frame-Options', 'DENY');
  headers.set('Content-Security-Policy', "frame-ancestors 'none'");
  headers.set('Referrer-Policy', 'no-referrer');
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

  const body = response.status === 204 || response.status === 304 ? null : response.body;

  return new Response(body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function redirect(location, extra = {}) {
  const headers = new Headers(securedHeaders({ Location: location }));

  for (const [name, value] of Object.entries(extra)) {
    if (Array.isArray(value)) {
      for (const item of value) headers.append(name, item);
    } else {
      headers.set(name, value);
    }
  }

  return new Response(null, { status: 303, headers });
}

function methodNotAllowed(allow) {
  return new Response('Method Not Allowed', {
    status: 405,
    headers: securedHeaders({ Allow: allow }),
  });
}

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: securedHeaders({ 'Content-Type': 'application/json; charset=utf-8' }),
  });
}

async function ensureSubmissionColumns(database) {
  const tableInfo = await database.prepare('PRAGMA table_info(judge_submissions)').all();
  const columns = new Set((tableInfo.results ?? []).map((row) => row.name));

  if (!columns.has('problem_id')) {
    await database.prepare('ALTER TABLE judge_submissions ADD COLUMN problem_id TEXT').run();
  }

  if (!columns.has('problem_version')) {
    await database
      .prepare('ALTER TABLE judge_submissions ADD COLUMN problem_version TEXT')
      .run();
  }
}

function ensureSchema(database) {
  let ready = schemaByDatabase.get(database);

  if (!ready) {
    ready = (async () => {
      for (const statement of SCHEMA_STATEMENTS) {
        await database.prepare(statement).run();
      }
      await ensureSubmissionColumns(database);
    })().catch((error) => {
      schemaByDatabase.delete(database);
      throw error;
    });
    schemaByDatabase.set(database, ready);
  }

  return ready;
}

function sqlString(value) {
  return `'${String(value).replaceAll("'", "''")}'`;
}

async function backfillProblemIds(database, catalog) {
  if (backfilledDatabases.has(database)) return;

  if (catalog.length > 0) {
    const cases = catalog
      .map((problem) => `WHEN ${sqlString(problem.slug)} THEN ${sqlString(problem.id)}`)
      .join(' ');
    const slugs = catalog.map((problem) => sqlString(problem.slug)).join(', ');

    await database
      .prepare(
        `UPDATE judge_submissions SET problem_id = CASE problem_slug ${cases} END ` +
          `WHERE problem_id IS NULL AND problem_slug IN (${slugs})`,
      )
      .run();
  }

  backfilledDatabases.add(database);
}

function decodePathname(pathname) {
  try {
    return decodeURIComponent(pathname);
  } catch {
    return null;
  }
}

function isUnsafePath(pathname) {
  return (
    pathname.includes('\0') ||
    pathname.includes('\\') ||
    // Any remaining percent escape after decoding could be decoded a second
    // time by the asset server and bypass auth checks.
    pathname.includes('%') ||
    pathname.split('/').some((segment) => segment === '.' || segment === '..')
  );
}

function isPublicPath(pathname) {
  return (
    pathname === LOGIN_PATH ||
    pathname === '/accedi' ||
    PUBLIC_FILES.has(pathname) ||
    PUBLIC_PREFIXES.some((prefix) => pathname.startsWith(prefix))
  );
}

async function verifyPin(pin, entry) {
  const salt = fromBase64Url(entry.salt);
  const expected = fromBase64Url(entry.hash);
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(pin),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt,
      iterations: entry.iterations,
      hash: 'SHA-256',
    },
    key,
    256,
  );

  return constantTimeEqualBytes(new Uint8Array(bits), expected);
}

async function findStudent(roster, rawPin) {
  const pin = normalizePin(rawPin);

  if (!PIN_PATTERN.test(pin)) return null;

  const lookup = await sha256Hex(`${PIN_LOOKUP_PREFIX}${pin}`);
  let candidate = null;

  for (const entry of roster) {
    if (constantTimeEqual(entry.lookup, lookup)) candidate = entry;
  }

  if (candidate === null) return null;

  const valid = await verifyPin(pin, candidate);
  return valid ? candidate : null;
}

async function createSession(database, { studentSlug = null, guestId = null, seconds }) {
  const token = toBase64Url(crypto.getRandomValues(new Uint8Array(32)));
  const tokenHash = await sha256Hex(token);
  const now = Math.floor(Date.now() / 1000);
  const expiresAt = now + seconds;

  await database
    .prepare(
      'INSERT INTO judge_sessions (token_hash, student_slug, guest_id, created_at, expires_at) ' +
        'VALUES (?, ?, ?, ?, ?)',
    )
    .bind(tokenHash, studentSlug, guestId, now, expiresAt)
    .run();
  await database
    .prepare('DELETE FROM judge_sessions WHERE expires_at <= ?')
    .bind(now)
    .run();

  return token;
}

async function deleteSessionByToken(database, token) {
  if (!token) return;
  await database
    .prepare('DELETE FROM judge_sessions WHERE token_hash = ?')
    .bind(await sha256Hex(token))
    .run();
}

async function readSession(request, env, rosterBySlug) {
  if (!env.DB) return null;

  const token = getCookie(request, COOKIE_NAME);

  if (!token) return null;

  await ensureSchema(env.DB);

  const tokenHash = await sha256Hex(token);
  const row = await env.DB.prepare(
    'SELECT student_slug, guest_id, expires_at FROM judge_sessions WHERE token_hash = ?',
  )
    .bind(tokenHash)
    .first();
  const now = Math.floor(Date.now() / 1000);

  if (
    !row ||
    typeof row.expires_at !== 'number' ||
    row.expires_at <= now
  ) {
    return null;
  }

  if (typeof row.student_slug === 'string' && row.student_slug) {
    const student = rosterBySlug.get(row.student_slug);
    return student ? { kind: 'student', slug: student.slug, student } : null;
  }

  if (typeof row.guest_id === 'string' && row.guest_id) {
    return { kind: 'guest', guestId: row.guest_id };
  }

  return null;
}

function clientKey(request) {
  return request.headers.get('CF-Connecting-IP')?.trim() || 'unknown';
}

async function isRateLimited(database, key, now) {
  const row = await database
    .prepare('SELECT failures, reset_at FROM student_login_attempts WHERE key = ?')
    .bind(key)
    .first();

  return Boolean(row && row.reset_at > now && row.failures >= MAX_FAILURES);
}

async function recordFailure(database, key, now) {
  const resetAt = now + FAILURE_WINDOW_SECONDS;

  await database
    .prepare(
      'INSERT INTO student_login_attempts (key, failures, reset_at) VALUES (?, 1, ?) ' +
        'ON CONFLICT(key) DO UPDATE SET ' +
        'failures = CASE WHEN reset_at > ? THEN failures + 1 ELSE 1 END, ' +
        'reset_at = CASE WHEN reset_at > ? THEN reset_at ELSE ? END',
    )
    .bind(key, resetAt, now, now, resetAt)
    .run();
}

async function clearFailures(database, key) {
  await database
    .prepare('DELETE FROM student_login_attempts WHERE key = ?')
    .bind(key)
    .run();
}

function loginFailure(next) {
  const safe = safeNext(next, '');

  return redirect(
    `${LOGIN_PATH}?error=1${safe && safe !== '/' ? `&next=${encodeURIComponent(safe)}` : ''}`,
  );
}

function clampInt(value, fallback, min, max) {
  const number = typeof value === 'number' ? value : Number(value);

  if (!Number.isFinite(number)) return fallback;

  return Math.min(max, Math.max(min, Math.round(number)));
}

function parseSubmission(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return null;

  const problemSlug = typeof payload.problemSlug === 'string' ? payload.problemSlug.trim() : '';

  if (!/^[a-z0-9][a-z0-9-]{0,99}$/i.test(problemSlug)) return null;

  const code = typeof payload.code === 'string' ? payload.code : '';

  if (code.length > MAX_CODE_LENGTH) return null;

  return {
    problemSlug,
    code,
    score: clampInt(payload.score, 0, 0, 10000),
    total: clampInt(payload.total, 0, 0, 10000),
    passed: clampInt(payload.passed, 0, 0, 10000),
    durationMs: clampInt(payload.durationMs, 0, 0, 3_600_000),
    compileError:
      typeof payload.compileError === 'string' && payload.compileError
        ? payload.compileError.slice(0, 5000)
        : null,
  };
}

function submissionView(row, catalogById, catalogBySlug) {
  const maxScore = Number(row.max_score) || 1;
  const score = Number(row.score) || 0;
  const percent = Math.max(0, Math.min(100, Math.round((score / maxScore) * 100)));
  const current =
    catalogById.get(row.problem_id) ?? catalogBySlug.get(row.problem_slug) ?? null;

  return {
    id: Number(row.id),
    problemId: row.problem_id ?? current?.id ?? null,
    problemSlug: current?.slug ?? row.problem_slug,
    problemTitle: current?.title ?? row.problem_title,
    problemVersion: row.problem_version ?? null,
    currentVersion: current?.version ?? null,
    isOldTestSet: current !== null && row.problem_version !== current.version,
    score,
    maxScore,
    percent,
    passed: Number(row.passed) || 0,
    total: Number(row.total) || 0,
    durationMs: Number(row.duration_ms) || 0,
    compileError: row.compile_error ?? null,
    createdAt: Number(row.created_at),
  };
}

async function handleProfile(request, env, session, catalogById, catalogBySlug) {
  if (!env.DB) {
    return jsonResponse({ error: 'not_configured' }, 503);
  }

  if (session === null) {
    return jsonResponse({ mode: 'none', student: null, problems: [] });
  }

  if (session.kind === 'guest') {
    return jsonResponse({ mode: 'guest', student: null, problems: [] });
  }

  const rows = await env.DB.prepare(
    'SELECT problem_id, problem_slug, problem_title, problem_version, score, max_score, created_at ' +
      'FROM judge_submissions WHERE student_slug = ? ORDER BY created_at ASC, id ASC',
  )
    .bind(session.slug)
    .all();
  const byProblem = new Map();

  for (const row of rows.results ?? []) {
    const current =
      catalogById.get(row.problem_id) ?? catalogBySlug.get(row.problem_slug) ?? null;
    const id = row.problem_id ?? current?.id ?? row.problem_slug;
    const slug = current?.slug ?? row.problem_slug;
    const title = current?.title ?? row.problem_title ?? slug;
    const maxScore = Math.max(1, Number(row.max_score) || 1);
    const score = Math.max(0, Number(row.score) || 0);
    const ratio = score / maxScore;
    const isOld =
      current !== null && (row.problem_version ?? null) !== current.version;
    const existing = byProblem.get(id);

    if (!existing) {
      byProblem.set(id, {
        id,
        slug,
        title,
        bestScore: score,
        bestMaxScore: maxScore,
        bestRatio: ratio,
        attempts: 1,
        lastSubmittedAt: Number(row.created_at) || 0,
        hasOldTestSet: isOld,
      });
      continue;
    }

    existing.attempts += 1;
    existing.lastSubmittedAt = Math.max(existing.lastSubmittedAt, Number(row.created_at) || 0);
    existing.title = title;
    existing.slug = slug;
    existing.hasOldTestSet = existing.hasOldTestSet || isOld;

    if (ratio > existing.bestRatio) {
      existing.bestScore = score;
      existing.bestMaxScore = maxScore;
      existing.bestRatio = ratio;
    }
  }

  const problems = [...byProblem.values()]
    .map((problem) => ({
      id: problem.id,
      slug: problem.slug,
      title: problem.title,
      bestScore: problem.bestScore,
      bestMaxScore: problem.bestMaxScore,
      percent: Math.max(0, Math.min(100, Math.round(problem.bestRatio * 100))),
      attempts: problem.attempts,
      lastSubmittedAt: problem.lastSubmittedAt,
      hasOldTestSet: problem.hasOldTestSet,
    }))
    .sort(
      (a, b) =>
        b.lastSubmittedAt - a.lastSubmittedAt || a.title.localeCompare(b.title, 'it'),
    );

  return jsonResponse({
    mode: 'student',
    student: {
      slug: session.student.slug,
      name: session.student.name,
      className: session.student.className ?? '',
    },
    problems,
  });
}

async function handleSubmissions(
  request,
  env,
  session,
  url,
  catalogById,
  catalogBySlug,
) {
  if (!env.DB) {
    return jsonResponse({ error: 'not_configured' }, 503);
  }

  if (request.method === 'GET') {
    if (session === null || session.kind !== 'student') {
      return jsonResponse({ submissions: [] });
    }

    const problemSlug = url.searchParams.get('problem')?.trim() ?? '';

    if (!/^[a-z0-9][a-z0-9-]{0,99}$/i.test(problemSlug)) {
      return jsonResponse({ error: 'invalid_problem' }, 400);
    }

    const catalogProblem = catalogBySlug.get(problemSlug) ?? null;
    const rows = catalogProblem
      ? await env.DB.prepare(
          'SELECT id, problem_id, problem_version, problem_slug, problem_title, score, max_score, ' +
            'passed, total, duration_ms, compile_error, created_at FROM judge_submissions ' +
            'WHERE student_slug = ? AND ' +
            '(problem_id = ? OR (problem_id IS NULL AND problem_slug = ?)) ' +
            'ORDER BY created_at DESC, id DESC LIMIT 50',
        )
          .bind(session.slug, catalogProblem.id, problemSlug)
          .all()
      : await env.DB.prepare(
          'SELECT id, problem_id, problem_version, problem_slug, problem_title, score, max_score, ' +
            'passed, total, duration_ms, compile_error, created_at FROM judge_submissions ' +
            'WHERE student_slug = ? AND problem_slug = ? ' +
            'ORDER BY created_at DESC, id DESC LIMIT 50',
        )
          .bind(session.slug, problemSlug)
          .all();

    return jsonResponse({
      submissions: (rows.results ?? []).map((row) =>
        submissionView(row, catalogById, catalogBySlug),
      ),
    });
  }

  if (request.method === 'POST') {
    if (session === null) {
      return jsonResponse({ error: 'unauthorized' }, 401);
    }

    const contentLength = Number(request.headers.get('Content-Length') ?? 0);

    if (contentLength > MAX_BODY_BYTES) {
      return jsonResponse({ error: 'payload_too_large' }, 413);
    }

    let payload;

    try {
      payload = await request.json();
    } catch {
      return jsonResponse({ error: 'invalid_json' }, 400);
    }

    const submission = parseSubmission(payload);

    if (submission === null) {
      return jsonResponse({ error: 'invalid_submission' }, 400);
    }

    const catalogProblem = catalogBySlug.get(submission.problemSlug) ?? null;

    if (catalogProblem === null) {
      return jsonResponse({ error: 'invalid_problem' }, 400);
    }

    const maxScore = Math.max(1, Number(catalogProblem.subtaskCount) || 1);
    const score = Math.min(maxScore, Math.max(0, submission.score));
    const total = Math.min(
      Math.max(1, Number(catalogProblem.testCount) || maxScore),
      Math.max(0, submission.total),
    );
    const passed = Math.min(total, Math.max(0, submission.passed));
    const studentSlug = session.kind === 'student' ? session.slug : null;
    const guestId = session.kind === 'guest' ? session.guestId : null;
    const createdAt = Date.now();

    const row = await env.DB.prepare(
      'INSERT INTO judge_submissions ' +
        '(student_slug, guest_id, problem_id, problem_version, problem_slug, problem_title, code, ' +
        'score, max_score, passed, total, duration_ms, compile_error, created_at) ' +
        'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ' +
        'RETURNING id, problem_id, problem_version, problem_slug, problem_title, score, max_score, ' +
        'passed, total, duration_ms, compile_error, created_at',
    )
      .bind(
        studentSlug,
        guestId,
        catalogProblem.id,
        catalogProblem.version,
        catalogProblem.slug,
        catalogProblem.title,
        submission.code,
        score,
        maxScore,
        passed,
        total,
        submission.durationMs,
        submission.compileError,
        createdAt,
      )
      .first();

    return jsonResponse(
      { submission: submissionView(row, catalogById, catalogBySlug) },
      201,
    );
  }

  return new Response('Method Not Allowed', {
    status: 405,
    headers: securedHeaders({ Allow: 'GET, POST' }),
  });
}


const CONTEST_PUBLIC_ORIGIN = 'https://didattica.mattia-marini.com';

function contestStartMs(contest) {
  return Date.parse(contest.startsAt);
}

function contestEndMs(contest) {
  return Date.parse(contest.endsAt);
}

function contestPhase(contest, now = Date.now()) {
  if (now < contestStartMs(contest)) return 'upcoming';
  if (now >= contestEndMs(contest)) return 'ended';
  return 'active';
}

function contestPublicView(contest) {
  return {
    id: contest.id,
    slug: contest.slug,
    title: contest.title,
    description: contest.description ?? '',
    startsAt: contest.startsAt,
    endsAt: contest.endsAt,
    problems: contest.problems.map((problem) => ({
      problemId: problem.problemId,
      label: problem.label,
      points: problem.points,
      slug: problem.slug,
      title: problem.title,
      difficulty: problem.difficulty,
    })),
  };
}

function corsHeaders(request) {
  const origin = request.headers.get('Origin');
  if (origin === CONTEST_PUBLIC_ORIGIN) {
    return {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      Vary: 'Origin',
    };
  }
  return {};
}

function publicContestJson(request, body, status = 200) {
  const headers = securedHeaders({
    'Content-Type': 'application/json; charset=utf-8',
    ...corsHeaders(request),
  });
  return new Response(JSON.stringify(body), { status, headers });
}

function parseContestPagePath(pathname) {
  if (pathname === '/contests' || pathname === '/contests/') {
    return { kind: 'landing' };
  }
  if (!pathname.startsWith('/contests/')) return null;
  const parts = pathname.slice('/contests/'.length).split('/').filter(Boolean);
  if (parts.length === 0) return { kind: 'landing' };
  const [slug, ...rest] = parts;
  if (rest.length === 0) return { kind: 'contest', slug };
  if (rest.length === 1 && rest[0] === 'login') return { kind: 'login', slug };
  if (rest.length === 1 && rest[0] === 'scoreboard') return { kind: 'scoreboard', slug };
  if (rest[0] === 'problem') return { kind: 'problem', slug };
  return { kind: 'unknown', slug };
}

function parseContestApiPath(pathname) {
  if (pathname === '/api/contests/public') return { kind: 'public' };
  if (!pathname.startsWith('/api/contests/')) return null;
  const parts = pathname.slice('/api/contests/'.length).split('/').filter(Boolean);
  if (parts.length === 2) {
    const [slug, action] = parts;
    if (['scoreboard', 'summary', 'session', 'submissions', 'progress'].includes(action)) {
      return { kind: action, slug };
    }
  }
  if (parts.length === 4 && parts[1] === 'problems' && parts[3] === 'results') {
    return { kind: 'results', slug: parts[0], problemId: parts[2] };
  }
  return null;
}

async function createContestSession(database, contestId, teamId) {
  const token = toBase64Url(crypto.getRandomValues(new Uint8Array(32)));
  const tokenHash = await sha256Hex(token);
  const now = Math.floor(Date.now() / 1000);
  const expiresAt = now + CONTEST_SESSION_SECONDS;

  await database
    .prepare(
      'INSERT INTO contest_sessions (token_hash, contest_id, team_id, created_at, expires_at) ' +
        'VALUES (?, ?, ?, ?, ?)',
    )
    .bind(tokenHash, contestId, teamId, now, expiresAt)
    .run();
  await database
    .prepare('DELETE FROM contest_sessions WHERE expires_at <= ?')
    .bind(now)
    .run();

  return token;
}

async function readContestSession(request, env, contestsById) {
  if (!env.DB) return null;
  const token = getCookie(request, CONTEST_COOKIE_NAME);
  if (!token) return null;

  await ensureSchema(env.DB);
  const row = await env.DB.prepare(
    'SELECT contest_id, team_id, expires_at FROM contest_sessions WHERE token_hash = ?',
  )
    .bind(await sha256Hex(token))
    .first();
  const now = Math.floor(Date.now() / 1000);

  if (!row || typeof row.expires_at !== 'number' || row.expires_at <= now) return null;

  const contest = contestsById.get(row.contest_id) ?? null;
  const team = contest?.teams.find((item) => item.id === row.team_id) ?? null;
  if (!contest || !team) return null;

  return { contest, team, token };
}

async function deleteContestSession(database, token) {
  if (!token) return;
  await database
    .prepare('DELETE FROM contest_sessions WHERE token_hash = ?')
    .bind(await sha256Hex(token))
    .run();
}

async function loadContestSubmissionRows(database, contestId) {
  const rows = await database
    .prepare(
      'SELECT id, team_id, problem_id, problem_version, problem_slug, problem_title, ' +
        'score, max_score, passed, total, duration_ms, compile_error, created_at ' +
        'FROM contest_submissions WHERE contest_id = ? ORDER BY created_at ASC, id ASC',
    )
    .bind(contestId)
    .all();
  return rows.results ?? [];
}

function aggregateContestBest(rows) {
  const byTeamProblem = new Map();
  const byTeam = new Map();

  for (const row of rows) {
    const key = `${row.team_id}\u0000${row.problem_id}`;
    const maxScore = Math.max(1, Number(row.max_score) || 1);
    const score = Math.max(0, Number(row.score) || 0);
    const ratio = score / maxScore;
    const existing = byTeamProblem.get(key);

    if (!existing) {
      byTeamProblem.set(key, {
        teamId: row.team_id,
        problemId: row.problem_id,
        score,
        maxScore,
        ratio,
        attempts: 1,
        lastSubmittedAt: Number(row.created_at) || 0,
      });
      continue;
    }
    existing.attempts += 1;
    existing.lastSubmittedAt = Math.max(existing.lastSubmittedAt, Number(row.created_at) || 0);
    if (ratio > existing.ratio) {
      existing.score = score;
      existing.maxScore = maxScore;
      existing.ratio = ratio;
    }
  }

  return byTeamProblem;
}

function percentRounded(ratio) {
  return Math.max(0, Math.min(100, Math.round(ratio * 100)));
}

async function handleContestScoreboard(request, env, contest) {
  const rows = await loadContestSubmissionRows(env.DB, contest.id);
  const best = aggregateContestBest(rows);
  const problems = contest.problems.map((problem) => ({
    id: problem.problemId,
    slug: problem.slug,
    title: problem.title,
    label: problem.label,
    points: problem.points,
  }));
  const teams = contest.teams.map((team) => ({
    id: team.id,
    name: team.name,
    total: 0,
    problems: {},
  }));
  const teamMap = new Map(teams.map((team) => [team.id, team]));

  for (const problem of contest.problems) {
    for (const team of teams) {
      const entry = best.get(`${team.id}\u0000${problem.problemId}`);
      if (!entry) {
        team.problems[problem.problemId] = null;
        continue;
      }
      const pointsEarned = Math.round(problem.points * entry.ratio);
      team.problems[problem.problemId] = {
        score: entry.score,
        maxScore: entry.maxScore,
        percent: percentRounded(entry.ratio),
        pointsEarned,
        attempts: entry.attempts,
      };
      team.total += pointsEarned;
    }
    void teamMap;
  }

  teams.sort((a, b) => b.total - a.total || a.name.localeCompare(b.name, 'it'));

  return publicContestJson(request, {
    contest: {
      id: contest.id,
      slug: contest.slug,
      title: contest.title,
      startsAt: contest.startsAt,
      endsAt: contest.endsAt,
    },
    problems,
    teams,
    updatedAt: Date.now(),
  });
}

async function handleContestSummary(request, env, contest) {
  const rows = await loadContestSubmissionRows(env.DB, contest.id);
  const best = aggregateContestBest(rows);
  const problems = contest.problems.map((problem) => {
    const entries = [...best.values()].filter((entry) => entry.problemId === problem.problemId);
    const teamsAttempted = entries.length;
    const solvedTeams = entries.filter((entry) => percentRounded(entry.ratio) === 100).length;
    const avgPercent = entries.length
      ? Math.round(
          entries.reduce((sum, entry) => sum + percentRounded(entry.ratio), 0) /
            entries.length,
        )
      : 0;
    const avgPoints = entries.length
      ? Math.round(
          entries.reduce((sum, entry) => sum + problem.points * entry.ratio, 0) /
            entries.length,
        )
      : 0;

    return {
      id: problem.problemId,
      slug: problem.slug,
      title: problem.title,
      label: problem.label,
      points: problem.points,
      teamsAttempted,
      solvedTeams,
      avgPercent,
      avgPoints,
    };
  });

  return publicContestJson(request, {
    contest: {
      id: contest.id,
      slug: contest.slug,
      title: contest.title,
      description: contest.description ?? '',
      startsAt: contest.startsAt,
      endsAt: contest.endsAt,
    },
    problems,
  });
}

async function handleContestProblemResults(request, env, contest, problemId) {
  const problem = contest.problems.find((item) => item.problemId === problemId);
  if (!problem) return publicContestJson(request, { error: 'not_found' }, 404);

  const rows = (await loadContestSubmissionRows(env.DB, contest.id)).filter(
    (row) => row.problem_id === problemId,
  );
  const best = aggregateContestBest(rows);
  const teamNames = new Map(contest.teams.map((team) => [team.id, team.name]));
  const teams = [...best.values()]
    .map((entry) => ({
      id: entry.teamId,
      name: teamNames.get(entry.teamId) ?? entry.teamId,
      bestScore: entry.score,
      bestMaxScore: entry.maxScore,
      percent: percentRounded(entry.ratio),
      pointsEarned: Math.round(problem.points * entry.ratio),
      attempts: entry.attempts,
      lastSubmittedAt: entry.lastSubmittedAt,
    }))
    .sort((a, b) => b.percent - a.percent || a.name.localeCompare(b.name, 'it'));
  const distribution = Array.from({ length: 11 }, (_, index) => ({
    label: index === 10 ? '100%' : `${index * 10}-${index * 10 + 9}%`,
    count: 0,
  }));
  for (const team of teams) {
    const bucket = team.percent >= 100 ? 10 : Math.floor(team.percent / 10);
    distribution[bucket].count += 1;
  }

  return publicContestJson(request, {
    problem: {
      id: problem.problemId,
      slug: problem.slug,
      title: problem.title,
      label: problem.label,
      points: problem.points,
    },
    distribution,
    teams,
  });
}

async function handleContestSubmissionPost(request, env, contest, team, catalogById) {
  const phase = contestPhase(contest);
  if (phase !== 'active') {
    return jsonResponse({ error: 'contest_not_active' }, 403);
  }

  const contentLength = Number(request.headers.get('Content-Length') ?? 0);
  if (contentLength > MAX_BODY_BYTES) {
    return jsonResponse({ error: 'payload_too_large' }, 413);
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return jsonResponse({ error: 'invalid_json' }, 400);
  }

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return jsonResponse({ error: 'invalid_submission' }, 400);
  }

  const problemId = typeof payload.problemId === 'string' ? payload.problemId.trim() : '';
  const contestProblem = contest.problems.find((item) => item.problemId === problemId);
  const catalogProblem = catalogById.get(problemId) ?? null;

  if (!contestProblem || !catalogProblem) {
    return jsonResponse({ error: 'invalid_problem' }, 400);
  }

  const code = typeof payload.code === 'string' ? payload.code : '';
  if (code.length > MAX_CODE_LENGTH) {
    return jsonResponse({ error: 'invalid_submission' }, 400);
  }

  const maxScore = Math.max(1, Number(catalogProblem.subtaskCount) || 1);
  const score = Math.min(maxScore, Math.max(0, clampInt(payload.score, 0, 0, 10000)));
  const total = Math.min(
    Math.max(1, Number(catalogProblem.testCount) || maxScore),
    Math.max(0, clampInt(payload.total, 0, 0, 10000)),
  );
  const passed = Math.min(total, Math.max(0, clampInt(payload.passed, 0, 0, 10000)));
  const durationMs = clampInt(payload.durationMs, 0, 0, 3_600_000);
  const compileError =
    typeof payload.compileError === 'string' && payload.compileError
      ? payload.compileError.slice(0, 5000)
      : null;
  const createdAt = Date.now();

  const row = await env.DB.prepare(
    'INSERT INTO contest_submissions ' +
      '(contest_id, team_id, problem_id, problem_version, problem_slug, problem_title, code, ' +
      'score, max_score, passed, total, duration_ms, compile_error, created_at) ' +
      'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ' +
      'RETURNING id, problem_id, problem_version, problem_slug, problem_title, score, max_score, ' +
      'passed, total, duration_ms, compile_error, created_at',
  )
    .bind(
      contest.id,
      team.id,
      catalogProblem.id,
      catalogProblem.version,
      catalogProblem.slug,
      catalogProblem.title,
      code,
      score,
      maxScore,
      passed,
      total,
      durationMs,
      compileError,
      createdAt,
    )
    .first();

  return jsonResponse(
    {
      submission: {
        id: Number(row.id),
        problemId: row.problem_id,
        problemSlug: row.problem_slug,
        problemTitle: row.problem_title,
        problemVersion: row.problem_version,
        score: Number(row.score),
        maxScore: Number(row.max_score),
        percent: percentRounded(Number(row.score) / Math.max(1, Number(row.max_score))),
        passed: Number(row.passed),
        total: Number(row.total),
        durationMs: Number(row.duration_ms),
        createdAt: Number(row.created_at),
      },
    },
    201,
  );
}

async function servePublicContestAsset(request, env) {
  const response = await env.ASSETS.fetch(request);
  return withPrivateHeaders(response);
}

export function createJudgeWorker(roster = BUILD_ROSTER, catalog = BUILD_CATALOG, contests = BUILD_CONTESTS) {
  const normalizedRoster = Array.isArray(roster) ? roster : [];
  const rosterBySlug = new Map(normalizedRoster.map((entry) => [entry.slug, entry]));
  const normalizedCatalog = Array.isArray(catalog) ? catalog : [];
  const catalogById = new Map(normalizedCatalog.map((entry) => [entry.id, entry]));
  const catalogBySlug = new Map(normalizedCatalog.map((entry) => [entry.slug, entry]));
  const normalizedContests = Array.isArray(contests) ? contests : [];
  const contestsBySlug = new Map(normalizedContests.map((entry) => [entry.slug, entry]));
  const contestsById = new Map(normalizedContests.map((entry) => [entry.id, entry]));

  return {
    async fetch(request, env) {
      try {
        const url = new URL(request.url);
        const pathname = decodePathname(url.pathname);

        if (pathname === null || isUnsafePath(pathname)) {
          return new Response('Bad Request', {
            status: 400,
            headers: securedHeaders(),
          });
        }

        const method = request.method;

        if (pathname === '/__contest/login') {
          if (method !== 'POST') return methodNotAllowed('POST');
          const form = await request.formData().catch(() => null);

          if (!form) return redirect('/contests/?error=1');

          const slug = String(form.get('contest') ?? '').trim();
          const contest = contestsBySlug.get(slug) ?? null;

          if (!contest) return redirect('/contests/?error=1');

          const phase = contestPhase(contest);
          if (phase === 'ended') return redirect(`/contests/${contest.slug}/`);

          if (!env.DB) {
            return new Response('Contest authentication is not configured', {
              status: 503,
              headers: securedHeaders(),
            });
          }

          const code = String(form.get('code') ?? '').trim().toUpperCase();
          let team = null;
          for (const candidate of contest.teams) {
            if (constantTimeEqual(candidate.code, code)) team = candidate;
          }

          if (team === null) {
            return redirect(`/contests/${contest.slug}/login/?error=1`);
          }

          await ensureSchema(env.DB);
          await deleteContestSession(env.DB, getCookie(request, CONTEST_COOKIE_NAME));
          const token = await createContestSession(env.DB, contest.id, team.id);

          return redirect(`/contests/${contest.slug}/`, {
            'Set-Cookie': contestCookie(token, CONTEST_SESSION_SECONDS),
          });
        }

        if (pathname === '/__contest/logout') {
          if (method !== 'POST') return methodNotAllowed('POST');
          if (env.DB) {
            await ensureSchema(env.DB);
            await deleteContestSession(env.DB, getCookie(request, CONTEST_COOKIE_NAME));
          }
          return redirect('/contests/', {
            'Set-Cookie': contestCookie('', 0),
          });
        }

        if (pathname === LOGIN_POST_PATH) {
          if (method !== 'POST') return methodNotAllowed('POST');

          const form = await request.formData().catch(() => null);

          if (!form) return loginFailure('');

          const pin = String(form.get('pin') ?? '');
          const next = safeNext(String(form.get('next') ?? ''), '');

          if (!env.DB) {
            return new Response('Student authentication is not configured', {
              status: 503,
              headers: securedHeaders(),
            });
          }

          await ensureSchema(env.DB);

          const key = clientKey(request);
          const now = Math.floor(Date.now() / 1000);

          if (await isRateLimited(env.DB, key, now)) {
            return loginFailure(next);
          }

          const student = await findStudent(normalizedRoster, pin);

          if (student === null) {
            await recordFailure(env.DB, key, now);
            return loginFailure(next);
          }

          await clearFailures(env.DB, key);
          await deleteSessionByToken(env.DB, getCookie(request, COOKIE_NAME));

          const token = await createSession(env.DB, {
            studentSlug: student.slug,
            seconds: SESSION_SECONDS,
          });

          return redirect(resolveNext(next), {
            'Set-Cookie': [
              sessionCookie(token, SESSION_SECONDS),
              hintCookie({ slug: student.slug, name: student.name ?? student.slug }, SESSION_SECONDS),
            ],
          });
        }

        if (pathname === GUEST_POST_PATH) {
          if (method !== 'POST') return methodNotAllowed('POST');

          const form = await request.formData().catch(() => null);
          const next = form ? safeNext(String(form.get('next') ?? ''), '') : '';

          if (!env.DB) {
            return new Response('Guest access is not configured', {
              status: 503,
              headers: securedHeaders(),
            });
          }

          await ensureSchema(env.DB);
          await deleteSessionByToken(env.DB, getCookie(request, COOKIE_NAME));

          const guestId = toBase64Url(crypto.getRandomValues(new Uint8Array(16)));
          const token = await createSession(env.DB, {
            guestId,
            seconds: GUEST_SESSION_SECONDS,
          });

          return redirect(resolveNext(next), {
            'Set-Cookie': [
              sessionCookie(token, GUEST_SESSION_SECONDS),
              hintCookie(null, 0),
            ],
          });
        }

        if (pathname === LOGOUT_POST_PATH) {
          if (method !== 'POST') return methodNotAllowed('POST');

          if (env.DB) {
            await ensureSchema(env.DB);
            await deleteSessionByToken(env.DB, getCookie(request, COOKIE_NAME));
          }

          return redirect(LOGIN_PATH, {
            'Set-Cookie': [sessionCookie('', 0), hintCookie(null, 0)],
          });
        }

        if (pathname === '/accedi') {
          return redirect(`${LOGIN_PATH}${url.search}`);
        }

        const contestApi = parseContestApiPath(pathname);
        if (contestApi) {
          if (contestApi.kind === 'public') {
            const headers = {
              ...securedHeaders({ 'Content-Type': 'application/json; charset=utf-8' }),
              ...corsHeaders(request),
            };
            if (method === 'OPTIONS') {
              return new Response(null, {
                status: 204,
                headers: {
                  ...corsHeaders(request),
                  'Access-Control-Allow-Methods': 'GET, OPTIONS',
                  'Access-Control-Allow-Headers': 'Content-Type',
                  'Cache-Control': 'no-store',
                },
              });
            }
            if (method !== 'GET') {
              return new Response(JSON.stringify({ error: 'method_not_allowed' }), {
                status: 405,
                headers: { ...headers, Allow: 'GET, OPTIONS' },
              });
            }
            const now = Date.now();
            const upcoming =
              normalizedContests
                .filter((contest) => contestStartMs(contest) > now)
                .sort((a, b) => contestStartMs(a) - contestStartMs(b))[0] ?? null;
            return new Response(
              JSON.stringify({
                upcoming: upcoming
                  ? {
                      id: upcoming.id,
                      slug: upcoming.slug,
                      title: upcoming.title,
                      description: upcoming.description ?? '',
                      startsAt: upcoming.startsAt,
                      endsAt: upcoming.endsAt,
                    }
                  : null,
              }),
              { status: 200, headers },
            );
          }

          const contest = contestsBySlug.get(contestApi.slug) ?? null;
          if (!contest) return publicContestJson(request, { error: 'not_found' }, 404);

          if (contestApi.kind === 'results') {
            if (method !== 'GET') return methodNotAllowed('GET');
            if (!env.DB) return jsonResponse({ error: 'not_configured' }, 503);
            await ensureSchema(env.DB);
            return handleContestProblemResults(request, env, contest, contestApi.problemId);
          }

          if (contestApi.kind === 'submissions') {
            if (method === 'GET') {
              const session = await readContestSession(request, env, contestsById);
              if (!session || session.contest.id !== contest.id || session.team.id === '') {
                return jsonResponse({ submissions: [] });
              }
              if (!env.DB) return jsonResponse({ error: 'not_configured' }, 503);
              await ensureSchema(env.DB);
              const rows = await env.DB.prepare(
                'SELECT id, team_id, problem_id, problem_version, problem_slug, problem_title, ' +
                  'score, max_score, passed, total, duration_ms, compile_error, created_at ' +
                  'FROM contest_submissions WHERE contest_id = ? AND team_id = ? ' +
                  'ORDER BY created_at DESC, id DESC LIMIT 100',
              )
                .bind(contest.id, session.team.id)
                .all();
              return jsonResponse({ submissions: rows.results ?? [] });
            }
            if (method !== 'POST') return methodNotAllowed('POST');
            if (!env.DB) return jsonResponse({ error: 'not_configured' }, 503);
            await ensureSchema(env.DB);
            const session = await readContestSession(request, env, contestsById);
            if (!session || session.contest.id !== contest.id) {
              return jsonResponse({ error: 'unauthorized' }, 401);
            }
            return handleContestSubmissionPost(
              request,
              env,
              contest,
              session.team,
              catalogById,
            );
          }

          if (method !== 'GET') return methodNotAllowed('GET');

          if (contestApi.kind === 'session') {
            const session = await readContestSession(request, env, contestsById);
            return jsonResponse({
              team:
                session && session.contest.id === contest.id
                  ? { id: session.team.id, name: session.team.name }
                  : null,
            });
          }

          if (!env.DB) return jsonResponse({ error: 'not_configured' }, 503);
          await ensureSchema(env.DB);

          if (contestApi.kind === 'progress') {
            const session = await readContestSession(request, env, contestsById);
            if (!session || session.contest.id !== contest.id) {
              return jsonResponse({ error: 'unauthorized' }, 401);
            }
            const rows = await env.DB.prepare(
              'SELECT id, team_id, problem_id, problem_version, problem_slug, problem_title, ' +
                'score, max_score, passed, total, duration_ms, compile_error, created_at ' +
                'FROM contest_submissions WHERE contest_id = ? AND team_id = ? ' +
                'ORDER BY created_at ASC, id ASC',
            )
              .bind(contest.id, session.team.id)
              .all();
            const best = aggregateContestBest(rows.results ?? []);
            const progress = {};
            for (const entry of best.values()) {
              progress[entry.problemId] = {
                problemId: entry.problemId,
                score: entry.score,
                maxScore: entry.maxScore,
                percent: percentRounded(entry.ratio),
                attempts: entry.attempts,
              };
            }
            return jsonResponse({ progress });
          }

          if (contestApi.kind === 'scoreboard') {
            return handleContestScoreboard(request, env, contest);
          }
          if (contestApi.kind === 'summary') {
            return handleContestSummary(request, env, contest);
          }
        }

        if (pathname === '/api/profile' || pathname === '/api/submissions') {
          if (method !== 'GET' && !(pathname === '/api/submissions' && method === 'POST')) {
            return new Response('Method Not Allowed', {
              status: 405,
              headers: securedHeaders({
                Allow: pathname === '/api/submissions' ? 'GET, POST' : 'GET',
              }),
            });
          }

          if (!env.DB) {
            return jsonResponse({ error: 'not_configured' }, 503);
          }

          await ensureSchema(env.DB);
          await backfillProblemIds(env.DB, normalizedCatalog);
          const session = await readSession(request, env, rosterBySlug);

          if (pathname === '/api/profile') {
            return handleProfile(
              request,
              env,
              session,
              catalogById,
              catalogBySlug,
            );
          }

          return handleSubmissions(
            request,
            env,
            session,
            url,
            catalogById,
            catalogBySlug,
          );
        }

        if (pathname === LOGIN_PATH && (method === 'GET' || method === 'HEAD')) {
          if (env.DB && getCookie(request, COOKIE_NAME)) {
            await ensureSchema(env.DB);
            const session = await readSession(request, env, rosterBySlug);

            if (session?.kind === 'student') {
              return redirect(
                resolveNext(url.searchParams.get('next') ?? ''),
              );
            }
          }

          const response = await env.ASSETS.fetch(request);

          return new Response(
            response.status === 204 || response.status === 304 ? null : response.body,
            {
              status: response.status,
              statusText: response.statusText,
              headers: securedHeaders(Object.fromEntries(response.headers)),
            },
          );
        }

        const contestPage = parseContestPagePath(pathname);
        if (contestPage) {
          if (contestPage.kind === 'unknown') {
            return new Response('Not Found', { status: 404, headers: securedHeaders() });
          }
          if (contestPage.kind === 'landing') {
            return servePublicContestAsset(request, env);
          }

          const contest = contestsBySlug.get(contestPage.slug) ?? null;
          if (!contest) {
            const response = await env.ASSETS.fetch(request);
            return withPrivateHeaders(response);
          }

          const phase = contestPhase(contest);

          if (contestPage.kind === 'login') {
            if (phase === 'ended' && (method === 'GET' || method === 'HEAD')) {
              return redirect(`/contests/${contest.slug}/`);
            }
            if (method !== 'GET' && method !== 'HEAD') return methodNotAllowed('GET');
            return servePublicContestAsset(request, env);
          }

          if (contestPage.kind === 'scoreboard') {
            if (method !== 'GET' && method !== 'HEAD') return methodNotAllowed('GET');
            return servePublicContestAsset(request, env);
          }

          if (contestPage.kind === 'contest') {
            if (phase === 'ended') {
              if (method !== 'GET' && method !== 'HEAD') return methodNotAllowed('GET');
              return servePublicContestAsset(request, env);
            }
            if (!env.DB) {
              return new Response('Contest authentication is not configured', {
                status: 503,
                headers: securedHeaders(),
              });
            }
            const session = await readContestSession(request, env, contestsById);
            if (!session || session.contest.id !== contest.id) {
              if (method === 'GET' || method === 'HEAD') {
                return redirect(`/contests/${contest.slug}/login/`);
              }
              return new Response('Unauthorized', {
                status: 401,
                headers: securedHeaders(),
              });
            }
            return servePublicContestAsset(request, env);
          }

          if (contestPage.kind === 'problem') {
            if (phase !== 'active') return redirect(`/contests/${contest.slug}/`);
            if (!env.DB) {
              return new Response('Contest authentication is not configured', {
                status: 503,
                headers: securedHeaders(),
              });
            }
            const session = await readContestSession(request, env, contestsById);
            if (!session || session.contest.id !== contest.id) {
              if (method === 'GET' || method === 'HEAD') {
                return redirect(`/contests/${contest.slug}/login/`);
              }
              return new Response('Unauthorized', {
                status: 401,
                headers: securedHeaders(),
              });
            }
            return servePublicContestAsset(request, env);
          }
        }

        if (isPublicPath(pathname)) {
          return env.ASSETS.fetch(request);
        }

        if (!env.DB) {
          return new Response('Authentication is not configured', {
            status: 503,
            headers: securedHeaders(),
          });
        }

        if (!getCookie(request, COOKIE_NAME)) {
          if (method === 'GET' || method === 'HEAD') {
            return redirect(
              `${LOGIN_PATH}?next=${encodeURIComponent(url.pathname + url.search)}`,
            );
          }

          return new Response('Unauthorized', {
            status: 401,
            headers: securedHeaders(),
          });
        }

        await ensureSchema(env.DB);
        const session = await readSession(request, env, rosterBySlug);

        if (session === null) {
          if (method === 'GET' || method === 'HEAD') {
            return redirect(
              `${LOGIN_PATH}?next=${encodeURIComponent(url.pathname + url.search)}`,
            );
          }

          return new Response('Unauthorized', {
            status: 401,
            headers: securedHeaders(),
          });
        }

        const response = await env.ASSETS.fetch(request);
        return withPrivateHeaders(response);
      } catch (error) {
        console.error(error);
        return new Response('Internal Server Error', {
          status: 500,
          headers: securedHeaders(),
        });
      }
    },
  };
}

export default createJudgeWorker();
