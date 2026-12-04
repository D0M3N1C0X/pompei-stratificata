/*
   Prepara la cartella che finisce dentro l'applicazione per iPhone e Mac.

   Capacitor copia nel pacchetto una cartella intera (webDir). Dal 4 dicembre
   2026 è il sito a più file di dist/ (npm run build lo fa con vite.config.js
   e scripts/sito.js): la stessa cosa che pubblica GitHub Pages.

   Resta fuori sw.js: nell'applicazione i file sono già nel pacchetto, e
   WKWebView non esegue service worker sullo schema capacitor://.
*/
import { cpSync, rmSync, existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist'), www = join(root, 'app', 'www');

if(!existsSync(join(dist, 'index.html')) || !existsSync(join(dist, 'i18n'))){
  console.error('dist/ non è completo: lancia prima npm run build');
  process.exit(1);
}
rmSync(www, { recursive: true, force: true });
cpSync(dist, www, { recursive: true, filter: p => !p.endsWith('sw.js') });
console.log(`app/www pronta dal sito — ${readdirSync(www).length} voci in cima`);
