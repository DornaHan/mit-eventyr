'use strict';
/* =========================================================
   Ro på – hjælp til store følelser (følelsesregulering).
   1) Barnet vælger, hvordan det har det (store ansigter) – både gode følelser og store følelser.
   2) Appen anerkender følelsen og foreslår 4 øvelser (rolige ved store følelser, glade ved gode).
   3) Øvelsen guides med stort billede, oplæsning og nedtælling.
   4) "Hvordan har du det nu?" – grøn / gul / rød. (Ved gode følelser: en lille fejring i stedet.)
   Forældre kan vælge øvelser fra og læse tips til samregulering.
   ========================================================= */

/* good: true = positiv følelse (vises i sin egen gruppe og slutter med en fejring). */
const CALM_FEELINGS = [
  { id: 'glad', good: true, icon: '😄', text: 'Glad', ok: 'Hvor dejligt, at du er glad! Glæde bliver større, når man deler den.', ideas: ['fortael', 'dans', 'tak', 'highfive'] },
  { id: 'stolt', good: true, icon: '😎', text: 'Stolt', ok: 'Hvor flot! Du må gerne være stolt af dig selv.', ideas: ['superhelt', 'fortael', 'highfive', 'tegn'] },
  { id: 'rolig', good: true, icon: '😌', text: 'Rolig', ok: 'Hvor dejligt, at du er rolig. Det er et godt tidspunkt at øve en rolig øvelse.', ideas: ['ballon', 'skildpadde', 'firkant', 'tak'] },
  { id: 'glaeder', good: true, icon: '🤩', text: 'Glæder mig', ok: 'Hvor spændende! Når man glæder sig, kan kroppen blive helt boblende.', ideas: ['dans', 'fortael', 'blomst', 'tegn'] },
  { id: 'sur', icon: '😠', text: 'Sur', ok: 'Det er okay at være sur. Lad os få kroppen rolig sammen.', ideas: ['vaeg', 'citron', 'ballon', 'ryst'] },
  { id: 'ked', icon: '😢', text: 'Ked af det', ok: 'Det er okay at være ked af det. Du er ikke alene.', ideas: ['kram', 'ballon', 'vand', 'tegn'] },
  { id: 'bange', icon: '😟', text: 'Bange', ok: 'Det er okay at være bange. Du er tryg her.', ideas: ['skildpadde', 'firkant', 'sanser', 'kram'] },
  { id: 'vild', icon: '🤪', text: 'Vild i kroppen', ok: 'Din krop har masser af energi. Lad os hjælpe den med at falde ned.', ideas: ['ryst', 'vaeg', 'blomst', 'tael'] },
  { id: 'svaert', icon: '😣', text: 'Noget er svært', ok: 'Det er okay, når noget er svært. Vi tager en lille pause.', ideas: ['citron', 'blomst', 'tael', 'hule'] },
  { id: 'vedikke', icon: '🤷', text: 'Ved ikke', ok: 'Det er okay ikke at vide det. Lad os prøve noget roligt.', ideas: ['ballon', 'skildpadde', 'ryst', 'vand'] },
];

/* Faser: { icon, text, say, secs, scale, anim, count, box }.
   scale = hvor stort billedet bliver i fasen (glidende), anim = CSS-animation, count = vis nedtælling. */
const breath = (n, inn, out) => Array.from({ length: n }, () => [inn, out]).flat();
const reps = (n, list) => Array.from({ length: n }, () => list).flat();

