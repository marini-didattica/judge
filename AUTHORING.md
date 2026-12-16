# Come scrivere un problema

> Documentazione per chi scrive i problemi (e per gli agenti). Non è pubblicata
> sul sito: la guida per chi usa il sito è in `content/guida.md`.

Ogni problema è una cartella dentro `content/raw/`. Il nome della cartella è
anche lo slug dell'URL (`/problems/nome-cartella`), a meno che tu non imposti
`slug` nel frontmatter.

```text
content/raw/factorial/
├── text.md                 # obbligatorio: testo del problema (Markdown)
├── stub.py                 # obbligatorio: codice iniziale mostrato allo studente
├── grader.py               # opzionale: correttore personalizzato
├── assets/
│   └── schema.png          # immagini usate da text.md
├── solutions/
│   ├── soluzione-1.md      # opzionale: spiegazioni
│   └── soluzione-2.md
└── testcases/
    ├── 1.py                # test singolo
    ├── 2.py
    └── subtask-grande/
        ├── 1.py            # tutti i test della cartella formano un subtask
        └── 2.py
```

## `text.md`

Il file è Markdown con un frontmatter YAML. Il corpo viene mostrato nella
colonna sinistra; i blocchi di codice sono evidenziati con Shiki.

````markdown
---
title: Fattoriale
subtitle: Calcola il fattoriale di un numero
difficulty: 2
tags: [matematica, cicli]
time-limit: 2000
memory-limit: 128
mode: function
entry: fattoriale
---

Dato un intero `n`, restituisci `n!`.

## Esempio

```python
fattoriale(5) == 120
```
````

Campi del frontmatter:

| Campo | Obbligatorio | Significato |
| --- | --- | --- |
| `title` | consigliato | Titolo mostrato nella lista e nella pagina. Se manca si usa il nome della cartella. |
| `subtitle` | no | Sottotitolo e meta description. |
| `difficulty` | no | Da 0 a 5, mostrato come stelle (default `1`). |
| `tags` | no | Lista di etichette. |
| `time-limit` | no | Limite in millisecondi per ogni test (default `2000`). |
| `memory-limit` | no | Limite di crescita della memoria in MiB (default `128`). |
| `mode` | no | `stdin` oppure `function`. Se manca viene dedotto dai testcase. |
| `entry` | no | Nome della funzione da chiamare nei problemi `function`. Se manca si usa la prima `def` di `stub.py`. |
| `slug` | no | URL alternativo. Deve essere unico. |

## `stub.py`

Contiene il codice iniziale che compare nell'editor. È obbligatorio e non può
essere vuoto: è il punto di partenza dello studente. Per i problemi a funzione
deve contenere la firma richiesta:

```python
def fattoriale(n):
    # TODO: restituisci il fattoriale di n
    pass
```

Il nome della funzione viene letto da `stub.py` (la prima `def`) oppure da
`entry` nel frontmatter. Lo studente può modificare tutto: il giudice cerca la
funzione nel namespace del suo codice dopo l'esecuzione.

## Modalità 1: stdin / stdout

Lo studente legge l'input da `input.txt` e stampa la risposta su stdout.

Ogni testcase è un file `.py` che definisce **due variabili globali**:

```python
# testcases/1.py
stdin = "3 7\n"
stdout = "10\n"
```

- `stdin` è una stringa, scritta sia nel file `input.txt` sia in `sys.stdin`
  (`input()` funziona, ma il testo del problema dovrebbe chiedere
  `open("input.txt")`).
- `stdout` è l'output atteso come stringa.

Il correttore predefinito confronta lo stdout prodotto con `stdout`. Il
confronto ignora gli spazi finali di ogni riga e le righe vuote finali, come la
maggior parte dei giudici.

Esempio di soluzione:

```python
with open("input.txt") as f:
    a, b = map(int, f.read().split())

print(a + b)
```

## Modalità 2: implementa una funzione

Ogni testcase definisce **`input` e `output`**:

```python
# testcases/1.py
input = (5,)
output = 120
```

- `input` è una tupla: viene esplosa negli argomenti della funzione
  (`funzione(*input)`). Per una funzione senza argomenti usa `input = ()`.
- `output` è il valore di ritorno atteso, con il tipo Python esatto. Il
  confronto è `output == expected_output`.
- `stdout` può essere aggiunto se vuoi fornirlo al grader personalizzato; il
  correttore predefinito lo ignora e confronta solo il valore restituito.

```python
# testcases/grandi/1.py
input = ([1, 2, 3], 2)
output = 9
```

Lo studente implementa la funzione richiesta nello stub:

```python
def somma_al_quadrato(numeri, k):
    return sum(x * k for x in numeri)
```

## Testcase e subtask

