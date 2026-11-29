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

Tra le stazioni con prezzo **strettamente minore** di quello attuale e a
portata, si sceglie la **prima** (la più vicina), non quella con il prezzo
minimo in assoluto. Fermarsi alla prima stazione più economica è il prima
possibile che possiamo approfittare di un prezzo più basso; comprare più del
necessario al prezzo attuale per raggiungere una stazione ancora più economica
sarebbe uno spreco.

### Attenzione: non scegliere la stazione di prezzo minimo a portata

Un errore comune è questo: “guardo tutte le stazioni raggiungibili e vado
direttamente a quella che costa meno”. Non è ottimo, perché si salta una
stazione che costa già meno di quella attuale.

Esempio: alla stazione `A` il prezzo è `6`, hai `2` litri e l'autonomia è `3`.
A distanza `2` c'è `B` con prezzo `2`, a distanza `3` c'è `C` con prezzo `1`.
La stazione più economica a portata è `C`, ma conviene fermarsi a `B`: il
carburante per arrivare a `C` si compra a `2` invece che a `6`. Andando
direttamente a `C` si paga di più.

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

Si può anche ottenere `O(n)`: basta precalcolare con uno **stack monotono** la
prima stazione a destra con prezzo strettamente minore (il classico *next
smaller element*). Se quella stazione è entro l'autonomia, allora è il primo
rifornimento più economico raggiungibile; se è più lontana, non ce ne sono altri
più economici a portata. Qui non serve, ma è un buon esercizio.

## Attenzione

- Il pieno iniziale è gratis: si paga solo il carburante comprato alle stazioni.
- Se una stazione è irraggiungibile, non basta restituire un costo parziale:
  bisogna restituire `-1`.
- Il prezzo è per litro; comprare `x` litri costa `x * prezzo`.
