/*
   Il Registro del modello 3D come dati.

     node scripts/registro.js             riscrive le righe nei due dossier
     node scripts/registro.js --codice    stampa le etichette trovate nel codice

   dossier/registro.json è la fonte: ogni voce dice che cosa del modello è
   ipotesi, disegno o regia, in italiano e in inglese, e quali etichette del
   codice copre. Da lì si generano le righe della tabella nei due dossier,
   fra i segni «registro:inizio» e «registro:fine»: lì dentro non si scrive a
   mano. check-build.js ferma la PR se
   · i dossier non corrispondono al file;
   · nel codice c'è un'etichetta ([ipotesi], [disegno], [regia]…) in più o in
     meno di quante il Registro ne dichiara per quel file. Chi aggiunge
     un'ipotesi deve quindi aprire il Registro e dire che cos'è.
*/
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const radice = join(dirname(fileURLToPath(import.meta.url)), '..');
export const LIVELLI = { ipotesi: ['Ipotesi', 'Hypothesis'], disegno: ['Disegno', 'Design'], regia: ['Regia', 'Staging'] };
export const DOSSIER = { it: 'dossier/index.html', en: 'dossier/en/index.html' };
const ETICHETTA = /\[(ipotesi|disegno|regia|interpretazione|approssimato|da verificare)(?![\p{L}])[^\]]*\]/gu;
const INIZIO = '<!-- registro:inizio (generato da dossier/registro.json con node scripts/registro.js) -->';
const FINE = '<!-- registro:fine -->';
const MESI = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** Le etichette di un testo: { ipotesi: 3, regia: 1 } */
export function contaEtichette(testo){
  const n = {};
  for(const m of testo.matchAll(ETICHETTA)) n[m[1]] = (n[m[1]] || 0) + 1;
  return n;
}

function data(iso, lingua){
  const [a, m, g] = iso.split('-').map(Number);
  return lingua === 'it' ? `${g}/${m}/${a}` : `${g} ${MESI[m - 1]} ${a}`;
}

/** Le righe della tabella, in una lingua ('it' o 'en') */
export function righe(voci, lingua){
  return voci.map(v => `          <tr>
            <td class="q">${v.titolo[lingua]} (${data(v.aggiornata, lingua)})</td>
            <td class="num">${LIVELLI[v.livello][lingua === 'it' ? 0 : 1]}</td>
            <td>${v.testo[lingua]}</td>
          </tr>`).join('\n');
}

/** Il dossier con le righe rigenerate */
export function inserisci(html, voci, lingua){
  const a = html.indexOf(INIZIO), b = html.indexOf(FINE);
  if(a < 0 || b < a) throw new Error('i segni del Registro mancano nel dossier ' + lingua);
  return html.slice(0, a + INIZIO.length) + '\n' + righe(voci, lingua) + '\n          ' + html.slice(b);
}

/**
 * Che cosa non torna fra il Registro e il codice.
 * @param {object[]} voci
 * @param {Record<string, Record<string, number>>} codice file → etichette contate
 */
export function confronta(voci, codice){
  const detto = {}, guai = [];
  const visti = new Set();
  for(const v of voci){
    if(visti.has(v.id)) guai.push(`${v.id}: voce doppia`);
    visti.add(v.id);
    if(!LIVELLI[v.livello]) guai.push(`${v.id}: livello «${v.livello}» sconosciuto`);
    if(!/^\d{4}-\d{2}-\d{2}$/.test(v.aggiornata || '')) guai.push(`${v.id}: data mancante`);
    for(const l of ['it', 'en']) if(!v.titolo?.[l] || !v.testo?.[l]) guai.push(`${v.id}: manca il testo ${l}`);
    for(const [f, et] of Object.entries(v.codice || {}))
      for(const [e, n] of Object.entries(et)) ((detto[f] ??= {})[e] = (detto[f][e] || 0) + n);
  }
  for(const f of new Set([...Object.keys(detto), ...Object.keys(codice)]))
    for(const e of new Set([...Object.keys(detto[f] || {}), ...Object.keys(codice[f] || {})])){
      const a = codice[f]?.[e] || 0, b = detto[f]?.[e] || 0;
      if(a !== b) guai.push(`${f}: [${e}] ${a} nel codice, ${b} nel Registro`);
    }
  return guai;
}

/** Le etichette di tutti i .js in src/, salvo i testi delle lingue */
export function etichetteDelCodice(){
  const out = {};
  const giro = d => readdirSync(join(radice, d), { withFileTypes: true }).forEach(x => {
    const p = `${d}/${x.name}`;
    if(x.isDirectory()){ if(p !== 'src/i18n' && p !== 'src/assets') giro(p); }
    else if(p.endsWith('.js')){
      const n = contaEtichette(readFileSync(join(radice, p), 'utf8'));
      if(Object.keys(n).length) out[p] = n;
    }
  });
  giro('src');
  return out;
}

export const leggiVoci = () => JSON.parse(readFileSync(join(radice, 'dossier/registro.json'), 'utf8')).voci;

if(process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href){
  const codice = etichetteDelCodice();
  if(process.argv.includes('--codice')) console.log(JSON.stringify(codice, null, 2));
  else {
    const voci = leggiVoci();
    for(const [l, f] of Object.entries(DOSSIER)){
      const p = join(radice, f);
      writeFileSync(p, inserisci(readFileSync(p, 'utf8'), voci, l));
    }
    const guai = confronta(voci, codice);
    console.log(`Registro: ${voci.length} voci scritte nei due dossier`);
    if(guai.length){ console.error('Non torna con il codice:\n  ' + guai.join('\n  ')); process.exit(1); }
  }
}
