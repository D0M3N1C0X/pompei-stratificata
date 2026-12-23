/* =====================================================================
   I PROTAGONISTI

   Poche figure molto curate (strumenti/blender/protagonisti.py): volto, dita,
   veste simulata, un gesto di mestiere. La folla resta quella di figure.js,
   fatta per disegnare centinaia di persone in un colpo; qui è una persona
   sola, con il suo scheletro vero (SkinnedMesh) e i suoi 33.000 triangoli.
   Per questo si scarica e si disegna solo quando ci si avvicina: chi non
   passa di lì non paga niente, né in rete né sulla scheda video.
   ===================================================================== */
import { AnimationMixer, Group, Quaternion, Vector3 } from 'three';
import { caricatoreGLTF } from './caricatore.js';

// distanze dal protagonista, in unità della scena (1 = 4 m)
export const DISTANZE = { carica: 16, mostra: 12, nascondi: 13 };

/**
 * Che cosa fare a questa distanza. Si nasconde un po' più lontano di dove si
 * mostra, così sul confine non compare e scompare a ogni passo.
 * @param {number} d distanza
 * @param {boolean} visibile com'è adesso
 */
export function decidi(d, visibile, D = DISTANZE){
  return { carica: d < D.carica, visibile: d < (visibile ? D.nascondi : D.mostra) };
}

/* Gli occhi e lo sguardo [regia]. Chi lavora ogni tanto alza gli occhi verso
   chi si è avvicinato, poi torna a quello che faceva; se uno gli sta di
   fianco o alle spalle non si gira. */
export const SGUARDO = { vicino: 1.4, giro: 1.9, ogni: 9, dura: 3.2, sale: 0.7, massimo: 0.95 };

/** Quanto sono chiuse le palpebre al secondo t: 0 aperte, 1 chiuse. */
export function battito(t, seme = 0){
  const P = 4.3, k = Math.floor(t / P), s = Math.sin((k + seme) * 91.7) * 43758.5453;
  const q = t - k * P - (0.4 + (s - Math.floor(s)) * 3.2);              // un battito per giro, mai allo stesso punto
  return q < 0 || q > 0.22 ? 0 : Math.sin(q / 0.22 * Math.PI);
}
/** Quanto guarda chi si avvicina, da 0 a 1, t secondi dopo che è arrivato. */
export function attenzione(t, S = SGUARDO){
  const q = t % S.ogni, dolce = v => { const k = Math.min(1, Math.max(0, v)); return k * k * (3 - 2 * k); };
  return Math.min(dolce(q / S.sale), 1 - dolce((q - S.dura) / S.sale));
}

const qa = new Quaternion(), qb = new Quaternion(), qc = new Quaternion(), va = new Vector3(), vb = new Vector3(), vc = new Vector3();

/**
 * Le ossa che girano verso chi guarda, con la direzione «davanti» di ciascuna
 * presa dalla posa di riposo (il gesto può cominciare a testa china).
 */
function trovaOssa(scena){
  let sk = null;
  scena.traverse(o => { if(o.isSkinnedMesh && !sk) sk = o.skeleton; });
  if(!sk) return [];
  return [['neck_01', 0.35], ['head', 1]].flatMap(([nome, parte]) => {
    const i = sk.bones.findIndex(b => b.name === nome);
    if(i < 0) return [];
    sk.boneInverses[i].decompose(va, qa, vb);                            // dal riposo all'osso
    return [{ osso: sk.bones[i], parte, avanti: new Vector3(0, 0, 1).applyQuaternion(qa).normalize(), gesto: new Quaternion() }];
  });
}
/** Gira l'osso verso il punto (in coordinate del mondo), per la parte data. */
export function volgi({ osso, parte, avanti }, punto, quanto){
  osso.updateWorldMatrix(true, false);
  osso.matrixWorld.decompose(va, qa, vb);
  vb.copy(avanti).applyQuaternion(qa).normalize();                       // dove guarda adesso
  vc.copy(punto).sub(va).normalize();                                    // dove dovrebbe
  qb.setFromUnitVectors(vb, vc);
  const ang = 2 * Math.acos(Math.min(1, Math.abs(qb.w)));
  if(ang < 1e-3) return;
  qc.identity().slerp(qb, Math.min(1, SGUARDO.massimo / ang) * parte * quanto);
  osso.parent.getWorldQuaternion(qa);                                    // la rotazione, vista dal padre dell'osso
  osso.quaternion.premultiply(qa.clone().invert().multiply(qc).multiply(qa));
}

