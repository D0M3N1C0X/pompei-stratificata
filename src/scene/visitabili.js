/* =====================================================================
   LE BOTTEGHE VISITABILI

   Ognuna prende il lotto di una casa del generatore, che si riconosce dal
   posto e dalla misura: i suoi numeri a caso si estraggono lo stesso, così il
   resto della città non cambia. Qui c'è tutto quello che app.js deve sapere
   di loro; com'è fatta ciascuna sta nel suo modulo, insieme alle fonti.

   Le misure di ogni modulo partono dalla strada. Per le botteghe sul lato
   nord della via (girata) la casa si gira di mezzo giro: qui e in nessun altro posto.

   I tetti [ipotesi] sono fino a quattro falde per bottega (scene/tetti.js).
   ===================================================================== */
import * as panificio from './panificio.js';
import * as caupona from './caupona.js';
import * as fullonica from './fullonica.js';
import * as officina from './officina.js';
import * as garum from './garum.js';
import * as feltro from './feltro.js';
import { creaProtagonista } from './protagonisti.js';
import fornaioUrl from '../assets/protagonisti/fornaio.glb?url';
import osteUrl from '../assets/protagonisti/oste.glb?url';
import clienteUrl from '../assets/protagonisti/cliente.glb?url';
import fulloneUrl from '../assets/protagonisti/fullone.glb?url';
import fabbroUrl from '../assets/protagonisti/fabbro.glb?url';
import lavoranteUrl from '../assets/protagonisti/lavorante.glb?url';
import feltraioUrl from '../assets/protagonisti/feltraio.glb?url';

const M = 1/4;                          // unità della scena per metro

// falde da rettangoli in metri [x0, z0, x1, z1]: ogni strato un po' più stretto
const falde = rett => (x, z, k) => rett.map(([a, b, c, d]) =>
  [x + (a + c) * M/2, z + (b + d) * M/2, Math.max(0.1, (c - a) * M - k * 0.5), Math.max(0.1, (d - b) * M - k * 0.5), 1]);

/* lotto: x, z, larghezza, profondità in unità. sopra: il muro sopra
   l'apertura, [centro in metri, larghezza in unità]. fuori: quanto le
   collisioni sporgono sulla strada. tetto(x, z, k): quattro falde [centro x,
   centro z, larghezza, profondità, quanto è spessa] */
const ELENCO = [
  { id:'panificio', lotto:[-53.04, -28.92, 2.5, 5], modulo:panificio, crea:panificio.creaPanificio, sopra:[4.2, 0.8], fuori:0,
    // coperti l'ingresso e il forno, la corte delle macine aperta
    tetto:(x, z, k) => [[x + 1.25, z + 0.42, 2.7, 1.0 - k, 1], [x + 1.25, z + 4.28, 2.7, 1.7 - k, 1],
                        [x + 0.05, z + 2.5, 0.24 - k*0.3, 2.6, 0.5], [x + 2.45, z + 2.5, 0.24 - k*0.3, 2.6, 0.5]],
    persone:[{ url:fornaioUrl, posto:panificio.FORNAIO, verso:Math.PI }] },
  { id:'caupona', lotto:[18.92, 15.08, 3, 5], modulo:caupona, crea:caupona.creaCaupona, sopra:[8, 1.6], fuori:0.25,
    tetto:(x, z, k) => [0, 1, 2, 3].map(q => [x + 1.5, z + 5*(q + 0.5)/4, 3.2 - k, 5/4 + (q % 3 ? 0 : 0.1), 1]),
    persone:[{ url:osteUrl, posto:caupona.OSTE, verso:Math.PI }, { url:clienteUrl, posto:caupona.CLIENTE, verso:0 }] },
  { id:'fullonica', lotto:[-0.56, 15.08, 2, 5], modulo:fullonica, crea:fullonica.creaFullonica, sopra:[4, 0.55], fuori:0,
    tetto:falde(fullonica.TETTI),
    persone:[{ url:fulloneUrl, posto:fullonica.FULLONE, verso:-Math.PI/2 }] },
  { id:'officina', lotto:[5.52, 15.08, 2, 3], modulo:officina, crea:officina.creaOfficina, sopra:[4.2, 1.25], fuori:0,
    tetto:falde(officina.TETTI),
    persone:[{ url:fabbroUrl, posto:officina.FABBRO, verso:Math.PI }] },
  { id:'garum', lotto:[53.36, 15.08, 4, 6], modulo:garum, crea:garum.creaGarum, sopra:[8.2, 0.5], fuori:0,
    tetto:falde(garum.TETTI),
    persone:[{ url:lavoranteUrl, posto:garum.LAVORANTE, verso:Math.PI/2 }] },
  { id:'feltro', lotto:[-4.84, 9.918, 2.5, 3], girata:true, modulo:feltro, crea:feltro.creaFeltro, sopra:[6.2, 0.65], fuori:0,
    tetto:falde(feltro.TETTI),
    persone:[{ url:feltraioUrl, posto:feltro.FELTRAIO, verso:Math.PI }] }
];

