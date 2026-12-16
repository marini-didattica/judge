# Marini Judge

A small, Codeforces-style Python judge for high-school students. Problem
statements are Markdown, solutions are written in a Monaco editor, and
submissions are graded **inside the browser** with Pyodide. A Cloudflare Pages
worker adds PIN login (the same personal codes as the reserved material),
guest access with a warning banner, and D1-backed submission history and
profile statistics.

The visual language is taken from the main
[`marini-didattica.github.io`](../marini-didattica.github.io) site (Inter, OKLCH
tokens, light/dark theme, rounded surfaces, accent colour).

## Features

- Markdown statements with Shiki code highlighting and relative image assets.
- Monaco editor with Python highlighting, autosave per problem, Ctrl/Cmd+Enter.
- Two grading modes:
  - **stdin / stdout**: mount `input.txt`, read it, print the answer;
  - **function**: implement a function and return the expected value.
- Testcases grouped in subtasks (all-or-nothing scoring).
- Per-test details show the testcase input, produced output and expected output.
- Optional custom grader with access to input, stdout, return value and expected
  values.
- Optional editorial-style solutions.
- Per-test time, memory and output limits; a stuck submission is killed in a
  worker without freezing the page.
- Student login with the personal PIN from `materiale/content/students.json`,
  plus guest mode ("Continua come ospite") with a persistent warning banner.
- Saved submissions in D1: submission history on each problem page, progress
  bars on the problem list, and a profile menu with per-problem best scores.
- Grading still happens entirely in the browser; the server only stores the
  submitted code and the verdict summary sent by the client.

## Quick start

```bash
npm install        # also copies the Pyodide runtime into public/pyodide
npm run dev        # http://localhost:4321
npm run build      # static output in dist/
npm run preview
npm test           # grading-engine tests (Node + Pyodide)
```

`npm install` runs `scripts/setup-pyodide.mjs`, which copies the runtime from
`node_modules/pyodide` to `public/pyodide`. That folder is generated and
git-ignored; `npm run dev` and `npm run build` also recreate it if needed.

## Adding a problem

Create a folder under `content/raw/`:

```text
content/raw/somma/
├── text.md
├── stub.py
├── grader.py              # optional
├── assets/                # optional images referenced by text.md
├── solutions/             # optional Markdown editorials
└── testcases/
    ├── 1.py
    ├── 2.py
    └── subtask-grandi/
        ├── 1.py
        └── 2.py
```

`text.md` has a YAML frontmatter:

```yaml
---
title: Somma di due numeri
subtitle: Leggi due interi da input.txt
difficulty: 1
tags: [input, output, file]
time-limit: 2000
memory-limit: 128
mode: stdin          # or "function"; can be inferred
entry: somma         # function name for mode: function
---
```

`stub.py` is mandatory and non-empty: it is the code shown in the editor. For
function problems it should contain the required signature; the first `def` is
used automatically if `entry` is omitted.

### stdin / stdout testcase

```python
# testcases/1.py
stdin = "3 7\n"
stdout = "10\n"
```

The student's program runs with `stdin` written to `input.txt` (also exposed as
`sys.stdin`). The default grader compares stdout, ignoring trailing whitespace
on each line and trailing blank lines.

### Function testcase

```python
# testcases/1.py
input = (5,)
output = 120
```

`input` is a tuple and is exploded into the function arguments (`fn(*input)`).
The default grader compares the return value with `==`; anything printed to
stdout is ignored.

### Subtasks and score

Files directly under `testcases/` are individual subtasks; files inside a
subfolder form one subtask named after the folder. A subtask scores 1 point only
if every test in it passes. The final score is `passed subtasks / total
subtasks`; the UI also shows the number of passed tests.

### Custom grader

`grader.py` may define:

```python
def grade(input, stdin, output, stdout, expected_output, expected_stdout):
    ...
    return True, "ok"   # bool or (bool, message)
```

