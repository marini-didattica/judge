# Accetta sia il risultato restituito sia la lista ordinata sul posto.
def grade(input, stdin, output, stdout, expected_output, expected_stdout):
    if stdout.strip():
        return False, "Non stampare nulla: ordina la lista."

    if output == expected_output:
        return True, "Lista ordinata correttamente."

    if input is not None and len(input) >= 1:
        originale = input[0]
        if originale == expected_output:
            return True, "Lista ordinata correttamente sul posto."

    return False, "La lista non è ordinata in modo crescente."
