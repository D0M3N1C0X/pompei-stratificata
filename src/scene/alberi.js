/* =====================================================================
   I CIPRESSI

   Fino al 30 novembre 2026 un cipresso era quattro scatole impilate. Qui
   una chioma vera: un fuso affusolato, più largo a un terzo dell'altezza,
   con la superficie mossa da ciuffi (rumore sul raggio) e un tronco corto.
   Tutti i cipressi sono un solo InstancedMesh; ciascuno ha la sua altezza
   e il suo verde. Col vento la cima ondeggia, il piede no: lo spostamento
   cresce col quadrato dell'altezza, con un ritmo diverso per albero.

   Il cipresso nel peristilio è [disegno], come prima: ce ne sono di
   documentati (calchi di radici nei giardini, Jashemski), non qui uno per uno.
   ===================================================================== */
import {
  BufferAttribute, Color, CylinderGeometry, InstancedMesh, MeshStandardMaterial, Object3D, SRGBColorSpace
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// il fuso: altezza 1, raggio massimo 0,5 a un terzo, punta stretta
function fuso(){
  const g = new CylinderGeometry(0.5, 0.5, 1, 10, 14, false);
  const p = g.attributes.position, col = [];
  for(let i = 0; i < p.count; i++){
    const x = p.getX(i), y = p.getY(i) + 0.5, z = p.getZ(i);   // y da 0 a 1
    const a = Math.atan2(z, x);
    const profilo = y < 0.3 ? 0.55 + 0.45 * Math.sin(y / 0.3 * Math.PI / 2) : Math.pow(1 - (y - 0.3) / 0.7, 0.85);
    const ciuffi = 1 + 0.16 * Math.sin(a * 5 + y * 23) * Math.sin(a * 3 - y * 17 + 1.3);
    const r = profilo * ciuffi * (y > 0.995 ? 0 : 1);
    const l = Math.hypot(x, z) || 1;
    p.setXYZ(i, x / l * r * 0.5, y, z / l * r * 0.5);
    // dentro i ciuffi più scuro: l'ombra fra i rami
    const v = 0.78 + 0.22 * (ciuffi - 0.84) / 0.32;
    col.push(v, v, v);
  }
  g.setAttribute('color', new BufferAttribute(new Float32Array(col), 3));
  g.computeVertexNormals();
  return g;
}

function tronco(){
  const g = new CylinderGeometry(0.035, 0.05, 0.12, 6, 1, false);
  g.translate(0, -0.04, 0);
  const n = g.attributes.position.count, col = new Float32Array(n * 3).fill(0.42);
  g.setAttribute('color', new BufferAttribute(col, 3));
  return g;
}

/**
 * punti: [[x, y, z, altezza, larghezza]] in unità della scena.
 * Restituisce { mesh, update(t, vento) }.
 */
export function creaCipressi(punti, { clip = [] } = {}){
  const chioma = fuso();
  const geo = mergeGeometries([chioma, tronco()]);
  const mat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0,
    clippingPlanes: clip, clipShadows: true });
  const tempo = { value: 0 }, vento = { value: 1 };
  mat.onBeforeCompile = sh => {
    sh.uniforms.uTempoAlberi = tempo; sh.uniforms.uVentoAlberi = vento;
    sh.vertexShader = 'uniform float uTempoAlberi;\nuniform float uVentoAlberi;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    {
      float hy = max( position.y, 0.0 );
      vec3 piede = vec3( 0.0 );
      #ifdef USE_INSTANCING
        piede = instanceMatrix[ 3 ].xyz;
      #endif
      float fase = dot( piede.xz, vec2( 0.37, 0.61 ) );
      float s = uVentoAlberi * hy * hy;
      transformed.x += s * ( 0.035 * sin( uTempoAlberi * 1.3 + fase ) + 0.012 * sin( uTempoAlberi * 3.1 + fase * 2.0 ) );
      transformed.z += s * 0.02 * sin( uTempoAlberi * 1.7 + fase * 1.3 );
    }`);
  };
  mat.customProgramCacheKey = () => 'cipressi';
  const mesh = new InstancedMesh(geo, mat, Math.max(1, punti.length));
  mesh.count = punti.length;
  const o = new Object3D(), c = new Color();
  punti.forEach(([x, y, z, h, w], i) => {
    o.position.set(x, y, z);
    o.rotation.y = (x * 7.1 + z * 3.3) % (Math.PI * 2);
    o.scale.set(w, h, w);
    o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
    const n = Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1;
    c.setRGB(0.22 + n * 0.06, 0.29 + n * 0.06, 0.18 + n * 0.04, SRGBColorSpace);   // il verde scuro del cipresso
    mesh.setColorAt(i, c);
  });
  mesh.instanceMatrix.needsUpdate = true;
  if(mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  return {
    mesh, material: mat,
    update(t, v = 1){ tempo.value = t; vento.value = v; }
  };
}