The parameters have the same meaning in both modes; fields that do not apply
are `None` (except `stdout`, which is always a string). Assertions can be used
instead of a boolean. The default grader is importable as
`from judge_grader import default_grade`. A custom grader can also inspect the
submitted code with `from judge_grader import source, forbidden_call` (for
example to reject `sorted()`/`.sort()` in complexity exercises).

Full authoring documentation is available in
[`AUTHORING.md`](./AUTHORING.md).

## Architecture

```text
content/raw/<problem>/
        │  build time (Astro frontmatter)
        ▼
src/lib/content.ts ──► ProblemData (statement HTML, tests, grader, stub)
        │  serialised into the page
        ▼
ProblemWorkspace.svelte ──► JudgeClient ──► Web Worker ──► Pyodide
        ▲                                      │
        └────────────── run events ────────────┘
```

- `src/lib/content.ts` reads the content folder, renders Markdown with
  `src/lib/markdown.ts` (Marked + Shiki), and validates the problem layout.
  Relative images are resolved through a Vite asset glob.
- `src/lib/judge-client.ts` owns the worker, enforces wall-clock timeouts,
  recreates the worker after a fatal event, and aggregates results into
  subtasks.
- `src/workers/pyodide.worker.ts` loads Pyodide from `/pyodide/`, caps
  `WebAssembly.Memory.grow`, runs the Python driver and reports one result per
  testcase.
- `src/workers/judge-driver.ts` is the Python side: fresh namespace per testcase,
  stdout/stdin capture, input file mounting, default/custom grading, output
  limit.

The testcase sources are embedded in the problem page so that the browser can
run them without a backend. Students can read test inputs in DevTools; this is
intentional for a practice site. Do not use it for graded exams.

## Limits and safety

| Limit | Default | Enforcement |
| --- | --- | --- |
| Test time | frontmatter (2000 ms) | Main-thread timer; the worker is terminated |
| Compile time | at least 6 s, or 3× the test limit | Same timer |
| Heap growth | frontmatter (128 MiB) per run, 512 MiB hard ceiling | Patched `WebAssembly.Memory.grow` |
| stdout | 1,000,000 chars per test | Python capture object raises |
| Worker lifetime | until a timeout/fatal/memory event | Torn down and recreated on demand |

If a submission loops, the whole worker is killed. Pyodide is then reloaded for
the next run (typically 1–3 s, cached by the browser). This avoids
`SharedArrayBuffer`/COOP-COEP headers and keeps the deployment simple. The
trade-off is that a tight loop cannot be interrupted inside Python; the
wall-clock timeout is the hard stop.

This is **not a trusted exam judge**: everything runs on the student's machine,
who can modify the page or fabricate a verdict. It is a training tool.

## Deployment

The build produces a static `dist/` folder plus `dist/_worker.js`:

```bash
npm ci
npm run build        # astro build + hashed roster embedded in dist/_worker.js
# publish dist/
```

### Authentication, D1 and roster

The Pages project `marini-didattica-judge` needs a D1 binding named **`DB`**
(Settings → Bindings; Production and Preview if used). The worker creates its
tables automatically (`judge_sessions`, `judge_submissions`,
`student_login_attempts`). Without `DB`, site pages return `503`.

The worker's roster is generated from materiale's `students.json`; only salted
PIN hashes and display names are stored in `deploy/student/roster.json`:

```bash
npm run sync:roster -- ../materiale/content/students.json
```

Re-run this whenever students or codes change, then commit the updated
`roster.json`. Existing codes are used as login PINs without rotation.

### Contests

Contests are defined by JSON files in `content/contests/` (see
`content/contests/README.md` and `content/contests.schema.json`). Each contest
references problems by immutable `problemId` and defines teams with unique
access codes. On build the catalog is validated, embedded in the worker and
included in `dist/d1-sync.sql`.

Routes:

