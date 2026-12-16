---
title: Somme per riga e per colonna in un passaggio
---

Per ogni riga si calcola la somma e si aggiorna contemporaneamente il contatore della colonna corrispondente, così non serve costruire la trasposta.

```python
def somme_matrice(matrice):
    righe = []
    colonne = [0] * len(matrice[0])

    for riga in matrice:
        somma_riga = 0
        for j, valore in enumerate(riga):
            somma_riga += valore
            colonne[j] += valore
        righe.append(somma_riga)

    return (righe, colonne)
```
