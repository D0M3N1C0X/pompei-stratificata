import { describe, expect, it } from 'vitest';
import { confronta, contaEtichette, inserisci, leggiVoci, righe } from '../scripts/registro.js';

const voce = (x = {}) => ({ id: 'a', livello: 'regia', aggiornata: '2026-12-01', titolo: { it: 'Uno', en: 'One' }, testo: { it: 'x', en: 'y' }, codice: { 'src/a.js': { regia: 1 } }, ...x });

describe('il Registro', () => {
  it('conta le etichette, anche con una nota dentro', () => {
    expect(contaEtichette('// a [ipotesi] b [ipotesi; erano 5 m] [disegno: no] [regia, su valori\ncomuni] v[regiaX]')).toEqual({ ipotesi: 2, disegno: 1, regia: 1 });
  });
  it('un\'ipotesi nuova nel codice ferma il controllo', () => {
    expect(confronta([voce()], { 'src/a.js': { regia: 1 } })).toEqual([]);
    expect(confronta([voce()], { 'src/a.js': { regia: 2 } })).toHaveLength(1);
    expect(confronta([voce()], { 'src/a.js': { regia: 1 }, 'src/b.js': { ipotesi: 1 } })).toHaveLength(1);
  });
  it('una voce rimasta senza codice lo ferma pure', () => {
    expect(confronta([voce()], {})).toHaveLength(1);
  });
  it('vuole le due lingue, il livello, la data, e niente doppioni', () => {
    expect(confronta([voce({ testo: { it: 'x' } }), voce({ codice: {}, livello: 'boh', aggiornata: '' })], { 'src/a.js': { regia: 1 } })).toHaveLength(4);
  });
  it('scrive la data nella lingua giusta', () => {
    expect(righe([voce()], 'it')).toContain('Uno (1/12/2026)');
    expect(righe([voce()], 'en')).toContain('One (1 December 2026)');
  });
  it('rigenerare due volte non cambia niente, e fuori dai segni non tocca', () => {
    const html = 'prima<!-- registro:inizio (generato da dossier/registro.json con node scripts/registro.js) -->vecchio<!-- registro:fine -->dopo';
    const una = inserisci(html, leggiVoci(), 'it');
    expect(inserisci(una, leggiVoci(), 'it')).toBe(una);
    expect(una).not.toContain('vecchio');
    expect(una.startsWith('prima') && una.endsWith('dopo')).toBe(true);
  });
});
