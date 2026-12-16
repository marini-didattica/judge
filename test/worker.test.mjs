import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { DatabaseSync } from 'node:sqlite';
import { buildStudentRoster } from '../scripts/lib/student-roster.mjs';
import {
  createJudgeWorker,
  normalizePin,
  resolveNext,
  safeNext,
} from '../deploy/student/_worker.js';

const students = {
  '1c/ada-prova': {
    slug: 'ABCD1234',
    'owner-first-names': ['Ada'],
    'owner-last-names': ['Prova'],
  },
  '1c/altro-studente': {
    slug: 'WXYZ9876',
    'owner-first-names': ['Altro'],
    'owner-last-names': ['Studente'],
  },
  admin: {
    slug: 'STAFF123',
    'owner-first-names': ['Mattia'],
    'owner-last-names': ['Marini'],
    staff: true,
  },
};

const roster = buildStudentRoster(students, 1_000);
const catalog = [
  {
    id: 'id-somma',
    version: 'v-somma-1',
    slug: 'somma',
    title: 'Somma di due numeri',
    subtitle: null,
    difficulty: 1,
    timeLimitMs: 2000,
    memoryLimitMb: 128,
    tags: ['input'],
    mode: 'stdin',
    subtaskCount: 2,
    testCount: 2,
    hasSolutions: false,
    hasCustomGrader: false,
  },
  {
    id: 'id-fattoriale',
    version: 'v-fattoriale-1',
    slug: 'fattoriale',
    title: 'Fattoriale',
    subtitle: null,
    difficulty: 2,
    timeLimitMs: 2000,
    memoryLimitMb: 128,
    tags: ['funzioni'],
    mode: 'function',
    subtaskCount: 4,
    testCount: 4,
    hasSolutions: true,
    hasCustomGrader: false,
  },
];
const nowMs = Date.now();
const contests = [
  {
    id: 'c-active',
    slug: 'gara-attiva',
    title: 'Gara attiva',
    description: 'Gara in corso',
    startsAt: new Date(nowMs - 60 * 60 * 1000).toISOString(),
    endsAt: new Date(nowMs + 60 * 60 * 1000).toISOString(),
    problems: [
      { problemId: 'id-somma', label: 'A', points: 100, slug: 'somma', title: 'Somma di due numeri', difficulty: 1 },
      { problemId: 'id-fattoriale', label: 'B', points: 50, slug: 'fattoriale', title: 'Fattoriale', difficulty: 2 },
    ],
    teams: [
      { id: 't-alpha', name: 'Alpha', code: 'ALPHA1' },
      { id: 't-beta', name: 'Beta', code: 'BETA22' },
    ],
  },
  {
    id: 'c-upcoming',
    slug: 'gara-futura',
    title: 'Gara futura',
    description: 'Prossima gara',
    startsAt: new Date(nowMs + 60 * 60 * 1000).toISOString(),
    endsAt: new Date(nowMs + 2 * 60 * 60 * 1000).toISOString(),
    problems: [{ problemId: 'id-somma', label: 'A', points: 100, slug: 'somma', title: 'Somma di due numeri', difficulty: 1 }],
    teams: [{ id: 't-gamma', name: 'Gamma', code: 'GAMMA3' }],
  },
  {
    id: 'c-ended',
    slug: 'gara-finita',
    title: 'Gara finita',
    description: 'Gara conclusa',
    startsAt: new Date(nowMs - 2 * 60 * 60 * 1000).toISOString(),
    endsAt: new Date(nowMs - 60 * 60 * 1000).toISOString(),
    problems: [{ problemId: 'id-somma', label: 'A', points: 100, slug: 'somma', title: 'Somma di due numeri', difficulty: 1 }],
    teams: [{ id: 't-delta', name: 'Delta', code: 'DELTA4' }],
  },
];
const worker = createJudgeWorker(roster, catalog, contests);

