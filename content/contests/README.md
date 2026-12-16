# Gare (contests)

Ogni gara è un file JSON in questa cartella. Il file è la fonte di verità: al
build viene validato e sincronizzato nel database D1 dal workflow di deploy.

## Campi

- `id`: identificativo immutabile della gara (lettere, numeri, `_`, `-`).
- `slug`: slug URL (lettere minuscole, numeri e `-`). Deve essere unico.
- `title`, `description`: titolo e descrizione mostrati nelle pagine pubbliche.
- `startsAt`, `endsAt`: date ISO 8601 con fuso orario; `endsAt` deve essere
  successivo a `startsAt`.
- `problems`: array non vuoto di `{ "problemId", "label"?, "points"? }`.
  `problemId` è l'`id` immutabile del problema in `content/raw/*/text.md`; le
  etichette mancanti diventano A, B, C…; `points` default 100.
- `teams`: array non vuoto di `{ "id", "name", "code", "members"? }`. Il codice
  squadra ha 6–12 caratteri `A-Z`/`0-9` ed è il codice con cui la squadra
  accede alla gara. `members` è una lista opzionale di nomi (default `[]`).

## Esempio

```json
{
  "id": "gara-1c-dicembre",
  "slug": "gara-1c-dicembre",
  "title": "Gara di dicembre 1C",
  "description": "Gara a squadre di programmazione",
  "startsAt": "2026-12-18T09:00:00+01:00",
  "endsAt": "2026-12-18T11:00:00+01:00",
  "problems": [
    { "problemId": "COLLA-L-ID-DEL-PROBLEMA", "label": "A", "points": 100 }
  ],
  "teams": [
    {
      "id": "squadra-1",
      "name": "Squadra 1",
      "code": "ABC123",
      "members": ["Nome 1", "Nome 2"]
    }
  ]
}
```

Lo schema completo è in `content/contests.schema.json`. Dopo aver creato o
modificato un file esegui `npm run build` (o `npm test`) per validare la gara.
