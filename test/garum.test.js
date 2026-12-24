import { describe, expect, it } from 'vitest';
import { DOLIA, FICHI, INGOMBRI, LAVORANTE, LOTTO, PORTA, TETTI, pila } from '../src/scene/garum.js';

const libero = (x, z, r = 0.32) => INGOMBRI.every(([a, b, c, d]) => Math.hypot(Math.max(a - x, 0, x - c), Math.max(b - z, 0, z - d)) > r);
const va = (x0, z0, x1, z1) => { for(let i = 0; i <= 60; i++){ const x = x0 + (x1 - x0) * i / 60, z = z0 + (z1 - z0) * i / 60; expect(libero(x, z), `${x.toFixed(2)}, ${z.toFixed(2)}`).toBe(true); } };

describe('la bottega del garum', () => {
  it('gli ingombri stanno nel lotto', () => {
    for(const [a, b, c, d] of INGOMBRI){
      expect(a).toBeGreaterThanOrEqual(0); expect(b).toBeGreaterThanOrEqual(0);
      expect(c).toBeLessThanOrEqual(LOTTO.w); expect(d).toBeLessThanOrEqual(LOTTO.d);
      expect(c).toBeGreaterThan(a); expect(d).toBeGreaterThan(b);
    }
  });
  it('dalla strada si arriva ai dolia, ai gradini e alla stanza accanto', () => {
    va(8.2, -0.5, 8.3, 12); va(8.3, 12, 7.6, 15); va(7.6, 15, 6.1, 16.6);
    va(8.2, 9.8, 3.1, 9.8); va(3.1, 9.8, 3.1, 6);
  });
  it('sei dolia, cinque vicini e uno presso la latrina, e nessuno tocca un altro', () => {
    expect(DOLIA).toHaveLength(6); expect(DOLIA.filter(([x]) => x > 9)).toHaveLength(5);
    DOLIA.forEach(([a, b], i) => DOLIA.slice(i + 1).forEach(([c, d]) => expect(Math.hypot(a - c, b - d)).toBeGreaterThan(1.1)));
  });
  it('il lavorante arriva alla bocca del dolio con la pertica', () => {
    expect(DOLIA[0][0] - LAVORANTE.x).toBeCloseTo(0.84, 3); expect(LAVORANTE.z).toBe(DOLIA[0][1]);
  });
  it('il giardino e il cortile sono a cielo aperto, il portico no', () => {
    const coperto = (x, z) => TETTI.some(([a, b, c, d]) => x >= a && x <= c && z >= b && z <= d);
    for(const [x, z] of [...FICHI, ...DOLIA]) expect(coperto(x, z)).toBe(false);
    expect(coperto((PORTA[0] + PORTA[1]) / 2, 21)).toBe(false); expect(coperto(6, 10)).toBe(true);
  });
  it('le anfore del cortile sono capovolte e dentro i muri', () => {
    const p = pila(); expect(p.length).toBeGreaterThan(80);
    for(const a of p){ expect(a.giu).toBe(true); expect(a.x).toBeGreaterThan(0.55); expect(a.x).toBeLessThan(LOTTO.w - 0.55); expect(a.z).toBeGreaterThan(18.55); expect(a.z).toBeLessThan(LOTTO.d - 0.55); }
  });
});
