/* =====================================================================
   IL MAGISTRATO CHE PARLA NEL FORO

   Una tribuna per oratori stava sul lato ovest della piazza (voce «Foro di
   Pompei», it.wikipedia.org). Forma, misure, rivestimento e punto esatto
   sono [ipotesi]: qui è un podio di 5 × 3,2 m alto un metro e mezzo, con la
   scala dietro, davanti ai banchi del mercato. Il magistrato, in toga
   pretesta, guarda la piazza; intorno, chi si è fermato ad ascoltare.
   Misure in metri dal centro del podio: x verso est (la piazza), z verso sud.
   ===================================================================== */
import { Group, Mesh, MeshLambertMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { caso, pezzo, scatola } from './pezzi.js';
import { creaProtagonista } from './protagonisti.js';
import magistratoUrl from '../assets/protagonisti/magistrato.glb?url';

/** Il centro del podio, in unità della scena: fra i banchi a ponente e la piazza. */
export const PODIO = { x:-110.75, z:1.3, w:3.2, d:5, h:1.5 };
const GRADINI = 7, PEDATA = 0.3;
const M = 1/4;

/** Chi ascolta: file ad arco davanti al podio, a posti sfalsati [regia]. */
export const ASCOLTANO = (() => {
  const out = [];
  [[4.4, 7, 0.95], [5.9, 9, 0.92], [7.5, 10, 0.85]].forEach(([r, n, apre], fila) => {
    for(let i = 0; i < n; i++){
      const k = fila * 20 + i;
      const a = (n > 1 ? i / (n - 1) * 2 - 1 : 0) * apre + (caso(k) - 0.5) * 0.12, rr = r + (caso(k + 60) - 0.5) * 0.7;
      const x = Math.cos(a) * rr, z = Math.sin(a) * rr;
      out.push({ x:PODIO.x + x * M, z:PODIO.z + z * M, verso:[-x, -z] });
    }
  });
  return out;
})();

/** Dove non si passa, nel formato di MURI_INTERNI (app.js). */
export function collisioniPodio(){
  const { x, z, w, d } = PODIO, x0 = x - (w/2 + GRADINI * PEDATA) * M, x1 = x + w/2 * M, z0 = z - d/2 * M, z1 = z + d/2 * M;
  return { x0, z0, x1, z1, rects:[{ x0:x - w/2 * M, z0, x1, z1 }, { x0, z0:z - 0.8 * M, x1:x - w/2 * M, z1:z + 0.8 * M }] };
}

/** Quanto si apre la bocca, da 0 a 1: sillabe irregolari finché dura il discorso, chiusa nella pausa. */
export function bocca(t, fase){
  if(fase < 0.10 || fase > 0.75) return 0;
  const frase = Math.sin(t * 1.9) > -0.75 ? 1 : 0;
  return frase * Math.max(0, 0.55 * Math.abs(Math.sin(t * 8.3)) + 0.45 * Math.sin(t * 5.1 + 1.3 * Math.sin(t * 2.3)));
}

export function creaOratore(clip){
  const { x, z, w, d, h } = PODIO, out = [];
  const MARMO = 0xcfc6b4, BASE = 0xb8ad98;
  // nucleo, zoccolo e cornice; le lastre del rivestimento si leggono dai giunti
  out.push(pezzo(scatola(w, h, d), MARMO, 0, h/2, 0, { varia:0.03 }));
  out.push(pezzo(scatola(w + 0.24, 0.22, d + 0.24), BASE, 0, 0.11, 0, { varia:0.05 }));
  out.push(pezzo(scatola(w + 0.12, 0.07, d + 0.12), MARMO, 0, 0.255, 0));
  out.push(pezzo(scatola(w + 0.14, 0.07, d + 0.14), MARMO, 0, h - 0.13, 0));
  out.push(pezzo(scatola(w + 0.26, 0.10, d + 0.26), BASE, 0, h - 0.045, 0, { varia:0.04 }));
  for(let i = 0; i < 4; i++)
    out.push(pezzo(scatola(0.02, h - 0.50, d/4 - 0.07), MARMO, w/2 + 0.012, h/2 + 0.04, -d/2 + (i + 0.5) * d/4, { seme:i + 3, varia:0.07 }));
  for(const s of [-1, 1]) for(let i = 0; i < 2; i++)
    out.push(pezzo(scatola(w/2 - 0.07, h - 0.50, 0.02), MARMO, -w/2 + (i + 0.5) * w/2, h/2 + 0.04, s * (d/2 + 0.012), { seme:i + s * 5 + 20, varia:0.07 }));
  // la scala, dietro
  for(let i = 0; i < GRADINI; i++){
    const alto = h * (GRADINI - i) / (GRADINI + 1);
    out.push(pezzo(scatola(PEDATA, alto, 1.6), BASE, -w/2 - (i + 0.5) * PEDATA, alto/2, 0, { seme:40 + i }));
  }
  const mat = new MeshLambertMaterial({ vertexColors:true, clippingPlanes:clip, clipShadows:true });
  const podio = new Mesh(mergeGeometries(out), mat);
  podio.castShadow = podio.receiveShadow = true;
  const gruppo = new Group();
  gruppo.position.set(x, 0, z); gruppo.scale.setScalar(M); gruppo.add(podio);
  const chi = creaProtagonista({ url:magistratoUrl, scala:M, verso:Math.PI/2, clip, bocca,
    posto:[x + (w/2 - 0.75) * M, (h + 0.005) * M, z] });
  return {
    id:'oratore', sala:{ gruppo, ombre:[podio], epoca(){} }, gruppi:[gruppo, chi.gruppo],
    update(dt, t, p, vigilia){ chi.update(dt, p.x, p.y, p.z, vigilia); return 0; },
    /** quanto si sente il brusio di chi ascolta, da 0 a 1 */
    folla: p => Math.max(0, 1 - Math.hypot(p.x - x - 1.2, p.z - z) / 9),
    stato: () => ({ x, z, persone:[chi.stato], visibile:chi.gruppo.visible, fase:chi.fase })
  };
}
