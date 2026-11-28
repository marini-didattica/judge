---
title: Due indici e un ciclo di fusione
---

Si confrontano gli elementi correnti delle due liste e si copia il minore,
avanzando solo l'indice corrispondente. Alla fine si copiano i resti.

```python
def unisci_ordinate(a, b):
    risultato = []
    i = 0
    j = 0

    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            risultato.append(a[i])
            i = i + 1
        else:
            risultato.append(b[j])
            j = j + 1

    while i < len(a):
        risultato.append(a[i])
        i = i + 1

    while j < len(b):
        risultato.append(b[j])
        j = j + 1

    return risultato
```

- `a[i] <= b[j]` usa `<=` per mantenere l'ordine dei duplicati.
- I due `while` finali copiano ciò che resta quando una lista è finita.
- Ogni elemento viene letto e copiato una sola volta.