const CALM_IDEAS = [
  { id: 'ballon', icon: '🎈', text: 'Puste en ballon op', intro: 'Vi puster en ballon op i maven. Fem gange.',
    phases: breath(5, { icon: '🎈', text: 'Træk vejret ind i maven', say: 'Træk vejret ind', secs: 4, scale: 1.7 }, { icon: '🎈', text: 'Pust langsomt ud', say: 'Pust ud', secs: 5, scale: 0.8 }) },
  { id: 'blomst', icon: '🌸', text: 'Blomst og lys', intro: 'Dufte til blomsten. Puste lyset ud. Fem gange.',
    phases: breath(5, { icon: '🌸', text: 'Dufte til blomsten', say: 'Dufte til blomsten', secs: 4, scale: 1.4 }, { icon: '🕯️', text: 'Puste lyset ud', say: 'Puste lyset ud', secs: 5, scale: 1, anim: 'flicker' }) },
  { id: 'firkant', icon: '🟦', text: 'Firkant-vejret', box: true, intro: 'Følg prikken rundt om firkanten.',
    phases: reps(3, [
      { icon: '⬆️', text: 'Ånd ind', say: 'Ånd ind', secs: 4, box: 1 },
      { icon: '✋', text: 'Hold', say: 'Hold', secs: 3, box: 2 },
      { icon: '⬇️', text: 'Pust ud', say: 'Pust ud', secs: 4, box: 3 },
      { icon: '✋', text: 'Hold', say: 'Hold', secs: 3, box: 0 },
    ]) },
  { id: 'citron', icon: '🍋', text: 'Klemme citronen', intro: 'Lad som om du har en citron i hver hånd.',
    phases: reps(3, [
      { icon: '🍋', text: 'Klem citronen hårdt!', say: 'Klem citronen hårdt', secs: 5, scale: 0.7, anim: 'squeeze', count: true },
      { icon: '🖐️', text: 'Slip – bløde hænder', say: 'Slip. Mærk dine bløde hænder', secs: 5, scale: 1.2 },
    ]) },
  { id: 'vaeg', icon: '🧱', text: 'Skubbe til væggen', intro: 'Stil dig ved en væg. Sæt begge hænder på den.',
    phases: reps(2, [
      { icon: '🧱', text: 'Skub alt hvad du kan!', say: 'Skub til væggen. Alt hvad du kan', secs: 10, anim: 'push', count: true },
      { icon: '😮‍💨', text: 'Slap af og pust ud', say: 'Slap af, og pust ud', secs: 6, scale: 0.9 },
    ]) },
  { id: 'ryst', icon: '💃', text: 'Ryste det af', intro: 'Ryst hele kroppen. Så står vi stille som en statue.',
    phases: reps(2, [
      { icon: '💃', text: 'Ryst hele kroppen!', say: 'Ryst hele kroppen', secs: 12, anim: 'shake', count: true },
      { icon: '🗿', text: 'Stå stille som en statue', say: 'Frys! Stå helt stille som en statue', secs: 7, count: true },
    ]).concat([{ icon: '😌', text: 'Træk vejret dybt', say: 'Træk vejret dybt ind. Og pust ud', secs: 6, scale: 1.3 }]) },
  { id: 'skildpadde', icon: '🐢', text: 'Skildpadden', intro: 'Skildpadden går ind i sit skjold, når den har brug for ro.',
    phases: [
      { icon: '🐢', text: 'Kram dig selv – gå ind i skjoldet', say: 'Kram dig selv. Gå ind i dit skjold', secs: 5, scale: 0.7 },
    ].concat(breath(3, { icon: '🐢', text: 'Træk vejret ind', say: 'Ind', secs: 4, scale: 0.85 }, { icon: '🐢', text: 'Pust ud', say: 'Ud', secs: 5, scale: 0.7 }),
      [{ icon: '🐢', text: 'Kom langsomt ud igen', say: 'Kom langsomt ud igen. Du er rolig', secs: 5, scale: 1.4 }]) },
  { id: 'tael', icon: '🔢', text: 'Tælle til 10', intro: 'Vi tæller langsomt til ti. Træk vejret imens.',
    phases: Array.from({ length: 10 }, (_, i) => ({ icon: String(i + 1), num: true, text: 'Tæl langsomt', say: String(i + 1), secs: 2, scale: 1 + i * 0.04 })) },
  { id: 'sanser', icon: '👀', text: 'Se, røre, høre', senses: true, intro: 'Kig dig omkring. Tryk, hver gang du finder noget.' },
  { id: 'tak', icon: '💛', text: 'Tre gode ting', senses: true, steps: [{ icon: '💛', text: 'ting du er glad for', n: 3 }], intro: 'Tænk på noget, du er glad for. Sig det højt, og tryk.' },
  { id: 'dans', icon: '🕺', text: 'Glædesdans', intro: 'Vi danser en glædesdans!',
    phases: reps(2, [
      { icon: '🕺', text: 'Dans en glædesdans!', say: 'Dans en glædesdans', secs: 12, anim: 'shake', count: true },
      { icon: '🙌', text: 'Arme op – hurra!', say: 'Arme helt op. Hurra!', secs: 4, scale: 1.5 },
    ]).concat([{ icon: '😊', text: 'Træk vejret og smil', say: 'Træk vejret dybt ind. Og smil', secs: 5, scale: 1.3 }]) },
  { id: 'superhelt', icon: '🦸', text: 'Superhelte-stillingen', intro: 'Stå som en superhelt. Du er stærk og stolt.',
    phases: [
      { icon: '🦸', text: 'Hænderne i siden – brystet frem', say: 'Stå som en superhelt. Hænderne i siden, og brystet frem', secs: 8, scale: 1.3, count: true },
      { icon: '😊', text: 'Sig: Det klarede jeg!', say: 'Sig højt: Det klarede jeg!', secs: 5, scale: 1.5 },
      { icon: '🦸', text: 'Træk vejret dybt', say: 'Træk vejret dybt ind. Og pust ud', secs: 6, scale: 1.2 },
    ] },
  { id: 'fortael', icon: '💬', text: 'Fortælle en voksen', card: 'Fortæl en voksen, hvorfor du har det godt. Glæde bliver større, når man deler den.' },
  { id: 'highfive', icon: '🙌', text: 'High five', card: 'Giv en voksen en stor high five – eller et glædes-kram!' },
  { id: 'vand', icon: '💧', text: 'Drikke koldt vand', card: 'Drik et glas koldt vand. Små tår.' },
  { id: 'kram', icon: '🤗', text: 'Få et kram', card: 'Få et stort kram af en voksen – eller kram din bamse.' },
  { id: 'hule', icon: '🏕️', text: 'Mit rolige sted', card: 'Gå hen til dit rolige sted. Tag en pude eller et tæppe med.' },
  { id: 'tegn', icon: '🎨', text: 'Farvelægge', game: 'farvelaeg' },
  { id: 'raket', icon: '🚀', text: 'Rolig-raketten', game: 'raket' },
];
const CALM_SENSES = [
  { icon: '👀', text: 'ting du kan se', n: 5 },
  { icon: '✋', text: 'ting du kan røre ved', n: 4 },
  { icon: '👂', text: 'lyde du kan høre', n: 3 },
];
const CALM_DAILY_STARS = 3;

