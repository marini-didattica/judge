def grade(input, stdin, output, stdout, expected_output, expected_stdout):
    lista = input[0]
    if output is not None:
        return False, "La funzione deve modificare la lista e restituire None."
    if expected_output is None:
        n = len(lista)
        for i in range(n):
            if lista[i] != (n - 1 - i) % 100:
                return False, "La lista non è stata invertita in place."
        return True
    return lista == expected_output, "La lista non è stata invertita in place."
