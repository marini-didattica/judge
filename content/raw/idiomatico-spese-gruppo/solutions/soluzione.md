---
title: Saldo tramite quote
---

Ogni partecipante parte con saldo zero. Per ogni spesa il pagante riceve
l'intero importo, mentre ogni persona coinvolta paga la propria quota. Alla fine
le righe vengono ordinate per nome.

```python
def spese_di_gruppo(partecipanti, spese):
    saldi = [[nome, 0] for nome in partecipanti]

    for pagante, importo, coinvolti in spese:
        quota = importo // len(coinvolti)

        for riga in saldi:
            if riga[0] == pagante:
                riga[1] += importo
            if riga[0] in coinvolti:
                riga[1] -= quota

    saldi.sort(key=lambda riga: riga[0])
    return saldi
```

La stessa persona può essere sia pagante sia coinvolta: in quel caso riceve
l'importo e paga anche la propria quota.