function makeEnv(overrides = {}) {
  const database = new DatabaseSync(':memory:');
  const d1 = {
    async exec(sql) {
      database.exec(sql);
    },
    prepare(sql) {
      const statement = database.prepare(sql);
      let values = [];
      const prepared = {
        bind(...nextValues) {
          values = nextValues;
          return prepared;
        },
        async first() {
          return statement.get(...values) ?? null;
        },
        async run() {
          statement.run(...values);
          return { success: true };
        },
        async all() {
          return { results: statement.all(...values) };
        },
      };
      return prepared;
    },
  };
  const assets = {
    fetch: async (request) =>
      new Response(`asset:${new URL(request.url).pathname}`, {
        status: 200,
        headers: { 'Content-Type': 'text/html' },
      }),
  };

  return { env: { DB: d1, ASSETS: assets, ...overrides }, database };
}

function postForm(path, fields, headers = {}) {
  return new Request(`https://judge.example${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', ...headers },
    body: new URLSearchParams(fields),
  });
}

async function login(pin, env, extra = {}, headers = {}) {
  const response = await worker.fetch(
    postForm('/__login', { pin, next: '/', ...extra }, headers),
    env,
  );
  const setCookie = response.headers.get('Set-Cookie');
  const cookie = setCookie ? setCookie.split(';')[0] : null;

  return { response, cookie, setCookie };
}

async function guest(env, extra = {}) {
  const response = await worker.fetch(postForm('/__guest', { next: '/', ...extra }), env);
  const setCookie = response.headers.get('Set-Cookie');
  const cookie = setCookie ? setCookie.split(';')[0] : null;

  return { response, cookie, setCookie };
}

function request(path, cookie, method = 'GET') {
  const headers = cookie ? { Cookie: cookie } : {};
  return new Request(`https://judge.example${path}`, { method, headers });
}

function submissionRequest(body, cookie) {
  return new Request('https://judge.example/api/submissions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: JSON.stringify(body),
  });
}

describe('judge worker helpers', () => {
  test('normalizes PINs and validates next paths', () => {
    assert.equal(normalizePin(' ab-cd 12 34 '), 'ABCD1234');
    assert.equal(safeNext('/problems/somma/'), '/problems/somma/');
    assert.equal(safeNext('//evil.example'), '/');
    assert.equal(safeNext('https://evil.example'), '/');
    assert.equal(resolveNext('/problems/somma/'), '/problems/somma/');
    assert.equal(resolveNext('/accedi/?next=/problems'), '/');
    assert.equal(resolveNext('/__logout'), '/');
  });

  test('embeds only hashed PINs and excludes staff', () => {
    const json = JSON.stringify(roster);
    assert.ok(!json.includes('ABCD1234'));
    assert.ok(!json.includes('WXYZ9876'));
    assert.ok(!json.includes('STAFF123'));
    assert.deepEqual(
      roster.map((entry) => entry.slug),
      ['ada-prova', 'altro-studente'],
    );
    assert.equal(roster[0].name, 'Ada Prova');
    assert.equal(roster[0].className, '1C');
  });
});

