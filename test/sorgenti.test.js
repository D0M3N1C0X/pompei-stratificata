// I suoni che vengono dal loro punto (src/sistemi/sorgenti.js).
import { describe, it, expect } from 'vitest';
import { sorgenteVicina } from '../src/sistemi/sorgenti.js';

describe('la sorgente più vicina', () => {
  // chi ascolta sta nell'origine e guarda verso −z
  it('a destra si sente a destra, a sinistra a sinistra, davanti al centro', () => {
    expect(sorgenteVicina(0, 0, 0, -1, [{ x: 3, z: 0 }], 6).lato).toBeGreaterThan(0.5);
    expect(sorgenteVicina(0, 0, 0, -1, [{ x: -3, z: 0 }], 6).lato).toBeLessThan(-0.5);
    expect(Math.abs(sorgenteVicina(0, 0, 0, -1, [{ x: 0, z: -3 }], 6).lato)).toBeLessThan(1e-9);
  });

  it('girandosi il lato si scambia', () => {
    const p = [{ x: 3, z: 0 }];
    expect(sorgenteVicina(0, 0, 0, 1, p, 6).lato).toBeLessThan(-0.5);    // guardando verso +z
  });

  it('sceglie la più vicina, e oltre il raggio tace', () => {
    const r = sorgenteVicina(0, 0, 0, -1, [{ x: -5, z: 0 }, { x: 2, z: 0 }], 6);
    expect(r.lato).toBeGreaterThan(0);
    expect(r.forza).toBeCloseTo(1 - 2 / 6);
    expect(sorgenteVicina(0, 0, 0, -1, [{ x: 9, z: 0 }], 6)).toEqual({ forza: 0, lato: 0 });
  });

  it('il lato non arriva mai a uno, e addosso torna al centro', () => {
    expect(Math.abs(sorgenteVicina(0, 0, 0, -1, [{ x: 4, z: 0 }], 6).lato)).toBeLessThanOrEqual(0.8);
    expect(Math.abs(sorgenteVicina(0, 0, 0, -1, [{ x: 0.2, z: 0 }], 6).lato)).toBeLessThan(0.3);
  });
});
