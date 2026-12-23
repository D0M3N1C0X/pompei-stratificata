/* =====================================================================
   L'INTONACO DELLE FACCIATE: manifesti elettorali e scrostature

   I testi sono veri: manifesti dipinti (programmata) letti sulle facciate di
   Via dell'Abbondanza, con il numero del Corpus Inscriptionum Latinarum, IV.
   Lettura dalle schede di pompeiiinpictures.com (I.6.7, I.7.1, I.8.8, III.2.1,
   III.5.1, IX.7.1, IX.7.7, IX.11.2, IX.13.1-3), che riportano la banca dati
   Clauss/Slaby. Qui stanno sulla stessa via, ma [ipotesi] su quale casa, a che
   altezza e con che caratteri; le abbreviazioni sono quelle consuete.

   Le scrostature e i colori degli zoccoli, diversi da casa a casa, sono
   [disegno].
   ===================================================================== */
import { BufferAttribute, BufferGeometry, CanvasTexture, Color, Mesh, MeshStandardMaterial, SRGBColorSpace } from 'three';
import { caso } from './pezzi.js';

const px = n => { const c = document.createElement('canvas'); c.width = c.height = n; return c; };

/** Righe come dipinte (la prima, il candidato, più grande) e numero del CIL IV. */
export const MANIFESTI = [
  { righe:['CN HELVIVM SABINVM', 'AED D R P O V F', 'AEGLE ROGAT'], cil:7862 },
  { righe:['HOLCONIVM PRISCVM', 'II VIR', 'FVLLONES VNIVERSI ROG'], cil:7164 },
  { righe:['C LOLLIVM FVSCVM', 'II VIR V A S P P', 'ASELLINAS ROGANT', 'NEC SINE ZMYRINA'], cil:7863 },
  { righe:['POPIDIVM SECVNDVM', 'AED STEPHANVS ROG'], cil:7172 },
  { righe:['C IVLIVM POLYBIVM', 'AED O V F', 'PLACIDVS CLIENS ROG'], cil:7279 },
  { righe:['VETTIVM FIRMVM', 'AED QVACTILIARI ROG'], cil:7838 },
  { righe:['CN HELVIVM SABINVM', 'AED D R P O V F', 'MARIA ROGAT'], cil:7866 },
  { righe:['SEVERVM AED', 'POLYBIVS ROGAT'], cil:7945 },
  { righe:['CN AVDIVM AED', 'CLIENTES ROGANT'], cil:7808 },
  { righe:['L POPIDIVM AMPLIATVM', 'AED PAQVIVS ROG'], cil:7210 },
  { righe:['VEIENTONEM AED', 'PRIMANVS ROG'], cil:7212 },
  { righe:['L ALBVCIVM', 'AED O V F'], cil:7215 },
  { righe:['L CEIVM SECVNDVM', 'II VIR O V F', 'TREBIVS NEC SINE'], cil:7627 },
  { righe:['Q POSTVMIVM MODESTVM', 'Q O V F'], cil:7629 },
  { righe:['FIRMVM AED', 'PASCIVS FACIT'], cil:7721 },
  { righe:['CN HELVIVM SABIN', 'AED V P VICINI ROG'], cil:7928 }
];
/** Zoccoli: rosso, il più comune, poi nero, giallo ocra, bruno. */
export const ZOCCOLI = [0x7c4536, 0x7c4536, 0x7c4536, 0x46403c, 0x967238, 0x64503f];
export const zoccolo = (x, z) => ZOCCOLI[Math.floor(caso(x * 0.37 + z * 1.13) * ZOCCOLI.length)];

/** I tratti di muro pieno di una facciata lunga L, fra la porta e le botteghe: [da, a]. */
export function tratti(L, fronte){
  const vani = [[L/2 - 0.3, L/2 + 0.3], ...fronte.botteghe.map(b => [b.a - 0.34, b.a + 0.34])].sort((p, q) => p[0] - q[0]);
  const out = []; let da = 0.08;
  for(const [a, b] of [...vani, [L - 0.08, L]]){ if(a - da > 0.12) out.push([da, a]); da = Math.max(da, b); }
  return out;
}

