---
title: Confronto a coppie
---

Ogni elemento viene confrontato con tutti quelli che lo seguono. Se due
posizioni contengono lo stesso valore, la lista ha un duplicato.

```python
def ha_duplicati(numeri):
    for i in range(len(numeri)):
        for j in range(i + 1, len(numeri)):
            if numeri[i] == numeri[j]:
                return True
    return False
```

Il ciclo esterno fissa la prima posizione della coppia, quello interno prova
tutte le posizioni successive. Appena si trova una coppia uguale la funzione
restituisce `True`; se i cicli terminano senza trovarne, restituisce `False`.
