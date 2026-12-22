// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// textures.js vuole un browser (canvas): qui si prova solo il conto delle pietre
const src = readFileSync(new URL('../src/scene/textures.js', import.meta.url), 'utf8');
const pezzo = (da, a) => src.slice(src.indexOf(da), src.indexOf(a));
const pietrame = new Function(pezzo('function seeded', 'function toTex') + pezzo('const PIETRE', 'function daPunti').replace('export ', '') + 'return pietrame;')();

describe("l'opera incerta", () => {
  const n = 256, { col, nor } = pietrame(n, 149, 12);
  const lum = (x, y) => col[(y*n + x)*4];
  it('la stessa ogni volta, tutta opaca', () => {
    expect(pietrame(n, 149, 12).col).toEqual(col);
    for(let i = 3; i < col.length; i += 4) if(col[i] !== 255 || nor[i] !== 255) throw new Error('trasparente');
  });
  it('si ripete senza cuciture', () => {
    const salto = (a, b) => { let s = 0; for(let i = 0; i < n; i++) s += Math.abs(lum(a, i) - lum(b, i)) + Math.abs(lum(i, a) - lum(i, b)); return s / n; };
    expect(salto(n - 1, 0)).toBeLessThan(salto(100, 101) * 1.8);
  });
});
