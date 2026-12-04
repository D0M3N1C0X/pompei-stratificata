import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

/*
   IL FILE UNICO — solo per la transizione.

   Fino a quando GitHub Pages pubblica la radice del ramo main, il sito vivo
   è l'index.html autosufficiente in radice: questa configurazione lo
   produce in dist-singolo/ e scripts/publish.js lo copia in radice, come
   prima. Il sito nuovo, a più file, lo fa vite.config.js in dist/ e lo
   pubblica .github/workflows/pages.yml. Quando Pages passerà ad Actions
   questo file, publish.js e l'index.html in radice si tolgono.
*/
export default defineConfig({
  root: 'src',
  base: './',
  publicDir: false,
  plugins: [viteSingleFile()],
  build: {
    outDir: '../dist-singolo',
    emptyOutDir: true,
    target: 'es2022',
    assetsInlineLimit: 100_000_000,
    chunkSizeWarningLimit: 4000,
    rollupOptions: { output: { inlineDynamicImports: true } }
  }
});
