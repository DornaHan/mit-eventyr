'use strict';
/* =========================================================
   Minispil
   Hvert spil får et "api" med: level, stage, instr, progress,
   good, oops, metric, record, wait (pause-sikker), done.
   ========================================================= */

const GAME_IMPL = {};

/* Små visuelle forklaringer på intro-skærmen */
const DEMOS = {
  memory: `<div class="demo-mem"><div class="dcard"><div class="f">🐶</div>⭐</div><div class="dcard d2"><div class="f">🐶</div>⭐</div><div class="dcard">⭐</div></div>`,
  fokus: `<div class="demo-row"><span>🍎</span><span class="hl">🐞</span><span>⭐</span><span class="hl d2">🐞</span><span>🎈</span></div>`,
  stopgo: `<div class="demo-sg"><div class="sg-mini go">🐸<b>Tryk!</b></div><div class="sg-mini stop">🦉<b>Vent</b></div></div>`,
  forskel: `<div class="demo-fd"><div class="fd-mini">🌳🌻🐞</div><div class="fd-mini">🌳<span class="ring">🌷</span>🐞</div></div>`,
  monster: `<div class="demo-row"><span>🔴</span><span>🔵</span><span>🔴</span><span>🔵</span><span class="hl">🔴</span></div>`,
  raket: `<div class="demo-rk"><span class="rk-demo">🚀</span><span class="rk-cap">⬆️ ind · ⬇️ ud</span></div>`,
  puslespil: `<div class="demo-pz"><span>🌳</span><span>☀️</span><span>🏡</span><span class="pzd-move">🐶</span></div>`,
  fiskeri: `<div class="demo-fi"><span class="fi-dline"></span><span class="fi-dfish">🐠</span><span class="fi-dboot">👢</span></div>`,
};

/* ---------------------------------------------------------
   A. Hukommelsesdetektiven
   --------------------------------------------------------- */
GAME_IMPL.memory = api => {
  const plan = { let: [2, 3], mellem: [3, 5], svaer: [6, 8], ekspert: [8, 10, 12], mester: [10, 12, 15] }[api.level];   // par pr. runde – stiger gradvist
  const peek = { let: 2200, mellem: 1400 }[api.level] || 0;                // hjælp: kig på kortene først
  const back = { ekspert: 900, mester: 700 }[api.level] || 1200;          // hvor længe forkerte kort vises
  // Mester: kortene bytter plads efter et par fejl i træk – så skal man huske igen.
  const swapAfter = api.level === 'mester' ? 3 : 0;
  const POOL = ['🐶', '🐱', '🐰', '🦊', '🐻', '🐼', '🐸', '🐵', '🦁', '🐯', '🐨', '🐷', '🐮', '🐔', '🦄', '🐙'];
  const total = plan.reduce((a, b) => a + b, 0);
  let round = 0, foundTotal = 0;
  api.progress(0, total);

  function startRound() {
    const n = plan[round];
    const faces = sample(POOL, n);
    const cards = shuffle([...faces, ...faces]);
    const cols = cards.length <= 4 ? 2 : cards.length <= 6 ? 3 : cards.length <= 16 ? 4 : cards.length <= 20 ? 5 : 6;
    api.stage.innerHTML = `<div class="mem-grid" style="--cols:${cols}">${cards.map((f, i) =>
      `<button class="mem-card" data-i="${i}" aria-label="Kort ${i + 1}"><span class="face back">⭐</span><span class="face front">${f}</span></button>`).join('')}</div>`;
    const els = $$('.mem-card', api.stage);
    let open = [], found = 0, lock = false, misses = 0;

    if (peek) {
      lock = true;
      els.forEach(e => e.classList.add('flip'));
      api.instr('Kig godt på kortene 👀', 'Kig godt på kortene.');
      api.wait(peek, () => {
        els.forEach(e => e.classList.remove('flip'));
        lock = false;
        api.instr('Find to ens kort 🃏', 'Find to, der er ens.');
      });
    } else api.instr('Find to ens kort 🃏', round === 0 ? 'Find to, der er ens.' : '');

    els.forEach(el => el.addEventListener('click', () => {
      if (lock || el.classList.contains('flip')) return;
      el.classList.add('flip'); api.sfx('flip'); open.push(el);
      if (open.length < 2) return;
      lock = true;
      const [a, b] = open;
      if (cards[a.dataset.i] === cards[b.dataset.i]) {
        api.wait(400, () => {
          a.classList.add('matched'); b.classList.add('matched');
          open = []; lock = false; found++; foundTotal++; misses = 0;
          api.metric('pairs'); api.progress(foundTotal, total); api.good();
          if (found === n) {
            api.record('maxPairsRound', n);
            round++;
            api.wait(1000, () => (round < plan.length ? startRound() : api.done()));
          }
        });
      } else {
        api.oops(pick(['Næsten! Husk hvor de var 💛', 'Godt forsøg! Prøv igen', 'De var ikke ens – prøv igen 😊']));
        misses++;
        api.wait(back, () => {
          a.classList.remove('flip'); b.classList.remove('flip'); open = []; lock = false;
          if (swapAfter && misses >= swapAfter) { misses = 0; swapTwo(); }
        });
      }
    }));

    // Byt to skjulte kort (kun Mester). Kortene ryster, så man kan se, at noget er flyttet.
    function swapTwo() {
      const hidden = els.filter(e => !e.classList.contains('matched') && !e.classList.contains('flip'));
      if (hidden.length < 4) return;
      const [x, y] = sample(hidden, 2), i = +x.dataset.i, j = +y.dataset.i;
      [cards[i], cards[j]] = [cards[j], cards[i]];
      $('.front', x).textContent = cards[i]; $('.front', y).textContent = cards[j];
      [x, y].forEach(e => { e.classList.remove('wiggle'); void e.offsetWidth; e.classList.add('wiggle'); });
      api.bubble('Hov! To kort byttede plads 🔀');
    }
  }
  startRound();
};

