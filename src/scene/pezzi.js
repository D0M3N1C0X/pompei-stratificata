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
