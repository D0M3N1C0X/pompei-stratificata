/* =====================================================================
   I SUONI CHE VENGONO DAL LORO PUNTO

   Vicino a un bancone o a una fontana del 79 si sentono cocci, voci, il
   pestello, l'acqua (src/audio.js). Finora il suono saliva solo con la
   vicinanza; ora viene anche da una parte: la fontana alla tua sinistra si
   sente a sinistra, e girandoti passa dall'altra.

   Questo modulo trova la sorgente più vicina e dice quanto è forte
   (1 addosso, 0 al limite del raggio) e da che lato sta rispetto a dove
   guardi (−1 tutta a sinistra, +1 tutta a destra). Il lato non arriva mai
   a ±1: nella vita reale un suono di lato si sente anche dall'altro
   orecchio. Il raggio e la resa sono regia.
   ===================================================================== */

const LATO_MASSIMO = 0.8;

/**
 * @param {number} x posizione di chi ascolta
 * @param {number} z
 * @param {number} avantiX direzione dello sguardo sul piano (non serve normalizzata)
 * @param {number} avantiZ
 * @param {Iterable<{ x: number, z: number }>} punti
 * @param {number} raggio oltre il quale non si sente niente
 * @returns {{ forza: number, lato: number }}
 */
export function sorgenteVicina(x, z, avantiX, avantiZ, punti, raggio){
  let d = Infinity, px = 0, pz = 0;
  for(const p of punti){
    const dd = Math.hypot(p.x - x, p.z - z);
    if(dd < d){ d = dd; px = p.x; pz = p.z; }
  }
  const forza = Math.max(0, 1 - d / raggio);
  if(forza <= 0 || d < 1e-6) return { forza, lato: 0 };
  const n = Math.hypot(avantiX, avantiZ) || 1;
  // a destra di chi guarda verso (ax, az) c'è (−az, ax): con lo sguardo
  // verso −z (il nord della scena) la destra è +x
  const destraX = -avantiZ / n, destraZ = avantiX / n;
  const lato = ((px - x) * destraX + (pz - z) * destraZ) / d;
  // vicinissimi il lato conta meno: la sorgente ti circonda
  const vicinanza = Math.min(1, d / (raggio * 0.12));
  return { forza, lato: lato * LATO_MASSIMO * vicinanza };
}