/* ---------------------------------------------------------
   B. Fokusmissionen (selektiv opmærksomhed)
   --------------------------------------------------------- */
GAME_IMPL.fokus = api => {
  const SETS = [
    { t: '🐞', near: ['🐝', '🦋', '🐛', '🐜'] },
    { t: '🐶', near: ['🐱', '🐰', '🦊', '🐻'] },
    { t: '🍓', near: ['🍒', '🍎', '🍅', '🍑'] },
    { t: '🚗', near: ['🚕', '🚙', '🚌', '🚓'] },
    { t: '🌻', near: ['🌼', '🌸', '🌷', '🌺'] },
    { t: '🐟', near: ['🐠', '🐡', '🐬', '🐳'] },
    { t: '🐥', near: ['🐤', '🐔', '🦆', '🐦'] },
  ];
  const FAR = ['⭐', '🎈', '🍎', '🌙', '🏠', '⚽', '🌈', '🍦', '☁️', '🎁', '🚲', '🌳', '🧸', '🍪'];
  const cfg = {
    let: { cells: [6, 9, 9], tg: [2, 2, 3], mode: 'far' },
    mellem: { cells: [9, 12, 12], tg: [3, 3, 4], mode: 'mix' },
    svaer: { cells: [12, 16, 20], tg: [3, 4, 5], mode: 'near' },
  }[api.level];
  const total = cfg.tg.reduce((a, b) => a + b, 0);
  const sets = sample(SETS, 3);
  let round = 0, doneAll = 0;
  api.progress(0, total);

  function startRound() {
    const set = sets[round], n = cfg.cells[round], k = cfg.tg[round];
    let pool = cfg.mode === 'far' ? FAR : cfg.mode === 'near' ? set.near : [...sample(set.near, 2), ...sample(FAR, 4)];
    pool = pool.filter(x => x !== set.t);
    const items = shuffle([...Array(k).fill(set.t), ...Array.from({ length: n - k }, () => pick(pool))]);
    const cols = n <= 9 ? 3 : n <= 16 ? 4 : 5;
    let got = 0;
    const counter = () => `<span class="count">${'●'.repeat(got)}${'○'.repeat(k - got)}</span>`;
    const setInstr = sp => api.instr(`Find alle <span class="big-emoji">${set.t}</span> ${counter()}`, sp);
    setInstr(round === 0 ? 'Find alle dem, der ligner den her.' : 'Find dem her.');
    api.stage.innerHTML = `<div class="fk-grid" style="--cols:${cols}">${items.map((e, i) => `<button class="fk-cell" data-i="${i}">${e}</button>`).join('')}</div>`;

    $$('.fk-cell', api.stage).forEach(el => el.addEventListener('click', () => {
      if (el.classList.contains('got')) return;
      if (items[el.dataset.i] === set.t) {
        el.classList.add('got'); got++; doneAll++;
        api.metric('found'); api.progress(doneAll, total); api.good();
        setInstr('');
        if (got === k) { round++; api.wait(900, () => (round < sets.length ? startRound() : api.done())); }
      } else {
        el.classList.remove('wiggle'); void el.offsetWidth; el.classList.add('wiggle');
        api.oops('Kig efter ' + set.t);
      }
    }));
  }
  startRound();
};

/* ---------------------------------------------------------
   C. Stop og gå (impulskontrol)
   🐸 = tryk · 🦉 = vent. Ingen tidspres på Let/Mellem.
   --------------------------------------------------------- */
