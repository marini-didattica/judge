import ast

from judge_grader import default_grade, forbidden_call, source


def grade(input, stdin, output, stdout, expected_output, expected_stdout):
    bad = forbidden_call(source, {"reversed", "sorted", "sort"})
    if bad:
        return False, "Non usare %s(): confronta i caratteri con due indici." % bad
    try:
        tree = ast.parse(source or "")
    except BaseException:
        tree = None
    if tree is not None:
        for node in ast.walk(tree):
            if isinstance(node, ast.Slice):
                return False, "Non usare lo slicing: crea una copia della stringa."
    return default_grade(input, stdin, output, stdout, expected_output, expected_stdout)
