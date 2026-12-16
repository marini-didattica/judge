from judge_grader import default_grade, forbidden_call, source


def grade(input, stdin, output, stdout, expected_output, expected_stdout):
    bad = forbidden_call(source, {"sorted", "sort", "dict", "set", "Counter", "defaultdict"})
    if bad:
        return False, "Non usare %s(): usa una lista di conteggio in O(n) tempo." % bad
    return default_grade(input, stdin, output, stdout, expected_output, expected_stdout)
