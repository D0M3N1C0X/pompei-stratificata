// I comandi unificati (src/sistemi/comandi.js), con tastiera e joypad finti.
import { describe, it, expect } from 'vitest';
import { creaComandi, zonaMorta } from '../src/sistemi/comandi.js';

const pad = (assi = [0, 0, 0, 0], premuti = []) =>
  ({ connected: true, id: 'finto', axes: assi, buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: premuti.includes(i) })) });

describe('zonaMorta', () => {
  it('sotto il 15% è zero, al massimo è uno', () => {
    expect(zonaMorta(0.1)).toBe(0);
    expect(zonaMorta(-0.14)).toBe(0);
    expect(zonaMorta(1)).toBeCloseTo(1);
    expect(zonaMorta(-1)).toBeCloseTo(-1);
  });
});

describe('creaComandi', () => {
  it('tastiera: avanti e destra insieme, la diagonale non va più veloce', () => {
    const C = creaComandi();
    C.premi('KeyW'); C.premi('KeyD');
    const i = C.leggi(1 / 60);
    expect(Math.hypot(i.x, i.z)).toBeCloseTo(1);
    expect(i.x).toBeGreaterThan(0); expect(i.z).toBeGreaterThan(0);
    C.lascia('KeyW'); C.lascia('KeyD');
    expect(C.fermo()).toBe(true);
  });
  it('i tasti che non sono di movimento non si tengono', () => {
    const C = creaComandi();
    expect(C.premi('KeyC')).toBe(false);
    expect(C.fermo()).toBe(true);
  });
  it('il joypad non resta incollato: levetta rilasciata, si sta fermi', () => {
    let g = pad([0, -1]);
    const C = creaComandi({ joypad: () => [g] });
    for(let k = 0; k < 30; k++) C.leggi(1 / 60);       // prima sommava, fotogramma dopo fotogramma
    expect(C.leggi(1 / 60).z).toBeCloseTo(1);
    g = pad([0, 0]);
    const i = C.leggi(1 / 60);
    expect(i.x).toBe(0); expect(i.z).toBe(0);
  });
  it('la corsa del joypad vale finché il grilletto è giù', () => {
    let g = pad([0, 0], [7]);
    const C = creaComandi({ joypad: () => [g] });
    expect(C.leggi(1 / 60).corsa).toBe(true);
    g = pad();
    expect(C.leggi(1 / 60).corsa).toBe(false);
  });
  it('un pulsante premuto è un\'azione sola, non una per fotogramma', () => {
    let g = pad([0, 0], [5]);
    const C = creaComandi({ joypad: () => [g] });
    expect(C.leggi(1 / 60).azioni).toEqual(['faseSuccessiva']);
    expect(C.leggi(1 / 60).azioni).toEqual([]);
    g = pad(); C.leggi(1 / 60);
    g = pad([0, 0], [5]);
    expect(C.leggi(1 / 60).azioni).toEqual(['faseSuccessiva']);
  });
  it('il primo joypad si annuncia una volta sola', () => {
    let n = 0;
    const C = creaComandi({ joypad: () => [pad()], primoJoypad: () => n++ });
    C.leggi(1 / 60); C.leggi(1 / 60);
    expect(n).toBe(1);
  });
  it('levetta touch e corsa touch', () => {
    const C = creaComandi();
    C.impostaLevetta(0.5, 0.5); C.corsaTouch = true;
    const i = C.leggi(1 / 60);
    expect(i.x).toBeCloseTo(0.5); expect(i.corsa).toBe(true);
    expect(C.fermo()).toBe(false);
  });
});
