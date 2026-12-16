import ast

from judge_grader import forbidden_call, source


def grade(input, stdin, output, stdout, expected_output, expected_stdout):
    if stdout.strip():
        return False, "Non stampare nulla: ordina la lista."

    bad = forbidden_call(source, {"sorted", "sort", "min", "max", "list", "copy"})
    if bad:
        return False, "Non usare %s(): scrivi il selection sort in place." % bad
    try:
        tree = ast.parse(source or "")
    except BaseException:
        tree = None
    if tree is not None:
        for node in ast.walk(tree):
            if isinstance(node, ast.Slice):
                return False, "Non usare lo slicing: crea una copia della lista."
            if isinstance(node, ast.ListComp):
                return False, "Non creare nuove liste: ordina la lista ricevuta in place."

    lista = input[0]
    if output is not None and output is not lista:
        return False, "Ordina la lista sul posto e restituisci None."
    if lista != expected_output:
        return False, "La lista non è ordinata in modo crescente."
    return True, "Lista ordinata correttamente sul posto."
