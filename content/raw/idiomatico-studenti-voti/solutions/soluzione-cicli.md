---
title: Unione e ordinamento con soli cicli
---

La stessa unione si può fare senza usare `sorted`, con un selection sort sulle
righe.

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

    for i in range(len(risultato)):
        indice_minimo = i
        for j in range(i + 1, len(risultato)):
            if risultato[j][0] < risultato[indice_minimo][0]:
                indice_minimo = j
        risultato[i], risultato[indice_minimo] = (
            risultato[indice_minimo],
            risultato[i],
        )

    return risultato
```
