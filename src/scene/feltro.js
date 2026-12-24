/* =====================================================================
   L'OFFICINA DI VERECONDO, FELTRAIO (IX.7.5-7)

   Che cosa viene dalle fonti (scavo parziale del 1912; schede e fotografie su
   pompeiiinpictures.com, IX.7.5, IX.7.6 e IX.7.7; Della Corte 1965, pp.
   279-280; Varone e Stefani 2009, pp. 407-411):
   · la bottega sul lato nord di Via dell'Abbondanza, e accanto la porta di casa
   · a levante dell'ingresso, Venere in piedi su una quadriga tirata da
     elefanti; sotto, i coactiliarii che fanno il feltro, con la scritta
     CIL IV 7838, e il nome di Verecondo (7839)
   · a ponente, Mercurio con caduceo, petaso e borsa che esce da un tempietto;
     sotto, una donna seduta al banco della bottega e un cliente seduto; le
     scritte CIL IV 7841-7844
   · il feltro si faceva sfregando e pressando peli di lepre o lana «morta»;
     la bottega faceva anche vesti costose (CIL IV 9083)

   Che cosa è [ipotesi]: tutto l'interno, perché lo scavo si fermò quasi alla
   facciata: i banchi, il focolare con il paiolo, gli scaffali, la stanza
   dietro, gli oggetti, e tutte le misure. Le pitture sono rifatte a grandi
   linee [disegno]: composizione e colori non sono una copia.

   Metri, nella griglia del lotto, dalla strada: z cresce verso il fondo (il
   nord), x verso ponente. La casa sta sul lato nord della via: la gira
   scene/visitabili.js.
   ===================================================================== */
