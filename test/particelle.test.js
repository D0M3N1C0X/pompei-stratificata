import { describe, expect, it } from 'vitest';
import { PerspectiveCamera, Texture } from 'three';
import { creaParticelle } from '../src/scene/particelle.js';

describe('ciò che si muove nell\'aria', () => {
  const camera = new PerspectiveCamera(); camera.position.set(10, 0.42, 5);
  it('la densità taglia i granelli, ma i lapilli restano almeno un terzo', () => {
    const P = creaParticelle(new Texture()); P.densita(0.1);
    expect(P.dust.live).toBe(140); expect(P.birds.count).toBe(2); expect(P.lapilli.live).toBeGreaterThan(P.lapilli.count / 3);
    P.densita(0); expect(P.birds.count).toBe(0);
  });
  it('i lapilli cadono attorno a chi guarda e mai sotto il deposito', () => {
    const P = creaParticelle(new Texture()); P.lapilli.points.visible = true;
    for(let i = 0; i < 60; i++) P.passo(0.1, i * 0.1, camera, 0.3);
    for(let i = 0; i < P.lapilli.live; i++){
      expect(Math.hypot(P.lapilli.pos[i*3] - 10, P.lapilli.pos[i*3+2] - 5)).toBeLessThan(24.1);
      expect(P.lapilli.pos[i*3+1]).toBeGreaterThanOrEqual(0.29);
    }
  });
});
