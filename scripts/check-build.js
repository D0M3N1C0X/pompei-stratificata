/*
   Controllo del prodotto — la rete che oggi è mancata.

   Il primo settembre 2026 un caricamento ha sovrascritto index.html con una
   copia del dossier: il simulatore è sparito dal sito pubblico e il diff era
   di cinquemila righe, quindi illeggibile. Questi controlli costano un secondo
   e quel giorno sarebbero bastati.

   Esce con codice 1 al primo fallimento, così l'azione GitHub si ferma.
*/
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { scarto } from './cifre.js';
import { DOSSIER, confronta, etichetteDelCodice, inserisci, leggiVoci } from './registro.js';
import { verifica as verificaCollana } from '../src/collana/collana.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = f => readFileSync(join(root, f), 'utf8');

const errori = [];
const ok = [];
function esigi(condizione, descrizione, dettaglio){
  if(condizione) ok.push(descrizione);
  else errori.push(dettaglio ? `${descrizione} — ${dettaglio}` : descrizione);
}

// ── il prodotto esiste e ha una taglia plausibile. Dal 7 dicembre 2026 il
//    prodotto è il sito in dist/ (npm run build): la pagina e il codice, che
//    sta in dist/assets/index-<impronta>.js; prima era un solo index.html in
//    radice, versionato. I controlli qui sotto guardano pagina e codice
//    insieme; scripts/check-sito.js guarda come è fatto il sito.
esigi(existsSync(join(root, 'dist/index.html')), 'dist/index.html esiste (npm run build)');
if(!existsSync(join(root, 'dist/index.html'))){ stampa(); process.exit(1); }

const pagina = read('dist/index.html');
const codice = readdirSync(join(root, 'dist/assets')).filter(f => f.endsWith('.js'))
  .map(f => read('dist/assets/' + f)).join('\n');
const index = pagina + '\n' + codice;
const kb = Buffer.byteLength(index) / 1024;
esigi(kb > 300, 'pagina e codice hanno una taglia plausibile', `${kb.toFixed(0)} kB, atteso oltre 300`);

// ── è il simulatore, non qualcos'altro
esigi(/WebGLRenderer/.test(index), 'index.html contiene il motore 3D');
esigi(/id="btnStart"/.test(index), 'index.html contiene la scheda d\'ingresso');
esigi(/id="app"/.test(index), 'index.html contiene il contenitore della scena');

// ── non è il dossier travestito da simulatore
const titolo = (pagina.match(/<title>([^<]*)<\/title>/) || [])[1] || '';
esigi(!/dossier/i.test(titolo), 'il titolo non è quello del dossier', `trovato «${titolo}»`);
esigi((pagina.match(/<title>/g) || []).length === 1, 'c\'è un solo <title>');

if(existsSync(join(root, 'dossier/index.html'))){
  esigi(read('dossier/index.html') !== pagina,
        'index.html e dossier/index.html sono file diversi',
        'sono identici: il simulatore è stato sovrascritto');
}

