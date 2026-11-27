'use strict';
/* =========================================================
   På vej – piktogramkort til overgange.
   Når barnet skal fra ét sted til et andet (fx hen til bordet),
   viser skærmen KUN ét stort piktogram: "Nu skal jeg: Spise".
   Kortet bliver på skærmen hele vejen (skærmen holdes tændt),
   beskeden kan gentages højt, og "Bagefter" kan vises som Først–Så.
   ========================================================= */

const TRANSIT_GROUPS = [
  { name: 'Mad og drikke', cards: [
    { id: 'spise', icon: '🍽️', text: 'Spise ved bordet' }, { id: 'morgenmad', icon: '🥣', text: 'Spise morgenmad' },
    { id: 'frokost', icon: '🥪', text: 'Spise frokost' }, { id: 'frugt', icon: '🍎', text: 'Spise frugt' },
    { id: 'drikke', icon: '🥛', text: 'Drikke noget' },
  ] },
  { name: 'Hjemme', cards: [
    { id: 'toilet', icon: '🚽', text: 'Gå på toilettet' }, { id: 'haender', icon: '🧼', text: 'Vaske hænder' },
    { id: 'taender', icon: '🪥', text: 'Børste tænder' }, { id: 'bad', icon: '🛁', text: 'Gå i bad' },
    { id: 'toej', icon: '👕', text: 'Tage tøj på' }, { id: 'nattoej', icon: '👚', text: 'Tage nattøj på' },
    { id: 'ryd', icon: '🧸', text: 'Rydde op' }, { id: 'vaerelse', icon: '🚪', text: 'Gå ind på mit værelse' },
    { id: 'sofa', icon: '🛋️', text: 'Sætte mig i sofaen' }, { id: 'seng', icon: '🛏️', text: 'Gå i seng' },
    { id: 'medicin', icon: '💊', text: 'Tage medicin' },
  ] },
  { name: 'Ud af huset', cards: [
    { id: 'jakke', icon: '🧥', text: 'Jakke og sko på' }, { id: 'bil', icon: '🚗', text: 'Sætte mig i bilen' },
    { id: 'cykel', icon: '🚲', text: 'Cykle' }, { id: 'gaatur', icon: '🚶', text: 'Gå en tur' },
    { id: 'skole', icon: '🏫', text: 'Gå i skole' }, { id: 'hjem', icon: '🏠', text: 'Gå hjem' },
    { id: 'legeplads', icon: '🛝', text: 'Legepladsen' }, { id: 'handle', icon: '🛒', text: 'Handle ind' },
  ] },
  { name: 'Leg og ro', cards: [
    { id: 'lege', icon: '🧩', text: 'Lege' }, { id: 'tegne', icon: '🎨', text: 'Tegne' },
    { id: 'laese', icon: '📖', text: 'Læse en bog' }, { id: 'tv', icon: '📺', text: 'Se TV' },
    { id: 'spil', icon: '🎮', text: 'Spille' }, { id: 'slappe', icon: '😌', text: 'Slappe af' },
    { id: 'kram', icon: '🤗', text: 'Få et kram' },
  ] },
];
const TRANSIT_EMOJI = ['⭐', '🍽️', '🚪', '🪑', '🧺', '🐶', '🐱', '👵', '👴', '🏊', '⚽', '🎵', '🧁', '🪥', '🧦', '🚌', '🏡', '🌳', '🧘', '😊'];
const TRANSIT_DAILY_STARS = 10;   // højst så mange gange stjerner pr. dag

const transitCfg = () => state.transit;
const transitAll = () => TRANSIT_GROUPS.flatMap(g => g.cards).concat(transitCfg().custom || []);
const transitCard = id => transitAll().find(c => c.id === id);
const transitCards = () => transitCfg().cards.map(transitCard).filter(Boolean);

/* ---------- Forsiden: kortene ligger klar til ét tryk ---------- */
function transitHomeHTML() {
  const t = transitCfg(), cards = transitCards();
  if (!t.enabled || !cards.length) return '';
  return `<section class="card transit-home">
    <h2>👣 Hvor skal jeg hen?</h2>
    <div class="tr-quick">${cards.slice(0, 6).map(c => `<button class="tr-q" data-tr="${esc(c.id)}">${picto(c.icon, c.text, 'sm')}</button>`).join('')}</div>
    ${cards.length > 6 ? `<button class="rt-other" id="trAll">Alle kort ▶</button>` : ''}
  </section>`;
}
function bindTransitHome() {
  $$('[data-tr]').forEach(b => { b.onclick = () => { sfx('tap'); go('transitGo', { id: b.dataset.tr }); }; });
  if ($('#trAll')) $('#trAll').onclick = () => { sfx('tap'); go('transit'); };
}

