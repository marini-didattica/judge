---
title: Unione delle vendite e calcolo degli incassi
---

Per ogni prodotto si cercano tutte le vendite con lo stesso codice e si somma
la quantità. L'incasso si ottiene moltiplicando la quantità totale per il
prezzo. Solo le righe che raggiungono la soglia entrano nel risultato.

```python
def vendite_per_prodotto(prodotti, vendite, soglia):
    risultato = []

    for codice, nome, prezzo in prodotti:
        quantita = 0
        for codice_vendita, q in vendite:
            if codice_vendita == codice:
                quantita += q

        incasso = quantita * prezzo
        if incasso >= soglia:
            risultato.append([codice, nome, quantita, incasso])

    risultato.sort(key=lambda riga: (-riga[3], riga[0]))
    return risultato
```

La chiave di ordinamento `(-incasso, codice)` mette gli incassi più alti per
primi e usa il codice per risolvere le parità.
