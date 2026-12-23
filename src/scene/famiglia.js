/* =====================================================================
   LA FAMIGLIA IN FUGA

   Durante la caduta delle pomici un adulto e un bambino camminano svelti per
   mano, con un cuscino legato sul capo: così escono di casa gli ospiti di
   Pomponiano a Stabia, «contro le pietre che cadevano» (Plinio il Giovane,
   Ep. 6.16.16). Per Pompei la fonte non c'è: che qualcuno qui abbia fatto lo
   stesso, chi fossero e la strada che prendono sono [ipotesi].

   Vengono da Via dell'Abbondanza, voltano in Via Stabiana e scendono alla
   porta meridionale. Aspettano che qualcuno sia in vista prima di partire e
   non si vedono mai cadere: quando, quanto svelti e fin dove è [regia].
   ===================================================================== */
import { Group } from 'three';
import { creaProtagonista } from './protagonisti.js';
import padreUrl from '../assets/protagonisti/padre.glb?url';
import bambinoUrl from '../assets/protagonisti/bambino.glb?url';

const M = 1/4;
/** Metri al secondo: gli stessi del gesto in Blender (FUGA), o i piedi scivolano. */
export const VELOCITA = 1.5;
/** Dove sta il bambino rispetto all'adulto, in metri: alla sua sinistra, e avanti. */
export const ACCANTO = { lato:0.47, avanti:-0.03 };
/** Il cammino, in unità della scena; la curva ha raggio R. */
export const CAMMINO = { da:[-56, 14], svolta:[-35, 14], a:[-35, 90] };
const R = 0.8, L1 = CAMMINO.svolta[0] - CAMMINO.da[0] - R, ARCO = R * Math.PI / 2, L2 = CAMMINO.a[1] - CAMMINO.svolta[1] - R;
export const LUNGO = L1 + ARCO + L2;

/** Il punto a distanza d dalla partenza, e la direzione (attorno alla verticale; 0 guarda +z). */
export function lungoLaVia(d){
  const [x0, z0] = CAMMINO.da, xs = CAMMINO.svolta[0];
  if(d <= L1) return { x:x0 + Math.max(0, d), z:z0, verso:Math.PI / 2 };
  if(d >= L1 + ARCO) return { x:xs, z:z0 + R + Math.min(d - L1 - ARCO, L2), verso:0 };
  const a = (d - L1) / R;
  return { x:xs - R + Math.sin(a) * R, z:z0 + R - Math.cos(a) * R, verso:Math.PI / 2 - a };
}

/** Quando ci sono: nella fase dell'eruzione, e ora per ora solo mentre cadono le pomici, prima che la città sia chiusa. */
export const inFuga = (epoca, ore) => epoca === 1 && (ore === null || (ore > 0.6 && ore < 9));

/** Dove sono dopo dt secondi: partono se qualcuno è in vista; se restano soli, o arrivati, si ricomincia. */
export function avanza(d, dt, vicini, vedePartenza){
  if(d === 0) return vedePartenza ? 1e-6 : 0;
  if(d >= LUNGO || !vicini) return 0;
  return d + VELOCITA * M * dt;
}

export function creaFamiglia(clip){
  let d = 0, passi = 0;
  const orologio = () => passi, posto = /** @type {[number, number, number]} */ ([CAMMINO.da[0], 0, CAMMINO.da[1]]);
  const adulto = creaProtagonista({ url:padreUrl, posto, verso:Math.PI / 2, scala:M, clip, orologio, sguardo:0.3 });
  const bambino = creaProtagonista({ url:bambinoUrl, posto, verso:Math.PI / 2, scala:M, clip, orologio, sguardo:0.7 });
  const chi = [adulto, bambino];
  return {
    id:'famiglia', sala:{ gruppo:new Group(), ombre:[], epoca(){} }, gruppi:chi.map(c => c.gruppo),
    update(dt, t, p, vigilia, { epoca = 0, ore = null, suolo = 0 } = {}){
      const ci = inFuga(epoca, ore), q = lungoLaVia(d);
      const lontano = Math.hypot(p.x - q.x, p.z - q.z), inizio = Math.hypot(p.x - CAMMINO.da[0], p.z - CAMMINO.da[1]);
      // si parte tutti e due insieme: finché uno non è scaricato, aspettano
      if(!ci) d = 0;
      else if(d > 0 || chi.every(c => c.stato === 'pronto')){
        const prima = d; d = avanza(d, dt, lontano < 13, inizio < 12);
        if(d > prima) passi += dt;
      }
      const { x, z, verso } = lungoLaVia(d), s = Math.sin(verso), c = Math.cos(verso);
      adulto.vai(x, suolo, z, verso);
      bambino.vai(x + (ACCANTO.lato * c + ACCANTO.avanti * s) * M, suolo, z + (-ACCANTO.lato * s + ACCANTO.avanti * c) * M, verso);
      for(const k of chi) k.update(dt, p.x, p.y, p.z, ci && d < LUNGO);
      return 0;
    },
    stato: () => ({ persone:chi.map(c => c.stato), visibile:adulto.gruppo.visible, d, x:adulto.gruppo.position.x, y:adulto.gruppo.position.y, z:adulto.gruppo.position.z })
  };
}