/* ---------- Alle kort ---------- */
SCREENS.transit = () => {
  const cards = transitCards();
  app().innerHTML = `<div class="screen transit">${topbar({ back: true })}
    <h1 class="screen-h">👣 Hvor skal jeg hen?</h1>
    ${cards.length ? `<div class="tr-grid">${cards.map(c => `<button class="tr-q" data-tr="${esc(c.id)}">${picto(c.icon, c.text)}</button>`).join('')}</div>`
      : `<div class="card empty"><div class="end-icon">👣</div><p class="big-line">Der er ingen kort endnu.<br>Bed en voksen om at vælge nogle 👪</p></div>`}
  </div>`;
  $$('[data-tr]').forEach(b => { b.onclick = () => { sfx('tap'); go('transitGo', { id: b.dataset.tr }); }; });
};

/* ---------- Fokus-skærmen ---------- */
let wakeLock = null, transitRepeat = null, transitActive = false;
async function keepAwake(on) {
  try {
    if (on && transitCfg().wake && 'wakeLock' in navigator && !wakeLock) wakeLock = await navigator.wakeLock.request('screen');
    else if (!on && wakeLock) { const w = wakeLock; wakeLock = null; await w.release(); }
  } catch (e) { wakeLock = null; }
}
function transitLeave() {
  transitActive = false;
  if (transitRepeat) { clearInterval(transitRepeat); transitRepeat = null; }
  keepAwake(false);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && transitActive) keepAwake(true); });

SCREENS.transitGo = arg => {
  const c = transitCard(arg.id), then = arg.then ? transitCard(arg.then) : null;
  if (!c) return go('home');
  const msg = 'Nu skal du: ' + c.text + '.' + (then ? ' Bagefter: ' + then.text + '.' : '');
  app().innerHTML = `<div class="screen tg">
    <div class="tg-top">
      <button class="icon-btn" data-act="home" aria-label="Luk">✕</button>
      <button class="icon-btn" id="tgSay" aria-label="Læs op">🔊</button>
    </div>
    <div class="tg-label">Nu skal jeg:</div>
    ${picto(c.icon, c.text, 'xl tg-main')}
    <div class="tg-feet" aria-hidden="true"><span>👣</span><span>👣</span><span>👣</span></div>
    ${then ? `<div class="tg-then"><span class="tg-then-l">Bagefter:</span>${picto(then.icon, then.text, 'sm')}<button class="tg-x" id="tgThenX" aria-label="Fjern bagefter">✕</button></div>`
      : `<button class="btn soft" id="tgThen">➕ Bagefter</button>`}
    <button class="btn primary big tg-done" id="tgDone">✓ Jeg er her!</button>
  </div>`;
  transitActive = true;
  keepAwake(true);
  say(msg, true);
  if (transitCfg().repeat) transitRepeat = setInterval(() => { if (transitActive && !document.hidden) say(c.text, true); }, 20000);
  $('#tgSay').onclick = () => say(msg, true);
  if ($('#tgThenX')) $('#tgThenX').onclick = () => { current.arg = { id: c.id }; transitLeave(); SCREENS.transitGo(current.arg); };
  if ($('#tgThen')) $('#tgThen').onclick = () => pickThen(c);
  $('#tgDone').onclick = () => arrived(c, then);
};

function pickThen(c) {
  const mine = transitCards().filter(x => x.id !== c.id);
  const rest = transitAll().filter(x => x.id !== c.id && !mine.includes(x));
  const btn = x => `<button class="tr-q" data-then="${esc(x.id)}">${picto(x.icon, x.text, 'sm')}</button>`;
  modal(`<div class="tr-pick"><h2>Hvad skal der ske bagefter?</h2>
    <div class="tr-scroll"><div class="tr-grid small">${mine.map(btn).join('')}</div>
    ${rest.length ? `<div class="opt-title">Flere</div><div class="tr-grid small">${rest.map(btn).join('')}</div>` : ''}</div>
    <button class="btn soft" id="thenNo">Ikke nu</button></div>`);
  $('#thenNo').onclick = closeModal;
  $$('[data-then]').forEach(b => {
    b.onclick = () => {
      closeModal(); sfx('tap');
      current.arg = { id: c.id, then: b.dataset.then };
      transitLeave();
      SCREENS.transitGo(current.arg);
    };
  });
}

function arrived(c, then) {
  transitLeave();
  const d = day(), t = transitCfg();
  d.transits = (d.transits || 0) + 1;
  const rec = state.stats.records;
  rec.total_transits = (rec.total_transits || 0) + 1;
  const stars = t.bonus && d.transits <= TRANSIT_DAILY_STARS ? t.bonus : 0;
  if (stars) addPoints(stars);
  save();
  sfx('win');
  app().innerHTML = `<div class="screen tg tg-arrived">
    <div class="floaters" aria-hidden="true">${['⭐', '✨', '🌟', '⭐', '✨', '💛'].map((e, i) => `<span style="left:${8 + i * 16}%;animation-delay:${i * 0.8}s">${e}</span>`).join('')}</div>
    <div class="dance">${avatarHTML(state.profile, 'md')}</div>
    <h1>Du kom hen til:</h1>
    ${picto(c.icon, c.text, 'md')}
    ${stars ? `<div class="total">+${stars} ⭐</div>` : ''}
    <div class="end-actions">
      ${then ? `<button class="btn primary big" id="tgNext">Nu: ${then.icon} ${esc(then.text)}</button>` : ''}
      <button class="btn ${then ? 'soft' : 'primary'} big" data-act="home">🏠 Hjem</button>
    </div>
  </div>`;
  say(pick(['Godt gået!', 'Flot!', 'Super!']) + ' Du kom hen til: ' + c.text + '.');
  if ($('#tgNext')) $('#tgNext').onclick = () => go('transitGo', { id: then.id });
}

