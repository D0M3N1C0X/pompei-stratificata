/* =====================================================================
   I GESTI A DUE DITA (iPhone, iPad, schermi touch)

   Un dito resta di chi lo usa già (guardarsi intorno, toccare dove
   andare); qui si ascoltano solo i momenti in cui le dita sullo schermo
   sono due, e a ogni movimento si dice di quanto sono cambiate:

     scala   distanza fra le dita adesso / prima (>1: si allargano)
     rot     di quanto è ruotata la linea fra le dita, in radianti
             (positivo: in senso antiorario sullo schermo)
     dx, dy  di quanto si è spostato il punto di mezzo, in pixel

   Che cosa ne fa la scena (avanzare, girarsi, salire) lo decide chi usa
   il modulo. Gli ascoltatori sono passivi e non catturano il puntatore:
   i comandi a un dito continuano a ricevere tutto. `due` dice se in
   questo momento le dita sono due, per sospendere lo sguardo a un dito.
   ===================================================================== */

export function creaGesti(el, { muovi, inizio, fine } = {}){
  const dita = new Map();
  let prima = null;

  const misura = () => {
    const [a, b] = [...dita.values()];
    return {
      d: Math.hypot(b.x - a.x, b.y - a.y),
      ang: Math.atan2(b.y - a.y, b.x - a.x),
      mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2
    };
  };

  el.addEventListener('pointerdown', e => {
    if(e.pointerType !== 'touch') return;
    dita.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if(dita.size === 2){ prima = misura(); inizio?.(); }
    else if(dita.size > 2) prima = null;
  }, { passive: true });

  addEventListener('pointermove', e => {
    const p = dita.get(e.pointerId);
    if(!p) return;
    p.x = e.clientX; p.y = e.clientY;
    if(dita.size !== 2 || !prima) return;
    const ora = misura();
    if(prima.d > 8 && ora.d > 8){
      let rot = ora.ang - prima.ang;
      rot = Math.atan2(Math.sin(rot), Math.cos(rot));
      // lo schermo ha la y in giù: l'angolo cresce in senso orario, lo si gira
      muovi?.({ scala: ora.d / prima.d, rot: -rot, dx: ora.mx - prima.mx, dy: ora.my - prima.my });
    }
    prima = ora;
  }, { passive: true });

  const via = e => {
    if(!dita.delete(e.pointerId)) return;
    if(prima && dita.size < 2){ prima = null; fine?.(); }
  };
  addEventListener('pointerup', via, { passive: true });
  addEventListener('pointercancel', via, { passive: true });

  return { get due(){ return dita.size >= 2; } };
}
