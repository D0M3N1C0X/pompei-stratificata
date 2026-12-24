/* =====================================================================
   I TETTI DELLE CASE

   Falde inclinate di tegole e coppi: una verso la strada e una verso il
   cortile, con il colmo a metà della fascia dei muri; le case strette hanno
   un tetto a padiglione. Prima erano gradoni di scatole. Pendenza, sporgenza
   e misure delle tegole sono [ipotesi]: nessun tetto del generatore viene da
   un rilievo.

   Da lontano le tegole sono una texture; sulle case vicine a chi cammina i
   coppi sono in rilievo, con la testa che si vede dalla strada [disegno].
   ===================================================================== */
import { BufferAttribute, BufferGeometry, Color, DoubleSide, Group, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial, Vector3 } from 'three';
import { caso } from './pezzi.js';

export const PENDE = 0.40, SPORGE = 0.15, SPESSO = 0.035;     // 22°; 60 cm; 14 cm
const FASCIA = 1;                                           // i muri del generatore: 4 m
export const COPPI = { passo:0.125, vicino:11, massimo:1500 };

/** Dove passano il colmo e la gronda interna; dentro null se non c'è cortile. */
export function sezione(w, d, padiglione = false){
  const corto = Math.min(w, d), cortile = !padiglione && corto > 2 * (FASCIA + SPORGE) + 0.4;
  return { colmo:cortile ? FASCIA / 2 : corto / 2, dentro:cortile ? FASCIA + SPORGE : null };
}
/* Punto del tetto: lato bi (0 nord, 1 sud, 2 ovest, 3 est), a lungo il lato, s verso l'interno. */
const punto = ([x, z, w, d], bi, a, s, y) => bi === 0 ? [x + a, y, z + s] : bi === 1 ? [x + a, y, z + d - s] : bi === 2 ? [x + s, y, z + a] : [x + w - s, y, z + a];

/**
 * I quattro lati del tetto di un rettangolo [x, z, w, d], con la gronda alla quota y0;
 * padiglione: senza cortile, qualunque sia la misura.
 * @param {{rett:number[], y0:number, padiglione?:boolean}} casa
 * @returns {{p:number[], uv:number[]}[]} triangoli e coordinate della texture (una tegola ogni 33 cm)
 */
export function lati({ rett, y0, padiglione }){
  const [, , w, d] = rett, { colmo, dentro } = sezione(w, d, padiglione), base = y0 - 0.03, cima = base + (colmo + SPORGE) * PENDE;
  return [0, 1, 2, 3].map(bi => {
    const L = bi < 2 ? w : d, p = [], uv = [], K = 0.2, obl = Math.hypot(1, PENDE);
    const quad = (s0, y0_, s1, y1, v0, v1) => {
      const q = [[s0, s0, y0_, v0], [L - s0, s0, y0_, v0], [L - s1, s1, y1, v1], [s1, s1, y1, v1]];
      for(const i of [0, 1, 2, 0, 2, 3]){ const [a, s, y, v] = q[i]; p.push(...punto(rett, bi, a, s, y)); uv.push(a * K, v * K); }
    };
    quad(-SPORGE, base, colmo, cima, 0, (colmo + SPORGE) * obl);
    quad(-SPORGE, base - SPESSO, -SPORGE, base, 0, SPESSO);                // la fronte della gronda
    quad(-SPORGE, base - SPESSO, 0.02, base - SPESSO, 0, SPORGE);          // il sottogronda
    if(dentro !== null){
      quad(dentro, base, colmo, cima, 0, (dentro - colmo) * obl);
      quad(dentro, base - SPESSO, dentro, base, 0, SPESSO);
      quad(FASCIA - 0.02, base - SPESSO, dentro, base - SPESSO, 0, SPORGE);
    }
    return { p, uv };
  });
}
function geometria(parti){
  const g = new BufferGeometry(), p = new Float32Array(parti.reduce((n, q) => n + q.p.length, 0)), uv = new Float32Array(p.length / 3 * 2);
  let i = 0, j = 0;
  for(const q of parti){ p.set(q.p, i); uv.set(q.uv, j); i += q.p.length; j += q.uv.length; }
  g.setAttribute('position', new BufferAttribute(p, 3)); g.setAttribute('uv', new BufferAttribute(uv, 2)); g.computeVertexNormals();
  // le facce guardano in su; il sottogronda in giù: l'ordine dei vertici cambia da un lato all'altro
  const n = g.attributes.normal;
  for(let k = 0; k < n.count; k += 3) if(n.getY(k) < -1e-3 && Math.abs(n.getY(k)) < 0.999) for(let e = k; e < k + 3; e++) n.setXYZ(e, -n.getX(e), -n.getY(e), -n.getZ(e));
  return g;
}

