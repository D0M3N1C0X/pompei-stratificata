/* =====================================================================
   LA CAUPONA DI LUCIO VETUZIO PLACIDO (I.8.8)

   Che cosa viene dalle fonti (scavi 1912 e 1939; schede e fotografie su
   pompeiiinpictures.com, I.8.8, con Varone e Stefani 2009 e Fröhlich 1991, L8):
   · un bancone di marmo a tre bracci, con i dolia murati; si entra passando
     a ponente del bancone
   · sul muro a ponente, l'inizio di una scala
   · sul muro di fondo due porte, a sinistra la stanza dietro, a destra la
     casa, e il larario: un'edicola di stucco con il frontone; dipinti il
     Genio che sacrifica fra due Lari, Mercurio con la borsa, Bacco con la
     pantera, e sotto due serpenti verso un altare
   · nel dolio di mezzo del braccio a levante, 1385 monete di bronzo

   Che cosa è [ipotesi]: tutte le misure, il numero dei dolia sugli altri due
   bracci, il posto esatto del larario fra le porte, il vasellame, gli
   scaffali e le anfore. Le figure del larario sono sagome [disegno]: dicono
   chi c'è e dove, non com'è dipinto.

   Metri, nella griglia del lotto: x verso est, z verso sud, dalla strada.
   ===================================================================== */
import { CircleGeometry, CylinderGeometry, Group, Mesh, MeshStandardMaterial, Shape, ShapeGeometry, SphereGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { caso, pezzo, scatola, tornio } from './pezzi.js';

export const LOTTO = { w: 12, d: 20 };
const M = 0.4;
const SALA = { x0: 4.4, x1: 11.6, z1: 6.6 };                 // la sala del bancone
const FONDO = 10.4;                                          // le stanze dietro
export const PORTA = [4.8, 11.2];
export const BANCO = { h: 0.95, p: 0.65, x0: 6.9, x1: SALA.x1, z0: 0.10 };
const BRACCI = [                                             // nord, ponente, levante
  [BANCO.x0, BANCO.z0, BANCO.x1, BANCO.z0 + BANCO.p],
  [BANCO.x0, BANCO.z0 + BANCO.p, BANCO.x0 + BANCO.p, 3.1],
  [BANCO.x1 - BANCO.p, BANCO.z0 + BANCO.p, BANCO.x1, 3.6]
];
export const DOLIA = [
  [8.0, 0.42], [10.35, 0.42], [7.22, 1.55], [7.22, 2.45],
  [11.27, 1.35], [11.27, 2.15], [11.27, 2.95]
];
// l'oste dietro il braccio sulla strada, il cliente sul marciapiede
export const OSTE = { x: 9.2, z: BANCO.z0 + BANCO.p + 0.32 };
export const CLIENTE = { x: 9.12, z: BANCO.z0 - 0.40 };
const PORTE = [[4.9, 6.1], [9.5, 10.6]];                     // nel muro di fondo: la casa, la stanza dietro

// i muri, come rettangoli [x0, z0, x1, z1]; a ponente la bottega accanto è chiusa
export const MURI = [
  [0, 0, PORTA[0], M], [PORTA[1], 0, LOTTO.w, BANCO.z0],
  [SALA.x0 - M, M, SALA.x0, FONDO], [0, M, M, LOTTO.d - M], [LOTTO.w - M, 0, LOTTO.w, LOTTO.d - M],
  [SALA.x0, SALA.z1, PORTE[0][0], SALA.z1 + M], [PORTE[0][1], SALA.z1, PORTE[1][0], SALA.z1 + M], [PORTE[1][1], SALA.z1, SALA.x1, SALA.z1 + M],
  [7.6, SALA.z1 + M, 7.6 + M, FONDO], [SALA.x0 - M, FONDO, LOTTO.w, FONDO + M],
  [0, LOTTO.d - M, LOTTO.w, LOTTO.d]
];
const SCALA = [SALA.x0, 1.2, SALA.x0 + 0.75, 3.0];
export const INGOMBRI = [
  ...MURI, ...BRACCI, SCALA,
  // la bottega accanto e il resto della casa: chiusi, non si visitano
  [M, M, SALA.x0 - M, LOTTO.d - M], [SALA.x0 - M, FONDO + M, LOTTO.w - M, LOTTO.d - M],
  [OSTE.x - 0.3, OSTE.z - 0.3, OSTE.x + 0.3, OSTE.z + 0.3],
  [CLIENTE.x - 0.3, CLIENTE.z - 0.3, CLIENTE.x + 0.3, CLIENTE.z + 0.3],
  [SALA.x0, 4.3, SALA.x0 + 0.5, 6.2], [10.9, 5.0, SALA.x1, 6.5]
];

const COTTO = 0xa8623e, LEGNO = 0x6b4b32, INTONACO = 0xcdbb98, ROSSO = 0x8a3a2c, STUCCO = 0xd9cfb8, LAVA = 0x5a5652;
// i marmi di recupero sulla fronte del bancone
const MARMI = [0xd9d2c2, 0xcdc6b7, 0xbfae88, 0x9a9a92, 0xb39488, 0xddd6c8, 0x8c9488, 0xc6bcaa, 0xd2cabb, 0xaaa79d];

// una sagoma piatta dai punti, sul muro di fondo (guarda la strada, −z)
const sagoma = punti => { const s = new Shape(); punti.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); return new ShapeGeometry(s); };
const disco = (rx, ry) => { const g = new CircleGeometry(1, 20); g.scale(rx, ry, 1); return g; };