GAME_IMPL.stopgo = api => {
  const cfg = {
    let: { n: 8, stops: 2, turns: 0, stopMs: 2600, goMs: 0, gap: [1300, 2100] },
    mellem: { n: 10, stops: 4, turns: 0, stopMs: 2400, goMs: 0, gap: [1100, 1900] },
    svaer: { n: 12, stops: 3, turns: 3, stopMs: 2200, goMs: 3500, gap: [900, 1700] },
  }[api.level];

  // rækkefølge: start med frøen, aldrig tre "vent" i træk
  const base = [...Array(cfg.stops).fill('stop'), ...Array(cfg.turns).fill('turn'), ...Array(cfg.n - cfg.stops - cfg.turns).fill('go')];
  const bad = q => q[0] !== 'go' || q.some((x, i) => i > 1 && x !== 'go' && q[i - 1] !== 'go' && q[i - 2] !== 'go');
  let seq = shuffle(base);
  for (let tries = 0; bad(seq) && tries < 300; tries++) seq = shuffle(base);

  api.stage.innerHTML = `<div class="sg-wrap">
    <div class="sg-legend"><span>🐸 = 👆 tryk</span><span>🦉 = ✋ vent</span></div>
    <button class="sg-pad idle" id="pad"><span class="sg-emoji">☁️</span><span class="sg-label">Klar...</span></button>
    ${cfg.turns ? '<p class="sg-tip">Tip: Uglen kan blive til en frø 😉</p>' : ''}
  </div>`;
  const pad = $('#pad');
  let i = 0, st = 'idle', t = null;
  const setPad = (cls, emo, label) => { pad.className = 'sg-pad ' + cls; pad.innerHTML = `<span class="sg-emoji">${emo}</span><span class="sg-label">${label}</span>`; };

  function next() {
    api.cancel(t); t = null;
    i++; api.progress(i, cfg.n);
    if (i >= cfg.n) { st = 'end'; api.wait(700, () => api.done()); return; }
    st = 'idle'; setPad('idle', '☁️', 'Klar...');
    t = api.wait(cfg.gap[0] + rnd(cfg.gap[1] - cfg.gap[0]), () => show(seq[i]));
  }
  function show(type) {
    if (type === 'go') {
      st = 'go'; setPad('go', '🐸', 'Tryk!');
      if (cfg.goMs) t = api.wait(cfg.goMs, () => { api.bubble('Den smuttede – helt okay 🙂'); next(); });
    } else if (type === 'stop') {
      st = 'stop'; setPad('stop', '🦉', 'Vent...');
      t = api.wait(cfg.stopMs, () => { api.metric('waits'); api.good('Flot ventet! ✋'); next(); });
    } else {
      st = 'stop'; setPad('stop', '🦉', 'Vent...');
      t = api.wait(1700, () => { api.metric('waits'); show('go'); });
    }
  }
  pad.addEventListener('click', () => {
    if (st === 'go') {
      st = 'busy'; api.cancel(t); t = null;
      setPad('go yes', '🐸', 'Ja!'); api.good(pick(['Godt trykket!', 'Hop! Super!', 'Flot!']));
      api.wait(550, next);
    } else if (st === 'stop') {
      st = 'busy'; api.cancel(t); t = null;
      setPad('stop', '🦉', 'Shh...');
      api.oops(pick(['Hov! Uglen sover – vi venter 😊', 'Næsten! Vent på frøen 🐸']));
      api.wait(1200, next);
    }
  });

  api.instr('Tryk ved 🐸 · Vent ved 🦉', 'Tryk, når du ser frøen. Vent, når du ser uglen.');
  api.progress(0, cfg.n);
  t = api.wait(1800, () => show(seq[0]));
};

/* ---------------------------------------------------------
   D. Mønster-mesteren (logisk tænkning)
   --------------------------------------------------------- */
GAME_IMPL.monster = api => {
  const TH = {
    farver: ['🔴', '🔵', '🟡', '🟢', '🟣', '🟠'],
    former: ['⭐', '🌙', '❤️', '☀️', '🔷', '🍀'],
    dyr: ['🐶', '🐱', '🐰', '🐸', '🐻', '🐥'],
  };
  const cfg = {
    let: { rounds: 5, units: ['AB'], len: 5, opts: 3, themes: ['farver'], mid: false },
    mellem: { rounds: 6, units: ['AB', 'ABC', 'AAB', 'ABB'], len: 6, opts: 3, themes: ['farver', 'former'], mid: false },
    svaer: { rounds: 6, units: ['ABC', 'AABB', 'ABBC', 'ABAC', 'AABC'], len: 8, opts: 4, themes: ['farver', 'former', 'dyr'], mid: true },
  }[api.level];
  let round = 0;
  api.progress(0, cfg.rounds);

  function startRound() {
    const u = pick(cfg.units);
    const letters = [...new Set(u)];
    const theme = TH[pick(cfg.themes)];
    const chosen = sample(theme, letters.length);
    const map = {}; letters.forEach((L, i) => { map[L] = chosen[i]; });
    const len = Math.max(cfg.len, u.length * 2);
    const seq = Array.from({ length: len + 1 }, (_, i) => map[u[i % u.length]]);
    let miss = len;
    if (cfg.mid && Math.random() < 0.5) miss = u.length + rnd(len - u.length);
    const answer = seq[miss];
    let opts = [answer, ...shuffle(chosen.filter(x => x !== answer))];
    opts = shuffle([...opts, ...shuffle(theme.filter(x => !opts.includes(x)))].slice(0, cfg.opts));

    api.stage.innerHTML = `<div class="pt-row" id="ptRow">${seq.map((x, i) =>
      `<span class="pt-cell ${i === miss ? 'missing' : ''} g${Math.floor(i / u.length) % 2}">${i === miss ? '❓' : x}</span>`).join('')}</div>
      <div class="pt-opts">${opts.map(o => `<button class="pt-opt" data-o="${o}">${o}</button>`).join('')}</div>`;
    api.instr(miss === len ? 'Hvad kommer så? 🤔' : 'Hvad mangler? 🤔', round === 0 ? (miss === len ? 'Hvad kommer så?' : 'Hvad mangler?') : '');

    let solved = false;
    $$('.pt-opt', api.stage).forEach(b => {
      b.onclick = () => {
        if (solved || b.disabled) return;
        if (b.dataset.o === answer) {
          solved = true;
          const cell = $$('.pt-cell', api.stage)[miss];
          cell.textContent = answer; cell.classList.remove('missing'); cell.classList.add('solved');
          b.classList.add('right');
          api.metric('patterns'); round++; api.progress(round, cfg.rounds); api.good();
          api.wait(1100, () => (round < cfg.rounds ? startRound() : api.done()));
        } else {
          b.classList.add('nope'); b.disabled = true;
          api.oops('Kig på mønstret igen 👀');
          if (api.level !== 'svaer') $('#ptRow').classList.add('hint');   // hjælp: vis gentagelserne
        }
      };
    });
  }
  startRound();
};

