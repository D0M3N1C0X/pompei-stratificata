/* =====================================================================
   I RAGGI DI LUCE

   Quando il sole è nel campo visivo, o appena fuori, la post-produzione
   (post.js) disegna i raggi che passano fra i tetti, le colonne e i
   cumuli: per ogni punto dell'immagine si cammina verso il sole sulla
   profondità e si conta quanto cielo libero si incontra. È il metodo della
   «diffusione volumetrica in spazio schermo» (GPU Gems 3, cap. 13), su 16
   campioni.

   Questo modulo decide soltanto dove sta il sole sullo schermo, quanto
   devono essere forti i raggi e di che colore. Più forti col sole basso,
   quando l'aria è attraversata di sbieco; niente con la pioggia, di notte,
   nell'eruzione e nella qualità «batteria».
   È regia: l'aria di Pompei non è misurata.
   ===================================================================== */
import { Vector3 } from 'three';

function liscio(a, b, x){ const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

const dir = new Vector3(), avanti = new Vector3(), punto = new Vector3();

/**
 * @param {object} q
 * @param {number} q.sunEl altezza del sole, radianti
 * @param {number} q.sunAz azimut del sole, radianti (0 = nord, verso est)
 * @param {import('three').Camera} q.camera
 * @param {number} q.livello forza del livello di qualità (0 = spenti)
 * @param {number} [q.luce] quanto sole lascia passare la fase (EPOCHS[].sun)
 * @param {boolean} [q.pioggia]
 * @param {boolean} [q.eruzione]
 * @returns {{ u: number, v: number, forza: number, colore: number[] }}
 */
export function calcolaRaggi({ sunEl, sunAz, camera, livello, luce = 1, pioggia = false, eruzione = false }){
  const spenti = { u: 0.5, v: 0.5, forza: 0, colore: [1, 1, 1] };
  if(!livello || pioggia || eruzione) return spenti;
  const gradi = sunEl * 180 / Math.PI;
  const giorno = liscio(-2, 3, gradi);
  if(giorno <= 0) return spenti;
  const ce = Math.cos(sunEl);
  dir.set(ce * Math.sin(sunAz), Math.sin(sunEl), -ce * Math.cos(sunAz));
  camera.getWorldDirection(avanti);
  const fronte = liscio(0.05, 0.45, avanti.dot(dir));
  if(fronte <= 0) return spenti;
  punto.copy(camera.position).addScaledVector(dir, 1000).project(camera);
  const u = punto.x * 0.5 + 0.5, v = punto.y * 0.5 + 0.5;
  // il sole può stare appena fuori dallo schermo: i raggi entrano dal bordo
  const fuori = Math.max(0, Math.abs(u - 0.5) - 0.5, Math.abs(v - 0.5) - 0.5);
  const bordo = 1 - liscio(0.05, 0.6, fuori);
  const basso = 0.45 + 0.55 * (1 - liscio(10, 40, gradi));
  const forza = 0.42 * livello * giorno * fronte * bordo * basso * Math.min(1, luce);
  const caldo = 1 - liscio(4, 30, gradi);
  const colore = [1, 0.95 - 0.17 * caldo, 0.86 - 0.34 * caldo];
  return { u, v, forza, colore };
}
