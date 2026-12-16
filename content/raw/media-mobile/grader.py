def grade(input, stdin, output, stdout, expected_output, expected_stdout):
    numeri, k = input
    if not isinstance(output, list) or len(output) != len(numeri) - k + 1:
        return False, "La lunghezza del risultato non è corretta."
    window = 0
    for i in range(k):
        window += numeri[i]
    for i in range(len(output)):
        if not isinstance(output[i], (int, float)):
            return False, "Il risultato deve contenere numeri."
        if abs(output[i] - window / k) > 1e-6:
            return False, f"Valore errato alla posizione {i}."
        if i + k < len(numeri):
            window += numeri[i + k] - numeri[i]
    return True
