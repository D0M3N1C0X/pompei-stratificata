import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { ANCELLA, INGOMBRI, MATRONA, SGABELLO, STANZA, collisioniGineceo, pareti } from '../src/scene/gineceo.js';

const casa = JSON.parse(readFileSync('src/data/pompei-interni.json', 'utf8')).case.vettii;
const tocca = (x, z, r) => ([a, b, c, d]) => Math.hypot(Math.max(a - x, 0, x - c), Math.max(b - z, 0, z - d)) < r;

describe('la matrona e l\'ancella nella Casa dei Vettii', () => {
  it('chi c\'è e gli arredi stanno nella stanza, fuori dai muri della pianta', () => {
    for(const [a, b, c, d] of INGOMBRI){
      expect(a).toBeGreaterThan(STANZA.x0); expect(c).toBeLessThan(STANZA.x1);
      expect(b).toBeGreaterThan(STANZA.z0); expect(d).toBeLessThan(STANZA.z1);
      for(const [e, f, g, h] of casa.muri) expect(a < g && c > e && b < h && d > f).toBe(false);
    }
  });
  it('si entra dal giardino e si arriva accanto a loro', () => {
    const ostacoli = [...casa.muri, ...INGOMBRI];
    for(const [x, z] of [[14.4, 4.9], [15.5, 4.6], [16.2, 4.7], [16.4, 5.4], [17.4, 5.45]]) expect(ostacoli.some(tocca(x, z, 0.32))).toBe(false);
  });
  it('il pettine arriva ai capelli: l\'ancella sta mezzo metro dietro lo sgabello', () => {
    expect(ANCELLA.x - SGABELLO.x).toBeCloseTo(0.46, 2); expect(Math.abs(ANCELLA.z - MATRONA.z)).toBeLessThan(0.1);
  });
  it('gli ingombri passano nella scena con l\'angolo della casa', () => {
    const [r] = collisioniGineceo({ x0:-10, z0:20 });
    expect(r.x0).toBeCloseTo(-10 + INGOMBRI[0][0] / 4); expect(r.z1).toBeCloseTo(20 + INGOMBRI[0][3] / 4);
  });
  it('le pareti dipinte non chiudono la porta sul giardino', () => {
    for(const g of pareti()){
      g.computeBoundingBox(); const { min, max } = g.boundingBox;
      if(max.x < 15.9) expect(max.z < 3.8 || min.z > 5.45).toBe(true);
    }
  });
});
