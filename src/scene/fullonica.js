/* =====================================================================
   LA FULLONICA DI STEFANO (I.6.7)

   Che cosa viene dalle fonti (scavi 1912-1914; pannello del Parco, schede e
   fotografie su pompeiiinpictures.com, I.6.7; Della Corte 1965; Varone e
   Stefani 2009, pp. 57-62):
   · dal vestibolo si entra nell'atrio, dove la vasca dell'impluvio era stata
     trasformata in una vasca di lavaggio, sotto il compluvio
   · in fondo, oltre il giardino, grandi vasche in muratura a cui si sale con
     dei gradini; a levante di quella di mezzo, le vaschette per pestare i panni
   · il portico adattato ad asciugatoio
   · una pressa (torcular) per stirare e lucidare le stoffe

   Che cosa è [ipotesi]: tutte le misure; la pressa messa nell'atrio, che le
   fonti lette non dicono dove stesse; le vaschette più vicine alla porta, per
   vederle dalla strada, e il loro muretto basso davanti; i panni stesi, le giare, le stanze chiuse accanto al
   vestibolo. I colori dei panni sono [disegno].

   Metri, nella griglia del lotto: x verso est, z verso sud, dalla strada.
   ===================================================================== */
import { CylinderGeometry, DoubleSide, Group, Mesh, MeshStandardMaterial, PlaneGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { caso, parete, pezzo, rivesti, scatola, tornio } from './pezzi.js';

export const LOTTO = { w: 8, d: 20 };
const M = 0.4, W = LOTTO.w, D = LOTTO.d;
const VEST = { x0: 2.9, x1: 5.1, z1: 3.4 };                  // il vestibolo
const ATRIO = 11.4;                                          // dove finisce l'atrio
const PASSO = [4.8, 7.0];                                    // dall'atrio al giardino
const VASCA = { x0: 2.6, x1: 5.2, z0: 6.0, z1: 8.4, h: 0.62 };
const RISCIACQUO = [[M, 2.75], [2.75, 5.15], [5.15, W - M]]; // le tre vasche in fondo
const FONDO = { z0: 16.6, z1: 19.2, h: 0.85 };
// le vaschette per pestare: due, contro il muro di levante
export const VASCHETTE = [[5.9, 13.1], [5.9, 14.26]];        // angolo; 1,3 × 1,16 con i muretti
const PIANO = 0.10, MURETTO = 1.08;
export const FULLONE = { x: 6.55, y: PIANO, z: 13.68 };
const PRESSA = { x: 6.55, z: 5.0 };

export const MURI = [
  [0, 0, VEST.x0, M], [VEST.x1, 0, W, M],
  [VEST.x0 - M, M, VEST.x0, VEST.z1], [VEST.x1, M, VEST.x1 + M, VEST.z1],
  [M, VEST.z1 - M, VEST.x0 - M, VEST.z1], [VEST.x1 + M, VEST.z1 - M, W - M, VEST.z1],
  [0, M, M, D - M], [W - M, M, W, D - M], [0, D - M, W, D],
  [M, ATRIO, PASSO[0], ATRIO + M], [PASSO[1], ATRIO, W - M, ATRIO + M]
];
// coperti il vestibolo e i lati dell'atrio; aperti il compluvio e il giardino
export const TETTI = [[-0.3, -0.3, 8.3, 5.6], [-0.3, 5.6, 2.3, 8.8], [5.5, 5.6, 8.3, 8.8], [-0.3, 8.8, 8.3, 12.1]];
const PILASTRI = [0.95, 2.65, 4.35].map(x => [x, 12.5]);        // del portico: il passaggio resta a levante
const GIARE = [[0.85, 9.4], [0.85, 10.2], [1.55, 10.75]];
export const INGOMBRI = [
  ...MURI,
  [M, M, VEST.x0 - M, VEST.z1 - M], [VEST.x1 + M, M, W - M, VEST.z1 - M],   // le stanze chiuse
  [VASCA.x0, VASCA.z0, VASCA.x1, VASCA.z1],
  [M, FONDO.z0, W - M, D - M],
  [5.9, 13.1, W - M, 15.6],
  [PRESSA.x - 0.75, PRESSA.z - 0.45, PRESSA.x + 0.75, PRESSA.z + 0.45],
  ...PILASTRI.map(([x, z]) => [x - 0.2, z - 0.2, x + 0.2, z + 0.2]),
  ...GIARE.map(([x, z]) => [x - 0.32, z - 0.32, x + 0.32, z + 0.32])
];

const COCCIO = 0xb08a72, LEGNO = 0x6b4b32, COTTO = 0xa8623e, PIETRA = 0x9a9488;
const PANNI = [0xe6dfcf, 0xd8cdb4, 0xb56a4a, 0xc9a24e, 0x7d8a96, 0xefe9dc, 0x9a5f6a];

// un panno su un'asta lungo x: scende dai due lati, con qualche piega
function panno(w, h, seme){
  const g = new PlaneGeometry(w, 1, 18, 14), P = g.attributes.position;
  for(let i = 0; i < P.count; i++){
    const x = P.getX(i), v = P.getY(i) * 2, lato = Math.sign(v) || 1, giu = Math.max(0, Math.abs(v) - 0.06);
    const onda = 0.028 * Math.sin(x * 9 + seme) * giu + 0.016 * Math.sin(x * 21 + seme * 2) * giu;
    P.setXYZ(i, x * (1 - 0.05 * giu), 0.03 - giu * h * (lato > 0 ? 1 : 0.86), lato * Math.min(0.035, Math.abs(v)) + onda);
  }
  g.computeVertexNormals(); return g;
}
// una vasca di muratura rivestita di cocciopesto, aperta sopra
function vasca(out, x0, z0, x1, z1, h, sp, fondo, seme, davanti = h){   // davanti: il lato a ponente
  const lati = [[x0, z0, x1, z0 + sp], [x0, z1 - sp, x1, z1], [x0, z0 + sp, x0 + sp, z1 - sp], [x1 - sp, z0 + sp, x1, z1 - sp]];
  lati.forEach(([a, b, c, d], i) => {
    const h_ = i === 2 ? davanti : h;
    out.push(pezzo(scatola(c - a, h_, d - b), COCCIO, (a + c) / 2, h_ / 2, (b + d) / 2, { seme: seme + i, varia: 0.08 }));
    out.push(pezzo(scatola(c - a + 0.03, 0.05, d - b + 0.03), PIETRA, (a + c) / 2, h_, (b + d) / 2, { seme: seme + 5 + i, varia: 0.08 }));
  });
  out.push(pezzo(scatola(x1 - x0 - 0.02, fondo, z1 - z0 - 0.02), COCCIO, (x0 + x1) / 2, fondo / 2, (z0 + z1) / 2, { seme: seme + 9 }));
}

/**
 * @param {number} x0 angolo nord-ovest del lotto, in unità della scena
 * @param {number} z0
 * @param {number} scala unità della scena per metro
 */
export function creaFullonica(x0, z0, scala, clip){
  const gruppo = new Group(); gruppo.position.set(x0, 0, z0); gruppo.scale.setScalar(scala); gruppo.name = 'fullonica';
  const pietra = [], vivo = [];                             // vivo: solo la vigilia
  // i pavimenti: cocciopesto dentro, terra nel giardino
  for(let i = 0; i < 4; i++) for(let j = 0; j < 10; j++){
    const z = (j + 0.5) * (D - M) / 10;
    pietra.push(pezzo(scatola((W - 2*M) / 4, 0.02, (D - M) / 10), z < ATRIO ? 0x9c7a62 : 0x86755c, M + (i + 0.5) * (W - 2*M) / 4, 0, z, { seme: 600 + i * 10 + j, varia: 0.05 }));
  }
  const dentro = (x, z) => x > M && x < W - M && z > 0.1 && z < D - M && (z > VEST.z1 || (x > VEST.x0 && x < VEST.x1));
  rivesti(pietra, MURI, dentro);
  pietra.push(pezzo(scatola(PASSO[1] - PASSO[0], 1.5, M), 0xcdbb98, (PASSO[0] + PASSO[1]) / 2, 3.2, ATRIO + M / 2, { seme: 720 }));
  parete(pietra, VEST.x0, VEST.x0, 0, M); parete(pietra, VEST.x1, VEST.x1, 0, M);

  vasca(pietra, VASCA.x0, VASCA.z0, VASCA.x1, VASCA.z1, VASCA.h, 0.26, 0.12, 20);
  RISCIACQUO.forEach(([a, b], i) => vasca(pietra, a, FONDO.z0, b + (i < 2 ? 0.2 : 0), FONDO.z1, FONDO.h + i * 0.06, 0.2, 0.2, 40 + i * 12));
  for(let i = 0; i < 3; i++) pietra.push(pezzo(scatola(1.2, 0.24 * (i + 1), 0.3), PIETRA, 1.5, 0.12 * (i + 1), FONDO.z0 - 0.75 + i * 0.3, { seme: 80 + i }));   // i gradini
  for(const [i, [x, z]] of VASCHETTE.entries()) vasca(pietra, x, z, x + 1.3, z + 1.16, MURETTO, 0.15, PIANO, 90 + i * 12, 0.42);
  PILASTRI.forEach(([x, z], i) => pietra.push(pezzo(scatola(0.36, 2.6, 0.36), 0xcdbb98, x, 1.3, z, { seme: 110 + i }), pezzo(scatola(0.46, 0.12, 0.46), PIETRA, x, 2.66, z, { seme: 114 + i }), pezzo(scatola(0.42, 0.14, 0.42), PIETRA, x, 0.07, z, { seme: 117 + i })));
  pietra.push(pezzo(scatola(4.3, 0.18, 0.24), 0x6b4b32, 2.55, 2.81, 12.5, { seme: 120 }));                   // l'architrave

  // la pressa: due montanti, la vite, il piano mobile sui panni piegati
  const { x: px, z: pz } = PRESSA;
  vivo.push(pezzo(scatola(1.5, 0.14, 0.8), LEGNO, px, 0.45, pz, { seme: 130 }), pezzo(scatola(1.5, 0.20, 0.22), LEGNO, px, 1.95, pz, { seme: 131 }), pezzo(scatola(1.05, 0.09, 0.7), LEGNO, px, 0.93, pz, { seme: 132 }));
  for(const l of [-1, 1]) vivo.push(pezzo(scatola(0.14, 2.05, 0.18), LEGNO, px + l * 0.67, 1.025, pz, { seme: 134 + l }));
  vivo.push(pezzo(new CylinderGeometry(0.06, 0.06, 1.05, 14), 0x7d5a3c, px, 1.5, pz, { seme: 137 }), pezzo(scatola(0.9, 0.06, 0.06), LEGNO, px, 1.30, pz, { ry: 0.5, seme: 138 }));
  for(let i = 0; i < 5; i++) vivo.push(pezzo(scatola(0.86 - caso(i) * 0.1, 0.066, 0.56), PANNI[(i * 2) % 7], px, 0.555 + i * 0.07, pz, { seme: 140 + i, varia: 0.04 }));
  // le giare
  GIARE.forEach(([x, z], i) => vivo.push(pezzo(tornio([[0, 0], [0.13, 0], [0.22, 0.2], [0.27, 0.42], [0.24, 0.62], [0.15, 0.72], [0.18, 0.78], [0.14, 0.77], [0.12, 0.7], [0, 0.6]], 22), COTTO, x, 0, z, { seme: 150 + i })));
  // le aste e i panni stesi ad asciugare
  for(const [i, z, y] of [[0, 13.2, 2.25], [1, 14.6, 2.35]]){
    vivo.push(pezzo(new CylinderGeometry(0.025, 0.025, 4.0, 8), LEGNO, 2.45, y, z, { rz: Math.PI / 2, seme: 160 + i }));
    for(const x of [0.55, 4.35]) vivo.push(pezzo(new CylinderGeometry(0.035, 0.045, y, 8), LEGNO, x, y / 2, z, { seme: 164 + x }));
    for(let j = 0; j < 3; j++) if(i + j !== 3) vivo.push(pezzo(panno(0.95, 0.85 + caso(170 + i * 4 + j) * 0.5, i * 5 + j), PANNI[(i * 3 + j) % 7], 1.15 + j * 1.13, y, z, { seme: 170 + i * 4 + j, varia: 0.04 }));
  }
  // i panni nelle vaschette e nella vasca
  for(const [i, [x, z]] of VASCHETTE.entries()) for(let j = 0; j < 6; j++) vivo.push(pezzo(tornio([[0, 0.07], [0.12, 0.05], [0.17, 0], [0, 0]], 12), PANNI[(i + j) % 3 ? 0 : 1], x + 0.35 + (j % 3) * 0.30, PIANO + 0.005, z + 0.38 + (j > 2 ? 0.38 : 0), { ry: j, seme: 190 + i * 6 + j, varia: 0.05 }));

  const mat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0, side: DoubleSide, clippingPlanes: clip, clipShadows: true });
  const mesh = lista => { const m = new Mesh(mergeGeometries(lista), mat); m.castShadow = m.receiveShadow = true; return m; };
  const fermi = mesh(pietra), cose = mesh(vivo);
  // l'acqua: ferma nelle vasche grandi, mossa dove si pesta
  const matAcqua = new MeshStandardMaterial({ color: 0x64746f, roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.72, clippingPlanes: clip });
  const piano = (a, b, c, d, y) => { const g = new PlaneGeometry(c - a, d - b); g.rotateX(-Math.PI / 2); g.translate((a + c) / 2, y, (b + d) / 2); return g; };
  const acque = new Mesh(mergeGeometries([piano(VASCA.x0 + 0.26, VASCA.z0 + 0.26, VASCA.x1 - 0.26, VASCA.z1 - 0.26, 0.45), ...RISCIACQUO.map(([a, b], i) => piano(a + 0.2, FONDO.z0 + 0.2, b, FONDO.z1 - 0.2, FONDO.h - 0.16 + i * 0.06)), piano(6.05, 14.41, 7.05, 15.27, 0.24)]), matAcqua);
  const pestata = new Mesh(new PlaneGeometry(1.0, 0.86, 10, 8).rotateX(-Math.PI / 2), matAcqua); pestata.position.set(FULLONE.x, 0.24, FULLONE.z);
  acque.receiveShadow = true;
  gruppo.add(fermi, cose, acque, pestata);
  const P = pestata.geometry.attributes.position;

  return {
    gruppo, ombre: [fermi, cose],
    epoca(i){ cose.visible = acque.visible = pestata.visible = i === 0; },
    update(t, fase, ceLui){
      if(!ceLui || !pestata.visible) return;
      const onda = 0.003 + 0.009 * pesta(fase);
      for(let i = 0; i < P.count; i++) P.setY(i, onda * Math.sin(P.getX(i) * 9 + t * 7) * Math.cos(P.getZ(i) * 11 - t * 7.4));
      P.needsUpdate = true; pestata.geometry.computeVertexNormals();
    }
  };
}

/** Quanto sta pestando, da 0 a 1: 6,8 secondi di lavoro, poi riprende fiato fino a 9,2 (come in pesta()). */
export function pesta(fase){
  const s = fase * 9.2;
  return Math.max(0, Math.min(1, s / 0.5, (7.4 - s) / 0.8));
}
