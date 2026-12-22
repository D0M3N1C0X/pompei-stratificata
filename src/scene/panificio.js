/* =====================================================================
   IL PANIFICIO DI POPIDIO PRISCO (VII.2.22)

   Che cosa viene dalle fonti (pulizia e rilievo dell'École française de
   Rome, N. Monteix e altri; A. Mau 1886, p. 47; fotografie dal 1868 in poi su
   pompeiiinpictures.com):
   · quattro macine di pietra lavica in fila, su un lastricato di blocchi di
     basalto; il forno in fondo, visibile dalla porta
   · un'impastatrice di pietra con la lama
   · sul muro a destra di chi entra, gli appoggi di un bancone o tavolo
   I pani tondi a spicchi sono quelli carbonizzati di Pompei.

   Che cosa è [ipotesi]: tutte le misure (il rilievo è in scala 1:100, ma non
   l'ho letto), la forma del forno sopra la bocca, gli scaffali. L'impastatrice
   stava in una stanza sua: qui è una sala sola, per vederla dalla porta. Il
   posto: il Vicolo Storto nella scena non c'è, la porta dà su Via della
   Fortuna, dallo stesso isolato [regia].

   Metri, nella griglia del lotto: x verso est, z verso sud, dalla strada.
   ===================================================================== */
import { BoxGeometry, BufferAttribute, Group, LatheGeometry, Matrix4, Mesh, MeshBasicMaterial,
         MeshStandardMaterial, SphereGeometry, Color, Vector2, CircleGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const LOTTO = { w: 10, d: 20 };
const PORTA = [2.6, 5.8];                                   // l'apertura sulla strada
const MURO = 0.4;
const MACINE = [4.4, 7.1, 9.8, 12.5].map(z => [7.3, z]);
const FORNO = { x0: 2.9, x1: 7.1, z0: 14.8, z1: 18.8, h: 2.3 };
export const TAVOLO = { x: 2.1, z: 5.2, w: 1.9, d: 0.7, h: 0.86 };
export const FORNAIO = { x: TAVOLO.x, z: TAVOLO.z + 0.62 }; // dietro il tavolo, verso la strada

// i muri, come rettangoli [x0, z0, x1, z1]
export const MURI = [
  [0, 0, PORTA[0], MURO], [PORTA[1], 0, LOTTO.w, MURO],
  [0, MURO, MURO, LOTTO.d - MURO], [LOTTO.w - MURO, MURO, LOTTO.w, LOTTO.d - MURO],
  [0, LOTTO.d - MURO, LOTTO.w, LOTTO.d]
];
// dove non si passa: i muri e gli arredi
export const INGOMBRI = [
  ...MURI,
  ...MACINE.map(([x, z]) => [x - 0.7, z - 0.7, x + 0.7, z + 0.7]),
  [FORNO.x0, FORNO.z0, FORNO.x1, FORNO.z1],
  [TAVOLO.x - TAVOLO.w / 2, TAVOLO.z - TAVOLO.d / 2, TAVOLO.x + TAVOLO.w / 2, FORNAIO.z + 0.25],
  [1.0, 11.3, 2.2, 12.5], [MURO, 7.4, 0.85, 10.2]
];

const LAVA = 0x5a5652, BASALTO = 0x4e4d4b, MATTONE = 0x9a5a42, INTONACO = 0xb9a88c, LEGNO = 0x6b4b32, PANE = 0xa8703a, PASTA = 0xe6d8b6;
// una sorte ripetibile, senza toccare il generatore della città
const caso = k => { const n = Math.sin(k * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); };

function pezzo(geo, colore, x, y, z, { ry = 0, rz = 0, varia = 0.10, seme = 1 } = {}){
  const g = geo.index ? geo.toNonIndexed() : geo;
  g.applyMatrix4(new Matrix4().makeRotationZ(rz)); g.applyMatrix4(new Matrix4().makeRotationY(ry)); g.translate(x, y, z);
  const n = g.attributes.position.count, col = new Float32Array(n * 3), P = g.attributes.position;
  const c = new Color(colore), tono = 1 + (caso(seme * 7.7 + x * 3.1 + z) - 0.5) * varia * 2;
  for(let i = 0; i < n; i++){
    // il colore varia piano con la posizione, uguale per i vertici che coincidono
    const v = tono * (1 + varia * 0.7 * Math.sin(P.getX(i) * 9.1 + P.getY(i) * 13.7 + P.getZ(i) * 7.3));
    col[i*3] = c.r * v; col[i*3+1] = c.g * v; col[i*3+2] = c.b * v;
  }
  g.setAttribute('color', new BufferAttribute(col, 3));
  g.deleteAttribute('uv');
  return g;
}
const scatola = (w, h, d) => new BoxGeometry(w, h, d);
const tornio = (punti, n = 28) => new LatheGeometry(punti.map(([r, y]) => new Vector2(r, y)), n);

// il pane tondo a otto spicchi
function pane(raggio){
  const g = new SphereGeometry(1, 40, 10), P = g.attributes.position;
  for(let i = 0; i < P.count; i++){
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i), r = Math.hypot(x, z);
    const solco = Math.pow(Math.abs(Math.cos(Math.atan2(z, x) * 4)), 10) * Math.min(1, r * 3) * Math.max(0, y + 0.3);
    const k = 1 - 0.13 * solco;
    P.setXYZ(i, x * raggio * k, Math.max(-0.35, y) * raggio * 0.42 * (1 - 0.35 * solco), z * raggio * k);
  }
  g.computeVertexNormals();
  return g;
}

