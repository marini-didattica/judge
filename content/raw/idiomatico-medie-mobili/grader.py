def grade(input, stdin, output, stdout, expected_output, expected_stdout):
    try:
        if len(output) != len(expected_output):
            return False, "il numero di medie non è corretto"
        for valore, atteso in zip(output, expected_output):
            if abs(valore - atteso) > 1e-9:
                return False, "una media non è corretta"
        return True
    except TypeError:
        return False, "il risultato non è una lista di numeri"
