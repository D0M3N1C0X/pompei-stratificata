/* =====================================================================
   L'OFFICINA DI VERO, FABBRO (I.6.3)

   Che cosa viene dalle fonti (scavo 1911-1912; schede e fotografie su
   pompeiiinpictures.com, I.6.3; Notizie degli Scavi 1912, p. 141, e 1914,
   p. 154):
   · una bottega aperta sulla strada, con la scala lungo la parete a ponente
   · uno zoccolo alto in cocciopesto, a riquadri, con fasce nere e linee
     rosse che seguono la scala
   · il pavimento di cocciopesto con tessere di marmo di più colori
   · la stanza dietro, con una finestra sull'atrio della casa accanto
   · la groma: lo strumento degli agrimensori fu trovato qui

   Che cosa è [ipotesi]: tutte le misure; la fucina, il mantice, l'incudine,
   il secchio e gli attrezzi, che le fonti lette non descrivono; la groma
   montata, in piedi nella stanza dietro. Le scintille sono [regia].

   Metri, nella griglia del lotto: x verso est, z verso sud, dalla strada.
   ===================================================================== */
import { BufferAttribute, BufferGeometry, ConeGeometry, CylinderGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, Points, PointsMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { caso, pezzo, rivesti, scatola, tornio } from './pezzi.js';

export const LOTTO = { w: 8, d: 12 };
const M = 0.4, W = LOTTO.w, D = LOTTO.d;
const APERTURA = [1.7, 6.7], FONDO = 7.4, PORTA = [3.0, 4.2];
export const FABBRO = { x: 4.7, z: 4.4 };
// il ferro sta 50 cm davanti a lui (strumenti/blender/protagonisti.py, FERRO)
export const INCUDINE = { x: 4.74, z: 3.90, y: 0.788 };
const FUCINA = { x0: 6.1, x1: W - M, z0: 4.3, z1: 6.1, h: 0.80 };
const SCALA = { x0: M, x1: 1.35, z0: 1.9, z1: 6.4 };
/** Gli istanti dei colpi, in frazione del gesto (gli stessi di martella()): tre, il ferro si gira, altri due. */
const GESTO = 8, DURA = 0.45;                                // secondi: tutto il gesto; il volo delle scintille
export const COLPI = [0.5, 1.3, 2.1, 4.3, 5.1].map(s => s / GESTO);

export const MURI = [
  [0, 0, APERTURA[0], M], [APERTURA[1], 0, W, M],
  [0, M, M, D - M], [W - M, M, W, D - M], [0, D - M, W, D],
  [M, FONDO, PORTA[0], FONDO + M], [PORTA[1], FONDO, W - M, FONDO + M]
];
export const TETTI = [[-0.3, -0.3, 8.3, 3.1], [-0.3, 3.1, 8.3, 6.2], [-0.3, 6.2, 8.3, 9.2], [-0.3, 9.2, 8.3, 12.3]];
export const INGOMBRI = [
  ...MURI,
  [SCALA.x0, SCALA.z0, SCALA.x1, SCALA.z1],
  [FUCINA.x0 - 0.75, FUCINA.z0, FUCINA.x1, FUCINA.z1],            // con il mantice
  [INCUDINE.x - 0.32, INCUDINE.z - 0.25, INCUDINE.x + 0.32, INCUDINE.z + 0.25],
  [FABBRO.x - 0.25, FABBRO.z - 0.2, FABBRO.x + 0.25, FABBRO.z + 0.25],
  [5.85, 2.6, 6.45, 3.2],                                         // il secchio
  [M, 10.6, 3.4, D - M]                                           // il banco nella stanza dietro
];

const COCCIO = 0xa4684e, INTONACO = 0xc9b48e, NERO = 0x2a2523, ROSSO = 0x8e2f22, LEGNO = 0x6b4b32, FERRO = 0x4a4744, BRONZO = 0x8a6a3a, PIETRA = 0x857c6e;
const MARMI = [0xe4ded2, 0xb9a36c, 0x8c5a56, 0x6f7f74, 0x8f8f92];

/**
 * @param {number} x0 angolo nord-ovest del lotto, in unità della scena
 * @param {number} z0
 * @param {number} scala unità della scena per metro
 */
export function creaOfficina(x0, z0, scala, clip){
  const gruppo = new Group(); gruppo.position.set(x0, 0, z0); gruppo.scale.setScalar(scala); gruppo.name = 'officina';
  const fermi = [], vivo = [];
  // il pavimento di cocciopesto e le tessere di marmo, in file sfalsate
  for(let i = 0; i < 4; i++) for(let j = 0; j < 6; j++) fermi.push(pezzo(scatola((W - 2*M) / 4, 0.02, (D - M) / 6), 0x96604a, M + (i + 0.5) * (W - 2*M) / 4, 0, (j + 0.5) * (D - M) / 6, { seme: 800 + i * 7 + j, varia: 0.05 }));
  for(let i = 0; i < 11; i++) for(let j = 0; j < 11; j++){
    const k = i * 11 + j, x = 1.75 + (i + (j % 2) * 0.5) * 0.46, z = 0.7 + j * 0.6;
    if(x > W - M - 0.1 || caso(k) < 0.15) continue;
    fermi.push(pezzo(scatola(0.07 + caso(k + 3) * 0.08, 0.026, 0.07 + caso(k + 9) * 0.08), MARMI[Math.floor(caso(k + 5) * 5)], x, 0, z, { ry: caso(k + 1) * 3, seme: k, varia: 0.06 }));
  }
  const dentro = (x, z) => x > M && x < W - M && z > 0.1 && z < D - M;
  rivesti(fermi, MURI, dentro, { intonaco: INTONACO, zoccolo: COCCIO, alto: 1.5 });
  // i riquadri sullo zoccolo, a levante e a ponente; a ponente le fasce salgono con la scala
  const lato = x => (l, h, z, y, colore, rx = 0) => {
    const g = scatola(0.012, h, l); g.rotateX(rx); fermi.push(pezzo(g, colore, x, y, z, { varia: 0.04, seme: z + y }));
  };
  const est = lato(W - M - 0.035), ovest = lato(M + 0.035);
  for(const [f, y0, y1] of [[est, 0.02, 1.5], [ovest, 0.02, 1.5]]){
    f(6.9, 0.10, 3.9, y1 - 0.02, NERO); f(6.9, 0.02, 3.9, y1 + 0.05, ROSSO); f(6.9, 0.10, 3.9, y0 + 0.10, NERO);
    for(let z = 0.6; z < 7.3; z += 1.32) f(0.07, 1.4, z, 0.76, NERO);
  }
  const pend = Math.atan2(2.4, SCALA.z1 - SCALA.z0), lung = Math.hypot(2.4, SCALA.z1 - SCALA.z0), mz = (SCALA.z0 + SCALA.z1) / 2;
  ovest(lung, 0.10, mz, 2.15, NERO, -pend); ovest(lung, 0.02, mz, 2.24, ROSSO, -pend);
  // la scala: i primi gradini in muratura, poi in legno
  for(let i = 0; i < 12; i++){
    const h = 0.2 * (i + 1), z = SCALA.z0 + (i + 0.5) * (SCALA.z1 - SCALA.z0) / 12, mur = i < 4;
    fermi.push(pezzo(scatola(SCALA.x1 - SCALA.x0, mur ? h : 0.06, 0.38), mur ? PIETRA : LEGNO, (SCALA.x0 + SCALA.x1) / 2, mur ? h / 2 : h - 0.03, z, { seme: 830 + i }));
  }
  const trave = scatola(0.07, 0.22, lung * 0.68); trave.rotateX(-pend); fermi.push(pezzo(trave, LEGNO, SCALA.x1 - 0.02, 1.52, SCALA.z0 + (SCALA.z1 - SCALA.z0) * 0.665, { seme: 850 }));

  // la fucina: il piano di muratura con la buca dei carboni e la cappa
  const F = FUCINA, fx = (F.x0 + F.x1) / 2, fz = (F.z0 + F.z1) / 2;
  fermi.push(pezzo(scatola(F.x1 - F.x0, F.h, F.z1 - F.z0), PIETRA, fx, F.h / 2, fz, { seme: 860 }));
  for(const [a, b, w, d] of [[fx, F.z0 + 0.12, F.x1 - F.x0, 0.24], [fx, F.z1 - 0.12, F.x1 - F.x0, 0.24], [F.x0 + 0.11, fz, 0.22, F.z1 - F.z0 - 0.48], [F.x1 - 0.12, fz, 0.24, F.z1 - F.z0 - 0.48]]) fermi.push(pezzo(scatola(w, 0.16, d), 0x6e5a4c, a, F.h + 0.08, b, { seme: 861 + a + b }));
  const cappa = new CylinderGeometry(0.34, 1.12, 1.1, 4, 1, true); cappa.rotateY(Math.PI / 4); fermi.push(pezzo(cappa, 0x5c4d42, fx + 0.05, 2.45, fz, { seme: 865 }));
  fermi.push(pezzo(scatola(0.48, 1.0, 0.48), 0x5c4d42, fx + 0.05, 3.45, fz, { seme: 866 }));
  for(let i = 0; i < 46; i++) vivo.push(pezzo(scatola(0.09, 0.07, 0.09), 0x1d1a19, F.x0 + 0.28 + caso(i) * 0.9, F.h + 0.06 + caso(i + 60) * 0.06, F.z0 + 0.32 + caso(i + 30) * 1.15, { ry: i, rz: caso(i + 9), seme: 870 + i, varia: 0.3 }));
  // il mantice, dalla parte del fabbro
  const mz2 = fz + 0.25, soffietto = new ConeGeometry(0.30, 0.78, 14); soffietto.scale(1, 1, 0.55); soffietto.rotateZ(-Math.PI / 2);
  vivo.push(pezzo(soffietto, 0x5d3d28, F.x0 - 0.30, F.h + 0.05, mz2, { seme: 920 }));
  vivo.push(pezzo(scatola(0.10, 0.76, 0.34), LEGNO, F.x0 - 0.45, 0.38, mz2, { seme: 922 }));
  // l'incudine sul ceppo
  const I = INCUDINE;
  vivo.push(pezzo(tornio([[0, 0], [0.27, 0], [0.25, 0.1], [0.24, 0.52], [0, 0.52]], 14), 0x5f4632, I.x, 0, I.z, { seme: 930 }));
  vivo.push(pezzo(scatola(0.20, 0.10, 0.16), FERRO, I.x, 0.57, I.z, { seme: 931 }), pezzo(scatola(0.34, I.y - 0.62, 0.15), FERRO, I.x, (I.y + 0.62) / 2, I.z, { seme: 932 }));
  const corno = new ConeGeometry(0.07, 0.24, 12); corno.rotateZ(Math.PI / 2); vivo.push(pezzo(corno, FERRO, I.x - 0.28, I.y - 0.08, I.z, { seme: 933 }));
  // il secchio dell'acqua per temprare
  vivo.push(pezzo(tornio([[0.20, 0], [0.24, 0.42], [0.225, 0.42], [0.19, 0.03]], 20), LEGNO, 6.15, 0, 2.9, { seme: 935 }), pezzo(new CylinderGeometry(0.215, 0.215, 0.01, 20), 0x31403f, 6.15, 0.35, 2.9, { seme: 936, varia: 0.02 }));
  for(const y of [0.08, 0.33]) vivo.push(pezzo(tornio([[0.205 + y * 0.095, y], [0.215 + y * 0.095, y], [0.217 + y * 0.095, y + 0.035], [0.207 + y * 0.095, y + 0.035]], 20), FERRO, 6.15, 0, 2.9, { seme: 937 }));
  // gli attrezzi appesi a levante: tenaglie, martelli, una falce
  vivo.push(pezzo(scatola(0.05, 0.07, 2.2), LEGNO, W - M - 0.06, 2.05, 2.5, { seme: 940 }));
  for(let i = 0; i < 7; i++){
    const z = 1.55 + i * 0.31, x = W - M - 0.10;
    if(i % 3 === 0) for(const s of [-1, 1]){ const g = scatola(0.02, 0.55, 0.018); g.rotateX(s * 0.07); vivo.push(pezzo(g, FERRO, x, 1.80, z + s * 0.02, { seme: 941 + i })); }
    else if(i % 3 === 1) vivo.push(pezzo(scatola(0.03, 0.42, 0.03), 0x7d5a3c, x, 1.84, z, { seme: 950 + i }), pezzo(scatola(0.06, 0.07, 0.17), FERRO, x, 1.62, z, { seme: 951 + i }));
    else for(let k = 0; k < 9; k++){ const a = k * 0.32, g = scatola(0.015, 0.035, 0.085); g.rotateX(-a); vivo.push(pezzo(g, FERRO, x, 1.68 + 0.17 * Math.sin(a), z - 0.17 * Math.cos(a) + 0.05, { seme: 960 + k })); }
  }
  // la stanza dietro: il banco con i lavori finiti e la groma
  vivo.push(pezzo(scatola(2.9, 0.08, 0.8), LEGNO, 1.9, 0.86, 11.15, { seme: 970 }));
  for(const x of [0.6, 1.9, 3.2]) for(const z of [10.85, 11.45]) vivo.push(pezzo(scatola(0.09, 0.82, 0.09), LEGNO, x, 0.41, z, { seme: 971 + x + z }));
  for(let i = 0; i < 6; i++) vivo.push(i % 2 ? pezzo(tornio([[0.02, 0], [0.09, 0], [0.11, 0.07], [0.09, 0.16], [0.05, 0.20], [0.06, 0.24], [0.03, 0.23]], 16), BRONZO, 0.8 + i * 0.44, 0.90, 11.1, { seme: 980 + i }) : pezzo(scatola(0.30, 0.03, 0.05), FERRO, 0.8 + i * 0.44, 0.915, 11.0, { ry: 0.4 * i, seme: 980 + i }));
  const G = { x: 6.0, z: 10.2 };
  vivo.push(pezzo(new CylinderGeometry(0.018, 0.022, 2.0, 10), LEGNO, G.x, 1.0, G.z, { seme: 990 }), pezzo(scatola(0.24, 0.025, 0.03), BRONZO, G.x + 0.11, 2.01, G.z, { seme: 991 }));
  for(const r of [0, Math.PI / 2]) vivo.push(pezzo(scatola(0.92, 0.025, 0.045), BRONZO, G.x + 0.22, 2.045, G.z, { ry: r + 0.4, seme: 992 + r }));
  for(let k = 0; k < 4; k++){
    const a = k * Math.PI / 2 + 0.4, x = G.x + 0.22 + 0.44 * Math.cos(a), z = G.z - 0.44 * Math.sin(a), piombo = new ConeGeometry(0.022, 0.08, 10); piombo.rotateX(Math.PI);
    vivo.push(pezzo(new CylinderGeometry(0.003, 0.003, 0.85, 5), 0xcfc4ac, x, 1.61, z, { seme: 994 + k }), pezzo(piombo, BRONZO, x, 1.15, z, { seme: 998 + k }));
  }

  const mat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.88, metalness: 0, side: DoubleSide, clippingPlanes: clip, clipShadows: true });
  const mesh = lista => { const m = new Mesh(mergeGeometries(lista), mat); m.castShadow = m.receiveShadow = true; return m; };
  const muri = mesh(fermi), cose = mesh(vivo);
  // i carboni accesi e il chiarore sul fondo della cappa
  const matBrace = new MeshBasicMaterial({ color: 0xff6a1e, clippingPlanes: clip });
  const braci = [scatola(0.62, 0.05, 0.62).toNonIndexed().translate(F.x0 + 0.62, F.h + 0.085, fz)];
  for(let i = 0; i < 14; i++) braci.push(scatola(0.08, 0.07, 0.08).toNonIndexed().rotateY(i).translate(F.x0 + 0.40 + caso(i + 80) * 0.46, F.h + 0.13, fz - 0.24 + caso(i + 90) * 0.48));
  const brace = new Mesh(mergeGeometries(braci), matBrace);
  // le scintille: partono dall'incudine a ogni colpo
  const N = 26, pos = new Float32Array(N * 3), gs = new BufferGeometry(); gs.setAttribute('position', new BufferAttribute(pos, 3));
  const matS = new PointsMaterial({ color: 0xffb050, size: 0.022 * scala, transparent: true, depthWrite: false, clippingPlanes: clip });
  const scintille = new Points(gs, matS); scintille.position.set(I.x, I.y + 0.02, I.z); scintille.frustumCulled = false; scintille.visible = false;
  gruppo.add(muri, cose, brace, scintille);
  let prima = 0;

  return {
    gruppo, ombre: [muri, cose],
    epoca(i){ cose.visible = brace.visible = i === 0; scintille.visible = false; },
    /** @returns {boolean} se in questo momento il martello ha colpito il ferro */
    update(t, fase, ceLui){
      if(!ceLui || !brace.visible){ scintille.visible = false; return false; }
      const k = 0.86 + 0.10 * Math.sin(t * 5.1) + 0.05 * Math.sin(t * 13.7);
      matBrace.color.setRGB(1.0 * k, 0.30 * k, 0.06 * k);
      const s = scintilla(fase);
      scintille.visible = s !== null;
      if(s){
        for(let i = 0; i < N; i++){
          const a = caso(i + s.colpo * 40) * 6.283, v = 0.7 + caso(i + 200) * 1.5, su = 0.5 + caso(i + 300) * 1.6;
          pos[i*3] = Math.cos(a) * v * s.t; pos[i*3+1] = Math.max(-0.7, su * s.t - 4.9 * s.t * s.t); pos[i*3+2] = Math.sin(a) * v * s.t;
        }
        gs.attributes.position.needsUpdate = true; matS.opacity = 1 - s.t / DURA;
      }
      const colpo = COLPI.some(c => prima < c && fase >= c && fase - prima < 0.2);
      prima = fase; return colpo;
    }
  };
}

/** Le scintille a una certa fase del gesto: quale colpo e da quanti secondi. */
export function scintilla(fase){
  for(const [colpo, c] of COLPI.entries()){ const t = (fase - c) * GESTO; if(t >= 0 && t < DURA) return { colpo, t }; }
  return null;
}