// ── il service worker va anche acceso, non solo pubblicato: la
//    registrazione era sparita con lo stesso caricamento del primo settembre
esigi(/serviceWorker\.register\(/.test(index), 'index.html registra il service worker');

// ── nessun collegamento che funzioni solo per chi l'ha scritto
esigi(!/claude\.ai\/code\/artifact/.test(index),
      'nessun collegamento a un artifact privato');

// ── versione dichiarata negli stessi termini ovunque
const major = JSON.parse(read('package.json')).version.split('.')[0];
esigi(index.includes(`v${major} · due città`), `la testata dichiara v${major}`);
// la scheda d'ingresso non dichiara più la versione (22/10/2026): è una porta
// con tre scelte, non un frontespizio; la versione resta nella testata
esigi(read('dist/sw.js').includes(`dopo79-v${major}`), `la cache del service worker dichiara v${major}`);

// ── senza il collegamento al manifest l'applicazione non si installa, e il
//    README dichiara da sempre che si installa. È il tipo di difetto che non
//    si vede guardando la pagina.
esigi(/rel="manifest"/.test(index), 'index.html collega il manifest');
esigi(/<meta name="description"/.test(index), 'index.html ha una descrizione');
esigi(/property="og:image"/.test(index), 'index.html ha un\'immagine per la condivisione');
esigi(/rel="canonical"/.test(index), 'index.html dichiara l\'indirizzo canonico');

// ── chi cita il progetto deve citare una versione che esiste. CITATION.cff
//    era rimasto a 7.0.0 mentre package.json diceva 8.0.0: ventiquattro
//    controlli sul prodotto e nessuno sul file che serve a citarlo.
const cff = read('CITATION.cff');
const cffVer = (cff.match(/^version:\s*(\S+)\s*$/m) || [])[1];
esigi(cffVer === JSON.parse(read('package.json')).version,
      'CITATION.cff dichiara la stessa versione di package.json',
      `cff dice ${cffVer}, package.json dice ${JSON.parse(read('package.json')).version}`);

// ── ogni lingua dichiarata pronta deve avere davvero tutte le chiavi.
//    Le mancanti ricadono sull'italiano e restano leggibili, ma è un buco
//    che va visto qui e non da un lettore.
const sorgenteIt = read('src/i18n/it.js');
const LINGUE_PRONTE = [...read('src/i18n/index.js')
  .matchAll(/cod:'([a-z]{2})',[^\n]*?pronta:true/g)].map(m => m[1]).filter(c => c !== 'it');

function chiavi(o, pre = ''){
  const out = [];
  for(const k of Object.keys(o)){
    const v = o[k];
    if(v && typeof v === 'object') out.push(...chiavi(v, pre + k + '.'));
    else out.push(pre + k);
  }
  return out;
}

let IT_JSON = null;
try {
  IT_JSON = JSON.parse(sorgenteIt.slice(sorgenteIt.indexOf('export default') + 14).trim().replace(/;\s*$/, ''));
  ok.push('src/i18n/it.js è leggibile come tabella di testi');
} catch(e){
  errori.push(`src/i18n/it.js non è più una tabella JSON pura — ${e.message}`);
}

if(IT_JSON) for(const cod of LINGUE_PRONTE){
  const f = `i18n/${cod}.json`;
  if(!existsSync(join(root, f))){
    errori.push(`${cod} è dichiarata pronta ma ${f} non esiste`);
    continue;
  }
  let tr;
  try { tr = JSON.parse(read(f)); }
  catch(e){ errori.push(`${f} non è JSON valido — ${e.message}`); continue; }
  const attese = chiavi(IT_JSON), presenti = new Set(chiavi(tr));
  const mancanti = attese.filter(k => !presenti.has(k));
  esigi(mancanti.length === 0, `${f} ha tutte le ${attese.length} chiavi`,
        `mancano ${mancanti.length}: ${mancanti.slice(0,6).join(', ')}${mancanti.length>6 ? '…' : ''}`);
}

// ── le stesse cifre in ogni lingua. Una traduzione cambia le parole, non
//    i numeri: chiave per chiave, ogni lingua deve portare le stesse cifre
//    dell'italiano (scripts/cifre.js dice come si confrontano secoli,
//    date e separatori). Al 6 novembre 2026 nessuna chiave differisce.
function piatto(o, pre = '', out = {}){
  for(const [k, v] of Object.entries(o)){
    if(v && typeof v === 'object') piatto(v, pre + k + '.', out); else out[pre + k] = String(v);
  }
  return out;
}
if(IT_JSON){
  const it = piatto(IT_JSON);
  for(const cod of LINGUE_PRONTE){
    let tr; try { tr = piatto(JSON.parse(read(`i18n/${cod}.json`))); } catch(e){ continue; }
    const diverse = Object.keys(tr).filter(k => k in it && scarto(it[k], tr[k]).length)
      .map(k => `${k} (${scarto(it[k], tr[k]).join(' ')})`);
    esigi(!diverse.length, `i18n/${cod}.json porta le stesse cifre dell'italiano`,
          `${diverse.length} chiavi diverse: ${diverse.slice(0, 4).join('; ')}`);
  }
}

// ── e il dossier inglese le stesse cifre dell'italiano, blocco per blocco
//    (titoli, paragrafi, voci, righe di tabella). Le differenze ammesse sono
//    elencate qui sotto, con il perché; ogni altra ferma il controllo.
if(existsSync(join(root, 'dossier/en/index.html'))){
  const AMMESSE = [
    ['25 2026', 'la riga «English translation of the Italian original, 25 September 2026» esiste solo in inglese'],
    ['1980', '«dagli anni Ottanta» a parole in italiano, «since the 1980s» in inglese'],
    ['1 23 2026 3 24 2026', 'le versioni del dossier (v1 23/08/2026 · v3 24/08/2026) stanno solo nel piede italiano']
  ];
  const blocchi = f => read(f).replace(/^[\s\S]*?<body/, '')
    .replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '')
    .split(/<(?:h2|h3|p|li|tr|blockquote)[\s>]/);
  const A = blocchi('dossier/index.html'), B = blocchi('dossier/en/index.html');
  const guai = [];
  for(let i = 0; i < Math.min(A.length, B.length); i++){
    const d = scarto(A[i], B[i]).join(' ');
    if(d && !AMMESSE.some(([x]) => x === d))
      guai.push(`«${A[i].replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim().slice(0, 60)}…» (${d})`);
  }
  esigi(!guai.length, 'il dossier inglese porta le stesse cifre di quello italiano',
        `${guai.length} blocchi diversi: ${guai.slice(0, 3).join('; ')}`);
}

// ── il Registro del modello 3D (dossier/registro.json, scripts/registro.js):
//    i due dossier vengono da lì, e ogni etichetta del codice è dichiarata
{
  const voci = leggiVoci();
  const vecchi = Object.entries(DOSSIER).filter(([l, f]) => { const h = read(f); return inserisci(h, voci, l) !== h; }).map(([, f]) => f);
  esigi(!vecchi.length, 'il Registro nei due dossier corrisponde a registro.json',
        `da rigenerare con node scripts/registro.js: ${vecchi.join(', ')}`);
  const guai = confronta(voci, etichetteDelCodice());
  esigi(!guai.length, 'ogni ipotesi, disegno e regia del codice è dichiarata nel Registro', guai.slice(0, 5).join('; '));
}

