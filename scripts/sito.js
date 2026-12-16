/*
   Completa il sito in dist/ dopo vite build (vite.config.js):

   0. comprime i modelli .glb con meshopt (vedi sotto);
   1. copia i file statici che Vite non vede: manifest, icone, lingue
      (i18n/), dossier, informativa;
   2. scrive dist/sw.js dal modello src/sw.js, con due cose cambiate: l'elenco ASSETS diventa TUTTI i file del sito, così
      l'app installata funziona senza rete come quando era un file solo, e
      il nome della cache prende un'impronta di tutti quei file.
*/
import { cpSync, existsSync, readdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative, sep } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
if(!existsSync(join(dist, 'index.html'))) throw new Error('dist/index.html non c\'è: prima vite build');

// i modelli compressi con meshopt (gltfpack, dipendenza di sviluppo). Le
// opzioni non sono di contorno: -cc comprime; -noq lascia le posizioni dei
// vertici in virgola mobile (figure.js le legge per cuocere i movimenti);
// -af 0 non ricampiona le animazioni (a 30 al secondo i piedi scendevano di
// 1–2 cm); -km tiene i nomi dei materiali (figure.js colora «pelle» e i
// capelli dal nome); -kn quelli dei nodi (l'acqua della piscina in app.js).
// Li legge src/scene/caricatore.js; check-sito.js controlla i nomi.
{
  const gltfpack = join(root, 'node_modules/.bin/gltfpack');
  // MODELLI_INTATTI=1 li lascia come sono (per confrontare)
  const modelli = process.env.MODELLI_INTATTI ? [] : readdirSync(join(dist, 'assets')).filter(f => f.endsWith('.glb'));
  let prima = 0, dopo = 0;
  for(const f of modelli){
    const p = join(dist, 'assets', f), tmp = p + '.tmp.glb';
    prima += statSync(p).size;
    execFileSync(gltfpack, ['-i', p, '-o', tmp, '-cc', '-noq', '-af', '0', '-km', '-kn'], { stdio: 'pipe' });
    renameSync(tmp, p);
    dopo += statSync(p).size;
  }
  console.log(`modelli compressi: ${modelli.length}, ${(prima / 1048576).toFixed(1)} → ${(dopo / 1048576).toFixed(1)} MB`);
}

const STATICI = ['manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-1024.png',
  'icon-maskable-512.png', 'apple-touch-icon.png', 'privacy.html', 'i18n', 'dossier'];
for(const f of STATICI) cpSync(join(root, f), join(dist, f), { recursive: true });

// tutti i file del sito, con il percorso relativo ('./assets/…')
function elenca(d){
  return readdirSync(d).flatMap(f => {
    const p = join(d, f);
    return statSync(p).isDirectory() ? elenca(p) : [p];
  });
}
const file = elenca(dist).filter(p => !p.endsWith(sep + 'sw.js') && !p.endsWith('.DS_Store'))
  .map(p => './' + relative(dist, p).split(sep).join('/')).sort();
// le pagine si chiedono anche come cartella: './' e './dossier/'
const pagine = file.filter(f => f.endsWith('/index.html')).map(f => f.slice(0, -'index.html'.length));
const elenco = [...new Set([...pagine, ...file])];

const impronta = createHash('sha256');
for(const f of file) impronta.update(f).update(readFileSync(join(dist, f)));

const sorgente = readFileSync(join(root, 'src/sw.js'), 'utf8');
const a = sorgente.indexOf('const ASSETS = ['), b = sorgente.indexOf('];', a);
if(a < 0 || b < 0) throw new Error('src/sw.js: elenco ASSETS non trovato');
let sw = sorgente.slice(0, a) +
  `// tutti i file del sito, scritto da scripts/sito.js: senza rete funziona tutto\nconst ASSETS = ${JSON.stringify(elenco, null, 2)}` +
  sorgente.slice(b + 1);
sw = sw.replace(/const CACHE = 'dopo79-v(\d+)-[^']*';/, (_, v) => `const CACHE = 'dopo79-v${v}-${impronta.digest('hex').slice(0, 10)}';`);
if(!/const CACHE = 'dopo79-v\d+-[0-9a-f]{10}';/.test(sw)) throw new Error('sw.js: riga CACHE non trovata');
writeFileSync(join(dist, 'sw.js'), sw);

const mb = file.reduce((s, f) => s + statSync(join(dist, f)).size, 0) / 1048576;
const pagina = statSync(join(dist, 'index.html')).size / 1024;
console.log(`sito in dist/: ${file.length} file, ${mb.toFixed(1)} MB; la pagina ${pagina.toFixed(0)} kB; cache ${sw.match(/dopo79-v[^']*/)[0]}`);