describe('judge worker auth', () => {
  test('requires a login or guest session for site pages', async () => {
    const { env } = makeEnv();
    const response = await worker.fetch(request('/problems/somma/'), env);

    assert.equal(response.status, 303);
    assert.equal(response.headers.get('Location'), '/accedi/?next=%2Fproblems%2Fsomma%2F');

    const loginPage = await worker.fetch(request('/accedi/'), env);
    assert.equal(loginPage.status, 200);
    assert.equal(loginPage.headers.get('Cache-Control'), 'no-store');

    const asset = await worker.fetch(request('/pyodide/pyodide.js'), env);
    assert.equal(asset.status, 200);
  });

  test('fails closed without the D1 binding', async () => {
    const { env } = makeEnv({ DB: undefined });
    const response = await worker.fetch(request('/'), env);
    assert.equal(response.status, 503);

    const loginResponse = await worker.fetch(
      postForm('/__login', { pin: 'ABCD1234' }),
      env,
    );
    assert.equal(loginResponse.status, 503);
  });

  test('logs in with the PIN and stores a hashed session', async () => {
    const { env, database } = makeEnv();
    const { response, cookie, setCookie } = await login('abcd 1234', env);

    assert.equal(response.status, 303);
    assert.equal(response.headers.get('Location'), '/');
    assert.ok(cookie.startsWith('__Host-judge_session='));
    assert.match(setCookie, /HttpOnly/);
    assert.match(setCookie, /Secure/);
    assert.match(setCookie, /SameSite=Lax/);

    const token = cookie.split('=')[1];
    const rows = database.prepare('SELECT * FROM judge_sessions').all();
    assert.equal(rows.length, 1);
    assert.equal(rows[0].student_slug, 'ada-prova');
    assert.notEqual(rows[0].token_hash, token);
    assert.equal(rows[0].token_hash.length, 64);

    const page = await worker.fetch(request('/problems/somma/', cookie), env);
    assert.equal(page.status, 200);
    assert.equal(page.headers.get('Cache-Control'), 'private, no-store');
    assert.equal(page.headers.get('Vary'), 'Cookie');
  });

  test('rejects bad PINs and staff PINs', async () => {
    const { env } = makeEnv();
    const wrong = await login('WRONG123', env, { next: '/problems/somma/' });
    assert.equal(wrong.cookie, null);
    assert.equal(
      wrong.response.headers.get('Location'),
      '/accedi/?error=1&next=%2Fproblems%2Fsomma%2F',
    );

    const staff = await login('STAFF123', env);
    assert.equal(staff.cookie, null);
    assert.match(staff.response.headers.get('Location'), /error=1/);
  });

  test('creates a guest session and allows the whole site', async () => {
    const { env, database } = makeEnv();
    const { response, cookie } = await guest(env, { next: '/problems/somma/' });

    assert.equal(response.status, 303);
    assert.equal(response.headers.get('Location'), '/problems/somma/');
    assert.ok(cookie.startsWith('__Host-judge_session='));

    const rows = database.prepare('SELECT * FROM judge_sessions').all();
    assert.equal(rows.length, 1);
    assert.equal(rows[0].student_slug, null);
    assert.ok(rows[0].guest_id);

    const page = await worker.fetch(request('/problems/somma/', cookie), env);
    assert.equal(page.status, 200);

    const profile = await worker.fetch(request('/api/profile', cookie), env);
    const data = await profile.json();
    assert.deepEqual(data, { mode: 'guest', student: null, problems: [] });

    const submissions = await worker.fetch(request('/api/submissions?problem=somma', cookie), env);
    assert.deepEqual(await submissions.json(), { submissions: [] });
  });

  test('logout revokes the session and expired sessions are rejected', async () => {
    const { env, database } = makeEnv();
    const { cookie } = await login('ABCD1234', env);

    const logout = await worker.fetch(request('/__logout', cookie, 'POST'), env);
    assert.equal(logout.status, 303);
    assert.equal(logout.headers.get('Location'), '/accedi/');
    assert.match(logout.headers.get('Set-Cookie'), /Max-Age=0/);
    assert.equal((await worker.fetch(request('/', cookie), env)).status, 303);

    const second = await login('ABCD1234', env);
    database.prepare('UPDATE judge_sessions SET expires_at = 1').run();
    assert.equal((await worker.fetch(request('/', second.cookie), env)).status, 303);
  });

  test('redirects logged-in students away from the login page', async () => {
    const { env } = makeEnv();
    const { cookie } = await login('ABCD1234', env);

    const response = await worker.fetch(
      request('/accedi/?next=%2Fguida%2F', cookie),
      env,
    );
    assert.equal(response.status, 303);
    assert.equal(response.headers.get('Location'), '/guida/');
  });

  test('throttles repeated login failures per IP', async () => {
    const { env } = makeEnv();
    const headers = { 'CF-Connecting-IP': '203.0.113.10' };

    for (let index = 0; index < 30; index += 1) {
      const result = await login('WRONG123', env, {}, headers);
      assert.match(result.response.headers.get('Location'), /error=1/);
    }

    const blocked = await login('ABCD1234', env, {}, headers);
    assert.equal(blocked.cookie, null);

    const otherIp = await login('ABCD1234', env, {}, { 'CF-Connecting-IP': '203.0.113.11' });
    assert.ok(otherIp.cookie);
  });
});

