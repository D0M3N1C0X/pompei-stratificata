/* =====================================================================
   LA BOTTEGA DEL GARUM (I.12.8)

   Che cosa viene dalle fonti (scavi 1958 e 1960-1961; schede e fotografie su
   pompeiiinpictures.com, I.12.8, che citano Curtis, «The Garum Shop of
   Pompeii», Cronache Pompeiane V, 1979, e gli scavi di Jashemski, 1975):
   · dall'ingresso si passa in una sala e da lì al portico meridionale di un
     giardino; accanto, una stanza con un dolio
   · un muretto basso con due colonne fra il portico e il giardino, e
     un altare di pietra con un fiore a dodici petali
   · sei dolia nel giardino: cinque in un angolo, uno accanto alla latrina;
     cinque avevano ancora resti di salsa di pesce
   · due grandi fichi, dalle cavità delle radici
   · sul muro di fondo la pittura di un giardino, divisa in due dalla porta:
     bordo rosso, un'anfora d'oro su fondo nero agli angoli, uccelli fra
     edera, oleandri e mirti, due pavoni che si guardano
   · tre gradini, e dietro il cortile con una cisterna e le anfore vuote,
     impilate capovolte in attesa di essere riusate

   Che cosa è [ipotesi]: il lotto e tutte le misure; la casa girata di mezzo
   giro, perché Via di Castricio, dove dà la porta vera, nella scena non c'è;
   dove stanno esattamente dolia, colonne e altare; le stanze a ponente, la
   latrina e quelle ai lati dell'ingresso, chiuse; i coperchi, le ceste, i
   sacchi di sale. La pittura è rifatta a grandi linee [disegno]: non è una copia.

   Metri, nella griglia del lotto, dalla strada: z cresce verso il fondo (il
   nord vero), x verso il ponente vero.
   ===================================================================== */