const calmCfg = () => state.calm;
const calmIdea = id => CALM_IDEAS.find(x => x.id === id);
const calmFeeling = id => CALM_FEELINGS.find(x => x.id === id);
const calmIdeaOn = x => !calmCfg().off.includes(x.id) && (!x.game || isEnabled(x.game));
const calmIdeas = () => CALM_IDEAS.filter(calmIdeaOn);

/* Timere ryddes, når man forlader skærmen (go() kalder calmLeave). */
let calmTimers = [];
function calmLeave() { calmTimers.forEach(clearTimeout); calmTimers = []; }
const calmLater = (fn, ms) => { calmTimers.push(setTimeout(fn, ms)); };

/* ---------- Forsiden: flise i menuen ---------- */
function calmTileHTML() {
  if (!calmCfg().enabled) return '';
  return `<button class="tile tile-calm" id="calmTile" style="--c:#DDF3E4">
    <span class="t-icon">🫧</span><span class="t-label">Ro på</span><span class="t-sub">Hvordan har jeg det?</span>
  </button>`;
}
function bindCalmHome() {
  if ($('#calmTile')) $('#calmTile').onclick = () => { sfx('tap'); go('calm'); };
}

/* ---------- 1. Hvordan har du det? ---------- */
SCREENS.calm = () => {
  app().innerHTML = `<div class="screen calm">${topbar({ back: true })}
    <h1 class="screen-h">🫧 Hvordan har du det?</h1>
    ${[[true, '☀️ Jeg har det godt'], [false, '🌧️ Jeg har store følelser']].map(([good, h]) => `<h2 class="cm-gh">${h}</h2>
    <div class="cm-feel ${good ? 'good' : ''}">${CALM_FEELINGS.filter(f => !!f.good === good).map(f => `<button class="cm-f" data-feel="${f.id}"><span class="cm-face">${f.icon}</span><span>${f.text}</span></button>`).join('')}</div>`).join('')}
    <div class="center"><button class="btn soft" id="calmAll">💡 Alle ideer</button></div>
  </div>`;
  $$('[data-feel]').forEach(b => { b.onclick = () => { sfx('tap'); go('calmPick', b.dataset.feel); }; });
  $('#calmAll').onclick = () => { sfx('tap'); go('calmPick', ''); };
  say('Hvordan har du det?');
};

