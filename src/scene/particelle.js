/* =====================================================================
   CIÒ CHE SI MUOVE NELL'ARIA

   Pulviscolo e lapilli attorno a chi guarda, il fumo dei forni della
   rioccupazione, qualche uccello. Una chiamata di disegno ciascuno, e
   niente quando non servono: chi li accende è app.js, con l'epoca.
   ===================================================================== */
import { BufferAttribute, BufferGeometry, ConeGeometry, Group, InstancedMesh, MeshBasicMaterial, Object3D, Points, PointsMaterial } from 'three';

function creaPunti(count, size, color, opacity, map){
  const g = new BufferGeometry();
  const pos = new Float32Array(count*3);
  g.setAttribute('position', new BufferAttribute(pos, 3));
  const m = new PointsMaterial({ color: color, size: size, sizeAttenuation:true,
                                 map, alphaTest: 0.04,
                                 transparent:true, opacity: opacity, depthWrite:false });
  const p = new Points(g, m);
  p.frustumCulled = false;
  return { points:p, pos:pos, count:count, live:count };
}

/** @param {import('three').Texture} punto l'immagine del granello */
export function creaParticelle(punto){
  const gruppo = new Group(), D = new Object3D(); gruppo.name = 'particelle';

  // pulviscolo: segue la telecamera e dà spessore all'aria
  const dust = creaPunti(1400, 0.10, 0xd9d3c4, 0.30, punto);
  gruppo.add(dust.points);
  const dustSpeed = new Float32Array(dust.count);
  for(let i=0;i<dust.count;i++){
    dust.pos[i*3]   = (Math.random()-0.5)*70;
    dust.pos[i*3+1] = Math.random()*14;
    dust.pos[i*3+2] = (Math.random()-0.5)*70;
    dustSpeed[i]    = 0.15 + Math.random()*0.5;
  }

  // lapilli attorno a chi guarda (7 novembre 2026): la cenere grande, sparsa
  // su tutta la città, vicino alla camera quasi non si vedeva. Cadono a 2–4,5
  // unità al secondo, cioè 8–18 m/s, con un filo di vento [disegno].
  const lapilli = creaPunti(2600, 0.06, 0xe8e3d4, 0.9, punto);
  gruppo.add(lapilli.points);
  lapilli.points.visible = false;
  const lapilliVel = new Float32Array(lapilli.count);
  for(let i = 0; i < lapilli.count; i++){
    lapilli.pos[i*3]   = (Math.random() - 0.5) * 48;
    lapilli.pos[i*3+1] = Math.random() * 16;
    lapilli.pos[i*3+2] = (Math.random() - 0.5) * 48;
    lapilliVel[i] = 2 + Math.random() * 2.5;
  }

  // fumo dai forni della rioccupazione
  const SMOKE_SPOTS = [[-104,44],[-95,48],[-83,47],[-124,42],[-70,54]];
  const smoke = creaPunti(600, 0.55, 0x8d8a80, 0.28, punto);
  gruppo.add(smoke.points);
  const smokeAge = new Float32Array(smoke.count);
  const smokeSpot = new Uint8Array(smoke.count);
  for(let i=0;i<smoke.count;i++){
    smokeSpot[i] = i % SMOKE_SPOTS.length;
    smokeAge[i] = Math.random();
  }
  smoke.points.visible = false;

  // uccelli: pochi, ma tolgono l'immobilità
  const NUMERO_UCCELLI = 12, UCCELLI = [];
  const birds = new InstancedMesh(
    new ConeGeometry(0.5, 1.5, 3).rotateZ(Math.PI/2), new MeshBasicMaterial({ color:0x3d4440 }), NUMERO_UCCELLI);
  birds.frustumCulled = false; gruppo.add(birds);
  for(let i=0;i<NUMERO_UCCELLI;i++)
    UCCELLI.push({ r:26 + Math.random()*70, a:Math.random()*7,
                   sp:0.13 + Math.random()*0.2, y:16 + Math.random()*22,
                   cx:(Math.random()-0.5)*180, cz:(Math.random()-0.5)*120 });

  function densita(k){
    dust.live  = Math.floor(dust.count * k);
    smoke.live = Math.floor(smoke.count * k);
    birds.count = Math.ceil(NUMERO_UCCELLI*k);
    lapilli.live = Math.floor(lapilli.count * Math.max(0.35, k));
    lapilli.points.geometry.setDrawRange(0, lapilli.live);
    dust.points.geometry.setDrawRange(0, dust.live);
    smoke.points.geometry.setDrawRange(0, smoke.live);
  }

  function passo(dt, t, camera, deposito){
    if(dust.live > 0){
      const cx = camera.position.x, cy = camera.position.y, cz = camera.position.z;
      for(let i=0;i<dust.live;i++){
        dust.pos[i*3+1] += dustSpeed[i]*dt;
        dust.pos[i*3]   += Math.sin(t*0.3 + i)*dt*0.28;
        const dx = dust.pos[i*3] - cx, dy = dust.pos[i*3+1] - cy, dz = dust.pos[i*3+2] - cz;
        const d2 = dx*dx + dz*dz;
        if(dy > 16 || d2 > 1600 || d2 < 16){
          const a = Math.random()*Math.PI*2, rr = 6 + Math.random()*32;
          dust.pos[i*3]   = cx + Math.cos(a)*rr;
          dust.pos[i*3+1] = cy - 3 + Math.random()*5;
          dust.pos[i*3+2] = cz + Math.sin(a)*rr;
        }
      }
      dust.points.geometry.attributes.position.needsUpdate = true;
    }
    if(lapilli.points.visible && lapilli.live > 0){
      const cx = camera.position.x, cy = camera.position.y, cz = camera.position.z;
      const suolo = deposito;
      for(let i = 0; i < lapilli.live; i++){
        lapilli.pos[i*3+1] -= lapilliVel[i] * dt;
        lapilli.pos[i*3]   += 0.35 * dt;                       // il vento verso sud-est
        lapilli.pos[i*3+2] += 0.25 * dt;
        const dx = lapilli.pos[i*3] - cx, dz = lapilli.pos[i*3+2] - cz;
        // né troppo lontano né troppo vicino: a meno di 8 m un lapillo, con la
        // dimensione che cresce avvicinandosi, diventava una macchia bianca
        const d2 = dx*dx + dz*dz;
        if(lapilli.pos[i*3+1] < suolo || lapilli.pos[i*3+1] < cy - 10 || d2 > 576 || d2 < 4){
          const a = Math.random() * Math.PI * 2, r = 2 + Math.sqrt(Math.random()) * 22;
          lapilli.pos[i*3]   = cx + Math.cos(a) * r;
          lapilli.pos[i*3+1] = cy + 4 + Math.random() * 10;
          lapilli.pos[i*3+2] = cz + Math.sin(a) * r;
        }
      }
      lapilli.points.geometry.attributes.position.needsUpdate = true;
    }
    if(smoke.points.visible && smoke.live > 0){
      for(let i=0;i<smoke.live;i++){
        smokeAge[i] += dt*0.22;
        if(smokeAge[i] > 1) smokeAge[i] -= 1;
        const sp = SMOKE_SPOTS[smokeSpot[i]];
        const a = smokeAge[i];
        smoke.pos[i*3]   = sp[0] + Math.sin(a*7 + i)*a*3.2;
        smoke.pos[i*3+1] = deposito + 1.1 + a*9;
        smoke.pos[i*3+2] = sp[1] + Math.cos(a*5 + i)*a*3.2;
      }
      smoke.points.geometry.attributes.position.needsUpdate = true;
    }
    if(birds.visible){
      for(let i=0;i<birds.count;i++){
        const u = UCCELLI[i];
        u.a += dt*u.sp;
        D.position.set(u.cx + Math.cos(u.a)*u.r, u.y + Math.sin(u.a*2.1)*1.6, u.cz + Math.sin(u.a)*u.r);
        D.rotation.set(0, -u.a, 0); D.scale.set(1, 1, 1); D.updateMatrix();
        birds.setMatrixAt(i, D.matrix);
      }
      D.rotation.set(0, 0, 0);
      birds.instanceMatrix.needsUpdate = true;
    }
  }

  return { gruppo, dust, lapilli, smoke, birds, densita, passo };
}
