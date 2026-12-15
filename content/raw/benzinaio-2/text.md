---
id: 65b36712-c437-4ef0-a51f-edb33887bd81
title: Benzinaio 2
subtitle: Minimizza il costo del carburante per raggiungere la destinazione
difficulty: 4
tags: [greedy, liste, prezzi]
time-limit: 3000
memory-limit: 128
mode: function
entry: costo_minimo
---

Un'auto parte dal chilometro 0 e deve arrivare al chilometro `distanza`. Il
serbatoio, quando è pieno, permette di percorrere `autonomia` chilometri. Il
consumo è di 1 litro per chilometro, quindi la capacità del serbatoio è
`autonomia` litri. All'inizio il serbatoio è pieno e il carburante iniziale non
si paga.

Lungo la strada ci sono delle stazioni di rifornimento, indicate da una lista di
coppie `(posizione, prezzo)`: `prezzo` è il costo in euro di un litro. Le
stazioni sono in ordine crescente di posizione.

A ogni stazione puoi comprare **qualsiasi quantità** di carburante, anche zero,
rispettando la capacità del serbatoio. A differenza di *Benzinaio 1*, non sei
obbligato a fare il pieno.

Implementa la funzione:

```python
def costo_minimo(distanza, autonomia, stazioni):
    ...
```

Deve restituire il **costo minimo** in euro per arrivare alla destinazione,
oppure `-1` se non è possibile arrivarci. Il risultato può essere un numero con
la virgola.

La destinazione non è una stazione. Non è detto che tutte le stazioni siano
raggiungibili.

## Vincoli

- `1 <= distanza <= 100000`
- `1 <= autonomia <= 100000`
- `0 <= len(stazioni) <= 2000`
- le posizioni sono strettamente crescenti e comprese tra 0 e `distanza`
- `prezzo > 0`

## Esempi

```python
costo_minimo(10, 5, [(4, 2.0), (7, 1.0)]) == 7.0
costo_minimo(10, 5, [(2, 5.0), (4, 1.0), (7, 2.0)]) == 6.0
costo_minimo(10, 5, [(6, 1.0)]) == -1
costo_minimo(10, 10, []) == 0.0
costo_minimo(10, 5, [(4, 2.0), (7, 3.0)]) == 11.0
```

Nel primo esempio si parte con 5 litri gratis. Si arriva al km 4 con 1 litro,
si comprano 2 litri a 2 euro (4 euro) per arrivare al km 7, poi si comprano 3
litri a 1 euro (3 euro) per arrivare al km 10. Totale: 7 euro.

## Avvertenze

- Pensa a quando conviene comprare: se poco più avanti c'è una stazione più
  economica, non serve riempire tutto il serbatoio.
- Se ce ne sono più di una, fermati alla **prima** stazione più economica che
  incontri, non a quella con il prezzo minimo in assoluto: comprare più del
  necessario al prezzo attuale è uno spreco.
- Se invece tutte le stazioni raggiungibili costano di più, conviene fare il
  pieno qui.
- La destinazione può essere trattata come una stazione a prezzo 0.
- Puoi comprare anche una quantità frazionaria di litri.
- Il serbatoio non può superare `autonomia` litri.
- Restituisci un numero con la virgola, oppure `-1`; non stampare nulla.
- Il correttore accetta una piccola tolleranza sui numeri con la virgola.
