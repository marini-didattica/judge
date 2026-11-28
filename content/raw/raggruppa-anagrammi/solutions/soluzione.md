---
title: Liste di gruppi e confronto con il primo elemento
---

Si costruisce una lista di gruppi. Per ogni parola si confronta la sua
frequenza di lettere con quella del primo elemento di ogni gruppo già creato.

```python
def sono_anagrammi(a, b):
    if len(a) != len(b):
        return False
    for i in range(len(a)):
        conta_a = 0
        conta_b = 0
        for j in range(len(a)):
            if a[j] == a[i]:
                conta_a = conta_a + 1
        for j in range(len(b)):
            if b[j] == a[i]:
                conta_b = conta_b + 1
        if conta_a != conta_b:
            return False
    return True


def raggruppa_anagrammi(parole):
    gruppi = []
    for i in range(len(parole)):
        trovato = False
        j = 0
        while j < len(gruppi) and trovato == False:
            if sono_anagrammi(parole[i], gruppi[j][0]):
                gruppi[j].append(parole[i])
                trovato = True
            j = j + 1
        if trovato == False:
            gruppi.append([parole[i]])
    return gruppi
```

- Ogni gruppo è una lista; `gruppi[j][0]` è la parola rappresentante.
- `trovato` evita di creare un gruppo doppio.
- L'ordine dei gruppi è quello della prima parola che li ha creati.
- L'ordine interno è quello dell'input, perché si fa `append` in ordine.