/* ---------------------------------------------------------
   E. Find forskellen
   --------------------------------------------------------- */
GAME_IMPL.forskel = api => {
  const THEMES = {
    eng: { bg: 'fd-eng', items: ['🌻', '🌷', '🦋', '🐝', '🐞', '🍄', '🌳', '🐿️', '🐦', '🍎', '🐌', '🌼'] },
    hav: { bg: 'fd-hav', items: ['🐠', '🐟', '🐙', '🦀', '🐚', '🐬', '🐳', '🦑', '🐡', '🦞', '🐢', '🌊'] },
    rum: { bg: 'fd-rum', items: ['🚀', '🪐', '🌙', '⭐', '👽', '🛸', '☄️', '🌍', '🛰️', '🌟', '👾', '🔭'] },
    leg: { bg: 'fd-leg', items: ['⚽', '🧸', '🎈', '🪁', '🚗', '🎨', '🧩', '🎁', '🏀', '🚂', '🦆', '🥁'] },
  };
  const SIM = { '🍎': '🍏', '🌷': '🌹', '🐠': '🐟', '🐟': '🐠', '⭐': '🌟', '🌟': '⭐', '🚗': '🚙', '🌼': '🌻', '🌻': '🌼', '🐦': '🐤', '🌙': '🌛', '🚀': '🛸', '⚽': '🏀', '🏀': '⚽', '🐝': '🐞', '🐞': '🐝', '🐬': '🐳', '🐳': '🐬', '🧸': '🐻', '🎈': '🎁', '🐙': '🦑', '🦀': '🦞' };
  const SYMMETRIC = ['⭐', '🌟', '🌼', '🌻', '⚽', '🏀', '🌍', '🪐', '🎁'];
  const L = api.level;
  const [cols, rows] = { let: [3, 3], mellem: [4, 3], svaer: [4, 4] }[L];
  const N = cols * rows;
  const cnt = Math.min(state.settings.diffCount || { let: 3, mellem: 4, svaer: 5 }[L], N - 2);
  const types = { let: ['missing', 'swap', 'extra'], mellem: ['missing', 'swap', 'extra', 'big'], svaer: ['missing', 'similar', 'extra', 'big', 'turn'] }[L];
  const rounds = 2, total = cnt * rounds;
  const themes = sample(Object.keys(THEMES), rounds);
  let round = 0, foundTotal = 0;
  api.progress(0, total);

  function startRound() {
    const th = THEMES[themes[round]];
    const filled = Math.max(cnt + 1, Math.round(N * 0.7));
    const idxs = shuffle([...Array(N).keys()]);
    const left = Array(N).fill(null);
    const usable = shuffle(th.items);
    idxs.slice(0, filled).forEach((i, k) => { left[i] = { e: usable[k % usable.length], s: 1, r: 0, dx: rnd(24) - 12, dy: rnd(24) - 12 }; });
    const right = left.map(x => (x ? Object.assign({}, x) : null));
    const filledIdx = shuffle(idxs.slice(0, filled)), emptyIdx = shuffle(idxs.slice(filled));
    const diffs = new Set(), found = new Set();
    let tyList = [];
    while (tyList.length < cnt) tyList = tyList.concat(shuffle(types));

    for (let k = 0; k < cnt; k++) {
      let ty = tyList[k];
      if (ty === 'extra' && emptyIdx.length) {
        const i = emptyIdx.pop();
        right[i] = { e: pick(th.items), s: 1, r: 0, dx: 0, dy: 0 };
        diffs.add(i); continue;
      }
      if (ty === 'extra') ty = 'swap';
      const i = filledIdx.pop();
      if (i === undefined) break;
      const orig = left[i].e;
      if (ty === 'turn' && SYMMETRIC.includes(orig)) ty = 'big';
      if (ty === 'missing') right[i] = null;
      else if (ty === 'swap') right[i].e = pick(th.items.filter(x => x !== orig));
      else if (ty === 'similar') right[i].e = SIM[orig] || pick(th.items.filter(x => x !== orig));
      else if (ty === 'big') right[i].s = 1.55;
      else if (ty === 'turn') right[i].r = 180;
      diffs.add(i);
    }

    const cell = x => (x ? `<span class="fd-item" style="transform:translate(${x.dx}%,${x.dy}%) rotate(${x.r}deg) scale(${x.s})">${x.e}</span>` : '');
    const pic = arr => `<div class="fd-pic ${th.bg}" style="--cols:${cols}">${arr.map((x, i) => `<button class="fd-cell" data-i="${i}" aria-label="Felt ${i + 1}">${cell(x)}</button>`).join('')}</div>`;
    api.stage.innerHTML = `<div class="fd-wrap">${pic(left)}${pic(right)}</div>
      ${L !== 'svaer' ? '<button class="btn soft hint-btn" id="hintBtn">💡 Hjælp</button>' : ''}`;
    const setInstr = sp => api.instr(`Find forskellene <span class="count">${'●'.repeat(found.size)}${'○'.repeat(diffs.size - found.size)}</span>`, sp);
    setInstr(round === 0 ? 'Kig på de to billeder. Tryk på det, der er anderledes.' : 'Nyt billede. Find forskellene.');

    $$('.fd-cell', api.stage).forEach(c => {
      c.onclick = () => {
        const i = +c.dataset.i;
        if (found.has(i)) return;
        if (diffs.has(i)) {
          found.add(i);
          $$(`.fd-cell[data-i="${i}"]`, api.stage).forEach(x => { x.classList.remove('hinted'); x.classList.add('found'); });
          foundTotal++; api.metric('diffs'); api.progress(foundTotal, total); api.good(); setInstr('');
          if (found.size === diffs.size) { round++; api.wait(1300, () => (round < rounds ? startRound() : api.done())); }
        } else {
          c.classList.remove('wiggle'); void c.offsetWidth; c.classList.add('wiggle');
          api.oops('Ikke lige her – kig igen 🔍');
        }
      };
    });
    const hb = $('#hintBtn');
    if (hb) hb.onclick = () => {
      const left2 = [...diffs].filter(i => !found.has(i));
      if (!left2.length) return;
      const i = pick(left2);
      $$(`.fd-cell[data-i="${i}"]`, api.stage).forEach(x => { x.classList.remove('hinted'); void x.offsetWidth; x.classList.add('hinted'); });
      api.bubble('Kig her 👀');
    };
  }
  startRound();
};

