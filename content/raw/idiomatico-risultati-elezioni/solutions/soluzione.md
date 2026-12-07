---
title: Totali e percentuali
---

Si sommano i voti di ogni candidato, si calcola il totale generale e poi la
percentuale di ciascuno. La percentuale viene formattata direttamente con due
decimali.

```python
def risultati_elezioni(candidati, voti):
    risultati = []

    for nome, partito in candidati:
        totale = 0
        for nome_voto, numero in voti:
            if nome_voto == nome:
                totale += numero
        risultati.append([nome, partito, totale])

    totale_voti = 0
    for riga in risultati:
        totale_voti += riga[2]

    for riga in risultati:
        if totale_voti == 0:
            riga.append("0.00%")
        else:
            riga.append(f"{riga[2] / totale_voti * 100:.2f}%")

    risultati.sort(key=lambda r: (-r[2], r[0]))
    return risultati
```

Il caso con totale zero viene gestito separatamente per evitare una divisione
per zero.
