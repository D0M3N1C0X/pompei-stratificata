/* =====================================================================
   LA QUALITÀ GRAFICA E LA RISOLUZIONE DINAMICA

   Tre livelli (alta, bilanciata, batteria) e il regolatore che tiene il
   movimento fluido. Prima c'era un solo gradino: se i primi 2,5 secondi
   andavano male si scendeva di livello e non si risaliva più. Ora la scala
   di resa si muove di continuo fra un minimo e il valore del livello, e
   solo se nemmeno al minimo si tiene il passo si scende di livello. Così il
   movimento resta fluido invece di scattare quando la scena si complica,
   per esempio quando la caduta dei lapilli riempie lo schermo.

   Il modulo non sa niente della scena: che cosa vuol dire «livello alta»
   (ombre, nebbia, particelle, post-produzione) lo fa la funzione `applica`
   di chi lo usa (src/app.js); la scala di resa la riceve `scala`. Così il
   regolatore si prova da solo (test/qualita.test.js).
   ===================================================================== */

// rs: scala di resa massima; ao, sharp, vig: la post-produzione (src/post.js);
// raggi: forza dei raggi di luce (src/sistemi/raggi.js), 0 = spenti
export const LIVELLI_QUALITA = [
  { id:'alta',       shadow:4096, dpr:2,   parts:1.0,  fogFar:980, shadows:true,  rs:1.15, ao:0.34, sharp:0.26, vig:0.13, raggi:1 },
  { id:'bilanciata', shadow:2048, dpr:1.6, parts:0.55, fogFar:820, shadows:true,  rs:1.00, ao:0.26, sharp:0.20, vig:0.11, raggi:0.8 },
  { id:'batteria',   shadow:1024, dpr:1,   parts:0.20, fogFar:660, shadows:false, rs:0.85, ao:0.00, sharp:0.14, vig:0.09, raggi:0 }
];

// le soglie del regolatore, in fotogrammi al secondo
export const REGOLATORE = {
  finestra: 0.9,      // secondi di misura prima di decidere
  lento: 46,          // sotto: la scala scende di un passo
  veloce: 57,         // sopra: la scala risale di mezzo passo
  passo: 0.09,
  minimo: 0.68,       // la scala non scende sotto (o sotto il massimo del livello, se più basso)
  crollo: 34,         // sotto, già al minimo per due misure di fila: si scende di livello
  tolleranza: 0.004
};

/**
 * @typedef {typeof LIVELLI_QUALITA[number]} Livello
 * @param {object} [opz]
 * @param {Livello[]} [opz.livelli]
 * @param {typeof REGOLATORE} [opz.regolatore]
 * @param {(livello: Livello, indice: number) => void} [opz.applica] mette il livello nella scena
 * @param {(scala: number) => void} [opz.scala] la scala di resa è cambiata (nuova dimensione dei buffer)
 */
export function creaQualita({ livelli = LIVELLI_QUALITA, regolatore = REGOLATORE, applica = (q, i) => {}, scala = s => {} } = {}){
  const R = regolatore;
  let indice = 0, attuale = 1, massima = 1, fotogrammi = 0, tempo = 0, crolli = 0;

  function imposta(i){
    indice = ((i % livelli.length) + livelli.length) % livelli.length;
    const q = livelli[indice];
    massima = attuale = q.rs;
    fotogrammi = 0; tempo = 0; crolli = 0;
    applica(q, indice);
    scala(attuale);
  }

  // un fotogramma di dt secondi; limitato: si disegna apposta a 30 al secondo
  // (la batteria, vedi tick in app.js) e la misura direbbe «lento»
  function misura(dt, limitato = false){
    if(limitato){ fotogrammi = 0; tempo = 0; return; }
    fotogrammi++; tempo += dt;
    if(tempo < R.finestra) return;
    const fps = fotogrammi / tempo;
    fotogrammi = 0; tempo = 0;
    const pavimento = Math.min(R.minimo, massima);
    let s = attuale;
    if(fps < R.lento) s -= R.passo;
    else if(fps > R.veloce) s += R.passo / 2;
    s = Math.max(pavimento, Math.min(massima, s));
    if(Math.abs(s - attuale) > R.tolleranza){ attuale = s; scala(attuale); }
    if(fps < R.crollo && attuale <= pavimento + R.tolleranza * 1.5){
      if(++crolli >= 2 && indice < livelli.length - 1){ crolli = 0; imposta(indice + 1); }
    } else crolli = 0;
  }

  return {
    imposta, misura,
    get indice(){ return indice; },
    get livello(){ return livelli[indice]; },
    get scala(){ return attuale; },
    get livelli(){ return livelli; }
  };
}
