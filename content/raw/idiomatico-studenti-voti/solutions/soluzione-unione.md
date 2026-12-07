---
title: Unione con cicli annidati
---

Per ogni studente si cercano tutti i voti con lo stesso numero. Le statistiche
si calcolano sui voti trovati. Le righe vengono poi ordinate per numero.

```python
def unisci_studenti_voti(studenti, voti):
    risultato = []

    for numero, nome in studenti:
        voti_studente = []
        for numero_voto, voto in voti:
            if numero_voto == numero:
                voti_studente.append(voto)

        if len(voti_studente) == 0:
            media = None
            minimo = None
            massimo = None
        else:
            somma = 0
            for voto in voti_studente:
                somma += voto
            media = somma / len(voti_studente)

            minimo = voti_studente[0]
            massimo = voti_studente[0]
            for voto in voti_studente[1:]:
                if voto < minimo:
                    minimo = voto
                if voto > massimo:
                    massimo = voto

        risultato.append([numero, nome, voti_studente, media, minimo, massimo])

    risultato.sort()
    return risultato
```

`risultato.sort()` non usa `key`: i numeri sono unici, quindi il confronto tra
due righe si decide sempre sul primo elemento.
