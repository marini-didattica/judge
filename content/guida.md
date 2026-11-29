# Come usare il sito

Questo sito serve per allenarsi con la programmazione in Python. Non devi
installare niente e non serve un account: scrivi il programma nel browser e il
sito lo esegue sul tuo computer. Nessun codice viene inviato a un server.

Se non hai mai programmato, va bene: parti dal problema più facile e leggi
questa pagina una volta. Ci sono solo due cose da capire bene: **dove sono i
dati** e **cosa deve produrre il tuo programma**.

## 1. Scegliere un problema

Nella pagina iniziale trovi l'elenco dei problemi. Le stelle indicano la
difficoltà: comincia da quelle più basse. Ogni scheda mostra il titolo e
l'argomento; clicca sulla scheda per aprire il problema.

Nella pagina del problema, sotto il titolo, trovi alcune informazioni: il limite
di tempo, la memoria disponibile, quanti test ci sono e in quanti *subtask* sono
raggruppati. Non devi impararle a memoria: servono al sito per correggere.

## 2. Le tre schede

Dentro un problema ci sono tre schede:

- **Testo** — il testo del problema. Leggilo tutto, compresi esempi e note:
  spiega esattamente cosa devono essere l'input e l'output.
- **Sottomissioni** — qui c'è l'editor con il tuo codice e il pulsante
  **Esegui**. È la scheda in cui lavorerai.
- **Soluzioni** — le spiegazioni, quando ci sono. Prova prima da solo: la
  soluzione serve a capire, non a copiare.

Il codice viene salvato automaticamente in questo browser: se chiudi la pagina
e torni sul problema, lo ritrovi. La scritta **Salvato** in basso lo conferma.
Il pulsante **Reimposta** riporta il codice iniziale e cancella le tue
modifiche.

## 3. Cosa deve fare il tuo programma

Il testo del problema dice sempre cosa fare. In pratica ci sono due tipi di
problemi.

### Leggere dei dati e stampare la risposta

Il programma riceve i dati in un file chiamato `input.txt` e deve **stampare**
la risposta con `print`. I dati sono già dentro il file: il programma non deve
chiedere niente all'utente e non deve spiegare cosa sta facendo.

Esempio: leggi due numeri interi e stampa la loro somma.

```python
with open("input.txt") as f:
    a, b = map(int, f.read().split())

print(a + b)
```

`f.read().split()` divide il contenuto del file in parole e `map(int, ...)` le
trasforma in numeri interi. Il testo del problema dice quanti dati aspettarti e
come sono disposti.

Se `input.txt` contiene `3 7`, il programma deve stampare esattamente:

```text
10
```

Anche `input()` funziona (legge gli stessi dati), ma segui sempre quello che
chiede il testo del problema.

### Completare una funzione

Il codice iniziale contiene già una funzione, per esempio:

```python
def somma(a, b):
    # TODO: restituisci la somma
    pass
```

Devi completarla usando `return`, cioè **restituire** il risultato:

```python
def somma(a, b):
    return a + b
```

La correzione guarda solo il valore che restituisci: quello che stampi non
viene considerato. Non cambiare il nome della funzione né i suoi parametri.

## 4. La regola più importante: solo la risposta esatta

Il correttore confronta quello che produci con la risposta attesa. Il confronto
è praticamente **esatto**: devono coincidere tutti i caratteri. Non contare su
tolleranze: scrivi l'output esattamente come richiesto.

- **Niente testo in più.** Non scrivere `La somma è:`, `Risultato:`, `>>>` o
  messaggi di cortesia. Ogni carattere in più fa sbagliare il test.
- **Rispetta maiuscole, minuscole, spazi e punteggiatura.** `Ciao` e `ciao`
  sono risposte diverse. Non aggiungere spazi all'inizio delle righe.
- **Una risposta per riga**, se il problema chiede più valori: usa un `print`
  per ogni valore, oppure stampa i valori separati come indicato nel testo.
- **Togli i `print` di prova.** Nei problemi che leggono e stampano, un
  `print("debug")` produce una riga in più e fa fallire il test.
- **Usa il tipo giusto.** Il numero `5` non è la stringa `"5"`. Se il problema
  chiede un numero, restituisci un numero, non una stringa.
- **Niente domande all'utente.** Non usare `input("Inserisci un numero: ")`: la
  parte tra parentesi verrebbe stampata e finirebbe nell'output.

