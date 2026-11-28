---
title: Ricerca nella lista risultato
---

Si costruisce una lista vuota e, per ogni elemento, si cerca se è già presente.
Si aggiunge solo se non è stato trovato.

```python
def senza_duplicati(numeri):
    risultato = []
    for i in range(len(numeri)):
        trovato = False
        for j in range(len(risultato)):
            if risultato[j] == numeri[i]:
                trovato = True
        if trovato == False:
            risultato.append(numeri[i])
    return risultato
```

- Il ciclo interno cerca `numeri[i]` nella lista che stiamo costruendo.
- `trovato` deve essere reimpostato a `False` per ogni nuovo elemento.
- Se `trovato` resta `False`, l'elemento non c'era e si aggiunge in fondo.
- L'ordine di prima comparsa è automatico, perché si aggiunge solo la prima
  volta.