Tutti i file `.py` sotto `testcases/` vengono eseguiti. I file direttamente in
`testcases/` sono subtask singoli; i file dentro una sottocartella formano un
unico subtask con il nome della cartella.

Il punteggio è **tutto-o-niente per subtask**: un subtask vale 1 punto solo se
tutti i suoi test passano. Il punteggio finale è `subtask superati / subtask
totali`. Per esempio:

```text
testcases/1.py                 -> 1 punto
testcases/2.py                 -> 1 punto
testcases/grandi/1.py          -> 1 punto (insieme a grandi/2.py)
testcases/grandi/2.py
```

Un test può fallire per: risposta errata, errore di esecuzione, tempo limite,
memoria esaurita, output eccessivo.

## Correggere l'output

Se non c'è `grader.py`, viene usato il correttore predefinito:

- modalità `stdin`: confronta lo stdout (normalizzando spazi finali e righe
  vuote finali);
- modalità `function`: confronta il valore restituito con `output`; lo stdout
  non viene considerato.

### Grader personalizzato

`grader.py` è opzionale e deve definire:

```python
def grade(input, stdin, output, stdout, expected_output, expected_stdout):
    ...
    return True  # oppure False
```

I parametri sono sempre gli stessi, indipendentemente dalla modalità:

| Parametro | Modalità `stdin` | Modalità `function` |
| --- | --- | --- |
| `input` | `None` | la tupla `input` del testcase |
| `stdin` | la stringa `stdin` | `None` |
| `output` | `None` | il valore restituito dalla funzione |
| `stdout` | ciò che il programma ha stampato (sempre una stringa, anche vuota) | idem |
| `expected_output` | `None` | il valore `output` del testcase |
| `expected_stdout` | la stringa `stdout` del testcase | `stdout` del testcase, se presente (ignorato dal correttore predefinito) |

Puoi restituire un booleano oppure una tupla `(bool, messaggio)`. Se sollevi
`AssertionError`, il test fallisce e il messaggio viene mostrato. Un altro
errore nel grader viene segnalato come errore del grader.

Un grader personalizzato ha accesso anche al correttore predefinito, al
sorgente inviato dallo studente e a un piccolo controllo statico delle chiamate
vietate:

```python
from judge_grader import default_grade, forbidden_call, source


def grade(input, stdin, output, stdout, expected_output, expected_stdout):
    # `source` è il codice Python dello studente; `forbidden_call` cerca chiamate
    # a funzioni/metodi come sorted(), .sort(), min(), max()...
    vietata = forbidden_call(source, {"sorted", "sort"})
    if vietata:
        return False, f"Non usare {vietata}()"
    # Accetta i float con una piccola tolleranza, poi usa il confronto normale.
    if isinstance(output, float) and isinstance(expected_output, float):
        return abs(output - expected_output) <= 1e-6, "valore troppo diverso"
    return default_grade(input, stdin, output, stdout, expected_output, expected_stdout)
```

## Soluzioni e immagini

- Ogni file `.md` in `solutions/` diventa una sezione nella scheda
  «Soluzioni». Il titolo si legge dal frontmatter `title` oppure dal nome del
  file.
- Le immagini vanno in `assets/` e si referenziano dal Markdown con un percorso
  relativo alla cartella del problema: `![](assets/schema.png)`. Vite le copia
  nel build con un hash.

## Limiti e sicurezza

Il codice gira in un Web Worker con Pyodide (CPython compilato in WebAssembly).
Non viene inviato a nessun server.

- Ogni test ha un limite di tempo; se lo supera il worker viene terminato e
  ricreato alla prossima esecuzione. Non è possibile interrompere un ciclo
  stretto in Python senza `SharedArrayBuffer`, quindi il limite è applicato
  dall'esterno.
- La crescita della memoria WebAssembly è limitata: un'allocazione eccessiva
  diventa un errore invece di mettere sotto pressione il tab.
- Lo stdout è limitato a 1.000.000 di caratteri per test.
- Il worker viene terminato anche in caso di crash o errore fatale: la pagina
  resta reattiva.
- Il modello di sicurezza è quello di un sito di allenamento: il codice è
  dell'utente e gira nella sua macchina. Non usare questo giudice per esami
  con voto, perché un utente può modificare la pagina o il risultato.

## Comandi

```bash
npm install        # installa le dipendenze e copia Pyodide in public/pyodide
npm run dev        # server di sviluppo
npm run build      # build statica in dist/
npm run preview    # anteprima della build
npm test           # test del motore di correzione
```

Pyodide è servito da `public/pyodide/`, generato da
`scripts/setup-pyodide.mjs`. La cartella è ignorata da Git e viene ricreata da
`npm install` / `npm run build`.
