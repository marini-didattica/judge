# Correggiamo in modo tollerante: accettiamo sia il dizionario con tutte e
# cinque le vocali sia quello con le sole vocali presenti.
def grade(input, stdin, output, stdout, expected_output, expected_stdout):
    if stdout.strip():
        return False, "Non stampare nulla: restituisci il dizionario con return."

    if not isinstance(output, dict):
        return False, "La funzione deve restituire un dizionario."

    atteso = {chiave: valore for chiave, valore in expected_output.items() if valore}
    ottenuto = {chiave: valore for chiave, valore in output.items() if valore}

    if ottenuto != atteso:
        return False, "Conteggio errato: atteso %r, ottenuto %r." % (atteso, ottenuto)

    return True, "Conteggio corretto."
