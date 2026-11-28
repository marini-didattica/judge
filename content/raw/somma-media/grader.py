# Accetta una piccola tolleranza sui float e una lista al posto della tupla.
def grade(input, stdin, output, stdout, expected_output, expected_stdout):
    if stdout.strip():
        return False, "Non stampare nulla: restituisci (somma, media)."

    if not isinstance(output, (tuple, list)) or len(output) != 2:
        return False, "Restituisci una tupla (somma, media)."

    try:
        somma, media = output
        attesa_somma, attesa_media = expected_output
        if abs(somma - attesa_somma) > 1e-9:
            return False, "La somma non è corretta: attesa %r, ottenuta %r." % (attesa_somma, somma)
        if abs(media - attesa_media) > 1e-9:
            return False, "La media non è corretta: attesa %r, ottenuta %r." % (attesa_media, media)
    except (TypeError, ValueError):
        return False, "Somma e media devono essere due numeri."

    return True, "Somma e media corrette."