const COL = 4, RIG = 4;                                       // l'atlante dei manifesti
function atlante(){
  const c = px(2048), g = c.getContext('2d'), W = 2048 / COL, H = 1024 / RIG; c.height = 1024;
  MANIFESTI.forEach((m, i) => {
    const x = (i % COL) * W, y = Math.floor(i / COL) * H;
    g.save(); g.beginPath(); g.rect(x, y, W, H); g.clip();
    // la mano di bianco sotto la scritta, dai bordi irregolari
    g.fillStyle = 'rgba(226,217,196,0.92)'; g.beginPath();
    for(let k = 0; k <= 40; k++){
      const a = k / 40 * Math.PI * 2, u = Math.cos(a), v = Math.sin(a), q = 1 / Math.max(Math.abs(u), Math.abs(v)), s = 0.93 + 0.06 * caso(i * 50 + k % 40);
      g.lineTo(x + W/2 + u * q * W/2 * s, y + H/2 + v * q * H/2 * s);
    }
    g.fill();
    g.fillStyle = i % 5 === 3 ? '#2c2623' : '#8c2c1e'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const alte = m.righe.map((_, r) => r === 0 ? 1.7 : 1), tot = alte.reduce((p, q) => p + q, 0); let yy = y + H * 0.10;
    m.righe.forEach((riga, r) => {
      const h = H * 0.80 * alte[r] / tot, testo = riga.replace(/ /g, '·');
      g.save(); g.font = `${Math.round(h * 0.98)}px "Trajan Pro", "Cormorant SC", "Times New Roman", serif`;
      // lettere alte e strette, come le dipingevano: la riga riempie la larghezza
      const largo = g.measureText(testo).width, meta = W * (r === 0 ? 0.86 : 0.70);
      g.translate(x + W/2, yy + h/2); g.scale(Math.min(meta / largo, 1.0), 1); g.fillText(testo, 0, 0); g.restore(); yy += h;
    });
    g.globalCompositeOperation = 'destination-out';           // consumato dal sole e dalla pioggia
    for(let k = 0; k < 260; k++){ g.globalAlpha = 0.25 + caso(i * 300 + k) * 0.5; const r = 0.6 + caso(k * 3 + i) ** 3 * 6; g.beginPath(); g.arc(x + caso(k + i * 71) * W, y + caso(k * 7 + i * 13) * H, r, 0, 7); g.fill(); }
    g.restore();
  });
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}
function macchie(){                                           // quattro forme frastagliate, bianco su nero
  const c = px(512), g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#fff';
  for(let i = 0; i < 4; i++){
    const x = 128 + (i % 2) * 256, y = 128 + (i >> 1) * 256; g.beginPath();
    for(let k = 0; k < 72; k++){ const a = k / 72 * Math.PI * 2, r = 78 + 22 * Math.sin(a * 2 + i * 1.7) + 14 * Math.sin(a * 5 + i) + 9 * (caso(k + i * 90) - 0.5) * 2; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.86); }
    g.fill();
  }
  return new CanvasTexture(c);
}

/* Un quadro verticale sul lato bi di una casa, che si legge dalla strada. */
function quadro(out, casa, bi, a, y, w, h, fuori, [u0, v0, u1, v1]){
  const [x, z, W, D] = casa, n = [[0, -1], [0, 1], [-1, 0], [1, 0]][bi], destra = [n[1], -n[0]];
  const c = bi === 0 ? [x + a, z] : bi === 1 ? [x + a, z + D] : bi === 2 ? [x, z + a] : [x + W, z + a];
  const p = (s, t) => [c[0] + n[0] * fuori + destra[0] * s * w/2, y + t * h/2, c[1] + n[1] * fuori + destra[1] * s * w/2];
  const q = [[p(-1, -1), u0, v0], [p(1, -1), u1, v0], [p(1, 1), u1, v1], [p(-1, 1), u0, v1]];
  for(const i of [0, 1, 2, 0, 2, 3]){ out.p.push(...q[i][0]); out.uv.push(q[i][1], q[i][2]); out.n.push(n[0], 0, n[1]); }
}
const geometria = o => { const g = new BufferGeometry(); for(const [k, v, n] of [['position', o.p, 3], ['normal', o.n, 3], ['uv', o.uv, 2]]) g.setAttribute(k, new BufferAttribute(new Float32Array(v), n)); return g; };

