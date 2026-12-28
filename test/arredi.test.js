import { describe, expect, it } from 'vitest';
import { INGOMBRO, MODELLI, aTerra, carriFermi, controMuro, creaIngombri } from '../src/scene/arredi.js';

const via = { a:[0, 0], b:[100, 0], w:1.125, mw:0.5, hh:0.1 };
describe('gli oggetti in strada', () => {
  it('i carri stanno in carreggiata, lontano dagli incroci, e lasciano il passaggio', () => {
    const c = carriFermi([via, { ...via, w:0.4 }], [[50, 0]], () => true);
    expect(c.length).toBeGreaterThan(1);
    for(const q of c){
      expect(Math.abs(q.x - 50)).toBeGreaterThanOrEqual(4.5); expect(Math.abs(q.z)).toBeLessThan(via.w / 2);
      const r = aTerra(q), libero = Math.max(via.w / 2 - r.z1, r.z0 + via.w / 2);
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
  it('l\'ingombro a terra segue il modello', () => {
    for(const [t, f] of Object.entries(MODELLI)){
      const b = [Infinity, Infinity, -Infinity, -Infinity];
      for(const g of f()){ g.computeBoundingBox(); const { min, max } = g.boundingBox;
        if(t === 'carro' && max.x > 1.3) continue;              // il timone si scavalca
        b[0] = Math.min(b[0], min.x); b[1] = Math.min(b[1], min.z); b[2] = Math.max(b[2], max.x); b[3] = Math.max(b[3], max.z); }
      INGOMBRO[t].forEach((v, i) => expect(Math.abs(v - b[i]), t + ' lato ' + i).toBeLessThan(0.12));
    }
  });
  it('un oggetto girato occupa il lato giusto della facciata', () => {
    const r = aTerra({ tipo:'panca', x:10, z:5, giro:Math.PI });
    expect(r.z0).toBeCloseTo(5); expect(r.z1).toBeCloseTo(5 + 0.44 / 4);
    const q = aTerra({ tipo:'panca', x:10, z:5, giro:Math.PI / 2 });
    expect(q.x0).toBeCloseTo(10 - 0.44 / 4); expect(q.x1).toBeCloseTo(10); expect(q.z1 - q.z0).toBeCloseTo(1.5 / 4);
  });
  it('la vigilia fermano tutti, dopo solo le fontane', () => {
    const tocca = creaIngombri([{ tipo:'carro', x:-3.9, z:0, giro:0 }, { tipo:'fontana', x:20, z:0, giro:0 }]);
    expect(tocca(-3.9, 0, 0.08, true)).toBe(true); expect(tocca(-3.9, 0, 0.08, false)).toBe(false);
    expect(tocca(-4.25, 0, 0.08, true)).toBe(true);             // oltre il bordo della cella
    expect(tocca(-3.9, 0.35, 0.08, true)).toBe(false);
    expect(tocca(20, 0, 0.08, true)).toBe(true); expect(tocca(20, 0, 0.08, false)).toBe(true);
  });
});
