/* =====================================================================
   I PROTAGONISTI

   Poche figure molto curate (strumenti/blender/protagonisti.py): volto, dita,
   veste simulata, un gesto di mestiere. La folla resta quella di figure.js,
   fatta per disegnare centinaia di persone in un colpo; qui è una persona
   sola, con il suo scheletro vero (SkinnedMesh) e i suoi 33.000 triangoli.
   Per questo si scarica e si disegna solo quando ci si avvicina: chi non
   passa di lì non paga niente, né in rete né sulla scheda video.
   ===================================================================== */
import { AnimationMixer, Group } from 'three';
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

/**
 * @param {object} o
 * @param {string} o.url il .glb
 * @param {[number, number, number]} o.posto
 * @param {number} o.verso rotazione attorno alla verticale
 * @param {number} o.scala unità della scena per metro
 * @param {import('three').Plane[]} [o.clip] i piani di taglio della sezione
 */
export function creaProtagonista({ url, posto, verso, scala, clip = [] }){
  const gruppo = new Group();
  gruppo.position.set(...posto); gruppo.rotation.y = verso; gruppo.scale.setScalar(scala);
  gruppo.visible = false;
  let stato = 'lontano', mixer = null, durata = 1;

  async function carica(){
    stato = 'carica';
    try {
      const gltf = await caricatoreGLTF().loadAsync(url);
      gltf.scene.traverse(o => {
        if(!o.isMesh) return;
        const m = o.material;
        // capelli e ciglia: ritaglio invece di trasparenza, niente ordine da indovinare
        if(m.transparent){ m.transparent = false; m.depthWrite = true; m.alphaTest = m.name.startsWith('ciglia') ? 0.3 : 0.45; }
        m.clippingPlanes = clip; m.clipShadows = true;
        o.castShadow = o.receiveShadow = true;
        o.frustumCulled = false;           // è già spento quando si è lontani
      });
      mixer = new AnimationMixer(gltf.scene);
      const c = gltf.animations[0];
      if(c){ mixer.clipAction(c).play(); durata = c.duration; }
      gruppo.add(gltf.scene);
      stato = 'pronto';
    } catch(e){
      stato = 'guasto';                    // resta la scena senza di lui
      console.warn('Protagonista non caricato:', e);
    }
  }

  return {
    gruppo,
    get stato(){ return stato; },
    /** a che punto è il gesto, da 0 a 1 */
    get fase(){ return mixer ? (mixer.time % durata) / durata : 0; },
    /** attivo: se in questa epoca c'è */
    update(dt, x, y, z, attivo){
      const p = gruppo.position, d = Math.hypot(x - p.x, y - p.y, z - p.z);
      const s = decidi(d, gruppo.visible);
      if(attivo && s.carica && stato === 'lontano') carica();
      gruppo.visible = attivo && s.visibile && stato === 'pronto';
      if(gruppo.visible) mixer.update(dt);
    }
  };
}
