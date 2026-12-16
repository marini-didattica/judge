from judge_grader import default_grade, forbidden_call, source


def grade(input, stdin, output, stdout, expected_output, expected_stdout):
    bad = forbidden_call(source, {"max", "min", "sorted", "sort"})
    if bad:
        return False, "Non usare %s(): scorri la lista con un ciclo." % bad
    return default_grade(input, stdin, output, stdout, expected_output, expected_stdout)