/* ---------------------------------------------------------
   G. Puslespil (rumlig opfattelse og vedholdenhed)
   Brikker trækkes – eller trykkes og placeres – på pladen.
   Første billede er altid barnets egen figur.
   --------------------------------------------------------- */
const pzE = (e, x, y, size) => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" dominant-baseline="central">${e}</text>`;
const pzCloud = (x, y, k) => `<g fill="#fff" opacity=".95"><ellipse cx="${x}" cy="${y}" rx="${34 * k}" ry="${15 * k}"/><circle cx="${x - 10 * k}" cy="${y - 10 * k}" r="${15 * k}"/><circle cx="${x + 12 * k}" cy="${y - 8 * k}" r="${12 * k}"/></g>`;
const PUZZLE_SCENES = {
  figur: () => {
    const p = state.profile;
    const pet = p.pet && p.pet !== 'ingen' ? pzE(findItem('pet', p.pet).icon, 238, 222, 46) : pzE('🌼', 238, 236, 34);
    return `<rect width="300" height="300" fill="#BFE4FF"/><circle cx="252" cy="52" r="30" fill="#FFD84D"/>
      ${pzCloud(70, 58, 1.1)}${pzCloud(190, 92, .8)}
      <ellipse cx="150" cy="300" rx="240" ry="96" fill="#8FD98F"/><ellipse cx="40" cy="290" rx="120" ry="70" fill="#7CCB7C"/>
      ${pzE('🌷', 36, 236, 40)}${pzE('🦋', 52, 140, 34)}${pzE('🌻', 266, 268, 40)}${pzE('🌸', 98, 276, 28)}
      ${avatarSVG(p).replace('<svg ', '<svg x="84" y="70" width="132" height="192" ')}${pet}`;
  },
  hav: () => `<rect width="300" height="300" fill="#7FD0F5"/><rect y="0" width="300" height="60" fill="#A8E1F8"/>
    <ellipse cx="150" cy="310" rx="230" ry="70" fill="#F5DFA3"/>
    ${[[40, 210, 8], [60, 180, 5], [250, 130, 7], [235, 100, 4], [120, 60, 5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/>`).join('')}
    ${pzE('🐠', 90, 110, 56)}${pzE('🐙', 210, 200, 64)}${pzE('🐟', 220, 70, 40)}${pzE('🐢', 80, 200, 48)}${pzE('🌿', 30, 262, 44)}${pzE('🐚', 140, 268, 32)}${pzE('🦀', 262, 270, 34)}`,
  rum: () => `<rect width="300" height="300" fill="#2E2A6B"/>
    ${Array.from({ length: 22 }, (_, i) => `<circle cx="${(i * 67) % 290 + 5}" cy="${(i * 41) % 290 + 5}" r="${i % 3 + 1}" fill="#fff" opacity=".8"/>`).join('')}
    <circle cx="225" cy="215" r="48" fill="#FF9EC4"/><ellipse cx="225" cy="215" rx="78" ry="14" fill="none" stroke="#FFD84D" stroke-width="7"/>
    ${pzE('🚀', 85, 105, 64)}${pzE('🌙', 240, 60, 48)}${pzE('👽', 70, 230, 48)}${pzE('⭐', 160, 40, 30)}${pzE('🛸', 150, 160, 40)}`,
  gaard: () => `<rect width="300" height="300" fill="#CDEBFF"/><circle cx="50" cy="48" r="26" fill="#FFD84D"/>${pzCloud(200, 50, 1)}
    <ellipse cx="80" cy="300" rx="200" ry="110" fill="#9BDB86"/><ellipse cx="260" cy="300" rx="170" ry="90" fill="#86CF72"/>
    ${pzE('🏡', 200, 150, 92)}${pzE('🌳', 64, 150, 70)}${pzE('🐮', 70, 245, 52)}${pzE('🐷', 165, 250, 44)}${pzE('🐔', 250, 250, 40)}`,
  regnbue: () => `<rect width="300" height="300" fill="#FFF1F7"/>
    ${['#FF8A8A', '#FFB36B', '#FFE066', '#8EDB8E', '#7CC3F0', '#B39BEA'].map((c, i) => `<path d="M${30 + i * 14} 220 A${120 - i * 14} ${120 - i * 14} 0 0 1 ${270 - i * 14} 220" stroke="${c}" stroke-width="14" fill="none"/>`).join('')}
    ${pzCloud(42, 222, 1.2)}${pzCloud(258, 222, 1.2)}<rect y="236" width="300" height="64" fill="#BDEBC2"/>
    ${pzE('🦄', 150, 200, 66)}${pzE('⭐', 50, 60, 30)}${pzE('✨', 250, 70, 30)}${pzE('🌸', 110, 268, 30)}${pzE('🌼', 200, 268, 30)}`,
};

GAME_IMPL.puslespil = api => {
  const cfg = {
    let: { sizes: [2, 2], ghost: true, help: true },
    mellem: { sizes: [3, 3], ghost: true, help: true },
    svaer: { sizes: [3, 4], ghost: false, help: false },
  }[api.level];
  const scenes = ['figur', ...sample(['hav', 'rum', 'gaard', 'regnbue'], cfg.sizes.length - 1)];
  const total = cfg.sizes.reduce((a, n) => a + n * n, 0);
  let round = 0, placedTotal = 0;
  api.progress(0, total);

  function startRound() {
    const n = cfg.sizes[round], s = 300 / n, scene = PUZZLE_SCENES[scenes[round]]();
    const tile = i => `<svg viewBox="${(i % n) * s} ${Math.floor(i / n) * s} ${s} ${s}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${scene}</svg>`;
    const ids = [...Array(n * n).keys()];
    let order = shuffle(ids);
    while (order.every((v, i) => v === i)) order = shuffle(ids);
    let sel = null, placed = 0;

    api.stage.innerHTML = `<div class="pz-wrap">
      <div class="pz-board" id="pzBoard" style="--n:${n}">
        ${cfg.ghost ? `<svg class="pz-ghost" viewBox="0 0 300 300" aria-hidden="true">${scene}</svg>` : ''}
        ${ids.map(i => `<div class="pz-slot" data-i="${i}"></div>`).join('')}
      </div>
      <div class="pz-side">
        <div class="pz-preview" title="Sådan skal det se ud"><svg viewBox="0 0 300 300" aria-hidden="true">${scene}</svg></div>
        <div class="pz-tray" style="--n:${n}">${order.map(i => `<button class="pz-piece" data-i="${i}" aria-label="Brik">${tile(i)}</button>`).join('')}</div>
      </div>
    </div>`;
    api.instr('Læg brikkerne på plads 🧩', round === 0 ? 'Træk brikkerne hen, hvor de passer. Det er din egen figur!' : 'Nyt billede. Læg brikkerne på plads.');

    const select = p => { sel = p; $$('.pz-piece', api.stage).forEach(x => x.classList.toggle('sel', x === p)); };
    function tryPlace(piece, slot) {
      if (!piece || !slot || slot.classList.contains('filled') || !api.alive()) return;
      const i = +slot.dataset.i;
      if (+piece.dataset.i === i) {
        slot.innerHTML = tile(i); slot.classList.remove('hint'); slot.classList.add('filled', 'pop');
        piece.remove(); select(null);
        placed++; placedTotal++;
        api.metric('pieces'); api.progress(placedTotal, total);
        if (placed < n * n) { api.good(); return; }
        $('#pzBoard').classList.add('done');
        api.metric('puzzles'); api.good('Hele billedet! 🖼️'); api.sfx('win');
        round++;
        api.wait(1900, () => (round < cfg.sizes.length ? startRound() : api.done()));
      } else {
        piece.classList.remove('wiggle'); void piece.offsetWidth; piece.classList.add('wiggle');
        api.oops(pick(['Den passer et andet sted 🧩', 'Næsten! Prøv et andet sted', 'Kig på det lille billede 👀']));
        if (cfg.help) {
          const right = $(`.pz-slot[data-i="${piece.dataset.i}"]`, api.stage);
          right.classList.remove('hint'); void right.offsetWidth; right.classList.add('hint');
        }
      }
    }

    $$('.pz-slot', api.stage).forEach(slot => {
      slot.onclick = () => {
        if (slot.classList.contains('filled')) return;
        if (sel) tryPlace(sel, slot); else api.bubble('Vælg en brik først 🧩');
      };
    });
    $$('.pz-piece', api.stage).forEach(p => {
      p.addEventListener('pointerdown', e => {
        if (e.button > 0) return;
        e.preventDefault();
        const sx = e.clientX, sy = e.clientY, pid = e.pointerId;
        let drag = null;
        // Lyt på hele vinduet (ikke kun brikken): på iPad når pointer-events ellers ikke altid frem,
        // og brikken kan blive hængende på skærmen.
        const stopScroll = ev => ev.preventDefault();
        const cleanup = () => {
          window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
          window.removeEventListener('touchmove', stopScroll);
          if (drag) { drag.remove(); drag = null; }
          p.classList.remove('ghosted');
        };
        const move = ev => {
          if (ev.pointerId !== pid) return;
          if (!api.alive() || !p.isConnected) return cleanup();
          if (!drag && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 8) {
            const r = p.getBoundingClientRect();
            drag = p.cloneNode(true);
            drag.className = 'pz-piece pz-drag';
            drag.style.width = r.width + 'px'; drag.style.height = r.height + 'px';
            document.body.appendChild(drag);
            p.classList.add('ghosted'); select(p);
          }
          if (drag) { drag.style.left = ev.clientX + 'px'; drag.style.top = ev.clientY + 'px'; }
        };
        const up = ev => {
          if (ev.pointerId !== pid) return;
          const dragged = !!drag;
          cleanup();
          if (ev.type !== 'pointerup' || !api.alive() || !p.isConnected) return;
          if (dragged) {
            const el = document.elementFromPoint(ev.clientX, ev.clientY);
            const slot = el && el.closest('.pz-slot');
            if (slot && !slot.classList.contains('filled')) tryPlace(p, slot);
          } else { api.sfx('tap'); select(sel === p ? null : p); }
        };
        window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
        // iOS Safari: stop siden i at scrolle/zoome under træk, ellers afbrydes trækket (pointercancel).
        window.addEventListener('touchmove', stopScroll, { passive: false });
      });
      // iOS: undgå lang-tryk-menu, native træk og scroll når fingeren lander på en brik.
      p.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
      p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(sel === p ? null : p); } });
    });
  }
  startRound();
};

