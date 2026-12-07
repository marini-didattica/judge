def grade(input, stdin, output, stdout, expected_output, expected_stdout):
    if input[0] != expected_output:
        return False, "la lista ricevuta non è stata modificata sul posto"
    if output != expected_output:
        return False, "la lista restituita non è corretta"
    return True