import { CanvasTexture, CylinderGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace, SphereGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { caso, pezzo, rivesti, scatola, tornio } from './pezzi.js';

export const LOTTO = { w: 10, d: 12 };
const M = 0.4, W = LOTTO.w, D = LOTTO.d;
export const APERTURA = [5.0, 7.4];
const CASA = 2.4, FONDO = 7.2, PORTA = [6.9, 8.1];            // la casa accanto, chiusa; la stanza dietro
/** Guarda la strada; il banco gli sta davanti, con il piano a 86 cm. */
export const FELTRAIO = { x: 4.35, z: 4.75 };
export const BANCO = { x: FELTRAIO.x, z: FELTRAIO.z - 0.62, w: 1.7, d: 0.62, h: 0.86 };
const FOCOLARE = { x: 8.85, z: 4.5, w: 1.3, d: 1.2, h: 0.62 };
const TAVOLO = { x: 8.75, z: 1.75, w: 1.0, d: 1.7, h: 0.82 };

export const MURI = [
  [0, 0, APERTURA[0], M], [APERTURA[1], 0, W, M],
  [0, M, M, D - M], [W - M, M, W, D - M], [0, D - M, W, D],
  [CASA, M, CASA + M, D - M],
  [CASA + M, FONDO, PORTA[0], FONDO + M], [PORTA[1], FONDO, W - M, FONDO + M]
];
export const TETTI = [[-0.3, -0.3, 10.3, 6.1], [-0.3, 6.1, 10.3, 12.3]];
export const INGOMBRI = [
  ...MURI,
  [M, M, CASA, D - M],                                         // la casa accanto
  [BANCO.x - BANCO.w / 2, BANCO.z - BANCO.d / 2, BANCO.x + BANCO.w / 2, BANCO.z + BANCO.d / 2],
  [FELTRAIO.x - 0.25, FELTRAIO.z - 0.2, FELTRAIO.x + 0.25, FELTRAIO.z + 0.25],
  [FOCOLARE.x - FOCOLARE.w / 2, FOCOLARE.z - FOCOLARE.d / 2, W - M, FOCOLARE.z + FOCOLARE.d / 2],
  [TAVOLO.x - TAVOLO.w / 2, TAVOLO.z - TAVOLO.d / 2, W - M, TAVOLO.z + TAVOLO.d / 2],
  [2.8, 5.6, 3.35, FONDO],                                     // lo scaffale
  [2.8, 10.5, 5.6, D - M]                                      // le balle di lana, dietro
];

/* Il rotolo di feltro sotto le mani: gli stessi numeri di feltra() in
   strumenti/blender/protagonisti.py. */
export const ROTOLO = { r: 0.052, l: 0.62, corsa: 0.065, durata: 9.6, giro: 1.2, giri: 5 };
const liscio = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Di quanto il rotolo è andato avanti (metri), a una certa fase del gesto. */
export function rotola(fase){
  const s = fase * ROTOLO.durata, fine = ROTOLO.giro * ROTOLO.giri;
  return ROTOLO.corsa * Math.sin(2 * Math.PI * s / ROTOLO.giro) * liscio(0, 0.5, s) * (1 - liscio(fine - 0.5, fine, s));
}

const LEGNO = 0x73543a, SCURO = 0x54402e, INTONACO = 0xd0c09a, ROSSO = 0x8b3527, PIETRA = 0x8b8272, BRONZO = 0x7d6238;
const FELTRI = [0xb9a888, 0x7d3a2c, 0x51625f, 0xc39a4c, 0x4a4038, 0x9a8a70, 0x4f5f74];

/* Le due pitture della facciata, a grandi linee. */
function tela(larga, alta, disegna){
  const px = 170, c = document.createElement('canvas'); c.width = Math.round(larga * px); c.height = Math.round(alta * px);
  const g = c.getContext('2d'); disegna(g, c.width, c.height);
  for(let i = 0; i < 70; i++){                                  // il tempo e la polvere
    g.fillStyle = `rgba(206,190,156,${0.06 + caso(i + 900) * 0.15})`; g.beginPath(); g.ellipse(caso(i + 910) * c.width, c.height * caso(i + 990), 5 + caso(i + 930) * 26, 3 + caso(i + 940) * 12, caso(i) * 3, 0, 6.283); g.fill();
  }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t;
}
const bordo = (g, x, y, w, h, c, l = 7) => { g.strokeStyle = c; g.lineWidth = l; g.strokeRect(x + l / 2, y + l / 2, w - l, h - l); };
const scritta = (g, t, x, y, w, alta, colore) => { g.fillStyle = colore; g.font = `600 ${alta}px "Spectral", "Times New Roman", serif`; g.textAlign = 'center'; g.fillText(t, x, y, w); };
/** Una figura in piedi o seduta: veste, testa, un braccio. */
function figura(g, x, y, k, veste, { seduta = false, verso = 1, braccia = true, pelle = '#a8694a' } = {}){
  g.save(); g.translate(x, y); g.scale(verso * k, k);
  g.fillStyle = pelle; g.fillRect(-5, -14, 3.5, 14); g.fillRect(2, -14, 3.5, 14);
  g.fillStyle = veste; g.beginPath();
  if(seduta){ g.moveTo(-9, -44); g.lineTo(7, -44); g.lineTo(10, -28); g.lineTo(20, -26); g.lineTo(18, -10); g.lineTo(-10, -12); } else { g.moveTo(-8, -48); g.lineTo(8, -48); g.lineTo(12, -13); g.lineTo(-12, -13); }
  g.fill();
  g.strokeStyle = 'rgba(40,25,18,.35)'; g.lineWidth = 1; for(const a of [-4, 1, 5]){ g.beginPath(); g.moveTo(a, -40); g.lineTo(a * 1.4, -15); g.stroke(); }
  g.fillStyle = pelle; g.beginPath(); g.ellipse(0, -56, 5, 6.5, 0, 0, 6.283); g.fill(); g.fillStyle = '#3a271c'; g.beginPath(); g.arc(-0.6, -58.5, 5.4, 3.0, 6.4); g.fill();
  if(braccia){ g.strokeStyle = pelle; g.lineWidth = 3.4; g.lineCap = 'round'; for(const d of [0, 5]){ g.beginPath(); g.moveTo(6 - d, -44); g.lineTo(15, -35 + d * 0.4); g.lineTo(23, -32 + d); g.stroke(); } }
  g.restore();
}
function elefante(g, x, y, k, verso){
  g.save(); g.translate(x, y); g.scale(k * verso, k); g.fillStyle = '#7f7a72';
  g.beginPath(); g.ellipse(-4, -38, 25, 21, 0, 0, 6.283); g.fill(); for(const a of [-22, -10, 3, 13]) g.fillRect(a, -30, 8.5, 30);
  g.fillStyle = '#8d877d'; g.beginPath(); g.ellipse(19, -48, 14, 16, 0, 0, 6.283); g.fill();
  g.fillStyle = '#6b665f'; g.beginPath(); g.ellipse(10, -47, 9, 14, -0.15, 0, 6.283); g.fill();
  g.strokeStyle = '#8d877d'; g.lineCap = 'round'; g.lineWidth = 7; g.beginPath(); g.moveTo(28, -44); g.quadraticCurveTo(39, -28, 33, -9); g.stroke(); g.lineWidth = 4; g.beginPath(); g.moveTo(33, -9); g.quadraticCurveTo(33, -2, 40, -5); g.stroke();
  g.strokeStyle = '#eadfc4'; g.lineWidth = 3; g.beginPath(); g.moveTo(26, -36); g.quadraticCurveTo(36, -30, 42, -36); g.stroke();
  g.fillStyle = '#241a14'; g.beginPath(); g.arc(24, -52, 1.6, 0, 6.283); g.fill(); g.restore();
}
function venere(g, w, h){
  const m = h * 0.60;
  g.fillStyle = '#d6c08a'; g.fillRect(0, 0, w, m); g.fillStyle = '#ddd0ae'; g.fillRect(0, m, w, h - m);
  // il carro, come una prua, e la dea in piedi con il manto azzurro
  const cx = w / 2, by = m - 14;
  g.fillStyle = '#8c5a2c'; g.beginPath(); g.moveTo(cx - 62, by - 62); g.quadraticCurveTo(cx, by - 18, cx + 62, by - 62); g.lineTo(cx + 40, by - 20); g.lineTo(cx - 40, by - 20); g.fill();
  g.fillStyle = '#4c6f93'; g.beginPath(); g.moveTo(cx - 17, by - 134); g.lineTo(cx + 17, by - 134); g.lineTo(cx + 28, by - 40); g.lineTo(cx - 28, by - 40); g.fill();
  g.fillStyle = '#6d8fb0'; g.beginPath(); g.moveTo(cx - 17, by - 134); g.lineTo(cx - 4, by - 134); g.lineTo(cx + 6, by - 42); g.lineTo(cx - 27, by - 42); g.fill();
  g.fillStyle = '#c48c68'; g.fillRect(cx - 5, by - 144, 10, 12); g.beginPath(); g.ellipse(cx, by - 153, 10, 13, 0, 0, 6.283); g.fill();
  g.fillStyle = '#3f281b'; g.beginPath(); g.arc(cx, by - 157, 11.5, 3.0, 6.42); g.fill(); g.fillStyle = '#d2a540'; for(let i = -2; i <= 2; i++) g.fillRect(cx + i * 4.6 - 1.6, by - 177 + Math.abs(i) * 1.5, 3.2, 9); g.fillRect(cx - 11, by - 169, 22, 4);
  g.strokeStyle = '#d2a540'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx + 34, by - 165); g.lineTo(cx + 26, by - 48); g.stroke(); g.strokeStyle = '#c48c68'; g.lineWidth = 6; g.beginPath(); g.moveTo(cx + 14, by - 126); g.lineTo(cx + 30, by - 108); g.stroke();
  for(const v of [1, -1]){ elefante(g, cx + v * 128, by, 1.22, v); elefante(g, cx + v * 62, by + 2, 1.30, v); }
  g.fillStyle = '#7b3527'; g.fillRect(0, m - 5, w, 10);
  // sotto: i feltrai ai banchi, uno mostra la pezza finita
  scritta(g, 'VETTIVM · FIRMVM · AED · QVACTILIARI · ROG', w / 2, m + 31, w - 40, 21, '#7e2c20');
  const y = h - 20, passo = w / 5;
  for(let i = 0; i < 4; i++){
    const x = passo * (i + 0.42); figura(g, x, y, 1.12, ['#b9a27a', '#8e4a34', '#c7b48c', '#7d6a4e'][i], { verso: i % 2 ? -1 : 1 });
    const t = x + (i % 2 ? -34 : 34); g.fillStyle = '#6e4a2c'; g.fillRect(t - 20, y - 34, 40, 5); g.fillRect(t - 17, y - 30, 4, 30); g.fillRect(t + 13, y - 30, 4, 30); g.fillStyle = '#d8cba9'; g.beginPath(); g.ellipse(t, y - 38, 16, 5, 0, 0, 6.283); g.fill();
  }
  figura(g, w - passo * 0.52, y, 1.2, '#7a3b30', { braccia: false }); g.fillStyle = '#9b3a2a'; g.fillRect(w - passo * 0.52 - 26, y - 50, 52, 27); g.fillStyle = '#d9c48c'; g.fillRect(w - passo * 0.52 - 26, y - 30, 52, 4);
  scritta(g, 'VERECVNDVS', w - passo * 0.55, h - 7, 90, 12, '#2a1d17'); bordo(g, 0, 0, w, h, '#7b3527', 9);
}
function mercurio(g, w, h){
  scritta(g, '', 0, 0, 1, 1, '#000'); g.fillStyle = '#d9c9a0'; g.fillRect(0, 0, w, h);
  scritta(g, 'HOLCONIVM · PRISCVM · IIVIR', w / 2, 30, w - 24, 20, '#7e2c20'); scritta(g, 'I · D · D · R · P · O · V · F', w / 2, 52, w - 60, 16, '#2a1d17');
  const a = 66, m = h * 0.64; g.fillStyle = '#cdb47c'; g.fillRect(0, a, w, m - a);
  const cx = w / 2, by = m - 10;                                // il tempietto, con il dio sulla soglia
  g.fillStyle = '#e7dcc0'; g.fillRect(cx - 66, by - 8, 132, 8); for(const s of [-1, 1]){ g.fillRect(cx + s * 54 - 7, by - 142, 14, 134); g.fillRect(cx + s * 54 - 10, by - 147, 20, 6); }
  g.fillStyle = '#4a2f26'; g.fillRect(cx - 46, by - 141, 92, 133); g.fillStyle = '#9c4432'; g.beginPath(); g.moveTo(cx - 74, by - 146); g.lineTo(cx, by - 184); g.lineTo(cx + 74, by - 146); g.fill();
  g.fillStyle = '#e7dcc0'; g.beginPath(); g.moveTo(cx - 52, by - 150); g.lineTo(cx, by - 175); g.lineTo(cx + 52, by - 150); g.fill();
  figura(g, cx, by - 6, 1.75, '#93402f', { braccia: false, pelle: '#b87a56' });
  g.fillStyle = '#d2a540'; g.beginPath(); g.ellipse(cx, by - 113, 17, 4.5, 0, 0, 6.283); g.fill(); g.beginPath(); g.arc(cx, by - 114, 9, 3.14, 6.283); g.fill();
  g.strokeStyle = '#b87a56'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - 12, by - 82); g.lineTo(cx - 29, by - 60); g.moveTo(cx + 12, by - 82); g.lineTo(cx + 28, by - 74); g.stroke();
  g.fillStyle = '#c99a3c'; g.beginPath(); g.ellipse(cx - 31, by - 48, 8, 11, 0, 0, 6.283); g.fill();        // la borsa
  g.strokeStyle = '#d2a540'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx + 26, by - 46); g.lineTo(cx + 34, by - 116); g.stroke(); g.lineWidth = 2; for(const r of [0, 11]){ g.beginPath(); g.arc(cx + 34 + r * 0.12, by - 119 - r, 5.4, 0, 6.283); g.stroke(); }
  g.fillStyle = '#7b3527'; g.fillRect(0, m - 4, w, 8);
  scritta(g, 'CN · HELVIVM · SABINVM · AED · D · R · P · O · V · F', w / 2, m + 24, w - 24, 15, '#7e2c20');
  const y = h - 18;                                             // la donna al banco, il cliente seduto a destra
  g.fillStyle = '#6e4a2c'; g.fillRect(w * 0.08, y - 78, w * 0.22, 4); g.fillRect(w * 0.08, y - 50, w * 0.22, 4); g.fillRect(w * 0.08, y - 78, 4, 78); g.fillRect(w * 0.30 - 4, y - 78, 4, 78);
  for(let i = 0; i < 6; i++){ g.fillStyle = ['#8e3a2b', '#c7a04a', '#5a6f74'][i % 3]; g.fillRect(w * 0.10 + (i % 3) * 14, y - (i < 3 ? 88 : 60), 11, 10); }
  figura(g, w * 0.44, y, 1.2, '#5f7a6a', { seduta: true }); g.fillStyle = '#6e4a2c'; g.fillRect(w * 0.50, y - 36, w * 0.20, 5); g.fillRect(w * 0.52, y - 32, 4, 32); g.fillRect(w * 0.67, y - 32, 4, 32); g.fillStyle = '#c96a4a'; g.fillRect(w * 0.55, y - 43, 24, 8);
  figura(g, w * 0.85, y, 1.2, '#a9793f', { seduta: true, verso: -1 }); bordo(g, 0, 0, w, h, '#7b3527', 9);
}