/** Lastre irregolari che riempiono un rettangolo w × h, centrato nell'origine:
    si taglia a caso finché i pezzi sono piccoli, poi si lascia la fuga. */
export function lastre(w, h, seme){
  const out = [];
  const area = P => P.reduce((a, [x, y], i) => { const [u, v] = P[(i + 1) % P.length]; return a + (x * v - u * y) / 2; }, 0);
  const taglia = (P, s, giro) => {
    if(giro > 12 || area(P) < 0.018 + 0.045 * caso(s)) { out.push(P); return; }
    let cx = 0, cy = 0; for(const [x, y] of P){ cx += x / P.length; cy += y / P.length; }
    // di traverso al lato più lungo, con un angolo a caso
    const xs = P.map(q => q[0]), ys = P.map(q => q[1]), largo = Math.max(...xs) - Math.min(...xs) > Math.max(...ys) - Math.min(...ys);
    const a = (largo ? 0 : Math.PI / 2) + (caso(s + 1) - 0.5) * 0.9, nx = Math.cos(a), ny = Math.sin(a);
    const d = q => (q[0] - cx) * nx + (q[1] - cy) * ny, A = [], B = [];
    P.forEach((q, i) => {
      const r = P[(i + 1) % P.length], u = d(q), v = d(r);
      (u < 0 ? A : B).push(q);
      if((u < 0) !== (v < 0)){ const t = u / (u - v), m = [q[0] + (r[0] - q[0]) * t, q[1] + (r[1] - q[1]) * t]; A.push(m); B.push(m); }
    });
    taglia(A, s * 1.7 + 3.1, giro + 1); taglia(B, s * 1.3 + 7.7, giro + 1);
  };
  taglia([[-w/2, -h/2], [w/2, -h/2], [w/2, h/2], [-w/2, h/2]], seme, 0);
  return out.map(P => {
    let cx = 0, cy = 0; for(const [x, y] of P){ cx += x / P.length; cy += y / P.length; }
    return P.map(([x, y]) => { const l = Math.hypot(x - cx, y - cy) || 1, k = 1 - Math.min(0.5, 0.006 / l); return [cx + (x - cx) * k, cy + (y - cy) * k]; });
  });
}

