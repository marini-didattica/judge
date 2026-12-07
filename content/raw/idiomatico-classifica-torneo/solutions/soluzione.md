---
title: Aggiornamento della classifica partita per partita
---

La classifica parte con una riga per ogni squadra, tutte a zero. Ogni partita
aggiorna le due squadre coinvolte: gol fatti, gol subiti e punti. Alla fine si
calcola la differenza reti e si ordina con tutti i criteri richiesti.

```python
def classifica_torneo(squadre, partite):
    classifica = []
    for nome in squadre:
        classifica.append([nome, 0, 0, 0, 0])

    for prima, gol_prima, seconda, gol_seconda in partite:
        for riga in classifica:
            if riga[0] == prima:
                riga[2] += gol_prima
                riga[3] += gol_seconda
                if gol_prima > gol_seconda:
                    riga[1] += 3
                elif gol_prima == gol_seconda:
                    riga[1] += 1

            if riga[0] == seconda:
                riga[2] += gol_seconda
                riga[3] += gol_prima
                if gol_seconda > gol_prima:
                    riga[1] += 3
                elif gol_seconda == gol_prima:
                    riga[1] += 1

    for riga in classifica:
        riga[4] = riga[2] - riga[3]

    classifica.sort(key=lambda r: (-r[1], -r[4], -r[2], r[0]))
    return classifica
```

La chiave di ordinamento segue esattamente i quattro criteri: punti, differenza
reti, gol fatti e nome.
