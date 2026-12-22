/* =====================================================================
   LE BOTTEGHE VISITABILI

   Ognuna prende il lotto di una casa del generatore, che si riconosce dal
   posto e dalla misura: i suoi numeri a caso si estraggono lo stesso, così il
   resto della città non cambia. Qui c'è tutto quello che app.js deve sapere
   di loro; com'è fatta ciascuna sta nel suo modulo, insieme alle fonti.

   I tetti [ipotesi] sono quattro falde per bottega, in tre strati: dodici
   pezzi come le altre case, perché la divisione dei tetti fra le fasi va per
   numero d'ordine.
   ===================================================================== */
import * as panificio from './panificio.js';
import * as caupona from './caupona.js';
import * as fullonica from './fullonica.js';
import * as officina from './officina.js';
import { creaProtagonista } from './protagonisti.js';
import fornaioUrl from '../assets/protagonisti/fornaio.glb?url';
import osteUrl from '../assets/protagonisti/oste.glb?url';
import clienteUrl from '../assets/protagonisti/cliente.glb?url';
import fulloneUrl from '../assets/protagonisti/fullone.glb?url';
import fabbroUrl from '../assets/protagonisti/fabbro.glb?url';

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
    persone:[{ url:fabbroUrl, posto:officina.FABBRO, verso:Math.PI }] }
];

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
  for(const [a, c, e, f] of b.modulo.MURI) block(x + (a+e)*M/2, 0, z + (c+f)*M/2, (e-a)*M, 1, (f-c)*M, tono);
  block(x + b.sopra[0]*M, 0.72, z + 0.05, b.sopra[1], 0.28, 0.1, tono);
  for(const [k, off, hh] of [[0, 0, 0.1], [0.25, 0.1, 0.09], [0.5, 0.19, 0.08]])
    for(const [cx, cz, w, d, s] of b.tetto(x, z, k)) tetti.push([cx, 1 + off, cz, w, hh * s, d, coppi]);
}

/** Dove non si passa, nel formato di MURI_INTERNI (app.js). */
export function collisioni(b){
  const [x, z, w, d] = b.casa;
  return { x0:x, z0:z - b.fuori, x1:x + w, z1:z + d,
    rects:b.modulo.INGOMBRI.map(([a, c, e, f]) => ({ x0:x + a*M, z0:z + c*M, x1:x + e*M, z1:z + f*M })) };
}

/** L'interno e chi ci lavora. */
export function arreda(b, clip){
  const [x, z] = b.casa, sala = b.crea(x, z, M, clip);
  const persone = b.persone.map(p => creaProtagonista({ url:p.url, scala:M, verso:p.verso, clip,
    posto:[x + p.posto.x*M, (p.posto.y || 0)*M, z + p.posto.z*M] }));
  return {
    id:b.id, sala, gruppi:[sala.gruppo, ...persone.map(p => p.gruppo)],
    /** @returns {number} se c'è stato un colpo di martello, quanto è vicino (0–1) */
    update(dt, t, p, vigilia){
      for(const chi of persone) chi.update(dt, p.x, p.y, p.z, vigilia);
      const colpo = sala.update(t, persone[0].fase, persone[0].gruppo.visible), q = persone[0].gruppo.position;
      return colpo ? Math.max(0, 1 - Math.hypot(p.x - q.x, p.z - q.z) / 8) : 0;
    },
    stato: () => ({ x, z, persone:persone.map(p => p.stato), visibile:persone.every(p => p.gruppo.visible), fase:persone[0].fase })
  };
}
