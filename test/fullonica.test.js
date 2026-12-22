import { describe, expect, it } from 'vitest';
import { FULLONE, INGOMBRI, LOTTO, TETTI, VASCHETTE } from '../src/scene/fullonica.js';

const libero = (x, z, r = 0.32) => INGOMBRI.every(([a, b, c, d]) => Math.hypot(Math.max(a - x, 0, x - c), Math.max(b - z, 0, z - d)) > r);

describe('la lavanderia', () => {
  it('gli ingombri stanno nel lotto', () => {
    for(const [a, b, c, d] of INGOMBRI){
      expect(a).toBeGreaterThanOrEqual(0); expect(b).toBeGreaterThanOrEqual(0);
      expect(c).toBeLessThanOrEqual(LOTTO.w); expect(d).toBeLessThanOrEqual(LOTTO.d);
      expect(c).toBeGreaterThan(a); expect(d).toBeGreaterThan(b);
    }
  });
  it('dalla strada si passa a levante della vasca e si arriva davanti al fullone', () => {
    const tratto = (x0, z0, x1, z1) => { for(let i = 0; i <= 40; i++){ const x = x0 + (x1 - x0) * i / 40, z = z0 + (z1 - z0) * i / 40; expect(libero(x, z), `${x.toFixed(2)},${z.toFixed(2)}`).toBe(true); } };
    tratto(4, -0.5, 4, 5.6); tratto(4, 5.6, 5.55, 5.65); tratto(5.55, 5.65, 5.9, 9); tratto(5.9, 9, 5.9, 12.2); tratto(5.9, 12.2, 5.4, 12.5); tratto(5.4, 12.5, 5.4, 13.6);
  });
  it('il fullone sta in mezzo alla sua vaschetta', () => {
    const [x, z] = VASCHETTE[0];
    expect(FULLONE.x).toBeCloseTo(x + 0.65, 2); expect(FULLONE.z).toBeCloseTo(z + 0.58, 2);
  });
  it('il compluvio e il giardino restano aperti', () => {
    const coperto = (x, z) => TETTI.some(([a, b, c, d]) => x > a && x < c && z > b && z < d);
    expect(TETTI).toHaveLength(4);
    expect(coperto(3.9, 7.2)).toBe(false); expect(coperto(FULLONE.x, FULLONE.z)).toBe(false); expect(coperto(4, 2)).toBe(true);
  });
});