Confronta questi due programmi per lo stesso problema (somma di due numeri):

```python
# SBAGLIATO: stampa anche un messaggio
print("La somma è:", a + b)

# GIUSTO: stampa solo il risultato
print(a + b)
```

E per un problema a funzione:

```python
# SBAGLIATO: stampa il risultato ma non lo restituisce
# (la funzione restituisce None)
def somma(a, b):
    print(a + b)

# GIUSTO: restituisce il risultato
def somma(a, b):
    return a + b
```

## 5. Eseguire e leggere il risultato

Apri la scheda **Sottomissioni**, scrivi il codice e premi **Esegui** (oppure
`Ctrl`/`Cmd` + `Enter`). La prima esecuzione può richiedere qualche secondo,
perché il sito scarica Python: le successive sono più rapide.

Sotto l'editor compare il pannello **Risultato** con un esito per ogni test.
Clicca su un test per vedere il messaggio, l'input del test, quello che ha
prodotto il tuo programma e il valore atteso.

| Esito | Significato |
| --- | --- |
| Corretto | La risposta è corretta. |
| Risposta errata | La risposta non coincide con quella attesa. |
| Errore di esecuzione | Python si è fermato: leggi l'ultima riga del messaggio. |
| Tempo limite | Il programma è troppo lento o c'è un ciclo infinito. |
| Memoria esaurita | Il programma usa troppa memoria. |
| Output eccessivo | Il programma stampa troppo testo. |

I test sono raggruppati in **subtask**. Un subtask vale un punto solo se
**tutti** i suoi test passano: non basta la media. Il punteggio in alto è
`subtask superati / subtask totali`. Gli input dei test non sono visibili prima
dell'esecuzione: ti serve solo capire se la risposta è corretta.

## 6. Imparare a leggere gli errori

Gli errori non sono un giudizio su di te: dicono dove guardare.

- **Errore di sintassi** (`SyntaxError`): c'è qualcosa di scritto male, per
  esempio una parentesi non chiusa, i due punti mancanti dopo `if`, `for` o
  `def`, o una virgoletta non chiusa. Il messaggio indica la riga.
- **`NameError`**: hai usato un nome che non esiste, spesso per un errore di
  battitura.
- **`IndentationError`**: l'indentazione (gli spazi all'inizio della riga) non è
  corretta. In Python l'indentazione fa parte del codice.
- **`IndexError`**: stai cercando un elemento di una lista che non c'è.
- **Il risultato è `None`**: la funzione non ha restituito niente; manca un
  `return`.
- **Risposta errata ma il risultato sembra giusto**: controlla spazi, righe
  vuote, maiuscole e `print` di troppo.

Quando leggi un errore, parti sempre dall'**ultima riga** del messaggio.

## 7. Consigli per non bloccarsi

- Prima di scrivere codice, risolvi il problema **a mano** con i dati
  dell'esempio: così sai quale risposta aspettarti.
- Parti dal codice iniziale e non cancellare la firma della funzione.
- Cambia una cosa alla volta e premi **Esegui** spesso.
- Se un test fallisce, rileggi il testo: quasi sempre manca un caso previsto
  dal problema.
- Usa `print` per controllare i valori mentre provi, poi toglilo prima di
  considerare il problema risolto.
- Dopo aver provato seriamente, apri **Soluzioni** e confrontala con la tua.
  Poi riscrivi la soluzione senza guardare.
- Se l'esercizio è troppo difficile, passa a uno più semplice e torna dopo.

## 8. Domande frequenti

**Devo installare Python?**
No. Python gira dentro questa pagina, nel browser.

**Il mio codice viene inviato a qualcuno?**
No. Viene eseguito sul tuo computer e non lascia il browser.

**Perché la prima esecuzione è lenta?**
La prima volta il browser scarica Python (circa 10 MB); poi lo tiene in cache.

**Ho chiuso la pagina. Ho perso il codice?**
No, il codice di ogni problema viene salvato in questo browser. Se cancelli i
dati del sito, però, viene eliminato anche quello.

**Posso usare le librerie di Python?**
Puoi usare la libreria standard. I pacchetti esterni non sono installati.

**Posso usare questo sito durante una verifica?**
No. È uno strumento di allenamento: chiunque può modificare la pagina o il
risultato. Le verifiche si fanno in altro modo.
