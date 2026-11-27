---
title: Soluzione con Counter
---

`collections.Counter` è un dizionario specializzato nel conteggio:

```python
from collections import Counter


def conta_vocali(testo):
    vocali = "aeiou"
    conteggi = Counter(testo.lower())
    return {vocale: conteggi[vocale] for vocale in vocali}
```

La comprehension costruisce un dizionario con tutte e cinque le vocali. Se una
vocale non compare, `Counter` restituisce `0`. Poiché il grader ignora gli
zeri, restituire solo le vocali presenti andrebbe ugualmente bene.
