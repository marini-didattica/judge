---
id: d3957b1b-ea58-444a-8a98-1664b283cd88
title: Benzinaio 1
subtitle: Raggiungi la destinazione con il minor numero di soste
difficulty: 3
tags: [greedy, liste, simulazione]
time-limit: 2000
memory-limit: 128
mode: function
entry: soste
---

Un'auto parte dal chilometro 0 e deve arrivare al chilometro `distanza`. Il
serbatoio, quando è pieno, permette di percorrere `autonomia` chilometri. Il
consumo è di 1 litro per chilometro, quindi la capacità del serbatoio è
`autonomia` litri.

Lungo la strada ci sono delle stazioni di rifornimento alle posizioni indicate
da `stazioni`, in ordine crescente. Ogni volta che ti fermi a una stazione
riempi il serbatoio **completamente**. All'inizio il serbatoio è pieno.

Implementa la funzione:

```python
def soste(distanza, autonomia, stazioni):
    ...
```

Deve restituire il **numero minimo di soste** necessarie per arrivare alla
destinazione, oppure `-1` se non è possibile arrivarci.

Le stazioni sono strettamente comprese tra 0 e `distanza`; la destinazione non
è una stazione. Non è detto che tutte le stazioni siano raggiungibili.

## Vincoli

- `1 <= distanza <= 100000`
- `1 <= autonomia <= 100000`
- `0 <= len(stazioni) <= 10000`
- le posizioni sono strettamente crescenti e comprese tra 0 e `distanza`

## Esempi

```python
soste(10, 5, [4, 7]) == 2
soste(10, 5, [6]) == -1
soste(10, 10, []) == 0
soste(10, 4, [4, 8]) == 2
soste(10, 6, [5, 6]) == 1
```

Nel primo esempio si parte con il pieno, si arriva alla stazione 4, si fa il
pieno, si arriva alla stazione 7, si fa il pieno e si raggiunge la
destinazione: 2 soste.

## Avvertenze

- Non fermarti alla prima stazione raggiungibile: tra quelle a portata conviene
  scegliere la più lontana.
- Se non riesci a raggiungere né una stazione né la destinazione, restituisci
  `-1`.
- Le stazioni sono già ordinate; puoi scorrerle con un indice.
- Conta solo le soste alle stazioni: l'arrivo alla destinazione non è una
  sosta.
- La funzione deve restituire un intero; non stampare nulla.