/**
 * @param {object} o
 * @param {string} o.url il .glb
 * @param {[number, number, number]} o.posto
 * @param {number} o.verso rotazione attorno alla verticale
 * @param {number} o.scala unità della scena per metro
 * @param {import('three').Plane[]} [o.clip] i piani di taglio della sezione
 * @param {() => number} [o.orologio] i secondi di una scena a più persone, perché i gesti restino insieme anche se si caricano in momenti diversi
 * @param {number} [o.sguardo] quanto si volta verso chi arriva: 1 tutto, 0 niente
 * @param {number} [o.chiaro] in una stanza chiusa, la luce che rimbalza dalle pareti: qui non si calcola, si aggiunge al colore [disegno]
 * @param {(t:number, fase:number) => number} [o.bocca] per chi parla: quanto la apre (la seconda forma del modello)
 */
export function creaProtagonista({ url, posto, verso, scala, clip = [], bocca, orologio, sguardo = 1, chiaro = 0 }){
  const gruppo = new Group();
  gruppo.position.set(...posto); gruppo.rotation.y = verso; gruppo.scale.setScalar(scala);
  gruppo.visible = false;
  let stato = 'lontano', mixer = null, durata = 1, tempo = 0, vicinoDa = 0, quanto = 0;
  const seme = posto[0] * 3.1 + posto[2], punto = new Vector3(), palpebre = [];
  let ossa = [];

  async function carica(){
    stato = 'carica';
    try {
      const gltf = await caricatoreGLTF().loadAsync(url);
      gltf.scene.traverse(o => {
        if(!o.isMesh) return;
        const m = o.material;
        // capelli e ciglia: ritaglio invece di trasparenza, niente ordine da indovinare
        if(m.transparent){ m.transparent = false; m.depthWrite = true; m.alphaTest = m.name.startsWith('ciglia') ? 0.3 : 0.45; }
        if(chiaro){ m.emissive.copy(m.color); m.emissiveMap = m.map; m.emissiveIntensity = chiaro; }
        m.clippingPlanes = clip; m.clipShadows = true;
        o.castShadow = o.receiveShadow = true;
        o.frustumCulled = false;           // è già spento quando si è lontani
        if(o.morphTargetInfluences?.length) palpebre.push(o.morphTargetInfluences);   // «battito», e per chi parla «bocca»
      });
      mixer = new AnimationMixer(gltf.scene);
      const c = gltf.animations[0];
      if(c){ mixer.clipAction(c).play(); durata = c.duration; }
      gruppo.add(gltf.scene);
      ossa = trovaOssa(gltf.scene);
      for(const o of ossa) o.gesto.copy(o.osso.quaternion);
      stato = 'pronto';
    } catch(e){
      stato = 'guasto';                    // resta la scena senza di lui
      console.warn('Protagonista non caricato:', e);
    }
  }

  return {
    gruppo,
    get stato(){ return stato; },
    /** per chi cammina: dove sta adesso e dove guarda */
    vai(x, y, z, giro){ gruppo.position.set(x, y, z); gruppo.rotation.y = verso = giro; },
    /** a che punto è il gesto, da 0 a 1 */
    get fase(){ return mixer ? (mixer.time % durata) / durata : 0; },
    /** attivo: se in questa epoca c'è */
    update(dt, x, y, z, attivo){
      const p = gruppo.position, d = Math.hypot(x - p.x, y - p.y, z - p.z);
      const s = decidi(d, gruppo.visible);
      if(attivo && s.carica && stato === 'lontano') carica();
      gruppo.visible = attivo && s.visibile && stato === 'pronto';
      if(!gruppo.visible) return;
      // il mixer non riscrive un osso che nel gesto sta fermo: prima si rimette
      // com'era, se no la rotazione dello sguardo si sommerebbe a ogni fotogramma
      for(const o of ossa) o.osso.quaternion.copy(o.gesto);
      if(orologio) mixer.setTime(orologio()); else mixer.update(dt);
      tempo += dt;
      for(const o of ossa) o.gesto.copy(o.osso.quaternion);
      for(const f of palpebre){
        f[0] = battito(tempo, seme);
        if(bocca && f.length > 1) f[1] = bocca(tempo, (mixer.time % durata) / durata);
      }
      const giro = Math.atan2(x - p.x, z - p.z) - verso, davanti = Math.abs(Math.atan2(Math.sin(giro), Math.cos(giro))) < SGUARDO.giro / 2 * 1.4;
      const ceLui = d < SGUARDO.vicino && davanti;
      vicinoDa = ceLui ? vicinoDa + dt : 0;
      const meta = ceLui ? attenzione(vicinoDa) : 0;
      quanto += (meta - quanto) * Math.min(1, dt * 5);
      if(quanto > 0.01){ punto.set(x, y, z); for(const o of ossa) volgi(o, punto, quanto * sguardo); }
    }
  };
}
