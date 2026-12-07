---
title: Raggruppamento dei ritardi per libro
---

Per ogni libro si raccolgono solo i prestiti con ritardo positivo. Se la lista
non è vuota, si calcolano numero, somma e massimo dei ritardi e si costruisce la
stringa richiesta. L'ordinamento usa il ritardo totale e, a parità, il codice.

```python
def ritardi_biblioteca(libri, prestiti):
    risultati = []

    for codice, titolo in libri:
        ritardi = []
        for codice_prestito, giorni in prestiti:
            if codice_prestito == codice and giorni > 0:
                ritardi.append(giorni)

        if len(ritardi) > 0:
            risultati.append([
                codice,
                titolo,
                len(ritardi),
                sum(ritardi),
                max(ritardi),
            ])

    risultati.sort(key=lambda r: (-r[3], r[0]))

    return [
        f"{titolo} ({codice}): prestiti in ritardo={n}, "
        f"ritardo totale={tot}, ritardo massimo={massimo}"
        for codice, titolo, n, tot, massimo in risultati
    ]
```

`sum`, `max` e `len` riassumono la lista dei ritardi; la f-string costruisce
direttamente il formato richiesto.
