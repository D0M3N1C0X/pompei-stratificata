/* =====================================================================
   LA CAMMINATA: PASSI, TESTA E CAMPO VISIVO

   Fino al 16 dicembre 2026 la testa oscillava a una frequenza sua e il
   suono del passo seguiva un timer a parte: si sentiva il passo quando la
   testa non scendeva. Qui c'è un'andatura sola:

   · la frequenza dei passi cresce con la velocità: circa 1,8 passi al
     secondo al passo (1,4 m/s), 2,8 di corsa (4 m/s) [regia, su valori
     comuni della biomeccanica del cammino];
   · la testa scende a ogni passo (5 cm camminando, 7 di corsa) e ondeggia
     di lato una volta ogni due passi (1,5 cm);
   · il passo si sente quando il piede tocca terra: nel punto più basso;
   · correndo il campo visivo si allarga di 6 gradi, piano.

   Con il movimento ridotto (prefers-reduced-motion) testa e campo visivo
   restano fermi; i passi si sentono lo stesso.

   Le misure sono in metri; `metri` dice quanti metri vale un'unità della
   scena (a Pompei 4). Il modulo non tocca la camera: restituisce quanto
   spostarla e se suonare un passo (test/camminata.test.js).
   ===================================================================== */

export function creaCamminata({ metri = 4, fovBase = 64, fovCorsa = 6, ridotto = false } = {}){
  let fase = 0, forza = 0, fov = fovBase;
  const u = 1 / metri;

  return {
    get ridotto(){ return ridotto; },
    set ridotto(v){ ridotto = !!v; },

    /**
     * dt in secondi; velocita e massima in unità al secondo (orizzontali);
     * corre: se si sta correndo. Restituisce { alto, lato, passo, fov }:
     * alto e lato in unità (da sommare alla posizione dell'occhio), passo
     * true nel fotogramma in cui il piede tocca terra, fov in gradi.
     */
    aggiorna(dt, velocita, massima, corre = false){
      const ms = velocita * metri;                         // m/s
      const muove = ms > 0.3;
      // quanto si vede l'andatura: sale e scende in un quarto di secondo
      const voluta = muove ? Math.min(1, velocita / Math.max(1e-6, massima)) : 0;
      forza += (voluta - forza) * Math.min(1, dt * 6);
      let passo = false;
      if(muove){
        const frequenza = Math.max(1.4, Math.min(3.0, 1.8 + (ms - 1.4) * 0.38));   // passi al secondo
        const prima = fase;
        fase += dt * frequenza;
        // il piede tocca terra a metà di ogni ciclo, dove la testa è più bassa
        passo = Math.floor(fase + 0.5) > Math.floor(prima + 0.5);
      }
      // da fermi la fase resta dov'è: la testa torna ferma con «forza», senza scatti
      const ampiezza = (corre ? 0.07 : 0.05) * u;
      const alto = ridotto ? 0 : -ampiezza * forza * (1 - Math.cos(2 * Math.PI * fase)) / 2;
      const lato = ridotto ? 0 : 0.015 * u * forza * Math.sin(Math.PI * fase);
      const fovVoluto = fovBase + (!ridotto && corre && muove ? fovCorsa : 0);
      fov += (fovVoluto - fov) * Math.min(1, dt * 3);
      return { alto, lato, passo, fov };
    }
  };
}
