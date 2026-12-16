import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { loadPyodide } from 'pyodide';
import { JUDGE_DRIVER } from '../src/workers/judge-driver.js';

let pyodide;
let compileFn;
let runFn;

function call(fn, payload) {
  const raw = fn(JSON.stringify(payload));
  const text = typeof raw === 'string' ? raw : raw.toString();
  return JSON.parse(text);
}

function compile(source) {
  return call(compileFn, { source });
}

function run({ mode, entry = null, source, testSource, grader = null }) {
  const compiled = compile(source);
  assert.equal(compiled.ok, true, `source should compile: ${compiled.message ?? ''}`);
  return call(runFn, {
    mode,
    entry,
    grader,
    test_source: testSource,
    output_limit: 1_000_000,
  });
}

before(async () => {
  pyodide = await loadPyodide();
  pyodide.runPython(JUDGE_DRIVER);
  compileFn = pyodide.globals.get('__judge_compile');
  runFn = pyodide.globals.get('__judge_run');
});

after(() => {
  compileFn?.destroy?.();
  runFn?.destroy?.();
});

test('stdin mode compares stdout and normalizes trailing whitespace', () => {
  const result = run({
    mode: 'stdin',
    source: 'print("7   ")',
    testSource: 'stdin = ""\nstdout = "7\\n"',
  });
  assert.equal(result.verdict, 'accepted');
});

test('stdin mode mounts input.txt and exposes sys.stdin', () => {
  const fromFile = run({
    mode: 'stdin',
    source: 'print(open("input.txt").read().strip())',
    testSource: 'stdin = "ciao\\n"\nstdout = "ciao\\n"',
  });
  assert.equal(fromFile.verdict, 'accepted');

  const fromStdin = run({
    mode: 'stdin',
    source: 'print(input())',
    testSource: 'stdin = "riga\\n"\nstdout = "riga\\n"',
  });
  assert.equal(fromStdin.verdict, 'accepted');
});

test('each result reports the testcase input', () => {
  const stdin = run({
    mode: 'stdin',
    source: 'print("ok")',
    testSource: 'stdin = "3 7\\n"\nstdout = "ok\\n"',
  });
  assert.equal(stdin.input, '3 7\n');

  const fn = run({
    mode: 'function',
    entry: 'f',
    source: 'def f(x): return x',
    testSource: 'input = ("a", 2)\noutput = "a"',
  });
  assert.equal(fn.input, "('a', 2)");
});

test('stdin mode reports wrong output', () => {
  const result = run({
    mode: 'stdin',
    source: 'print(8)',
    testSource: 'stdin = ""\nstdout = "7"',
  });
  assert.equal(result.verdict, 'wrong_answer');
  assert.equal(result.stdout, '8\n');
  assert.equal(result.expectedStdout, '7');
});

test('function mode unpacks the input tuple and compares the return value', () => {
  const result = run({
    mode: 'function',
    entry: 'somma',
    source: 'def somma(a, b): return a + b',
    testSource: 'input = (2, 3)\noutput = 5',
  });
  assert.equal(result.verdict, 'accepted');
});

test('function mode compares only the return value', () => {
  const result = run({
    mode: 'function',
    entry: 'somma',
    source: 'def somma(a, b):\n    print("debug")\n    return a + b',
    testSource: 'input = (2, 3)\noutput = 5',
  });
  assert.equal(result.verdict, 'accepted');
});

test('function mode compares types exactly', () => {
  const result = run({
    mode: 'function',
    entry: 'somma',
    source: 'def somma(a, b): return str(a + b)',
    testSource: 'input = (2, 3)\noutput = 5',
  });
  assert.equal(result.verdict, 'wrong_answer');
  assert.equal(result.output, "'5'");
});

test('custom grader can accept and reject', () => {
  const grader = `
def grade(input, stdin, output, stdout, expected_output, expected_stdout):
    if stdout.strip():
        return False, "stdout non vuoto"
    return output == expected_output, "valore sbagliato"
`;
  const accepted = run({
    mode: 'function',
    entry: 'f',
    source: 'def f(x): return x * 2',
    testSource: 'input = (3,)\noutput = 6',
    grader,
  });
  assert.equal(accepted.verdict, 'accepted');

  const rejected = run({
    mode: 'function',
    entry: 'f',
    source: 'def f(x): return x * 3',
    testSource: 'input = (3,)\noutput = 6',
    grader,
  });
  assert.equal(rejected.verdict, 'wrong_answer');
  assert.equal(rejected.message, 'valore sbagliato');
});

test('custom grader can inspect submitted source and reject forbidden calls', () => {
  const grader = `
from judge_grader import default_grade, forbidden_call, source

def grade(input, stdin, output, stdout, expected_output, expected_stdout):
    bad = forbidden_call(source, {"sorted", "sort"})
    if bad:
        return False, "chiamata vietata: " + bad
    return default_grade(input, stdin, output, stdout, expected_output, expected_stdout)
`;
  const rejected = run({
    mode: 'function',
    entry: 'f',
    source: 'def f(numeri):\n    return sorted(numeri)[0]',
    testSource: 'input = ([3, 1, 2],)\noutput = 1',
    grader,
  });
  assert.equal(rejected.verdict, 'wrong_answer');
  assert.match(rejected.message, /chiamata vietata: sorted/);

  const accepted = run({
    mode: 'function',
    entry: 'f',
    source: 'def f(numeri):\n    minimo = numeri[0]\n    for x in numeri[1:]:\n        if x < minimo:\n            minimo = x\n    return minimo',
    testSource: 'input = ([3, 1, 2],)\noutput = 1',
    grader,
  });
  assert.equal(accepted.verdict, 'accepted');
});

test('custom grader supports AssertionError', () => {
  const result = run({
    mode: 'function',
    entry: 'f',
    source: 'def f(): return 4',
    testSource: 'input = ()\noutput = 4',
    grader: 'def grade(input, stdin, output, stdout, expected_output, expected_stdout):\n    assert output == 5, "atteso cinque"',
  });
  assert.equal(result.verdict, 'wrong_answer');
  assert.match(result.message, /atteso cinque/);
});

test('compile errors are reported before running', () => {
  const result = compile('def f(:');
  assert.equal(result.ok, false);
  assert.match(result.message, /SyntaxError/);
});

test('output limit is enforced', () => {
  const result = run({
    mode: 'stdin',
    source: 'print("a" * 1_000_001)',
    testSource: 'stdin = ""\nstdout = ""',
  });
  assert.equal(result.verdict, 'output_limit');
});

test('invalid testcase shape is a judge error', () => {
  const result = run({
    mode: 'function',
    entry: 'f',
    source: 'def f(): return 1',
    testSource: 'input = ()',
  });
  assert.equal(result.verdict, 'judge_error');
  assert.match(result.message, /input sia output|input.*output/);
});
