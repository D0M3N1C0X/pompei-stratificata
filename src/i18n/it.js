/* =====================================================================
   TESTI — italiano

   La lingua originale del progetto. È compilata dentro il prodotto, non
   scaricata: così index.html continua a funzionare da solo e da file://
   anche quando le altre lingue non sono raggiungibili.

   Le altre lingue sono file JSON con la stessa forma, in i18n/. Una
   chiave che manca ricade qui, quindi una traduzione incompleta resta
   leggibile e il buco si vede.

   Che cosa NON sta qui, ed è voluto:
   · i toponimi disegnati nella scena — Via dell'Abbondanza, Porta Marina,
     REGIO IX — perché restano tali in ogni lingua, compreso l'inglese;
   · le fonti bibliografiche dentro `src`, che sono riferimenti e non testo.
   ===================================================================== */

export default {
  "ui": {
    "touch": {
      "run": "Corri",
      "hint": "tocca la strada per andarci · trascina per guardarti intorno · due dita: avvicinati e girati",
      "levettaAria": "Levetta di movimento"
    },
    "brand": {
      "titolo": "Dopo il 79 — Pompei ed Ercolano",
      "nota": "v8 · due città · modello schematico · 1 unità = 4 m · non è un rilievo"
    },
    "tool": {
      "luoghi": "Luoghi",
      "cammina": "Cammina",
      "volo": "Volo",
      "sezione": "Sezione",
      "dallAlto": "Dall'alto",
      "etichette": "Etichette",
      "qualita": "Qualità",
      "cinema": "Resa cinema",
      "cinemaNota": "Occlusione e antialiasing di Firenze 1216: più bella, molto più pesante. Per computer e iPad con una buona scheda video.",
      "controller": "Controller",
      "ora": "Ora",
      "sonoro": "Sonoro",
      "sonoroAcceso": "Sonoro acceso",
      "confronto": "Confronto",
      "ercolano": "Ercolano",
      "tour": "Visita",
      "presenta": "Presenta",
      "comandi": "Comandi",
      "altro": "Altro"
    },
    "presenta": {
      "esci": "Esci dalla presentazione"
    },
    "rail": {
      "titolo": "Luoghi con dati",
      "cerca": "Cerca un luogo…",
      "cercaAria": "Cerca un luogo",
      "vuoto": "Nessun luogo con questo nome.",
      "fuoriFase": " · fuori fase"
    },
    "erc": {
      "nome": "Ercolano — lo scavo",
      "sepolto": "Guarda sotto la città",
      "sottoTeatro": "Teatro",
      "sottoVasca": "Vasca della Palestra",
      "incrocio": "Torna all'incrocio",
      "esci": "Torna a Pompei",
      "nota": "Cammini <b>solo dove si è scavato davvero</b>: quattro insulae intere più le due\nOrientalis. Tutto il resto è deposito, ed è disegnato come deposito — con la città\nmoderna sopra. <span class=\"ercWarn\">La scena è costruita nella convenzione di sito\n(Decumano Massimo a monte, mare a valle): l'orientamento vero non è verificato.</span>",
      "comandi": "<span><kbd>W A S D</kbd> cammina</span><span><kbd>mouse</kbd> guarda</span>\n<span><kbd>clic</kbd> apri la scheda</span><span><kbd>Esc</kbd> sblocca</span>",
      "avanti": "▲ avanti",
      "indietro": "▼ indietro",
      "vicino": "▸ {nome} — clicca",
      "momenti": {
        "m79": "79",
        "m1738": "1738",
        "m1958": "1958",
        "oggi": "Oggi"
      },
      "momentoNota": {
        "m79": "<b>La vigilia, 79 d.C.</b> Le insulae scavate intere, con i tetti. Oltre la linea verde la città continuava, ma la sua pianta è ignota: lì il terreno resta vuoto.",
        "m1738": "<b>I cunicoli borbonici, dal 1738.</b> Tutto è sotto 20 m di deposito; si scava per pozzi e gallerie, a partire dal teatro. In superficie, velata, la città di <b>oggi</b>: la pianta di Resina nel Settecento non la ho.",
        "m1958": "<b>La fine della campagna di Maiuri, 1958.</b> Le insulae sono scoperte. Terrazze, Terme Suburbane e spiaggia si scaveranno dal 1980, la Villa dei Papiri dal 1996: sono ancora sepolte [delimitazione per zone, non edificio per edificio].",
        "moggi": "<b>Oggi.</b> Tutto ciò che è stato portato alla luce, con la città moderna sopra il fronte di scavo."
      },
      "scendi": "Scendi al teatro",
      "risali": "Torna in superficie",
      "galleriaNota": "<b>Le gallerie borboniche.</b> Sei in fondo al pozzo dell'ingresso di Corso Resina, circa 25 m sotto la strada; la galleria porta alla cavità del teatro. Documentati: la profondità, l'orchestra di marmo bianco, i due piloni settecenteschi di La Vega nella scena, circa 2.500 posti [Parco]. Le misure del teatro e il tracciato dei cunicoli non li ho: le proporzioni sono schematiche."
    },
    "cmp": {
      "titoli": "<div class=\"cmpT\"><b>POMPEI</b><span>circa 5 m di deposito, di cui 3,1–3,3 m di lapilli pomicei</span><em>il piano superiore resta fuori</em></div>\n<div class=\"cmpT\"><b>ERCOLANO</b><span>circa 20 m di correnti piroclastiche: la casa sparisce tutta</span><em>sopra, la città moderna — Resina fino al 1969</em></div>",
      "titolo": "Perché Ercolano non è Pompei",
      "corpo": "<p><b>Pompei</b> riceve prima una ricaduta pliniana di pomici, poi le correnti\npiroclastiche: circa <b>5 m</b> nel settore indagato, di cui 3,1–3,3 m di lapilli.\nUn piano terra alto 4 m sparisce, il piano superiore no.</p>\n<p><b>Ercolano</b> non è toccata dalla fase di ricaduta — l'asse di dispersione punta\na sud-est, verso Pompei — e riceve <b>correnti piroclastiche fin dall'inizio</b>:\ncirca <b>20 m</b>. La casa sparisce tutta, e sopra ci sono altri 12 m di deposito.</p>\n<p class=\"cmpKey\">Pompei è diventata <b>illeggibile</b>. Ercolano è diventata\n<b>irraggiungibile</b>. È la stessa eruzione, e sono due storie di scavo diverse.</p>\n<p class=\"cmpWarn\">Sullo spessore di Ercolano <b>le fonti divergono</b>: circa 20 m nelle\nfonti peer-reviewed e nel sito del Parco, 25 m nella divulgazione della Herculaneum\nSociety, «16 e più metri» nella voce Treccani. Qui è disegnato 20 m, il valore modale.\nIl conflitto è dichiarato, non risolto.</p>\n<p class=\"cmpSrc\">Sparice et al. 2024, <em>Frontiers in Earth Science</em> 12 ·\nPensa et al. 2023, <em>Scientific Reports</em> 13, 5622 ·\nCamardo 2007, <em>Conservation and Management of Archaeological Sites</em> 8(4) ·\nPetrone 2019, <em>JASs</em> 97 · UNESCO WHC, lista 829 ·\nParco Archeologico di Ercolano, <em>Area archeologica</em></p>",
      "bottoni": "<button class=\"tourBtn\" id=\"cmpReset\">Rimetti in rotazione</button>\n<button class=\"tourBtn\" id=\"cmpClose\">Torna alla città</button>"
    },
    "a11y": {
      "scena": "Modello 3D navigabile di Pompei e di Ercolano. Frecce o W A S D per muoversi, i tasti da 1 a 8 per cambiare fase, H per nascondere l'interfaccia.",
      "fase": "Fase: {tag}, {nome}",
      "luogo": "Luogo: {nome}"
    },
    "clock": {
      "adesso": "Adesso",
      "nota": {
        "reale": "ora di Pompei",
        "scelta": "ora scelta",
        "sole": "sole a {gradi}°"
      },
      "fonte": "Pompei 40,75° N · formule NOAA · parametri orbitali odierni",
      "aria": "Ora del giorno",
      "pioggia": "Pioggia",
      "giorno": {
        "oggi": "Oggi",
        "agosto": "24 agosto",
        "ottobre": "24 ottobre",
        "nota": "Il giorno del sole. Per l'eruzione: 24 agosto nei manoscritti di Plinio, fine ottobre dopo l'iscrizione a carboncino trovata nel 2018"
      }
    },
    "bussola": {
      "nord": "nord",
      "mare": "lato mare"
    },
    "sez": {
      "taglio": "Taglio",
      "legenda": "<div><i style=\"background:var(--lay-surge)\"></i>correnti piroclastiche · ≈ 1,8 m</div>\n<div><i style=\"background:var(--lay-grey)\"></i>lapilli pomicei grigi</div>\n<div><i style=\"background:var(--lay-white)\"></i>lapilli pomicei bianchi · 3,1–3,3 m insieme</div>",
      "suggerimento": "rotella del mouse per far scorrere il taglio · C per uscire",
      "versoNord": "Sposta il taglio verso nord",
      "versoSud": "Sposta il taglio verso sud",
      "vuota": {
        "vigilia": "in questa fase il deposito non c’è ancora — vai al seppellimento",
        "scavato": "in questa fase il deposito è stato scavato via"
      },
      "quota": "{n} m",
      "suolo": "suolo dopo il 79 · spessore non documentato, disegnato sottile apposta"
    },
    "tour": {
      "etichetta": "Visita guidata",
      "indietro": "Indietro",
      "avanti": "Avanti",
      "chiudi": "Chiudi",
      "posizione": "Tappa {i} di {n}",
      "fine": "Fine",
      "voce": "Leggi ad alta voce",
      "voceSpegni": "Spegni la voce"
    },
    "panel": {
      "fonte": "Fonte",
      "aria": "Scheda del luogo",
      "chiudi": "Chiudi la scheda",
      "copiaLink": "Copia il link",
      "copiato": "Link copiato"
    },
    "intro": {
      "occhiello": "Pompei ed Ercolano · dal 79 a oggi",
      "titolo": "Sedici secoli, in otto passi",
      "p1": "Cammini per le strade di Pompei — i muri ti fermano — e scorri le fasi lungo la fascia in basso. A ogni passo cambia quello che vedi: <b>il deposito sale di cinque metri e i piani terra spariscono</b>, i tetti vengono spogliati, sui piani superiori emergenti compaiono le strutture del IV–V secolo, la collina si copre di coltivo, il canale di Fontana la taglia, si aprono i cumuli di scarico borbonici.",
      "p2": "I coni verdi sono i punti in cui il dossier ha un dato: avvicinati e clicca. Con <b>Sezione</b> tagli il terreno e guardi la stratigrafia dall'interno.",
      "p3": "Si entra <b>alle nove e mezza</b>, con il sole basso: è l'ora in cui le ombre staccano i volumi e la città si legge. Con <b>Ora</b> apri l'orologio, scegli l'alba, il mezzogiorno o la notte, e con <b>Adesso</b> passi all'<b>ora reale di Pompei</b> — il sole dove sarebbe in questo momento sopra il sito, per la latitudine 40,75° N con le formule NOAA. Con <b>Controller</b> accendi i comandi su schermo; se colleghi un joypad Bluetooth viene riconosciuto da solo.",
      "tastiera": "<div><kbd>W A S D</kbd><span>cammina</span></div>\n<div><kbd>Shift</kbd><span>corri</span></div>\n<div><kbd>mouse</kbd><span>guarda</span></div>\n<div><kbd>C</kbd><span>sezione</span></div>\n<div><kbd>F</kbd><span>volo libero</span></div>\n<div><kbd>L</kbd><span>etichette</span></div>\n<div><kbd>1 – 8</kbd><span>cambia fase</span></div>\n<div><kbd>Esc</kbd><span>sblocca il mouse</span></div>\n<div><kbd>joypad</kbd><span>levette e dorsali</span></div>",
      "tatto": "<div><kbd>tocca la strada</kbd><span>vai lì a piedi</span></div>\n<div><kbd>Corri</kbd><span>vai più veloce</span></div>\n<div><kbd>trascina</kbd><span>guarda</span></div>\n<div><kbd>tocca il cono</kbd><span>apri la scheda</span></div>\n<div><kbd>fascia in basso</kbd><span>cambia fase</span></div>\n<div><kbd>joypad</kbd><span>levette e dorsali</span></div>",
      "avvertenza": "La pianta segue l'impianto urbano reale — nove <em>regiones</em>, assi stradali, sette porte, posizione dei monumenti — ma le volumetrie sono schematiche e la griglia è raddrizzata. Sono prese da misure pubblicate solo alcune cose, ciascuna con la fonte nella sua scheda: le larghezze delle strade e dei marciapiedi, la Palestra Grande. Le texture sono disegnate dal codice, non rilevate dai materiali reali. Il tracciato del canale di Fontana è inventato: nessuna fonte scientifica lo documenta. Non usarlo come documentazione archeologica: usalo per far vedere un ragionamento.",
      "entra": "Entra in città",
      "confronto": "Vedi il confronto",
      "dossier": "Vai al dossier",
      "dossierLink": "./dossier/",
      "lead": "Due città sepolte dalla stessa eruzione, e quello che è successo dopo. Scegli come entrare.",
      "visita": {
        "titolo": "Fai la visita guidata",
        "testo": "Una tappa alla volta, con la storia di ogni luogo. Puoi fermarti quando vuoi."
      },
      "cammina": {
        "titolo": "Cammina da solo",
        "tastiera": "Muoviti con W A S D e guarda col mouse. I coni verdi raccontano un luogo.",
        "tatto": "Tocca la strada e ci vai a piedi; trascina per guardarti intorno."
      },
      "ercolano": {
        "titolo": "Vai a Ercolano",
        "testo": "La città che l'eruzione ha coperto del tutto: si cammina solo dove si è scavato."
      },
      "guida": "Come si usa",
      "breve": "Modello schematico: dove manca una misura pubblicata lo diciamo, luogo per luogo."
    },
    "caricamento": "Costruzione della città…",
    "guasto": {
      "titolo": "Questo computer non riesce ad avviare il modello 3D",
      "spiega": "Il modello ha bisogno di WebGL. Può mancare perché la scheda grafica è esclusa dal browser, perché il browser è vecchio, o perché l'accelerazione hardware è spenta. Il dossier documentario non ha questo vincolo: è testo, e contiene l'apparato completo delle fonti.",
      "dossier": "Vai al dossier"
    },
    "epoche": {
      "aria": "Fasi cronologiche"
    },
    "titoloPagina": "Dopo il 79 — Pompei ed Ercolano",
    "qualita": {
      "alta": "Qualità alta",
      "bilanciata": "Bilanciata",
      "batteria": "Batteria"
    },
    "joypad": {
      "acceso": "Joypad ●",
      "collegato": "Collegato: "
    },
    "lingua": {
      "etichetta": "Lingua",
      "aria": "Scegli la lingua"
    },
    "altro": {
      "titolo": "Altri strumenti"
    },
    "eru": {
      "apri": "L'eruzione ora per ora",
      "sotto": "dal primo pomeriggio all'alba del terzo giorno, con le fonti",
      "avvia": "Avvia",
      "pausa": "Pausa",
      "prima": "Evento prima",
      "dopo": "Evento dopo",
      "chiudi": "Chiudi",
      "cursore": "Ora dell'eruzione",
      "giorno": "Giorno {n}",
      "verso": "verso le {ora}",
      "fascia": "tra le {da} e le {a}, ora incerta",
      "luoghi": {
        "miseno": "Miseno",
        "pompei": "Pompei",
        "ercolano": "Ercolano",
        "stabia": "Stabia",
        "mare": "Nel golfo"
      },
      "certezza": {
        "primaria": "testimone · Plinio",
        "studio": "studio scientifico",
        "terziaria": "sintesi, da verificare",
        "disegno": "scelta del modello"
      },
      "aErcolano": "Vai a Ercolano a quest'ora",
      "aPompei": "Torna a Pompei a quest'ora",
      "quotaPompei": "deposito qui: circa {m} m",
      "quotaErcolano": "deposito sopra la spiaggia antica: circa {m} m"
    },
    "classe": {
      "ingresso": "In classe",
      "insegnante": "Sono un insegnante · Lavagna",
      "studente": "Sono uno studente",
      "lavagna": "Lavagna",
      "studenteBreve": "Studente",
      "breve": "20 minuti",
      "completo": "50 minuti",
      "mattina": "Una mattina",
      "posizione": "Tappa {i} di {n} · circa {m} minuti",
      "indietro": "Indietro",
      "avanti": "Avanti",
      "fine": "Fine",
      "riprendi": "Riprendi la tappa",
      "leggi": "Leggi la scheda del luogo",
      "nascondiUI": "Nascondi l'interfaccia",
      "mostraUI": "Mostra l'interfaccia",
      "scheda": "Scheda da stampare",
      "link": "Copia il link per gli studenti",
      "linkCopiato": "Link copiato",
      "esci": "Esci dalla modalità classe",
      "eruzione": "L'eruzione",
      "domande": "Da discutere",
      "risposta": "Mostra la risposta",
      "nascondiRisposta": "Nascondi la risposta",
      "scrivi": "Rispondi sulla scheda.",
      "minuti": "{m} minuti",
      "schedaTitolo": "Dopo il 79 — scheda per la classe",
      "schedaNome": "Nome",
      "schedaClasse": "Classe",
      "schedaData": "Data",
      "stampa": "Stampa o salva in PDF",
      "schedaNota": "Le risposte e le fonti sono nel simulatore, modalità Lavagna:",
      "titolo_breve": "L'eruzione e il seppellimento",
      "titolo_completo": "Sedici secoli, dall'eruzione al nome ritrovato",
      "titolo_mattina": "Una mattina a Pompei, fra chi lavora"
    }
  },
  "epoche": [
    {
      "tag": "79 d.C.",
      "name": "La vigilia",
      "caption": "La città viva. L’area archeologica misura circa <b>66 ettari</b>; le stime di popolazione al momento della distruzione oscillano tra 12.000 e 30.000 abitanti. Nove <em>regiones</em>, sette porte.",
      "src": "Parco Archeologico di Pompei, <em>Guida agli scavi</em>"
    },
    {
      "tag": "79 d.C.",
      "name": "Il seppellimento",
      "caption": "Circa <b>5 m</b> di deposito nel settore indagato, di cui 3,1–3,3 m di lapilli pomicei. I piani terra spariscono. <b>I piani superiori e i tetti restano fuori.</b> Pompei non è mai stata invisibile: è diventata illeggibile.",
      "src": "Sparice et al. 2024, <em>Frontiers in Earth Science</em> 12 · DOI 10.3389/feart.2024.1386960"
    },
    {
      "tag": "I–III sec.",
      "name": "Recuperi e cunicoli",
      "caption": "Si scava subito. I proprietari recuperano; poi lo spoglio diventa sistematico: marmi, blocchi e piombo escono da terme, Foro, teatri e Anfiteatro. Restano le brecce nelle pareti delle stanze svuotate.",
      "src": "Parco Archeologico di Pompei, <em>Pompei dopo l’eruzione</em>"
    },
    {
      "tag": "IV–V sec.",
      "name": "La rioccupazione",
      "caption": "Si torna ad abitare i piani superiori emergenti, usando quelli sepolti come cantine. Forni da pane ricavati nelle cisterne, focolari, macine a mano, lucerne con monogramma costantiniano.",
      "src": "Zuchtriegel, Borsa, Onesti, Salvatori, Scarpati 2025, <em>E-Journal degli Scavi di Pompei</em>"
    },
    {
      "tag": "XV–XVI sec.",
      "name": "Civita",
      "caption": "La collina si chiama <em>Civita</em>. Non è deserta: ceramica invetriata campana del XV secolo nell’area a sud della Basilica. Il luogo non fu dimenticato — si perse la corrispondenza tra il luogo e il nome.",
      "src": "<em>Pompei oltre il 79 d.C.</em>, E-Journal degli Scavi di Pompei 2026.09"
    },
    {
      "tag": "1592–1600",
      "name": "Il canale di Fontana",
      "caption": "Il conte Muzio Tuttavilla incarica Domenico Fontana di costruire il canale del Conte. Il tracciato taglia la collina. Emergono monete e resti di edifici. <b>Nessuno capisce di essere dentro Pompei.</b>",
      "src": "Parco Archeologico di Pompei · <em>Manifatture in Campania</em>, Giunti 1983, pp. 126–127"
    },
    {
      "tag": "1748–1763",
      "name": "Lo scavo borbonico",
      "caption": "23 marzo 1748: primo cantiere sistematico a Civita, per estrarre pezzi destinati alla reggia di Portici. Alcubierre crede di essere a Stabiae. Il nome arriva nel <b>1763</b>, con l’iscrizione <em>rei publicae Pompeianorum</em>.",
      "src": "Parslow 1995 · Britannica, <em>History of excavations</em>"
    },
    {
      "tag": "Oggi",
      "name": "Il cantiere aperto",
      "caption": "Dei circa <b>66 ettari</b> dell’area archeologica ne sono stati scavati circa <b>45</b>. Nell’Insula Meridionalis lo scavo stratigrafico sta recuperando le fasi post-79 che le campagne precedenti avevano rimosso per arrivare al livello del 79: l’«inconscio archeologico».",
      "src": "Zuchtriegel et al. 2025 · <em>Guida agli scavi di Pompei</em>"
    }
  ],
  "luoghi": {
    "vesuvio": {
      "label": "Vesuvio",
      "sub": "a nord della città",
      "body": "<p>L’eruzione è raccontata da <b>Plinio il Giovane</b> (<em>Ep.</em> 6.16 e 6.20), che descrive la morte dello zio ma non il dopo. <b>Cassio Dione</b> nomina esplicitamente le due città distrutte: «seppellì due intere città, Ercolano e Pompei» (66.23.3).</p>\n    <p class=\"warn\">La data è controversa. Dione (66.21.1) colloca l’evento alla fine dell’estate; i manoscritti pliniani divergono; l’iscrizione a carboncino trovata nel 2018 nella Regio V ha riaperto il dibattito. Dichiarala controversa, non risolverla.</p>\n    <p class=\"warn\">Il profilo del monte è schematico e fuori scala: serve a orientarti, non a rappresentare il Somma-Vesuvio prima del 79.</p>",
      "src": "Cassio Dione 66.21–23 · Plinio il Giovane, <em>Ep.</em> 6.16; 6.20"
    },
    "soccorsi": {
      "label": "Foro — i soccorsi di Tito",
      "sub": "Regio VII/VIII",
      "body": "<p class=\"lat\">Curatores restituendae Campaniae e consularium numero sorte duxit; bona oppressorum in Vesuvio, quorum heredes non exstabant, restitutioni afflictarum civitatum attribuit.</p>\n    <p>«Estrasse a sorte, tra i consolari, dei curatori per il restauro della Campania; assegnò i beni di chi era perito sul Vesuvio senza lasciare eredi alla ricostruzione delle città colpite.» Cassio Dione conferma: due ex consoli, denaro pubblico, i beni dei morti senza eredi ai superstiti.</p>\n    <p class=\"key\">L’oggetto dell’intervento imperiale è la <b>Campania come regione</b>. Nessuna fonte antica documenta un tentativo di ricostruire Pompei. L’aiuto va ai vivi, non alle rovine.</p>",
      "src": "Svetonio, <em>Tit.</em> 8.4 · Cassio Dione 66.24"
    },
    "stratigrafia": {
      "label": "Insula dei Casti Amanti",
      "sub": "Regio IX, insula 12",
      "body": "<p>Il dato materiale che condiziona tutto il resto. Nel settore indagato il seppellimento raggiunge <b>circa 5 m</b>, di cui <b>3,1–3,3 m</b> di lapilli pomicei; il resto sono depositi da correnti piroclastiche. Lo spessore massimo del solo deposito di caduta è di 2,8–2,9 m.</p>\n    <p class=\"key\">Con cinque metri, un piano terra alto quattro sparisce e il piano superiore no. È la ragione fisica per cui la città resta raggiungibile — dai recuperanti, dai saccheggiatori e, quattro secoli dopo, da chi ci torna ad abitare.</p>\n    <p class=\"hint\">Premi <b>C</b> per tagliare il terreno e guardare la stratigrafia in sezione.</p>\n    <p class=\"warn\">Lo spessore varia da un punto all’altro della città. La misura vale per il settore pubblicato, non per tutta Pompei.</p>",
      "src": "Sparice, Amoretti, Galadini, Di Vito, Terracciano, Scarpati, Zuchtriegel 2024 · DOI 10.3389/feart.2024.1386960"
    },
    "popidius": {
      "label": "Casa di N. Popidius Priscus",
      "sub": "VII.2.20, Vico del Panettiere",
      "body": "<p>All’ingresso, sul lato sud del Vico del Panettiere, Fiorelli registrò un graffito inciso con un chiodo e lo lesse come il segnale lasciato da chi aveva già svuotato l’edificio, collocando l’operazione «probabilmente all’epoca degli Antonini».</p>\n    <p class=\"warn\"><b>Il graffito era in greco.</b> <em class=\"lat\">Domus pertusa</em> non è il testo dell’iscrizione: è l’equivalente latino che ne diede Fiorelli. Le fonti raggiungibili non riproducono il testo greco, e del numero <em>CIL</em> IV non ho trovato traccia.</p>\n    <p class=\"warn\">L’Ancient Graffiti Project non registra graffiti per questa proprietà, ma non prova nulla: di Pompei copre solo il Lupanare, il campus della palestra, la Regio I ins. 8, la Regio V ins. 1 e tutta la Regio VIII. <b>La Regio VII non è coperta.</b> Cerca sul <em>CIL</em> IV a stampa e sui supplementi De Gruyter.</p>",
      "src": "Fiorelli, <em>Guida di Pompei</em>, Roma 1877, p. 59 · Ancient Graffiti Project"
    },
    "casa-giardino": {
      "label": "Casa con Giardino",
      "sub": "Regio V, scavi 2018",
      "body": "<p>In una stanza, almeno sei individui trovati «rivoltati, contorti e trascinati» da chi cercava oggetti. Anelli e piccoli oggetti sfuggiti al saccheggio erano staccati dai corpi. I cunicoli documentano un’attività di scavo molto precedente al 1748.</p>\n    <p class=\"key\">Non è un dettaglio macabro: è la prova che qualcuno sapeva dov’era la città, sapeva che c’era roba, e sapeva come arrivarci. Sedici secoli di «oblio» non reggono davanti a questa stanza.</p>",
      "src": "Parco Archeologico di Pompei, comunicato del 24/10/2018"
    },
    "foro": {
      "label": "Foro",
      "sub": "il cuore spogliato",
      "body": "<p>Il sito diventa cava. Marmi, blocchi di pietra e piombo vengono asportati dalle terme, dal Foro, dai teatri e dall’Anfiteatro. Il Foro, che era la superficie di marmo più estesa della città, è anche la più redditizia da smontare.</p>\n    <p class=\"key\">Prima causa per cui nessuno scavò «per sapere»: quando l’archeologia diventa pensabile, il valore recuperabile è già uscito dal sito da un pezzo.</p>",
      "src": "Parco Archeologico di Pompei, <em>Pompei dopo l’eruzione</em>"
    },
    "anfiteatro": {
      "label": "Anfiteatro",
      "sub": "Regio II",
      "body": "<p>Costruito nel <b>70 a.C.</b>, poteva accogliere fino a <b>20.000 spettatori</b>: è il più antico anfiteatro in pietra conosciuto del mondo romano. Resta parzialmente emergente e viene spogliato dei suoi blocchi.</p>\n    <p>È anche uno dei primi punti individuati quando lo scavo riprende: nel <b>1748</b> il cantiere di Civita riconosce parte dell’Anfiteatro e la necropoli di Porta Ercolano.</p>",
      "src": "Parco Archeologico di Pompei, <em>Guida agli scavi</em> · Pompeii Perspectives (da Parslow 1995)"
    },
    "palestra": {
      "label": "Palestra Grande",
      "sub": "Regio II, età augustea",
      "body": "<p>Una grande piazza scoperta, con al centro una piscina di <b>23 × 35 m</b>. Costruita in età augustea, all’inizio del I secolo d.C.</p>\n    <p class=\"key\">La piscina è il primo pezzo del modello costruito in Blender, e ha la geometria vera perché la sua misura è pubblicata: il <b>contorno verde</b> vuol dire proprio questo, <b>misura pubblicata</b>. Il portico corre su <b>tre lati</b> (Maiuri); che siano nord, ovest e sud, con il quarto verso l’anfiteatro, è dedotto. L’<b>interasse di circa 3 m</b> viene dai conteggi delle colonne; <b>diametro di 0,6 m e altezza di 4,2 m</b> non hanno fonte e seguono le proporzioni dell’ordine tuscanico in Vitruvio: sono un’ipotesi, dichiarata. Maiuri contò 133 fusti, altre fonti 35 + 35 + 48: i numeri non tornano.</p>\n    <p class=\"warn\">⚠️ <b>Sulla forma della piazza le fonti divergono.</b> La guida ufficiale del Parco dice «circa 140 × 140 m», ed è ciò che il modello disegna. Altre fonti danno <b>141 × 107 m</b>, e le colonne contate — 35 su due lati, 48 sul terzo — fanno pensare a un rettangolo più che a un quadrato. Sono fonti terziarie, quindi la forma non la cambio su di loro; ma il conflitto è reale, e lo chiuderebbe la pianta in scala del Parco.</p>\n    <p class=\"warn\">Profondità della piscina: un fondo inclinato da 1 a 2,6 m secondo una guida, un massimo di circa 2 m secondo un’altra. Il modello disegna il fondo da 1 a 2 m e l’acqua quasi opaca, perché la profondità non è il dato.</p>",
      "src": "Parco Archeologico di Pompei, <em>Guida agli scavi di Pompei</em> · misure alternative: it.wikipedia, <em>Palestra Grande</em>; Planet Pompeii <b>[terziarie]</b> · portico: Maiuri via <em>Il Sussidiario</em> <b>[terziaria]</b>; Vitruvio, <em>De architectura</em> IV.7"
    },
    "panificio": {
      "label": "Il panificio di Popidio Prisco",
      "sub": "VII.2.22, Vicolo Storto",
      "body": "<p>Quattro macine di pietra lavica in fila, su un lastricato di blocchi di basalto. Il rilievo dell’École française de Rome fa pensare che siano state costruite <b>insieme, in una fase sola</b>. In fondo il forno, che si vede già dalla porta.</p>\n    <ul><li><b>L’impastatrice</b> era una vasca di pietra con una lama, che Mau vide ancora intera nel 1886.</li><li><b>La stanza accanto al forno</b>, dove probabilmente si dava forma ai pani, comunicava con il forno attraverso un’apertura nel muro.</li><li><b>Una vasca nel peristilio</b> serviva forse a inumidire il grano prima di macinarlo.</li></ul>\n    <p class=\"key\">In un altro panificio, quello di Modesto (VII.1.36), il forno era ancora chiuso: dentro c’erano 81 pani.</p>\n    <p class=\"warn\">Il volto, la veste e il gesto del fornaio sono un’ipotesi, come le misure della sala. Nel modello la porta dà su Via della Fortuna perché il Vicolo Storto non c’è, e l’impastatrice sta nella stessa sala.</p>",
      "src": "Monteix, Aho, Delvigne-Ryrko, Watel, «Pompéi, Pistrina», <em>Chronique des activités archéologiques de l’École française de Rome</em>, 2015 · Mau 1886, p. 47 · pompeiiinpictures.com, VII.2.22 e VII.1.36"
    },
    "caupona": {
      "label": "La caupona di Vetuzio Placido",
      "sub": "I.8.8, Via dell’Abbondanza",
      "body": "<p>Un’osteria sulla strada: un <b>bancone di marmo a tre bracci</b>, con i dolia murati dentro. Scavata nel 1912 e nel 1939; dietro la sala c’era la casa.</p>\n    <ul><li><b>Un gruzzolo nel bancone.</b> Nel maggio 1939, nel dolio di mezzo del braccio a levante, si trovarono 1385 monete di bronzo: valevano circa 585 sesterzi.</li><li><b>Il larario</b> sul muro di fondo: al centro il Genio della casa fra due Lari, ai lati Mercurio con la borsa e Bacco con la pantera, sotto due serpenti.</li><li><b>Un manifesto elettorale</b> accanto alla porta: <em class=\"lat\">C(aium) Iulium Polybium aed(ilem) o(ro) v(os) f(aciatis). Placidus cliens rog(at)</em>, «Vi prego di eleggere edile Gaio Giulio Polibio. Lo chiede Placido, suo cliente».</li></ul>\n    <p class=\"warn\">L’oste e il cliente sono un’ipotesi: volti, vesti e gesti non vengono da una fonte, e nemmeno le misure della sala. Le figure del larario sono sagome semplificate.</p>",
      "src": "pompeiiinpictures.com, I.8.8 · Varone, Stefani, <em>Titulorum Pictorum Pompeianorum</em>, 2009, pp. 93-94 · Fröhlich, <em>Lararien und Fassadenbilder in den Vesuvstädten</em>, 1991, L8 · <em>CIL</em> IV 7279"
    },
    "fullonica": {
      "label": "La lavanderia di Stefano",
      "sub": "I.6.7, Via dell’Abbondanza",
      "body": "<p>Una <b>fullonica</b>: qui si lavavano e si rifinivano le stoffe. Scavata fra il 1912 e il 1914, è una delle lavanderie più complete di Pompei, ricavata in una casa.</p>\n    <ul><li><b>L’atrio</b>: la vasca che raccoglieva l’acqua piovana diventò una grande vasca di lavaggio.</li><li><b>In fondo</b>, le vasche in muratura per risciacquare e le vaschette dove i panni si pestavano con i piedi, con argille particolari e urina.</li><li><b>Per finire</b>, l’asciugatura e una <b>pressa</b> per stirare e lucidare.</li><li><b>Accanto alla porta</b>, i manifesti elettorali: <em class=\"lat\">Holconium Priscum II vir(um) fullones universi rog(ant)</em>, «Tutti i fulloni chiedono Olconio Prisco duoviro»; <em class=\"lat\">Popidium Secundum aed(ilem) Stephanus rog(at)</em>, «Stefano chiede Popidio Secondo edile».</li></ul>\n    <p class=\"warn\">Il fullone è un’ipotesi: volto, veste e gesto non vengono da una fonte, e nemmeno le misure. Nel modello le vaschette sono più vicine alla porta, per vederle meglio, e il posto della pressa è supposto.</p>",
      "src": "pompeiiinpictures.com, I.6.7 · Della Corte, <em>Case ed abitanti di Pompei</em>, 1965 · Varone, Stefani, <em>Titulorum Pictorum Pompeianorum</em>, 2009, pp. 57-62 · <em>CIL</em> IV 7164, 7172"
    },
    "officina": {
      "label": "L’officina di Vero, fabbro",
      "sub": "I.6.3, Via dell’Abbondanza",
      "body": "<p>Una bottega aperta sulla strada, scavata nel 1911-1912: la conosciamo come <b>officina di Vero</b>.</p>\n    <ul><li><b>La groma.</b> Qui si trovò lo strumento con cui gli agrimensori tracciavano linee e angoli retti: un’asta con una croce e quattro fili a piombo. Oggi è all’Antiquarium di Boscoreale.</li><li><b>Fabbro o agrimensore?</b> La bottega è detta di un fabbro; la scheda del museo chiama Vero agrimensore.</li><li><b>La sala</b> aveva uno zoccolo alto a riquadri, con fasce nere e linee rosse che seguivano la scala, e un pavimento di cocciopesto con tessere di marmo colorato.</li><li><b>Una lucerna di bronzo</b> con un satiro viene da questa bottega.</li></ul>\n    <p class=\"warn\">Il fabbro è un’ipotesi: volto, veste e gesto non vengono da una fonte. Lo sono anche la fucina, l’incudine, gli attrezzi e le misure. Il suono del martello è sintetico.</p>",
      "src": "pompeiiinpictures.com, I.6.3 · <em>Notizie degli Scavi</em> 1912, p. 141, e 1914, p. 154 · Antiquarium di Boscoreale (la groma)"
    },
    "oratore": {
      "label": "Il magistrato che parla nel foro",
      "sub": "Lato ovest della piazza",
      "body": "<p>Un magistrato in toga parla da un podio, e chi passa si ferma ad ascoltare. Il foro era il centro della vita pubblica di Pompei: sul lato ovest c’era una <b>tribuna per gli oratori</b>.</p>\n    <ul><li><b>Chi governava.</b> Nelle colonie i magistrati più alti erano due, i <b>duoviri</b>, eletti in coppia perché l’uno controllasse l’altro. I manifesti dipinti sui muri di Pompei chiedono il voto per loro e per gli edili.</li><li><b>La toga</b> era un telo di lana quasi semicircolare, lungo da 3,7 a 6 metri, avvolto sopra la tunica. Ci voleva pratica per tenerne in ordine le pieghe.</li><li><b>Il bordo di porpora</b> distingueva la <em class=\"lat\">toga praetexta</em>, l’abito dei magistrati in carica.</li><li><b>I <em class=\"lat\">calcei</em></b>, scarpe chiuse di cuoio, andavano con la toga.</li></ul>\n    <p class=\"warn\">Il magistrato non è una persona nota, e che cosa stia dicendo non lo sappiamo: per questo si sente solo un brusio, sintetico. Forma, misure e punto esatto del podio sono ipotesi.</p>",
      "src": "it.wikipedia.org, «Foro di Pompei» e «Duoviri» · en.wikipedia.org, «Toga» e «Calceus»"
    },
    "gineceo": {
      "label": "L’acconciatura nel gineceo",
      "sub": "Casa dei Vettii · VI.15.1, la stanza U",
      "body": "<p>Un’ancella pettina una donna seduta, che si guarda allo specchio. Siamo nella parte più riservata della <b>Casa dei Vettii</b>, attorno a un giardinetto con cinque colonne: per tradizione è chiamata <b>gineceo</b>, il quartiere delle donne.</p>\n    <ul><li><b>La stanza.</b> È quella che gli archeologi indicano con la lettera U: zoccolo bianco e giallo, pareti bianche divise da sottili linee rosse. Al centro dei riquadri volavano amorini, che qui non sono riprodotti.</li><li><b>L’<em class=\"lat\">ornatrix</em></b> era la schiava che ogni giorno rifaceva l’acconciatura. Era un mestiere, ma non una scelta: chi lo faceva apparteneva alla padrona o al padrone di casa.</li><li><b>I ricci alti sulla fronte</b> erano la moda dell’età flavia, quella del 79. Giovenale scherzava su acconciature alte come palazzi a più piani. Le fermavano spilloni di legno, d’osso o d’avorio.</li><li><b>Lo specchio</b> era una lastra di metallo lucidato: in questa casa, al piano di sopra, ne è stato trovato uno.</li></ul>\n    <p class=\"warn\">Le due donne non sono persone note. Volti, vesti, gesti e arredi sono ipotesi, e che la scena si svolgesse proprio in questa stanza non lo sappiamo.</p>",
      "src": "it.wikipedia.org, «Casa dei Vettii» · en.wikipedia.org, «Roman hairstyles»"
    },
    "famiglia": {
      "label": "In fuga, per mano",
      "sub": "Durante la caduta delle pomici",
      "body": "<p>Un adulto e un bambino camminano svelti verso la porta della città. Sul capo hanno un <b>cuscino legato con una fascia</b>, per ripararsi dalle pietre che cadono.</p>\n    <ul><li><b>Il cuscino</b> viene da una testimonianza antica. Plinio il Giovane racconta che a Stabia, dove si trovava suo zio, si uscì di casa con cuscini legati sulla testa contro le pietre.</li><li><b>Restare o partire?</b> A Stabia se ne discusse: le case tremavano, ma fuori cadevano pomici, leggere e bruciate. Si scelse di uscire. Anche a Pompei chi era in casa dovette decidere.</li><li><b>Il tetto non bastava.</b> Le pomici si accumulavano e sfondavano i tetti: molte vittime di questa fase morirono dentro gli edifici.</li><li><b>Molti riuscirono a partire?</b> Non sappiamo quanti. Chi lasciò la città durante la caduta delle pomici ebbe più tempo di chi aspettò: le correnti ardenti arrivarono in città dopo molte ore.</li></ul>\n    <p class=\"warn\">Non sono persone note, e per Pompei nessuna fonte descrive questa scena. La strada, i volti, le vesti e il passo sono ipotesi o regia.</p>",
      "src": "Plinio il Giovane, <em>Ep.</em> 6.16.15–16 · Mastrolorenzo et al. 2010, <em>PLoS ONE</em> 5(6) e11127"
    },
    "garum": {
      "label": "La bottega del garum",
      "sub": "I.12.8, detta degli Umbricii",
      "body": "<p>Una casa trasformata in bottega. Nel giardino c’erano <b>sei dolia</b>, grandi giare di terracotta: cinque conservavano ancora i resti di una <b>salsa di pesce</b>.</p>\n    <ul><li><b>Che cos’era il garum?</b> Una salsa ottenuta da pesce e sale. Una raccolta bizantina, le <em>Geoponiche</em>, spiega come: interiora e pesci piccoli salati, lasciati al sole e rimestati spesso. Il gesto del lavorante viene da qui.</li><li><b>Anfore da riusare.</b> Nel cortile dietro il giardino ne furono trovate molte, vuote, impilate capovolte.</li><li><b>Un giardino vero e uno dipinto.</b> Le cavità delle radici mostrano che qui crescevano due grandi fichi. Sul muro di fondo erano dipinti uccelli, edera, oleandri, mirti e due pavoni.</li><li><b>Di chi era?</b> La tradizione la dice degli Umbricii, la famiglia di Aulo Umbricio Scauro, noto produttore di garum. Ma le scritte sulle anfore non dicono chi fosse il proprietario.</li></ul>\n    <p class=\"warn\">Sono ipotesi le misure, il posto esatto di dolia e colonne, le stanze chiuse, il volto e la veste del lavorante. La casa è girata: la porta vera dà su Via di Castricio, che nel modello non c’è. La pittura è rifatta a grandi linee, non è una copia.</p>",
      "src": "pompeiiinpictures.com, I.12.8 · Curtis, «The Garum Shop of Pompeii (I.12.8)», <em>Cronache Pompeiane</em> V, 1979 · Jashemski (1975) · <em>Geoponica</em>"
    },
    "feltro": {
      "label": "L’officina di Verecondo, feltraio",
      "sub": "IX.7.5-7, Via dell’Abbondanza",
      "body": "<p>Una facciata che fa pubblicità. Ai lati dell’ingresso, le pitture mostrano gli dèi che proteggono la bottega e, sotto, <b>chi ci lavorava</b>.</p>\n    <ul><li><b>A destra per chi entra</b>, Venere in piedi su un carro tirato da <b>elefanti</b>. Sotto di lei, i <em class=\"lat\">coactiliarii</em>, gli artigiani del feltro, sono al lavoro.</li><li><b>A sinistra</b>, Mercurio esce da un tempietto con una borsa piena di denaro. Sotto, una donna siede al banco della bottega, davanti a un cliente.</li><li><b>Il feltro</b> non è tessuto: si ottiene sfregando e pressando peli di lepre o lana. Qui si facevano anche vesti costose: un graffito nomina una <em class=\"lat\">tunica lintea aurata</em>, una tunica di lino con oro.</li><li><b>La firma e il voto.</b> Il nome di Verecondo è scritto in piccolo sotto la pittura. Sopra gli artigiani si legge: <em class=\"lat\">Vettium Firmum aed(ilem) quactiliari rog(ant)</em>, «i feltrai chiedono Vettio Firmo edile».</li></ul>\n    <p class=\"warn\">Nel 1912 la bottega fu scavata solo in parte: l’interno che vedi, con banchi, paiolo e scaffali, è un’ipotesi, come il volto e la veste del feltraio. Le pitture sono rifatte a grandi linee, non sono una copia.</p>",
      "src": "pompeiiinpictures.com, IX.7.5, IX.7.6, IX.7.7 · Della Corte, <em>Case ed abitanti di Pompei</em>, 1965, pp. 279-280 · Varone, Stefani, <em>Titulorum Pictorum Pompeianorum</em>, 2009, pp. 407-411 · <em>CIL</em> IV 7838, 7839, 7841-7844, 9083"
    },
    "tabernae": {
      "label": "Le botteghe lungo la strada",
      "sub": "Le <em class=\"lat\">tabernae</em>",
      "body": "<p>Nel mondo romano una <b><em class=\"lat\">taberna</em></b> era una stanza sola, aperta sulla strada con una porta larga. Spesso stava nella facciata di una casa, ai lati dell’ingresso. A Pompei ne restano molte: qui si può entrare in quelle aperte.</p>\n    <ul><li><b>Che cosa si vendeva.</b> Cibi cotti, vino, pane e molte altre merci; in alcune si lavorava anche.</li><li><b>Il mezzanino</b> di legno, con la scala interna, serviva da magazzino. A volte ci abitava il bottegaio.</li><li><b>Chi ci lavorava.</b> I <em class=\"lat\">tabernarii</em> spesso erano liberti, che gestivano la bottega per il proprietario della casa.</li></ul>\n    <p class=\"warn\">Queste botteghe sono ipotesi: posto, misure, merci e bottegai non vengono da uno scavo. Quelle con un nome, come il panificio di Popidio Prisco o la lavanderia di Stefano, sono invece botteghe vere.</p>",
      "src": "it.wikipedia.org, «Taberna» · en.wikipedia.org, «Taberna»"
    },
    "manifesti": {
      "label": "I manifesti elettorali",
      "sub": "I <em class=\"lat\">programmata</em> di Via dell’Abbondanza",
      "body": "<p>Prima delle elezioni i muri di Pompei si riempivano di scritte dipinte in rosso o in nero, che invitavano a votare per un candidato. I testi che vedi su questa via sono veri, letti sulle sue facciate:</p>\n    <ul><li><em class=\"lat\">Holconium Priscum II vir(um) fullones universi rog(ant)</em> — tutti i fulloni chiedono Olconio Prisco come duoviro (<em>CIL</em> IV 7164)</li><li><em class=\"lat\">Cn(aeum) Helvium Sabinum aed(ilem) d(ignum) r(ei) p(ublicae) o(ro) v(os) f(aciatis) Aegle rogat</em> — vi prego di eleggere edile Gneo Elvio Sabino, degno della cosa pubblica: lo chiede Egle (<em>CIL</em> IV 7862)</li><li><em class=\"lat\">Vicini rog(ant)</em> — lo chiedono i vicini (<em>CIL</em> IV 7928)</li></ul>\n    <p><b>Come si leggono.</b> Le formule erano abbreviate: <em class=\"lat\">AED</em> sta per edile, <em class=\"lat\">II VIR</em> per duoviro, <em class=\"lat\">O V F</em> per «vi prego di eleggere». Chi chiede il voto è un mestiere, un cliente, i vicini, e anche donne come Egle e Maria.</p>\n    <p class=\"warn\">I testi sono veri, ma qui il muro, l’altezza e la forma delle lettere sono ipotesi: il posto esatto di ogni scritta è nelle schede delle case.</p>",
      "src": "pompeiiinpictures.com, I.6.7, I.7.1, I.8.8, III.2.1, III.5.1, IX.7.1, IX.7.5-7, IX.11.2, IX.13.1-3 (letture della banca dati Clauss/Slaby) · <em>CIL</em> IV"
    },
    "scritte-palestra": {
      "label": "Le scritte della Palestra Grande",
      "sub": "II.7, sulle colonne del portico",
      "body": "<p>Sulle colonne del portico chi passava ha inciso nomi, saluti, conti e disegni. L’Ancient Graffiti Project ne registra decine; eccone alcuni, con la lettura e la traduzione del progetto:</p>\n    <ul><li><em class=\"lat\">Calistus hic lusit cum…</em> — «Callisto ha giocato qui con…» (<em>CIL</em> IV 8546b)</li><li><em class=\"lat\">Fel(iciter) Faustio</em> — «Buona fortuna a Faustio» (<em>CIL</em> IV 8584a)</li><li><em class=\"lat\">Sumptus VIII</em> — «Spesa: 8» (<em>CIL</em> IV 8592a)</li><li><em class=\"lat\">M(arci) Brut(t)idi Stati</em> — il nome di Marco Bruttidio Stazio (<em>CIL</em> IV 8589b)</li></ul>\n    <p>Ci sono anche disegni: un gladiatore armato, forse un trace (<em>CIL</em> IV 8712), e due uccelli affrontati, forse cicogne.</p>\n    <p class=\"warn\">Il cono segna il portico, non la colonna di ogni scritta: il punto esatto è nelle schede del progetto.</p>",
      "src": "Ancient Graffiti Project (ancientgraffiti.org), Pompei II.7, «Campus ad amphitheatrum»: AGP-EDR128762, AGP-EDR127848, AGP-EDR127977, AGP-EDR127982 · <em>CIL</em> IV"
    },
    "horrea": {
      "label": "Horrea e Tempio di Venere",
      "sub": "Insula Meridionalis, estremità ovest",
      "body": "<p>Prima fase di frequentazione documentata: <b>fine I – inizi III secolo d.C.</b> Sigillata africana nelle forme Hayes 5–23, frammenti marmorei di riuso, e una moneta di età di Marco Aurelio (<b>161 d.C.</b>).</p>\n    <p class=\"key\">Ottantadue anni dopo l’eruzione qualcuno perdeva monete qui dentro. La città non era un deserto sigillato: era un luogo frequentato.</p>",
      "src": "Zuchtriegel, Borsa, Onesti, Salvatori, Scarpati 2025"
    },
    "mosaici": {
      "label": "Casa dei Mosaici Geometrici",
      "sub": "Regio VIII, Insula Meridionalis",
      "body": "<p>Seconda fase, <b>IV–V secolo</b>: insediamento stabile. Nell’ambiente III un <b>forno da pane ricavato in una cisterna defunzionalizzata</b>, datato al V secolo; focolari e un forno secondario associati a un <em>follis</em> di Costantino II (<b>326 d.C.</b>). Ai livelli inferiori ceramica da fuoco tardoantica, sigillata africana del IV secolo, buche di palo per strutture lignee, una macina manuale in pietra lavica e un fuso in osso lavorato.</p>\n    <p class=\"key\">Da qui viene anche il catino smaltato del <b>XV secolo</b>: la stessa casa documenta millequattrocento anni di frequentazione discontinua.</p>",
      "src": "Zuchtriegel et al. 2025 · <em>Pompei oltre il 79 d.C.</em>, E-Journal 2026.09"
    },
    "lacuna": {
      "label": "La colonna che nessuno ha studiato",
      "sub": "Insula Meridionalis — una lacuna dichiarata",
      "body": "<p>Sotto i tuoi piedi, fra il piano del 79 e la superficie, ci sono circa cinque metri di deposito e milleseicento anni di frequentazione. Questo modello ti ha appena mostrato che cosa c’è dentro.</p>\n    <p class=\"warn\"><b>Non risulta però pubblicato uno studio geoarcheologico della colonna stratigrafica sopra il livello del 79 dentro le mura di Pompei.</b> È emerso cercando una fonte per un’altra affermazione, e la ricerca è finita in un vicolo cieco.</p>\n    <p class=\"key\">Perché conta. Tutto quello che questo modello dice sullo spessore viene da <em>un solo settore pubblicato</em> — l’Insula dei Casti Amanti, Sparice et al. 2024. Per il resto della città quel dato non esiste, e qui viene esteso per necessità di rappresentazione, non perché sia documentato. Le sei fasi che hai attraversato poggiano su una colonna che nessuno ha misurato.</p>\n    <p class=\"hint\">Questo cono non segna una scoperta. Segna un buco, ed è l’unico luogo del modello che lo fa.</p>",
      "src": "Registro delle verifiche del dossier · <b>nessuna fonte individuata</b>"
    },
    "quadriportico": {
      "label": "Quadriportico dei Teatri",
      "sub": "Insula Meridionalis, estremità est",
      "body": "<p>Estremità orientale dell’Insula Meridionalis, il quartiere che va da qui alla Villa Imperiale a ovest. È il settore del cantiere di consolidamento avviato nel <b>settembre 2023</b>, da cui vengono tutte le evidenze post-79 di questa ricostruzione.</p>\n    <p class=\"key\">La tesi degli autori: le tracce post-79 <b>sono state rimosse</b> dagli scavi precedenti, perché ogni campagna puntava al livello del 79 d.C. La documentazione che risponderebbe alla domanda l’ha distrutta la disciplina che doveva raccoglierla.</p>",
      "src": "Zuchtriegel et al. 2025, «inconscio archeologico»"
    },
    "basilica": {
      "label": "Area a sud della Basilica",
      "sub": "Regio VIII",
      "body": "<p>Livelli di frequentazione con strutture lignee segnalate da buche di palo, e ceramica: un <b>catino invetriato integro, smalto bianco e decoro verde, produzione campana del XV secolo</b>; frammenti di fiasca a due anse e di brocca invetriate del XV–XVI secolo.</p>\n    <p class=\"key\">È il reperto che rovescia la premessa. Mentre a Firenze si costruiva la cupola, qualcuno mangiava qui dentro.</p>",
      "src": "<em>Pompei oltre il 79 d.C.</em>, E-Journal degli Scavi di Pompei 2026.09, 21/08/2026"
    },
    "canale": {
      "label": "Canale del Conte di Sarno",
      "sub": "1592–1600",
      "body": "<p>Nel <b>1592</b> il conte Muzio Tuttavilla incarica <b>Domenico Fontana</b> di costruire un canale per portare acqua ai mulini di Torre Annunziata. Tra il <b>1594 e il 1600</b> il tracciato attraversa la collina di Civita e restituisce monete e resti di edifici. Nessuno collega quei resti alla città romana.</p>\n    <p class=\"warn\"><b>Il tracciato che vedi è inventato.</b> Cercando una fonte scientifica sul percorso esatto sotto la città non ho trovato nulla: l’unica trattazione estesa che esiste è autopubblicata e legata a una tesi di ridatazione di Pompei, quindi inutilizzabile. Anche la versione secondo cui Fontana avrebbe intercettato affreschi e iscrizioni è ripetuta ovunque senza una fonte primaria.</p>",
      "src": "Parco Archeologico di Pompei · <em>Manifatture in Campania</em>, Giunti 1983, pp. 126–127"
    },
    "porta-ercolano": {
      "label": "Porta Ercolano",
      "sub": "necropoli suburbana",
      "body": "<p><b>23 marzo 1748.</b> Il primo cantiere sistematico a Civita individua parte dell’Anfiteatro e la necropoli di Porta Ercolano. Poi viene sospeso: pochi reperti di pregio.</p>\n    <p class=\"key\">L’obiettivo dichiarato non era conoscere. Era estrarre opere d’arte e manufatti per decorare la reggia di Portici. Alcubierre credeva peraltro di essere a Stabiae.</p>",
      "src": "Pompeii Perspectives (da Parslow 1995) · Britannica"
    },
    "giulia-felice": {
      "label": "Praedia di Giulia Felice",
      "sub": "Regio II, insula 4",
      "body": "<p>Prima proprietà scavata su via dell’Abbondanza, <b>1755–1757</b>, sotto la supervisione di <b>Karl Jakob Weber</b>. Weber produce planimetrie dettagliate — tre versioni conservate negli archivi di Napoli — e inventari settimanali dei ritrovamenti.</p>\n    <p class=\"key\">È il momento in cui la caccia al tesoro comincia a diventare documentazione. Non ancora archeologia: ma la prima volta che qualcuno registra <em>dove</em> ha trovato una cosa.</p>",
      "src": "Parslow 1995, <em>Rediscovering Antiquity</em>, Cambridge University Press"
    },
    "nome": {
      "label": "L’iscrizione del 1763",
      "sub": "la città ritrova il nome",
      "body": "<p>Il ritrovamento di un’iscrizione con la formula <em class=\"lat\">rei publicae Pompeianorum</em> identifica finalmente il sito.</p>\n    <p class=\"key\">Sono passati <b>1684 anni</b> dall’eruzione e <b>15 anni</b> dall’inizio dello scavo. Per quindici anni si è scavato Pompei senza sapere che fosse Pompei.</p>",
      "src": "Britannica, <em>Pompeii — History of excavations</em>"
    },
    "sicilo": {
      "label": "L’epitaffio di Sicilo",
      "sub": "perché non senti una melodia",
      "body": "<p>Il sonoro di questo modello riproduce il <b>timbro</b> di strumenti attestati nell’area vesuviana. <b>Non esegue nessuna melodia antica</b>, e la ragione va detta.</p>\n    <p>Della musica greco-romana sopravvivono pochissimi documenti notati. Il più completo è l’<b>epitaffio di Sicilo</b>: una stele iscritta trovata verso il 1883 durante i lavori della ferrovia a <b>Tralleis</b>, presso l’odierna Aydın in Turchia, oggi al <b>Nationalmuseet di Copenaghen, inv. 14897</b>. Alta 61 cm. Dodici righe: cinque di dedica, sette con il carme e la notazione vocale alfabetica scritta sopra le parole.</p>\n    <p class=\"lat\">ὅσον ζῇς, φαίνου· μηδὲν ὅλως σὺ λυποῦ·<br>πρὸς ὀλίγον ἐστὶ τὸ ζῆν, τὸ τέλος ὁ χρόνος ἀπαιτεῖ.</p>\n    <p>«Per quanto vivi, risplendi; non affliggerti affatto; per poco è il vivere, il tempo esige il suo termine.» <span class=\"cite-in\">testo come stampato in Rohland 2022, CUP; resa italiana mia</span></p>\n    <p class=\"key\">Perché allora non la senti. La <b>sequenza dei segni e le durate non le ho verificate sull’edizione critica</b> — Pöhlmann &amp; West, <em>Documents of Ancient Greek Music</em>, Clarendon 2001, nr. 23, pp. 88–91. Suonare una melodia che non ho controllato significherebbe mettere nel progetto l’unica cosa senza fonte, dopo che tutto il resto è annotato riga per riga. Il posto per la melodia c’è, ed è vuoto finché quel volume non è stato aperto.</p>\n    <p class=\"warn\">Aperte anche: la <b>datazione</b> (I secolo secondo Mathiesen, II secondo Pöhlmann &amp; West, entrambi su base paleografica) e lo <b>scopritore</b> (Purser secondo l’edizione standard, Ramsay secondo altre fonti; Ramsay è comunque chi pubblicò, in <em>BCH</em> 7, 1883). Conflitti dichiarati, non risolti.</p>",
      "src": "Rohland 2022, <em>Carpe Diem</em>, Cambridge University Press · Nationalmuseet, inv. 14897 · Pöhlmann &amp; West 2001, nr. 23 <b>[da verificare]</b>"
    },
    "strumenti": {
      "label": "Gli strumenti che senti",
      "sub": "reperto o iconografia",
      "body": "<p>Ogni strumento del sonoro porta con sé la sua <b>categoria di prova</b>, e le due non vanno confuse.</p>\n    <p class=\"key\"><b>Reperto</b> — oggetti effettivamente scavati.<br>\n    <b>Tibiae</b>: circa settanta rinvenimenti riferibili a tibiae da Pompei, di cui <b>quindici strumenti completi</b>. Le quattro famose sono al MANN, inv. 76891–76894, scavate nel 1867: canne d’avorio rivestite di metallo, con anelli girevoli alternati d’argento e di lega di rame.<br>\n    <b>Cornua</b>: <b>cinque</b> esemplari da Pompei al MANN.<br>\n    <b>Cymbala</b>: <b>sei coppie e tre esemplari sciolti</b> dai siti pompeiani, dischi concavi in bronzo, la maggior parte delle coppie ancora unite dalla catenella.</p>\n    <p class=\"warn\"><b>Iconografia soltanto</b> — la <b>cetra</b>. A Pompei e a Ercolano <b>non sopravvive nessuno strumento a corda</b>: legno e budello non ce la fanno. La cetra c’è dappertutto sulle pareti e nella statuaria, non c’è in nessuna vetrina. La <b>Casa del Citarista</b> (I.4.5) prende il nome da una statua bronzea di Apollo che suona la cetra, non da uno strumento trovato lì: è il caso che tiene insieme le due categorie in una riga sola.</p>\n    <p class=\"warn\"><b>Fuori</b>: arpa e liuto. Non risultano né come reperto né nell’iconografia pompeiana. È assenza di prova, non prova d’assenza — ma finché non c’è la prova, restano fuori. Fuori anche il <b>tympanum</b>: compare negli affreschi, non fra i rinvenimenti.</p>\n    <p class=\"warn\">Le <b>altezze</b> usate dalla cetra sono una convenzione moderna, non una ricostruzione. L’<b>ambiente sonoro</b> — folla, lapilli, vento, picconi — è un’evocazione dichiarata: nessuna fonte descrive il paesaggio sonoro di Pompei.</p>",
      "src": "Mungari &amp; Wysłucha 2021, <em>Open Arts Journal</em> 10 · Hagel 2008, <em>JHS</em> 128 · Pelosi et al. 2016, <em>IJCS</em> 7(SI2) · Schiattone et al. 2024, <em>Heritage</em> 7(5) · Soprintendenza Pompei, <em>Guida agli scavi</em> 2015"
    },
    "materiali": {
      "label": "Di che cosa è fatta la strada",
      "sub": "basoli, marciapiedi, muri",
      "body": "<p>«Strade larghe e strette sono lastricate di <b>blocchi poligonali</b> di basalto», cioè di lava, scrive Mau, «accostati con grande cura»: sono i <em>basoli</em>. Ai lati corrono i marciapiedi rialzati, con cordoli di lava o di tufo; il fondo del marciapiede lo sceglieva il proprietario della casa che vi si affacciava.</p>\n      <p>I muri sono quasi sempre in <b>pietrame</b> (<em>opus incertum</em>): la muratura più diffusa a Pompei, di lava nei tempi più antichi e poi di calcare del Sarno. Nel 79 era coperta d'intonaco; dove l'intonaco è caduto, oggi si vede la pietra, ed è così che la vedi nelle fasi delle rovine.</p>\n      <p class=\"warn\">⚠️ Le superfici sono <b>disegnate dal codice</b>, non fotografate né rilevate. Seguono le descrizioni (lastre poligonali di lava, pietrame di lava e calcare), ma la misura delle lastre (circa mezzo metro), i colori e le proporzioni sono scelte di disegno, e ogni lastra è inventata. Anche la luce è in parte di disegno: la posizione del sole è calcolata, il suo colore e la luce del cielo no.</p>",
      "src": "Mau 1899, <em>Pompeii, its Life and Art</em>, trad. Kelsey, capp. VI e XXXI (Project Gutenberg 42715)"
    },
    "persone": {
      "label": "Chi cammina in queste strade",
      "sub": "le persone, fase per fase",
      "body": "<p>Le persone che incontri sono vestite secondo un'immagine dell'epoca, una per fase. Il 79 segue la scultura e la pittura romana; la rioccupazione del IV–V secolo il mosaico della Villa del Casale (tuniche al ginocchio a maniche lunghe, calzari scuri) e l'affresco di Teotecno nelle catacombe di Napoli (il manto scuro delle donne); la Civita del XV–XVI secolo i facchini della Tavola Strozzi; il canale di Fontana gli operai della sua opera del 1590; lo scavo borbonico la stampa di Fabris; a Ercolano gli operai di Maiuri le foto della Soprintendenza del 1931.</p>\n      <p class=\"warn\">⚠️ Dove la fonte non basta, lo dico: il mosaico è siciliano e l'affresco ritrae una famiglia agiata, mentre chi rioccupò Pompei era povero; nella Tavola Strozzi non si distinguono donne, e alla Civita ci sono solo uomini; l'incisione di Fontana e le foto di Ercolano sono in bianco e nero, quindi i colori sono di disegno; le foto sono del 1931, la scena del 1958. Quante persone ci fossero non lo dice nessuna fonte: il numero è una scelta di regia.</p>",
      "src": "Brown, <em>Clothing in Roman Art</em> (79) · Villa del Casale, Piazza Armerina, mosaico, Commons PD · Catacombe di San Gennaro, arcosolio di Teotecno, foto Commons di AlMare, CC BY-SA 2.5 · Tavola Strozzi, Napoli c. 1472, Commons PD · D. Fontana, <em>Della trasportatione dell’obelisco vaticano</em>, 1590, Commons PD · Fabris 1776, Wellcome 43680i, PD · Parco Archeologico di Ercolano, foto storiche C2510 e C2537 (1931), open data"
    },
    "fauno": {
      "label": "Casa del Fauno",
      "sub": "VI.12.2 · le stanze dalla pianta di Mau",
      "body": "<p>Una delle case più grandi di Pompei: occupa un isolato intero, da Via della Fortuna al Vicolo di Mercurio, con due atri e due peristili. Il nome viene dalla statuetta bronzea di un fauno danzante trovata nell'impluvio.</p>\n    <p class=\"key\">Le stanze che percorri vengono dalla pianta di <b>August Mau</b> (1899), con la sua scala grafica: la casa misura <b>35 × 91 m</b>. Il contorno di OpenStreetMap dà <b>2.932 m²</b>, il disegno 3.146: il 7% in più, da due fonti indipendenti.</p>\n    <p class=\"warn\">⚠️ Il posto nella scena è approssimato: la città è disegnata su una griglia raddrizzata, e il Vicolo di Mercurio è stato spostato di una decina di metri perché l'isolato avesse la profondità vera. I muri sono alti 4 m per ipotesi: la pianta dà il piano terra, non le altezze né il piano superiore. Il tetto non c'è, per far vedere le stanze.</p>",
      "src": "A. Mau, <em>Pompeii, its Life and Art</em>, fig. 137 (1899/1907), pubblico dominio, via Wikimedia Commons · OpenStreetMap, © contributors, ODbL · nome: it.wikipedia <b>[terziaria]</b>"
    },
    "vettii": {
      "label": "Casa dei Vettii",
      "sub": "VI.15.1 · le stanze dalla pianta di Mau",
      "body": "<p>La casa di Aulo Vettio Restituto e Aulo Vettio Conviva, almeno uno dei quali era un liberto, raccolta attorno a un grande peristilio con un giardino di fontane.</p>\n    <p class=\"key\">Le stanze vengono dalla pianta di <b>August Mau</b> (1907), con la scala grafica: <b>33 × 39 m</b>, 1.211 m². OpenStreetMap dà <b>1.216 m²</b>: le due fonti concordano entro lo 0,4%. L'ingresso è a est, come nella pianta, la cui freccia indica il nord in alto.</p>\n    <p class=\"warn\">⚠️ Posizione nella scena approssimata, ma con il rapporto vero: a nord-est del Fauno, di là dall'incrocio. Muri alti 4 m per ipotesi, senza piano superiore e senza tetto.</p>",
      "src": "A. Mau, pianta della Casa dei Vettii (1907), pubblico dominio, via Wikimedia Commons · OpenStreetMap, © contributors, ODbL · proprietari: it.wikipedia <b>[terziaria]</b>"
    },
    "menandro": {
      "label": "Casa del Menandro",
      "sub": "I.10.4 · le stanze da una pianta su Commons",
      "body": "<p>Prende il nome dal ritratto del poeta Menandro dipinto in un'esedra del peristilio. Nella casa fu trovato un tesoro di argenteria.</p>\n    <p class=\"key\">Le stanze vengono da una pianta disegnata da Udimu su Wikimedia Commons, con la scala grafica: <b>56 × 71 m</b> di ingombro, circa 1.930 m².</p>\n    <p class=\"warn\">⚠️ Qui le fonti <b>non concordano</b>: il contorno di OpenStreetMap dà 1.586 m² e una forma diversa, e nessuna rotazione del disegno, nemmeno a specchio, ci si sovrappone bene. L'orientamento segue l'ingresso: I.10.4 dà sul Vicolo del Menandro, a nord, e l'atrio è l'ala del disegno che vi si affaccia. Posizione approssimata, muri alti 4 m per ipotesi, senza tetto.</p>",
      "src": "Udimu, <em>Casa menandro plan</em>, Wikimedia Commons, CC BY-SA 4.0 · OpenStreetMap, © contributors, ODbL · nome e tesoro: it.wikipedia <b>[terziaria]</b>"
    }
  },
  "ercolano": {
    "fronte": {
      "label": "Il fronte di scavo",
      "sub": "sopra: corso Resina",
      "body": "<p>Questo muro di deposito è il limite dello scavo. Il <b>Decumano Massimo</b>, la strada che hai davanti, «funge oggi da demarcazione tra la zona scavata e quella ancora sepolta <b>sotto corso Resina</b>».</p>\n      <p>Corso Resina è l'antica <em>Strada Regia delle Calabrie</em>, la via per Napoli, parte del Miglio d'Oro. Sotto ci sono il resto della città, il teatro e la Villa dei Papiri.</p>\n      <p class=\"key\">L'UNESCO lo dice senza giri di parole: l'integrità del sito «sarebbe migliorata dall'inclusione nella proprietà del teatro e della maggior parte della città antica con i suoi monumenti pubblici più significativi, ancora sepolti sotto la moderna Ercolano».</p>\n      <p class=\"warn\">L'altezza del fronte qui è disegnata a <b>20 m</b>, il valore modale per lo spessore del deposito. ⚠️ Non ho trovato una misura pubblicata dell'altezza della scarpata in quanto tale, distinta dallo spessore del deposito: le cifre di spessore vanno da «16 e più metri» (Maiuri 1960) a «circa 20 m» (Parco) a «fino a 30 m sotto la città moderna» (D'Andrea et al. 2019). <b>Da verificare</b> su una sezione dell'Herculaneum Conservation Project.</p>\n      <p class=\"warn\">⚠️ Il Parco stesso dà due cifre: «circa 20 m» sul sito, «un'altezza media di circa 16 metri» nella guida del 2024, la stessa di Maiuri.</p>",
      "src": "Parco Archeologico di Ercolano, <em>Area archeologica</em> · UNESCO WHC, lista 829 · D’Andrea et al. 2019, <em>ISPRS Archives</em> XLII-2/W15, 359–364 · Parco Archeologico di Ercolano, <em>Guida</em> (PDF, 2024)"
    },
    "fornici": {
      "label": "I dodici fornici",
      "sub": "la spiaggia antica",
      "body": "<p><b>Dodici</b> ambienti voltati sulla spiaggia antica, sei a ovest e sei a est della scalinata, probabilmente depositi per attrezzi da pesca e ricovero per piccole imbarcazioni.</p>\n      <p>Dal <b>1980</b> vi si trovano resti umani, in <b>nove dei dodici</b> vani: chi non riuscì a imbarcarsi. Con loro gioielli, ceste, borse con monete, chiavi di casa, amuleti, attrezzi da lavoro e un set chirurgico. Sulla spiaggia, una barca in legno e il pronao crollato del tempio di Venere.</p>\n      <p class=\"warn\">⚠️ <b>Il numero dei morti non è un dato stabile.</b> Il Parco dice circa <b>300</b>; Pappalardo nel 1994 scriveva <b>230</b> in tutto, di cui una sessantina sulla spiaggia; en.wikipedia riporta una progressione 55 → 296 → 340. Parte della differenza è probabilmente la data di pubblicazione, non un disaccordo di merito — ma nessuna fonte lo dice, quindi non lo do per risolto.</p>\n      <p class=\"key\">Qui sta la differenza con Pompei, in una riga: a Pompei si muore soprattutto sotto i crolli e nelle correnti, dopo ore di caduta di pomici che dà il tempo di scappare. A Ercolano le correnti piroclastiche arrivano <b>per prime</b>, e chi era sceso alla spiaggia ad aspettare le barche non ha avuto quel tempo.</p>\n      <p>Dalla guida del Parco: la scoperta è di <b>G. Maggi</b>, nella primavera del 1980; nell'estate del 1982 qui si trovò una <b>barca lunga 9 m</b>. Con l'eruzione la costa sprofondò di circa 4 m, e il materiale del Vesuvio guadagnò al mare una striscia di terra larga circa <b>400 m</b>: per questo oggi il mare non si vede.</p>",
      "src": "Parco Archeologico di Ercolano, <em>I fuggiaschi</em> · Pappalardo 1994, <em>Enciclopedia dell’Arte Antica</em> · Guidobaldi &amp; Esposito 2013, pp. 21–26 · Martyn et al. 2020, <em>Antiquity</em> 94(373), 76–91 · Parco Archeologico di Ercolano, <em>Guida</em> (PDF, 2024)"
    },
    "cervi": {
      "label": "Casa dei Cervi",
      "sub": "IV.21",
      "body": "<p>All'estremità sud dell'<b>Insula IV</b>, con l'ingresso sul Cardo V e una terrazza affacciata sul golfo: una delle case più grandi dello scavo, orientata non sulla strada ma sul panorama. Un pane con il bollo di Celer, schiavo di Q. Granius Verus liberato poco prima dell'eruzione, ha permesso di identificare il proprietario.</p>\n      <p>L'atrio è piccolo e senza compluvio. Il criptoportico finestrato chiude il giardino, dove furono trovati i due gruppi di <b>cervi assaliti dai cani</b> che danno il nome alla casa; in asse col giardino un grande salone, poi la terrazza sul mare.</p>\n      <p class=\"key\">La superficie: circa <b>1.190 m²</b> secondo De Vos, <b>1.161 m²</b> il contorno di OpenStreetMap. Due fonti indipendenti, il 2,4% di differenza.</p>\n      <p class=\"warn\">Le stanze non sono disegnate: non ho trovato una pianta libera di questa casa. Il contorno è quello di OSM; le altezze sono di disegno.</p>",
      "src": "Parco Archeologico di Ercolano, <em>Guida</em> (PDF, 2024), n. 8 · De Vos &amp; De Vos 1982, via it.wikipedia <b>[fonte terziaria]</b> · OpenStreetMap, © contributors, ODbL"
    },
    "terme": {
      "label": "Terme Suburbane",
      "sub": "fra le mura e il mare",
      "body": "<p>Costruite agli inizi del I secolo d.C. fra le mura e il mare, sono per il Parco uno dei complessi termali <b>meglio conservati dell'antichità</b>. Un portale a semicolonne con timpano porta al vestibolo con impluvio fra quattro colonne e una fontana alimentata dall'erma di Apollo; poi frigidarium, tepidarium, caldarium, una sala absidata con piscina riscaldata «a samovar» e il laconicum.</p>\n      <p class=\"key\">Nel caldarium resta l'impronta del <em>labrum</em>: il materiale vulcanico entrato dalla finestra strappò la vasca dal sostegno e ne conservò la forma in negativo.</p>\n      <p class=\"warn\">⚠️ Qui c'è soltanto il contorno di OSM, circa 660 m². Le fonti libere che ho trovato non danno le misure delle sale, e le sale non sono disegnate.</p>",
      "src": "Parco Archeologico di Ercolano, <em>Guida</em> (PDF, 2024), n. 3 · OpenStreetMap, © contributors, ODbL"
    },
    "basilica": {
      "label": "Basilica Noniana",
      "sub": "insula VII, sepolta",
      "body": "<p>Costruita in età augustea dal senatore <b>Marco Nonio Balbo</b>, all'angolo del Decumano Massimo col Cardo III, dall'altra parte del cardo rispetto al Collegio degli Augustali. Una tavoletta cerata del 61 d.C. la chiama <em>Basilica Noniana</em>. Non va confusa con la cosiddetta «Basilica» che è l'Augusteum.</p>\n      <p>I Borbone la esplorarono per cunicoli e ne tolsero molte statue di Nonio Balbo e della sua famiglia; Bardet e Bellicard la disegnarono come una grande aula rettangolare, con le pareti scandite da un doppio ordine di semicolonne. È ancora sepolta e non è visitabile: nel <b>1960–62</b> Maiuri ne portò alla luce soltanto il <b>muro est</b>, con l'ingresso laterale sul Cardo III. È il muro che hai davanti.</p>\n      <p class=\"key\">Con «Guarda sotto la città» la vedi nel deposito, nello stesso verde del teatro. Un rilievo geofisico del 2009 ha ritrovato il percorso dei cunicoli settecenteschi e una serie di muri ancora in piedi; nessuna anomalia a nord, debole indizio che lì fosse il foro.</p>\n      <p class=\"warn\">⚠️ Le misure, <b>29 × 16 m</b>, vengono da una sola fonte terziaria. L'orientamento è dedotto: la coordinata di Commons cade dentro un rettangolo di 16 m sul Decumano e 29 sul Cardo, appoggiato all'angolo, a meno di 4 m dal suo centro. L'altezza (8 m) è di disegno; le porte del muro est e le semicolonne non sono disegnate.</p>",
      "src": "Guidobaldi 2009, <em>Ercolano, guida agli scavi</em>, p. 116, via pompeiiinpictures, Ins. VII.16 · Wikimedia Commons, «Basilica Noniana (Herculaneum)» · Tucker 2009, FastiOnline, rilievo 46080, CC BY-SA 4.0 · misure: <b>[fonte terziaria]</b>"
    },
    "palestra": {
      "label": "La Palestra",
      "sub": "Insula Orientalis II",
      "body": "<p>Il campo misura <b>77 × 47 m</b>: per Maiuri è «l'area rettangolare della palestra», dentro i portici. I <b>105 × 70 m</b> che danno altre fonti sono l'intero complesso: misurano un'altra cosa, non lo contraddicono. Ingresso dal Cardo V (Ins. Or. II.4), uscita verso il Decumano Inferiore.</p>\n      <p class=\"key\">È il posto dove si vede meglio cosa vuol dire scavare a Ercolano: all'aperto c'è solo il lato su Cardo V. Il campo è <b>ancora sepolto</b>, e la vasca cruciforme al centro fu raggiunta scavando <b>come in una caverna</b> sotto il deposito, non dall'alto. Nel modello il campo è deposito, e la vasca si vede con <b>«Guarda sotto la città»</b>.</p>\n      <p>La vasca è costruita in Blender sulla sola misura che due fonti indipendenti danno uguale: <b>bracci di 50 e 30 m</b> (160 e 100 piedi in Deiss). Compare nello stesso verde chiaro del teatro, perché è sepolta come lui. Che il braccio lungo corra sul lato lungo è dedotto: 50 m non entrano nei 47 del lato corto.</p>\n      <p class=\"warn\">⚠️ Non misurati: il punto in cui i bracci si incrociano (qui al centro), la larghezza di 5,5 m e la profondità di 1–1,1 m (una sola fonte terziaria per ciascuna), il portico ovest, che è schematico. Al centro stava una fontana di bronzo, l'Idra di Lerna, ritrovata nel 1952: non è disegnata.</p>\n      <p class=\"key\">Sui muri della palestra, due volte, una a carboncino e una incisa: <em class=\"lat\">Ursi me comedant</em>, «che mi mangino gli orsi» (<em>CIL</em> IV 10656 e 10660). Un’imprecazione.</p>",
      "src": "Maiuri 1960, <em>Enciclopedia dell’Arte Antica</em>, voce «Ercolano» · Deiss 1968, <em>Herculaneum: a city returns to the sun</em>, p. 128 · De Vos &amp; De Vos 1982, via it.wikipedia <b>[fonte terziaria]</b> · Madain Project <b>[fonte terziaria]</b> · Parco Archeologico di Ercolano · Ancient Graffiti Project, AGP-EDR153849, AGP-EDR153853"
    },
    "graticcio": {
      "label": "Casa a Graticcio",
      "sub": "III.14 — il legno che resiste",
      "body": "<p>Insula III, sul Cardo IV Inferiore. Costruita in <b>opus craticium</b>: telaio di legno riempito di canne e malta, l'edilizia economica romana.</p>\n      <p class=\"key\">A Pompei un edificio così non ci sarebbe: il legno non sopravvive. A Ercolano le correnti piroclastiche hanno <b>carbonizzato</b> invece di bruciare, e travi, tramezzi, porte, letti e perfino una culla sono arrivati fino a noi. È l'altra faccia dei venti metri di deposito: seppelliscono peggio, conservano meglio.</p>\n      <p class=\"warn\">⚠️ L'indirizzo è in conflitto fra le fonti: <b>III.14</b> secondo herculaneum.uk, <b>III.15</b> secondo il Madain Project. Non l'ho risolto.</p>\n      <p class=\"key\">Sui muri, a carboncino: <em class=\"lat\">Mansi solus ex s(enatus) c(onsulto)</em>, «sono rimasto solo, per decreto del senato» (<em>CIL</em> IV 10501; di nuovo, inciso, in 10503). E incisa: <em class=\"lat\">Vasileus habitat Puteolis in castris Augusti…</em>, «Vasileo abita a Pozzuoli, negli accampamenti dell’imperatore, sotto Valerio» (<em>CIL</em> IV 10502).</p>",
      "src": "herculaneum.uk, Insula III <b>[fonte documentaria, non peer-reviewed]</b> · Madain Project <b>[terziaria]</b> · Ancient Graffiti Project, AGP-EDR151818, AGP-EDR140036, AGP-EDR151822"
    },
    "teatro": {
      "label": "Il teatro",
      "sub": "non è qui: è sotto la città",
      "body": "<p>Non lo vedi perché non è nello scavo all'aperto: sta <b>sotto il centro storico moderno</b>, con l'ingresso su corso Resina, a circa <b>25 m dalla quota stradale</b>. Ci si arriva solo per i pozzi e le gallerie scavati dagli ingegneri borbonici.</p>\n      <p class=\"key\">Fu il <b>primo monumento trovato</b>, nel 1738, quando cominciò l'esplorazione sistematica: la storia dello scavo di Ercolano comincia da un edificio che ancora oggi non si può vedere dall'alto.</p>\n      <p class=\"warn\">⚠️ Sulla profondità le fonti divergono: <b>25 m</b> sulla pagina del Parco, <b>20 m</b> in una presentazione video del direttore Sirano rilanciata nel 2020. Ho usato la cifra del Parco.</p>",
      "src": "Parco Archeologico di Ercolano, <em>Il Teatro di Ercolano</em> e <em>La scoperta e gli scavi</em>"
    },
    "papiri": {
      "label": "Villa dei Papiri",
      "sub": "anch’essa ancora sepolta",
      "body": "<p>Da questa parte, oltre il fronte di scavo. Si sviluppa su un fronte di <b>oltre 250 m</b>, parallela alla linea di costa, su almeno <b>tre livelli di terrazzamento</b>.</p>\n      <p>Fu esplorata nel Settecento per cunicoli — la pianta di <b>Karl Weber è del 1754</b> — e da lì vennero i bronzi e i <b>rotoli di papiro carbonizzati</b> che le danno il nome. All'aperto è stata scavata pochissimo: l'atrio in parte fra il <b>1996 e il 1998</b>, il padiglione sul mare nel <b>2007</b>.</p>\n      <p class=\"key\">La sua posizione ora è un dato: lo scavo a cielo aperto della Villa è nella pianta di OpenStreetMap, a <b>232 m</b> dal centro della città scavata, in direzione <b>ovest-nord-ovest</b> (301°). È la lettura «nord-ovest» che rendeva compatibili il Ministero («settentrionale») e Maiuri («a ovest»). Nel modello si vede la sua fossa; la villa no, perché la sua pianta all'aperto è quasi tutta ancora sotto il deposito.</p>",
      "src": "Ministero della cultura, <em>Villa dei Papiri</em> · Parco Archeologico di Ercolano · Maiuri 1960 · Pappalardo 1994 · OpenStreetMap, © contributors, ODbL"
    },
    "quanto": {
      "label": "Quanto è scavato",
      "sub": "e perché il resto no",
      "body": "<p>Sei sul <b>Decumano Inferiore</b>, al centro dell'area archeologica. Ciò che puoi percorrere è quasi tutto quello che c'è: <b>quattro insulae intere</b> (III, IV, V, VI) più le due Insulae Orientalis, e in parte la II e la VII.</p>\n      <p>Della città antica sono visibili <b>poco più di 4 ettari</b> secondo il Parco. Sull'estensione totale le fonti non concordano: il Parco dice «circa venti ettari», dichiarandolo ipotetico; <b>Maiuri</b> nel 1960 dava un rettangolo di <b>370 × 320 m</b>, cioè 11–12 ettari compresi gli edifici extramurali. Non li riconcilio: sono l'unico dato metrico pubblicato e una stima dichiarata tale.</p>\n      <p class=\"key\">Perché il resto non si scava è la domanda vera, e la risposta non è archeologica: sopra c'è una città viva. Scavare Ercolano significa espropriare e demolire Ercolano.</p>\n      <p class=\"warn\">⚠️ Anche sul quanto è scavato c'è una discrepanza: «oltre quattro ettari» per il Parco, «circa 60.000 m²» (6 ha) nel lavoro GIS dell'Herculaneum Conservation Project. Nessuna fonte spiega la differenza.</p>",
      "src": "Parco Archeologico di Ercolano, <em>Area archeologica</em> · Maiuri 1960, <em>Enc. dell’Arte Antica</em> · D’Andrea et al. 2019, <em>ISPRS Archives</em> XLII-2/W15"
    },
    "griglia": {
      "label": "Cardini e decumani",
      "sub": "come leggere la pianta",
      "body": "<p>La città ha <b>tre decumani</b>, di cui <b>due scavati</b>, e <b>cinque cardini</b>, di cui sono visibili il <b>terzo, il quarto e il quinto</b>. Cardo I e II si conoscono solo dalle piante borboniche.</p>\n      <p>I decumani corrono paralleli alla costa, i cardini perpendicolari. Il Decumano Massimo, a monte, era chiuso ai carri: aperto ai soli pedoni, con marciapiedi bassi e larghi e un portico ombroso.</p>\n      <p class=\"key\">Dal 13 ottobre 2026 la scena è costruita sulla <b>pianta di OpenStreetMap</b>: case, vie e perimetro nelle posizioni vere. Lì i cardini corrono a <b>58°</b> e i decumani a <b>147°</b> dal nord: i decumani vanno da nord-ovest a sud-est, come dicono il Parco e Maiuri. La fonte britannica che dava NE-SO non regge.</p>\n      <p>Sei case hanno anche le <b>stanze</b>: Bicentenario, Atrio a Mosaico, Sannitica, Atrio Corinzio, Due Atri, Erma di Bronzo. Vengono dagli schemi liberi disegnati da «V. D.» su Wikimedia Commons, riscalati sul contorno di OSM: la <b>disposizione</b> (atrio, impluvio, tablino, giardino) è quella dei disegni, le <b>misure</b> sono approssimate. Le altre case restano un perimetro. Il disegno dell'Erma di Bronzo chiama «Cardo III» la via dell'ingresso; nella pianta OSM la casa si affaccia sul Cardo IV, e la scena segue OSM.</p>\n      <p class=\"warn\">⚠️ Le piante di OSM sono tracciate dai contributori, di solito su ortofoto: geometria vera e verificabile, ma non un rilievo archeologico. La scena resta nella convenzione di sito — Decumano Massimo a monte, mare a valle — e la bussola dice «lato mare».</p>",
      "src": "Parco Archeologico di Ercolano · Maiuri, citato in herculaneum.uk, <em>Decumanus Maximus</em> · it.wikipedia <b>[terziaria]</b> · OpenStreetMap, © contributors, ODbL · «V. D.», piante su Wikimedia Commons (Ursus, 2009): pubblico dominio, Casa Sannitica CC BY-SA 4.0"
    }
  },
  "scena": {
    "vesuvio": "Vesuvio",
    "corpo": {
      "occhi": "i tuoi occhi · {m} m",
      "sopra": "sopra la testa · {m} m"
    },
    "strati": {
      "correnti": "correnti piroclastiche",
      "grigi": "lapilli grigi",
      "bianchi": "lapilli bianchi",
      "piano": "piano del 79 d.C.",
      "suolo": "suolo dopo il 79 · spessore ?"
    }
  },
  "eruzione": {
    "nube": {
      "titolo": "Una nube a forma di pino",
      "testo": "Verso l'ora settima, poco dopo mezzogiorno, a Miseno la madre di Plinio il Giovane indica allo zio una nube <b>insolita per grandezza e aspetto</b>. Somiglia a un pino: un tronco altissimo che in cima si allarga in rami, ora bianca, ora sporca e macchiata, secondo la terra e la cenere che trascina. Il mese resta controverso: i manoscritti dicono agosto, altri indizi l'autunno.",
      "fonte": "Plinio il Giovane, <em>Ep.</em> 6.16.4–6 · «Nonum Kal. Septembres hora fere septima»"
    },
    "bianca": {
      "titolo": "Cade la pomice bianca",
      "testo": "Su Pompei piovono lapilli di pomice chiara, spinti dal vento verso sud-est. I tetti cominciano a caricarsi. Le sintesi danno una colonna fra 15 e 30 km e una caduta di 18–20 ore; insieme, pomice bianca e grigia fanno <b>3,1–3,3 m</b>.",
      "fonte": "Sigurdsson, Cashdollar &amp; Sparks 1982, via en.wikipedia <b>[terziaria]</b> · spessore: Sparice et al. 2024, <em>Frontiers in Earth Science</em> 12"
    },
    "ercolano0": {
      "titolo": "Ercolano, sopravvento",
      "testo": "Le pomici cadono a sud-est: su Ercolano, che sta sopravvento, quasi niente. La città resta in piedi e ci si può muovere: le circa <b>300 vittime</b> dei fornici dicono che molti scesero alla spiaggia.",
      "fonte": "Sigurðsson &amp; Casey 2002, via en.wikipedia <b>[terziaria]</b> · Parco Archeologico di Ercolano, <em>Guida</em> 2024"
    },
    "navi": {
      "titolo": "Cenere sulle navi",
      "testo": "Plinio il Vecchio salpa da Miseno con le quadriremi. Più si avvicina, più la cenere che cade sulle navi è fitta e calda; poi pomici e <b>pietre nere, bruciate e spezzate dal fuoco</b>. La riva è ostruita: piega su Stabia. L'ora della partenza non è nel testo: è il pomeriggio.",
      "fonte": "Plinio il Giovane, <em>Ep.</em> 6.16.8–12"
    },
    "crolli": {
      "titolo": "I tetti crollano",
      "testo": "Il peso delle pomici sfonda tetti e solai. Nello strato di lapilli di Pompei sono stati trovati <b>394 scheletri</b> di vittime di questa fase: il 90% morì dentro gli edifici, probabilmente per il crollo di tetti e pavimenti. La fascia di tempo è di disegno.",
      "fonte": "Mastrolorenzo et al. 2010, <em>PLoS ONE</em> 5(6) e11127, CC BY"
    },
    "grigia": {
      "titolo": "La pomice diventa grigia",
      "testo": "La colonna cambia e cadono lapilli grigi, più grossi. Le sintesi parlano di «alcune ore» di pomice bianca prima di quella grigia. <b>L'ora del passaggio non l'ho trovata</b>: qui è a metà della caduta, in proporzione agli spessori.",
      "fonte": "Zanella et al. 2006, via en.wikipedia <b>[terziaria]</b> · ora del passaggio: disegno"
    },
    "stabia": {
      "titolo": "Stabia: il cortile si riempie",
      "testo": "Plinio il Vecchio dorme nella villa di Pomponiano. Il cortile davanti alla stanza si riempie di cenere e pomici: se fosse rimasto ancora, non sarebbe più potuto uscire. Le case tremano; si esce con <b>cuscini legati sulla testa</b> contro le pietre.",
      "fonte": "Plinio il Giovane, <em>Ep.</em> 6.16.13–16"
    },
    "ercolano1": {
      "titolo": "Ercolano: le correnti",
      "testo": "Le correnti piroclastiche investono Ercolano, a <b>circa 500 °C</b> secondo gli effetti del calore sulle ossa. Nei fornici sulla spiaggia restano circa 300 persone. Le fonti che ho letto dicono «nella notte o all'alba»: la fascia copre quelle ore, senza un orario preciso.",
      "fonte": "en.wikipedia <b>[terziaria]</b> · temperatura: Mastrolorenzo et al. 2010, CC BY · Parco Archeologico di Ercolano, <em>Guida</em> 2024"
    },
    "mura": {
      "titolo": "Le prime correnti si fermano alle mura",
      "testo": "Le correnti S1, S2 e S3 si arrestano <b>davanti alle mura nord-occidentali</b> di Pompei. In città, chi è riparato sotto un tetto che ha retto è ancora vivo.",
      "fonte": "Mastrolorenzo et al. 2010, <em>PLoS ONE</em> 5(6) e11127, CC BY"
    },
    "s4": {
      "titolo": "La corrente S4 entra in città",
      "testo": "La quarta corrente supera le mura e attraversa Pompei. Lascia appena <b>3 cm</b> di deposito, ma è fra <b>250 e 600 °C</b> e passa in 30–150 secondi: bastano. Nel suo deposito stanno <b>650 vittime</b>, a lungo credute soffocate dalla cenere. L'ora: «nelle prime ore del secondo giorno», non più precisa.",
      "fonte": "Mastrolorenzo et al. 2010, <em>PLoS ONE</em> 5(6) e11127, CC BY · ora: en.wikipedia <b>[terziaria]</b>"
    },
    "miseno": {
      "titolo": "Miseno: notte di giorno",
      "testo": "È già l'ora prima, ma la luce è incerta e debole. Plinio il Giovane fugge con la madre; la nube scende sulla terra e copre il mare. Poi il buio: «non come una notte senza luna o nuvolosa, ma come in una stanza chiusa, <b>a lume spento</b>».",
      "fonte": "Plinio il Giovane, <em>Ep.</em> 6.20.6–14"
    },
    "plinio": {
      "titolo": "Plinio il Vecchio muore sulla spiaggia",
      "testo": "Altrove è già giorno, a Stabia una notte più nera di ogni notte. Plinio scende alla riva per vedere se si può partire, ma il mare è ancora avverso. Si sdraia su un telo; si rialza sorretto da due servi e <b>cade subito</b>. Il nipote pensa che lo abbia soffocato il fumo denso.",
      "fonte": "Plinio il Giovane, <em>Ep.</em> 6.16.17–19"
    },
    "ultime": {
      "titolo": "S5 e S6",
      "testo": "Altre due correnti, più potenti, scavalcano la città e arrivano <b>oltre 15 km</b> dal vulcano. Sopra le pomici restano circa <b>1,8 m</b> di depositi delle correnti. Il seppellimento è compiuto; l'ora di queste ultime è di disegno.",
      "fonte": "Mastrolorenzo et al. 2010, CC BY · spessore: Sigurdsson, Cashdollar &amp; Sparks 1982, via en.wikipedia <b>[terziaria]</b>"
    },
    "sera": {
      "titolo": "La sera: solo foschia",
      "testo": "Alla sera del secondo giorno l'eruzione non tocca più Miseno: nell'aria resta una foschia che scherma il sole.",
      "fonte": "en.wikipedia, <em>Eruption of Mount Vesuvius in 79 AD</em> <b>[terziaria]</b>"
    },
    "corpo": {
      "titolo": "Il terzo giorno",
      "testo": "Quando torna la luce, il terzo giorno contando da quello che aveva visto per ultimo, il corpo di Plinio il Vecchio viene trovato <b>intatto, senza ferite, vestito com'era</b>.",
      "fonte": "Plinio il Giovane, <em>Ep.</em> 6.16.20 · «ubi dies redditus»"
    }
  },
  "classe": {
    "domande": {
      "pane": {
        "q": "Il forno e le macine sono veri, il fornaio no. Perché di una bottega sappiamo più che di chi ci lavorava?",
        "r": "<b>Si sa:</b> quattro macine di pietra in fila, un forno e un’impastatrice, che Mau vide ancora intera nel 1886.<br><b>Si ipotizza:</b> il volto, la veste e il gesto del fornaio, e le misure della sala. La pietra resta; di una persona sappiamo qualcosa solo se qualcuno l’ha descritta o raffigurata.",
        "fonte": "scheda «Il panificio di Popidio Prisco» · Monteix et al. 2015 · Mau 1886"
      },
      "ancella": {
        "q": "Pettinare era un mestiere. Perché per l’ancella non era una scelta?",
        "r": "<b>Si sa:</b> l’<em class=\"lat\">ornatrix</em> era una schiava: apparteneva alla padrona o al padrone di casa. I ricci alti sulla fronte erano la moda di quegli anni.<br><b>Si ipotizza:</b> chi fossero queste due donne, e che la scena si svolgesse proprio in questa stanza.",
        "fonte": "scheda «L’acconciatura nel gineceo»"
      },
      "panni": {
        "q": "La lavanderia fu ricavata in una casa. Quale parte dell’atrio cambiò uso, e che cosa diventò?",
        "r": "<b>Si sa:</b> la vasca che raccoglieva l’acqua piovana diventò una grande vasca di lavaggio. In fondo c’erano le vasche per risciacquare e le vaschette dove i panni si pestavano con i piedi.<br><b>Si ipotizza:</b> il volto e il gesto di chi lavora, le misure e il posto della pressa.",
        "fonte": "scheda «La lavanderia di Stefano» · <em>CIL</em> IV 7164, 7172"
      },
      "facciata": {
        "q": "Sulla facciata Verecondo fece dipingere gli dèi e, sotto, gli artigiani al lavoro. Che cosa diceva ai passanti, e che cosa dice a noi?",
        "r": "<b>Si sa:</b> ai passanti mostrava chi proteggeva la bottega e che cosa vi si faceva. A noi mostra i feltrai al lavoro, e una scritta con cui chiedono il voto per Vettio Firmo.<br><b>Si ipotizza:</b> tutto l’interno. Nel 1912 la bottega fu scavata solo in parte: per questo la facciata è la prova migliore che abbiamo.",
        "fonte": "scheda «L’officina di Verecondo, feltraio» · <em>CIL</em> IV 7838"
      },
      "mestiere": {
        "q": "Vero era un fabbro o un agrimensore? Quale oggetto fa nascere il dubbio?",
        "r": "<b>Si sa:</b> qui si trovò una groma, lo strumento con cui gli agrimensori tracciavano linee e angoli retti. La bottega è detta di un fabbro; la scheda del museo chiama Vero agrimensore.<br><b>Si ipotizza:</b> la fucina, l’incudine e gli attrezzi che vedi. Un oggetto dice che cosa c’era in una stanza, non sempre chi lo usava.",
        "fonte": "scheda «L’officina di Vero, fabbro» · Antiquarium di Boscoreale"
      },
      "proprietario": {
        "q": "Questa bottega è detta «degli Umbricii», una famiglia nota per il garum. Perché non basta per dire che era loro?",
        "r": "<b>Si sa:</b> nel giardino c’erano sei dolia, e cinque conservavano resti di salsa di pesce. Le scritte sulle anfore non dicono chi fosse il proprietario.<br><b>Si ipotizza:</b> il nome della famiglia viene dalla tradizione. Un’ipotesi ripetuta molte volte resta un’ipotesi.",
        "fonte": "scheda «La bottega del garum» · Curtis 1979"
      },
      "silenzio": {
        "q": "Il magistrato parla, ma si sente solo un brusio. Perché il modello non gli fa dire nulla?",
        "r": "<b>Si sa:</b> i magistrati più alti erano due, i duoviri, eletti in coppia perché l’uno controllasse l’altro. Portavano la toga con il bordo di porpora.<br><b>Si ipotizza:</b> chi fosse questo magistrato e com’era fatto il podio. Le sue parole non le conosciamo: inventarle le farebbe sembrare vere.",
        "fonte": "scheda «Il magistrato che parla nel foro»"
      },
      "monete": {
        "q": "In un dolio del bancone si trovarono 1385 monete di bronzo. Che cosa possiamo dire, e che cosa no?",
        "r": "<b>Si sa:</b> valevano circa 585 sesterzi, ed erano nel dolio di mezzo del braccio a levante. Un manifesto accanto alla porta nomina Placido.<br><b>Si ipotizza:</b> perché fossero lì. Potevano essere l’incasso o un risparmio: la scheda non lo dice, e il modello non sceglie.",
        "fonte": "scheda «La caupona di Vetuzio Placido»"
      },
      "nube": {
        "q": "Plinio scrive a che ora comincia l'eruzione, ma sul mese le fonti non sono d'accordo. Perché l'ora è più sicura del mese?",
        "r": "L'ora settima romana è la prima dopo mezzogiorno in ogni stagione, ed è scritta da un testimone. Il mese invece è controverso: i manoscritti di Plinio divergono, Cassio Dione parla della fine dell'estate e un'iscrizione a carboncino trovata nel 2018 ha riaperto il dibattito. Il modello non sceglie: dichiara la data controversa.",
        "fonte": "Plinio il Giovane, <em>Ep.</em> 6.16.4 · Cassio Dione 66.21 · scheda «Vesuvio»"
      },
      "crolli": {
        "q": "Le pomici non bruciano. Perché fecero vittime già nel primo giorno?",
        "r": "Per il peso: si accumulano sui tetti e li sfondano. Nello strato di lapilli di Pompei ci sono <b>394 scheletri</b>; il 90% morì dentro gli edifici, probabilmente per il crollo di tetti e solai.",
        "fonte": "Mastrolorenzo et al. 2010, <em>PLoS ONE</em> 5(6) e11127, CC BY"
      },
      "s4": {
        "q": "La corrente S4 lasciò appena 3 cm di deposito, eppure uccise la maggior parte delle vittime di Pompei. Come è possibile?",
        "r": "Conta la temperatura, non lo spessore: fra <b>250 e 600 °C</b>, con un passaggio di 30–150 secondi. La soglia di sopravvivenza indicata nello studio è 200 °C. Nel deposito della S4 ci sono <b>650 vittime</b>, a lungo credute soffocate dalla cenere.",
        "fonte": "Mastrolorenzo et al. 2010, <em>PLoS ONE</em> 5(6) e11127, CC BY"
      },
      "fasce": {
        "q": "Sulla linea del tempo alcuni eventi sono fasce colorate, non punti. Che cosa ci sta dicendo il modello?",
        "r": "Che per quegli eventi nessuna fonte letta dà un'ora precisa: le fonti dicono «nella notte» o «nelle prime ore del secondo giorno». Invece di inventare un orario, il modello disegna l'incertezza. È la regola del progetto: realismo solo dove è documentato.",
        "fonte": "src/data/eruzione.js · il metodo del progetto"
      },
      "ercolano": {
        "q": "Su Ercolano non cadde quasi pomice. Perché questo non salvò gli abitanti?",
        "r": "Ercolano era sopravvento: la caduta andò verso sud-est, su Pompei. Ma dalla notte le correnti piroclastiche investirono la città a circa <b>500 °C</b>. Nei fornici sulla spiaggia ci sono circa <b>300 vittime</b>: molti erano scesi al mare.",
        "fonte": "Sigurðsson &amp; Casey 2002, via en.wikipedia <b>[terziaria]</b> · Mastrolorenzo et al. 2010 · Parco Archeologico di Ercolano"
      },
      "cinqueMetri": {
        "q": "A Pompei il deposito è di circa 5 m. Che cosa resta fuori, e perché conta per i secoli successivi?",
        "r": "Con cinque metri un piano terra alto quattro sparisce, il piano superiore no. Per questo la città resta raggiungibile: dai recuperanti, dai saccheggiatori e, quattro secoli dopo, da chi ci torna ad abitare. La misura vale per il settore studiato, non per tutta la città.",
        "fonte": "Sparice et al. 2024, <em>Frontiers in Earth Science</em> 12 · scheda «Insula dei Casti Amanti»"
      },
      "confronto": {
        "q": "Pompei circa 5 m, Ercolano circa 20 m. Che cosa cambia per chi, dopo, vuole tornare?",
        "r": "A Pompei i piani superiori restano fuori: la città si ritrova, si spoglia, si riabita. A Ercolano la casa sparisce tutta sotto le correnti e sopra nasce un'altra città: si scava per cunicoli dal 1738, e a cielo aperto solo dove la città moderna lo permette.",
        "fonte": "scheda «Perché Ercolano non è Pompei» · Parco Archeologico di Ercolano"
      },
      "soccorsi": {
        "q": "Dopo l'eruzione l'imperatore Tito manda aiuti. Perché nessuno ricostruisce Pompei?",
        "r": "L'intervento riguarda la Campania come regione: curatori estratti a sorte fra gli ex consoli, e i beni di chi era morto senza eredi dati alle città colpite. Nessuna fonte antica documenta un tentativo di ricostruire Pompei: l'aiuto va ai vivi, non alle rovine.",
        "fonte": "Svetonio, <em>Tit.</em> 8.4 · Cassio Dione 66.24"
      },
      "foro": {
        "q": "Nei secoli dopo il 79 il Foro è fra i primi luoghi a essere smontati. Perché proprio lui?",
        "r": "Era la superficie di marmo più estesa della città, quindi la più redditizia da smontare. Marmi, blocchi e piombo escono da terme, Foro, teatri e Anfiteatro: quando nasce l'archeologia, il valore recuperabile è già uscito da un pezzo.",
        "fonte": "Parco Archeologico di Pompei, <em>Pompei dopo l’eruzione</em>"
      },
      "horrea": {
        "q": "In un edificio sepolto nel 79 si trova una moneta del 161 d.C. Che cosa ci dice?",
        "r": "Che ottantadue anni dopo l'eruzione qualcuno frequentava quel luogo e ci perdeva monete. La città sepolta non era un deserto sigillato: era un luogo frequentato.",
        "fonte": "Zuchtriegel, Borsa, Onesti, Salvatori, Scarpati 2025"
      },
      "mosaici": {
        "q": "Nel V secolo qualcuno costruisce un forno da pane dentro una vecchia cisterna. Come vivevano gli abitanti di allora?",
        "r": "Abitavano i piani superiori che emergevano dal deposito e usavano quelli sepolti come cantine: forni, focolari, una macina a mano, ceramica da fuoco. È la rioccupazione del IV–V secolo.",
        "fonte": "Zuchtriegel et al. 2025 · <em>Pompei oltre il 79 d.C.</em>, E-Journal 2026.09"
      },
      "quadriportico": {
        "q": "Perché per tanto tempo gli scavi hanno cancellato proprio le tracce del dopo 79?",
        "r": "Perché ogni campagna puntava al livello del 79 e toglieva quello che c'era sopra. Gli autori parlano di «inconscio archeologico»: la documentazione che risponderebbe alla domanda l'ha distrutta la disciplina che doveva raccoglierla.",
        "fonte": "Zuchtriegel et al. 2025, «inconscio archeologico»"
      },
      "canale": {
        "q": "Fra il 1594 e il 1600 un canale attraversa la collina e restituisce monete e resti di edifici. Perché nessuno capisce di essere dentro Pompei?",
        "r": "Nessuno collega quei resti alla città romana: il luogo non era dimenticato, ma si era persa la corrispondenza fra il luogo e il nome. Attenzione: nel modello il tracciato del canale è inventato, perché nessuna fonte scientifica lo documenta.",
        "fonte": "Parco Archeologico di Pompei · <em>Manifatture in Campania</em>, Giunti 1983"
      },
      "nome": {
        "q": "Lo scavo comincia nel 1748, ma il sito viene identificato solo nel 1763. Come si capisce che è Pompei?",
        "r": "Con un'iscrizione che contiene la formula <em>rei publicae Pompeianorum</em>. Per quindici anni si era scavato Pompei senza sapere che fosse Pompei: Alcubierre credeva di essere a Stabia.",
        "fonte": "Britannica, <em>Pompeii — History of excavations</em> · Parslow 1995"
      },
      "lacuna": {
        "q": "Il modello dice apertamente che cosa non sa. Perché una ricostruzione dovrebbe mostrare le sue lacune?",
        "r": "Perché altrimenti chi guarda prende per un dato quello che è un'ipotesi. Qui, per esempio, non risulta uno studio della colonna di deposito sopra il livello del 79 dentro le mura: lo spessore viene da un solo settore pubblicato ed è esteso al resto per necessità di disegno. Dirlo spinge a cercare, non a credere.",
        "fonte": "scheda «La colonna che nessuno ha studiato» · registro delle verifiche"
      }
    }
  }
};