/* ---------- 2. Hvad vil du prøve? ---------- */
SCREENS.calmPick = (fid, showAll) => {
  const f = calmFeeling(fid);
  if (f) {
    const d = day();
    if (!showAll && current.arg === fid && !current.logged) {
      d.feel = d.feel || {};
      d.feel[f.id] = (d.feel[f.id] || 0) + 1;
      current.logged = true;
      save();
    }
  }
  const all = calmIdeas();
  const tops = f ? f.ideas.map(calmIdea).filter(x => x && calmIdeaOn(x)) : [];
  const list = f && !showAll && tops.length ? tops : all;
  const btn = x => `<button class="tr-q" data-idea="${x.id}">${picto(x.icon, x.text)}</button>`;
  app().innerHTML = `<div class="screen calm">${topbar({ back: true })}
    ${f ? `<section class="card cm-ok">${picto(f.icon, '', 'md')}<p class="big-line">${esc(f.ok)}</p></section>` : ''}
    <h1 class="screen-h">Hvad vil du prøve?</h1>
    <div class="tr-grid">${list.map(btn).join('')}</div>
    <div class="center end-actions">
      ${f && f.good ? `<button class="btn primary" id="calmJust">💛 Jeg ville bare fortælle det</button>` : ''}
      ${list !== all ? `<button class="btn soft" id="calmMore">💡 Flere ideer</button>` : ''}
      <button class="btn soft" id="calmBack">⬅ Tilbage</button>
    </div>
  </div>`;
  $$('[data-idea]').forEach(b => { b.onclick = () => { sfx('tap'); startIdea(b.dataset.idea, fid); }; });
  if ($('#calmJust')) $('#calmJust').onclick = () => { sfx('tap'); calmGood({ f: fid }, false); };
  if ($('#calmMore')) $('#calmMore').onclick = () => { sfx('tap'); SCREENS.calmPick(fid, true); window.scrollTo(0, 0); };
  $('#calmBack').onclick = () => go('calm');
  if (!showAll) say((f ? f.ok + ' ' : '') + 'Hvad vil du prøve?');
};

function startIdea(id, fid) {
  const x = calmIdea(id);
  if (!x) return;
  if (x.game) return openGame(x.game);
  go('calmDo', { id, f: fid });
}

