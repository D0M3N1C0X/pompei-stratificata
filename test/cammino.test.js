// «Tocca dove vuoi andare» (src/scene/cammino.js): A* su una griglia, su campi finti.
import { describe, it, expect } from 'vitest';
import { trovaPercorso, seguiPercorso } from '../src/scene/cammino.js';

// un muro lungo x = 0 da z = −10 a z = 10, con un varco tra z = 4 e z = 5
const muro = (x, z) => !(Math.abs(x) < 0.3 && z > -10 && z < 10 && !(z > 4 && z < 5));

describe('trovaPercorso', () => {
  it('in campo aperto va dritto: un punto solo, l\'arrivo (la partenza non c\'è)', () => {
    const p = trovaPercorso({ libero: () => true, da: [0, 0], a: [10, 3], passo: 0.25 });
    expect(p.length).toBe(1);
    expect(p.at(-1)[0]).toBeCloseTo(10, 0); expect(p.at(-1)[1]).toBeCloseTo(3, 0);
  });
  it('per passare il muro usa il varco', () => {
    const p = trovaPercorso({ libero: muro, da: [-5, 0], a: [5, 0], passo: 0.25 });
    expect(p).not.toBeNull();
    const tutti = [[-5, 0], ...p];
    const attraversa = tutti.some(([x], i) => i && (tutti[i - 1][0] < 0) !== (x < 0));
    expect(attraversa).toBe(true);
    // ogni tratto è libero, campionato fitto
    for(let i = 1; i < tutti.length; i++){
      const [ax, az] = tutti[i - 1], [bx, bz] = tutti[i];
      for(let t = 0; t <= 1; t += 0.02) expect(muro(ax + (bx - ax) * t, az + (bz - az) * t)).toBe(true);
    }
  });
  it('un punto irraggiungibile porta alla cella libera più vicina', () => {
    const chiuso = (x, z) => !(Math.abs(x - 5) < 1.5 && Math.abs(z) < 1.5);   // un blocco pieno
    const p = trovaPercorso({ libero: chiuso, da: [-5, 0], a: [5, 0], passo: 0.25 });
    expect(p).not.toBeNull();
    const [x, z] = p.at(-1);
    expect(chiuso(x, z)).toBe(true);
    expect(Math.hypot(x - 5, z)).toBeLessThan(2.5);
  });
});

describe('seguiPercorso', () => {
  it('dà la velocità verso il punto e null all\'arrivo', () => {
    const p = { punti: [[1, 0]] };
    const [vx, vz] = seguiPercorso(p, 0, 0, 0.35);
    expect(vx).toBeGreaterThan(0); expect(vz).toBe(0);
    expect(Math.hypot(vx, vz)).toBeLessThanOrEqual(0.35 + 1e-9);
    expect(seguiPercorso(p, 1, 0, 0.35)).toBeNull();
  });
});
