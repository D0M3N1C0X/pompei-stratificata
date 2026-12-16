/*
   Il sito in dist/ (vite.config.js + scripts/sito.js), dopo npm run build:
   la pagina è leggera, i file pesanti sono a parte, e il service worker
   conosce ogni file del sito (senza rete funziona tutto). Esce con 1 al
   primo problema, come check-build.js.
*/
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const errori = [], ok = [];
const esigi = (c, d, x) => c ? ok.push(d) : errori.push(x ? `${d} — ${x}` : d);

esigi(existsSync(join(dist, 'index.html')), 'dist/index.html esiste');
if(!errori.length){
  const html = readFileSync(join(dist, 'index.html'), 'utf8');
  const kb = statSync(join(dist, 'index.html')).size / 1024;
  esigi(kb < 600, 'la pagina è leggera (sotto 600 kB)', `${kb.toFixed(0)} kB`);
  esigi(!/data:model\/gltf|data:application\/octet-stream;base64/.test(html), 'nessuna figura dentro la pagina in base64');
  esigi(/<script type="module"[^>]+src="\.\/assets\/index-[\w-]+\.js"/.test(html), 'il codice è un file a parte, con l\'impronta nel nome');
  esigi(!/(src|href)="\/(?!\/)/.test(html), 'indirizzi relativi (il sito sta in una sottocartella di Pages)');
  for(const f of ['sw.js', 'manifest.webmanifest', 'i18n/en.json', 'dossier/index.html', 'dossier/en/index.html', 'privacy.html', 'icon-192.png'])
    esigi(existsSync(join(dist, f)), `dist/${f} esiste`);
  const sw = readFileSync(join(dist, 'sw.js'), 'utf8');
  const lista = JSON.parse(sw.match(/const ASSETS = (\[[\s\S]*?\])/)[1]);
  const mancanti = lista.filter(f => !f.endsWith('/') && !existsSync(join(dist, f)));
  esigi(!mancanti.length, `il service worker elenca ${lista.length} file, tutti presenti`, mancanti.slice(0, 3).join(', '));
  esigi(lista.some(f => /\.glb$/.test(f)) && lista.includes('./index.html'), 'il service worker mette in cache pagina e figure (senza rete)');
  esigi(/const CACHE = 'dopo79-v\d+-[0-9a-f]{10}';/.test(sw), 'la cache ha l\'impronta del sito');
  // i modelli compressi (scripts/sito.js): meshopt, e i nomi dei materiali
  // salvi (figure.js colora la pelle dal nome «pelle»)
  const glb = readdirSync(join(dist, 'assets')).filter(f => f.endsWith('.glb'));
  const json = f => { const b = readFileSync(join(dist, 'assets', f)); return JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString()); };
  const nonCompressi = glb.filter(f => !(json(f).extensionsUsed || []).includes('EXT_meshopt_compression'));
  esigi(glb.length && !nonCompressi.length, `i ${glb.length} modelli sono compressi con meshopt`, nonCompressi.slice(0, 3).join(', '));
  const figure = glb.filter(f => /^romana-\d+/.test(f));
  esigi(figure.length && figure.every(f => (json(f).materials || []).some(m => m.name === 'pelle')),
    'le figure romane compresse tengono il materiale «pelle» per nome');
}
for(const x of ok) console.log('  ok   ' + x);
for(const x of errori) console.error('  NO   ' + x);
console.log(errori.length ? `\n${errori.length} controllo/i del sito fallito/i.` : `\n${ok.length} controlli del sito superati.`);
process.exit(errori.length ? 1 : 0);