/** Il larario: l'edicola di stucco e le figure dipinte, centrato in x, y. */
function larario(X, Y, Z){
  const out = [], W = 1.5, H = 1.05;
  // chi guarda sta a nord: la sua sinistra è verso est (+x)
  const p = (g, c, x, y, k = 0) => { g.rotateY(Math.PI); out.push(pezzo(g, c, X - x, Y + y, Z - 0.012 - k * 0.003, { seme: 40 + x, varia: 0.05 })); };
  const b = (w, h, d, x, y) => out.push(pezzo(scatola(w, h, d), STUCCO, X + x, Y + y, Z - d / 2, { seme: 60 + x + y, varia: 0.05 }));
  p(sagoma([[-W/2, 0], [W/2, 0], [W/2, H], [-W/2, H]]), 0xddd0a6, 0, 0);
  for(const l of [-1, 1]){ b(0.11, H, 0.07, l * (W/2 + 0.055), H/2); b(0.17, 0.07, 0.10, l * (W/2 + 0.055), H - 0.02); b(0.17, 0.06, 0.10, l * (W/2 + 0.055), 0.03); }
  b(W + 0.34, 0.09, 0.12, 0, H + 0.045); b(W + 0.30, 0.05, 0.09, 0, -0.025);
  p(sagoma([[-W/2 - 0.12, H + 0.09], [W/2 + 0.12, H + 0.09], [0, H + 0.42]]), STUCCO, 0, 0);
  for(const l of [-1, 1]) out.push(pezzo(scatola(0.94, 0.06, 0.11), STUCCO, X + l * 0.44, Y + H + 0.27, Z - 0.055, { rz: -l * 0.363, seme: 71 + l, varia: 0.05 }));
  const PELLE = 0xa9704e, gonna = (x, h, w, c, y0 = 0.42) => p(sagoma([[-w, 0], [w, 0], [w * 0.62, h], [-w * 0.62, h]]), c, x, y0, 1);
  const figura = (x, c, { h = 0.34, w = 0.075, gambe = true } = {}) => {
    if(gambe) for(const l of [-1, 1]) p(sagoma([[l*0.03 - 0.014, 0.29], [l*0.03 + 0.014, 0.29], [l*0.026 + 0.016, 0.45], [l*0.026 - 0.016, 0.45]]), PELLE, x, 0, 1);
    gonna(x, h - (gambe ? 0.08 : 0), w, c, gambe ? 0.41 : 0.30);
    p(disco(0.034, 0.042), PELLE, x, 0.72, 2); p(disco(0.036, 0.022), 0x4a3324, x, 0.752, 3);
  };
  const braccio = (x, y, a, l, c = PELLE) => { const g = scatola(l, 0.024, 0.002); g.translate(l / 2, 0, 0); g.rotateZ(a); p(g, c, x, y, 2); };
  figura(0, 0xe9e2cf, { w: 0.085, h: 0.38, gambe: false });                        // il Genio in toga
  braccio(0.04, 0.60, -0.5, 0.13); p(sagoma([[-0.05, 0.30], [0.05, 0.30], [0.04, 0.44], [-0.04, 0.44]]), 0x9a8a70, 0.19, 0, 2); p(disco(0.03, 0.045), 0xc2542a, 0.19, 0.475, 2);
  for(const l of [-1, 1]){ figura(l * 0.36, 0x6f7f52); braccio(l * 0.36, 0.63, l > 0 ? 0.9 : Math.PI - 0.9, 0.13); p(disco(0.020, 0.030), 0xb08a4a, l * 0.36 + l * 0.09, 0.76, 3); }
  figura(-0.60, ROSSO); braccio(-0.60, 0.62, Math.PI + 0.6, 0.11); p(disco(0.026, 0.034), 0x5c4326, -0.685, 0.52, 3); p(disco(0.050, 0.012), 0x8a6a3a, -0.60, 0.775, 4);   // Mercurio e la borsa
  figura(0.60, 0x7a4a6a); braccio(0.60, 0.62, 0.5, 0.11); p(disco(0.02, 0.026), 0xc9b27a, 0.695, 0.70, 3);                                                                // Bacco
  p(disco(0.055, 0.026), 0xb08a4a, 0.50, 0.33, 3); p(disco(0.022, 0.022), 0xb08a4a, 0.545, 0.36, 3);
  for(const l of [-1, 1]) for(let i = 0; i < 26; i++){                              // i due serpenti verso l'altare
    const u = i / 25; p(disco(0.024 - 0.012 * (1 - u), 0.017), i % 2 ? 0x8a6a2e : 0x5d4a24, l * (0.66 - 0.52 * u), 0.13 + 0.035 * Math.sin(u * 13) + 0.07 * Math.max(0, u - 0.8) * 5, 1);
  }
  p(sagoma([[-0.055, 0.03], [0.055, 0.03], [0.045, 0.19], [-0.045, 0.19]]), 0xa08c70, 0, 0, 1); p(sagoma([[-0.72, 0.265], [0.72, 0.265], [0.72, 0.28], [-0.72, 0.28]]), ROSSO, 0, 0, 1);
  return out;
}

const anfora = h => tornio([[0, 0], [0.025, 0.01], [0.04, 0.08], [0.12, 0.28], [0.155, 0.48], [0.15, 0.62], [0.08, 0.74], [0.055, 0.80], [0.055, 0.93], [0.07, 0.95], [0.07, 1.0], [0.045, 1.0]].map(([r, y]) => [r * h, y * h]), 20);
const brocca = k => tornio([[0, 0], [.036, 0], [.060, .045], [.066, .085], [.056, .125], [.034, .155], [.034, .175], [.044, .196], [.030, .19]].map(([r, y]) => [r * k, y * k]), 18);
const scodella = () => tornio([[0, 0.004], [.03, 0], [.035, .01], [.075, .045], [.078, .05], [.070, .046], [0, .014]], 20);

/**
 * @param {number} x0 angolo nord-ovest del lotto, in unità della scena
 * @param {number} z0
 * @param {number} scala unità della scena per metro
 */
