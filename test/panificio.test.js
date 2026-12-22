import { describe, expect, it } from 'vitest';
import { FORNAIO, INGOMBRI, LOTTO, TAVOLO } from '../src/scene/panificio.js';
import { DISTANZE, decidi } from '../src/scene/protagonisti.js';

const libero = (x, z, r = 0.32) => INGOMBRI.every(([a, b, c, d]) => Math.hypot(Math.max(a - x, 0, x - c), Math.max(b - z, 0, z - d)) > r);

describe('il panificio', () => {
  it('gli ingombri stanno nel lotto', () => {
    for(const [a, b, c, d] of INGOMBRI){
      expect(a).toBeGreaterThanOrEqual(0); expect(b).toBeGreaterThanOrEqual(0);
      expect(c).toBeLessThanOrEqual(LOTTO.w); expect(d).toBeLessThanOrEqual(LOTTO.d);
      expect(c).toBeGreaterThan(a); expect(d).toBeGreaterThan(b);
    }
  });
  it('dalla porta si cammina fin davanti al forno', () => {
    for(let z = 0; z <= 14.2; z += 0.1) expect(libero(4.4, z), `z ${z.toFixed(1)}`).toBe(true);
  });
  it('non si attraversa il fornaio', () => {
    expect(libero(FORNAIO.x, FORNAIO.z, 0)).toBe(false);
    expect(FORNAIO.z).toBeGreaterThan(TAVOLO.z + TAVOLO.d / 2);
  });
});

describe('il protagonista', () => {
  it('si scarica prima di mostrarsi', () => {
    expect(DISTANZE.carica).toBeGreaterThan(DISTANZE.nascondi);
    expect(decidi(15, false)).toEqual({ carica: true, visibile: false });
    expect(decidi(40, false)).toEqual({ carica: false, visibile: false });
  });
  it('sul confine non lampeggia', () => {
    expect(decidi(12.5, false).visibile).toBe(false);
    expect(decidi(12.5, true).visibile).toBe(true);
  });
});
