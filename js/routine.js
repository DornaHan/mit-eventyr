'use strict';
/* =========================================================
   Rutiner (morgen og aften) – ét trin ad gangen, store piktogrammer
   og oplæsning. Forældre vælger trinene i forældreområdet. Stjerner
   gives én gang pr. rutine pr. dag. Man mister aldrig stjerner.
   ========================================================= */

const ROUTINE_MAX = 12;
const ROUTINE_EMOJI = ['⭐', '🧼', '💧', '💊', '🥪', '🧥', '🧢', '🧤', '🐶', '🐱', '📚', '🎵', '🚲', '🧸', '🪴', '🍎', '🧦', '🪮', '🌙', '😊'];
const RT_KINDS = ['morgen', 'aften'];

const routineCfg = kind => state.routines[kind];
const routineOn = kind => { const r = routineCfg(kind); return !!(r && r.enabled && r.steps.length); };
/* Hvilken rutine passer til tidspunktet? Før kl. 14 morgen, ellers aften. */
const routineNow = () => (new Date().getHours() < 14 ? 'morgen' : 'aften');

function routineToday(kind, dk) {
  const d = day(dk);
  d.rt = d.rt || {};
  if (!d.rt[kind]) d.rt[kind] = { steps: [], done: false, bonus: 0 };
  return d.rt[kind];
}
const routineDoneOn = (kind, dk) => { const d = state.days[dk]; return !!(d && d.rt && d.rt[kind] && d.rt[kind].done); };

/* Dage i træk med klaret rutine (tæller fra i dag, eller fra i går hvis i dag ikke er klaret endnu). */
function routineStreak(kind) {
  const dt = new Date();
  if (!routineDoneOn(kind, todayStr())) dt.setDate(dt.getDate() - 1);
  let n = 0;
  while (routineDoneOn(kind, dateKey(dt))) { n++; dt.setDate(dt.getDate() - 1); }
  return n;
}

/* ---------- Forsiden ---------- */
function routineHomeHTML() {
  const on = RT_KINDS.filter(routineOn);
  if (!on.length) return '';
  const main = on.includes(routineNow()) ? routineNow() : on[0];
  const other = on.find(k => k !== main);
  const K = ROUTINE_KINDS[main], r = routineCfg(main), t = routineToday(main);
  const n = r.steps.filter(s => t.steps.includes(s.id)).length;
  return `<section class="card routine-home rt-${main}">
    <button class="rt-home" data-rt="${main}">
      <span class="rt-home-icon">${K.icon}</span>
      <span class="rt-home-text"><b>Min ${K.name.toLowerCase()}</b><small>${t.done ? 'Klaret i dag ✅' : `${n} af ${r.steps.length} klaret`}</small></span>
      <span class="rt-home-go">▶</span>
    </button>
    <div class="rt-home-steps">${r.steps.map(s => `<span class="${t.steps.includes(s.id) ? 'on' : ''}" title="${esc(s.text)}">${s.icon}</span>`).join('')}</div>
    ${other ? `<button class="rt-other" data-rt="${other}">${ROUTINE_KINDS[other].icon} ${ROUTINE_KINDS[other].name}</button>` : ''}
  </section>`;
}
function bindRoutineHome() {
  $$('[data-rt]').forEach(b => { b.onclick = () => { sfx('tap'); go('routine', b.dataset.rt); }; });
}