/** L'ingombro in scatole [centro x, y, centro z, larghezza, altezza, profondità], per la luce cotta in Blender. */
export function scatole({ rett:[x, z, w, d], y0, padiglione }){
  const { dentro } = sezione(w, d, padiglione), S = SPORGE, h = 0.3;
  if(dentro === null) return [[x + w/2, y0, z + d/2, w + 2*S, h, d + 2*S]];
  const f = dentro + S;
  return [[x + w/2, y0, z - S + f/2, w + 2*S, h, f], [x + w/2, y0, z + d + S - f/2, w + 2*S, h, f],
          [x - S + f/2, y0, z + d/2, f, h, d - 2*dentro], [x + w + S - f/2, y0, z + d/2, f, h, d - 2*dentro]];
}

/* Una fila di coppi con la tegola accanto, dalla gronda (z 0) al colmo (z 1):
   larga un passo, cinque file sovrapposte. */
function filaCoppi(){
  const p = [], c = [], N = 5, S = 5, R = 0.028, largo = COPPI.passo;
  const tri = (a, b, d, col) => { for(const q of [a, b, d]) p.push(...q); for(let i = 0; i < 3; i++) c.push(col, col, col); };
  const quad = (a, b, d, e, col) => { tri(a, b, d, col); tri(a, d, e, col); };
  for(let f = 0; f < N; f++){
    const z0 = f / N, z1 = (f + 1) / N + 0.02, su = 0.007, col = 0.86 + caso(f + 3) * 0.26;
    const arco = (z, r, y) => Array.from({ length:S + 1 }, (_, i) => { const a = Math.PI * i / S; return [Math.cos(a) * r, y + Math.sin(a) * r, z]; });
    const q0 = arco(z0, R, su), q1 = arco(z1, R * 0.82, 0);
    for(let i = 0; i < S; i++){ quad(q0[i], q1[i], q1[i + 1], q0[i + 1], col); if(f === 0) tri([0, su, z0], q0[i], q0[i + 1], 0.45); }
    const t0 = su * 0.9, h = largo / 2;
    quad([-h, t0, z0], [-h, 0.001, z1], [h, 0.001, z1], [h, t0, z0], col * 0.9);
    quad([-h, 0, z0], [-h, t0, z0], [h, t0, z0], [h, 0, z0], 0.6);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(c), 3)); g.computeVertexNormals();
  return g;
}
/** Le file di coppi sulla falda verso strada: [lato, a, quanto è lunga la falda lì]. */
export function file({ rett:[, , w, d], padiglione }){
  const { colmo } = sezione(w, d, padiglione), out = [];
  for(const bi of [0, 1, 2, 3]){
    const L = bi < 2 ? w : d, n = Math.floor((L + 2 * SPORGE) / COPPI.passo);
    for(let i = 0; i < n; i++){
      const a = -SPORGE + (i + 0.5) * (L + 2 * SPORGE) / n, s = Math.min(colmo, a, L - a);
      if(s + SPORGE > 0.06) out.push([bi, a, s + SPORGE]);
    }
  }
  return out;
}

/**
 * Quali lati restano dopo l'eruzione: tre su cinque, in ordine di costruzione.
 * I tetti in più di una bottega con il cortile (oltre) hanno un conto a parte:
 * se no, aggiungerne una cambierebbe i crolli in tutta la città.
 * @returns {boolean[][]} per ogni tetto, i suoi quattro lati
 */
