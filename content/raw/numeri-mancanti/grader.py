from judge_grader import default_grade, forbidden_call, source


def grade(input, stdin, output, stdout, expected_output, expected_stdout):
    bad = forbidden_call(source, {"sorted", "sort"})
    if bad:
        return False, "Non puoi usare %s(): la soluzione deve sfruttare la formula in O(n) tempo e O(1) spazio." % bad
    return default_grade(input, stdin, output, stdout, expected_output, expected_stdout)
