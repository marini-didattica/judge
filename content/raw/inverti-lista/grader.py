import ast

from judge_grader import forbidden_call, source


def grade(input, stdin, output, stdout, expected_output, expected_stdout):
    bad = forbidden_call(source, {"reverse", "sorted", "sort", "copy"})
    if bad:
        return False, "Non puoi usare %s() per questo problema." % bad
    try:
        tree = ast.parse(source or "")
    except BaseException:
        tree = None
    if tree is not None:
        for node in ast.walk(tree):
            if isinstance(node, ast.Slice):
                return False, "Non puoi usare lo slicing: crea una copia della lista."
            if isinstance(node, ast.Call):
                target = node.func
                if isinstance(target, ast.Name) and target.id in {"list", "sorted"}:
                    return False, "Non puoi usare %s(): crea una copia della lista." % target.id
                if isinstance(target, ast.Attribute) and target.attr == "copy":
                    return False, "Non puoi copiare la lista."

    lista = input[0]
    if output is not None:
        return False, "La funzione deve modificare la lista e restituire None."
    if expected_output is None:
        n = len(lista)
        for i in range(n):
            if lista[i] != n - 1 - i:
                return False, "La lista non è stata invertita in place."
        return True
    return lista == expected_output, "La lista non è stata invertita in place."
