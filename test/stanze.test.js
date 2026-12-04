// Le stanze ricavate da una pianta (src/scene/stanze.js), su piante finte di cui
// si conosce la risposta.
import { describe, it, expect } from 'vitest';
import { stanze, rettangoli, percorsiStanze } from '../src/scene/stanze.js';

// una casa 20 × 10 m con il muro perimetrale (25 cm) e un muro di mezzo a x = 10
// con una porta larga `porta` metri al centro
function casa(porta){
  const t = 0.25, muri = [[0, 0, 20, t], [0, 10 - t, 20, 10], [0, 0, t, 10], [20 - t, 0, 20, 10]];
  const z0 = 5 - porta / 2, z1 = 5 + porta / 2;
  muri.push([10 - t / 2, 0, 10 + t / 2, z0], [10 - t / 2, z1, 10 + t / 2, 10]);
  return { muri, dim: [20, 10] };
}

describe('stanze', () => {
  it('una porta di 1 m separa due stanze', () => {
    const { muri, dim } = casa(1);
    const s = stanze(muri, dim);
    expect(s.n).toBe(2);
    for(const a of s.area) expect(a).toBeGreaterThan(80);   // ~ 9,6 × 9,5 m ciascuna
  });
  it('un\'apertura di 4 m unisce i due spazi', () => {
    const { muri, dim } = casa(4);
    expect(stanze(muri, dim).n).toBe(1);
  });
  it('le aree tornano con la superficie libera', () => {
    const { muri, dim } = casa(1);
    const s = stanze(muri, dim);
    const libere = s.muro.reduce((n, m) => n + (m ? 0 : 1), 0) * s.cella * s.cella;
    const somma = s.area.reduce((a, b) => a + b, 0);
    expect(somma).toBeLessThanOrEqual(libere + 1e-9);
    expect(somma).toBeGreaterThan(libere * 0.97);           // restano fuori solo le celle della porta
  });
});

describe('rettangoli', () => {
  it('una scelta rettangolare dà un rettangolo solo', () => {
    const W = 8, D = 6, r = rettangoli(W, D, 1, p => { const i = p % W, j = (p / W) | 0; return i >= 2 && i < 5 && j >= 1 && j < 4; });
    expect(r).toEqual([[2, 1, 5, 4]]);
  });
  it('l\'area dei rettangoli è l\'area scelta', () => {
    const W = 10, D = 10, scelta = p => ((p % W) + ((p / W) | 0)) % 3 !== 0;
    let n = 0; for(let p = 0; p < W * D; p++) if(scelta(p)) n++;
    const area = rettangoli(W, D, 1, scelta).reduce((a, [x0, z0, x1, z1]) => a + (x1 - x0) * (z1 - z0), 0);
    expect(area).toBe(n);
  });
});

describe('percorsiStanze', () => {
  it('nelle stanze grandi c\'è un percorso, lontano almeno 1 m dai muri', () => {
    const { muri, dim } = casa(1);
    const p = percorsiStanze(muri, dim);
    expect(p.length).toBeGreaterThanOrEqual(2);
    for(const { a, b } of p) for(const [x, z] of [a, b]){
      expect(x).toBeGreaterThanOrEqual(1); expect(x).toBeLessThanOrEqual(19);
      expect(z).toBeGreaterThanOrEqual(1); expect(z).toBeLessThanOrEqual(9);
      expect(Math.abs(x - 10)).toBeGreaterThanOrEqual(1);
    }
  });
});
