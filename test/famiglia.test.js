import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { ACCANTO, CAMMINO, LUNGO, VELOCITA, avanza, inFuga, lungoLaVia } from '../src/scene/famiglia.js';

describe('la famiglia in fuga', () => {
  it('cammina senza salti né scatti, dalla partenza alla porta', () => {
    let prima = lungoLaVia(0);
    expect([prima.x, prima.z]).toEqual(CAMMINO.da);
    for(let d = 0.05; d <= LUNGO; d += 0.05){
      const q = lungoLaVia(d), passo = Math.hypot(q.x - prima.x, q.z - prima.z);
      expect(passo).toBeGreaterThan(0.045); expect(passo).toBeLessThan(0.0505);
      expect(Math.abs(q.verso - prima.verso)).toBeLessThan(0.08);
      // si guarda dove si va
      expect(Math.sin(q.verso) * (q.x - prima.x) + Math.cos(q.verso) * (q.z - prima.z)).toBeGreaterThan(0.99 * passo);
      prima = q;
    }
    const fine = lungoLaVia(LUNGO); expect(fine.x).toBeCloseTo(CAMMINO.a[0]); expect(fine.z).toBeCloseTo(CAMMINO.a[1]);
  });
  it('parte solo se qualcuno la può vedere, e ricomincia se resta sola o arriva', () => {
    expect(avanza(0, 0.1, true, false)).toBe(0);
    const via = avanza(0, 0.1, true, true); expect(via).toBeGreaterThan(0);
    expect(avanza(via, 1, true, false) - via).toBeCloseTo(VELOCITA / 4);
    expect(avanza(5, 0.1, false, false)).toBe(0); expect(avanza(LUNGO, 0.1, true, false)).toBe(0);
  });
  it('si vede solo nell\'eruzione, mentre cadono le pomici', () => {
    expect(inFuga(0, null)).toBe(false); expect(inFuga(7, null)).toBe(false); expect(inFuga(1, null)).toBe(true);
    expect(inFuga(1, 0.2)).toBe(false); expect(inFuga(1, 3)).toBe(true); expect(inFuga(1, 18)).toBe(false);
  });
  it('velocità e posto del bambino sono quelli del gesto in Blender', () => {
    const py = readFileSync('strumenti/blender/protagonisti.py', 'utf8');
    expect(+/FUGA = dict\(v=([\d.]+)/.exec(py)[1]).toBe(VELOCITA);
    const [x, y] = /ACCANTO = Vector\(\(([^)]+)\)/.exec(py)[1].split(',').map(Number);
    expect(x).toBe(ACCANTO.lato); expect(-y).toBe(ACCANTO.avanti);
  });
});