/**
 * @param {number} x0 angolo del lotto sulla strada, in unità della scena
 * @param {number} z0
 * @param {number} scala unità della scena per metro
 */
export function creaFeltro(x0, z0, scala, clip){
  const gruppo = new Group(); gruppo.position.set(x0, 0, z0); gruppo.scale.setScalar(scala); gruppo.name = 'feltro';
  const fermi = [], vivo = [];
  for(let i = 0; i < 5; i++) for(let j = 0; j < 8; j++) fermi.push(pezzo(scatola(1.36, 0.02, 1.45), 0x8f7660, 2.8 + (i + 0.5) * 1.36, 0, 0.1 + (j + 0.5) * 1.44, { seme: i * 7 + j, varia: 0.05 }));
  rivesti(fermi, MURI, (x, z) => x > CASA + M && x < W - M && z > 0.1 && z < D - M, { intonaco: INTONACO, zoccolo: ROSSO, alto: 0.9 });
  // la porta di casa (IX.7.6), chiusa, sulla facciata
  fermi.push(pezzo(scatola(1.24, 2.5, 0.05), PIETRA, 1.35, 1.25, -0.01, { seme: 5 }));
  for(let i = 0; i < 6; i++) fermi.push(pezzo(scatola(0.165, 2.35, 0.05), SCURO, 0.92 + i * 0.172, 1.18, -0.04, { seme: 6 + i, varia: 0.14 }));
  for(const y of [0.45, 1.2, 1.95]) for(let i = 0; i < 6; i++) fermi.push(pezzo(new SphereGeometry(0.022, 6, 4), BRONZO, 0.92 + i * 0.172, y, -0.07));

  // il banco del feltro, con una pezza sotto il rotolo
  const tavolo = (b, spessa = 0.07) => { vivo.push(pezzo(scatola(b.w, spessa, b.d), LEGNO, b.x, b.h - spessa / 2, b.z, { seme: b.x })); for(const p of [-1, 1]) for(const q of [-1, 1]) vivo.push(pezzo(scatola(0.09, b.h - spessa, 0.09), SCURO, b.x + p * (b.w / 2 - 0.09), (b.h - spessa) / 2, b.z + q * (b.d / 2 - 0.08), { seme: p + q * 2 + b.x })); };
  tavolo(BANCO); tavolo(TAVOLO);
  vivo.push(pezzo(scatola(0.86, 0.006, 0.46), 0xcfc3a6, BANCO.x, BANCO.h + 0.003, BANCO.z, { seme: 21, varia: 0.05 }));
  const ciotola = (x, y, z, k, c, dentro) => vivo.push(pezzo(tornio([[0, 0], [.07 * k, 0], [.13 * k, .08 * k], [.14 * k, .09 * k], [.12 * k, .085 * k], [0, .03 * k]], 20), c, x, y, z, { seme: x }), pezzo(new CylinderGeometry(0.11 * k, 0.11 * k, 0.004, 18), dentro, x, y + 0.07 * k, z, { varia: 0.02 }));
  ciotola(BANCO.x + 0.68, BANCO.h, BANCO.z, 1, 0xa8623e, 0x6a5436);
  // sul tavolo i pettini, i ciuffi di lana e di pelo, i cappelli finiti
  const ciuffo = (x, y, z, k, c, n) => { for(let i = 0; i < n; i++){ const a = caso(x * 9 + i) * 6.283, q = caso(z * 7 + i) * k; vivo.push(pezzo(new SphereGeometry(0.07 + caso(i + x) * 0.05, 7, 5).scale(1.2, 0.75, 1), c, x + Math.cos(a) * q, y + 0.045 + caso(i + 31) * k * 0.45, z + Math.sin(a) * q, { ry: a, seme: i + x, varia: 0.08 })); } };
  ciuffo(TAVOLO.x, TAVOLO.h, 1.3, 0.16, 0xd6ccb4, 14); ciuffo(TAVOLO.x + 0.05, TAVOLO.h, 1.85, 0.12, 0x8c7458, 10);
  for(const z of [2.2, 2.4]){ vivo.push(pezzo(scatola(0.24, 0.025, 0.05), LEGNO, TAVOLO.x - 0.2, TAVOLO.h + 0.013, z, { seme: z })); for(let i = 0; i < 11; i++) vivo.push(pezzo(scatola(0.006, 0.006, 0.09), BRONZO, TAVOLO.x - 0.31 + i * 0.022, TAVOLO.h + 0.013, z - 0.065)); }
  const cappello = (x, y, z, c, tesa) => vivo.push(pezzo(tornio(tesa ? [[.19, .004], [.20, .012], [.11, .022], [.095, .09], [.05, .125], [0, .13]] : [[.105, 0], [.11, .05], [.075, .13], [.02, .175], [0, .18]], 22), c, x, y, z, { seme: x + z, varia: 0.05 }));
  // lo scaffale: feltri piegati e cappelli
  for(const y of [0.35, 0.95, 1.55, 2.1]) vivo.push(pezzo(scatola(0.5, 0.045, 1.5), LEGNO, 3.07, y, 6.4, { seme: y }));
  for(const z of [5.66, 7.14]) vivo.push(pezzo(scatola(0.5, 2.2, 0.05), SCURO, 3.07, 1.1, z, { seme: z }));
  for(let i = 0; i < 12; i++){ const y = [0.373, 0.973, 1.573][i % 3], z = 5.9 + Math.floor(i / 3) * 0.33, n = 3 + Math.floor(caso(i) * 5); if(i % 3 === 2){ cappello(3.08, y, z + 0.03, FELTRI[i % 7], i % 2); continue; } for(let k = 0; k < n; k++) vivo.push(pezzo(scatola(0.36, 0.04, 0.27), FELTRI[(i * 3 + (k >> 1)) % 7], 3.07, y + 0.02 + k * 0.042, z, { ry: (caso(i + k) - 0.5) * 0.08, seme: i * 9 + k, varia: 0.06 })); }
  // le pezze appese al muro di ponente e una tunica con le strisce
  vivo.push(pezzo(scatola(0.05, 0.05, 1.7), LEGNO, W - M - 0.12, 2.5, 6.15, { seme: 40 }));
  for(let i = 0; i < 4; i++) for(let k = 0; k < 5; k++) vivo.push(pezzo(scatola(0.03, 1.15, 0.074), FELTRI[(i * 2 + 1) % 7], W - M - 0.12 + 0.018 * Math.sin(k * 2.1), 1.93, 5.42 + i * 0.41 + k * 0.072, { seme: 41 + i, varia: 0.04 }));
  // il focolare con il paiolo del bagno caldo
  const F = FOCOLARE;
  fermi.push(pezzo(scatola(F.w, F.h, F.d), PIETRA, F.x, F.h / 2, F.z, { seme: 50 }), pezzo(scatola(0.03, 0.34, 0.5), 0x171312, F.x - F.w / 2 - 0.005, 0.30, F.z));
  vivo.push(pezzo(tornio([[0, 0], [.20, .02], [.33, .16], [.36, .34], [.39, .36], [.345, .36], [.32, .18], [.18, .05]], 28), BRONZO, F.x, F.h, F.z, { seme: 51, varia: 0.14 }), pezzo(new CylinderGeometry(0.335, 0.335, 0.01, 26), 0x5b4a33, F.x, F.h + 0.28, F.z, { varia: 0.03 }));
  vivo.push(pezzo(new CylinderGeometry(0.014, 0.018, 0.9, 8), LEGNO, F.x + 0.1, F.h + 0.55, F.z + 0.08, { rz: -0.35 }));
  // ceste e balle di lana
  const cesta = (x, z, c) => { vivo.push(pezzo(tornio([[0, .02], [.22, 0], [.30, .38], [.32, .40], [.285, .37], [0, .30]], 22), 0xa98a55, x, 0, z, { seme: x + z })); ciuffo(x, 0.32, z, 0.17, c, 12); };
  cesta(7.75, 6.55, 0xd9cfb8); cesta(9.1, 3.05, 0x8c7458);
  for(let i = 0; i < 5; i++) vivo.push(pezzo(new SphereGeometry(0.45, 14, 10).scale(1, 0.72, 0.9), [0xc9bc9c, 0xb7a684][i % 2], 3.35 + (i % 3) * 0.86 + (i > 2 ? 0.43 : 0), i > 2 ? 0.86 : 0.31, 11.05, { ry: i, seme: 60 + i }));
  for(let i = 0; i < 3; i++) for(let k = 0; k < 14; k++) vivo.push(pezzo(scatola(0.095, 1.35, 0.022), FELTRI[(i * 3) % 7], 4.0 + i * 1.75 + k * 0.094, 1.55, 8.9 + 0.014 * Math.sin(k * 1.9), { seme: 70 + i, varia: 0.03 }));
  vivo.push(pezzo(scatola(W - 2 * M - CASA - M + 0.4, 0.045, 0.045), LEGNO, 6.2, 2.24, 8.9, { seme: 75 }));

  const mat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0, side: DoubleSide, clippingPlanes: clip, clipShadows: true });
  const mesh = lista => { const m = new Mesh(mergeGeometries(lista), mat); m.castShadow = m.receiveShadow = true; return m; };
  const muri = mesh(fermi), cose = mesh(vivo);
  // il rotolo che gira sotto le mani, con il bordo della pezza che si vede
  const rot = new Group(); rot.position.set(BANCO.x, BANCO.h + 0.006 + ROTOLO.r, 0);
  const parti = [pezzo(new CylinderGeometry(ROTOLO.r, ROTOLO.r, ROTOLO.l, 22).rotateZ(Math.PI / 2), 0xc7b999, 0, 0, 0, { varia: 0.05 }), pezzo(scatola(ROTOLO.l, 0.010, 0.03), 0xa99a7a, 0, ROTOLO.r - 0.002, 0), pezzo(new CylinderGeometry(0.014, 0.014, ROTOLO.l + 0.22, 8).rotateZ(Math.PI / 2), LEGNO, 0, 0, 0)];
  const rotolo = mesh(parti); rotolo.receiveShadow = false; rot.add(rotolo);
  const brace = new Mesh(scatola(0.02, 0.10, 0.36), new MeshBasicMaterial({ color: 0xd9541a, clippingPlanes: clip })); brace.position.set(F.x - F.w / 2 - 0.018, 0.19, F.z);
  gruppo.add(muri, cose, rot, brace);
  for(const [a, b, y, h, disegna] of [[2.3, 4.85, 1.95, 2.55, venere], [7.6, 9.4, 1.95, 2.55, mercurio]]){
    const p = new Mesh(new PlaneGeometry(b - a, h), new MeshStandardMaterial({ map: tela(b - a, h, disegna), roughness: 0.92, clippingPlanes: clip }));
    p.rotation.y = Math.PI; p.position.set((a + b) / 2, y, -0.03); p.receiveShadow = true; gruppo.add(p);
  }
  return {
    gruppo, ombre: [muri, cose, rotolo],
    epoca(i){ cose.visible = rot.visible = brace.visible = i === 0; },
    update(t, fase){
      const d = rotola(fase); rot.position.z = FELTRAIO.z - 0.50 - d; rot.rotation.x = -d / ROTOLO.r;
      brace.material.color.setRGB(0.80 + 0.10 * Math.sin(t * 4.3), 0.24 + 0.05 * Math.sin(t * 6.1), 0.05);
      return false;
    }
  };
}