describe('judge submissions API', () => {
  const baseSubmission = {
    problemSlug: 'somma',
    problemTitle: 'Somma di due numeri',
    code: 'print(3)',
    score: 1,
    maxScore: 2,
    passed: 1,
    total: 2,
    durationMs: 120,
  };

  test('requires a session to save submissions', async () => {
    const { env } = makeEnv();
    const response = await worker.fetch(submissionRequest(baseSubmission, null), env);
    assert.equal(response.status, 401);
  });

  test('saves submissions for both students and guests, then serves student history and profile stats', async () => {
    const { env, database } = makeEnv();
    const { cookie: studentCookie } = await login('ABCD1234', env);
    const { cookie: guestCookie } = await guest(env);

    const first = await worker.fetch(
      submissionRequest(baseSubmission, studentCookie),
      env,
    );
    assert.equal(first.status, 201);
    const firstData = await first.json();
    assert.equal(firstData.submission.score, 1);
    assert.equal(firstData.submission.maxScore, 2);
    assert.equal(firstData.submission.percent, 50);
    assert.equal(firstData.submission.problemId, 'id-somma');
    assert.equal(firstData.submission.problemVersion, 'v-somma-1');
    assert.equal(firstData.submission.isOldTestSet, false);

    const second = await worker.fetch(
      submissionRequest(
        {
          ...baseSubmission,
          problemSlug: 'fattoriale',
          problemTitle: 'Fattoriale',
          code: 'def f(n): return 1',
          score: 0,
          maxScore: 4,
          passed: 0,
          total: 4,
        },
        studentCookie,
      ),
      env,
    );
    assert.equal(second.status, 201);

    const third = await worker.fetch(
      submissionRequest(
        {
          ...baseSubmission,
          score: 2,
          maxScore: 2,
          passed: 2,
          total: 2,
          code: 'print(a + b)',
        },
        studentCookie,
      ),
      env,
    );
    assert.equal(third.status, 201);

    const guestSave = await worker.fetch(
      submissionRequest(baseSubmission, guestCookie),
      env,
    );
    assert.equal(guestSave.status, 201);

    const guestProfile = await worker.fetch(request('/api/profile', guestCookie), env);
    assert.deepEqual(await guestProfile.json(), {
      mode: 'guest',
      student: null,
      problems: [],
    });

    const guestHistory = await worker.fetch(
      request('/api/submissions?problem=somma', guestCookie),
      env,
    );
    assert.deepEqual(await guestHistory.json(), { submissions: [] });

    const profileResponse = await worker.fetch(request('/api/profile', studentCookie), env);
    const profile = await profileResponse.json();
    assert.equal(profile.mode, 'student');
    assert.deepEqual(profile.student, {
      slug: 'ada-prova',
      name: 'Ada Prova',
      className: '1C',
    });
    assert.equal(profile.problems.length, 2);

    const somma = profile.problems.find((problem) => problem.slug === 'somma');
    assert.equal(somma.id, 'id-somma');
    assert.equal(somma.bestScore, 2);
    assert.equal(somma.bestMaxScore, 2);
    assert.equal(somma.percent, 100);
    assert.equal(somma.attempts, 2);
    assert.equal(somma.hasOldTestSet, false);

    const fattoriale = profile.problems.find((problem) => problem.slug === 'fattoriale');
    assert.equal(fattoriale.percent, 0);
    assert.equal(fattoriale.attempts, 1);

    const guestRows = database
      .prepare('SELECT student_slug, guest_id, code, problem_id, problem_version FROM judge_submissions WHERE student_slug IS NULL')
      .all();
    assert.equal(guestRows.length, 1);
    assert.ok(guestRows[0].guest_id);
    assert.equal(guestRows[0].code, 'print(3)');
    assert.equal(guestRows[0].problem_id, 'id-somma');
    assert.equal(guestRows[0].problem_version, 'v-somma-1');

    const historyResponse = await worker.fetch(
      request('/api/submissions?problem=somma', studentCookie),
      env,
    );
    const history = await historyResponse.json();
    assert.equal(history.submissions.length, 2);
    assert.equal(history.submissions[0].percent, 100);
    assert.equal(history.submissions[0].score, 2);
    assert.equal(history.submissions[1].percent, 50);

  });

  test('marks submissions from older test versions without changing their frozen score', async () => {
    const { env, database } = makeEnv();
    const { cookie } = await login('ABCD1234', env);

    const first = await worker.fetch(
      submissionRequest({ ...baseSubmission, score: 1, maxScore: 2 }, cookie),
      env,
    );
    assert.equal(first.status, 201);

    database
      .prepare("UPDATE judge_submissions SET problem_version = 'v-somma-old'")
      .run();

    const history = await (
      await worker.fetch(request('/api/submissions?problem=somma', cookie), env)
    ).json();
    assert.equal(history.submissions.length, 1);
    assert.equal(history.submissions[0].score, 1);
    assert.equal(history.submissions[0].percent, 50);
    assert.equal(history.submissions[0].isOldTestSet, true);
    assert.equal(history.submissions[0].problemVersion, 'v-somma-old');

    const profile = await (
      await worker.fetch(request('/api/profile', cookie), env)
    ).json();
    assert.equal(profile.problems.length, 1);
    assert.equal(profile.problems[0].percent, 50);
    assert.equal(profile.problems[0].hasOldTestSet, true);
  });

  test('validates submission payloads and problem slugs', async () => {
    const { env } = makeEnv();
    const { cookie } = await login('ABCD1234', env);

    const invalid = await worker.fetch(
      submissionRequest({ ...baseSubmission, code: 'x'.repeat(200_001) }, cookie),
      env,
    );
    assert.equal(invalid.status, 400);

    const missingProblem = await worker.fetch(
      request('/api/submissions', cookie),
      env,
    );
    assert.equal(missingProblem.status, 400);

    const clamped = await worker.fetch(
      submissionRequest({ ...baseSubmission, score: 99, maxScore: 4 }, cookie),
      env,
    );
    assert.equal(clamped.status, 201);
    const data = await clamped.json();
    assert.equal(data.submission.score, 2);
    assert.equal(data.submission.problemId, 'id-somma');
    assert.equal(data.submission.percent, 100);

    const unknown = await worker.fetch(
      submissionRequest({ ...baseSubmission, problemSlug: 'not-a-problem' }, cookie),
      env,
    );
    assert.equal(unknown.status, 400);
  });
});


