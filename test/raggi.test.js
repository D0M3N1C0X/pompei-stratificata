// I raggi di luce (src/sistemi/raggi.js): dove sta il sole sullo schermo, quanto forti.
import { describe, it, expect } from 'vitest';
import { PerspectiveCamera } from 'three';
import { calcolaRaggi } from '../src/sistemi/raggi.js';

const G = Math.PI / 180;
// una camera che guarda verso ovest (azimut 270°), all'altezza degli occhi
function cameraVerso(az, alto = 0){
  const c = new PerspectiveCamera(64, 16 / 9, 0.12, 1600);
  c.position.set(0, 0.4, 0);
  c.lookAt(Math.sin(az), 0.4 + alto, -Math.cos(az));
  c.updateMatrixWorld();
  return c;
}

describe('i raggi di luce', () => {
  it('col sole basso davanti sono forti e caldi, e il sole è sullo schermo', () => {
    const r = calcolaRaggi({ sunEl: 6 * G, sunAz: 270 * G, camera: cameraVerso(270 * G), livello: 1 });
    expect(r.forza).toBeGreaterThan(0.3);
    expect(r.u).toBeCloseTo(0.5, 1);
    expect(r.v).toBeGreaterThan(0.5);
    expect(r.colore[2]).toBeLessThan(r.colore[1]);
  });

  it('col sole alle spalle, di notte, con la pioggia o in batteria non ci sono', () => {
    const base = { sunEl: 6 * G, sunAz: 270 * G, livello: 1 };
    expect(calcolaRaggi({ ...base, camera: cameraVerso(90 * G) }).forza).toBe(0);
    expect(calcolaRaggi({ ...base, sunEl: -10 * G, camera: cameraVerso(270 * G) }).forza).toBe(0);
    expect(calcolaRaggi({ ...base, pioggia: true, camera: cameraVerso(270 * G) }).forza).toBe(0);
    expect(calcolaRaggi({ ...base, eruzione: true, camera: cameraVerso(270 * G) }).forza).toBe(0);
    expect(calcolaRaggi({ ...base, livello: 0, camera: cameraVerso(270 * G) }).forza).toBe(0);
  });

  it('col sole alto sono più deboli che col sole basso', () => {
    const cam = cameraVerso(270 * G, 0.5);
    const basso = calcolaRaggi({ sunEl: 8 * G, sunAz: 270 * G, camera: cam, livello: 1 }).forza;
    const alto = calcolaRaggi({ sunEl: 45 * G, sunAz: 270 * G, camera: cam, livello: 1 }).forza;
    expect(alto).toBeLessThan(basso);
  });
});
