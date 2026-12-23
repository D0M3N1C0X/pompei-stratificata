import { describe, expect, it } from 'vitest';
import { MANIFESTI, ZOCCOLI, disponi, tratti, zoccolo } from '../src/scene/intonaci.js';

const fronte = { porta:{ bi:1 }, botteghe:[{ a:1.2 }, { a:6.5 }] };
describe('le facciate', () => {
  it('ogni manifesto ha il suo numero del CIL IV, una volta sola', () => {
    expect(new Set(MANIFESTI.map(m => m.cil)).size).toBe(MANIFESTI.length);
    for(const m of MANIFESTI) for(const r of m.righe) expect(r).toMatch(/^[A-Z ]+$/);   // le U si scrivevano V
    expect(MANIFESTI.some(m => m.righe.some(r => /U/.test(r)))).toBe(false);
  });
  it('i tratti pieni non toccano porta e botteghe', () => {
    for(const [a, b] of tratti(8, fronte)) for(const c of [4, 1.2, 6.5]) expect(b <= c - 0.3 || a >= c + 0.3).toBe(true);
  });
  it('manifesti solo sulla via scelta, scrostature solo sull\'intonaco, e tutto dentro il muro', () => {
    const casa = Object.assign([0, 0, 8, 6], { fronte, intonacata:true }), nuda = Object.assign([20, 0, 8, 6], { fronte, intonacata:false });
    const d = disponi([casa, nuda], c => c === casa);
    expect(d.manifesti.length).toBeGreaterThan(0); expect(d.manifesti.every(m => m.casa === casa)).toBe(true);
    expect(d.scrostate.every(m => m.casa === casa)).toBe(true);
    for(const m of [...d.manifesti, ...d.scrostate]){ expect(m.a - m.w / 2).toBeGreaterThan(0); expect(m.a + m.w / 2).toBeLessThan(8); }
  });
  it('lo zoccolo di una casa è sempre lo stesso', () => { expect(zoccolo(3, 4)).toBe(zoccolo(3, 4)); expect(ZOCCOLI).toContain(zoccolo(7, 1)); });
});
