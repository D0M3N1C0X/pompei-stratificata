# Contributing

The most useful contribution is a **correction with a source**. If a date, a measure or an attribution is wrong, open an issue
with the place in the model or the dossier, what it says, what it should say, and the publication and page.

## The rule that shapes everything

Every statement carries its source. What was not checked says so (**[da verificare]**), what the sources dispute says so
(**le fonti divergono**), and an invention is labelled as one. A change that makes the model prettier and less honest is
not merged.

## Run and test

```bash
npm ci
npm run dev                          # work on it
npm run controlli                    # lint, types, unit tests: seconds
npm run build && npm run check       # the site, then its checks
node scripts/check-sito.js
python3 -m http.server 8000 &        # then the run in Chrome, the slow one
npm run avvio
```

CI runs all of these. The code comments and commit messages are in Italian; issues and pull requests can be in English
or Italian.

## Translations

The interface is in six languages: `src/i18n/it.js` is the reference and the others are `i18n/*.json`, with the same
keys. `npm run check` fails if a language misses one. Place names in the scene and titles of works are not translated.