/* ---------------------------------------------------------
   H. Fisketuren (opmærksomhed og impulskontrol)
   Tryk på fisken for at fange den. Lad støvlen være.
   Mellem: kun én slags fisk. Svær: fiskeslagsen skifter undervejs.
   --------------------------------------------------------- */
GAME_IMPL.fiskeri = api => {
  const FISH = ['🐟', '🐠', '🐡'], JUNK = ['👢', '🧦'];
  const cfg = {
    let: { goal: 5, fish: 4, junk: 1, speed: [5, 9], mode: 'any' },
    mellem: { goal: 6, fish: 6, junk: 1, speed: [8, 13], mode: 'kind' },
    svaer: { goal: 8, fish: 7, junk: 2, speed: [11, 17], mode: 'switch' },
  }[api.level];
  let target = cfg.mode === 'any' ? null : pick(FISH), caught = 0, lock = false;

  api.stage.innerHTML = `<div class="fi-pond">
    <div class="fi-sky">
      <span class="fi-me">${avatarHTML(state.profile, 'sm', false)}<span class="fi-rod">🎣</span></span>
      <span class="fi-bucket">🪣 <b id="fiCount">0</b></span>
    </div>
    <div class="fi-water" id="water">
      ${Array.from({ length: 6 }, (_, i) => `<span class="fi-bub" style="left:${8 + i * 16}%;animation-delay:${i * 1.3}s"></span>`).join('')}
      <div class="fi-floor"><span>🌿</span><span>🪸</span><span>🐚</span><span>🌿</span><span>🪨</span><span>🌿</span></div>
    </div>
  </div>`;
  const water = $('#water'), fishes = [];
  const isTarget = f => f.kind === 'fish' && (!target || f.e === target);
  const counter = () => `<span class="count">${'●'.repeat(caught)}${'○'.repeat(cfg.goal - caught)}</span>`;
  const setInstr = sp => api.instr(target ? `Fang <span class="big-emoji">${target}</span> ${counter()}` : `Fang fiskene 🎣 ${counter()}`, sp);

  function place(f) {
    f.el.style.left = f.x + '%';
    f.el.style.top = (f.y + Math.sin(f.ph) * 2.5) + '%';
    f.el.firstChild.style.transform = f.vx > 0 ? 'scaleX(-1)' : '';
  }
  function spawn(kind, e) {
    const el = document.createElement('button');
    el.className = 'fi-fish' + (kind === 'junk' ? ' junk' : '');
    el.innerHTML = `<span>${e}</span>`;
    el.setAttribute('aria-label', kind === 'junk' ? 'Ikke en fisk' : 'Fisk');
    const dir = Math.random() < 0.5 ? 1 : -1;
    const lanes = [4, 18, 32, 46, 60];
    const f = {
      el, kind, e, busy: false, ph: Math.random() * 6,
      x: rnd(80), y: pick(lanes) + rnd(6),
      vx: dir * (cfg.speed[0] + Math.random() * (cfg.speed[1] - cfg.speed[0])) * (kind === 'junk' ? 0.45 : 1),
    };
    el.addEventListener('pointerdown', ev => { ev.preventDefault(); tap(f); });
    el.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); tap(f); } });
    water.appendChild(el); fishes.push(f); place(f);
    return f;
  }
  function ensureTargets() {
    let free = fishes.filter(f => !f.busy && isTarget(f)).length;
    while (free < 2) { spawn('fish', target || pick(FISH)); free++; }
  }

  function tap(f) {
    if (f.busy || lock || !api.alive()) return;
    if (!isTarget(f)) {
      f.el.classList.remove('wiggle'); void f.el.offsetWidth; f.el.classList.add('wiggle');
      f.vx = -f.vx;
      api.oops(f.kind === 'junk' ? pick(['Hov, det er ikke en fisk 😄', 'Den skal vi ikke have 😄']) : 'Kig efter ' + target);
      return;
    }
    f.busy = true; lock = true;
    api.sfx('flip');
    const line = document.createElement('div');
    line.className = 'fi-line';
    line.style.left = (f.x + 7) + '%';
    water.appendChild(line);
    api.wait(30, () => { line.style.height = (f.y + 6) + '%'; });
    api.wait(400, () => {
      f.el.classList.add('hooked');
      line.classList.add('reel');
      line.style.height = '0%';
      f.el.style.top = '-20%';
      caught++;
      $('#fiCount').textContent = caught;
      api.metric('fish'); api.progress(caught, cfg.goal);
      api.good(pick(['Fanget! 🎣', 'Flot fangst!', 'Sejt!', 'Hurra! 🐟']));
      setInstr('');
      api.wait(800, () => {
        f.el.remove(); line.remove(); fishes.splice(fishes.indexOf(f), 1);
        lock = false;
        if (caught >= cfg.goal) { api.record('maxFishRound', caught); api.wait(500, () => api.done()); return; }
        if (cfg.mode === 'switch' && caught % 2 === 0) {
          target = pick(FISH.filter(x => x !== target));
          setInstr('Nu skal du fange en ny slags fisk.');
          api.bubble('Ny fisk! 👀');
        }
        spawn('fish', target || pick(FISH));
        ensureTargets();
      });
    });
  }

  for (let i = 0; i < cfg.fish; i++) spawn('fish', target && i < 2 ? target : pick(FISH));
  for (let i = 0; i < cfg.junk; i++) spawn('junk', pick(JUNK));
  ensureTargets();
  setInstr(target ? 'Fang kun den slags fisk, du ser her. Tryk på fisken.' : 'Tryk på en fisk for at fange den. Lad støvlen være.');
  api.progress(0, cfg.goal);

  let last = performance.now();
  const iv = setInterval(() => {
    if (!api.alive()) { clearInterval(iv); return; }
    const now = performance.now(), dt = Math.min(now - last, 100) / 1000;
    last = now;
    if (paused) return;
    for (const f of fishes) {
      if (f.busy) continue;
      f.x += f.vx * dt; f.ph += dt * 2.2;
      if (f.x > 86) { f.x = 86; f.vx = -Math.abs(f.vx); }
      if (f.x < 0) { f.x = 0; f.vx = Math.abs(f.vx); }
      place(f);
    }
  }, 33);
};

