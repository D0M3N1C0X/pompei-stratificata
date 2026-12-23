import { describe, expect, it } from 'vitest';
import { BANCO, INGOMBRI, STANZA, TIPI, VISTA, arredo, collisioni, fronte, pianterreno, scegli, sottrai } from '../src/scene/tabernae.js';

const area = r => (r[2] - r[0]) * (r[3] - r[1]);
const casaCon = bi => { for(let i = 0; i < 400; i++){ const c = [i * 1.37, i * 0.71, 4.5, 4.5], f = fronte(c, bi); if(f.botteghe.some(b => !b.chiusa)) return [c, f]; } };

describe('le botteghe lungo le strade', () => {
  it('sottrarre un buco toglie proprio quella superficie', () => {
    const r = [0, 0, 4, 1];
    expect(sottrai(r, [1, -1, 2, 0.5]).reduce((s, q) => s + area(q), 0)).toBeCloseTo(3.5, 9);
    expect(sottrai(r, [5, 5, 6, 6])).toEqual([r]);
    expect(sottrai(r, [-1, -1, 5, 5])).toEqual([]);
  });
  it('la stessa casa ha sempre le stesse botteghe', () => {
    const c = [12.5, 15.08, 4.5, 4]; expect(fronte(c, 0)).toEqual(fronte(c, 0));
  });
  it('su tutti e quattro i lati si entra dalla strada e si arriva in mezzo alla stanza', () => {
    for(const bi of [0, 1, 2, 3]){
      const [c, f] = casaCon(bi), b = f.botteghe.find(q => !q.chiusa), { rects } = collisioni(c, f, [c]);
      const libero = (x, z) => rects.every(r => Math.hypot(Math.max(r.x0 - x, 0, x - r.x1), Math.max(r.z0 - z, 0, z - r.z1)) > 0.08);
      const s = [[1, 1], [-1, -1], [0, 0], [0, 0]][bi], punto = (x, z) => bi < 2 ? [b.o[0] + s[0] * x / 4, b.o[1] + s[1] * z / 4] : bi === 2 ? [b.o[0] + z / 4, b.o[1] - x / 4] : [b.o[0] - z / 4, b.o[1] + x / 4];
      for(let z = -0.6; z <= 2.4; z += 0.1) expect(libero(...punto(0.68, z)), `lato ${bi}, z ${z.toFixed(1)}`).toBe(true);
      expect(libero(...punto(-0.5, BANCO.z0)), 'il bancone ferma').toBe(false);
      expect(libero(...punto(0, STANZA.fondo)), 'il fondo ferma').toBe(false);
    }
  });
  it('il muro scavato non copre la stanza, e il tetto della stanza resta', () => {
    const [c, f] = casaCon(0), blocchi = []; pianterreno(c, f, 1, (...b) => blocchi.push(b), 1, 2);
    const b = f.botteghe.find(q => !q.chiusa), x = b.o[0], z = b.o[1] + 0.5;
    expect(blocchi.some(([bx, y, bz, w, h, d]) => Math.abs(x - bx) < w / 2 && Math.abs(z - bz) < d / 2 && y < 0.5)).toBe(false);
  });
  it('gli ingombri stanno nella stanza', () => {
    for(const [a, , c, d] of INGOMBRI){ expect(a).toBeGreaterThanOrEqual(-STANZA.mezza); expect(c).toBeLessThanOrEqual(STANZA.mezza); expect(d).toBeLessThanOrEqual(STANZA.fondo); }
  });
  it('ogni tipo ha le sue merci, dentro la stanza e leggere', () => {
    for(const t of TIPI) for(const v of [0, 1]){
      const g = arredo(t, v); g.computeBoundingBox(); const { min, max } = g.boundingBox;
      expect(min.x).toBeGreaterThan(-STANZA.mezza - 0.05); expect(max.x).toBeLessThan(STANZA.mezza + 0.05);
      expect(min.z).toBeGreaterThan(-0.05); expect(max.z).toBeLessThan(STANZA.fondo + 0.05); expect(max.y).toBeLessThan(4);
      expect(g.attributes.position.count / 3, t).toBeLessThan(15000);
    }
  });
  it('si arredano solo le più vicine, e chi è arredato non sfarfalla al confine', () => {
    const b = Array.from({ length:40 }, (_, i) => ({ o:[i, 0] })), prime = scegli(b, new Set(), 0, 0);
    expect(prime.length).toBeLessThanOrEqual(VISTA.merci);
    const uno = [{ o:[VISTA.mostra + 1, 0] }];
    expect(scegli(uno, new Set(), 0, 0)).toHaveLength(0); expect(scegli(uno, new Set(uno), 0, 0)).toHaveLength(1);
  });
});
