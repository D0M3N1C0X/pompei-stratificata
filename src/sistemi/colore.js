/* =====================================================================
   IL COLORE PER ORA ED EPOCA

   La post-produzione (post.js) chiude ogni fotogramma con una correzione
   di colore. Finora era fissa; qui diventa una funzione di due cose:

   - l'ORA, letta dall'altezza del sole: a mezzogiorno quasi neutra, nelle
     ore dorate (sole fra 0° e 12°) calda, al crepuscolo appena rosata,
     di notte fredda e meno satura, come vede l'occhio al buio;
   - l'EPOCA: ogni fase ha un suo tono leggero, che aiuta a riconoscerla
     prima ancora di leggerne il nome. La vigilia è calda e piena, il
     seppellimento grigio di cenere, i secoli sotto terra più spenti, lo
     scavo borbonico polveroso, oggi neutro.

   Sono scelte di regia, non dati: nessuna fonte dice di che colore fosse
   un'epoca. Restano deboli (pochi punti percentuali per canale) perché il
   colore dei materiali, che invece è dichiarato, resti leggibile.

   I valori non saltano: il sistema li insegue con un ritardo di circa un
   secondo, così un cambio d'ora o d'epoca scivola.
   ===================================================================== */

/** @typedef {{ tinta: number[], sat: number, contrasto: number }} Tono */

/** Il tono di ogni fase, nell'ordine di data/epochs.js. [regia]
 *  tinta: moltiplica r, g, b; sat: si somma alla saturazione (0 = invariata);
 *  contrasto: si somma alla curva a S. @type {Tono[]} */
export const TONI_EPOCA = [
  { tinta:[1.020, 1.004, 0.970], sat: 0.05, contrasto: 0.02 },   // la vigilia: calda e piena
  { tinta:[1.010, 1.000, 0.960], sat:-0.30, contrasto:-0.02 },   // il seppellimento: cenere
  { tinta:[0.990, 0.995, 1.010], sat:-0.12, contrasto: 0.00 },   // recuperi e cunicoli
  { tinta:[1.000, 0.998, 0.990], sat:-0.08, contrasto: 0.00 },   // la rioccupazione
  { tinta:[1.004, 1.010, 0.970], sat: 0.02, contrasto: 0.00 },   // Civita: campagna
  { tinta:[1.008, 1.006, 0.970], sat: 0.00, contrasto: 0.00 },   // il canale di Fontana
  { tinta:[1.030, 1.002, 0.930], sat:-0.10, contrasto: 0.03 },   // lo scavo borbonico: polvere
  { tinta:[0.995, 1.000, 1.010], sat: 0.00, contrasto: 0.00 }    // oggi: neutro
];

const NEUTRO = { tinta:[1, 1, 1], sat: 0, contrasto: 0 };

function liscio(a, b, x){ const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

/** Il tono dell'ora, dall'altezza del sole in gradi. [regia]
 *  @param {number} gradi @returns {Tono} */
export function tonoOra(gradi){
  // notte: sole sotto i −8°; crepuscolo fra −8° e 0°; ore dorate fino a 12°
  const notte = 1 - liscio(-10, -4, gradi);
  const crepuscolo = liscio(-8, -3, gradi) * (1 - liscio(-1, 2, gradi));
  const doro = liscio(-1, 2, gradi) * (1 - liscio(5, 14, gradi));
  const r = 1 + 0.060 * doro + 0.030 * crepuscolo - 0.090 * notte;
  const g = 1 + 0.000 * doro - 0.025 * crepuscolo - 0.040 * notte;
  const b = 1 - 0.100 * doro + 0.030 * crepuscolo + 0.080 * notte;
  return { tinta:[r, g, b], sat: 0.06 * doro - 0.28 * notte, contrasto: 0.04 * doro - 0.02 * notte };
}

/** Il tono di arrivo: epoca × ora, più pioggia ed eruzione.
 *  @param {{ gradi: number, epoca: number, pioggia?: boolean }} q @returns {Tono} */
export function tonoBersaglio({ gradi, epoca, pioggia = false }){
  const e = TONI_EPOCA[epoca] || NEUTRO, o = tonoOra(gradi);
  const tinta = e.tinta.map((v, i) => v * o.tinta[i]);
  let sat = e.sat + o.sat, contrasto = e.contrasto + o.contrasto;
  if(pioggia){                       // con la pioggia: più grigio, appena freddo
    tinta[0] *= 0.985; tinta[2] *= 1.02;
    sat -= 0.18; contrasto -= 0.03;
  }
  return { tinta, sat, contrasto };
}

/** Un tono che insegue il bersaglio.
 *  @param {{ ritardo?: number }} [opz] secondi per coprire ~63% della distanza */
export function creaColore({ ritardo = 0.45 } = {}){
  const ora = { tinta:[1, 1, 1], sat: 0, contrasto: 0 };
  let meta = /** @type {Tono} */ (NEUTRO), primo = true;
  return {
    /** @param {{ gradi: number, epoca: number, pioggia?: boolean }} q */
    bersaglio(q){
      meta = tonoBersaglio(q);
      if(primo){ primo = false; this.salta(); }
    },
    /** porta subito al bersaglio (prove automatiche, primo fotogramma) */
    salta(){
      for(let i = 0; i < 3; i++) ora.tinta[i] = meta.tinta[i];
      ora.sat = meta.sat; ora.contrasto = meta.contrasto;
    },
    /** @param {number} dt @returns {Tono} */
    aggiorna(dt){
      const k = 1 - Math.exp(-Math.max(0, dt) / ritardo);
      for(let i = 0; i < 3; i++) ora.tinta[i] += (meta.tinta[i] - ora.tinta[i]) * k;
      ora.sat += (meta.sat - ora.sat) * k;
      ora.contrasto += (meta.contrasto - ora.contrasto) * k;
      return ora;
    },
    get tono(){ return ora; }
  };
}