/** Un rettangolo del modulo, in metri, nella scena: [x0, z0, x1, z1]. */
export function nellaScena({ girata, casa:[x, z, w, d] }, [a, c, e, f]){
  return girata ? [x + w - e*M, z + d - f*M, x + w - a*M, z + d - c*M] : [x + a*M, z + c*M, x + e*M, z + f*M];
}

/** Le botteghe con la loro casa, cercata fra quelle del generatore. */
export function trovaBotteghe(case_){
  return ELENCO.map(b => {
    const [x, z, w, d] = b.lotto;
    const casa = case_.find(c => c[2] === w && c[3] === d && Math.abs(c[0] - x) < 0.01 && Math.abs(c[1] - z) < 0.01);
    if(!casa) throw new Error(`il lotto di «${b.id}» non c'è più: il generatore delle case è cambiato`);
    return { ...b, casa };
  });
}

/** I muri e il tetto nel modello della città. */
export function costruisci(b, block, tetti, tono, coppi){
  const [x, z] = b.casa;
  for(const m of b.modulo.MURI){ const [x0, z0, x1, z1] = nellaScena(b, m); block((x0 + x1)/2, 0, (z0 + z1)/2, x1 - x0, 1, z1 - z0, tono); }
  const s = nellaScena(b, [b.sopra[0], 0.2, b.sopra[0], 0.2]);
  block(s[0], 0.72, s[1], b.sopra[1], 0.28, 0.1, tono);
  // le falde che coprono tutto il lotto fanno un tetto solo; con un cortile, ognuna il suo
  const gira = ([cx, cz, w, d]) => b.girata ? [2*x + b.casa[2] - cx, 2*z + b.casa[3] - cz, w, d] : [cx, cz, w, d];
  const f = b.tetto(x, z, 0).map(gira).map(([cx, cz, w, d]) => [cx - w/2 + 0.12, cz - d/2 + 0.12, w - 0.24, d - 0.24]).filter(r => r[2] > 0.1 && r[3] > 0.1);
  const x0 = Math.min(...f.map(r => r[0])), z0 = Math.min(...f.map(r => r[1])), x1 = Math.max(...f.map(r => r[0] + r[2])), z1 = Math.max(...f.map(r => r[1] + r[3]));
  const pieno = f.reduce((q, r) => q + (r[2] + 0.24) * (r[3] + 0.24), 0) > 0.95 * (x1 - x0) * (z1 - z0);
  (pieno ? [[x0, z0, x1 - x0, z1 - z0]] : f).forEach((rett, i) => tetti.push({ rett, y0:1.0, colore:coppi, padiglione:true, oltre:i > 0 }));
}

const LONTANO = 30;                                 // unità: 120 m

/** Dove non si passa, nel formato di MURI_INTERNI (app.js). */
export function collisioni(b){
  const [x, z, w, d] = b.casa;
  return { x0:x, z0:z - (b.girata ? 0 : b.fuori), x1:x + w, z1:z + d + (b.girata ? b.fuori : 0),
    rects:b.modulo.INGOMBRI.map(r => { const [x0, z0, x1, z1] = nellaScena(b, r); return { x0, z0, x1, z1 }; }) };
}

/** L'interno e chi ci lavora. */
export function arreda(b, clip){
  const [x, z, w, d] = b.casa, sala = b.girata ? b.crea(x + w, z + d, M, clip) : b.crea(x, z, M, clip);
  if(b.girata) sala.gruppo.rotation.y = Math.PI;
  const persone = b.persone.map(p => {
    const [px, pz] = nellaScena(b, [p.posto.x, p.posto.z, p.posto.x, p.posto.z]);
    return creaProtagonista({ url:p.url, scala:M, verso:p.verso + (b.girata ? Math.PI : 0), clip, posto:[px, (p.posto.y || 0)*M, pz] });
  });
  return {
    id:b.id, sala, gruppi:[sala.gruppo, ...persone.map(p => p.gruppo)],
    /** @returns {number} se c'è stato un colpo di martello, quanto è vicino (0–1) */
    update(dt, t, p, vigilia){
      // con il tetto sopra, l'interno si vede solo dalla porta: da lontano non si disegna
      sala.gruppo.visible = !vigilia || Math.hypot(p.x - x, p.y, p.z - z) < LONTANO;
      for(const chi of persone) chi.update(dt, p.x, p.y, p.z, vigilia);
      const colpo = sala.update(t, persone[0].fase, persone[0].gruppo.visible), q = persone[0].gruppo.position;
      return colpo ? Math.max(0, 1 - Math.hypot(p.x - q.x, p.z - q.z) / 8) : 0;
    },
    stato: () => ({ x, z, persone:persone.map(p => p.stato), visibile:persone.every(p => p.gruppo.visible), fase:persone[0].fase })
  };
}
