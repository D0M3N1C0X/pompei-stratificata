import { describe, expect, it } from 'vitest';
import { COPPI, PENDE, SPORGE, file, lati, restano, scatole, sezione } from '../src/scene/tetti.js';

const punti = c => lati(c).flatMap(l => Array.from({ length:l.p.length / 3 }, (_, i) => l.p.slice(i * 3, i * 3 + 3)));
describe('i tetti', () => {
  it('le case larghe hanno il cortile scoperto, le strette il padiglione', () => {
    expect(sezione(8, 8).dentro).not.toBeNull(); expect(sezione(2, 6).dentro).toBeNull(); expect(sezione(8, 8, true).dentro).toBeNull();
  });
  it('coprono i muri e sporgono quanto dichiarato, senza numeri rotti', () => {
    for(const c of [{ rett:[3, 4, 8, 6], y0:2 }, { rett:[0, 0, 2, 5], y0:1 }, { rett:[0, 0, 3, 5], y0:1, padiglione:true }]){
      const p = punti(c), [x, z, w, d] = c.rett;
      expect(p.flat().every(Number.isFinite)).toBe(true);
      expect(Math.min(...p.map(q => q[0]))).toBeCloseTo(x - SPORGE, 6); expect(Math.max(...p.map(q => q[2]))).toBeCloseTo(z + d + SPORGE, 6);
      const { colmo } = sezione(w, d, c.padiglione);
      expect(Math.max(...p.map(q => q[1]))).toBeCloseTo(c.y0 - 0.03 + (colmo + SPORGE) * PENDE, 6);
    }
  });
  it('sul cortile non c\'è tetto', () => {
    const c = { rett:[0, 0, 8, 8], y0:1 };
    for(const [x, , z] of punti(c)) expect(x > 1.2 && x < 6.8 && z > 1.2 && z < 6.8).toBe(false);
    for(const [x, , z, w, , d] of scatole(c)) expect(Math.abs(4 - x) < w / 2 && Math.abs(4 - z) < d / 2).toBe(false);
  });
  it('una bottega con il cortile non cambia i crolli delle altre case', () => {
    const casa = { rett:[0, 0, 4, 4], y0:1 }, case_ = Array.from({ length:12 }, () => casa);
    const con = [...case_.slice(0, 5), { ...casa, oltre:true }, { ...casa, oltre:true }, { ...casa, oltre:true }, ...case_.slice(5)];
    expect(lati(casa)).toHaveLength(4);
    expect(restano(con).filter((_, i) => !con[i].oltre)).toEqual(restano(case_));
    expect(restano(case_).flat().filter(Boolean).length / 48).toBeCloseTo(0.6, 1);
  });
  it('le file di coppi si accorciano sugli spigoli e non superano il colmo', () => {
    const c = { rett:[0, 0, 4, 4], y0:1 }, f = file(c), { colmo } = sezione(4, 4);
    for(const [, , l] of f){ expect(l).toBeGreaterThan(0); expect(l).toBeLessThanOrEqual(colmo + SPORGE + 1e-9); }
    expect(f.length).toBeLessThan(4 * 4.4 / COPPI.passo);
  });
});