/* ---------- Rutine-skærmen ---------- */
SCREENS.routine = kind => {
  kind = ROUTINE_KINDS[kind] ? kind : routineNow();
  current.arg = kind;
  const K = ROUTINE_KINDS[kind], r = routineCfg(kind), steps = r.steps, t = routineToday(kind);
  const isDone = s => t.steps.includes(s.id);
  const next = steps.find(s => !isDone(s));
  const n = steps.filter(isDone).length;
  const streak = routineStreak(kind);
  const other = RT_KINDS.find(k => k !== kind && routineOn(k));

  let main;
  if (!steps.length) {
    main = `<section class="card empty"><div class="end-icon">${K.icon}</div><p class="big-line">Der er ingen trin endnu.<br>Bed en voksen om at lave din rutine 👪</p></section>`;
  } else if (next) {
    const after = steps.slice(steps.indexOf(next) + 1).find(s => !isDone(s));
    main = `<section class="card rt-now">
      <div class="rt-label">Nu skal du:</div>
      ${picto(next.icon, '', 'xl rt-pulse')}
      <button class="say-line" id="rtSay"><span>🔊</span> ${esc(next.text)}</button>
      <button class="btn primary big" id="rtDone">✓ Klaret!</button>
      ${after ? `<div class="rt-after"><span>Bagefter:</span>${picto(after.icon, after.text, 'sm dim')}</div>` : ''}
      <div class="rt-bar"><i style="width:${Math.round(n / steps.length * 100)}%"></i></div>
      <small class="muted">${n} af ${steps.length} trin${r.bonus && !t.done ? ` · +${r.bonus} ⭐ når du er færdig` : ''}</small>
    </section>`;
  } else {
    main = `<section class="card rt-now rt-finish">
      <div class="floaters" aria-hidden="true">${[K.icon, '⭐', '✨', '🌟', '⭐', '💛'].map((e, i) => `<span style="left:${8 + i * 16}%;animation-delay:${i * 0.8}s">${e}</span>`).join('')}</div>
      <div class="dance">${avatarHTML(state.profile, 'lg')}</div>
      <h2>${kind === 'aften' ? 'Sov godt! 🌙' : 'Du er klar til dagen! 🎉'}</h2>
      <p class="big-line">Alle ${steps.length} trin er klaret.</p>
      ${t.bonus ? `<div class="total">+${t.bonus} ⭐</div>` : ''}
      <div class="end-actions"><button class="btn primary big" data-act="home">🏠 Hjem</button></div>
    </section>`;
  }

  app().innerHTML = `<div class="screen routine rt-${kind}">${topbar({ back: true })}
    <h1 class="screen-h">${K.icon} Min ${K.name.toLowerCase()}</h1>
    ${other ? `<button class="rt-other inline" data-rt="${other}">${ROUTINE_KINDS[other].icon} ${ROUTINE_KINDS[other].name}</button>` : ''}
    ${streak >= 2 ? `<div class="rt-streak">🌟 ${streak} dage i træk – flot!</div>` : ''}
    <div class="rt-layout">
      ${main}
      ${steps.length ? `<section class="card rt-steps">
        <h2>Mine trin</h2>
        <ol class="rt-list">${steps.map((s, i) => `<li><button class="rt-step ${isDone(s) ? 'done' : ''} ${next && s.id === next.id ? 'next' : ''}" data-s="${esc(s.id)}">
          <span class="rt-num">${isDone(s) ? '✓' : i + 1}</span>${picto(s.icon, '', 'xs')}<span class="rt-text">${esc(s.text)}</span></button></li>`).join('')}</ol>
        <p class="m-note">Tryk på et trin for at sætte flueben – eller fjerne det igen.</p>
      </section>` : ''}
    </div>
  </div>`;

  if ($('#rtSay')) $('#rtSay').onclick = () => say(next.text, true);
  if ($('#rtDone')) $('#rtDone').onclick = () => toggleRoutineStep(kind, next.id);
  $$('.rt-step').forEach(b => { b.onclick = () => toggleRoutineStep(kind, b.dataset.s); });
  $$('[data-rt]').forEach(b => { b.onclick = () => { sfx('tap'); go('routine', b.dataset.rt); }; });
  if (next) say((n === 0 ? K.hello + ' ' : '') + 'Nu skal du: ' + next.text);
  else if (steps.length) say(K.finish);
};

function toggleRoutineStep(kind, id) {
  const r = routineCfg(kind), t = routineToday(kind), K = ROUTINE_KINDS[kind];
  const wasOn = t.steps.includes(id);
  if (wasOn) t.steps = t.steps.filter(x => x !== id);
  else t.steps.push(id);
  let finished = false;
  if (!t.done && r.steps.every(s => t.steps.includes(s.id))) {
    finished = true;
    t.done = true;
    t.bonus = r.bonus || 0;
    if (t.bonus) addPoints(t.bonus);
    const rec = state.stats.records;
    rec.total_routines = (rec.total_routines || 0) + 1;
  }
  save();
  SCREENS.routine(kind);
  stopSpeech();
  if (finished) {
    sfx('win');
    say('Hurra! ' + K.finish + (t.bonus ? ' Du fik ' + t.bonus + ' stjerner.' : ''));
  } else if (wasOn) sfx('flip');
  else {
    sfx('good');
    toast(pick(['🌟 Flot!', '✅ Klaret!', '💪 Godt gået!', '⭐ Super!']));
    const nx = r.steps.find(s => !t.steps.includes(s.id));
    if (nx) say(pick(['Flot!', 'Godt gået!', 'Super!']) + ' Nu skal du: ' + nx.text);
  }
}

/* ---------- Forældreområde: opsætning ---------- */
function routineSettingsHTML() { return RT_KINDS.map(routineKindSettingsHTML).join(''); }

