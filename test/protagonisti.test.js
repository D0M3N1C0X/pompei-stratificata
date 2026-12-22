import { readFileSync } from 'node:fs';
import { Bone, Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { attenzione, battito, volgi } from '../src/scene/protagonisti.js';
import { COLPI } from '../src/scene/officina.js';
import { premuta } from '../src/scene/panificio.js';
import { pesta } from '../src/scene/fullonica.js';

describe('occhi e sguardo', () => {
  it('batte le ciglia una volta ogni tanto, per poco', () => {
    let chiusi = 0, volte = 0, prima = 0;
    for(let t = 0; t < 60; t += 0.01){
      const b = battito(t, 5);
      expect(b).toBeGreaterThanOrEqual(0); expect(b).toBeLessThanOrEqual(1);
      if(b > 0) chiusi++;
      if(b > 0 && prima === 0) volte++;
      prima = b;
    }
    expect(volte).toBeGreaterThanOrEqual(12); expect(volte).toBeLessThanOrEqual(15);
    expect(chiusi / 6000).toBeLessThan(0.08);
  });
  it('alza gli occhi piano, poi torna al lavoro', () => {
    expect(attenzione(0)).toBe(0); expect(attenzione(1.5)).toBe(1); expect(attenzione(6)).toBe(0); expect(attenzione(10.5)).toBe(1);
    for(let t = 0; t < 20; t += 0.02) expect(Math.abs(attenzione(t + 0.02) - attenzione(t))).toBeLessThan(0.08);
  });
});

describe('gli oggetti seguono il gesto', () => {
  const py = readFileSync(new URL('../strumenti/blender/protagonisti.py', import.meta.url), 'utf8');
  it('i colpi del fabbro sono quelli scritti in Blender', () => {
    const [, durata, colpi] = py.match(/durata = ([\d.]+); colpi = \(([^)]+)\)/);
    colpi.split(',').map(Number).forEach((c, i) => expect(COLPI[i]).toBeCloseTo(c / Number(durata), 6));
    expect(COLPI).toHaveLength(colpi.split(',').length);
  });
  it('nella pausa la pasta e l\'acqua si fermano', () => {
    expect(premuta(1.75 / 2 / 9.6)).toBeCloseTo(1, 6); expect(premuta(0.85)).toBe(0);
    expect(pesta(0.3)).toBe(1); expect(pesta(0.9)).toBe(0); expect(pesta(0)).toBe(0);
  });
});

describe('volgi', () => {
  // un collo inclinato e una testa con un asse «davanti» suo, dentro una figura girata e rimpicciolita
  const monta = () => {
    const figura = new Bone(), collo = new Bone(), testa = new Bone();
    figura.rotation.y = 2.1; figura.scale.setScalar(0.25); figura.position.set(3, 0, -5);
    collo.position.y = 1.4; collo.rotation.set(0.3, 0, 0.2); testa.position.y = 0.1; testa.rotation.set(0.4, 0, 0);
    figura.add(collo); collo.add(testa); figura.updateWorldMatrix(true, true);
    return testa;
  };
  const avanti = new Vector3(0, 0, 1);
  const angolo = (testa, punto) => {
    testa.updateWorldMatrix(true, false);
    const guarda = avanti.clone().applyQuaternion(testa.getWorldQuaternion(new Quaternion()));
    return guarda.angleTo(punto.clone().sub(testa.getWorldPosition(new Vector3())));
  };
  it('gira la testa verso il punto, e non oltre il massimo', () => {
    for(const [dx, dy, dz] of [[1, 0.1, -0.3], [0.7, 0.4, -0.9], [-1, 0, 0.2]]){
      const testa = monta(), punto = testa.getWorldPosition(new Vector3()).add(new Vector3(dx, dy, dz)), prima = angolo(testa, punto);
      volgi({ osso:testa, parte:1, avanti }, punto, 1);
      expect(angolo(testa, punto)).toBeCloseTo(Math.max(0, prima - 0.95), 3);
    }
  });
});
