import { describe, expect, it } from 'vitest';
import { ASCOLTANO, PODIO, bocca, collisioniPodio } from '../src/scene/oratore.js';

describe('il magistrato nel foro', () => {
  const { x0, z0, x1, z1 } = collisioniPodio();
  it('il podio sta fra i banchi del mercato e la piazza', () => {
    expect(x0).toBeGreaterThan(-112.8);       // i banchi a ponente finiscono a −112,8
    expect(x1).toBeLessThan(-109); expect(z1).toBeLessThan(17.5); expect(z0).toBeGreaterThan(-17.5);
  });
  it('chi ascolta guarda il podio, non ci sta sopra e non sta addosso agli altri', () => {
    ASCOLTANO.forEach((a, i) => {
      expect(a.x).toBeGreaterThan(x1 + 0.2); expect(a.x).toBeLessThan(-103.9);
      const [dx, dz] = a.verso;
      expect(dx).toBeLessThan(0); expect(dx * (PODIO.z - a.z) - dz * (PODIO.x - a.x)).toBeCloseTo(0, 6);
      for(const b of ASCOLTANO.slice(i + 1)) expect(Math.hypot(a.x - b.x, a.z - b.z) * 4).toBeGreaterThan(0.6);
    });
  });
  it('la bocca si muove nel discorso e resta chiusa nella pausa', () => {
    let aperta = 0;
    for(let t = 0; t < 30; t += 0.05){ const b = bocca(t, 0.4); expect(b).toBeGreaterThanOrEqual(0); expect(b).toBeLessThanOrEqual(1); if(b > 0.4) aperta++; expect(bocca(t, 0.9)).toBe(0); }
    expect(aperta).toBeGreaterThan(100);
  });
});
