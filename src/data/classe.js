/* =====================================================================
   IN CLASSE — percorsi e domande, struttura soltanto.

   Tre percorsi a tempo per l'insegnante (modalità «Lavagna») e per lo
   studente (stesse tappe, senza le risposte). Ogni tappa è un momento
   dell'eruzione ora per ora (src/data/eruzione.js) o un luogo con la sua
   scheda; i minuti sono un consiglio, non un vincolo.

   Ogni domanda poggia su una scheda già scritta e sulla sua fonte: la
   risposta non aggiunge fatti nuovi, li rimette in ordine per la classe.
   «Una mattina a Pompei» va da una persona all'altra, fra chi lavora: la
   camera arriva a piedi davanti a ognuna (vista, in unità della scena), e
   ogni risposta separa ciò che si sa da ciò che si ipotizza. L'ordine delle
   tappe è [regia]: nessuna fonte racconta una mattina così.
   Testi in i18n/ (classe.domande.<id>: q, r, fonte).
   ===================================================================== */

export const PERCORSI = {
  breve: { minuti:20, tappe:[
    { tipo:'eruzione', ore:0,    minuti:3, domande:['nube'] },
    { tipo:'eruzione', ore:5,    minuti:3, domande:['crolli'] },
    { tipo:'eruzione', ore:17,   minuti:4, domande:['s4', 'fasce'] },
    { tipo:'eruzione', ore:12.6, citta:'ercolano', minuti:4, domande:['ercolano'] },
    { tipo:'luogo', id:'stratigrafia', minuti:3, domande:['cinqueMetri'] },
    { tipo:'luogo', id:'lacuna',       minuti:3, domande:['lacuna'] }
  ]},
  completo: { minuti:50, tappe:[
    { tipo:'eruzione', ore:0,    minuti:4, domande:['nube'] },
    { tipo:'eruzione', ore:17,   minuti:5, domande:['s4', 'fasce'] },
    { tipo:'eruzione', ore:12.6, citta:'ercolano', minuti:4, domande:['ercolano'] },
    { tipo:'luogo', id:'stratigrafia',  minuti:4, domande:['cinqueMetri', 'confronto'] },
    { tipo:'luogo', id:'soccorsi',      minuti:4, domande:['soccorsi'] },
    { tipo:'luogo', id:'foro',          minuti:3, domande:['foro'] },
    { tipo:'luogo', id:'horrea',        minuti:4, domande:['horrea'] },
    { tipo:'luogo', id:'mosaici',       minuti:4, domande:['mosaici'] },
    { tipo:'luogo', id:'quadriportico', minuti:4, domande:['quadriportico'] },
    { tipo:'luogo', id:'canale',        minuti:4, domande:['canale'] },
    { tipo:'luogo', id:'nome',          minuti:4, domande:['nome'] },
    { tipo:'luogo', id:'lacuna',        minuti:6, domande:['lacuna'] }
  ]},
  mattina: { minuti:30, tappe:[
    { tipo:'luogo', id:'panificio', minuti:4, domande:['pane'],
      vista:{ da:[-51.81, -28.35], a:[-52.52, 0.29, -27.52] } },
    { tipo:'luogo', id:'gineceo', minuti:4, domande:['ancella'],
      vista:{ da:[-55.98, -63.59], a:[-55.12, 0.26, -63.56] } },
    { tipo:'luogo', id:'fullonica', minuti:4, domande:['panni'],
      vista:{ da:[0.49, 18.68], a:[1.09, 0.3, 18.5] } },
    { tipo:'luogo', id:'feltro', minuti:4, domande:['facciata'],
      vista:{ da:[-3.81, 12.47], a:[-3.46, 0.28, 11.79] } },
    { tipo:'luogo', id:'officina', minuti:3, domande:['mestiere'],
      vista:{ da:[6.52, 15.55], a:[6.72, 0.28, 16.16] } },
    { tipo:'luogo', id:'garum', minuti:4, domande:['proprietario'],
      vista:{ da:[55.11, 18.58], a:[55.76, 0.25, 19.18] } },
    { tipo:'luogo', id:'oratore', minuti:4, domande:['silenzio'],
      vista:{ da:[-109.1, 3.5], a:[-110.5, 0.62, 1.3] } },
    { tipo:'luogo', id:'caupona', minuti:3, domande:['monete'],
      vista:{ da:[20.75, 14.43], a:[21.22, 0.29, 15.23] } }
  ]}
};

export const MODALITA = ['lavagna', 'studente'];
