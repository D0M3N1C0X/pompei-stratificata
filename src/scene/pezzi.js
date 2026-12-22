/* =====================================================================
   I PEZZI delle scene costruite a mano (panificio.js, caupona.js): forme
   semplici con il colore nei vertici, da unire in una geometria sola.
   ===================================================================== */
import { BoxGeometry, BufferAttribute, Color, LatheGeometry, Matrix4, Vector2 } from 'three';

// una sorte ripetibile, senza toccare il generatore della città
export const caso = k => { const n = Math.sin(k * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); };

export function pezzo(geo, colore, x, y, z, { ry = 0, rz = 0, varia = 0.10, seme = 1 } = {}){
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
export const scatola = (w, h, d) => new BoxGeometry(w, h, d);
export const tornio = (punti, n = 28) => new LatheGeometry(punti.map(([r, y]) => new Vector2(r, y)), n);

/** Una parete intonacata con lo zoccolo dipinto (alto un metro), in metri: un
    rettangolo in pianta, sottile se x0 = x1 o z0 = z1. */
export function parete(out, x0, x1, z0, z1, { intonaco = 0xcdbb98, zoccolo = 0x8a3a2c, alto = 1 } = {}){
  const w = Math.max(0.03, x1 - x0), d = Math.max(0.03, z1 - z0), x = (x0 + x1) / 2, z = (z0 + z1) / 2;
  out.push(pezzo(scatola(w, 3.95 - alto, d), intonaco, x, (3.95 + alto) / 2, z, { seme: 700 + x + z, varia: 0.05 }));
  out.push(pezzo(scatola(w + 0.01, alto, d + 0.01), zoccolo, x, alto / 2, z, { seme: 710 + x + z, varia: 0.06 }));
}
/** Riveste le facce dei muri in pianta che guardano dentro (dentro(x, z) dice dove si sta). */
export function rivesti(out, muri, dentro, colori){
  const e = 0.012;
  for(const [a, b, c, d] of muri){
    const mx = (a + c) / 2, mz = (b + d) / 2;
    const lungo = (n, f) => { for(let i = 0; i < n; i++) f(i / n, (i + 1) / n); };
    const nx = Math.max(1, Math.round((c - a) / 2)), nz = Math.max(1, Math.round((d - b) / 2));
    for(const [z, s] of [[b, -1], [d, 1]]) if(dentro(mx, z + s * 0.2)) lungo(nx, (u, v) => parete(out, a + (c - a) * u, a + (c - a) * v, z + s * e, z + s * e, colori));
    for(const [x, s] of [[a, -1], [c, 1]]) if(dentro(x + s * 0.2, mz)) lungo(nz, (u, v) => parete(out, x + s * e, x + s * e, b + (d - b) * u, b + (d - b) * v, colori));
  }
}
