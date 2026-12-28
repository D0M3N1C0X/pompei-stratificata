/* =====================================================================
   GLI OGGETTI IN STRADA, la vigilia: anfore, ceste e panche contro le
   facciate, carri fermi al bordo della carreggiata, fontane pubbliche.

   Il carro è un plaustrum: un piano di assi su due ruote piene, con il timone
   (en.wikipedia, «Roman roads»). Misure, posti, quantità e carichi di tutto
   sono [ipotesi]; le fontane hanno la vasca di lastre e il pilastro con il
   getto, senza seguirne una vera.

   Niente rnd(): la sorte viene dalla posizione. Si disegna solo ciò che è
   vicino, tutto in una mesh.
   ===================================================================== */
import { BatchedMesh, CylinderGeometry, DoubleSide, Group, Matrix4, MeshStandardMaterial, Object3D, SphereGeometry, TorusGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { caso, pezzo, scatola, tornio } from './pezzi.js';
import { tratti } from './intonaci.js';
import { GIRO } from './tabernae.js';

const M = 1/4, LEGNO = 0x6d4c33, CHIARO = 0x8f6e4a, COTTO = 0xa8663f, VIMINI = 0xa98652, PIETRA = 0x9b9484;
export const VEDE = { anfore:16, ceste:14, panca:18, carro:40, fontana:50 };

/* I modelli, in metri. Contro il muro: x lungo la facciata, -z verso la strada. */
const anfora = (x, z, h, seme, rz = 0) => pezzo(tornio([[0.015, 0], [0.05, 0.10], [0.15, 0.36], [0.17, 0.62], [0.13, 0.78], [0.055, 0.86], [0.055, 0.98], [0.075, 1.0], [0.04, 1.0]].map(([r, y]) => [r, y * h]), 9), COTTO, x, 0, z, { seme, rz, varia:0.14 });
const manici = (x, z, h, seme) => [-1, 1].map(s => pezzo(scatola(0.02, 0.2 * h, 0.03), COTTO, x + s * 0.095, 0.86 * h, z, { seme, rz:s * 0.18 }));
const cesta = (x, z, r, h, seme, pieno) => [
  pezzo(tornio([[r * 0.72, 0], [r * 0.9, h * 0.5], [r, h], [r * 1.06, h], [r * 0.94, h * 0.9], [r * 0.8, h * 0.72]], 11), VIMINI, x, 0, z, { seme, varia:0.2 }),
  pezzo(new SphereGeometry(r * 0.88, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.42, 1), pieno, x, h * 0.74, z, { seme:seme + 1, varia:0.3 })];
const ruota = (z, r) => [
  pezzo(new CylinderGeometry(r, r, 0.07, 18).rotateX(Math.PI / 2), CHIARO, 0, r, z, { seme:z * 9, varia:0.16 }),
  pezzo(new TorusGeometry(r, 0.025, 4, 18), 0x3f3a36, 0, r, z, { seme:3 }),
  pezzo(new CylinderGeometry(0.09, 0.09, 0.16, 8).rotateX(Math.PI / 2), LEGNO, 0, r, z, { seme:4 }),
  ...[-1, 1].map(s => pezzo(scatola(0.09, r * 1.5, 0.02), LEGNO, s * r * 0.36, r, z + Math.sign(z) * 0.045, { seme:5 + s }))];

export const MODELLI = {
  anfore: () => [0, 1, 2, 3].flatMap(i => { const x = -0.5 + i * 0.34, z = -0.24 - (i % 2) * 0.16, h = 0.94 + caso(i + 60) * 0.12; return [anfora(x, z, h, 60 + i), ...manici(x, z, h, 60 + i)]; }),
  ceste: () => [...cesta(-0.34, -0.33, 0.24, 0.3, 80, 0x7d8a45), ...cesta(0.2, -0.36, 0.28, 0.26, 83, 0xb98d4a), ...cesta(0.72, -0.28, 0.2, 0.34, 86, 0x8d3f33)],
  panca: () => [
    pezzo(scatola(1.5, 0.09, 0.42), 0xb7ad99, 0, 0.445, -0.23, { seme:90, varia:0.06 }),
    pezzo(scatola(1.4, 0.4, 0.36), PIETRA, 0, 0.2, -0.2, { seme:91, varia:0.12 })],
  /* Il carro, x lungo il timone; staccato dalle bestie poggia con la punta. */
  carro: () => {
    const p = [], y = 0.62;
    for(let i = 0; i < 6; i++) p.push(pezzo(scatola(2.3, 0.05, 0.19), i % 2 ? CHIARO : LEGNO, 0, y, -0.5 + i * 0.2, { seme:100 + i, varia:0.16 }));
    for(const z of [-0.6, 0.6]){
      p.push(pezzo(scatola(2.4, 0.09, 0.08), LEGNO, 0, y - 0.03, z, { seme:110 + z }), pezzo(scatola(2.3, 0.06, 0.04), CHIARO, 0, y + 0.38, z, { seme:112 + z }));
      for(let i = 0; i < 5; i++) p.push(pezzo(scatola(0.05, 0.4, 0.04), LEGNO, -1.05 + i * 0.52, y + 0.2, z, { seme:115 + i }));
    }
    p.push(pezzo(scatola(0.05, 0.36, 1.2), CHIARO, 1.12, y + 0.2, 0, { seme:121 }), pezzo(scatola(3.1, 0.09, 0.09), LEGNO, 2.2, y - 0.06, 0, { seme:122 }), pezzo(scatola(0.08, 0.08, 1.3), LEGNO, 3.6, y - 0.02, 0, { seme:123 }));
    for(let i = 0; i < 4; i++) p.push(pezzo(new SphereGeometry(0.3, 9, 7).scale(1.15, 0.62, 0.85), 0xb3a07c, -0.72 + (i % 2) * 0.62 + (i > 1 ? 0.3 : 0), y + (i > 1 ? 0.42 : 0.19), i % 2 ? 0.24 : -0.24, { seme:130 + i, ry:caso(i) * 0.8, varia:0.08 }));
    // il piano si abbassa verso il timone, girando sull'asse delle ruote
    const giu = new Matrix4().makeTranslation(0, 0.48, 0).multiply(new Matrix4().makeRotationZ(-0.135)).multiply(new Matrix4().makeTranslation(0, -0.48, 0));
    for(const g of p) g.applyMatrix4(giu);
    return [...p, ...ruota(-0.76, 0.48), ...ruota(0.76, 0.48), pezzo(new CylinderGeometry(0.05, 0.05, 1.5, 7).rotateX(Math.PI / 2), LEGNO, 0, 0.48, 0, { seme:140 })];
  },
  /* La vasca di quattro lastre, 1,6 × 1,2 m, e il pilastro con il getto. */
  fontana: () => [
    ...[-1, 1].flatMap(s => [pezzo(scatola(1.6, 0.78, 0.16), PIETRA, 0, 0.39, s * 0.52, { seme:150 + s, varia:0.1 }), pezzo(scatola(0.16, 0.78, 0.88), 0x918a7b, s * 0.72, 0.39, 0, { seme:153 + s, varia:0.1 })]),
    pezzo(scatola(1.28, 0.02, 0.88), 0x4f6a70, 0, 0.66, 0, { seme:156, varia:0.03 }),
    pezzo(scatola(0.44, 1.35, 0.34), 0xa59d8b, 0, 0.675, -0.76, { seme:157, varia:0.08 }),
    pezzo(scatola(0.52, 0.09, 0.42), 0xb1a996, 0, 1.38, -0.76, { seme:158 }),
    pezzo(new CylinderGeometry(0.15, 0.17, 0.09, 12).rotateX(Math.PI / 2), 0xb9b09c, 0, 1.08, -0.57, { seme:159 }),
    pezzo(new CylinderGeometry(0.028, 0.028, 0.14, 7).rotateX(Math.PI / 2), 0x6e5a3a, 0, 1.06, -0.48, { seme:160 }),
    pezzo(new CylinderGeometry(0.014, 0.026, 0.40, 6), 0x9fb6ba, 0, 0.86, -0.39, { seme:161, varia:0.02 })]
};

/** Che cosa sta contro le facciate: solo sui tratti pieni, non davanti a porte e botteghe. */
export function controMuro(case_){
  const out = [];
  for(const casa of case_){
    const fr = casa.fronte; if(!fr) continue;
    const bi = fr.porta.bi, [x, z, w, d] = casa, L = bi < 2 ? w : d;
    tratti(L, fr).forEach(([a, b], i) => {
      const q = caso(casa[0] * 2.3 + casa[1] * 0.9 + i * 17), lung = b - a;
      const tipo = q < 0.13 ? 'anfore' : q < 0.24 ? 'ceste' : q < 0.36 ? 'panca' : null;
      if(!tipo || lung < 0.5) return;
      const s = a + 0.24 + (lung - 0.48) * caso(q * 991);
      out.push({ tipo, x:bi < 2 ? x + s : bi === 2 ? x : x + w, z:bi < 2 ? (bi ? z + d : z) : z + s, y:0, giro:GIRO[bi] });
    });
  }
  return out;
}
/** I carri fermi nelle vie larghe, lontano dagli incroci: via, versi e lato secondo la posizione. */
export function carriFermi(strade, incroci, dentro){
  const out = [];
  for(const s of strade){
    if(s.w * 4 < 4.4) continue;                               // deve restare il posto per passare
    const [ax, az] = s.a, L = Math.hypot(s.b[0] - ax, s.b[1] - az), ux = (s.b[0] - ax) / L, uz = (s.b[1] - az) / L;
    for(let k = 0, d = 9; d < L - 6; d += 24, k++){
      const t = d + caso(ax + az + k * 5) * 10, lato = caso(az + k * 3 + 1) < 0.5 ? -1 : 1, o = lato * (s.w / 2 - 0.25);
      const x = ax + ux * t - uz * o, z = az + uz * t + ux * o;
      if(t > L - 4 || !dentro(x, z) || incroci.some(([cx, cz]) => Math.hypot(cx - x, cz - z) < 4.5)) continue;
      out.push({ tipo:'carro', x, z, y:-s.hh, giro:Math.atan2(-uz, ux) + (caso(k + ax) < 0.5 ? Math.PI : 0) });
    }
  }
  return out;
}
/* Quanto occupa a terra ogni oggetto, in metri: [x0, z0, x1, z1] del modello.
   Il timone del carro resta fuori: si scavalca. */
export const INGOMBRO = {
  anfore:[-0.69, -0.58, 0.72, 0], ceste:[-0.6, -0.66, 0.94, 0], panca:[-0.75, -0.44, 0.75, 0],
  carro:[-1.25, -0.88, 1.25, 0.88], fontana:[-0.8, -0.95, 0.8, 0.6]
};
/** Il rettangolo a terra di un oggetto, in unità della scena. */
export function aTerra({ tipo, x, z, giro }){
  const [a, b, c, d] = INGOMBRO[tipo], cos = Math.cos(giro) * M, sin = Math.sin(giro) * M;
  const px = [], pz = [];
  for(const u of [a, c]) for(const v of [b, d]){ px.push(x + u * cos + v * sin); pz.push(z - u * sin + v * cos); }
  return { x0:Math.min(...px), z0:Math.min(...pz), x1:Math.max(...px), z1:Math.max(...pz) };
}
/**
 * Dove non si passa. Un controllo a parte da quello dei muri (MURI_TUTTI in
 * app.js): gli oggetti ci sono solo in certe epoche, e stanno a ridosso delle case.
 * @param {{ tipo:string, x:number, z:number, giro:number }[]} oggetti
 */
export function creaIngombri(oggetti){
  const LATO = 4, MASSIMO = 0.2, celle = new Map(), k = (i, j) => i * 4096 + j;
  for(const o of oggetti){
    const r = { ...aTerra(o), resta:o.tipo === 'fontana' };
    for(let i = Math.floor((r.x0 - MASSIMO) / LATO); i <= Math.floor((r.x1 + MASSIMO) / LATO); i++)
      for(let j = Math.floor((r.z0 - MASSIMO) / LATO); j <= Math.floor((r.z1 + MASSIMO) / LATO); j++)
        celle.set(k(i, j), [...celle.get(k(i, j)) || [], r]);
  }
  /** Il corpo, un cerchio di questo raggio (fino a 0,2), tocca un oggetto? Fuori dalla vigilia restano le fontane. */
  return (x, z, raggio, vigilia) => (celle.get(k(Math.floor(x / LATO), Math.floor(z / LATO))) || []).some(r => {
    if(!vigilia && !r.resta) return false;
    const dx = Math.max(r.x0 - x, 0, x - r.x1), dz = Math.max(r.z0 - z, 0, z - r.z1);
    return dx * dx + dz * dz < raggio * raggio;
  });
}

export function creaArredi(oggetti, clip){
  const gruppo = new Group(); gruppo.name = 'arredi della strada';
  const mat = new MeshStandardMaterial({ vertexColors:true, roughness:0.92, metalness:0, side:DoubleSide, clippingPlanes:clip, clipShadows:true });
  const D = new Object3D(); D.scale.setScalar(M);
  const usati = Object.keys(MODELLI).filter(t => oggetti.some(o => o.tipo === t));
  const geo = usati.map(t => mergeGeometries(MODELLI[t]()));
  // una BatchedMesh: tipi diversi in una sola chiamata di disegno
  const mesh = new BatchedMesh(oggetti.length, geo.reduce((n, g) => n + g.attributes.position.count, 0), 0, mat);
  const id = Object.fromEntries(usati.map((t, i) => [t, mesh.addGeometry(geo[i])]));
  const pezzi = oggetti.map(o => {
    const n = mesh.addInstance(id[o.tipo]);
    D.position.set(o.x, o.y, o.z); D.rotation.y = o.giro; D.updateMatrix(); mesh.setMatrixAt(n, D.matrix); mesh.setVisibleAt(n, false);
    return { n, o };
  });
  mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.sortObjects = false; gruppo.add(mesh);
  let ux = Infinity, uz = Infinity, vigilia = true, ultima = null;
  return {
    gruppo, materiale:mat, ombre:[mesh],
    // le fontane restano in tutte le epoche, il resto è della vigilia
    epoca(i){ vigilia = i === 0; },
    update(p){
      if(ultima === vigilia && Math.hypot(p.x - ux, p.z - uz) < 1) return;
      ultima = vigilia; ux = p.x; uz = p.z; let quanti = 0;
      for(const { n, o } of pezzi){
        const si = (vigilia || o.tipo === 'fontana') && Math.hypot(o.x - ux, o.z - uz) < VEDE[o.tipo];
        if(si) quanti++;
        if(mesh.getVisibleAt(n) !== si) mesh.setVisibleAt(n, si);
      }
      mesh.visible = quanti > 0;
    },
    quanti:() => Object.fromEntries(usati.map(t => [t, oggetti.filter(o => o.tipo === t).length]))
  };
}