/* ---------- 3. Øvelsen ---------- */
SCREENS.calmDo = arg => {
  const x = calmIdea(arg.id);
  if (!x) return go('calm');
  const head = `<div class="tg-top">
      <button class="icon-btn" id="cmBack" aria-label="Tilbage">⬅</button>
      <button class="icon-btn" data-act="home" aria-label="Hjem">🏠</button>
    </div>
    <div class="tg-label">${x.icon} ${esc(x.text)}</div>`;
  const back = () => go('calmPick', arg.f || '');
  const f = calmFeeling(arg.f);
  const finish = () => (f && f.good ? calmGood(arg, true) : go('calmCheck', arg));

  if (x.card) {
    app().innerHTML = `<div class="screen tg cm-do">${head}
      ${picto(x.icon, '', 'xl tg-main')}
      <p class="cm-text">${esc(x.card)}</p>
      <button class="btn primary big tg-done" id="cmDone">✓ Færdig</button>
    </div>`;
    $('#cmBack').onclick = back;
    $('#cmDone').onclick = () => { sfx('good'); finish(); };
    say(x.card);
    return;
  }

  if (x.senses) {
    const steps = x.steps || CALM_SENSES;
    let si = 0, got = 0;
    app().innerHTML = `<div class="screen tg cm-do">${head}
      <div class="cm-sense" id="cmSense"></div>
    </div>`;
    $('#cmBack').onclick = back;
    const draw = () => {
      const s = steps[si];
      $('#cmSense').innerHTML = `
        <div class="cm-text">Find <b>${s.n}</b> ${s.text}</div>
        <button class="cm-tap" id="cmTap" aria-label="Jeg fandt én">${s.icon}</button>
        <div class="cm-dots">${Array.from({ length: s.n }, (_, i) => `<span class="${i < got ? 'on' : ''}"></span>`).join('')}</div>
        <div class="cm-steps">${steps.length < 2 ? '' : steps.map((z, i) => `<span class="${i < si ? 'done' : i === si ? 'now' : ''}">${z.icon} ${z.n}</span>`).join('')}</div>`;
      $('#cmTap').onclick = () => {
        got++; sfx('tap');
        if (got >= s.n) {
          sfx('good'); si++; got = 0;
          if (si >= steps.length) return finish();
          draw(); say(`Godt! Find nu ${steps[si].n} ${steps[si].text}.`);
        } else draw();
      };
    };
    draw();
    say(x.intro + ` Find ${steps[0].n} ${steps[0].text}.`);
    return;
  }

  /* Guidet øvelse med faser */
  const ph = x.phases;
  app().innerHTML = `<div class="screen tg cm-do">${head}
    <div class="cm-stage ${x.box ? 'cm-boxwrap' : ''}">
      ${x.box ? `<div class="cm-box"><span class="cm-dot" id="cmDot"></span></div>` : ''}
      <div class="cm-big" id="cmBig"><span id="cmIcon">${x.icon}</span></div>
    </div>
    <div class="cm-text" id="cmText">${esc(x.intro)}</div>
    <div class="cm-count" id="cmCount"></div>
    <div class="cm-prog"><i id="cmBar"></i></div>
    <button class="btn soft" id="cmSkip">⏭ Jeg er færdig</button>
  </div>`;
  $('#cmBack').onclick = back;
  $('#cmSkip').onclick = finish;
  say(x.intro);
  const big = $('#cmBig'), icon = $('#cmIcon'), text = $('#cmText'), cnt = $('#cmCount'), bar = $('#cmBar'), dot = $('#cmDot');
  const total = ph.reduce((a, p) => a + p.secs, 0);
  let used = 0;
  const run = i => {
    if (!$('#cmBig')) return;
    if (i >= ph.length) { sfx('win'); return calmLater(finish, 900); }
    const p = ph[i];
    icon.textContent = p.icon;
    icon.className = p.anim ? 'a-' + p.anim : '';
    big.className = 'cm-big' + (p.num ? ' num' : '');
    // 'important', så den rolige vækst også virker med "reducer bevægelse" slået til.
    const dur = el => el.style.setProperty('transition-duration', p.secs + 's', 'important');
    dur(big);
    big.style.transform = `scale(${p.scale || 1})`;
    if (dot && p.box !== undefined) { dur(dot); dot.className = 'cm-dot c' + p.box; }
    text.textContent = p.text;
    say(p.say);
    if (/^(træk|ånd|ind|dufte)/i.test(p.say)) sfx('breathIn'); else if (/^(pust|ud)/i.test(p.say)) sfx('breathOut');
    dur(bar);
    used += p.secs;
    bar.style.width = (used / total * 100) + '%';
    let left = p.secs;
    const tick = () => {
      if (!$('#cmBig')) return;
      cnt.textContent = p.count && left > 0 ? left : '';
      if (left-- > 0) calmLater(tick, 1000);
    };
    tick();
    calmLater(() => run(i + 1), p.secs * 1000);
  };
  calmLater(() => run(0), 3200);
};

