// La camminata (src/sistemi/camminata.js): passi, testa, campo visivo.
import { describe, it, expect } from 'vitest';
import { creaCamminata } from '../src/sistemi/camminata.js';

const PASSO = 0.35, CORSA = 1.0;    // unità al secondo a Pompei: 1,4 e 4 m/s
function cammina(C, v, max, secondi, corre = false, dt = 1 / 60){
  let passi = 0, minimo = 0, ultimo;
  for(let i = 0; i < secondi / dt; i++){
    ultimo = C.aggiorna(dt, v, max, corre);
    if(ultimo.passo){ passi++; minimo = Math.min(minimo, ultimo.alto); }
  }
  return { passi, minimo, ultimo };
}

describe('creaCamminata', () => {
  it('al passo circa 1,8 passi al secondo, di corsa circa 2,8', () => {
    expect(cammina(creaCamminata(), PASSO, PASSO, 10).passi).toBeGreaterThanOrEqual(17);
    expect(cammina(creaCamminata(), PASSO, PASSO, 10).passi).toBeLessThanOrEqual(19);
    const c = cammina(creaCamminata(), CORSA, CORSA, 10, true).passi;
    expect(c).toBeGreaterThanOrEqual(27); expect(c).toBeLessThanOrEqual(29);
  });
  it('il passo si sente quando la testa è in basso', () => {
    const C = creaCamminata();
    cammina(C, PASSO, PASSO, 2);                       // a regime
    let n = 0;
    for(let i = 0; i < 600; i++){
      const r = C.aggiorna(1 / 60, PASSO, PASSO);
      if(r.passo){ n++; expect(r.alto).toBeLessThan(-0.045 / 4 * 0.95); }
    }
    expect(n).toBeGreaterThan(10);
  });
  it('da fermi niente passi, e la testa torna ferma', () => {
    const C = creaCamminata();
    cammina(C, PASSO, PASSO, 2);
    const r = cammina(C, 0, PASSO, 2);
    expect(r.passi).toBe(0);
    expect(Math.abs(r.ultimo.alto)).toBeLessThan(1e-4);
    expect(Math.abs(r.ultimo.lato)).toBeLessThan(1e-4);
  });
  it('correndo il campo visivo si allarga di 6 gradi, poi torna', () => {
    const C = creaCamminata({ fovBase: 64 });
    expect(cammina(C, CORSA, CORSA, 3, true).ultimo.fov).toBeCloseTo(70, 0);
    expect(cammina(C, PASSO, PASSO, 3, false).ultimo.fov).toBeCloseTo(64, 0);
  });
  it('movimento ridotto: testa e campo visivo fermi, i passi si sentono', () => {
    const C = creaCamminata({ ridotto: true });
    const r = cammina(C, CORSA, CORSA, 5, true);
    expect(r.passi).toBeGreaterThan(10);
    expect(r.minimo).toBe(0);
    expect(r.ultimo.fov).toBe(64);
  });
});