/**
 * @param {number} x0 angolo nord-ovest del lotto, in unità della scena
 * @param {number} z0
 * @param {number} scala unità della scena per metro
 */
export function creaPanificio(x0, z0, scala, clip){
  const gruppo = new Group(); gruppo.position.set(x0, 0, z0); gruppo.scale.setScalar(scala); gruppo.name = 'panificio';
  const pietra = [], vivo = [];                             // vivo: solo la vigilia (legno, pane)

  // pavimento di terra battuta e intonaco delle pareti, con lo zoccolo rosso
  // [ipotesi]. Servono anche alla luce: l'ombra cotta nel terreno e nei muri
  // della città (scene/luce.js) è quella della casa che c'era prima qui
  const W = LOTTO.w, D = LOTTO.d, M = MURO;
  for(let i = 0; i < 5; i++) for(let j = 0; j < 10; j++)
    pietra.push(pezzo(scatola((W - 2*M) / 5, 0.02, (D - M) / 10), 0x8d7a60, M + (i + 0.5) * (W - 2*M) / 5, 0, (j + 0.5) * (D - M) / 10, { seme: 600 + i * 10 + j, varia: 0.05 }));
  const parete = (x0, x1, z0, z1) => {
    const w = Math.max(0.03, x1 - x0), d = Math.max(0.03, z1 - z0), x = (x0 + x1) / 2, z = (z0 + z1) / 2;
    pietra.push(pezzo(scatola(w, 2.95, d), 0xcdbb98, x, 2.475, z, { seme: 700 + x + z, varia: 0.05 }));
    pietra.push(pezzo(scatola(w + 0.01, 1, d + 0.01), 0x8a4a3a, x, 0.5, z, { seme: 710 + x + z, varia: 0.06 }));
  };
  for(let z = M; z < D - M - 0.01; z += (D - 2*M) / 8){ parete(M, M, z, z + (D - 2*M) / 8); parete(W - M, W - M, z, z + (D - 2*M) / 8); }
  parete(M, W - M, D - M, D - M); parete(M, PORTA[0], M, M); parete(PORTA[1], W - M, M, M);

  // il lastricato di basalto attorno alle macine
  let s = 1;
  for(let z = 2.6; z < 14.4; z += 0.62) for(let x = 5.35; x < 9.3; x += 0.74){
    const dx = (caso(++s) - 0.5) * 0.12, dz = (caso(++s) - 0.5) * 0.10;
    pietra.push(pezzo(scatola(0.66 + dx, 0.04, 0.55 + dz), BASALTO, x + 0.3 + ((Math.round(z / 0.62) % 2) ? 0.2 : 0), 0.012 + caso(++s) * 0.012, z, { ry: (caso(++s) - 0.5) * 0.12, seme: s, varia: 0.14 }));
  }
  // le macine: basamento in muratura, la meta, il catillus a clessidra
  MACINE.forEach(([x, z], i) => {
    const giro = [0.4, 1.2, 0.1, 2.0][i];
    pietra.push(pezzo(tornio([[0, 0], [0.70, 0], [0.70, 0.38], [0.66, 0.43], [0.42, 0.45], [0.36, 0.62], [0, 0.62]]), INTONACO, x, 0, z, { seme: i + 2 }));
    pietra.push(pezzo(tornio([[0.40, 0.56], [0.415, 0.62], [0.30, 0.86], [0.225, 1.02], [0.225, 1.10], [0.30, 1.26], [0.405, 1.50], [0.39, 1.52], [0.35, 1.50], [0.17, 1.10], [0, 1.08]], 32), LAVA, x, 0, z, { seme: i + 9, varia: 0.16 }));
    // le due orecchie per la stanga
    for(const v of [0, Math.PI]) pietra.push(pezzo(scatola(0.15, 0.16, 0.18), LAVA, x + Math.cos(giro + v) * 0.27, 1.06, z - Math.sin(giro + v) * 0.27, { ry: giro + v, seme: i }));
    vivo.push(pezzo(scatola(1.75, 0.085, 0.085), LEGNO, x + Math.cos(giro) * 0.28, 1.06, z - Math.sin(giro) * 0.28, { ry: giro, seme: i }));
  });
  // il forno: il massiccio, la bocca ad arco, la volta
  const fx = (FORNO.x0 + FORNO.x1) / 2, fw = FORNO.x1 - FORNO.x0, fd = FORNO.z1 - FORNO.z0, zf = FORNO.z0;
  pietra.push(pezzo(scatola(fw, 0.95, fd), INTONACO, fx, 0.475, zf + fd / 2, { seme: 21 }));
  for(const l of [-1, 1]) pietra.push(pezzo(scatola((fw - 0.95) / 2, FORNO.h - 0.95, fd), INTONACO, fx + l * (0.95 + (fw - 0.95) / 2) / 2, 0.95 + (FORNO.h - 0.95) / 2, zf + fd / 2, { seme: 22 + l }));
  pietra.push(pezzo(scatola(0.95, FORNO.h - 1.62, fd), INTONACO, fx, 1.62 + (FORNO.h - 1.62) / 2, zf + fd / 2, { seme: 25 }));
  pietra.push(pezzo(scatola(1.35, 0.09, 0.32), LAVA, fx, 0.96, zf - 0.12, { seme: 26 }));      // il piano davanti alla bocca
  for(let i = 0; i <= 12; i++){                              // i mattoni dell'arco
    const a = Math.PI * i / 12;
    pietra.push(pezzo(scatola(0.24, 0.115, 0.14), MATTONE, fx + Math.cos(a) * 0.52, 1.12 + Math.sin(a) * 0.46, zf - 0.02, { rz: a, seme: 30 + i, varia: 0.18 }));
  }
  for(const l of [-1, 1]) for(let i = 0; i < 2; i++) pietra.push(pezzo(scatola(0.24, 0.07, 0.14), MATTONE, fx + l * 0.52, 1.03 + i * 0.075, zf - 0.02, { seme: 50 + i + l, varia: 0.18 }));
  const volta = new SphereGeometry(1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2); volta.scale(1.75, 0.85, 1.7);
  pietra.push(pezzo(volta, INTONACO, fx, FORNO.h - 0.05, zf + fd / 2, { seme: 60, varia: 0.06 }));
  // l'impastatrice di pietra
  pietra.push(pezzo(tornio([[0, 0], [0.50, 0], [0.55, 0.12], [0.55, 0.66], [0.52, 0.68], [0.44, 0.66], [0.40, 0.18], [0, 0.16]], 32), LAVA, 1.6, 0, 11.9, { seme: 70, varia: 0.16 }));
  // il tavolo sui suoi appoggi, i pani, la pasta
  for(const l of [-1, 1]) pietra.push(pezzo(scatola(0.24, TAVOLO.h - 0.07, TAVOLO.d - 0.08), INTONACO, TAVOLO.x + l * (TAVOLO.w / 2 - 0.2), (TAVOLO.h - 0.07) / 2, TAVOLO.z, { seme: 80 + l }));
  vivo.push(pezzo(scatola(TAVOLO.w, 0.07, TAVOLO.d), LEGNO, TAVOLO.x, TAVOLO.h - 0.035, TAVOLO.z, { seme: 84 }));
  for(const [i, x, z] of [[0, -0.72, -0.08], [1, -0.50, 0.15], [2, 0.72, -0.12]]) vivo.push(pezzo(pane(0.105), PASTA, TAVOLO.x + x, TAVOLO.h + 0.015, TAVOLO.z + z, { ry: i, seme: 90 + i, varia: 0.03 }));
  // gli scaffali sul muro di ponente, con i pani cotti
  for(let r = 0; r < 3; r++){
    const y = 0.75 + r * 0.45;
    vivo.push(pezzo(scatola(0.40, 0.04, 2.7), LEGNO, 0.62, y, 8.8, { seme: 100 + r }));
    for(let i = 0; i < 9; i++) if(caso(200 + r * 9 + i) > 0.2)
      vivo.push(pezzo(pane(0.10 + caso(300 + i + r) * 0.012), PANE, 0.62 + (caso(400 + i * 3 + r) - 0.5) * 0.06, y + 0.035, 7.62 + i * 0.295, { ry: caso(500 + i) * 6, seme: 110 + r * 9 + i, varia: 0.12 }));
  }
  for(const z of [7.5, 10.1]) vivo.push(pezzo(scatola(0.40, 1.75, 0.05), LEGNO, 0.62, 0.875, z, { seme: 130 + z }));

  const mat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0, clippingPlanes: clip, clipShadows: true });
  const mesh = lista => { const m = new Mesh(mergeGeometries(lista), mat); m.castShadow = m.receiveShadow = true; return m; };
  const fermi = mesh(pietra), legno = mesh(vivo);
  // l'interno del forno e la brace; la pasta che cede sotto le mani
  const buio = new Mesh(new CircleGeometry(0.62, 24), new MeshBasicMaterial({ color: 0x0b0806, clippingPlanes: clip }));
  buio.position.set(fx, 1.22, zf + 0.10); buio.rotation.y = Math.PI;
  const brace = new Mesh(scatola(0.86, 0.10, 0.02), new MeshBasicMaterial({ color: 0xff6a1e, clippingPlanes: clip }));
  brace.position.set(fx, 1.02, zf + 0.085);
  const gp = new SphereGeometry(1, 28, 14); gp.scale(0.19, 0.036, 0.12);
  const pasta = new Mesh(gp, new MeshStandardMaterial({ color: PASTA, roughness: 0.7, clippingPlanes: clip }));
  pasta.position.set(FORNAIO.x, TAVOLO.h + 0.024, FORNAIO.z - 0.50); pasta.castShadow = pasta.receiveShadow = true;
  gruppo.add(fermi, legno, buio, brace, pasta);

  return {
    gruppo, ombre: [fermi, legno, pasta],
    /** la vigilia c'è chi lavora; dopo restano pietra e muratura */
    epoca(i){ legno.visible = brace.visible = pasta.visible = i === 0; },
    /** fase del gesto (0–1): le mani premono a metà del ciclo */
    update(t, fase){
      if(!brace.visible) return;
      const k = 0.85 + 0.10 * Math.sin(t * 5.3) + 0.05 * Math.sin(t * 12.1);
      brace.material.color.setRGB(1.0 * k, 0.32 * k, 0.07 * k);
      const premi = 0.5 - 0.5 * Math.cos(fase * Math.PI * 2);
      pasta.scale.set(1 + 0.05 * premi, 1 - 0.18 * premi, 1 + 0.12 * premi);
    }
  };
}
