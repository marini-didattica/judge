---
title: Somma dei passaggi e distacco
---

Per ogni atleta si sommano i secondi di tutti i passaggi. Dopo l'ordinamento per
tempo, il primo tempo è quello del vincitore e permette di calcolare il distacco
di tutti gli altri.

```python
def classifica_gara(atleti, passaggi):
    risultati = []

    for pettorale, nome in atleti:
        tempo = 0
        for pettorale_passaggio, secondi in passaggi:
            if pettorale_passaggio == pettorale:
                tempo += secondi
        risultati.append([nome, pettorale, tempo, 0])

    risultati.sort(key=lambda r: (r[2], r[1]))

    if len(risultati) > 0:
        miglior_tempo = risultati[0][2]
        for riga in risultati:
            riga[3] = riga[2] - miglior_tempo

    return risultati
```

L'ordinamento per `(tempo, pettorale)` risolve anche le parità.
