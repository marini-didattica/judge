---
title: Conteggio delle presenze e filtro per soglia
---

Per ogni studente si contano le registrazioni totali e quelle con stato `"P"`.
Si calcola la percentuale, si tengono solo gli studenti sotto soglia e si
costruisce la stringa richiesta con una cifra decimale.

```python
def registro_presenze(studenti, presenze, soglia):
    risultati = []

    for matricola, nome in studenti:
        presenti = 0
        totali = 0

        for matricola_presenza, stato in presenze:
            if matricola_presenza == matricola:
                totali += 1
                if stato == "P":
                    presenti += 1

        percentuale = presenti / totali * 100
        if percentuale < soglia:
            risultati.append([
                percentuale,
                nome,
                matricola,
                presenti,
                totali,
            ])

    risultati.sort(key=lambda r: (r[0], r[1], r[2]))

    return [
        f"{nome} ({matricola}): {presenti}/{totali} = {percentuale:.1f}%"
        for percentuale, nome, matricola, presenti, totali in risultati
    ]
```

L'ordinamento usa percentuale, nome e matricola, così il risultato è
deterministico anche in caso di parità.
