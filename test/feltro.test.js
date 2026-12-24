import { describe, expect, it } from 'vitest';
import { APERTURA, BANCO, FELTRAIO, INGOMBRI, LOTTO, ROTOLO, TETTI, rotola } from '../src/scene/feltro.js';

const libero = (x, z, r = 0.32) => INGOMBRI.every(([a, b, c, d]) => Math.hypot(Math.max(a - x, 0, x - c), Math.max(b - z, 0, z - d)) > r);

describe("l'officina di Verecondo", () => {
  it('gli ingombri stanno nel lotto', () => {
    for(const [a, b, c, d] of INGOMBRI){
      expect(a).toBeGreaterThanOrEqual(0); expect(b).toBeGreaterThanOrEqual(0);
      expect(c).toBeLessThanOrEqual(LOTTO.w); expect(d).toBeLessThanOrEqual(LOTTO.d);
      expect(c).toBeGreaterThan(a); expect(d).toBeGreaterThan(b);
    }
  });
  it('dalla strada si arriva alla stanza dietro', () => {
    const passi = [[6.4, -0.5], [6.6, 3.5], [7.4, 6.2], [7.5, 8.2], [7.5, 9.6]];
    for(let i = 1; i < passi.length; i++) for(let k = 0; k <= 40; k++){
      const [a, b] = passi[i - 1], [c, d] = passi[i], x = a + (c - a) * k / 40, z = b + (d - b) * k / 40;
      expect(libero(x, z), `${x.toFixed(2)}, ${z.toFixed(2)}`).toBe(true);
    }
    expect(APERTURA[0]).toBeLessThan(6.4);
  });
  it('il rotolo resta sul banco, sotto le mani, e a fine gesto è fermo', () => {
    expect(rotola(0)).toBeCloseTo(0, 9); expect(rotola(0.7)).toBeCloseTo(0, 9); expect(rotola(1)).toBeCloseTo(0, 9);
    let alto = 0;
    for(let f = 0; f <= 1; f += 0.002){ const z = FELTRAIO.z - 0.50 - rotola(f); alto = Math.max(alto, rotola(f)); expect(Math.abs(z - BANCO.z) + ROTOLO.r).toBeLessThan(BANCO.d / 2); }
    expect(alto).toBeGreaterThan(ROTOLO.corsa * 0.95);
  });
  it('tutto coperto', () => {
    for(let z = 0; z <= LOTTO.d; z += 0.5) expect(TETTI.some(([a, b, c, d]) => a <= 0 && c >= LOTTO.w && z >= b && z <= d)).toBe(true);
  });
});