function routineKindSettingsHTML(kind) {
  const K = ROUTINE_KINDS[kind], r = routineCfg(kind), steps = r.steps;
  const unused = K.presets.filter(p => !steps.some(s => s.id === p.id));
  const full = steps.length >= ROUTINE_MAX;
  return `<section class="card rt-settings" id="rtSettings-${kind}" data-kind="${kind}"><h2>${K.icon} ${K.name}</h2>
    <div class="set-row"><label class="sr-label"><input type="checkbox" class="toggle" data-rt-on ${r.enabled ? 'checked' : ''}> Vis ${K.name.toLowerCase()}n på forsiden</label></div>
    ${steps.length ? `<ol class="rt-edit">${steps.map((s, i) => `<li>
      ${picto(s.icon, '', 'xs')}<span class="rt-text">${esc(s.text)}</span>
      <button class="rt-mini" data-up="${i}" ${i === 0 ? 'disabled' : ''} aria-label="Flyt op">↑</button>
      <button class="rt-mini" data-down="${i}" ${i === steps.length - 1 ? 'disabled' : ''} aria-label="Flyt ned">↓</button>
      <button class="rt-mini del" data-rm="${i}" aria-label="Fjern">✕</button>
    </li>`).join('')}</ol>` : '<p class="note">Rutinen er tom. Tilføj trin herunder.</p>'}
    ${full ? `<p class="note">Rutinen har ${ROUTINE_MAX} trin, som er det højeste. Færre trin er ofte lettere at overskue.</p>` : `
      ${unused.length ? `<div class="opt-title">Tilføj et forslag</div><div class="chips">${unused.map(p => `<button class="chip" data-add="${p.id}">${p.icon} ${esc(p.text)}</button>`).join('')}</div>` : ''}
      <div class="set-row"><span>Eget trin</span><span class="voice-ctl">
        <select data-emoji aria-label="Billede">${ROUTINE_EMOJI.map(e => `<option>${e}</option>`).join('')}</select>
        <input data-text class="rt-in" maxlength="28" autocomplete="off" placeholder="Fx Fodr katten">
        <button class="btn soft" data-addown type="button">Tilføj</button></span></div>`}
    <div class="set-row"><span>Stjerner når hele rutinen er klaret</span><select data-bonus>${[0, 5, 10, 15, 20].map(v => `<option value="${v}" ${v === r.bonus ? 'selected' : ''}>${v ? v + ' ⭐' : 'Ingen'}</option>`).join('')}</select></div>
    <p class="note">Barnet ser ét trin ad gangen med stort piktogram og oplæsning – og hvad der kommer bagefter. Stjernerne gives én gang om dagen. Tip: 4–7 trin passer til de fleste børn.</p>
  </section>`;
}

function bindRoutineSettings() { RT_KINDS.forEach(bindRoutineKind); }

function bindRoutineKind(kind) {
  const box = $('#rtSettings-' + kind);
  if (!box) return;
  const K = ROUTINE_KINDS[kind], r = routineCfg(kind);
  const rerender = () => { save(); $('#rtSettings-' + kind).outerHTML = routineKindSettingsHTML(kind); bindRoutineKind(kind); };
  $('[data-rt-on]', box).onchange = e => { r.enabled = e.target.checked; save(); };
  $('[data-bonus]', box).onchange = e => { r.bonus = +e.target.value; save(); };
  $$('[data-up]', box).forEach(b => { b.onclick = () => { const i = +b.dataset.up; [r.steps[i - 1], r.steps[i]] = [r.steps[i], r.steps[i - 1]]; rerender(); }; });
  $$('[data-down]', box).forEach(b => { b.onclick = () => { const i = +b.dataset.down; [r.steps[i + 1], r.steps[i]] = [r.steps[i], r.steps[i + 1]]; rerender(); }; });
  $$('[data-rm]', box).forEach(b => { b.onclick = () => { r.steps.splice(+b.dataset.rm, 1); rerender(); }; });
  $$('[data-add]', box).forEach(b => {
    b.onclick = () => {
      const p = K.presets.find(x => x.id === b.dataset.add);
      if (p && r.steps.length < ROUTINE_MAX) { r.steps.push(Object.assign({}, p)); rerender(); }
    };
  });
  const add = $('[data-addown]', box);
  if (add) {
    const inp = $('[data-text]', box);
    const doAdd = () => {
      const text = inp.value.trim();
      if (!text) { inp.focus(); return; }
      r.steps.push({ id: 'c' + Date.now().toString(36), icon: $('[data-emoji]', box).value, text });
      rerender();
    };
    add.onclick = doAdd;
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') doAdd(); });
  }
}