/* ---------------------------------------------------------
   F. Rolig-raketten (guidet vejrtrækning)
   --------------------------------------------------------- */
GAME_IMPL.raket = api => {
  const cfg = {
    let: { inn: 3000, hold: 1000, out: 4000, n: 3 },
    mellem: { inn: 4000, hold: 1000, out: 5000, n: 5 },
    svaer: { inn: 4000, hold: 2000, out: 6000, n: 6 },
  }[api.level];
  const stars = Array.from({ length: 14 }, () => `<span style="left:${rnd(95)}%;top:${rnd(60)}%;animation-delay:${rnd(6000)}ms">✦</span>`).join('');
  api.stage.innerHTML = `<div class="rk-scene">
      <div class="rk-stars">${stars}</div>
      <div class="rk-collected" id="rkCol"></div>
      <div class="rk-rocket" id="rocket"><span class="rk-body">🚀</span><span class="rk-flame"></span></div>
      <div class="rk-ground"><span>🌳</span><span>🏡</span><span>🌳</span></div>
    </div>
    <div class="rk-guide">
      <div class="rk-circle" id="rkCircle"></div>
      <div class="rk-text" id="rkText">Sæt dig godt til rette 🙂</div>
      <button class="btn primary big" id="rkStart">Start 🚀</button>
    </div>`;
  api.instr('Træk vejret med raketten', 'Træk vejret ind, når raketten flyver op. Pust ud, når den lander.');
  api.progress(0, cfg.n);

  const rocket = $('#rocket'), circle = $('#rkCircle'), text = $('#rkText');
  const PH = ['Træk vejret ind', 'Hold vejret lidt', 'Pust langsomt ud'];
  const cycle = cfg.inn + cfg.hold + cfg.out;
  let t = 0, last = null, breath = 0, phase = -1;
  const setY = y => { rocket.style.bottom = (9 + y * 60) + '%'; circle.style.transform = `scale(${0.55 + 0.45 * y})`; };
  setY(0);

  function frame(now) {
    if (!api.alive()) return false;
    if (last === null) last = now;
    const dt = Math.min(now - last, 100); last = now;
    if (!paused) t += dt;
    const b = Math.floor(t / cycle);
    if (b > breath) {
      breath = b;
      api.metric('breaths'); api.progress(breath, cfg.n);
      $('#rkCol').insertAdjacentHTML('beforeend', '<span>⭐</span>');
      if (breath >= cfg.n) {
        setY(0); rocket.classList.remove('up');
        text.textContent = 'Du er helt rolig nu 🌙';
        api.say('Flot. Du er helt rolig nu.');
        api.record('maxBreaths', cfg.n);
        api.wait(2200, () => api.done());
        return false;
      }
    }
    const ct = t - b * cycle;
    let ph, y, left;
    if (ct < cfg.inn) { ph = 0; y = (1 - Math.cos(Math.PI * ct / cfg.inn)) / 2; left = cfg.inn - ct; }
    else if (ct < cfg.inn + cfg.hold) { ph = 1; y = 1; left = cfg.inn + cfg.hold - ct; }
    else { ph = 2; y = (1 + Math.cos(Math.PI * (ct - cfg.inn - cfg.hold) / cfg.out)) / 2; left = cycle - ct; }
    setY(y);
    rocket.classList.toggle('up', ph === 0);
    if (ph !== phase) {
      phase = ph;
      if (!paused) { api.say(PH[ph]); if (ph === 0) api.sfx('breathIn'); if (ph === 2) api.sfx('breathOut'); }
    }
    text.innerHTML = `${PH[ph]} <span class="rk-count">${Math.max(1, Math.ceil(left / 1000))}</span>`;
    return true;
  }

  $('#rkStart').onclick = () => {
    $('#rkStart').remove();
    const iv = setInterval(() => { if (!frame(performance.now())) clearInterval(iv); }, 33);
  };
};