// ── le lingue e il manifest vanno in rete per primi (l'impronta del nome
//    della cache la scrive scripts/sito.js, e la controlla check-sito.js)
esigi(/json\|webmanifest/.test(read('dist/sw.js')),
      'il service worker chiede alla rete per prime le lingue e il manifest');

// ── i testi per lo store stanno nei limiti di App Store Connect: un campo
//    troppo lungo lo scopriremmo solo al caricamento
if(existsSync(join(root, 'store/testi.json'))){
  const LIMITI = { nome:30, sottotitolo:30, promo:170, parole_chiave:100, descrizione:4000, novita:4000 };
  const testi = JSON.parse(read('store/testi.json'));
  for(const cod of ['it', ...LINGUE_PRONTE]){
    const t = testi[cod] || {};
    const fuori = Object.entries(LIMITI).filter(([k, max]) => !t[k] || [...t[k]].length > max).map(([k]) => k);
    esigi(!fuori.length, `testi per lo store in ${cod} presenti e nei limiti`, fuori.join(', '));
  }
}

// ── il service worker deve conoscere le lingue, o offline si rompe lì
for(const cod of LINGUE_PRONTE)
  esigi(read('dist/sw.js').includes(`./i18n/${cod}.json`),
        `il service worker mette in cache i18n/${cod}.json`);

// ── il dossier inglese: esiste, è in inglese, e il simulatore ci porta
//    chi legge in una lingua diversa dall'italiano
if(existsSync(join(root, 'dossier/en/index.html'))){
  const en = read('dossier/en/index.html');
  esigi(/<html lang="en">/.test(en), 'dossier/en/index.html dichiara lang="en"');
  esigi(en !== pagina, 'dossier/en/index.html non è il simulatore');
  esigi(read('dist/sw.js').includes('./dossier/en/index.html'),
        'il service worker mette in cache il dossier inglese');
  for(const cod of LINGUE_PRONTE){
    let tr = {};
    try { tr = JSON.parse(read(`i18n/${cod}.json`)); } catch(e){}
    esigi(tr?.ui?.intro?.dossierLink === './dossier/en/',
          `in ${cod} il collegamento al dossier porta alla versione inglese`);
  }
}

// ── la collana (src/collana, comune con Firenze 1216) non è stata
//    modificata da una parte sola senza una nuova firma
{
  const { versione, errori: e } = verificaCollana(join(root, 'src/collana'));
  if(e.length) for(const x of e) errori.push(`collana: ${x} (node src/collana/collana.mjs firma <versione>)`);
  else ok.push(`collana ${versione}: i file corrispondono al manifest`);
}

// ── senza rete: l'app (e il sito installato) non carica nulla da fuori.
//    Gli unici indirizzi assoluti ammessi sono quelli che descrivono la
//    pagina (canonical, anteprime) e i collegamenti che si aprono a parte.
{
  const fuori = [...index.matchAll(/<(script|link|img|source|audio|video|iframe)\b[^>]*\b(?:src|href)="(https?:)?\/\/[^"]+"[^>]*>/gi)]
    .map(m => m[0]).filter(t => !/rel="canonical"/.test(t));
  const css = [...index.matchAll(/@import\s+url\(["']?https?:|url\(["']?https?:\/\/[^)]+\)/gi)].map(m => m[0]);
  const fetchFuori = [...index.matchAll(/fetch\(\s*["'`]https?:\/\//g)].length;
  esigi(!fuori.length && !css.length && !fetchFuori, 'senza rete: nessuna risorsa caricata da fuori',
    [...fuori, ...css].slice(0, 3).join(' · ') + (fetchFuori ? ` · ${fetchFuori} fetch esterni` : ''));
}

// ── le icone dell'app per iOS: chiara, scura e tinta, 1024 px
{
  const dir = 'app/ios/App/App/Assets.xcassets/AppIcon.appiconset';
  const c = JSON.parse(read(`${dir}/Contents.json`));
  const aspetti = new Set(c.images.map(i => i.appearances?.[0]?.value ?? 'chiara'));
  const file = c.images.every(i => existsSync(join(root, dir, i.filename)));
  esigi(file && ['chiara', 'dark', 'tinted'].every(a => aspetti.has(a)), "icone dell'app: chiara, scura e tinta");
}

// ── il manifest resta leggibile
try { JSON.parse(read('manifest.webmanifest')); ok.push('manifest.webmanifest è JSON valido'); }
catch(e){ errori.push(`manifest.webmanifest non è JSON valido — ${e.message}`); }

stampa();
process.exit(errori.length ? 1 : 0);

function stampa(){
  for(const r of ok) console.log(`  ok   ${r}`);
  for(const e of errori) console.error(`  NO   ${e}`);
  console.log(errori.length
    ? `\n${errori.length} controllo/i fallito/i.`
    : `\n${ok.length} controlli superati.`);
}