/* ---------- 4. Hvordan har du det nu? ---------- */
SCREENS.calmCheck = arg => {
  const x = calmIdea(arg.id);
  app().innerHTML = `<div class="screen calm">${topbar({ back: true })}
    <div class="card end-card">
      <div class="end-icon">${x ? x.icon : '🫧'}</div>
      <h1>Hvordan har du det nu?</h1>
      <div class="cm-temp">
        <button class="cm-t g" data-t="g"><span>🟢</span>Rolig</button>
        <button class="cm-t y" data-t="y"><span>🟡</span>Lidt bedre</button>
        <button class="cm-t r" data-t="r"><span>🔴</span>Stadig stor</button>
      </div>
    </div>
  </div>`;
  $$('[data-t]').forEach(b => { b.onclick = () => { sfx('tap'); calmResult(arg, b.dataset.t); }; });
  say('Godt gået. Hvordan har du det nu?');
};

function calmResult(arg, t) {
  const d = day(), c = calmCfg(), st = state.stats;
  d.calms = (d.calms || 0) + 1;
  d.calmRes = d.calmRes || { g: 0, y: 0, r: 0 };
  d.calmRes[t]++;
  st.records.total_calms = (st.records.total_calms || 0) + 1;
  st.calmHelp = st.calmHelp || {};
  if (t !== 'r') st.calmHelp[arg.id] = (st.calmHelp[arg.id] || 0) + (t === 'g' ? 2 : 1);
  const stars = c.bonus && d.calms <= CALM_DAILY_STARS ? c.bonus : 0;
  if (stars) addPoints(stars);
  save();
  const others = calmIdeas().filter(x => x.id !== arg.id && !x.game);
  const f = calmFeeling(arg.f);
  const next = (f ? f.ideas.map(calmIdea).filter(x => x && x.id !== arg.id && calmIdeaOn(x)) : []).concat(shuffle(others)).filter((x, i, a) => a.indexOf(x) === i).slice(0, 3);
  const nextBtns = `<div class="tr-grid small">${next.map(x => `<button class="tr-q" data-idea="${x.id}">${picto(x.icon, x.text, 'sm')}</button>`).join('')}</div>`;
  let body, line;
  if (t === 'g') {
    sfx('win');
    line = 'Flot! Du fik ro på kroppen. Det var rigtig godt klaret.';
    body = `<div class="floaters" aria-hidden="true">${['💛', '✨', '🫧', '💛', '✨', '🫧'].map((e, i) => `<span style="left:${8 + i * 16}%;animation-delay:${i * 0.8}s">${e}</span>`).join('')}</div>
      <div class="dance">${avatarHTML(state.profile, 'md')}</div>
      <h1>Du fik ro på! 💛</h1>
      <p class="big-line">Det var rigtig godt klaret.</p>
      ${stars ? `<div class="total">+${stars} ⭐</div>` : ''}
      <p class="cm-tip">💬 Vil du fortælle en voksen, hvad der skete?</p>
      <div class="end-actions"><button class="btn primary big" data-act="home">🏠 Hjem</button></div>`;
  } else if (t === 'y') {
    sfx('good');
    line = 'Godt! Lidt bedre er også fint. Vil du prøve én til?';
    body = `<h1>Lidt bedre 🌱</h1>
      <p class="big-line">Godt! Vil du prøve én til?</p>
      ${stars ? `<div class="total">+${stars} ⭐</div>` : ''}
      ${nextBtns}
      <div class="end-actions"><button class="btn soft big" data-act="home">🏠 Hjem</button></div>`;
  } else {
    line = 'Det er okay. Store følelser tager tid. Find en voksen, du kan få et kram af. Eller prøv noget andet.';
    body = `<h1>Det er okay 💛</h1>
      <p class="big-line">Store følelser tager tid.</p>
      <div class="cm-adult">${picto('🤗', 'Find en voksen', 'md')}</div>
      ${nextBtns}
      <div class="end-actions"><button class="btn soft big" data-act="home">🏠 Hjem</button></div>`;
  }
  app().innerHTML = `<div class="screen calm"><div class="card end-card">${body}</div></div>`;
  $$('[data-idea]').forEach(b => { b.onclick = () => { sfx('tap'); startIdea(b.dataset.idea, arg.f); }; });
  say(line);
}

