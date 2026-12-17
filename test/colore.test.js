import { describe, it, expect } from 'vitest';
import { TONI_EPOCA, tonoOra, tonoBersaglio, creaColore } from '../src/sistemi/colore.js';
import { EPOCHS } from '../src/data/epochs.js';

describe('il colore per ora ed epoca', () => {
  it('ha un tono per ogni fase, e tutti deboli', () => {
    expect(TONI_EPOCA.length).toBe(EPOCHS.length);
    for(const t of TONI_EPOCA){
      for(const v of t.tinta) expect(Math.abs(v - 1)).toBeLessThan(0.08);
      expect(Math.abs(t.sat)).toBeLessThanOrEqual(0.3);
    }
  });

  it('a mezzogiorno l\'ora non cambia niente', () => {
    const o = tonoOra(60);
    expect(o.tinta).toEqual([1, 1, 1]);
    expect(o.sat).toBe(0);
  });

  it('al tramonto scalda, di notte raffredda e spegne', () => {
    const d = tonoOra(3), n = tonoOra(-20);
    expect(d.tinta[0]).toBeGreaterThan(1);
    expect(d.tinta[2]).toBeLessThan(1);
    expect(n.tinta[2]).toBeGreaterThan(n.tinta[0]);
    expect(n.sat).toBeLessThan(-0.2);
  });

  it('il seppellimento è il più grigio, la pioggia toglie colore', () => {
    const sats = TONI_EPOCA.map(t => t.sat);
    expect(Math.min(...sats)).toBe(TONI_EPOCA[1].sat);
    const s = tonoBersaglio({ gradi: 40, epoca: 7 }), p = tonoBersaglio({ gradi: 40, epoca: 7, pioggia: true });
    expect(p.sat).toBeLessThan(s.sat);
  });

  it('il primo bersaglio si raggiunge subito, i successivi scivolano', () => {
    const c = creaColore({ ritardo: 0.5 });
    c.bersaglio({ gradi: 40, epoca: 0 });
    expect(c.tono.sat).toBeCloseTo(TONI_EPOCA[0].sat);
    c.bersaglio({ gradi: 40, epoca: 1 });
    const meta = TONI_EPOCA[1].sat;
    c.aggiorna(0.1);
    expect(c.tono.sat).toBeGreaterThan(meta);           // a metà strada
    for(let i = 0; i < 240; i++) c.aggiorna(1 / 60);
    expect(c.tono.sat).toBeCloseTo(meta, 2);
  });
});
