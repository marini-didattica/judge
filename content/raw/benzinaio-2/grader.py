# Accetta una piccola tolleranza sui float e il caso impossibile (-1).
def grade(input, stdin, output, stdout, expected_output, expected_stdout):
    if stdout.strip():
        return False, "Non stampare nulla: restituisci il costo minimo oppure -1."

    if expected_output == -1:
        if output == -1:
            return True, "Costo minimo corretto."
        return False, "La destinazione non è raggiungibile: dovevi restituire -1."

    try:
        if abs(output - expected_output) <= 1e-6:
            return True, "Costo minimo corretto."
    except TypeError:
        return False, "Restituisci un numero."

    return False, "Costo minimo errato: atteso %r, ottenuto %r." % (
        expected_output,
        output,
    )
