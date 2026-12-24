import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PERCORSI } from '../src/data/classe.js';
import { PLACES } from '../src/data/places.js';
import it_ from '../src/i18n/it.js';

const lingue = { it:it_, ...Object.fromEntries(['en', 'fr', 'es', 'de', 'pt'].map(l => [l, JSON.parse(fs.readFileSync(new URL(`../i18n/${l}.json`, import.meta.url), 'utf8'))])) };
const pagina = fs.readFileSync(new URL('../src/index.html', import.meta.url), 'utf8');

describe('i percorsi per la classe', () => {
  it('i minuti delle tappe fanno il totale, e ogni percorso ha il suo pulsante', () => {
    for(const [id, P] of Object.entries(PERCORSI)){
      expect(P.tappe.reduce((q, tp) => q + tp.minuti, 0), id).toBe(P.minuti);
      expect(pagina).toContain(`data-percorso="${id}"`);
    }
  });
  it('ogni domanda ha testo, risposta e fonte nelle sei lingue', () => {
    for(const [l, d] of Object.entries(lingue)) for(const [id, P] of Object.entries(PERCORSI)){
      expect(d.ui.classe['titolo_' + id], `${l} ${id}`).toBeTruthy();
      for(const q of P.tappe.flatMap(tp => tp.domande)) for(const k of ['q', 'r', 'fonte']) expect(d.classe.domande[q]?.[k], `${l} ${q}.${k}`).toBeTruthy();
    }
  });
  it('la mattina: una domanda a tappa, ciò che si sa separato da ciò che si ipotizza', () => {
    const { tappe } = PERCORSI.mattina;
    expect(new Set(tappe.map(tp => tp.id)).size).toBe(tappe.length);
    for(const { domande, id } of tappe){
      expect(domande).toHaveLength(1);
      for(const d of Object.values(lingue)) expect(d.classe.domande[domande[0]].r.match(/<b>[^<]+:<\/b>/g), id).toHaveLength(2);
    }
  });
  it('la mattina: la camera arriva vicino al luogo della tappa e guarda una persona da vicino', () => {
    for(const { id, vista:{ da, a } } of PERCORSI.mattina.tappe){
      const p = PLACES.find(q => q.id === id), d = Math.hypot(a[0] - da[0], a[2] - da[1]);
      expect(Math.hypot(da[0] - p.x, da[1] - p.z), id).toBeLessThan(8);
      expect(d, id).toBeGreaterThan(0.4); expect(d, id).toBeLessThan(4.5);
    }
  });
});
