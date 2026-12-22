import { describe, expect, it } from 'vitest';
import { COLPI, FABBRO, INCUDINE, INGOMBRI, LOTTO, TETTI, scintilla } from '../src/scene/officina.js';

const libero = (x, z, r = 0.32) => INGOMBRI.every(([a, b, c, d]) => Math.hypot(Math.max(a - x, 0, x - c), Math.max(b - z, 0, z - d)) > r);

describe("l'officina", () => {
  it('gli ingombri stanno nel lotto', () => {
    for(const [a, b, c, d] of INGOMBRI){
      expect(a).toBeGreaterThanOrEqual(0); expect(b).toBeGreaterThanOrEqual(0);
      expect(c).toBeLessThanOrEqual(LOTTO.w); expect(d).toBeLessThanOrEqual(LOTTO.d);
      expect(c).toBeGreaterThan(a); expect(d).toBeGreaterThan(b);
    }
  });
  it('dalla strada si arriva alla stanza dietro, davanti alla groma', () => {
    for(let z = -0.5; z <= 9; z += 0.1) expect(libero(3.6, z), `z ${z.toFixed(1)}`).toBe(true);
    for(let x = 3.6; x <= 6.5; x += 0.1) expect(libero(x, 9), `x ${x.toFixed(1)}`).toBe(true);
  });
  it("l'incudine è dove il fabbro tiene il ferro", () => {
    expect(FABBRO.z - INCUDINE.z).toBeCloseTo(0.5, 2); expect(INCUDINE.x - FABBRO.x).toBeCloseTo(0.04, 2);
    expect(INCUDINE.y).toBeLessThan(0.8);
  });
  it('le scintille volano solo dopo un colpo', () => {
    expect(scintilla(COLPI[0] - 0.01)).toBeNull(); expect(scintilla(0.9)).toBeNull();
    COLPI.forEach((c, i) => expect(scintilla(c + 0.02)).toMatchObject({ colpo: i }));
  });
  it('quattro falde, tutto coperto', () => {
    expect(TETTI).toHaveLength(4);
    for(let z = 0; z <= LOTTO.d; z += 0.5) expect(TETTI.some(([a, b, c, d]) => a <= 0 && c >= LOTTO.w && z >= b && z <= d)).toBe(true);
  });
});