/* ---------- 4b. Gode følelser: en lille fejring ---------- */
function calmGood(arg, didIdea) {
  const d = day(), c = calmCfg(), st = state.stats;
  let stars = 0;
  if (didIdea) {
    d.calms = (d.calms || 0) + 1;
    st.records.total_calms = (st.records.total_calms || 0) + 1;
    stars = c.bonus && d.calms <= CALM_DAILY_STARS ? c.bonus : 0;
    if (stars) addPoints(stars);
    save();
  }
  const f = calmFeeling(arg.f);
  sfx('win');
  const h = didIdea ? 'Godt gået!' : 'Tak, fordi du fortalte det!';
  const line = f && f.id === 'stolt' ? 'Du må være rigtig stolt af dig selv.' : 'Det er dejligt at have det godt.';
  app().innerHTML = `<div class="screen calm"><div class="card end-card">
    <div class="floaters" aria-hidden="true">${['☀️', '💛', '✨', '😊', '💛', '✨'].map((e, i) => `<span style="left:${8 + i * 16}%;animation-delay:${i * 0.8}s">${e}</span>`).join('')}</div>
    <div class="dance">${avatarHTML(state.profile, 'md')}</div>
    <h1>${h} 💛</h1>
    <p class="big-line">${line}</p>
    ${stars ? `<div class="total">+${stars} ⭐</div>` : ''}
    <div class="end-actions">
      <button class="btn soft big" id="cmAgain">🔁 Én til</button>
      <button class="btn primary big" data-act="home">🏠 Hjem</button>
    </div>
  </div></div>`;
  $('#cmAgain').onclick = () => { sfx('tap'); SCREENS.calmPick(arg.f || '', true); window.scrollTo(0, 0); };
  say(h + ' ' + line);
}

/* ---------- Forældreområde ---------- */
const CALM_TIPS = [
  ['🧊', 'Rolig voksen først', 'Barnet låner din ro. Sænk stemmen, gå ned i øjenhøjde, og træk selv vejret langsomt og synligt.'],
  ['🤐', 'Få ord i det røde felt', 'Når følelsen er stor, kan hjernen ikke tænke og forhandle. Brug korte sætninger – snakken kommer bagefter.'],
  ['💬', 'Sæt ord på følelsen', '“Du er sur, fordi legen sluttede. Det giver mening.” Følelsen er altid okay – det er handlingen, der kan være forkert.'],
  ['✌️', 'Giv to valg', '“Vil du skubbe til væggen eller klemme citronen?” To valg giver kontrol uden at overvælde.'],
  ['🌱', 'Øv når hun er glad', 'Øvelserne virker bedst, hvis de er kendte. Lav en øvelse sammen på gode dage (der er en mission til det).'],
  ['🏕️', 'Lav et roligt sted', 'Et fast hjørne med pude, tæppe og bamse. Det er ikke en straf, men et sted, hun selv kan vælge.'],
  ['🛟', 'Tryghed før alt', 'Fjern farlige ting og giv plads, hvis hun ikke vil røres. Bliv i nærheden, så hun ved, du er der.'],
  ['🔁', 'Bagefter: kort og venligt', 'Hvad skete der? Hvad hjalp? Ros at hun fik ro på. Gentag hvad I kan gøre næste gang – ingen skældud for følelsen.'],
];

