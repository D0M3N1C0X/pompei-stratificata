// L'eruzione ora per ora (src/data/eruzione.js): la cronologia e lo stato della scena.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { EVENTI, DURATA, CADUTA_FINE, statoEruzione, puntoEvento } from '../src/data/eruzione.js';
import { posOra, oraPos, oraLeggibile, eventoAttivo } from '../src/ui/eruzione.js';

const it_ = JSON.parse((s => s.slice(s.indexOf('{', s.indexOf('export')), s.lastIndexOf('}') + 1))(readFileSync(new URL('../src/i18n/it.js', import.meta.url), 'utf8')));

describe('EVENTI', () => {
  it('stanno dentro la durata, in ordine, con una certezza nota', () => {
    let prima = -1;
    for(const e of EVENTI){
      expect(puntoEvento(e)).toBeGreaterThanOrEqual(0);
      expect(puntoEvento(e)).toBeLessThanOrEqual(DURATA);
      if(e.t1 !== undefined){ expect(e.t1).toBeGreaterThan(e.t0); expect(puntoEvento(e)).toBeLessThanOrEqual(e.t1); }
      expect(e.t0).toBeGreaterThanOrEqual(prima);
      prima = e.t0;
      expect(['primaria', 'studio', 'terziaria', 'disegno']).toContain(e.certezza);
    }
  });
  it('ogni evento ha il suo testo in italiano', () => {
    for(const e of EVENTI) expect(it_.eruzione[e.id], e.id).toBeTruthy();
  });
});

describe('statoEruzione', () => {
  it('gli strati crescono e non tornano indietro', () => {
    let p = statoEruzione(0);
    for(let t = 0.25; t <= DURATA; t += 0.25){
      const s = statoEruzione(t);
      for(const k of ['bianca', 'grigia', 'correnti']){
        expect(s[k]).toBeGreaterThanOrEqual(p[k] - 1e-12);
        expect(s[k]).toBeLessThanOrEqual(1);
      }
      expect(s.buio).toBeGreaterThanOrEqual(0); expect(s.buio).toBeLessThanOrEqual(1);
      p = s;
    }
  });
  it('a inizio eruzione niente deposito; finita la caduta, pomici complete', () => {
    const a = statoEruzione(0), b = statoEruzione(CADUTA_FINE + 0.01), z = statoEruzione(DURATA);
    expect(a.bianca + a.grigia + a.correnti).toBe(0);
    expect(b.bianca).toBe(1); expect(b.grigia).toBe(1);
    expect(z.correnti).toBe(1);
    expect(b.cenere).toBe(true); expect(z.cenere).toBe(false);
  });
});

describe('la barra delle ore', () => {
  it('il cursore e l\'ora si corrispondono, anche oltre la piega', () => {
    expect(posOra(0)).toBe(0);
    expect(posOra(DURATA)).toBeCloseTo(1);
    for(let o = 0; o <= DURATA; o += 0.5) expect(oraPos(posOra(o))).toBeCloseTo(o);
  });
  it('si parte alle 13 del primo giorno, e dopo undici ore è il secondo', () => {
    expect(oraLeggibile(0)).toEqual({ giorno:1, hh:13, mm:0 });
    expect(oraLeggibile(11)).toEqual({ giorno:2, hh:0, mm:0 });
  });
  it('l\'evento attivo è l\'ultimo già cominciato', () => {
    expect(eventoAttivo(0)).toBe(EVENTI[0]);
    for(const e of EVENTI) expect(puntoEvento(eventoAttivo(puntoEvento(e)))).toBe(puntoEvento(e));
    expect(eventoAttivo(DURATA)).toBe(EVENTI.at(-1));
  });
});