export function creaCaupona(x0, z0, scala, clip){
  const gruppo = new Group(); gruppo.position.set(x0, 0, z0); gruppo.scale.setScalar(scala); gruppo.name = 'caupona';
  const pietra = [], vivo = [];                             // vivo: solo la vigilia
  const L = SALA.x1 - SALA.x0;
  // pavimento di cocciopesto e pareti, con lo zoccolo rosso, come nel panificio [ipotesi]
  for(let i = 0; i < 5; i++) for(let j = 0; j < 7; j++)
    pietra.push(pezzo(scatola(L / 5, 0.02, FONDO / 7), 0x9c7a62, SALA.x0 + (i + 0.5) * L / 5, 0, (j + 0.5) * FONDO / 7, { seme: 600 + i * 10 + j, varia: 0.05 }));
  const parete = (xa, xb, za, zb) => {
    const w = Math.max(0.03, xb - xa), d = Math.max(0.03, zb - za), x = (xa + xb) / 2, z = (za + zb) / 2;
    pietra.push(pezzo(scatola(w, 2.95, d), INTONACO, x, 2.475, z, { seme: 700 + x + z, varia: 0.05 }));
    pietra.push(pezzo(scatola(w + 0.01, 1, d + 0.01), ROSSO, x, 0.5, z, { seme: 710 + x + z, varia: 0.06 }));
  };
  for(let i = 0; i < 6; i++){ const a = M + (FONDO - M) * i / 6, b = M + (FONDO - M) * (i + 1) / 6; parete(SALA.x0, SALA.x0, a, b); parete(SALA.x1, SALA.x1, a, b); }
  for(const z of [SALA.z1, SALA.z1 + M]){ parete(SALA.x0, PORTE[0][0], z, z); parete(PORTE[0][1], PORTE[1][0], z, z); parete(PORTE[1][1], SALA.x1, z, z); }
  for(const [a, b] of PORTE) for(const x of [a, b]) parete(x, x, SALA.z1, SALA.z1 + M);
  for(const [a, b] of PORTE) pietra.push(pezzo(scatola(b - a, 1.65, M), INTONACO, (a + b) / 2, 3.125, SALA.z1 + M / 2, { seme: 720 + a, varia: 0.05 }));
  parete(SALA.x0, SALA.x1, FONDO, FONDO); parete(7.6, 7.6, SALA.z1 + M, FONDO); parete(7.6 + M, 7.6 + M, SALA.z1 + M, FONDO);
  parete(SALA.x0, PORTA[0], M, M);

  // il bancone: muratura, lastre di marmo in pezzi irregolari, i dolia
  BRACCI.forEach(([a, b, c, d], k) => {
    pietra.push(pezzo(scatola(c - a, BANCO.h - 0.01, d - b), 0xb9a88c, (a + c) / 2, (BANCO.h - 0.01) / 2, (b + d) / 2, { seme: 20 + k }));
    const marmo = (w, h, seme, posa) => lastre(w, h, seme).forEach((P, i) => {
      const g = sagoma(P); posa(g); pietra.push(pezzo(g, MARMI[Math.floor(caso(seme + i * 3.3) * MARMI.length)], 0, 0, 0, { seme: seme + i, varia: 0.05 }));
    });
    const x = (a + c) / 2, z = (b + d) / 2;
    marmo(c - a, d - b, 11 + k * 17, g => { g.rotateX(-Math.PI / 2); g.translate(x, BANCO.h - 0.004, z); });
    // le fronti: verso la strada, e a ponente verso chi entra
    if(k === 0) marmo(c - a, BANCO.h - 0.03, 71, g => { g.rotateY(Math.PI); g.translate(x, BANCO.h / 2 - 0.015, b - 0.006); });
    if(k < 2) marmo(d - b, BANCO.h - 0.03, 83 + k, g => { g.rotateY(-Math.PI / 2); g.translate(a - 0.006, BANCO.h / 2 - 0.015, z); });
  });
  DOLIA.forEach(([x, z], i) => {
    pietra.push(pezzo(tornio([[0.17, 0], [0.225, 0.004], [0.235, 0.03], [0.215, 0.045], [0.175, 0.04], [0.165, 0.005]], 28), COTTO, x, BANCO.h - 0.005, z, { seme: 500 + i }));
    const g = new CircleGeometry(0.172, 24); g.rotateX(-Math.PI / 2);
    pietra.push(pezzo(g, 0x140d08, x, BANCO.h + 0.004, z, { seme: 1, varia: 0 }));
    if([1, 3, 5].includes(i)) vivo.push(pezzo(new CylinderGeometry(0.19, 0.19, 0.022, 24), LEGNO, x, BANCO.h + 0.052, z, { seme: 520 + i }), pezzo(new SphereGeometry(0.026, 10, 8), LEGNO, x, BANCO.h + 0.075, z, { seme: 521 + i }));
  });
  // la scala: i primi gradini in muratura
  for(let i = 0; i < 6; i++){ const h = 0.22 * (i + 1); pietra.push(pezzo(scatola(0.75, h, 0.30), LAVA, SALA.x0 + 0.375, h / 2, SCALA[3] - 0.15 - i * 0.30, { seme: 80 + i, varia: 0.12 })); }
  pietra.push(...larario(7.8, 1.25, SALA.z1 - 0.02));

  // vasellame, scaffale, anfore: la vigilia
  for(const [i, x, z, k] of [[0, 8.55, 0.30, 0.9], [1, 9.85, 0.58, 1.05], [2, 7.15, 2.0, 1.1]]) vivo.push(pezzo(brocca(k), COTTO, x, BANCO.h, z, { ry: i, seme: 130 + i }));
  for(let i = 0; i < 4; i++) vivo.push(pezzo(scodella(), 0x9c4a30, 9.78, BANCO.h + i * 0.018, 0.27, { seme: 140 + i }));
  for(let r = 0; r < 3; r++){
    const y = 1.25 + r * 0.42; vivo.push(pezzo(scatola(0.30, 0.035, 1.9), LEGNO, SALA.x0 + 0.17, y, 5.25, { seme: 150 + r }));
    for(let i = 0; i < 9; i++) if(caso(160 + r * 9 + i) > 0.18){
      const q = caso(190 + r * 9 + i); vivo.push(pezzo(q > 0.45 ? brocca(0.8 + q * 0.5) : scodella(), q > 0.7 ? 0x8c5236 : COTTO, SALA.x0 + 0.17, y + 0.018, 4.42 + i * 0.205, { ry: q * 6, seme: 200 + r * 9 + i }));
    }
  }
  for(let i = 0; i < 6; i++) vivo.push(pezzo(anfora(1.02 + caso(230 + i) * 0.08), i % 3 ? 0xb0805a : COTTO, SALA.x0 + 0.27, 0, 4.45 + i * 0.32, { rz: 0.10, ry: caso(240 + i) * 0.4, seme: 250 + i }));
  for(let i = 0; i < 5; i++) vivo.push(pezzo(anfora(1.0 + caso(260 + i) * 0.1), i % 2 ? 0xb0805a : 0x9a6a48, 11.33 - (i % 2) * 0.24, 0, 5.15 + i * 0.29, { rz: -0.10, seme: 270 + i }));

  const mat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.86, metalness: 0, clippingPlanes: clip, clipShadows: true });
  const mesh = lista => { const m = new Mesh(mergeGeometries(lista), mat); m.castShadow = m.receiveShadow = true; return m; };
  const fermi = mesh(pietra), cose = mesh(vivo);
  // il vino che scende dalla brocca nella coppa (posto: COPPA e spout in
  // strumenti/blender/protagonisti.py; l'oste guarda la strada, quindi x si specchia)
  const vino = new Mesh(new CylinderGeometry(0.0045, 0.003, 1, 8), new MeshStandardMaterial({ color: 0x5a0f18, roughness: 0.15, clippingPlanes: clip }));
  vino.visible = false;
  gruppo.add(fermi, cose, vino);
  let vigilia = true;

  return {
    gruppo, ombre: [fermi, cose],
    epoca(i){ vigilia = i === 0; cose.visible = vigilia; if(!vigilia) vino.visible = false; },
    /** fase del gesto dell'oste (0–1), e se lui si vede */
    update(_t, fase, ceLui){
      const v = vigilia && ceLui ? versa(fase) : null;
      vino.visible = !!v;
      if(v){ vino.scale.y = v.alto - v.basso; vino.position.set(OSTE.x - 0.080, (v.alto + v.basso) / 2, OSTE.z - 0.50); }
    }
  };
}

/** Il filo di vino, in metri: da dove a dove, o null se la brocca è dritta.
    L'oste versa nei primi due terzi del gesto, poi guarda la strada. */
export function versa(tutto){
  const fase = tutto * 1.5;
  if(fase < 0.375 || fase > 0.615) return null;
  const pieno = 0.997, bocca = 1.088, scende = Math.min(1, (fase - 0.375) / 0.012), finisce = Math.max(0, (fase - 0.60) / 0.015);
  const alto = bocca - (bocca - pieno) * finisce, basso = bocca - (bocca - pieno) * scende;
  return alto - basso > 0.002 ? { alto, basso } : null;
}
