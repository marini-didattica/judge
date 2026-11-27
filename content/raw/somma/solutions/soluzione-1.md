---
title: Leggere il file e separare i numeri
---

La soluzione più semplice è leggere tutto il file e usare `split()`: senza
argomenti divide la stringa su qualsiasi sequenza di spazi e newline.

```python
with open("input.txt") as f:
    parti = f.read().split()

a = int(parti[0])
b = int(parti[1])
print(a + b)
```

`int()` converte la stringa in un intero. In Python non serve dichiarare il
tipo: `a` e `b` diventano interi automaticamente.

### Perché funziona anche con i numeri grandi?

Gli interi di Python hanno precisione arbitraria. Non c'è un limite a 32 o 64
bit, quindi `1000000000000 + 1` funziona senza problemi.
