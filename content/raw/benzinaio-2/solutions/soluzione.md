---
title: Comprare solo quando serve
---

## Idea

Alla stazione `i` con prezzo `p`:

- se entro `autonomia` km c'è una stazione `j` con prezzo **minore** di `p`,
  conviene comprare solo il carburante necessario per arrivare a `j`. Il resto
  lo compreremo là, a un prezzo più basso.
- se invece tutte le stazioni a portata costano almeno quanto `p`, conviene
  fare il pieno qui: questo è il posto più economico che abbiamo fino a quel
  punto.

La destinazione si può trattare come una stazione speciale a prezzo `0`: se è a
portata, non serve comprare altro.

## Perché è ottimo

Se una stazione più economica è a portata, comprare più del necessario al prezzo
attuale significa pagare di più un carburante che potremmo comprare dopo. Se
invece nessuna stazione a portata è più economica, tutto il carburante che ci
servirà prima di uscire dal raggio d'azione costa almeno `p` qui; comprarlo qui
non può essere peggio che comprarlo altrove.

Tra le stazioni più economiche a portata si sceglie la **prima** (la più vicina):
è il prima possibile che possiamo approfittare di un prezzo più basso, quindi
minimizziamo la quantità comprata al prezzo attuale.

## Codice

```python
def costo_minimo(distanza, autonomia, stazioni):
    stazioni = sorted(stazioni)
    stazioni.append((distanza, 0.0))  # la destinazione costa 0

    if distanza <= autonomia:
        return 0.0
    if stazioni[0][0] > autonomia:
        return -1

    posizione = 0
    carburante = float(autonomia)
    costo = 0.0

    # Arrivo alla prima stazione con il pieno iniziale.
    carburante -= stazioni[0][0]
    i = 0

    while True:
        pos, prezzo = stazioni[i]

        # Con questo carburante arrivo direttamente alla destinazione.
        if distanza - pos <= carburante:
            return costo

        # Cerco la prima stazione più economica a portata.
        j = i + 1
        while j < len(stazioni) and stazioni[j][0] - pos <= autonomia:
            if stazioni[j][1] < prezzo:
                break
            j += 1

        if j < len(stazioni) and stazioni[j][0] - pos <= autonomia:
            # Compro solo il necessario per raggiungere j.
            bisogno = stazioni[j][0] - pos
            if carburante < bisogno:
                costo += (bisogno - carburante) * prezzo
                carburante = bisogno
            carburante -= bisogno
            i = j
        else:
            # Nessuna stazione più economica a portata: faccio il pieno.
            costo += (autonomia - carburante) * prezzo
            carburante = float(autonomia)

            if i + 1 >= len(stazioni):
                return -1

            prossima = stazioni[i + 1]
            tratta = prossima[0] - pos
            if tratta > carburante:
                return -1
            carburante -= tratta
            i += 1
```

## Complessità

Nel caso peggiore, per ogni stazione si cercano le stazioni successive: il
tempo è `O(n^2)`. Con al massimo 2000 stazioni è più che sufficiente. La memoria
extra è `O(n)` per la lista ordinata.

## Attenzione

- Il pieno iniziale è gratis: si paga solo il carburante comprato alle stazioni.
- Se una stazione è irraggiungibile, non basta restituire un costo parziale:
  bisogna restituire `-1`.
- Il prezzo è per litro; comprare `x` litri costa `x * prezzo`.
