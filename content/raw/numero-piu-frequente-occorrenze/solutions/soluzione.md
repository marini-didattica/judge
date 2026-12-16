---
title: Lista di conteggio con occorrenze
---

Si contano le frequenze in una lista di `n + 1` posizioni e si cerca il primo valore con il conteggio massimo. In caso di parità vince il valore più piccolo perché i conteggi vengono scanditi in ordine crescente.

```python
def numero_piu_frequente(numeri):
    conteggi = [0] * (len(numeri) + 1)
    for numero in numeri:
        conteggi[numero] += 1

    valore = 1
    massimo = 0
    for v in range(1, len(conteggi)):
        if conteggi[v] > massimo:
            massimo = conteggi[v]
            valore = v

    return (valore, massimo)
```
