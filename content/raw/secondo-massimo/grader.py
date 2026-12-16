from judge_grader import default_grade, forbidden_call, source


def grade(input, stdin, output, stdout, expected_output, expected_stdout):
    bad = forbidden_call(source, {"sorted", "sort"})
    if bad:
        return False, "Non ordinare la lista: %s() non è consentito." % bad
    return default_grade(input, stdin, output, stdout, expected_output, expected_stdout)