describe('contest system', () => {
  test('exposes upcoming contest publicly with CORS for main site', async () => {
    const { env } = makeEnv();
    const response = await worker.fetch(
      new Request('https://judge.example/api/contests/public', {
        headers: { Origin: 'https://didattica.mattia-marini.com' },
      }),
      env,
    );
    assert.equal(response.status, 200);
    assert.equal(
      response.headers.get('Access-Control-Allow-Origin'),
      'https://didattica.mattia-marini.com',
    );
    const data = await response.json();
    assert.equal(data.upcoming.slug, 'gara-futura');
  });

  test('logs a team into the active contest and gates contest pages', async () => {
    const { env } = makeEnv();

    const beforeLogin = await worker.fetch(
      request('/contests/gara-attiva/'),
      env,
    );
    assert.equal(beforeLogin.status, 303);
    assert.equal(beforeLogin.headers.get('Location'), '/contests/gara-attiva/login/');

    const wrong = await worker.fetch(
      postForm('/__contest/login', { contest: 'gara-attiva', code: 'NOPE99' }),
      env,
    );
    assert.equal(wrong.headers.get('Location'), '/contests/gara-attiva/login/?error=1');

    const login = await worker.fetch(
      postForm('/__contest/login', { contest: 'gara-attiva', code: 'alpha1' }),
      env,
    );
    assert.equal(login.status, 303);
    assert.equal(login.headers.get('Location'), '/contests/gara-attiva/');
    const cookie = login.headers.get('Set-Cookie').split(';')[0];
    assert.ok(cookie.startsWith('__Host-judge_contest='));

    const page = await worker.fetch(request('/contests/gara-attiva/', cookie), env);
    assert.equal(page.status, 200);

    const problemPage = await worker.fetch(
      request('/contests/gara-attiva/problem/somma/', cookie),
      env,
    );
    assert.equal(problemPage.status, 200);

    const problemWithoutSession = await worker.fetch(
      request('/contests/gara-attiva/problem/somma/'),
      env,
    );
    assert.equal(problemWithoutSession.status, 303);

    const endedPublic = await worker.fetch(request('/contests/gara-finita/'), env);
    assert.equal(endedPublic.status, 200);

    const endedLogin = await worker.fetch(
      postForm('/__contest/login', { contest: 'gara-finita', code: 'DELTA4' }),
      env,
    );
    assert.equal(endedLogin.status, 303);
    assert.equal(endedLogin.headers.get('Location'), '/contests/gara-finita/');
    assert.equal(endedLogin.headers.get('Set-Cookie'), null);

    const endedProblem = await worker.fetch(
      request('/contests/gara-finita/problem/somma/', cookie),
      env,
    );
    assert.equal(endedProblem.status, 303);
    assert.equal(endedProblem.headers.get('Location'), '/contests/gara-finita/');
  });

  test('allows login and submissions at contest start and rejects submissions after it ends', async () => {
    const { env } = makeEnv();
    const future = contests.find((contest) => contest.slug === 'gara-futura');
    const startMs = Date.parse(future.startsAt);
    const endMs = Date.parse(future.endsAt);
    const realNow = Date.now;

    try {
      Date.now = () => startMs;

      const login = await worker.fetch(
        postForm('/__contest/login', { contest: 'gara-futura', code: 'GAMMA3' }),
        env,
      );
      assert.equal(login.status, 303);
      assert.equal(login.headers.get('Location'), '/contests/gara-futura/');
      const setCookie = login.headers.get('Set-Cookie');
      assert.ok(setCookie);
      const cookie = setCookie.split(';')[0];

      const problemPage = await worker.fetch(
        request('/contests/gara-futura/problem/somma/', cookie),
        env,
      );
      assert.equal(problemPage.status, 200);

      const save = () =>
        worker.fetch(
          new Request('https://judge.example/api/contests/gara-futura/submissions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Cookie: cookie },
            body: JSON.stringify({
              problemId: 'id-somma',
              code: 'print(a + b)',
              score: 2,
              maxScore: 2,
              passed: 2,
              total: 2,
              durationMs: 20,
            }),
          }),
          env,
        );

      const atStart = await save();
      assert.equal(atStart.status, 201);

      Date.now = () => endMs;

      const afterEnd = await save();
      assert.equal(afterEnd.status, 403);
      assert.equal((await afterEnd.json()).error, 'contest_not_active');

      const endedLogin = await worker.fetch(
        postForm('/__contest/login', { contest: 'gara-futura', code: 'GAMMA3' }),
        env,
      );
      assert.equal(endedLogin.status, 303);
      assert.equal(endedLogin.headers.get('Location'), '/contests/gara-futura/');
      assert.equal(endedLogin.headers.get('Set-Cookie'), null);
    } finally {
      Date.now = realNow;
    }
  });

  test('saves team submissions and builds scoreboard, summary and distributions', async () => {
    const { env } = makeEnv();
    const login = await worker.fetch(
      postForm('/__contest/login', { contest: 'gara-attiva', code: 'ALPHA1' }),
      env,
    );
    const alphaCookie = login.headers.get('Set-Cookie').split(';')[0];
    const betaLogin = await worker.fetch(
      postForm('/__contest/login', { contest: 'gara-attiva', code: 'BETA22' }),
      env,
    );
    const betaCookie = betaLogin.headers.get('Set-Cookie').split(';')[0];

    const unauthorized = await worker.fetch(
      new Request('https://judge.example/api/contests/gara-attiva/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ problemId: 'id-somma', code: 'print(1)', score: 1 }),
      }),
      env,
    );
    assert.equal(unauthorized.status, 401);

    const save = (cookie, body) =>
      worker.fetch(
        new Request('https://judge.example/api/contests/gara-attiva/submissions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Cookie: cookie },
          body: JSON.stringify(body),
        }),
        env,
      );

    const alphaAttempt = await save(alphaCookie, {
      problemId: 'id-somma',
      code: 'print(a + b)',
      score: 2,
      maxScore: 2,
      passed: 2,
      total: 2,
      durationMs: 20,
    });
    assert.equal(alphaAttempt.status, 201);
    const alphaData = await alphaAttempt.json();
    assert.equal(alphaData.submission.percent, 100);

    const betaAttempt = await save(betaCookie, {
      problemId: 'id-somma',
      code: 'print(1)',
      score: 1,
      maxScore: 2,
      passed: 1,
      total: 2,
      durationMs: 30,
    });
    assert.equal(betaAttempt.status, 201);

    const invalidProblem = await save(alphaCookie, {
      problemId: 'id-unknown',
      code: 'x',
      score: 0,
    });
    assert.equal(invalidProblem.status, 400);

    const alphaProgressResponse = await worker.fetch(
      request('/api/contests/gara-attiva/progress', alphaCookie),
      env,
    );
    assert.equal(alphaProgressResponse.status, 200);
    const alphaProgress = await alphaProgressResponse.json();
    assert.equal(alphaProgress.progress['id-somma'].percent, 100);
    assert.equal(alphaProgress.progress['id-fattoriale'], undefined);

    const betaProgress = await (
      await worker.fetch(request('/api/contests/gara-attiva/progress', betaCookie), env)
    ).json();
    assert.equal(betaProgress.progress['id-somma'].percent, 50);

    const noSessionProgress = await worker.fetch(
      request('/api/contests/gara-attiva/progress'),
      env,
    );
    assert.equal(noSessionProgress.status, 401);

    const scoreboard = await (
      await worker.fetch(request('/api/contests/gara-attiva/scoreboard'), env)
    ).json();
    assert.deepEqual(scoreboard.teams.map((team) => team.name), ['Alpha', 'Beta']);
    assert.equal(scoreboard.teams[0].total, 100);
    assert.equal(scoreboard.teams[1].total, 50);
    assert.equal(scoreboard.teams[0].problems['id-somma'].percent, 100);
    assert.equal(scoreboard.teams[1].problems['id-somma'].percent, 50);
    assert.equal(scoreboard.teams[1].problems['id-fattoriale'], null);

    const summary = await (
      await worker.fetch(request('/api/contests/gara-attiva/summary'), env)
    ).json();
    assert.equal(summary.problems[0].teamsAttempted, 2);
    assert.equal(summary.problems[0].solvedTeams, 1);
    assert.equal(summary.problems[0].avgPercent, 75);
    assert.equal(summary.problems[1].teamsAttempted, 0);

    const results = await (
      await worker.fetch(request('/api/contests/gara-attiva/problems/id-somma/results'), env)
    ).json();
    assert.deepEqual(results.teams.map((team) => team.name), ['Alpha', 'Beta']);
    assert.equal(results.teams[0].percent, 100);
    assert.equal(results.teams[1].percent, 50);
    assert.equal(results.distribution.find((bucket) => bucket.label === '100%').count, 1);
    assert.equal(results.distribution.find((bucket) => bucket.label === '50-59%').count, 1);

    const sessionInfo = await (
      await worker.fetch(request('/api/contests/gara-attiva/session', alphaCookie), env)
    ).json();
    assert.equal(sessionInfo.team.name, 'Alpha');

    const logout = await worker.fetch(
      request('/__contest/logout', alphaCookie, 'POST'),
      env,
    );
    assert.equal(logout.status, 303);
    assert.equal(logout.headers.get('Location'), '/contests/');
  });
});