export function restano(case_){
  let n = 0, m = 0;
  return case_.map(c => [0, 1, 2, 3].map(() => (c.oltre ? m++ : n++) % 5 < 3));
}

/**
 * @param {{rett:number[], y0:number, colore:number, oltre?:boolean}[]} case_
 * @param {{color, normal, roughness}} tegole le texture
 * @returns {{a:Mesh[], b:Mesh[], vicini:Group, update:(p:Vector3, intatti:boolean) => void}}
 *   a e b: i lati che restano e quelli che cadono dopo l'eruzione, tre su cinque e due su cinque
 */
export function creaTetti(case_, tegole, clip){
  const per = new Map(), sorte = restano(case_);
  case_.forEach((c, i) => lati(c).forEach((lato, j) => {
    const k = c.colore + (sorte[i][j] ? '|a' : '|b');
    if(!per.has(k)) per.set(k, []);
    per.get(k).push(lato);
  }));
  const out = { a:[], b:[] };
  const tinta = colore => new Color(colore).lerp(new Color(0xffd9bd), 0.55);
  for(const [k, parti] of per){
    const [colore, gruppo] = k.split('|');
    const mat = new MeshStandardMaterial({ color:tinta(+colore), map:tegole.color, normalMap:tegole.normal, roughnessMap:tegole.roughness, metalness:0, side:DoubleSide, clippingPlanes:clip, clipShadows:true });
    const m = new Mesh(geometria(parti), mat); m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
    out[gruppo].push(m);
  }
  const matC = new MeshStandardMaterial({ vertexColors:true, roughness:0.92, metalness:0, side:DoubleSide, clippingPlanes:clip });
  const coppi = new InstancedMesh(filaCoppi(), matC, COPPI.massimo); coppi.count = 0; coppi.frustumCulled = false; coppi.receiveShadow = true;
  const base = case_.map(c => ({ ...c, cx:c.rett[0] + c.rett[2] / 2, cz:c.rett[1] + c.rett[3] / 2, raggio:Math.hypot(c.rett[2], c.rett[3]) / 2 }));
  const X = new Vector3(), Y = new Vector3(), Z = new Vector3(), T = new Matrix4(), tono = new Color(); let ux = Infinity, uz = Infinity;
  function aggiorna(px, pz){
    const vicine = base.map(c => [Math.hypot(c.cx - px, c.cz - pz) - c.raggio, c]).filter(q => q[0] < COPPI.vicino).sort((p, q) => p[0] - q[0]);
    let i = 0;
    for(const [, c] of vicine) for(const [bi, a, lung] of file(c)){
      if(i >= COPPI.massimo) break;
      const y = c.y0 - 0.03, g = punto(c.rett, bi, a, -SPORGE, y), h = punto(c.rett, bi, a, -SPORGE + lung, y + lung * PENDE);
      if(Math.hypot(g[0] - px, g[2] - pz) > COPPI.vicino) continue;
      Z.set(h[0] - g[0], h[1] - g[1], h[2] - g[2]); X.set(bi < 2 ? 1 : 0, 0, bi < 2 ? 0 : 1); Y.crossVectors(Z, X).normalize(); if(Y.y < 0){ Y.negate(); }
      T.makeBasis(X, Y, Z).setPosition(g[0] + Y.x * 0.002, g[1] + Y.y * 0.002, g[2] + Y.z * 0.002); coppi.setMatrixAt(i, T);
      const s = 0.8 + caso(g[0] * 3.7 + g[2] * 1.9) * 0.35; coppi.setColorAt(i, tono.set(0xb4714c).multiplyScalar(s)); i++;
    }
    coppi.count = i; coppi.instanceMatrix.needsUpdate = true; if(coppi.instanceColor) coppi.instanceColor.needsUpdate = true;
  }
  const vicini = new Group(); vicini.name = 'coppi'; vicini.add(coppi);
  return { ...out, vicini, update(p, intatti){
    vicini.visible = intatti;
    if(!intatti || Math.hypot(p.x - ux, p.z - uz) < 1) return;
    ux = p.x; uz = p.z; aggiorna(ux, uz);
  } };
}
