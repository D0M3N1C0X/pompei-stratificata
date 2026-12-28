/* =====================================================================
   L'ERUZIONE ORA PER ORA — la barra delle ore

   L'orologio, i segni degli eventi, il riquadro con il testo e la fonte.
   Gli eventi stanno in src/data/eruzione.js. Qui c'è solo l'interfaccia:
   la scena la muove app.js, con le funzioni che passa a creaBarraEruzione.
   ===================================================================== */
import { EVENTI, DURATA, puntoEvento } from '../data/eruzione.js';
import { t, fmt } from '../i18n/index.js';

// La linea del tempo non è lineare: quasi tutto accade nelle prime 21 ore,
// che prendono l'82% della barra; il resto, fino all'alba del terzo giorno,
// sta nella coda. La barra lo dice con un segno di piega.
const PIEGA = 21, QUOTA_PIEGA = 0.82;
export const posOra = ore => ore <= PIEGA ? ore / PIEGA * QUOTA_PIEGA
  : QUOTA_PIEGA + (ore - PIEGA) / (DURATA - PIEGA) * (1 - QUOTA_PIEGA);
export const oraPos = p => p <= QUOTA_PIEGA ? p / QUOTA_PIEGA * PIEGA
  : PIEGA + (p - QUOTA_PIEGA) / (1 - QUOTA_PIEGA) * (DURATA - PIEGA);
export const oraLeggibile = ore => {
  const h = 13 + ore, giorno = 1 + Math.floor(h / 24), hh = Math.floor(h % 24), mm = Math.round((h % 1) * 60 / 15) * 15;
  return { giorno, hh: mm === 60 ? (hh + 1) % 24 : hh, mm: mm === 60 ? 0 : mm };
};
export function eventoAttivo(ore){
  let ev = EVENTI[0];
  for(const e of EVENTI) if(puntoEvento(e) <= ore + 1e-6) ev = e;
  return ev;
}
const eruEl = id => document.getElementById(id);
function testoOra(ore){
  const o = oraLeggibile(ore);
  return { giorno: t('ui.eru.giorno', { n: fmt().n(o.giorno) }), ora: t('ui.eru.verso', { ora: fmt().orologio(o.hh, o.mm) }) };
}

/**
 * @param {{ eru:{ore:number, play:boolean, ultimo:string|null}, vai:(ore:number) => void, apri:() => void,
 *           chiudi:() => void, cambiaCitta:() => void }} app
 *   eru: lo stato dell'eruzione, condiviso con app.js; vai: porta la scena a quell'ora
 */
export function creaBarraEruzione({ eru, vai, apri, chiudi, cambiaCitta }){
  function segni(){
    const box = eruEl('eruSegni');
    box.innerHTML = '<i class="eruPiega" style="left:' + (100 * QUOTA_PIEGA) + '%"></i>';
    for(const e of EVENTI){
      if(e.t1 !== undefined){
        const f = document.createElement('i'); f.className = 'eruFascia';
        f.style.left = (100 * posOra(e.t0)) + '%'; f.style.width = (100 * (posOra(e.t1) - posOra(e.t0))) + '%';
        box.appendChild(f);
      }
      const b = document.createElement('button');
      b.className = 'eruSegno c-' + e.certezza; b.dataset.id = e.id;
      b.style.left = (100 * posOra(puntoEvento(e))) + '%';
      b.setAttribute('aria-label', t('eruzione.' + e.id + '.titolo'));
      b.title = t('eruzione.' + e.id + '.titolo');
      b.addEventListener('click', () => { suona(false); vai(puntoEvento(e)); });
      box.appendChild(b);
    }
  }
  function mostraEvento(ev){
    if(eru.ultimo === ev.id) return;
    eru.ultimo = ev.id;
    const k = 'eruzione.' + ev.id;
    eruEl('eruLuogo').textContent = t('ui.eru.luoghi.' + ev.luogo);
    let quando;
    if(ev.t1 !== undefined){
      const a = oraLeggibile(ev.t0), b = oraLeggibile(ev.t1);
      quando = t('ui.eru.fascia', { da: fmt().orologio(a.hh, a.mm), a: fmt().orologio(b.hh, b.mm) });
    } else quando = testoOra(ev.t0).ora;
    eruEl('eruQuando').textContent = quando;
    eruEl('eruTitolo').textContent = t(k + '.titolo');
    eruEl('eruCorpo').innerHTML = t(k + '.testo');
    eruEl('eruCert').textContent = t('ui.eru.certezza.' + ev.certezza);
    eruEl('eruCert').className = 'eruCert c-' + ev.certezza;
    eruEl('eruFonte').innerHTML = t(k + '.fonte');
    document.querySelectorAll('.eruSegno').forEach(b => b.classList.toggle('on', b.dataset.id === ev.id));
  }
  /** L'ora, l'evento e quanto deposito c'è, qui e adesso: il numero che cambia sotto gli occhi. */
  function aggiorna(ercolano, metri){
    const o = testoOra(eru.ore);
    eruEl('eruGiorno').textContent = o.giorno;
    eruEl('eruOrario').textContent = o.ora;
    eruEl('eruRange').value = String(Math.round(posOra(eru.ore) * 1000));
    eruEl('eruRange').setAttribute('aria-valuetext', o.giorno + ', ' + o.ora);
    mostraEvento(eventoAttivo(eru.ore));
    eruEl('eruQuota').textContent = t(ercolano ? 'ui.eru.quotaErcolano' : 'ui.eru.quotaPompei', { m: fmt().n(metri) });
  }
  function suona(on){
    eru.play = on && eru.ore < DURATA;
    const b = eruEl('eruPlay');
    b.setAttribute('aria-pressed', eru.play ? 'true' : 'false');
    b.querySelector('span').textContent = t(eru.play ? 'ui.eru.pausa' : 'ui.eru.avvia');
  }
  const porta = visibile => { eruEl('eruApri').hidden = !visibile; };
  const citta = ercolano => { eruEl('eruCitta').textContent = t(ercolano ? 'ui.eru.aPompei' : 'ui.eru.aErcolano'); };
  function mostra(aperta){
    document.body.classList.toggle('eru-on', aperta);
    eruEl('eruBar').hidden = !aperta;
    if(aperta) segni();
  }
  eruEl('eruStart').addEventListener('click', () => apri());
  eruEl('eruPlay').addEventListener('click', () => {
    if(eru.ore >= DURATA) vai(0);
    suona(!eru.play);
  });
  eruEl('eruChiudi').addEventListener('click', () => chiudi());
  eruEl('eruCitta').addEventListener('click', () => cambiaCitta());
  eruEl('eruRange').addEventListener('input', e => { suona(false); vai(oraPos(Number(e.target.value) / 1000)); });
  eruEl('eruPrev').addEventListener('click', () => {
    suona(false);
    const prima = [...EVENTI].reverse().find(e => puntoEvento(e) < eru.ore - 0.01);
    vai(prima ? puntoEvento(prima) : 0);
  });
  eruEl('eruNext').addEventListener('click', () => {
    suona(false);
    const dopo = EVENTI.find(e => puntoEvento(e) > eru.ore + 0.01);
    vai(dopo ? puntoEvento(dopo) : DURATA);
  });
  return { mostra, aggiorna, suona, porta, citta };
}