/** Dove vanno manifesti e scrostature: solo dati, così si prova senza grafica. */
export function disponi(case_, suVia){
  const manifesti = [], scrostate = []; let k = 0;
  for(const casa of case_){
    const fr = casa.fronte; if(!fr) continue;
    const bi = fr.porta.bi, L = bi < 2 ? casa[2] : casa[3];
    tratti(L, fr).forEach(([a, b], i) => {
      const lung = b - a, seme = casa[0] * 1.7 + casa[1] * 3.1 + i * 13;
      const scritta = suVia(casa) && lung > 0.42 && caso(seme) < 0.75;
      if(scritta){ const w = Math.min(0.62, lung - 0.06); manifesti.push({ casa, bi, a:(a + b) / 2, y:0.46 + caso(seme + 2) * 0.05, w, h:w / 2, quale:k++ % MANIFESTI.length }); }
      if(casa.intonacata && caso(seme + 5) < 0.42){
        const w = Math.min(lung * 0.9, 0.35 + caso(seme + 6) * 0.45), h = w * (0.6 + caso(seme + 7) * 0.4), y = (scritta ? 0.80 : 0.42 + caso(seme + 8) * 0.32);
        scrostate.push({ casa, bi, a:a + w/2 + (lung - w) * caso(seme + 9), y:Math.max(y, 0.27 + h/2 * 0.6), w, h, forma:Math.floor(caso(seme + 10) * 4) });
      }
    });
  }
  return { manifesti, scrostate };
}

/** @param {{color, normal, mappa}} pietra l'opus incertum che si vede sotto l'intonaco; mappa: mappaMondo di textures.js */
export function creaIntonaci(case_, suVia, pietra, clip){
  const { manifesti, scrostate } = disponi(case_, suVia), A = { p:[], n:[], uv:[] }, B = { p:[], n:[], uv:[] };
  for(const m of manifesti){ const c = m.quale % COL, r = Math.floor(m.quale / COL); quadro(A, m.casa, m.bi, m.a, m.y, m.w, m.h, 0.006, [c / COL, 1 - (r + 1) / RIG, (c + 1) / COL, 1 - r / RIG]); }
  for(const s of scrostate){ const c = s.forma % 2, r = s.forma >> 1; quadro(B, s.casa, s.bi, s.a, s.y, s.w, s.h, 0.003, [c / 2, r / 2, (c + 1) / 2, (r + 1) / 2]); }
  const matA = new MeshStandardMaterial({ map:atlante(), transparent:true, depthWrite:false, roughness:0.95, metalness:0, clippingPlanes:clip, polygonOffset:true, polygonOffsetFactor:-2 });
  const matB = new MeshStandardMaterial({ color:new Color(0xf0e8da), map:pietra.color, normalMap:pietra.normal, alphaMap:macchie(), alphaTest:0.5, roughness:1, metalness:0, clippingPlanes:clip, polygonOffset:true, polygonOffsetFactor:-1 });
  pietra.mappa(matB, 1);
  const scritte = new Mesh(geometria(A), matA), nude = new Mesh(geometria(B), matB);
  scritte.receiveShadow = nude.receiveShadow = true; scritte.name = 'manifesti'; nude.name = 'scrostature';
  return { scritte, nude, quanti:{ manifesti:manifesti.length, scrostature:scrostate.length }, dove:manifesti };
}
