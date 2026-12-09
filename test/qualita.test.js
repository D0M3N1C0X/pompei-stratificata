// Il regolatore della risoluzione dinamica (src/sistemi/qualita.js), con
// fotogrammi finti: nessuna scena, solo i numeri.
import { describe, it, expect } from 'vitest';
import { creaQualita, LIVELLI_QUALITA, REGOLATORE } from '../src/sistemi/qualita.js';

// n secondi a fps fotogrammi al secondo
function gira(Q, fps, secondi, limitato = false){
  for(let i = 0; i < fps * secondi; i++) Q.misura(1 / fps, limitato);
}
function nuovo(){
  const fatti = { applicati: [], scale: [] };
  const Q = creaQualita({ applica: (q, i) => fatti.applicati.push(i), scala: s => fatti.scale.push(s) });
  Q.imposta(0);
  return { Q, fatti };
}

describe('creaQualita', () => {
  it('imposta un livello: lo applica e mette la scala al massimo del livello', () => {
    const { Q, fatti } = nuovo();
    expect(fatti.applicati).toEqual([0]);
    expect(Q.scala).toBe(LIVELLI_QUALITA[0].rs);
    Q.imposta(5);                                    // gira attorno
    expect(Q.indice).toBe(5 % LIVELLI_QUALITA.length);
  });
  it('a 60 fotogrammi non cambia niente', () => {
    const { Q, fatti } = nuovo();
    gira(Q, 60, 10);
    expect(Q.indice).toBe(0);
    expect(Q.scala).toBe(LIVELLI_QUALITA[0].rs);
    expect(fatti.scale.length).toBe(1);
  });
  it('lento: la scala scende a passi fino al minimo, non oltre', () => {
    const { Q } = nuovo();
    gira(Q, 40, 2);
    expect(Q.scala).toBeLessThan(LIVELLI_QUALITA[0].rs);
    gira(Q, 40, 20);
    expect(Q.scala).toBeCloseTo(REGOLATORE.minimo, 5);
    expect(Q.indice).toBe(0);                        // 40 non è un crollo
  });
  it('un crollo sotto i 34 al minimo, due misure di fila: si scende di livello', () => {
    const { Q, fatti } = nuovo();
    gira(Q, 20, 30);
    expect(Q.indice).toBe(LIVELLI_QUALITA.length - 1);   // fino a «batteria», non oltre
    expect(fatti.applicati.at(-1)).toBe(LIVELLI_QUALITA.length - 1);
  });
  it('torna veloce: la scala risale fino al massimo del livello', () => {
    const { Q } = nuovo();
    gira(Q, 40, 10);
    gira(Q, 60, 30);
    expect(Q.scala).toBeCloseTo(LIVELLI_QUALITA[0].rs, 5);
  });
  it('limitato (30 voluti, la batteria): non conta come lento', () => {
    const { Q } = nuovo();
    gira(Q, 30, 30, true);
    expect(Q.scala).toBe(LIVELLI_QUALITA[0].rs);
    expect(Q.indice).toBe(0);
  });
});
