---
title: Scegliere sempre la stazione più lontana
---

## Idea

Partiamo dal chilometro 0 con il pieno. Con un pieno possiamo raggiungere tutte
le stazioni fino a `posizione + autonomia`.

Tra queste conviene scegliere **la più lontana**: qualunque altra scelta lascia
meno strada davanti e non può portare a un numero minore di soste.

Quindi:

1. se dalla posizione attuale riusciamo già a raggiungere la destinazione,
   abbiamo finito;
2. altrimenti, tra le stazioni a portata, prendiamo la più lontana;
3. se non ce n'è nessuna, la destinazione è irraggiungibile e restituiamo `-1`.

## Perché è ottimo

Supponiamo che una soluzione ottima, da una certa posizione, scelga una stazione
`A` che non è la più lontana raggiungibile. Esiste allora una stazione `B` più
lontana, sempre a portata. Sostituendo `A` con `B` non aumentiamo il numero di
soste e, dopo il rifornimento, partiamo da una posizione più avanzata: tutto
ciò che era raggiungibile da `A` resta raggiungibile (o lo diventa) da `B`.
Ripetendo lo scambio, esiste una soluzione ottima che segue la scelta greedy.

## Codice

```python
def soste(distanza, autonomia, stazioni):
    posizione = 0
    soste_fatte = 0
    i = 0

    while posizione + autonomia < distanza:
        ultima = -1

        # Tutte le stazioni a portata, in ordine: tengo la più lontana.
        while i < len(stazioni) and stazioni[i] <= posizione + autonomia:
            ultima = stazioni[i]
            i += 1

        if ultima == -1:
            return -1

        posizione = ultima
        soste_fatte += 1

    return soste_fatte
```

## Complessità

Ogni stazione viene esaminata al massimo una volta, quindi il tempo è `O(n)` e
la memoria extra è `O(1)`.
