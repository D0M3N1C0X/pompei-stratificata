/* =====================================================================
   L'ACCONCIATURA, nella Casa dei Vettii

   Che cosa viene dalle fonti (voce «Casa dei Vettii», it.wikipedia.org):
   · sul lato nord del peristilio c'è un quartiere identificato per tradizione
     come gineceo, attorno a un giardino porticato (S) su cui si aprono il
     triclinio T e il cubicolo U; tutti hanno il pavimento in malta
   · il cubicolo U ha lo zoccolo bianco e giallo e le pareti a fondo bianco,
     divise in scomparti da sottili linee rosse; al centro, amorini e figure
     volanti, che qui non sono riprodotti
   · nella casa, al piano di sopra, fu trovato fra l'altro uno specchio
   La stanza è la più piccola delle due che la pianta di Mau disegna a levante
   del giardino: 4 × 2,6 m.

   Che cosa è [ipotesi]: che la scena si svolgesse qui, il numero e le misure
   degli scomparti, gli arredi e gli oggetti da toeletta, di forme comuni nel
   I secolo. Le due donne non sono persone note.

   Metri, nella pianta della casa: x verso est, z verso sud.
   ===================================================================== */
import { CylinderGeometry, Group, Mesh, MeshStandardMaterial, SphereGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { pezzo, scatola, tornio } from './pezzi.js';
import { creaProtagonista } from './protagonisti.js';
import matronaUrl from '../assets/protagonisti/matrona.glb?url';
import ancellaUrl from '../assets/protagonisti/ancella.glb?url';

const M = 1/4;                                      // unità della scena per metro
export const STANZA = { x0:15.75, z0:3.25, x1:19.75, z1:6.0 };
/* Guardano il giardinetto, a ponente. Le due figure hanno la stessa origine
   che in Blender (strumenti/blender/protagonisti.py): il bacino di chi è
   seduta sta 36 cm dietro il suo punto, l'ancella 86 cm (DISTACCO). */
export const MATRONA = { x:16.85, z:4.62 };
export const ANCELLA = { x:MATRONA.x + 0.86, z:MATRONA.z + 0.04 };
export const SGABELLO = { x:MATRONA.x + 0.40, z:MATRONA.z, h:0.435, r:0.20 };
const TAVOLO = { x:17.05, z:3.66, h:0.66 }, CASSA = { x:18.75, z:3.60, w:1.1, d:0.5, h:0.52 }, LUME = { x:18.95, z:5.70, h:1.18 };
const VERSO = -Math.PI/2;

/** Dove non si passa, in metri nella pianta. */
export const INGOMBRI = [
  [MATRONA.x - 0.18, MATRONA.z - 0.28, ANCELLA.x + 0.22, MATRONA.z + 0.28],
  [TAVOLO.x - 0.27, TAVOLO.z - 0.27, TAVOLO.x + 0.27, TAVOLO.z + 0.27],
  [CASSA.x - CASSA.w/2, CASSA.z - CASSA.d/2, CASSA.x + CASSA.w/2, CASSA.z + CASSA.d/2],
  [LUME.x - 0.14, LUME.z - 0.14, LUME.x + 0.14, LUME.z + 0.14]
];
/** Gli stessi nella scena, da aggiungere ai muri della casa (MURI_INTERNI, app.js). */
export function collisioniGineceo({ x0, z0 }){
  return INGOMBRI.map(([a, b, c, d]) => ({ x0:x0 + a*M, z0:z0 + b*M, x1:x0 + c*M, z1:z0 + d*M }));
}

/* Le facce dei muri che guardano dentro, dalla pianta: [x0, z0, x1, z1, verso
   dell'interno]. A ponente l'apertura sul giardino, a sud-ovest la porta fra
   le due stanze. */
const FACCE = [
  [15.75, 3.5, 16.5, 3.5, 0, 1], [16.5, 3.25, 19.5, 3.25, 0, 1], [16.5, 3.25, 16.5, 3.5, 1, 0], [19.5, 3.25, 19.5, 3.5, -1, 0], [19.45, 3.5, 19.75, 3.5, 0, 1],
  [19.75, 3.5, 19.75, 6.0, -1, 0], [17.25, 6.0, 19.75, 6.0, 0, -1], [15.75, 5.5, 15.75, 6.0, 1, 0]
];
/** Le pareti di U: zoccolo bianco e giallo, fondo bianco, linee rosse sottili. */
export function pareti(){
  const out = [], BIANCO = 0xe9e2d0, GIALLO = 0xcf9f3c, ROSSO = 0x8f3226;
  let seme = 0;
  const lastra = (f, a, b, y0, y1, sporge, colore, varia) => {        // da a a b lungo la faccia, in metri
    const [x0, z0, x1, z1, nx, nz] = f, L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L, m = (a + b) / 2;
    out.push(pezzo(scatola(Math.abs(ux) * (b - a) + Math.abs(nx) * 0.02, y1 - y0, Math.abs(uz) * (b - a) + Math.abs(nz) * 0.02), colore,
      x0 + ux * m + nx * sporge, (y0 + y1) / 2, z0 + uz * m + nz * sporge, { seme:++seme, varia }));
  };
  for(const f of FACCE){
    const L = Math.hypot(f[2] - f[0], f[3] - f[1]), n = Math.max(1, Math.round(L / 0.95)), w = L / n;
    for(let i = 0; i < n; i++){
      const a = i * w, b = a + w;
      lastra(f, a, b, 0, 0.95, 0.036, i % 2 ? GIALLO : BIANCO, 0.05);
      lastra(f, a, b, 0.95, 3.95, 0.036, BIANCO, 0.03);
      if(L < 0.4) continue;
      for(const y of [0.95, 1.08, 2.62, 2.75, 3.80]) lastra(f, a, b, y, y + 0.016, 0.042, ROSSO, 0.04);
      for(const [y0, y1] of [[1.08, 2.62], [2.75, 3.80]]) for(const q of [a + 0.07, b - 0.07]) lastra(f, q - 0.008, q + 0.008, y0, y1, 0.042, ROSSO, 0.04);
    }
  }
  return out;
}

function arredi(){
  const out = [], LEGNO = 0x6d4a2e, SCURO = 0x4f3522, BRONZO = 0x8d6a35, VETRO = 0x7fa8a0, ALABASTRO = 0xe2d6bd, OSSO = 0xddd0ad;
  // lo sgabello: quattro gambe tornite, le traverse, un cuscino
  const { x, z, h, r } = SGABELLO, gamba = [[.026, 0], [.018, .03], [.026, .09], [.016, .14], [.028, .24], [.018, .30], [.024, h - .06]];
  for(const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) out.push(pezzo(tornio(gamba, 10), LEGNO, x + a * r * 0.72, 0, z + b * r * 0.72, { seme:a + b * 2 }));
  out.push(pezzo(scatola(r * 1.9, 0.035, r * 1.9), LEGNO, x, h - 0.058, z));
  out.push(pezzo(tornio([[0, -.02], [r * .96, -.02], [r * 1.02, 0], [r * .96, .02], [0, .024]], 24), 0x3f5a6b, x, h - 0.022, z));
  // il tavolino a tre gambe e gli oggetti da toeletta
  const t = TAVOLO;
  out.push(pezzo(new CylinderGeometry(0.25, 0.25, 0.028, 28), LEGNO, t.x, t.h, t.z));
  for(let i = 0; i < 3; i++){ const a = i * 2.094 + 0.4; out.push(pezzo(tornio([[.016, 0], [.024, .05], [.014, .12], [.020, .34], [.013, .46], [.022, t.h - .014]], 10), SCURO, t.x + Math.cos(a) * 0.17, 0, t.z + Math.sin(a) * 0.17)); }
  const su = t.h + 0.014, posa = (g, c, dx, dz, dy = 0, o) => out.push(pezzo(g, c, t.x + dx, su + dy, t.z + dz, o));
  const balsamario = [[0, 0], [.018, .002], [.022, .018], [.012, .040], [.007, .055], [.007, .085], [.012, .090], [.008, .089]];
  posa(tornio(balsamario, 14), VETRO, -0.11, 0.05); posa(tornio(balsamario.map(([a, b]) => [a * 0.85, b * 1.25]), 14), 0x9a7f4a, -0.07, 0.11);
  posa(tornio([[0, 0], [.020, .003], [.027, .03], [.023, .075], [.012, .095], [.026, .102], [.010, .101]], 16), ALABASTRO, -0.02, -0.12);
  posa(tornio([[0, 0], [.040, 0], [.044, .006], [.044, .045], [.047, .048], [.040, .062], [.006, .070], [.008, .080], [0, .084]], 20), OSSO, 0.10, 0.09);
  posa(tornio([[0, .003], [.030, 0], [.052, .016], [.055, .018], [.050, .017], [0, .006]], 20), BRONZO, 0.09, -0.07);
  for(let i = 0; i < 4; i++) posa(new CylinderGeometry(0.0022, 0.0012, 0.105, 5).rotateX(Math.PI/2), OSSO, 0.005 + i * 0.013, 0.02, 0.003, { ry:0.25 + i * 0.11, seme:i });   // gli spilloni per i capelli
  // la cassa, con le borchie
  const k = CASSA;
  out.push(pezzo(scatola(k.w, k.h - 0.10, k.d), LEGNO, k.x, k.h/2, k.z), pezzo(scatola(k.w + 0.05, 0.05, k.d + 0.05), SCURO, k.x, k.h + 0.01, k.z));
  for(const a of [-1, 1]) for(const b of [-1, 1]) out.push(pezzo(scatola(0.07, 0.10, 0.07), SCURO, k.x + a * (k.w/2 - 0.06), 0.05, k.z + b * (k.d/2 - 0.06)));
  for(let i = 0; i < 6; i++) for(const y of [0.14, 0.40]) out.push(pezzo(new SphereGeometry(0.014, 6, 4), BRONZO, k.x - k.w/2 + 0.10 + i * (k.w - 0.20) / 5, y, k.z + k.d/2));
  // il candelabro di bronzo con la lucerna
  const l = LUME;
  for(let i = 0; i < 3; i++){ const a = i * 2.094; out.push(pezzo(scatola(0.15, 0.018, 0.022), BRONZO, l.x + Math.cos(a) * 0.07, 0.02, l.z - Math.sin(a) * 0.07, { ry:a })); }
  out.push(pezzo(tornio([[.012, 0], [.010, .10], [.014, .12], [.009, .16], [.009, l.h - .07], [.018, l.h - .04], [.055, l.h - .015], [.058, l.h], [0, l.h]], 14), BRONZO, l.x, 0, l.z));
  out.push(pezzo(tornio([[0, 0], [.034, .002], [.040, .016], [.030, .028], [.008, .024], [0, .024]], 16), 0xa8623e, l.x, l.h, l.z), pezzo(scatola(0.05, 0.016, 0.022), 0xa8623e, l.x - 0.05, l.h + 0.014, l.z));
  return mergeGeometries([...out, ...pareti()]);
}

/** @param {{x0:number, z0:number}} casa l'angolo della casa nella scena */
export function creaGineceo(casa, clip){
  const gruppo = new Group(); gruppo.name = 'gineceo';
  gruppo.position.set(casa.x0, 0, casa.z0); gruppo.scale.setScalar(M);
  const mobili = new Mesh(arredi(), new MeshStandardMaterial({ vertexColors:true, roughness:0.75, metalness:0, clippingPlanes:clip, clipShadows:true }));
  mobili.castShadow = mobili.receiveShadow = true; gruppo.add(mobili); mobili.visible = false;
  // un orologio solo: il pettine e la testa che cede devono andare insieme
  let ora = 0, qui = false; const orologio = () => ora;
  const crea = (url, p, sguardo) => creaProtagonista({ url, scala:M, verso:VERSO, clip, orologio, sguardo, chiaro:0.16, posto:[casa.x0 + p.x*M, 0.008, casa.z0 + p.z*M] });
  const persone = [crea(matronaUrl, MATRONA, 0.35), crea(ancellaUrl, ANCELLA, 0.8)];
  return {
    id:'gineceo', sala:{ gruppo, ombre:[mobili], epoca(i){ qui = i === 0; } }, gruppi:[gruppo, ...persone.map(p => p.gruppo)],
    update(dt, t, p, vigilia){
      ora += dt; mobili.visible = qui && Math.hypot(p.x - persone[0].gruppo.position.x, p.y, p.z - persone[0].gruppo.position.z) < 14;
      for(const chi of persone) chi.update(dt, p.x, p.y, p.z, vigilia);
      return 0;
    },
    stato: () => ({ x:persone[0].gruppo.position.x, z:persone[0].gruppo.position.z, persone:persone.map(p => p.stato), visibile:persone.every(p => p.gruppo.visible), fase:persone[0].fase })
  };
}
