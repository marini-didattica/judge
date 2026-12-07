---
title: Esami superati e media pesata
---

Si considerano solo gli esami con voto almeno `18`. Per ognuno si calcola il
contributo `voto * crediti`. Le righe vengono ordinate per nome del corso e
codice; poi si sommano contributi e crediti per ottenere la media pesata.

```python
def riepilogo_esami(corsi, esami):
    righe = []

    for codice, nome, crediti in corsi:
        for codice_esame, voto in esami:
            if codice_esame == codice and voto >= 18:
                righe.append([
                    codice,
                    nome,
                    voto,
                    crediti,
                    voto * crediti,
                ])

    righe.sort(key=lambda r: (r[1], r[0]))

    if len(righe) == 0:
        return ([], None, 0)

    somma_contributi = 0
    crediti_totali = 0
    for riga in righe:
        somma_contributi += riga[4]
        crediti_totali += riga[3]

    return (righe, somma_contributi / crediti_totali, crediti_totali)
```

Se non ci sono esami superati, la media è `None` e i crediti sono `0`.
