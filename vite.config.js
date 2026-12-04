import { defineConfig } from 'vite';

/*
   IL SITO — a più file, in dist/.

   Fino al 4 dicembre 2026 il prodotto era un solo index.html di 26 MB, con
   figure e texture dentro in base64: un telefono doveva scaricarlo e
   analizzarlo tutto prima del primo fotogramma, e ogni build lo rimetteva
   nel repository. Ora la pagina è leggera e figure, texture e modelli sono
   file a parte con un'impronta nel nome (si mettono in cache per sempre),
   caricati quando servono.

   Vite scrive dist/; scripts/sito.js ci aggiunge i file statici (icone,
   manifest, lingue, dossier, privacy) e il service worker con l'elenco
   esatto dei file, per l'uso senza rete. .github/workflows/pages.yml
   pubblica dist/ su GitHub Pages; scripts/app-www.js lo mette nell'app.

   es2022 per il top-level await in src/main.js: la lingua va risolta prima
   che app.js costruisca la scena. Copre Chrome 94+, Safari 15+, Firefox
   93+; sotto quei livelli non c'è comunque il WebGL2 che serve alla scena.
*/
export default defineConfig({
  root: 'src',
  base: './',
  publicDir: false,          // i file statici li copia scripts/sito.js
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    target: 'es2022',
    chunkSizeWarningLimit: 4000
  }
});
