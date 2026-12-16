/* =====================================================================
   LA DISSOLVENZA FRA LE EPOCHE

   Cambiando epoca tetti, baracche, vegetazione e canale comparivano o
   sparivano nello stesso fotogramma: un salto. Qui l'ultima immagine
   dell'epoca di prima resta sopra la scena e svanisce in circa un secondo,
   mentre sotto il deposito sale o scende (app.js lo fa già piano): si vede
   il tempo che passa, come in uno scavo.

   Costa una copia dell'immagine (drawImage del canvas WebGL subito dopo il
   disegno, nello stesso giro) e un'opacità CSS: niente sulla scheda video.
   Con il movimento ridotto non c'è. Il canvas sopra non prende tocchi e i
   lettori di schermo non lo vedono.
   ===================================================================== */

/**
 * @param {object} opz
 * @param {HTMLCanvasElement} opz.tela il canvas della scena
 * @param {number} [opz.durata] secondi
 * @param {boolean} [opz.ridotto] movimento ridotto: niente dissolvenza
 */
export function creaDissolvenza({ tela, durata = 0.9, ridotto = false }){
  const sopra = document.createElement('canvas');
  sopra.setAttribute('aria-hidden', 'true');
  Object.assign(sopra.style, { position: 'absolute', inset: '0', width: '100%', height: '100%',
    pointerEvents: 'none', opacity: '0', display: 'none' });
  tela.parentElement.appendChild(sopra);
  let t = -1;

  return {
    /** disegna(): disegna la scena com'è adesso; la copia resta sopra. */
    cattura(disegna){
      if(ridotto || !tela.width) return;
      disegna();
      if(sopra.width !== tela.width || sopra.height !== tela.height){ sopra.width = tela.width; sopra.height = tela.height; }
      const g = sopra.getContext('2d');
      g.clearRect(0, 0, sopra.width, sopra.height);
      g.drawImage(tela, 0, 0);
      sopra.style.display = 'block';
      sopra.style.opacity = '1';
      t = 0;
    },
    /** Ogni fotogramma: l'immagine di prima svanisce, prima piano e poi più svelta. */
    aggiorna(dt){
      if(t < 0) return;
      t += dt;
      const x = Math.min(1, t / durata);
      sopra.style.opacity = String(1 - x * x * (3 - 2 * x));
      if(x >= 1){ t = -1; sopra.style.display = 'none'; }
    },
    get attiva(){ return t >= 0; }
  };
}