import { CanvasTexture, CircleGeometry, CylinderGeometry, DoubleSide, Group, Mesh, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace, SphereGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { caso, pezzo, rivesti, scatola, tornio } from './pezzi.js';

export const LOTTO = { w: 16, d: 24 };
const M = 0.4, W = LOTTO.w, D = LOTTO.d;
const SALA = 4.4, PORTICO = 8.4, MURETTO = { z0: 11.0, z1: 11.3, h: 0.88 }, FONDO = 18, PONENTE = 11.4;
export const PORTA = [5.3, 6.9];                               // fra il giardino e il cortile delle anfore
const ALZATA = 0.18, CORTILE = 3 * ALZATA;                     // tre gradini
const LATRINA = { x1: 2.1, z0: 16.3 };
/** I sei dolia del giardino: il primo è quello che il lavorante rimesta. */
export const DOLIA = [[9.30, 15.70], [10.65, 14.60], [10.65, 15.95], [10.65, 17.30], [9.35, 17.22], [2.95, 17.25]];
const BOCCA = 0.34, ALTO = 1.0, PANCIA = 0.55;
/** Guarda il dolio, a 84 cm (DOLIO in strumenti/blender/protagonisti.py). */
export const LAVORANTE = { x: DOLIA[0][0] - 0.84, z: DOLIA[0][1] };
export const FICHI = [[10.3, 12.5, 0.75], [3.5, 15.0, 1]];     // il più giovane presso il muretto, il più vecchio presso la latrina
const COLONNE = [[3.2, 11.15], [6.5, 11.15]];
const ALTARE = 10.1;

export const MURI = [
  [0, 0, 7.2, M], [9.2, 0, W, M],
  [0, M, M, D - M], [W - M, M, W, D - M], [0, D - M, W, D],
  [5.8, M, 6.2, SALA], [10.2, M, 10.6, SALA],
  [M, SALA, 7.4, SALA + M], [9.0, SALA, W - M, SALA + M],
  [5.8, SALA + M, 6.2, 6.9], [5.8, 7.9, 6.2, PORTICO], [10.6, SALA + M, 11.0, PORTICO],
  [M, PORTICO, 1.6, PORTICO + M], [4.6, PORTICO, 7.6, PORTICO + M], [9.4, PORTICO, W - M, PORTICO + M],
  [PONENTE, PORTICO + M, PONENTE + M, FONDO],
  [M, FONDO, PORTA[0], FONDO + M], [PORTA[1], FONDO, W - M, FONDO + M]
];
// coperti le stanze sulla strada, il portico, le stanze a ponente e la latrina; il resto è a cielo aperto
export const TETTI = [[-0.3, -0.3, 16.3, 8.6], [-0.3, 8.6, 11.6, 11.3], [11.2, 8.6, 16.3, 18.4], [-0.3, 16.0, 2.4, 18.4]];
const attorno = (x, z, r) => [x - r, z - r, x + r, z + r];
export const INGOMBRI = [
  ...MURI,
  [M, M, 5.8, SALA], [10.6, M, W - M, SALA], [11.0, SALA + M, W - M, PORTICO], [PONENTE + M, PORTICO + M, W - M, FONDO],   // le stanze chiuse
  [M, MURETTO.z0, 7.5, MURETTO.z1], [9.1, MURETTO.z0, PONENTE, MURETTO.z1],
  [M, LATRINA.z0, LATRINA.x1, FONDO],
  [PORTA[0] - 0.1, FONDO - 0.9, PORTA[1] + 0.1, FONDO + M], [M, FONDO + M, W - M, D - M],                                // i gradini: ci si affaccia al cortile
  ...DOLIA.map(([x, z]) => attorno(x, z, 0.5)), attorno(1.35, 5.85, 0.5),
  attorno(LAVORANTE.x, LAVORANTE.z, 0.24),
  ...FICHI.map(([x, z, k]) => attorno(x, z, 0.16 * k)),
  [M, 9.0, 1.5, 10.8], [10.2, 9.0, PONENTE, 10.6]                                                                     // le anfore e i sacchi nel portico
];

const COCCIO = 0xb0704b, COCCIO2 = 0xc08a62, LEGNO = 0x6e4f35, TERRA = 0x75604a, INTONACO = 0xd2c4a2, ROSSO = 0x8a3326, PIETRA = 0xa79c86, TUFO = 0x8f8570;

const DOLIO = [[0, 0], [.24, 0], [.44, .22], [PANCIA, .55], [.50, .82], [.36, .96], [.40, ALTO], [BOCCA, ALTO], [.33, .93], [.46, .78], [.48, .70]];
const ANFORA = [[0, 0], [.022, .01], [.030, .12], [.085, .24], [.135, .42], [.145, .62], [.120, .76], [.055, .83], [.045, .96], [.062, .98], [.060, 1.02], [.040, 1.02], [.036, .90]];
/** Un'anfora con i manici; capovolta sta sulla bocca. */
function anfora(out, x, y, z, { giro = 0, giu = false, k = 1, piega = 0, seme = 1 } = {}){
  const c = caso(seme) < 0.5 ? COCCIO : COCCIO2, parti = [tornio(ANFORA, 14)];
  for(const s of [-1, 1]) parti.push(scatola(0.018, 0.20, 0.034).translate(s * 0.095, 0.85, 0), scatola(0.05, 0.018, 0.034).translate(s * 0.07, 0.945, 0));
  for(const g of parti){
    g.scale(k, k, k); if(giu){ g.rotateX(Math.PI); g.translate(0, 1.02 * k, 0); }
    g.rotateX(piega); out.push(pezzo(g, c, x, y, z, { ry: giro, seme, varia: 0.12 }));
  }
}

/** Le anfore vuote del cortile, in file sfalsate e su due strati, nell'angolo di fondo. */
export function pila(){
  const out = [];
  for(let j = 0; j < 7; j++) for(let i = 0; i < 17 - j; i++){
    const n = j * 19 + i; if(caso(n + 40) < 0.10) continue;
    out.push({ x: 0.72 + i * 0.36 + (j % 2) * 0.18, y: CORTILE, z: D - M - 0.24 - j * 0.33, giu: true, k: 0.92 + caso(n) * 0.16, giro: caso(n + 7) * 3, seme: n });
  }
  for(let j = 0; j < 4; j++) for(let i = 0; i < 11 - j; i++){
    const n = 200 + j * 13 + i;
    out.push({ x: 0.90 + i * 0.36 + (j % 2) * 0.18, y: CORTILE + 0.80, z: D - M - 0.40 - j * 0.33, giu: true, k: 0.92 + caso(n) * 0.1, giro: caso(n + 7) * 3, seme: n });
  }
  return out;
}

function fico(out, x, z, k, seme){
  const tronco = 0x8d8272, r = i => caso(seme + i);
  out.push(pezzo(tornio([[.17 * k, 0], [.12 * k, .25], [.10 * k, 1.75], [0, 1.75]], 9), tronco, x, 0, z, { seme }));
  const cime = [];
  for(let i = 0; i < 6; i++){
    const a = i * 1.047 + r(i), l = (1.1 + r(i + 20) * 0.7) * k, su = 0.75 + r(i + 40) * 0.35;
    const g = new CylinderGeometry(0.025 * k, 0.06 * k, l, 6); g.translate(0, l / 2, 0); g.rotateZ(-su); out.push(pezzo(g, tronco, x, 1.65, z, { ry: a, seme: seme + i }));
    cime.push([x + Math.cos(a) * Math.sin(su) * l, 1.65 + Math.cos(su) * l, z - Math.sin(a) * Math.sin(su) * l]);
  }
  cime.push([x, 1.7 + 1.3 * k, z]);
  // le foglie: larghe, a gruppi in cima ai rami
  cime.forEach(([cx, cy, cz], c) => { for(let i = 0; i < 95; i++){
    const n = seme * 3 + c * 97 + i, a = caso(n) * 6.283, h = caso(n + 1000) * 2 - 1, q = Math.cbrt(caso(n + 2000)) * 0.85 * k, s = Math.sqrt(1 - h * h);
    const g = new CircleGeometry(0.075 + caso(n + 3000) * 0.05, 5); g.rotateX(-1.2 + caso(n + 4000) * 1.1);
    out.push(pezzo(g, [0x4f6b32, 0x5d7a3a, 0x6b8443][n % 3], cx + Math.cos(a) * s * q, cy + h * q * 0.7, cz + Math.sin(a) * s * q, { ry: caso(n + 5000) * 6.283, seme: n, varia: 0.16 }));
  } });
}

/* La pittura del giardino: un pannello su una tela. pavoni: solo in quello a
   levante. A grandi linee, non una copia. */
function dipinto(larga, alta, pavoni, seme){
  const px = 130, c = document.createElement('canvas'); c.width = Math.round(larga * px); c.height = Math.round(alta * px);
  const g = c.getContext('2d'), w = c.width, h = c.height, r = i => caso(seme + i);
  g.fillStyle = pavoni ? '#b98d52' : '#ab9a70'; g.fillRect(0, 0, w, h);
  for(let i = 0; i < 3600; i++){                                // il fogliame, più fitto in basso
    const y = h * (1 - Math.pow(r(i), 1.35) * 0.95), x = r(i + 10000) * w, q = 3 + r(i + 14000) * 7;
    g.fillStyle = ['#46583a', '#566b45', '#36483a', '#6f7c52', '#2f4035'][i % 5]; g.globalAlpha = 0.75;
    g.beginPath(); g.ellipse(x, y, q, q * 0.42, r(i + 18000) * 6.283, 0, 6.283); g.fill();
  }
  g.globalAlpha = 0.9;
  for(let i = 0; i < 70; i++){ g.fillStyle = i % 3 ? '#c4687a' : '#e6dcc4'; g.beginPath(); g.arc(r(i + 7000) * w, h * (0.15 + r(i + 7100) * 0.7), 2 + r(i + 7200) * 3, 0, 6.283); g.fill(); }
  const uccello = (x, y, k, v, corpo, ala) => {
    g.save(); g.translate(x, y); g.scale(v * k, k); g.fillStyle = corpo;
    g.beginPath(); g.ellipse(0, 0, 15, 8, -0.25, 0, 6.283); g.fill(); g.beginPath(); g.arc(13, -9, 5.5, 0, 6.283); g.fill();
    g.beginPath(); g.moveTo(-11, 1); g.lineTo(-30, 9); g.lineTo(-13, 6); g.fill();
    g.fillStyle = ala; g.beginPath(); g.ellipse(-3, 0, 10, 4.5, 0.15, 0, 6.283); g.fill();
    g.fillStyle = '#7a4a22'; g.beginPath(); g.moveTo(18, -10); g.lineTo(25, -8); g.lineTo(18, -6.5); g.fill(); g.restore();
  };
  for(let i = 0; i < 4; i++) uccello(w * (0.16 + i * 0.22 + r(i + 8000) * 0.05), h * (0.22 + r(i + 8100) * 0.28), 1.1, i % 2 ? 1 : -1, ['#8a6a4a', '#d8c49a', '#5b6f86', '#9c4f36'][i], '#4a3a2c');
  if(pavoni){
    for(const v of [1, -1]){                                    // due pavoni che si guardano, e un uccello grande in mezzo
      g.save(); g.translate(v > 0 ? w * 0.20 : w * 0.80, h * 0.74); g.scale(v * 2.1, 2.1);
      g.fillStyle = '#3c6a55'; g.beginPath(); g.moveTo(-6, -4); g.quadraticCurveTo(-40, 2, -48, 20); g.lineTo(-34, 20); g.quadraticCurveTo(-18, 10, 0, 6); g.fill();
      g.fillStyle = '#c9a03e'; for(let i = 0; i < 6; i++){ g.beginPath(); g.arc(-16 - i * 5, 3 + i * 2.6, 1.5, 0, 6.283); g.fill(); }
      g.fillStyle = '#2b5f8c'; g.beginPath(); g.ellipse(2, 0, 12, 7.5, -0.3, 0, 6.283); g.fill();
      g.lineWidth = 4.5; g.strokeStyle = '#2b5f8c'; g.beginPath(); g.moveTo(9, -3); g.quadraticCurveTo(15, -10, 13, -20); g.stroke();
      g.beginPath(); g.arc(14, -21, 3.4, 0, 6.283); g.fill(); g.lineWidth = 0.9;
      for(const a of [-0.4, 0, 0.4]){ g.beginPath(); g.moveTo(13, -24); g.lineTo(13 + a * 9, -31); g.stroke(); }
      g.strokeStyle = '#7a5a34'; g.beginPath(); g.moveTo(1, 7); g.lineTo(1, 18); g.moveTo(5, 6); g.lineTo(5, 18); g.stroke(); g.restore();
    }
    uccello(w * 0.5, h * 0.80, 2.0, 1, '#b8a88a', '#6a5a48');
  }
  g.globalAlpha = 1;
  const b = Math.round(0.15 * px), q = Math.round(0.34 * px);
  g.fillStyle = '#8a2f24'; g.fillRect(0, 0, w, b); g.fillRect(0, h - b, w, b); g.fillRect(0, 0, b, h); g.fillRect(w - b, 0, b, h);
  for(const [x, y] of [[0, 0], [w - q, 0], [0, h - q], [w - q, h - q]]){
    g.fillStyle = '#1f1b1a'; g.fillRect(x, y, q, q); g.fillStyle = '#cf9f3f'; g.save(); g.translate(x + q / 2, y + q / 2); g.scale(q / 44, q / 44);
    g.beginPath(); g.ellipse(0, 2, 8, 12, 0, 0, 6.283); g.fill(); g.fillRect(-2, 12, 4, 6); g.fillRect(-3, -18, 6, 10); g.lineWidth = 2; g.strokeStyle = '#cf9f3f'; g.beginPath(); g.moveTo(-3, -16); g.quadraticCurveTo(-12, -14, -8, -5); g.moveTo(3, -16); g.quadraticCurveTo(12, -14, 8, -5); g.stroke(); g.restore();
  }
  // il tempo: qualche macchia chiara, più in basso
  for(let i = 0; i < 60; i++){ g.fillStyle = `rgba(205,190,158,${0.08 + r(i + 9000) * 0.16})`; g.beginPath(); g.ellipse(r(i + 9100) * w, h * (0.4 + r(i + 9200) * 0.6), 6 + r(i + 9300) * 26, 4 + r(i + 9400) * 12, r(i) * 3, 0, 6.283); g.fill(); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t;
}

/**
 * @param {number} x0 angolo del lotto, in unità della scena
 * @param {number} z0
 * @param {number} scala unità della scena per metro
 */
export function creaGarum(x0, z0, scala, clip){
  const gruppo = new Group(); gruppo.position.set(x0, 0, z0); gruppo.scale.setScalar(scala); gruppo.name = 'garum';
  const fermi = [], vivo = [];
  const lastre = (ax, az, bx, bz, y, colore, seme, passo = 1.6) => {
    const n = Math.round((bx - ax) / passo), m = Math.round((bz - az) / passo), a = (bx - ax) / n, b = (bz - az) / m;
    for(let i = 0; i < n; i++) for(let j = 0; j < m; j++) fermi.push(pezzo(scatola(a, 0.02, b), colore, ax + (i + 0.5) * a, y, az + (j + 0.5) * b, { seme: seme + i * 7 + j, varia: 0.05 }));
  };
  lastre(M, 0.1, PONENTE, MURETTO.z0, 0, 0x9c7259, 10); lastre(M, MURETTO.z0, PONENTE, FONDO + 0.1, 0, TERRA, 60, 1.2);
  // i muri: dove si sta, in chiaro con lo zoccolo rosso; il cortile solo intonacato
  const casa = (x, z) => x > M && x < W - M && z > 0.1 && z < FONDO && !(x < 5.8 && z < SALA) && !(x > 10.6 && z < SALA) && !(x > 11.0 && z < PORTICO + M) && !(x > PONENTE);
  rivesti(fermi, MURI, casa, { intonaco: INTONACO, zoccolo: ROSSO, alto: 0.95 });
  rivesti(fermi, MURI, (x, z) => x > M && x < W - M && z > FONDO + M && z < D - M, { intonaco: 0xbfb08e, zoccolo: 0xa89a7c, alto: 0.95 });

  // il muretto con le due colonne e l'altare con il fiore
  for(const [a, b] of [[M, 7.5], [9.1, PONENTE]]){
    fermi.push(pezzo(scatola(b - a, MURETTO.h, 0.3), ROSSO, (a + b) / 2, MURETTO.h / 2, 11.15, { seme: 90 + a, varia: 0.05 }), pezzo(scatola(b - a, 0.05, 0.36), PIETRA, (a + b) / 2, MURETTO.h + 0.02, 11.15, { seme: 92 + a }));
  }
  for(const [x, z] of COLONNE){
    fermi.push(pezzo(tornio([[.19, 0], [.19, .9], [.175, 2.6], [.17, 2.72], [.23, 2.80], [.24, 2.86]], 20), INTONACO, x, MURETTO.h, z, { seme: x, varia: 0.04 }));
    fermi.push(pezzo(tornio([[.196, 0], [.193, .75]], 20), ROSSO, x, MURETTO.h, z, { seme: x + 1, varia: 0.04 }), pezzo(scatola(0.5, 0.10, 0.5), INTONACO, x, 3.78, z));
  }
  fermi.push(pezzo(scatola(PONENTE - M, 0.20, 0.26), LEGNO, (M + PONENTE) / 2, 3.90, 11.15, { seme: 99 }));
  fermi.push(pezzo(scatola(0.62, 1.02, 0.42), TUFO, ALTARE, 0.51, 11.12, { seme: 100 }), pezzo(scatola(0.72, 0.08, 0.50), TUFO, ALTARE, 1.05, 11.12, { seme: 101 }));
  for(const s of [-1, 1]) fermi.push(pezzo(new CylinderGeometry(0.07, 0.07, 0.48, 14).rotateX(Math.PI / 2), TUFO, ALTARE + s * 0.29, 1.14, 11.12, { seme: 102 }));
  for(let i = 0; i < 12; i++){ const a = i * Math.PI / 6; fermi.push(pezzo(new SphereGeometry(0.035, 6, 5).scale(1.7, 0.8, 0.5), 0xa89e88, ALTARE + Math.cos(a) * 0.10, 0.60 + Math.sin(a) * 0.10, 10.905, { rz: 0, seme: 104 })); }
  fermi.push(pezzo(new SphereGeometry(0.035, 8, 6), 0xa89e88, ALTARE, 0.60, 10.90, { seme: 105 }));

  // le porte delle stanze chiuse
  const porta = (x, z, lato, h = 2.2, l = 1.0) => { for(let i = 0; i < 5; i++){ const d = (i - 2) * l / 5; fermi.push(pezzo(lato ? scatola(0.06, h, l / 5 - 0.012) : scatola(l / 5 - 0.012, h, 0.06), LEGNO, x + (lato ? 0 : d), h / 2, z + (lato ? d : 0), { seme: 110 + x + z + i, varia: 0.14 })); } };
  porta(PONENTE - 0.05, 12.2, true); porta(PONENTE - 0.05, 13.55, true, 2.1, 0.9); porta(6.24, 2.4, true); porta(10.16, 2.4, true); porta(10.56, 6.3, true);
  // la latrina: una stanzetta nell'angolo
  const L = LATRINA;
  fermi.push(pezzo(scatola(L.x1 - M, 3.95, 0.25), INTONACO, (M + L.x1) / 2, 1.975, L.z0 + 0.125, { seme: 120, varia: 0.05 }), pezzo(scatola(0.25, 3.95, FONDO - L.z0), INTONACO, L.x1 - 0.125, 1.975, (L.z0 + FONDO) / 2, { seme: 121, varia: 0.05 }));
  porta((M + L.x1) / 2, L.z0 - 0.02, false, 1.9, 0.75);
  // i tre gradini e il cortile rialzato, con la cisterna
  for(let i = 0; i < 3; i++) fermi.push(pezzo(scatola(PORTA[1] - PORTA[0], ALZATA * (i + 1), 0.30), PIETRA, (PORTA[0] + PORTA[1]) / 2, ALZATA * (i + 1) / 2, FONDO - 0.75 + i * 0.30, { seme: 130 + i }));
  fermi.push(pezzo(scatola(PORTA[1] - PORTA[0], CORTILE, M), PIETRA, (PORTA[0] + PORTA[1]) / 2, CORTILE / 2, FONDO + M / 2, { seme: 134 }));
  lastre(M, FONDO + M, W - M, D - M, CORTILE - 0.012, TERRA, 140, 1.3);
  fermi.push(pezzo(tornio([[.46, 0], [.46, .42], [.40, .44], [.32, .44], [.32, 0]], 24), PIETRA, 8.0, CORTILE, 21.0, { seme: 150 }), pezzo(new CylinderGeometry(0.32, 0.32, 0.02, 20), 0x1c1a19, 8.0, CORTILE + 0.12, 21.0));

  // i dolia; coperchi di legno su quelli in riposo, la salsa in vista negli altri
  const dolio = (x, z, i) => vivo.push(pezzo(tornio(DOLIO, 36), i % 2 ? COCCIO : 0xa8694a, x, 0, z, { seme: 160 + i, varia: 0.09 }));
  [...DOLIA, [1.35, 5.85]].forEach(([x, z], i) => {
    dolio(x, z, i);
    if(i === 0 || i === 1 || i === 4){
      vivo.push(pezzo(new CylinderGeometry(0.44, 0.42, 0.02, 30), i ? 0x6b4a2c : 0x7a5632, x, 0.74, z, { seme: 170 + i, varia: 0.05 }));
      for(let n = 0; n < 26; n++){ const a = caso(n + i * 50) * 6.283, q = Math.sqrt(caso(n + i * 50 + 25)) * 0.36; vivo.push(pezzo(new SphereGeometry(0.045, 6, 4).scale(1, 0.22, 0.24), n % 3 ? 0x9aa3a0 : 0x7c7f78, x + Math.cos(a) * q, 0.752, z + Math.sin(a) * q, { ry: caso(n + 300) * 6.283, seme: n, varia: 0.2 })); }
    } else for(let n = 0; n < 5; n++){ const d = (n - 2) * 0.165, l = 2 * Math.sqrt(0.43 * 0.43 - d * d); vivo.push(pezzo(scatola(0.155, 0.035, l), LEGNO, x + d, ALTO + 0.02, z, { seme: 180 + i * 6 + n, varia: 0.14 })); }
  });
  // le anfore: vuote e capovolte nel cortile, da riempire nel giardino e nel portico
  for(const a of pila()) anfora(vivo, a.x, a.y, a.z, a);
  for(let i = 0; i < 5; i++) anfora(vivo, 0.62 + (i % 2) * 0.10, 0, 9.2 + i * 0.34, { piega: 0, giro: 1.5 + caso(i), seme: 300 + i });
  for(let i = 0; i < 4; i++) anfora(vivo, 1.02, 0, 9.36 + i * 0.36, { giro: caso(i + 9) * 3, seme: 310 + i });
  for(let i = 0; i < 4; i++) anfora(vivo, 7.35 + i * 0.36, 0, 17.78, { piega: 0.06, giro: caso(i + 20) * 3, seme: 320 + i });
  // i sacchi di sale e una cesta di pesce piccolo
  for(const [i, [x, y, z]] of [[10.9, 0, 9.3], [10.95, 0, 9.95], [10.85, 0.34, 9.62]].entries()) vivo.push(pezzo(new SphereGeometry(0.34, 14, 10).scale(1, 0.62, 1.0), 0xc6b48e, x, y + 0.2, z, { ry: i, seme: 330 + i }));
  vivo.push(pezzo(tornio([[0, .02], [.20, 0], [.27, .24], [.29, .25], [.26, .22], [0, .19]], 22), 0xa98a55, 10.55, 0, 10.35, { seme: 340 }));
  for(let n = 0; n < 34; n++){ const a = caso(n + 500) * 6.283, q = Math.sqrt(caso(n + 540)) * 0.21; vivo.push(pezzo(new SphereGeometry(0.05, 6, 4).scale(1, 0.24, 0.26), n % 3 ? 0xaeb8b8 : 0x82908f, 10.55 + Math.cos(a) * q, 0.21 + caso(n + 580) * 0.035, 10.35 + Math.sin(a) * q, { ry: caso(n + 620) * 6.283, seme: n, varia: 0.2 })); }
  FICHI.forEach(([x, z, k], i) => fico(vivo, x, z, k, 700 + i * 50));

  const mat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.88, metalness: 0, side: DoubleSide, clippingPlanes: clip, clipShadows: true });
  const mesh = lista => { const m = new Mesh(mergeGeometries(lista), mat); m.castShadow = m.receiveShadow = true; return m; };
  const muri = mesh(fermi), cose = mesh(vivo);
  gruppo.add(muri, cose);
  // la pittura, sui due lati della porta (chi guarda ha la x alla sinistra)
  for(const [a, b, pavoni] of [[LATRINA.x1 + 0.1, PORTA[0] - 0.12, true], [PORTA[1] + 0.12, PONENTE - 0.1, false]]){
    const p = new Mesh(new PlaneGeometry(b - a, 2.5), new MeshStandardMaterial({ map: dipinto(b - a, 2.5, pavoni, pavoni ? 5 : 900), roughness: 0.9, clippingPlanes: clip }));
    p.rotation.y = Math.PI; p.position.set((a + b) / 2, 1.95, FONDO - 0.045); p.receiveShadow = true; gruppo.add(p);
  }
  return {
    gruppo, ombre: [muri, cose],
    epoca(i){ cose.visible = i === 0; },
    update(){ return false; }
  };
}
