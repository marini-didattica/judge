---
title: Media con somma scorrevole
---

La prima finestra si somma con un ciclo, poi la somma viene aggiornata togliendo il primo elemento e aggiungendo il successivo. La divisione avviene solo per calcolare la media.

```python
def media_mobile(numeri, k):
    somma = 0
    for i in range(k):
        somma += numeri[i]

    medie = [somma / k]
    for i in range(k, len(numeri)):
        somma += numeri[i] - numeri[i - k]
        medie.append(somma / k)

    return medie
```
