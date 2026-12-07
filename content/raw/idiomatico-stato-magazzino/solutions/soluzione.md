---
title: Applicazione dei movimenti di magazzino
---

Per ogni prodotto si parte dalla giacenza iniziale e si applicano tutti i
movimenti con lo stesso codice. Il valore finale è la giacenza aggiornata
moltiplicata per il prezzo.

```python
def stato_magazzino(prodotti, movimenti):
    risultato = []

    for codice, nome, giacenza, prezzo in prodotti:
        for codice_movimento, tipo, quantita in movimenti:
            if codice_movimento == codice:
                if tipo == "carico":
                    giacenza += quantita
                else:
                    giacenza -= quantita

        risultato.append([codice, nome, giacenza, giacenza * prezzo])

    risultato.sort(key=lambda r: (-r[3], r[0]))
    return risultato
```

La chiave di ordinamento mette per primi i valori più alti e usa il codice per
le parità.
