/* =====================================================================
   LUOGHI DI POMPEI — struttura, non prosa.

   Posizione del cono nel modello e in quali fasi esiste (`from`–`to`).
   Etichetta, sottotitolo, scheda e fonte stanno in i18n/.
   ===================================================================== */

export const PLACES = [
  { id:"vesuvio", x:-66, z:-190, y:34, from:0, to:1 },
  { id:"soccorsi", x:-108, z:-6, y:3, from:0, to:2 },
  { id:"stratigrafia", x:10, z:4, y:3, from:1, to:7 },
  { id:"popidius", x:-62, z:6, y:2.6, from:2, to:7 },
  { id:"casa-giardino", x:-22, z:-44, y:2.6, from:2, to:7 },
  { id:"foro", x:-108, z:8, y:3.4, from:2, to:7 },
  { id:"anfiteatro", x:124, z:36, y:4, from:2, to:7 },
  { id:"palestra", x:87, z:41, y:3, from:0, to:7 },
  // le scritte incise sulle colonne del portico ovest (Ancient Graffiti Project)
  { id:"scritte-palestra", x:72, z:40, y:2.6, from:0, to:7 },
  { id:"horrea", x:-132, z:38, y:3, from:2, to:7 },
  { id:"mosaici", x:-95, z:48, y:3, from:3, to:7 },
  { id:"quadriportico", x:-62, z:60, y:3, from:3, to:7 },
  { id:"lacuna", x:-80, z:54, y:3.2, from:1, to:7 },
  { id:"basilica", x:-118, z:30, y:3, from:4, to:7 },
  { id:"canale", x:-86, z:44, y:2.4, from:5, to:6 },
  { id:"porta-ercolano", x:-118, z:-55, y:2.6, from:6, to:7 },
  { id:"giulia-felice", x:95, z:-2, y:3, from:6, to:7 },
  { id:"nome", x:-100, z:20, y:3, from:6, to:7 },
  { id:"sicilo", x:-150, z:52, y:6, from:0, to:7 },
  { id:"strumenti", x:-96, z:44, y:6, from:0, to:7 },
  // le tre case con gli interni dalle piante (vedi CASE_INTERNE in app.js):
  // il cono sopra l'atrio, per tutte le fasi
  { id:"fauno", x:-65.2, z:-36.5, y:3, from:0, to:7 },
  { id:"vettii", x:-53.2, z:-60.5, y:3, from:0, to:7 },
  { id:"menandro", x:-1.5, z:36.5, y:3, from:0, to:7 },
  // il panificio con il fornaio al lavoro (scene/panificio.js)
  { id:"panificio", x:-51.8, z:-27.9, y:3, from:0, to:7 },
  // la caupona con l'oste e il cliente (scene/caupona.js)
  { id:"caupona", x:21.2, z:15.3, y:3, from:0, to:7 },
  // la lavanderia di Stefano, con il fullone (scene/fullonica.js)
  { id:"fullonica", x:0.44, z:15.3, y:3, from:0, to:7 },
  // l'officina di Vero, con il fabbro all'incudine (scene/officina.js)
  { id:"officina", x:6.57, z:15.3, y:3, from:0, to:7 },
  // la bottega del garum, con il lavorante che rimesta (scene/garum.js)
  { id:"garum", x:55.41, z:15.3, y:3, from:0, to:7 },
  // l'officina di Verecondo, sul lato nord, con il feltraio al banco (scene/feltro.js)
  { id:"feltro", x:-3.9, z:12.7, y:3, from:0, to:7 },
  // il magistrato in toga che parla nel foro (scene/oratore.js)
  { id:"oratore", x:-109.9, z:2.9, y:3, from:0, to:7 },
  // la matrona e l'ancella nel gineceo dei Vettii (scene/gineceo.js)
  { id:"gineceo", x:-55.95, z:-63.55, y:2.4, from:0, to:7 },
  // la famiglia in fuga, da dove parte (scene/famiglia.js): solo nella fase dell'eruzione
  { id:"famiglia", x:-55, z:14.8, y:3, from:1, to:1 },
  // davanti a un gruppo di manifesti elettorali (scene/intonaci.js)
  { id:"manifesti", x:-48.7, z:14.6, y:3, from:0, to:7 },
  // una bottega di alimentari qualunque, per spiegare le tabernae (scene/tabernae.js)
  { id:"tabernae", x:-27.2, z:14.8, y:3, from:0, to:7 },
  // accanto al punto d'ingresso: di che cosa sono fatti strada e muri
  { id:"materiali", x:-74, z:14.6, y:2.4, from:0, to:7 },
  // accanto: chi sono le persone che si vedono, fase per fase, e da dove vengono
  { id:"persone", x:-80, z:13.6, y:2.4, from:0, to:7 }
];
