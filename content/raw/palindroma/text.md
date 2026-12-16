---
id: eda9a4c5-1839-4d2c-901f-3061de1fc6c1
title: Una stringa è palindroma?
subtitle: Stabilisci se una parola si legge uguale nei due versi
difficulty: 2
tags: [stringhe, funzioni]
time-limit: 3000
memory-limit: 16
mode: function
entry: e_palindroma
---

Implementa la funzione:

```python
def e_palindroma(testo):
    ...
```

La funzione riceve una stringa composta solo da lettere minuscole e deve
restituire `True` se è palindroma, `False` altrimenti. Una stringa è palindroma
quando si legge uguale da sinistra a destra e da destra a sinistra.

La stringa può essere vuota: in quel caso è palindroma.

## Esempi

```python
e_palindroma("radar") == True
e_palindroma("hello") == False
e_palindroma("anna") == True
```

Altri casi limite:

```python
e_palindroma("") == True
e_palindroma("a") == True
e_palindroma("abca") == False
```

## Avvertenze

- Restituisci un booleano; non stampare nulla.
- Non usare `testo[::-1]`, `reversed()` o `testo == testo[::-1]`: confronta i
  caratteri simmetrici con due indici, come nella lezione.
- Appena trovi due caratteri diversi puoi fermarti e restituire `False`.
- Attenzione alla condizione del ciclo: per una stringa di lunghezza pari i due
  indici si incontrano; per una dispari il carattere centrale non va confrontato
  con nulla.

## Complessità

La soluzione deve essere **O(n)** nel tempo e usare **O(1)** memoria
aggiuntiva, confrontando i caratteri simmetrici con due indici. Il test grande
usa una stringa palindroma di 12.000.000 di caratteri: creare una copia della
stringa (ad esempio con `testo[::-1]`) fa fallire il test per memoria.