function calmSettingsHTML() {
  const c = calmCfg(), help = state.stats.calmHelp || {};
  const feel = {}, res = { g: 0, y: 0, r: 0 };
  for (let i = 0; i < 7; i++) {
    const dt = new Date(); dt.setDate(dt.getDate() - i);
    const v = state.days[dateKey(dt)];
    if (!v) continue;
    for (const k in v.feel || {}) feel[k] = (feel[k] || 0) + v.feel[k];
    if (v.calmRes) for (const k in res) res[k] += v.calmRes[k] || 0;
  }
  const feelLine = good => CALM_FEELINGS.filter(f => !!f.good === good && feel[f.id]).map(f => `${f.icon} ${f.text}: <b>${feel[f.id]}</b>`).join(' · ');
  const feelTxt = [feelLine(true), feelLine(false)].filter(Boolean).join('<br>');
  const best = Object.keys(help).filter(calmIdea).sort((a, b) => help[b] - help[a]).slice(0, 3).map(id => `${calmIdea(id).icon} ${calmIdea(id).text}`).join(', ');
  return `<section class="card" id="cmSettings"><h2>🫧 Ro på – store følelser</h2>
    <p class="note">Når barnet er sur, ked af det eller “vild i kroppen”, kan I åbne <b>Ro på</b> fra forsiden. Hun vælger et ansigt, får følelsen anerkendt og vælger en rolig øvelse med stort billede, oplæsning og nedtælling. Til sidst: “Hvordan har du det nu?” 🟢 🟡 🔴.<br>Hun kan også vælge en god følelse (glad, stolt, rolig, glæder mig). Så får hun glade aktiviteter og en lille fejring – og I får også et billede af de gode dage.</p>
    <div class="set-row"><label class="sr-label"><input type="checkbox" class="toggle" id="cmOn" ${c.enabled ? 'checked' : ''}> Vis “Ro på” på forsiden</label></div>
    <div class="opt-title">Øvelser (tryk for at slå til/fra)</div>
    <div class="tr-choose">${CALM_IDEAS.map(x => { const on = !c.off.includes(x.id); return `<button class="tr-c ${on ? 'on' : ''}" data-cmi="${x.id}" aria-pressed="${on}">${picto(x.icon, x.text, 'sm')}</button>`; }).join('')}</div>
    <div class="set-row"><span>Stjerner efter en øvelse</span><select id="cmBonus">${[0, 1, 2, 3].map(v => `<option value="${v}" ${v === c.bonus ? 'selected' : ''}>${v ? v + ' ⭐' : 'Ingen'}</option>`).join('')}</select></div>
    <p class="note">Stjerner gives højst ${CALM_DAILY_STARS} gange om dagen – for at øve, ikke for at være sur.</p>
    <div class="opt-title">Seneste 7 dage</div>
    <p class="note">${feelTxt || 'Ingen følelser registreret endnu.'}${res.g + res.y + res.r ? `<br>Efter øvelsen: 🟢 ${res.g} · 🟡 ${res.y} · 🔴 ${res.r}` : ''}${best ? `<br>Det hjælper mest: <b>${best}</b>` : ''}</p>
    <details class="cm-details"><summary>💡 Tips til voksne: sådan hjælper du hende ned i arousal</summary>
      <div class="cm-tips">${CALM_TIPS.map(([i, h, t]) => `<div class="cm-tipc"><span class="cm-ti">${i}</span><div><b>${h}</b><p>${t}</p></div></div>`).join('')}</div>
      <p class="note">Er udbruddene meget hyppige eller voldsomme, så tal med egen læge, sundhedsplejersken eller PPR – I behøver ikke stå alene med det.</p>
    </details>
  </section>`;
}

function bindCalmSettings() {
  const box = $('#cmSettings');
  if (!box) return;
  const c = calmCfg();
  $('#cmOn').onchange = e => { c.enabled = e.target.checked; save(); };
  $('#cmBonus').onchange = e => { c.bonus = +e.target.value; save(); };
  $$('[data-cmi]', box).forEach(b => {
    b.onclick = () => {
      const id = b.dataset.cmi;
      c.off = c.off.includes(id) ? c.off.filter(x => x !== id) : c.off.concat(id);
      save();
      const on = !c.off.includes(id);
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
    };
  });
}
