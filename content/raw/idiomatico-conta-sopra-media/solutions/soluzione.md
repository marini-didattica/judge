---
title: Media e conteggio
---

La media si ottiene dalla somma degli elementi divisa per il loro numero. Una
volta calcolata, si scorre di nuovo la lista e si contano solo i valori
strettamente maggiori della media.

```python
def conta_sopra_media(numeri):
    media = sum(numeri) / len(numeri)

    conteggio = 0
    for valore in numeri:
        if valore > media:
            conteggio += 1

    return conteggio
```

Il confronto usa `>` e non `>=`: un valore uguale alla media non deve essere
contato.
