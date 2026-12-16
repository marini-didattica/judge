---
title: Solo gli elementi della diagonale
---

Si accede direttamente a `matrice[i][i]` per ogni riga, senza scandire il resto della matrice.

```python
def somma_diagonale(matrice):
    somma = 0
    for i in range(len(matrice)):
        somma += matrice[i][i]
    return somma
```
