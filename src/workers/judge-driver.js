/**
 * Python side of the judge. This code is executed once per worker and defines
 * `__judge_compile` and `__judge_run`. Keeping the driver in Python means
 * testcase files can contain arbitrary Python objects (tuples, lists, dicts,
 * sets, ...) instead of being limited to JSON.
 */
export const JUDGE_DRIVER = String.raw`
import io
import json
import os
import reprlib
import sys
import traceback

_OUTPUT_LIMIT = 1000000
_STDERR_LIMIT = 20000


class _OutputLimitExceeded(Exception):
    pass


class _Capture(io.TextIOBase):
    def __init__(self, limit, truncate=False):
        self._parts = []
        self._length = 0
        self._limit = limit
        self._truncate = truncate
        self.exceeded = False

    def write(self, text):
        if not isinstance(text, str):
            text = str(text)
        self._length += len(text)
        if self._length > self._limit:
            self.exceeded = True
            if self._truncate:
                remaining = self._limit - (self._length - len(text))
                if remaining > 0:
                    self._parts.append(text[:remaining])
                return len(text)
            raise _OutputLimitExceeded("limite di output superato")
        self._parts.append(text)
        return len(text)

    def flush(self):
        pass

    def getvalue(self):
        return "".join(self._parts)

    @property
    def encoding(self):
        return "utf-8"

    def isatty(self):
        return False


def _truncate(text, limit=6000):
    text = str(text)
    if len(text) <= limit:
        return text
    return text[:limit] + "\n... (troncato)"


def _format_exc(exc):
    try:
        text = "".join(traceback.format_exception(type(exc), exc, exc.__traceback__))
    except BaseException:
        text = repr(exc)
    return _truncate(text)


_short_repr = reprlib.Repr()
_short_repr.maxstring = 2000
_short_repr.maxother = 2000
_short_repr.maxlist = 64
_short_repr.maxtuple = 64
_short_repr.maxset = 64
_short_repr.maxfrozenset = 64
_short_repr.maxdict = 32
_short_repr.maxarray = 64
_short_repr.maxdeque = 64
_short_repr.maxlong = 2000
_short_repr.maxlevel = 4
_short_repr.fillvalue = "..."


def _safe_repr(value, limit=6000):
    try:
        return _truncate(_short_repr.repr(value), limit)
    except BaseException:
        return "<valore non rappresentabile>"


def _normalize_stdout(text):
    text = (text or "").replace("\r\n", "\n").replace("\r", "\n")
    lines = [line.rstrip() for line in text.split("\n")]
    while lines and lines[-1] == "":
        lines.pop()
    return "\n".join(lines)


def default_grade(input, stdin, output, stdout, expected_output, expected_stdout):
    """The default grader, also importable from custom graders."""
    if expected_output is None:
        return _normalize_stdout(stdout) == _normalize_stdout(expected_stdout)
    try:
        return bool(output == expected_output)
    except BaseException:
        return False


def _forbidden_call(source, names):
    """Return the first forbidden builtin/method call found in source, or None."""
    import ast

    try:
        tree = ast.parse(source or "")
    except BaseException:
        return None
    names = set(names)
    for node in ast.walk(tree):
        if isinstance(node, ast.Call):
            target = node.func
            if isinstance(target, ast.Name) and target.id in names:
                return target.id
            if isinstance(target, ast.Attribute) and target.attr in names:
                return target.attr
    return None


# Custom graders can do: from judge_grader import default_grade, source, forbidden_call
_grader_module = type(sys)("judge_grader")
_grader_module.default_grade = default_grade
_grader_module.normalize_stdout = _normalize_stdout
_grader_module.source = ""
_grader_module.forbidden_call = _forbidden_call
sys.modules["judge_grader"] = _grader_module

_compiled_solution = None
_compiled_solution_error = None
_compiled_source = ""


def __judge_compile(payload_json):
    global _compiled_solution, _compiled_solution_error, _compiled_source
    data = json.loads(payload_json)
    _compiled_solution = None
    _compiled_solution_error = None
    _compiled_source = data.get("source", "")
    _grader_module.source = _compiled_source
    try:
        _compiled_solution = compile(data["source"], "solution.py", "exec")
        return json.dumps({"ok": True})
    except BaseException as exc:
        _compiled_solution_error = _format_exc(exc)
        return json.dumps({"ok": False, "message": _compiled_solution_error})


def __judge_run(payload_json):
    data = json.loads(payload_json)
    mode = data.get("mode", "stdin")
    entry = data.get("entry")
    test_source = data.get("test_source", "")
    grader_source = data.get("grader")
    output_limit = int(data.get("output_limit", _OUTPUT_LIMIT))

    if _compiled_solution is None:
        return json.dumps(
            {
                "verdict": "judge_error",
                "message": "Errore interno: il codice non è stato compilato.",
                "timeMs": 0,
            }
        )

    test_ns = {"__name__": "__judge_test__"}
    try:
        exec(compile(test_source, "testcase.py", "exec"), test_ns)
    except BaseException as exc:
        return json.dumps(
            {
                "verdict": "judge_error",
                "message": "Errore nel file del testcase: " + _format_exc(exc),
                "timeMs": 0,
            }
        )

    if mode == "function":
        if "input" not in test_ns or "output" not in test_ns:
            return json.dumps(
                {
                    "verdict": "judge_error",
                    "message": "Il testcase deve definire sia input sia output.",
                    "timeMs": 0,
                }
            )
        input_value = test_ns.get("input")
        expected_output = test_ns.get("output")
        if isinstance(input_value, tuple):
            args = input_value
        elif isinstance(input_value, list):
            args = tuple(input_value)
        else:
            args = (input_value,)
        if isinstance(args, dict):
            # Unreachable (kept for clarity): dicts are not exploded as args.
            args = tuple(args)
        expected_stdout = test_ns.get("stdout", "")
        if expected_stdout is None:
            expected_stdout = ""
        if not isinstance(expected_stdout, str):
            expected_stdout = str(expected_stdout)
        program_stdin = ""
        grader_stdin = None
        grader_input = input_value
    else:
        if "stdin" not in test_ns or "stdout" not in test_ns:
            return json.dumps(
                {
                    "verdict": "judge_error",
                    "message": "Il testcase deve definire sia stdin sia stdout.",
                    "timeMs": 0,
                }
            )
        stdin_value = test_ns.get("stdin", "")
        if not isinstance(stdin_value, str):
            stdin_value = str(stdin_value)
        program_stdin = stdin_value
        expected_stdout = test_ns.get("stdout", "")
        if not isinstance(expected_stdout, str):
            expected_stdout = str(expected_stdout)
        expected_output = None
        grader_input = None
        grader_stdin = stdin_value

    stdout_capture = _Capture(output_limit)
    stderr_capture = _Capture(_STDERR_LIMIT, truncate=True)
    old_stdin = sys.stdin
    old_stdout = sys.stdout
    old_stderr = sys.stderr
    output = None
    verdict = "accepted"
    message = ""

    try:
        os.makedirs("/home/pyodide", exist_ok=True)
        os.chdir("/home/pyodide")
        input_path = "/home/pyodide/input.txt"
        if mode == "stdin":
            with open(input_path, "w", encoding="utf-8") as handle:
                handle.write(program_stdin)
        elif os.path.exists(input_path):
            os.remove(input_path)

        user_ns = {"__name__": "__main__"}
        sys.stdin = io.StringIO(program_stdin)
        sys.stdout = stdout_capture
        sys.stderr = stderr_capture

        exec(_compiled_solution, user_ns)

        if mode == "function":
            fn = user_ns.get(entry)
            if not callable(fn):
                raise RuntimeError(
                    "La funzione '%s' non è stata definita (o non è chiamabile)." % entry
                )
            output = fn(*args)
    except _OutputLimitExceeded:
        verdict = "output_limit"
        message = "Il programma ha superato il limite di output (1.000.000 caratteri)."
    except MemoryError as exc:
        verdict = "memory_limit"
        message = "Memoria esaurita (limite del problema superato). " + _format_exc(exc)
    except BaseException as exc:
        verdict = "runtime_error"
        message = _format_exc(exc)
    finally:
        sys.stdin = old_stdin
        sys.stdout = old_stdout
        sys.stderr = old_stderr
        stdout_text = stdout_capture.getvalue()
        stderr_text = stderr_capture.getvalue()

    if stdout_capture.exceeded and verdict == "accepted":
        verdict = "output_limit"
        message = "Il programma ha superato il limite di output (1.000.000 caratteri)."

    if verdict == "accepted":
        try:
            if grader_source:
                _grader_module.source = _compiled_source
                grader_ns = {"__name__": "__judge_grader__"}
                exec(compile(grader_source, "grader.py", "exec"), grader_ns)
                grade_fn = grader_ns.get("grade")
                if not callable(grade_fn):
                    verdict = "judge_error"
                    message = "grader.py deve definire una funzione grade(...)."
                else:
                    result = grade_fn(
                        grader_input,
                        grader_stdin,
                        output,
                        stdout_text,
                        expected_output,
                        expected_stdout,
                    )
                    if isinstance(result, tuple):
                        passed = bool(result[0])
                        note = str(result[1]) if len(result) > 1 else ""
                    else:
                        passed = bool(result)
                        note = ""
                    if not passed:
                        verdict = "wrong_answer"
                        message = _truncate(note) if note else "Il grader ha rifiutato l'output."
            else:
                passed = default_grade(
                    grader_input,
                    grader_stdin,
                    output,
                    stdout_text,
                    expected_output,
                    expected_stdout,
                )
                if not passed:
                    verdict = "wrong_answer"
                    if mode == "stdin":
                        message = "L'output non corrisponde a quello atteso."
                    else:
                        message = "Il valore restituito non corrisponde a quello atteso."
        except AssertionError as exc:
            verdict = "wrong_answer"
            message = _truncate(str(exc)) if str(exc) else "Il grader ha rifiutato l'output."
        except BaseException as exc:
            verdict = "judge_error"
            message = "Errore nel grader: " + _format_exc(exc)

    if stderr_text and verdict != "accepted":
        message = (message + "\n\nstderr:\n" + stderr_text).strip()

    result = {
        "verdict": verdict,
        "message": _truncate(message) if message else "",
        "stdout": _truncate(stdout_text),
        "timeMs": 0,
    }
    if mode == "stdin":
        result["input"] = _truncate(program_stdin)
        result["expectedStdout"] = _truncate(expected_stdout)
    else:
        result["input"] = _safe_repr(input_value)
        result["output"] = _safe_repr(output)
        result["expectedOutput"] = _safe_repr(expected_output)
    return json.dumps(result, ensure_ascii=False)
`;
