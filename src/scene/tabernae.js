/* =====================================================================
   LE BOTTEGHE LUNGO LE STRADE

   Dalle fonti (voci «Taberna», it. e en.wikipedia.org): una stanza sola ai
   lati dell'ingresso di casa, con una porta larga sulla strada; a volte un
   bancone, a volte un mezzanino di legno con la scala interna, che serviva
   da magazzino o da casa.

   Che cosa è [ipotesi]: dove stanno, le misure, che cosa vende ciascuna,
   le merci e il loro posto, quante sono chiuse, le porte di legno delle
   case. Nessuna di queste è una bottega nota: quelle con un nome e una fonte
   stanno in visitabili.js. Il bottegaio dietro il banco è [regia].

   I muri delle case del generatore sono fasce spesse 4 m: la stanza si
   scava lì dentro, e il resto della casa non cambia.

   Metri, nella griglia della bottega: x lungo la facciata, dal centro
   dell'apertura; z verso l'interno, dal filo della strada.
   ===================================================================== */
import { BatchedMesh, ConeGeometry, CylinderGeometry, DoubleSide, Group, MeshStandardMaterial, Object3D, SphereGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { caso, pezzo, scatola, tornio } from './pezzi.js';

const M = 1/4;                                    // unità della scena per metro
/** La stanza: metà apertura, metà larghezza, altezza dell'apertura, spessore della facciata, fondo. */
export const STANZA = { apre:1.2, mezza:1.45, alta:2.8, muro:0.35, fondo:3.7 };
/** Il bancone sulla soglia: resta un passaggio di un metro a destra. */
export const BANCO = { x0:-1.2, x1:0.15, z0:0.08, z1:0.62, h:0.95 };
const PORTA = { mezza:1, alta:3, fondo:1.1 };
export const TIPI = ['alimentari', 'stoffe', 'vasi', 'attrezzi', 'vino'];
export const VISTA = { mostra:14, nascondi:17, porte:45, merci:12 };  // unità; quante botteghe arredate insieme

/** La stessa sorte per la stessa posizione, senza toccare il generatore della città. */
const sorte = (x, z, k) => { const n = Math.sin(x*12.9898 + z*78.233 + k*37.719) * 43758.5453; return n - Math.floor(n); };

/* Lato della casa: 0 nord, 1 sud, 2 ovest, 3 est. Da metri della bottega a
   unità della scena, e il giro che porta z verso l'interno. */
export const GIRO = [0, Math.PI, Math.PI/2, -Math.PI/2];
const daLato = (o, bi, x, z) => bi === 0 ? [o[0] + x*M, o[1] + z*M] : bi === 1 ? [o[0] - x*M, o[1] - z*M]
  : bi === 2 ? [o[0] + z*M, o[1] - x*M] : [o[0] - z*M, o[1] + x*M];
function rettangolo(o, bi, a, b, c, d){
  const [x, z] = daLato(o, bi, a, b), [u, v] = daLato(o, bi, c, d);
  return [Math.min(x, u), Math.min(z, v), Math.max(x, u), Math.max(z, v)];
}

/** Quel che resta di un rettangolo [x0, z0, x1, z1] tolto un buco: al più quattro pezzi. */
export function sottrai(r, b){
  const x0 = Math.max(r[0], b[0]), z0 = Math.max(r[1], b[1]), x1 = Math.min(r[2], b[2]), z1 = Math.min(r[3], b[3]);
  if(x1 - x0 < 1e-6 || z1 - z0 < 1e-6) return [r];
  return [[r[0], r[1], r[2], z0], [r[0], z1, r[2], r[3]], [r[0], z0, x0, z1], [x1, z0, r[2], z1]]
    .filter(q => q[2] - q[0] > 1e-6 && q[3] - q[1] > 1e-6);
}
const scava = (pieni, buchi) => buchi.reduce((p, b) => p.flatMap(r => sottrai(r, b)), pieni);

/**
 * La porta e le botteghe di una casa del generatore, sul lato che dà sulla strada.
 * @param {number[]} casa x, z, larghezza, profondità
 * @param {number} bi il lato
 */
export function fronte(casa, bi){
  const [x, z, w, d] = casa, L = bi < 2 ? w : d, mezzo = L / 2;
  const punto = a => bi === 0 ? [x + a, z] : bi === 1 ? [x + a, z + d] : bi === 2 ? [x, z + a] : [x + w, z + a];
  const porta = { o:punto(mezzo), bi, socchiusa:sorte(x, z, 5) < 0.4 }, botteghe = [];
  if(L >= 3.2 && sorte(x, z, 1) < 0.6)
    for(const k of L >= 5 ? [1, 2] : [1]) for(const verso of [-1, 1]){
      const a = mezzo + verso * k * 0.85;
      if(a - 0.3 < 0.25 || a + 0.3 > L - 0.25) continue;
      const o = punto(a), n = Math.floor(sorte(o[0], o[1], 7) * TIPI.length);
      botteghe.push({ a, o, bi, tipo:TIPI[n], variante:sorte(o[0], o[1], 9) < 0.5 ? 0 : 1, chiusa:sorte(o[0], o[1], 11) < 0.16 });
    }
  return { porta, botteghe };
}

const S = STANZA;
const buchi = f => [
  rettangolo(f.porta.o, f.porta.bi, -PORTA.mezza, -0.1, PORTA.mezza, PORTA.fondo),
  ...f.botteghe.flatMap(b => b.chiusa ? [rettangolo(b.o, b.bi, -S.apre, -0.1, S.apre, 0.22)]
    : [rettangolo(b.o, b.bi, -S.apre, -0.1, S.apre, S.muro + 0.01), rettangolo(b.o, b.bi, -S.mezza, S.muro, S.mezza, S.fondo)])
];

/** Il pianterreno: la fascia dei muri spessa t, con la porta e le botteghe scavate. */
export function pianterreno(casa, f, t, block, tono, pietra){
  const [x, z, w, d] = casa;
  const fascia = [[x, z, x + w, z + t], [x, z + d - t, x + w, z + d], [x, z + t, x + t, z + d - t], [x + w - t, z + t, x + w, z + d - t]];
  const metti = (r, y, h, col) => block((r[0] + r[2]) / 2, y, (r[1] + r[3]) / 2, r[2] - r[0], h, r[3] - r[1], col);
  for(const r of scava(fascia, buchi(f))) metti(r, 0, 1, tono);
  // sopra le aperture il muro ricomincia, su un architrave
  const sopra = (o, bi, mezza, alta, fondo) => {
    metti(rettangolo(o, bi, -mezza, 0, mezza, fondo), alta*M + 0.05, 1 - alta*M - 0.05, tono);
    metti(rettangolo(o, bi, -mezza - 0.15, -0.04, mezza + 0.15, fondo - 0.01), alta*M, 0.05, pietra);
  };
  sopra(f.porta.o, f.porta.bi, PORTA.mezza, PORTA.alta, PORTA.fondo);
  for(const b of f.botteghe) sopra(b.o, b.bi, S.apre, S.alta, b.chiusa ? 0.22 : S.muro);
}

/** Bancone in muratura con il piano di marmo: resta anche dopo, vuoto. */
export function banconi(f, block, muratura, marmo){
  for(const b of f.botteghe) if(!b.chiusa) for(const [q, y, h, col] of [[0, 0, BANCO.h - 0.06, muratura], [0.03, BANCO.h - 0.06, 0.06, marmo]]){
    const r = rettangolo(b.o, b.bi, BANCO.x0, BANCO.z0 - q, BANCO.x1 + q, BANCO.z1 + q);
    block((r[0] + r[2]) / 2, y*M, (r[1] + r[3]) / 2, r[2] - r[0], h*M, r[3] - r[1], col);
  }
}

/** Gli ingombri degli arredi, in metri della bottega: lasciano libero il passaggio e il centro. */
export const INGOMBRI = [
  [BANCO.x0, BANCO.z0, BANCO.x1, BANCO.z1],
  [-S.mezza, S.fondo - 0.55, S.mezza, S.fondo],               // lo scaffale in fondo
  [-S.mezza, 1.75, -S.mezza + 0.5, S.fondo]                   // la merce lungo la parete
];

/** Dove non si passa, per le case con botteghe aperte, nel formato di MURI_INTERNI. */
export function collisioni(casa, f, case_){
  if(!f.botteghe.some(b => !b.chiusa)) return null;
  const [x, z, w, d] = casa, o = r => ({ x0:r[0], z0:r[1], x1:r[2], z1:r[3] });
  const stanze = f.botteghe.filter(b => !b.chiusa).flatMap(b => [
    rettangolo(b.o, b.bi, -S.apre, -0.1, S.apre, S.muro + 0.01), rettangolo(b.o, b.bi, -S.mezza, S.muro, S.mezza, S.fondo)]);
  const rects = [...scava([[x, z, x + w, z + d]], stanze),
    ...f.botteghe.filter(b => !b.chiusa).flatMap(b => INGOMBRI.map(q => rettangolo(b.o, b.bi, ...q))),
    // le case accanto: vicino al confine la griglia grossa non si guarda più
    ...case_.filter(c => c !== casa && c[0] < x + w + 0.5 && c[0] + c[2] > x - 0.5 && c[1] < z + d + 0.5 && c[1] + c[3] > z - 0.5)
      .map(c => [c[0], c[1], c[0] + c[2], c[1] + c[3]])];
  return { x0:x, z0:z, x1:x + w, z1:z + d, rects:rects.map(o) };
}

/* ------------------------------------------------------------ le merci */
const LEGNO = 0x6d4c33, CHIARO = 0x92704c, COTTO = 0xb0673f, COTTO2 = 0x9a5535, VIMINI = 0xa98552, FERRO = 0x4b4845, INTONACO = 0xcdbb98;
const LANE = [0x9c3b2e, 0xd2c6a8, 0xc48a34, 0x4f6272, 0x7a5a48, 0x6f7a4e, 0xe0d8c4];
const FRUTTI = [0x7d2f3a, 0xb98a2f, 0x5f7034, 0xa44b2a, 0xc9b076];

const anfora = (x, z, k, y = 0) => pezzo(tornio([[0.02, 0], [0.05, 0.10], [0.15, 0.36], [0.17, 0.62], [0.13, 0.78], [0.055, 0.86], [0.055, 1.0], [0.075, 1.02], [0.06, 1.02]], 10), caso(k) < 0.5 ? COTTO : 0xc08a5c, x, y, z, { rz:(caso(k + 4) - 0.5) * 0.16, seme:k });
const cesta = (x, y, z, k, r = 0.22) => pezzo(tornio([[r * 0.75, 0], [r, 0.18], [r * 1.05, 0.20], [r * 0.92, 0.18], [r * 0.7, 0.10], [0, 0.10]], 14), VIMINI, x, y, z, { seme:k, varia:0.2 });
const palle = (x, y, z, k, col, r, n, larga) => Array.from({ length:n }, (_, i) => {
  const a = i * 2.4, q = larga * Math.sqrt(i / n);
  return pezzo(new SphereGeometry(r, 6, 4), col, x + Math.cos(a) * q, y + r * 0.8 + (1 - i / n) * r * 0.9, z + Math.sin(a) * q, { seme:k + i, varia:0.2 });
});
const vaso = (x, y, z, k, s = 1) => {
  const F = [[[0.05, 0], [0.11, 0.08], [0.12, 0.16], [0.06, 0.24], [0.075, 0.28], [0.05, 0.27]], [[0.05, 0], [0.14, 0.07], [0.15, 0.09], [0.12, 0.08], [0, 0.03]], [[0.06, 0], [0.08, 0.02], [0.13, 0.14], [0.13, 0.19], [0.10, 0.20], [0.08, 0.19]]];
  return pezzo(tornio(F[Math.floor(caso(k) * 3)].map(([r, h]) => [r * s, h * s]), 12), caso(k + 2) < 0.6 ? COTTO : COTTO2, x, y, z, { seme:k });
};
function scaffale(out, n = 3){
  const z = S.fondo - 0.29;
  for(const x of [-1.4, 0, 1.4]) out.push(pezzo(scatola(0.06, 0.45 + n * 0.5, 0.42), LEGNO, x, (0.45 + n * 0.5) / 2, z, { seme:x + 5 }));
  return Array.from({ length:n }, (_, i) => { const y = 0.45 + i * 0.5; out.push(pezzo(scatola(2.86, 0.04, 0.44), CHIARO, 0, y, z, { seme:i + 11 })); return y + 0.02; });
}
const LUNGO = -S.mezza + 0.26;                                 // la merce lungo la parete
const MERCI = {
  alimentari(out, k){
    const [a, b, c] = scaffale(out), z = S.fondo - 0.29;
    for(let i = 0; i < 5; i++){ const x = -1.15 + i * 0.57; out.push(cesta(x, a, z, k + i, 0.2), ...palle(x, a + 0.10, z, k + i * 9, FRUTTI[(i + k) % 5], 0.045, 9, 0.14)); }
    for(let i = 0; i < 7; i++){                               // pani tondi a spicchi
      const g = new CylinderGeometry(0.10, 0.12, 0.08, 8); out.push(pezzo(g, 0xa5733c, -1.2 + i * 0.4, b + 0.04, z, { ry:i, seme:k + 40 + i, varia:0.16 }));
    }
    for(let i = 0; i < 6; i++) out.push(vaso(-1.2 + i * 0.47, c, z, k + 60 + i, 1.1));
    for(const [i, q] of [2.0, 2.6].entries()) out.push(cesta(LUNGO, 0, q, k + 70 + i, 0.23), ...palle(LUNGO, 0.12, q, k + 80 + i * 20, FRUTTI[(i + 2 + k) % 5], 0.05, 14, 0.17));
    for(let i = 0; i < 3; i++) out.push(cesta(-0.95 + i * 0.42, BANCO.h, 0.34, k + 90 + i, 0.17), ...palle(-0.95 + i * 0.42, BANCO.h + 0.09, 0.34, k + 100 + i * 12, FRUTTI[(i + 1 + k) % 5], 0.04, 9, 0.12));
    for(let i = 0; i < 5; i++) out.push(pezzo(scatola(0.02, 0.5, 0.02), 0x8c7a5a, 0.35 + i * 0.2, 2.72, 2.2, { seme:k + i }), ...palle(0.35 + i * 0.2, 2.36, 2.2, k + 140 + i * 5, 0xd9cfb6, 0.035, 5, 0.04));
  },
  stoffe(out, k){
    const z = S.fondo - 0.29;
    for(const [r, y] of scaffale(out).entries()) for(let i = 0; i < 6; i++) for(let j = 0; j < 2 + Math.floor(caso(k + r * 7 + i) * 3); j++)
      out.push(pezzo(scatola(0.38, 0.065, 0.34), LANE[Math.floor(caso(k + r * 31 + i * 5 + j) * 7)], -1.16 + i * 0.465, y + 0.035 + j * 0.07, z, { seme:k + i + j, ry:(caso(i + j + r) - 0.5) * 0.08 }));
    out.push(pezzo(scatola(0.05, 0.05, 1.8), LEGNO, LUNGO, 2.2, 2.65, { seme:k }));   // le pezze appese, a pieghe
    for(let i = 0; i < 4; i++) for(let j = 0; j < 5; j++) out.push(pezzo(scatola(0.03 + (j % 2) * 0.035, 1.5, 0.085), LANE[(i * 2 + k) % 7], LUNGO, 1.44, 1.88 + i * 0.45 + j * 0.078, { seme:k + i, varia:0.05 }));
    for(let i = 0; i < 3; i++) for(let j = 0; j < 1 + i; j++) out.push(pezzo(scatola(0.34, 0.06, 0.36), LANE[(i + j * 3 + k) % 7], -0.95 + i * 0.42, BANCO.h + 0.03 + j * 0.065, 0.35, { seme:k + i + j }));
  },
  vasi(out, k){
    const z = S.fondo - 0.29;
    for(const [r, y] of scaffale(out).entries()) for(let i = 0; i < 9; i++) out.push(vaso(-1.26 + i * 0.315, y, z + (caso(i + r) - 0.5) * 0.12, k + r * 20 + i, 1.05));
    for(let i = 0; i < 4; i++){ const g = tornio([[0.10, 0], [0.20, 0.12], [0.24, 0.32], [0.20, 0.50], [0.15, 0.55], [0.18, 0.59], [0.14, 0.58]], 14); g.scale(1, 1 + caso(k + i) * 0.4, 1); out.push(pezzo(g, i % 2 ? COTTO : COTTO2, LUNGO, 0, 1.98 + i * 0.42, { seme:k + i })); }
    for(let i = 0; i < 5; i++) out.push(vaso(-1.05 + i * 0.24, BANCO.h, 0.30 + (i % 2) * 0.12, k + 80 + i, 0.85));
    for(let i = 0; i < 7; i++) out.push(pezzo(tornio([[0.03, 0], [0.13, 0.03], [0.14, 0.05], [0.02, 0.03]], 12), COTTO, 1.05, 0.02 + i * 0.035, 2.75, { seme:k + 90 + i }));
  },
  attrezzi(out, k){
    const [a, b] = scaffale(out, 2), z = S.fondo - 0.29;
    for(let i = 0; i < 4; i++) out.push(pezzo(tornio([[0.05, 0.05], [0.10, 0], [0.14, 0.05], [0.10, 0.10], [0.05, 0.05]], 14), 0xb79b6a, -1.1 + i * 0.7, a, z, { seme:k + i, varia:0.2 }));   // corde
    for(let i = 0; i < 7; i++) out.push(pezzo(scatola(0.05, 0.05, 0.3), i % 2 ? FERRO : LEGNO, -1.2 + i * 0.38, b + 0.025, z, { ry:caso(k + i), seme:k + 10 + i }));
    out.push(pezzo(scatola(0.04, 0.08, 1.8), LEGNO, -S.mezza + 0.04, 2.0, 2.65, { seme:k }));
    for(let i = 0; i < 7; i++){                               // manici appesi: zappe, asce, falcetti
      const q = 1.9 + i * 0.25, h = 0.7 + caso(k + i) * 0.5;
      out.push(pezzo(scatola(0.035, h, 0.035), CHIARO, -S.mezza + 0.09, 2.0 - h / 2, q, { seme:k + 20 + i }), pezzo(scatola(0.05, 0.13, 0.17), FERRO, -S.mezza + 0.10, 2.0 - h, q + 0.05, { seme:k + 30 + i, rz:0.1 }));
    }
    for(const [i, q] of [2.1, 2.75].entries()) out.push(cesta(LUNGO + 0.02, 0, q, k + 40 + i, 0.22));
    for(let i = 0; i < 4; i++) out.push(pezzo(scatola(0.05, 0.03, 0.34), i % 2 ? FERRO : CHIARO, -1.0 + i * 0.3, BANCO.h + 0.015, 0.35, { ry:0.3 * i, seme:k + 50 + i }));
    const secchio = tornio([[0.12, 0], [0.15, 0.26], [0.14, 0.26], [0.11, 0.02]], 14); out.push(pezzo(secchio, LEGNO, 1.1, 0, 2.7, { seme:k + 60 }));
  },
  vino(out, k){
    const z = S.fondo - 0.29;
    for(let i = 0; i < 7; i++) out.push(anfora(-1.22 + i * 0.4, z, k + i));
    for(let i = 0; i < 6; i++) out.push(anfora(-1.02 + i * 0.4, z - 0.22, k + 10 + i));
    for(let i = 0; i < 4; i++) out.push(anfora(LUNGO - 0.03, 1.95 + i * 0.38, k + 20 + i));
    for(const x of [-0.85, -0.3]) out.push(pezzo(tornio([[0.14, 0], [0.22, 0.01], [0.22, 0.035], [0.14, 0.035]], 20), COTTO, x, BANCO.h, 0.35, { seme:k + x }), pezzo(new CylinderGeometry(0.14, 0.14, 0.008, 18), 0x3a1a1c, x, BANCO.h + 0.012, 0.35, { varia:0.02 }));   // le bocche dei dolia
    for(let i = 0; i < 4; i++) out.push(vaso(-1.08 + i * 0.02 + (i > 1 ? 1.1 : 0), BANCO.h, 0.2 + (i % 2) * 0.26, k + 40 + i, 0.6));
    out.push(pezzo(scatola(1.1, 0.05, 0.3), CHIARO, 0.75, 0.45, 2.75, { seme:k + 50 }), pezzo(scatola(0.06, 0.43, 0.28), LEGNO, 0.3, 0.215, 2.75), pezzo(scatola(0.06, 0.43, 0.28), LEGNO, 1.2, 0.215, 2.75));   // la panca
  }
};

/** La geometria di una bottega arredata: pavimento, intonaco, merci; nella seconda variante il mezzanino con la scala. */
export function arredo(tipo, variante){
  const out = [], k = TIPI.indexOf(tipo) * 211 + variante * 97 + 3, col = variante ? 0xc9a98a : INTONACO, zoccolo = variante ? 0x7c4536 : 0x5d5148;
  out.push(pezzo(scatola(2 * S.mezza, 0.03, S.fondo - 0.02), 0x8d7560, 0, 0.012, S.fondo / 2, { varia:0.05 }));
  const e = 0.015;                                            // l'intonaco, appena davanti al muro
  for(const [w, d, x, z] of [[2 * S.mezza, e, 0, S.fondo - e], [e, S.fondo - S.muro, -S.mezza + e, (S.fondo + S.muro) / 2], [e, S.fondo - S.muro, S.mezza - e, (S.fondo + S.muro) / 2]])
    out.push(pezzo(scatola(w, 2.95, d), col, x, 1.0 + 2.95 / 2, z, { varia:0.05, seme:k + x }), pezzo(scatola(w + 0.006, 1.0, d + 0.006), zoccolo, x, 0.5, z, { varia:0.05, seme:k + z }));
  MERCI[tipo](out, k);
  if(variante){
    const y = 2.92;
    for(let i = 0; i < 7; i++) out.push(pezzo(scatola(2 * S.mezza - 0.06, 0.05, 0.25), i % 2 ? LEGNO : CHIARO, 0, y, 2.02 + i * 0.262, { seme:k + 150 + i }));
    for(const x of [-1.1, 0, 1.0]) out.push(pezzo(scatola(0.10, 0.14, 1.85), LEGNO, x, y - 0.09, 2.78, { seme:k + x }));
    const lung = Math.hypot(y, 0.9), inc = Math.atan2(0.9, y);                                     // la scala a pioli, contro la parete destra
    for(const x of [0.98, 1.36]){ const g = scatola(0.05, lung, 0.06); g.rotateX(inc); out.push(pezzo(g, LEGNO, x, y / 2, 1.45, { seme:k + x })); }
    for(let i = 1; i < 10; i++) out.push(pezzo(scatola(0.36, 0.035, 0.04), CHIARO, 1.17, i * y / 10, 1.0 + 0.9 * i / 10, { seme:k + i }));
    for(let i = 0; i < 3; i++) out.push(cesta(-0.9 + i * 0.7, y + 0.03, 3.1, k + 170 + i, 0.24));
  }
  return mergeGeometries(out);
}

/* I battenti di una casa: due ante a riquadri con le borchie. Socchiusa: l'anta destra gira verso l'interno. */
export function battenti(socchiusa){
  const out = [], w = PORTA.mezza - 0.03, h = PORTA.alta - 0.05;
  const anta = lato => {
    const q = [];
    q.push(pezzo(scatola(w, h, 0.05), LEGNO, w / 2, h / 2, 0, { seme:lato + 3, varia:0.08 }));
    for(const x of [0.06, w - 0.06]) q.push(pezzo(scatola(0.12, h, 0.09), 0x5a3d28, x, h / 2, 0, { seme:lato + x }));
    for(const y of [0.08, 1.05, 2.0, h - 0.08]){
      q.push(pezzo(scatola(w, 0.14, 0.09), 0x5a3d28, w / 2, y, 0, { seme:lato + y }));
      for(const x of [0.06, w / 2, w - 0.06]){ const b = new ConeGeometry(0.025, 0.03, 4, 1, true); b.rotateX(-Math.PI / 2); q.push(pezzo(b, 0x8f7038, x, y, -0.055, { varia:0.03 })); }
    }
    const g = mergeGeometries(q); if(lato > 0) g.scale(-1, 1, 1).rotateY(socchiusa ? 1.05 : 0);
    return g.translate(lato > 0 ? PORTA.mezza - 0.01 : -PORTA.mezza + 0.01, 0.02, 0.18);
  };
  out.push(anta(-1), anta(1));
  out.push(pezzo(scatola(2 * PORTA.mezza + 0.1, 0.06, 0.4), 0x8f8674, 0, 0.03, 0.1));               // la soglia
  if(socchiusa) out.push(pezzo(scatola(2 * PORTA.mezza - 0.02, h, 0.02), 0x15110e, 0, h / 2, PORTA.fondo - 0.03, { varia:0 }));   // il buio del corridoio
  return mergeGeometries(out);
}
/* Bottega chiusa: le assi infilate nella soglia, e in fondo l'anta. */
export function assi(){
  const out = [pezzo(scatola(2 * S.apre + 0.1, 0.10, 0.3), 0x8f8674, 0, 0.05, 0.12)];
  for(let i = 0; i < 8; i++) out.push(pezzo(scatola(0.285, S.alta - 0.1, 0.05), i % 3 ? LEGNO : 0x7b5a3d, -S.apre + 0.15 + i * 0.3, S.alta / 2 + 0.03, 0.13 + (i % 2) * 0.012, { seme:i * 3, varia:0.14 }));
  out.push(pezzo(scatola(2 * S.apre - 0.1, 0.09, 0.05), 0x5a3d28, 0, 1.25, 0.08, { seme:40 }));
  return mergeGeometries(out);
}

/** Quali botteghe arredare: le più vicine; chi lo è già resta finché non si va lontano. */
export function scegli(botteghe, attive, x, z, max = VISTA.merci){
  return botteghe.map(b => [Math.hypot(b.o[0] - x, b.o[1] - z), b])
    .filter(([d, b]) => d < (attive.has(b) ? VISTA.nascondi : VISTA.mostra))
    .sort((a, b) => a[0] - b[0]).slice(0, max).map(q => q[1]);
}

/**
 * Tutto il legno e le merci: le porte sempre, l'interno delle botteghe vicine.
 * @param {{porta:object, botteghe:object[]}[]} fronti
 * @param {{x:number|null, z:number, verso:number[]}[]} bottegai posti che inhabitants.js legge a ogni fotogramma
 */
export function creaTabernae(fronti, clip, bottegai = []){
  const gruppo = new Group(); gruppo.name = 'botteghe';
  const mat = new MeshStandardMaterial({ vertexColors:true, roughness:0.9, metalness:0, side:DoubleSide, clippingPlanes:clip, clipShadows:true });
  const D = new Object3D(); D.scale.setScalar(M);
  const porte = fronti.map(f => f.porta), tutte = fronti.flatMap(f => f.botteghe), aperte = tutte.filter(b => !b.chiusa);
  // una BatchedMesh per tutto: legno e merci diversi in una sola chiamata di
  // disegno. Le merci di un tipo si costruiscono la prima volta che servono.
  const mesh = new BatchedMesh(porte.length + tutte.length + aperte.length, 1, 0, mat), modelli = new Map(); let vertici = 0;
  mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.sortObjects = false; gruppo.add(mesh);   // a filo del muro: non fanno ombra
  const modello = (c, crea) => {
    if(!modelli.has(c)){
      const g = crea(); vertici += g.attributes.position.count; mesh.setGeometrySize(vertici, 0);
      modelli.set(c, mesh.addGeometry(g)); g.dispose();
    }
    return modelli.get(c);
  };
  const posa = (c, crea, b) => {
    const n = mesh.addInstance(modello(c, crea));
    D.position.set(b.o[0], 0, b.o[1]); D.rotation.y = GIRO[b.bi]; D.updateMatrix(); mesh.setMatrixAt(n, D.matrix); mesh.setVisibleAt(n, false);
    return n;
  };
  const mostra = (n, si) => { if(mesh.getVisibleAt(n) !== si) mesh.setVisibleAt(n, si); };
  const fisse = [...porte.map(b => ({ b, n:b.socchiusa ? posa('socchiusa', () => battenti(true), b) : posa('porta', () => battenti(false), b) })),
    ...tutte.filter(b => b.chiusa).map(b => ({ b, n:posa('assi', assi, b) }))];
  const merci = new Map();                                     // bottega → la sua istanza
  const attive = new Set(), posti = bottegai.map(() => null);
  let ux = Infinity, uz = Infinity, cera = false;
  function aggiorna(x, z){
    for(const { b, n } of fisse) mostra(n, Math.hypot(b.o[0] - x, b.o[1] - z) < VISTA.porte);   // le più lontane non si distinguono dal vano
    const ora = scegli(aperte, attive, x, z);
    attive.clear(); for(const b of ora) attive.add(b);
    for(const b of ora) if(!merci.has(b)) merci.set(b, posa(b.tipo + b.variante, () => arredo(b.tipo, b.variante), b));
    for(const [b, n] of merci) mostra(n, attive.has(b));
    // i bottegai: chi ha già il suo banco ci resta
    posti.forEach((b, i) => { if(b && !attive.has(b)) posti[i] = null; });
    const liberi = ora.filter(b => !posti.includes(b));
    posti.forEach((b, i) => {
      if(!b) b = posti[i] = liberi.shift() || null;
      const q = bottegai[i];
      if(!b){ q.x = null; return; }
      const [px, pz] = daLato(b.o, b.bi, -0.45, 1.05), [fx, fz] = daLato([0, 0], b.bi, 0.15, -1);
      q.x = px; q.z = pz; q.verso = [fx, fz];
    });
  }
  return {
    gruppo, aperte,
    epoca(i){ gruppo.visible = i === 0; },
    update(p){
      const vigilia = gruppo.visible;
      if(!vigilia){ cera = false; return; }
      if(cera && Math.hypot(p.x - ux, p.z - uz) < 0.75) return;
      cera = true; ux = p.x; uz = p.z; aggiorna(ux, uz);
    },
    stato: () => ({ porte:porte.length, aperte:aperte.length, chiuse:tutte.length - aperte.length, arredate:attive.size, tipi:new Set([...attive].map(b => b.tipo + b.variante)).size, bottegai:posti.filter(Boolean).length })
  };
}
