import { describe, expect, it } from 'vitest';
import { MODELLI, carriFermi, collisioniCarri, controMuro } from '../src/scene/arredi.js';

const via = { a:[0, 0], b:[100, 0], w:1.125, mw:0.5, hh:0.1 };
describe('gli oggetti in strada', () => {
  it('i carri stanno in carreggiata, lontano dagli incroci, e lasciano il passaggio', () => {
    const c = carriFermi([via, { ...via, w:0.4 }], [[50, 0]], () => true);
    expect(c.length).toBeGreaterThan(1);
    for(const q of c){
      expect(Math.abs(q.x - 50)).toBeGreaterThanOrEqual(4.5); expect(Math.abs(q.z)).toBeLessThan(via.w / 2);
      const r = collisioniCarri([q])[0].rects[0], libero = Math.max(via.w / 2 - r.z1, r.z0 + via.w / 2);
      expect(libero * 4).toBeGreaterThan(1.5);                // metri liberi sulla carreggiata, oltre ai marciapiedi
    }
  });
  it('contro il muro niente davanti a porte e botteghe', () => {
    const case_ = Array.from({ length:40 }, (_, i) => Object.assign([i * 10, 0, 8, 6], { fronte:{ porta:{ bi:1 }, botteghe:[{ a:1.2 }] } }));
    const o = controMuro(case_); expect(o.length).toBeGreaterThan(5);
    for(const q of o){ const a = q.x % 10; expect(Math.abs(a - 4)).toBeGreaterThan(0.4); expect(Math.abs(a - 1.2)).toBeGreaterThan(0.4); }
  });
  it('i modelli poggiano a terra', () => {
    for(const f of Object.values(MODELLI)){ let y = 9; for(const g of f()){ g.computeBoundingBox(); y = Math.min(y, g.boundingBox.min.y); } expect(Math.abs(y)).toBeLessThan(0.06); }
  });
});
