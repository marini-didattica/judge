# Accetta una piccola tolleranza sui float.
def grade(input, stdin, output, stdout, expected_output, expected_stdout):
    if stdout.strip():
        return False, "Non stampare nulla: restituisci il valore massimo."

    try:
        if abs(output - expected_output) <= 1e-6:
            return True, "Valore massimo corretto."
    except TypeError:
        return False, "Restituisci un numero."

    return False, "Valore massimo errato: atteso %r, ottenuto %r." % (
        expected_output,
        output,
    )
