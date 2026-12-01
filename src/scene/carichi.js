/* =====================================================================
   CHE COSA PORTA CHI PASSA

   Una parte di chi cammina porta qualcosa, secondo il momento:

   · la vigilia, nel 79: un'anfora sulla spalla, una cesta sul capo, un
     sacco. I portatori con l'anfora in spalla e le ceste sul capo sono
     nelle pitture pompeiane (il fregio del foro dai Praedia di Giulia
     Felice, Napoli, MANN); quanti e chi è [regia];
   · nell'eruzione: il cuscino legato sul capo contro i sassi che cadono,
     «cervicalia capitibus imposita linteis constringunt» (Plinio il
     Giovane, Ep. 6.16.16), e le fiaccole nel buio, «faces multae variaque
     lumina» (Ep. 6.16.17). Plinio parla di chi era con suo zio, a Stabia:
     che a Pompei si facesse lo stesso è [regia].

   Gli oggetti seguono la persona: a ogni fotogramma si prende la matrice
   della figura (posizione, direzione, scala) e la si moltiplica per la
   posizione dell'oggetto sul corpo, in metri. Un InstancedMesh per tipo.
   Chi è uscito dalla scena ha scala zero, e il suo carico con lui.
   ===================================================================== */
import {
  Color, CylinderGeometry, InstancedMesh, Matrix4, MeshBasicMaterial, MeshStandardMaterial,
  Quaternion, SphereGeometry, Vector3
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const M = (p, r = [0, 0, 0], s = [1, 1, 1]) => new Matrix4().compose(
  new Vector3(...p), new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), r[2])
    .multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), r[0])), new Vector3(...s));

// le misure sono nel verso dei manichini: guardano verso −Z, la destra è
// a +X (per le figure di Blender inhabitants.js toglie il mezzo giro)
function anfora(){
  const corpo = new SphereGeometry(1, 10, 8).applyMatrix4(M([0, 0, 0], [0, 0, 0], [0.13, 0.3, 0.13]));
  const collo = new CylinderGeometry(0.04, 0.05, 0.18, 8).translate(0, 0.34, 0);
  const punta = new CylinderGeometry(0.035, 0.0, 0.12, 6).translate(0, -0.34, 0);
  // in spalla, inclinata in avanti, il fondo dietro la schiena
  return mergeGeometries([corpo, collo, punta]).applyMatrix4(M([0.17, 1.52, 0.03], [-0.9, 0, -0.15]));
}
const TIPI = {
  anfora: { geo: anfora, colore: 0xa4603e, ruvido: 0.75 },
  cesta:  { geo: () => new CylinderGeometry(0.21, 0.16, 0.17, 12).translate(0, 1.77, 0), colore: 0x9a7a4a, ruvido: 0.95 },
  sacco:  { geo: () => new SphereGeometry(1, 10, 8).applyMatrix4(M([0.16, 1.5, 0.05], [0, 0, -0.3], [0.17, 0.14, 0.24])), colore: 0xb9a888, ruvido: 1 },
  cuscino:{ geo: () => new SphereGeometry(1, 10, 6).applyMatrix4(M([0, 1.76, 0], [0, 0, 0], [0.21, 0.075, 0.18])), colore: 0xd2c6ae, ruvido: 1 },
  fiaccola:{ geo: () => new CylinderGeometry(0.022, 0.028, 0.62, 6).applyMatrix4(M([0.24, 1.42, -0.12], [-0.35, 0, -0.12])), colore: 0x4a3a2a, ruvido: 0.9 }
};
// la fiamma in cima alla fiaccola: stessa inclinazione, 31 cm più su
const FIAMMA = M([0.24, 1.42, -0.12], [-0.35, 0, -0.12]).multiply(M([0, 0.38, 0]));

const ZERO = new Matrix4().makeScale(0, 0, 0);

/**
 * agents: le persone di una popolazione; quote: { tipo: frazione } (somma ≤ 1);
 * random: il generatore della popolazione. Aggiunge i mesh a `gruppo`.
 */
export function creaCarichi(agents, quote, random, gruppo){
  const per = {};
  for(const a of agents){
    let x = random();
    for(const [tipo, q] of Object.entries(quote)){
      if((x -= q) < 0){ (per[tipo] ??= []).push(a); a.carico = tipo; a.matrice = new Matrix4(); break; }
    }
  }
  const parti = [];
  for(const [tipo, lista] of Object.entries(per)){
    const T = TIPI[tipo];
    const mesh = new InstancedMesh(T.geo(), new MeshStandardMaterial({ color: T.colore, roughness: T.ruvido, metalness: 0 }), lista.length);
    mesh.frustumCulled = false;
    gruppo.add(mesh);
    let fiamma = null;
    if(tipo === 'fiaccola'){
      const g = new SphereGeometry(1, 8, 6).applyMatrix4(new Matrix4().makeScale(0.045, 0.085, 0.045));
      fiamma = new InstancedMesh(g, new MeshBasicMaterial({ color: new Color(1.0, 0.62, 0.25), transparent: true, opacity: 0.92, depthWrite: false }), lista.length);
      fiamma.frustumCulled = false;
      gruppo.add(fiamma);
    }
    parti.push({ mesh, fiamma, lista });
  }
  const tmp = new Matrix4(), guizzo = new Matrix4();
  return {
    tipi: Object.fromEntries(Object.entries(per).map(([k, v]) => [k, v.length])),
    /** tempo: quello del fotogramma; chi non è stato disegnato in questo fotogramma (la densità) non ha carico */
    update(tempo){
      for(const { mesh, fiamma, lista } of parti){
        lista.forEach((a, i) => {
          const m = a.visto === tempo ? a.matrice : ZERO;
          mesh.setMatrixAt(i, m);
          if(fiamma){
            const k = 1 + 0.18 * Math.sin(tempo * 17 + a.index) + 0.1 * Math.sin(tempo * 29 + a.index * 3);
            guizzo.makeScale(k, k * (1.1 + 0.15 * Math.sin(tempo * 11 + a.index)), k);
            fiamma.setMatrixAt(i, tmp.multiplyMatrices(m, FIAMMA).multiply(guizzo));
          }
        });
        mesh.instanceMatrix.needsUpdate = true;
        if(fiamma) fiamma.instanceMatrix.needsUpdate = true;
      }
    }
  };
}
