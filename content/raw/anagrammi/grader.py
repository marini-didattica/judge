import ast

from judge_grader import default_grade, forbidden_call, source

_VIETATI = {"sorted", "sort", "count", "Counter", "defaultdict", "dict", "set"}


def grade(input, stdin, output, stdout, expected_output, expected_stdout):
    bad = forbidden_call(source, _VIETATI)
    if bad:
        return False, "Non usare %s(): usa una lista di 26 contatori." % bad
    try:
        tree = ast.parse(source or "")
    except BaseException:
        tree = None
    if tree is not None:
        for node in ast.walk(tree):
            if isinstance(node, (ast.Dict, ast.Set, ast.DictComp, ast.SetComp)):
                return False, "Non usare dict/set: usa una lista di 26 contatori."
            if isinstance(node, ast.alias) and node.name.split(".")[-1] in _VIETATI:
                return False, "Non usare %s: usa una lista di 26 contatori." % node.name
    return default_grade(input, stdin, output, stdout, expected_output, expected_stdout)