- `/contests/` — public contest landing page;
- `/contests/<slug>/login/` — team code login;
- `/contests/<slug>/` — countdown before the start, problem list during the
  contest, public summary with statistics and scoreboard after the end;
- `/contests/<slug>/problem/<problem>/` — contest problem workspace (solutions
  and expected outputs are hidden during contests);
- `/contests/<slug>/scoreboard/` — public live scoreboard grid.

### Problem IDs, versions and D1 admin manifest

Every problem has a required immutable `id` in `text.md` frontmatter. The URL
`slug` can be changed safely later; submissions reference the `id`, not the
slug. The build also computes a `version` hash from judging-relevant content
(tests, grader, mode, entry, limits) and emits `dist/problems.json`.

`npm run build` produces:

- `dist/_worker.js` with the roster and catalog embedded;
- `dist/d1-sync.sql` which upserts `problems` and `judge_students` into D1,
  marks removed entries as archived, and is executed by the deploy workflow
  (`d1 execute marini-didattica-auth --remote --file=dist/d1-sync.sql`).

Submissions store `problem_id` and `problem_version`. When testcases change,
old submissions keep their frozen score and are marked “Test precedenti” in
the student history/profile and in the admin dashboard. No automatic rejudge
is performed.

The deploy workflow uses `CLOUDFLARE_API_TOKEN` (Pages Edit) for Pages uploads
and a separate `CLOUDFLARE_D1_API_TOKEN` secret with **Account → D1 → Edit**
for the D1 sync step. Both are configured in the `judge` repository secrets,
together with `CLOUDFLARE_ACCOUNT_ID`. If you prefer to run the sync manually:

```bash
npx wrangler d1 execute marini-didattica-auth --remote --file=dist/d1-sync.sql
```

Pushing to `main` deploys automatically: `.github/workflows/deploy.yml` runs
tests and the build, then uploads `dist/` to the `marini-didattica-judge`
Pages project (<https://judge.didattica.mattia-marini.com/>). It needs the
`CLOUDFLARE_API_TOKEN` (Pages Edit), `CLOUDFLARE_D1_API_TOKEN`
(Account → D1 → Edit) and `CLOUDFLARE_ACCOUNT_ID` repository secrets.

The Pages project must exist before the first deployment. Create it once from
the Cloudflare dashboard or with:

```bash
npx wrangler pages project create marini-didattica-judge --production-branch=main
```

Cloudflare Pages serves new projects on `<project>.pages.dev`. To use a custom
domain, add it in the Pages project settings and update `site` in
`astro.config.mjs` to match it.

`public/_headers` sets a long cache for `/pyodide/*`, `/fonts/*` and
`/_astro/*`. No COOP/COEP headers are required.

The first problem page downloads Pyodide on idle (about 10 MiB of WebAssembly +
stdlib) and Monaco is a separate lazy chunk (~2.7 MiB minified). Both are cached
afterwards.

## Tests

```bash
npm test
```

`test/worker.test.mjs` covers login/guest sessions, D1 persistence, submission
validation, history and profile statistics against an in-memory SQLite D1
adapter. The grading tests load the same Python driver in Node with the Pyodide
package and cover:
stdin comparison, `input.txt` mounting, function argument unpacking, return-value
comparison, custom graders, syntax errors, output limit and malformed
testcases.

Browser-level smoke tests were run against Chromium with Playwright during
development (TLE, memory limit, recovery after a killed worker, dark mode,
mobile layout). They are not committed because they need a local Chromium.

## Known limitations

- Wall-clock limits depend on the student's machine; there is no instruction
  count budget.
- Memory limiting is best-effort: the wasm heap is capped, but the browser
  process still owns the memory until the worker is terminated.
- The default time limit applies to module execution plus the function call;
  testcase setup is included in the measured time (usually negligible).
- Monaco is imported lazily but its chunk is still large. It is only loaded on
  problem pages.
- Content is read at build time. In dev, adding a new problem may require a
  restart of `astro dev` (the Vite asset glob for images is the main exception).
