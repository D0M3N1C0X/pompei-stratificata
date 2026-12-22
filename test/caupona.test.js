import { describe, expect, it } from 'vitest';
import { BANCO, CLIENTE, DOLIA, INGOMBRI, LOTTO, OSTE, lastre, versa } from '../src/scene/caupona.js';

const libero = (x, z, r = 0.32) => INGOMBRI.every(([a, b, c, d]) => Math.hypot(Math.max(a - x, 0, x - c), Math.max(b - z, 0, z - d)) > r);

describe('la caupona', () => {
  it('gli ingombri stanno nel lotto, tranne il cliente sul marciapiede', () => {
    for(const [a, b, c, d] of INGOMBRI){
      expect(a).toBeGreaterThanOrEqual(0); expect(b).toBeGreaterThanOrEqual(-1);
      expect(c).toBeLessThanOrEqual(LOTTO.w); expect(d).toBeLessThanOrEqual(LOTTO.d);
      expect(c).toBeGreaterThan(a); expect(d).toBeGreaterThan(b);
    }
  });
  it('si entra a ponente del bancone e si arriva davanti al larario', () => {
    for(let z = -0.5; z <= 5.8; z += 0.1) expect(libero(6.0, z), `z ${z.toFixed(1)}`).toBe(true);
    for(let x = 6.0; x <= 7.8; x += 0.1) expect(libero(x, 5.6), `x ${x.toFixed(1)}`).toBe(true);
  });
  it('oste e cliente stanno dalle due parti del bancone', () => {
    expect(OSTE.z).toBeGreaterThan(BANCO.z0 + BANCO.p);
    expect(CLIENTE.z).toBeLessThan(BANCO.z0);
    expect(Math.abs(OSTE.x - CLIENTE.x)).toBeLessThan(0.3);
  });
  it('nessun dolio sotto le mani dei due', () => {
    for(const [x, z] of DOLIA) expect(Math.hypot(x - OSTE.x, z - 0.42)).toBeGreaterThan(0.6);
  });
  it('le lastre coprono il bancone senza accavallarsi', () => {
    const area = P => P.reduce((a, [x, y], i) => { const [u, v] = P[(i + 1) % P.length]; return a + (x * v - u * y) / 2; }, 0);
    const L = lastre(4.7, 0.92, 71), tot = L.reduce((a, P) => a + area(P), 0);
    expect(L.length).toBeGreaterThan(40);
    expect(tot).toBeLessThan(4.7 * 0.92); expect(tot).toBeGreaterThan(4.7 * 0.92 * 0.85);
    for(const P of L) for(const [x, y] of P){ expect(Math.abs(x)).toBeLessThanOrEqual(2.35); expect(Math.abs(y)).toBeLessThanOrEqual(0.46); }
  });
  it('il vino scende solo mentre la brocca è inclinata', () => {
    expect(versa(0.1)).toBeNull(); expect(versa(0.5)).toBeNull();
    const v = versa(0.33); expect(v.alto).toBeGreaterThan(v.basso); expect(v.basso).toBeCloseTo(0.997, 2);
  });
});
