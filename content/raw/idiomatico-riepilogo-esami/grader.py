def _uguali(a, b):
    if isinstance(a, float) or isinstance(b, float):
        if not isinstance(a, (int, float)) or not isinstance(b, (int, float)):
            return False
        return abs(a - b) <= 1e-9
    if isinstance(a, (list, tuple)) and isinstance(b, (list, tuple)):
        if len(a) != len(b):
            return False
        for x, y in zip(a, b):
            if not _uguali(x, y):
                return False
        return True
    return a == b


def grade(input, stdin, output, stdout, expected_output, expected_stdout):
    if _uguali(output, expected_output):
        return True
    return False, "il risultato non corrisponde a quello atteso"
