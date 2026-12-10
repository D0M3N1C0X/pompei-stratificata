/* =====================================================================
   I COMANDI: TASTIERA, LEVETTA TOUCH E JOYPAD IN UN POSTO SOLO

   Ogni fotogramma la scena chiede leggi(dt) e riceve un'intenzione sola:
   dove andare (x di lato, z avanti, lunghezza al massimo 1), se correre,
   salire o scendere in volo, di quanto girare lo sguardo; e i pulsanti del
   joypad appena premuti (azioni), una volta sola per pressione.

   Fino al 9 dicembre 2026 il joypad SOMMAVA la sua levetta a quella touch
   a ogni fotogramma (stick.x += …) senza mai azzerarla: dopo averlo usato si
   continuava a camminare a levetta rilasciata, e il grilletto della corsa
   restava acceso per sempre. Qui il joypad si legge da capo ogni volta, e la
   corsa del joypad vale finché il grilletto è giù.

   Il modulo non conosce la scena: le azioni le esegue chi lo usa (app.js).
   Per le prove si possono dare tastiera e joypad finti (test/comandi.test.js).
   ===================================================================== */

export const TASTI_MOVIMENTO = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space', 'ShiftLeft', 'ShiftRight', 'ControlLeft',
  'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];

// la zona morta delle levette del joypad: sotto il 15% è zero, sopra riparte da zero
export const zonaMorta = (v, z = 0.15) => Math.abs(v) < z ? 0 : (v - Math.sign(v) * z) / (1 - z);

// pulsanti del joypad standard (W3C «standard gamepad») → azioni
export const AZIONI_JOYPAD = { 0: 'apri', 3: 'sezione', 4: 'fasePrecedente', 5: 'faseSuccessiva' };

/**
 * @param {object} [opz]
 * @param {() => ArrayLike<any>} [opz.joypad] i joypad collegati (navigator.getGamepads)
 * @param {(g: any) => void} [opz.primoJoypad] chiamata la prima volta che un joypad risponde
 * @param {number} [opz.giroLevetta] radianti al secondo della levetta destra, in orizzontale
 * @param {number} [opz.giroLevettaSu] in verticale
 */
export function creaComandi({ joypad = () => [], primoJoypad = g => {}, giroLevetta = 2.6, giroLevettaSu = 2.0 } = {}){
  const tasti = new Set();
  const levetta = { x: 0, y: 0 };      // la levetta touch, in [-1, 1]
  let corsaTouch = false, primo = false, prima = [];

  const giu = (...c) => c.some(k => tasti.has(k)) ? 1 : 0;

  function joypadAttivo(){
    const l = joypad() || [];
    for(let i = 0; i < l.length; i++) if(l[i] && l[i].connected) return l[i];
    return null;
  }

  return {
    // tastiera: chi ascolta i tasti (app.js) passa qui quelli di movimento
    premi(codice){ if(TASTI_MOVIMENTO.includes(codice)){ tasti.add(codice); return true; } return false; },
    lascia(codice){ tasti.delete(codice); },
    svuota(){ tasti.clear(); },
    tasto: codice => tasti.has(codice),
    // la levetta touch e il pulsante «Corri»
    impostaLevetta(x, y){ levetta.x = x; levetta.y = y; },
    get corsaTouch(){ return corsaTouch; },
    set corsaTouch(v){ corsaTouch = !!v; },

    /** L'intenzione di questo fotogramma. */
    leggi(dt){
      let x = giu('KeyD', 'ArrowRight') - giu('KeyA', 'ArrowLeft') + levetta.x;
      let z = giu('KeyW', 'ArrowUp') - giu('KeyS', 'ArrowDown') + levetta.y;
      let corsa = giu('ShiftLeft', 'ShiftRight') === 1 || corsaTouch;
      const sali = giu('Space') - giu('ControlLeft');
      let giraV = 0, guardaSu = 0;
      const azioni = [];
      const g = joypadAttivo();
      if(g){
        if(!primo){ primo = true; primoJoypad(g); }
        const a = g.axes || [];
        x += zonaMorta(a[0] || 0);
        z += -zonaMorta(a[1] || 0);
        giraV = -zonaMorta(a[2] || 0) * dt * giroLevetta;
        guardaSu = -zonaMorta(a[3] || 0) * dt * giroLevettaSu;
        const p = Array.from(g.buttons || [], b => !!(b && b.pressed));
        if(p[6] || p[7]) corsa = true;
        for(const [i, nome] of Object.entries(AZIONI_JOYPAD)) if(p[i] && !prima[i]) azioni.push(nome);
        prima = p;
      }
      const l = Math.hypot(x, z);
      if(l > 1){ x /= l; z /= l; }
      return { x, z, corsa, sali, gira: giraV, guardaSu, azioni };
    },

    /** Niente premuto, niente levetta: per la batteria (vedi tick in app.js). */
    fermo(){
      return tasti.size === 0 && levetta.x === 0 && levetta.y === 0;
    }
  };
}