/* ---------- Forældreområde: vælg kort ---------- */
function transitSettingsHTML() {
  const t = transitCfg(), chosen = new Set(t.cards);
  const groups = TRANSIT_GROUPS.concat((t.custom || []).length ? [{ name: 'Egne kort', cards: t.custom, own: true }] : []);
  return `<section class="card" id="trSettings"><h2>👣 På vej – kort til overgange</h2>
    <p class="note">Når barnet skal fra ét sted til et andet, kan hun åbne et kort, der fylder hele skærmen og kun viser det, hun skal nu (fx 🍽️ Spise ved bordet). Kortet bliver på skærmen, mens hun går. Vælg de hverdagsting, der skal ligge klar på forsiden – de første 6 vises direkte.</p>
    <div class="set-row"><label class="sr-label"><input type="checkbox" class="toggle" id="trOn" ${t.enabled ? 'checked' : ''}> Vis "Hvor skal jeg hen?" på forsiden</label></div>
    ${groups.map(g => `<div class="opt-title">${g.name}</div>
      <div class="tr-choose">${g.cards.map(c => `<button class="tr-c ${chosen.has(c.id) ? 'on' : ''}" data-trc="${esc(c.id)}" aria-pressed="${chosen.has(c.id)}">${picto(c.icon, c.text, 'sm')}${chosen.has(c.id) ? `<span class="tr-badge">${t.cards.indexOf(c.id) + 1}</span>` : ''}${g.own ? `<span class="tr-del" data-trdel="${esc(c.id)}" role="button" aria-label="Slet kort">✕</span>` : ''}</button>`).join('')}</div>`).join('')}
    <div class="set-row"><span>Eget kort</span><span class="voice-ctl">
      <select id="trEmoji" aria-label="Billede">${TRANSIT_EMOJI.map(e => `<option>${e}</option>`).join('')}</select>
      <input id="trText" class="rt-in" maxlength="26" autocomplete="off" placeholder="Fx Besøge mormor">
      <button class="btn soft" id="trAdd" type="button">Tilføj</button></span></div>
    <div class="set-row"><span>Stjerner når hun er kommet frem</span><select id="trBonus">${[0, 1, 2, 3, 5].map(v => `<option value="${v}" ${v === t.bonus ? 'selected' : ''}>${v ? v + ' ⭐' : 'Ingen'}</option>`).join('')}</select></div>
    <div class="set-row"><label class="sr-label"><input type="checkbox" class="toggle" id="trRep" ${t.repeat ? 'checked' : ''}> 🔁 Gentag beskeden højt hvert 20. sekund</label></div>
    <div class="set-row"><label class="sr-label"><input type="checkbox" class="toggle" id="trWake" ${t.wake ? 'checked' : ''}> 💡 Hold skærmen tændt mens kortet vises</label></div>
    <p class="note">Tallet på et kort viser rækkefølgen på forsiden. Stjerner gives højst ${TRANSIT_DAILY_STARS} gange om dagen.</p>
  </section>`;
}

function bindTransitSettings() {
  const box = $('#trSettings');
  if (!box) return;
  const t = transitCfg();
  const rerender = () => { save(); $('#trSettings').outerHTML = transitSettingsHTML(); bindTransitSettings(); };
  $('#trOn').onchange = e => { t.enabled = e.target.checked; save(); };
  $('#trBonus').onchange = e => { t.bonus = +e.target.value; save(); };
  $('#trRep').onchange = e => { t.repeat = e.target.checked; save(); };
  $('#trWake').onchange = e => { t.wake = e.target.checked; save(); };
  $$('[data-trc]', box).forEach(b => {
    b.onclick = e => {
      const id = b.dataset.trc;
      if (e.target.closest('[data-trdel]')) {
        t.custom = t.custom.filter(c => c.id !== id);
        t.cards = t.cards.filter(x => x !== id);
      } else if (t.cards.includes(id)) t.cards = t.cards.filter(x => x !== id);
      else t.cards.push(id);
      rerender();
    };
  });
  const inp = $('#trText');
  const doAdd = () => {
    const text = inp.value.trim();
    if (!text) { inp.focus(); return; }
    const id = 'c' + Date.now().toString(36);
    t.custom = t.custom || [];
    t.custom.push({ id, icon: $('#trEmoji').value, text });
    t.cards.push(id);
    rerender();
  };
  $('#trAdd').onclick = doAdd;
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') doAdd(); });
}
