// Il confronto delle cifre fra dossier italiano e inglese (scripts/cifre.js).
import { describe, it, expect } from 'vitest';
import { scarto } from '../scripts/cifre.js';

describe('scarto', () => {
  it('le stesse cifre, scritte all\'italiana e all\'inglese, non danno scarto', () => {
    expect(scarto('Dal 1° dicembre 2026, 13 banchi; 20.000 spettatori', 'Since 1 December 2026, 13 stalls; 20,000 spectators')).toEqual([]);
  });
  it('una cifra in più o diversa si vede', () => {
    expect(scarto('alta 10–13 m', 'tall 10–14 m')).toEqual(['13', '14']);
    expect(scarto('35 cm', '')).toEqual(['35']);
  });
});
