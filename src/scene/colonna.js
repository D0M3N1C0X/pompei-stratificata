/* =====================================================================
   LA COLONNA ERUTTIVA SOPRA IL VESUVIO

   Il tronco, la chioma, gli sbuffi e i lampi dell'eruzione ora per ora.
   Quando si vede e a che ora si è lo decide app.js (vaiEruzione); qui c'è
   solo la nube.
   ===================================================================== */
import { BufferAttribute, BufferGeometry, Color, CylinderGeometry, Group, IcosahedronGeometry, InstancedMesh, LineBasicMaterial,
  LineSegments, Mesh, MeshLambertMaterial, Object3D, SphereGeometry } from 'three';

export function creaColonna(){
  // La colonna sopra il Vesuvio, a forma di pino come la descrive Plinio
  // (Ep. 6.16.5–6): un tronco e una chioma che si allarga. Schematica e fuori
  // scala come il monte: i 15–30 km delle sintesi non entrano in questa
  // scena. Bianca, poi grigia e più alta; dopo la caduta si affloscia.
  const colonna = new Group(); colonna.visible = false;
  const M_COLONNA = new MeshLambertMaterial({ color:0xe6e1d6, emissive:0x2a2621, transparent:true, opacity:0.95, fog:false });
  {
    const tronco = new Mesh(new CylinderGeometry(0.16, 0.07, 1, 28, 1, true), M_COLONNA);
    tronco.position.y = 0.4; tronco.scale.set(1, 0.8, 1);
    const chioma = new Mesh(new SphereGeometry(0.5, 32, 16), M_COLONNA);
    chioma.position.y = 0.86; chioma.scale.set(1.25, 0.32, 1.25);
    const sbuffo = new Mesh(new SphereGeometry(0.5, 24, 12), M_COLONNA);
    sbuffo.position.set(0.32, 0.8, 0.2); sbuffo.scale.set(0.7, 0.24, 0.6);   // la chioma piega col vento
    colonna.add(tronco, chioma, sbuffo);
    colonna.position.set(-66, 82, -252);       // il cratere (vedi costruisciVesuvio)
  }
  /* La colonna a cavolfiore e i lampi (7 novembre 2026). Gli sbuffi attorno al
     tronco e sotto la chioma tolgono il profilo liscio; respirano piano mentre
     l'eruzione scorre. I lampi: Plinio il Giovane, a Miseno, vede la nube nera
     squarciata da lingue di fuoco, «fulguribus illae et similes et maiores
     erant» (Ep. 6.20.9). Forma, frequenza e posizione qui sono [disegno]. */
  const SBUFFI = [];
  {
    const geo = new IcosahedronGeometry(0.5, 2);
    let seme = 79;
    const caso = () => (seme = (seme * 16807) % 2147483647) / 2147483647;
    // lungo il tronco, sempre più larghi salendo
    for(let i = 0; i < 18; i++){
      const y = 0.06 + i * 0.042, r = 0.05 + y * 0.12, a = caso() * Math.PI * 2;
      SBUFFI.push({ x:Math.cos(a) * r * 0.6, y, z:Math.sin(a) * r * 0.6, s:r * (1.3 + caso() * 0.7) });
    }
    // sotto e attorno alla chioma, che si allarga sottovento
    for(let i = 0; i < 26; i++){
      const a = caso() * Math.PI * 2, r = 0.25 + caso() * 0.42;
      SBUFFI.push({ x:Math.cos(a) * r + 0.12, y:0.8 + caso() * 0.12 - r * 0.08, z:Math.sin(a) * r * 0.9, s:0.14 + caso() * 0.16 });
    }
    // tutti in una sola istanza: una chiamata di disegno invece di quarantaquattro
    SBUFFI.mesh = new InstancedMesh(geo, M_COLONNA, SBUFFI.length);
    SBUFFI.mesh.frustumCulled = false;
    for(const b of SBUFFI){ b.s *= 1.35; b.fase = caso() * 6.28; }
    colonna.add(SBUFFI.mesh);
  }
  const sbuffoM = new Object3D();
  // il lampo: un segmento spezzato dentro la nube, acceso per pochi decimi
  const lampo = (() => {
    const pts = [];
    let x = 0, y = 0.84, z = 0;
    for(let i = 0; i < 9; i++){
      const nx = x + (Math.sin(i * 7.3) * 0.06), ny = y - 0.035, nz = z + Math.cos(i * 4.1) * 0.04;
      pts.push(x, y, z, nx, ny, nz); x = nx; y = ny; z = nz;
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(pts), 3));
    const l = new LineSegments(g, new LineBasicMaterial({ color:0xfff4d8, fog:false, transparent:true, opacity:0.95 }));
    l.visible = false;
    colonna.add(l);
    return l;
  })();
  const EMISSIVA_NUBE = new Color(0x2a2621), EMISSIVA_LAMPO = new Color(0xb8a98a);
  let lampoResto = 0, lampoAttesa = 3;
  function anima(dt, t, buio){
    if(!colonna.visible) return;
    SBUFFI.forEach((b, i) => {
      sbuffoM.position.set(b.x, b.y, b.z);
      sbuffoM.scale.setScalar(b.s * (1 + Math.sin(t * 0.35 + b.fase) * 0.08));
      sbuffoM.updateMatrix();
      SBUFFI.mesh.setMatrixAt(i, sbuffoM.matrix);
    });
    SBUFFI.mesh.instanceMatrix.needsUpdate = true;
    colonna.rotation.y = Math.sin(t * 0.05) * 0.08;
    // al buio, un lampo ogni tre-sette secondi [disegno]
    if(lampoResto > 0){
      lampoResto -= dt;
      if(lampoResto <= 0){ lampo.visible = false; M_COLONNA.emissive.copy(EMISSIVA_NUBE); }
    } else if(buio > 0.45 && (lampoAttesa -= dt) <= 0){
      lampoAttesa = 3 + ((Math.sin(t * 12.9898) * 43758.5453) % 1 + 1) % 1 * 4;
      lampoResto = 0.14;
      lampo.position.set(Math.sin(t) * 0.18, 0, Math.cos(t * 1.3) * 0.15);
      lampo.rotation.y = t;
      lampo.visible = true;
      M_COLONNA.emissive.copy(EMISSIVA_LAMPO);
    }
  }
  function aggiorna(ore, buio, accesa){
    const cresce = Math.max(0, Math.min(1, ore / 2));
    const alta = ore < 9 ? 0.72 : 0.72 + 0.28 * Math.min(1, (ore - 9) / 2);
    const cala = ore < 18 ? 1 : Math.max(0, 1 - (ore - 18) / 5);
    const k = cresce * alta * cala;
    colonna.visible = accesa && k > 0.02;
    colonna.scale.set(150 * k, 105 * k, 150 * k);
    const grigia = ore >= 9 ? Math.min(1, (ore - 9) / 2) : 0;
    M_COLONNA.color.setRGB(0.90 - grigia*0.36, 0.88 - grigia*0.36, 0.84 - grigia*0.36)
      .multiplyScalar(1.15 - buio * 0.35);
    M_COLONNA.opacity = 0.93 * Math.min(1, cala * 1.4);
  }

  function spegni(){
    colonna.visible = false; lampo.visible = false; lampoResto = 0;
    M_COLONNA.emissive.copy(EMISSIVA_NUBE);
  }
  return { gruppo:colonna, aggiorna, anima, spegni };
}
