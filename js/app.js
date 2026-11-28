'use strict';
/* =========================================================
   Mit Eventyr – app, tilstand, skærme og belønninger
   ========================================================= */

/* ---------- Små hjælpere ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sample = (a, n) => shuffle(a).slice(0, n);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dateKey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const todayStr = () => dateKey(new Date());
const fmtDate = k => { const [, m, d] = k.split('-'); return `${+d}/${+m}`; };

/* ---------- Spil og niveauer ---------- */
const GAMES = [
  { id: 'fokus', menu: 'Koncentration', title: 'Fokusmissionen', icon: '🧠', color: '#FFD6E5', short: 'Find alle de ens figurer 👀', speak: 'Find alle figurerne, der ligner den øverst.' },
  { id: 'memory', extraLevels: true, menu: 'Hukommelse', title: 'Hukommelsesdetektiven', icon: '🧩', color: '#D6ECFF', short: 'Vend to kort. Find to ens 🃏', speak: 'Vend to kort. Find to, der er ens.' },
  { id: 'stopgo', menu: 'Reaktion', title: 'Stop og gå', icon: '🚀', color: '#D9F7E3', short: 'Tryk ved frøen 🐸 · Vent ved uglen 🦉', speak: 'Tryk, når du ser frøen. Vent, når du ser uglen.' },
  { id: 'forskel', menu: 'Find forskellen', title: 'Find forskellen', icon: '🔍', color: '#FFF0CC', short: 'Find det, der er anderledes 🔍', speak: 'Kig på de to billeder. Tryk på det, der er anderledes.' },
  { id: 'monster', menu: 'Logik', title: 'Mønster-mesteren', icon: '🎯', color: '#E8DEFF', short: 'Hvad kommer så? 🤔', speak: 'Kig på mønstret. Hvad kommer så?' },
  { id: 'puslespil', menu: 'Puslespil', title: 'Puslespils-værkstedet', icon: '🖼️', color: '#FFE0CC', short: 'Træk brikkerne på plads 🧩', speak: 'Træk brikkerne hen, hvor de passer, så billedet bliver helt.' },
  { id: 'fiskeri', menu: 'Fiskeri', title: 'Fisketuren', icon: '🎣', color: '#CCEFFF', short: 'Fang fiskene · ikke støvlen 👢', speak: 'Tryk på fisken for at fange den. Lad støvlen være.' },
  { id: 'farvelaeg', menu: 'Farvelæg', title: 'Farvelæg', icon: '🎨', color: '#FFE3F1', short: 'Vælg en farve og tryk 🖌️', speak: 'Vælg en farve, og tryk på tegningen for at farve den. Du kan også tegne frit med penslen.' },
  { id: 'raket', menu: 'Ro og afslapning', title: 'Rolig-raketten', icon: '🌈', color: '#D4F1F4', short: 'Træk vejret med raketten 🚀', speak: 'Træk vejret ind, når raketten flyver op. Pust ud, når den lander.' },
];
const GAME = id => GAMES.find(g => g.id === id);

/* Kategorier på forsiden: få, store valg i stedet for mange spil på én gang. */
const GAME_CATS = [
  { id: 'kig', icon: '👀', name: 'Kig og find', color: '#FFE7EF', games: ['memory', 'forskel', 'fokus'] },
  { id: 'byg', icon: '🧩', name: 'Byg og løs', color: '#EDE5FF', games: ['puslespil', 'monster'] },
  { id: 'fart', icon: '🎣', name: 'Fang og fart', color: '#D9F2FF', games: ['fiskeri', 'stopgo'] },
  { id: 'ro', icon: '🎨', name: 'Tegne og slappe af', color: '#FFF0D6', games: ['farvelaeg', 'raket'] },
];
const catGames = c => c.games.filter(id => GAME(id) && state.settings.enabled[id] !== false).map(GAME);
/* "Sådan gør du" som piktogrammer (vises på spillets intro). */
const HOW = {
  fokus: [['👀', 'Kig på figuren'], ['🔍', 'Find de ens'], ['👆', 'Tryk på dem']],
  memory: [['👆', 'Vend et kort'], ['👆', 'Vend et til'], ['🃏', 'Find to ens']],
  stopgo: [['🐸', 'Frø: tryk'], ['🦉', 'Ugle: vent'], ['⭐', 'Flot!']],
  forskel: [['👀', 'Kig på begge'], ['🔍', 'Find forskellen'], ['👆', 'Tryk på den']],
  monster: [['👀', 'Se mønstret'], ['🤔', 'Tænk'], ['👆', 'Vælg den næste']],
  puslespil: [['👆', 'Tag en brik'], ['🧩', 'Læg den på plads'], ['🖼️', 'Hele billedet']],
  fiskeri: [['🐟', 'Find fisken'], ['👆', 'Tryk på den'], ['🪣', 'I spanden']],
  farvelaeg: [['🖼️', 'Vælg tegning'], ['🎨', 'Vælg farve'], ['👆', 'Tryk og farv']],
  raket: [['⬆️', 'Træk vejret ind'], ['✋', 'Hold lidt'], ['⬇️', 'Pust ud']],
};
/* Piktogram-kort: stort billede i en ramme med en kort tekst under. */
const picto = (icon, text, cls) => `<span class="picto ${cls || ''}"><span class="p-img" aria-hidden="true">${icon}</span>${text ? `<span class="p-txt">${esc(text)}</span>` : ''}</span>`;
const pictoStrip = (items, cls) => `<div class="picto-strip ${cls || ''}">${items.map(([i, t], k) => (k ? '<span class="p-arrow" aria-hidden="true">➜</span>' : '') + picto(i, t, 'sm')).join('')}</div>`;

/* Rolige spil er altid åbne – også når dagens spilgrænse er nået. */
const CALM_GAMES = ['raket', 'farvelaeg'];

const LEVELS = [
  { id: 'let', name: 'Let', dot: '🟢', desc: 'Få ting · god tid' },
  { id: 'mellem', name: 'Mellem', dot: '🟡', desc: 'Lidt flere ting' },
  { id: 'svaer', name: 'Svær', dot: '🔴', desc: 'Stor udfordring' },
  // Ekstra niveauer – kun for spil med extraLevels: true.
  { id: 'ekspert', name: 'Ekspert', dot: '🟣', desc: 'Mange kort · tænk dig om', extra: true },
  { id: 'mester', name: 'Mester', dot: '🏆', desc: 'Den største udfordring', extra: true },
];
const LEVEL_ORDER = LEVELS.map(l => l.id);
const LEVEL = id => LEVELS.find(l => l.id === id);
const LEVEL_RULES = { alle: ['let', 'mellem', 'svaer'], let: ['let'], letmellem: ['let', 'mellem'], mellem: ['mellem'], svaer: ['svaer'] };

const POINTS = { let: 10, mellem: 15, svaer: 20, ekspert: 25, mester: 30 };
const RETRY_BONUS = 5;
const MISSION_POINTS = 15;

/* ---------- Daglige missioner ---------- */
const MISSION_POOL = [
  { id: 'play2', text: 'Gennemfør to små spil', icon: '🎮', goal: 2, metric: d => d.games },
  { id: 'variety', text: 'Spil to forskellige spil', icon: '🌟', goal: 2, metric: d => Object.keys(d.byGame).length },
  { id: 'new1', text: 'Prøv et nyt spil', icon: '✨', goal: 1, metric: d => d.newGames || 0 },
  { id: 'pairs5', text: 'Find fem par kort', icon: '🃏', goal: 5, metric: d => d.pairs || 0, game: 'memory' },
  { id: 'focus1', text: 'Gennemfør en fokusmission', icon: '🧠', goal: 1, metric: d => d.byGame.fokus || 0, game: 'fokus' },
  { id: 'breathe', text: 'Tag en lille pause med Rolig-raketten', icon: '🌈', goal: 1, metric: d => d.byGame.raket || 0, game: 'raket' },
  { id: 'wait5', text: 'Vent flot ved uglen fem gange', icon: '🦉', goal: 5, metric: d => d.waits || 0, game: 'stopgo' },
  { id: 'diff3', text: 'Find tre forskelle', icon: '🔍', goal: 3, metric: d => d.diffs || 0, game: 'forskel' },
  { id: 'pattern3', text: 'Løs tre mønstre', icon: '🎯', goal: 3, metric: d => d.patterns || 0, game: 'monster' },
  { id: 'puzzle2', text: 'Læg to puslespil', icon: '🖼️', goal: 2, metric: d => d.puzzles || 0, game: 'puslespil' },
  { id: 'fish5', text: 'Fang fem fisk', icon: '🎣', goal: 5, metric: d => d.fish || 0, game: 'fiskeri' },
  { id: 'color1', text: 'Farvelæg en tegning', icon: '🎨', goal: 1, metric: d => d.colorings || 0, game: 'farvelaeg' },
  { id: 'calm1', text: 'Øv en rolig øvelse i “Ro på”', icon: '🫧', goal: 1, metric: d => d.calms || 0 },
];

/* ---------- Rutiner (morgen og aften): forslag til trin ---------- */
const ROUTINE_KINDS = {
  morgen: {
    name: 'Morgenrutine', icon: '☀️', hello: 'Godmorgen!', finish: 'Du er klar til dagen!',
    presets: [
      { id: 'op', icon: '🛏️', text: 'Stå op' },
      { id: 'tis', icon: '🚽', text: 'Gå på toilettet' },
      { id: 'vask', icon: '🧼', text: 'Vask hænder og ansigt' },
      { id: 'toj', icon: '👕', text: 'Tag tøj på' },
      { id: 'mad', icon: '🥣', text: 'Spis morgenmad' },
      { id: 'medicin', icon: '💊', text: 'Tag medicin' },
      { id: 'vand', icon: '💧', text: 'Drik et glas vand' },
      { id: 'tand', icon: '🪥', text: 'Børst tænder' },
      { id: 'haar', icon: '💇', text: 'Red hår' },
      { id: 'taske', icon: '🎒', text: 'Pak tasken' },
      { id: 'madpakke', icon: '🥪', text: 'Madpakke i tasken' },
      { id: 'sko', icon: '👟', text: 'Sko og jakke på' },
    ],
    def: ['op', 'tis', 'toj', 'mad', 'tand', 'taske', 'sko'],
  },
  aften: {
    name: 'Aftenrutine', icon: '🌙', hello: 'Godaften!', finish: 'Godt klaret! Nu er du klar til at sove. Sov godt!',
    presets: [
      { id: 'aftensmad', icon: '🍽️', text: 'Spis aftensmad' },
      { id: 'ryd', icon: '🧸', text: 'Ryd legetøjet op' },
      { id: 'skaerm', icon: '📵', text: 'Sluk skærmen' },
      { id: 'bad', icon: '🛁', text: 'Gå i bad' },
      { id: 'nattoj', icon: '👚', text: 'Tag nattøj på' },
      { id: 'tand', icon: '🪥', text: 'Børst tænder' },
      { id: 'tis', icon: '🚽', text: 'Gå på toilettet' },
      { id: 'medicin', icon: '💊', text: 'Tag medicin' },
      { id: 'taske', icon: '🎒', text: 'Pak tasken til i morgen' },
      { id: 'toj', icon: '👕', text: 'Find tøj til i morgen' },
      { id: 'vand', icon: '💧', text: 'Drik lidt vand' },
      { id: 'historie', icon: '📖', text: 'Læs en godnathistorie' },
      { id: 'kram', icon: '🤗', text: 'Godnatkram' },
      { id: 'seng', icon: '🛏️', text: 'Hop i seng' },
      { id: 'lys', icon: '💡', text: 'Sluk lyset' },
    ],
    def: ['ryd', 'nattoj', 'tand', 'tis', 'historie', 'seng'],
  },
};
const defaultRoutine = kind => ({
  enabled: true, bonus: 10,
  steps: ROUTINE_KINDS[kind].def.map(id => Object.assign({}, ROUTINE_KINDS[kind].presets.find(p => p.id === id))),
});

/* ---------- Tilstand og lagring ---------- */
const STORE_KEY = 'mit-eventyr-v1';

function defaultState() {
  const enabled = {}, levels = {};
  GAMES.forEach(g => { enabled[g.id] = true; levels[g.id] = 'alle'; });
  return {
    v: 1, created: false,
    routines: { morgen: defaultRoutine('morgen'), aften: defaultRoutine('aften') },
    transit: { enabled: true, cards: ['spise', 'toilet', 'taender', 'bad', 'toej', 'jakke', 'bil', 'seng'], custom: [], bonus: 2, repeat: true, wake: true },
    gallery: [],
    calm: { enabled: true, off: [], bonus: 1 },
    profile: { name: '', figure: 'barn', skin: 's2', hairStyle: 'kort', hairColor: 'h2', outfit: 'bluse', outfitColor: 'o3', shoes: 'sh1', glasses: 'ingen', hat: 'ingen', wings: 'ingen', backpack: 'ingen', pet: 'ingen', magic: 'ingen', world: 'sky' },
    points: 0, earned: 0, owned: [],
    stats: { completed: 0, byGame: {}, tried: [], records: {}, daysPlayed: [] },
    days: {},
    missions: { date: '', list: [] },
    settings: { sound: true, speech: true, voice: '', speechRate: 0.95, enabled, levels, categories: true, dailyGames: 0, dailyMinutes: 0, diffCount: 0 },
  };
}

function deepMerge(base, over) {
  for (const k in over) {
    const o = over[k], b = base[k];
    if (o && typeof o === 'object' && !Array.isArray(o) && b && typeof b === 'object' && !Array.isArray(b)) base[k] = deepMerge(b, o);
    else base[k] = o;
  }
  return base;
}

/* Flere spillere: hver spiller har sin egen fulde tilstand (figur, stjerner, statistik, indstillinger).
   Alt gemmes samlet under PLAYERS_KEY. Den gamle enkelt-spiller-lagring flyttes automatisk over. */
const PLAYERS_KEY = 'mit-eventyr-players-v1';
const MAX_PLAYERS = 8;
const DEVICE_SETTINGS = ['sound', 'speech', 'voice', 'speechRate'];
const newId = () => 'p' + Date.now().toString(36) + rnd(1e6).toString(36);

function normalize(s) {
  const merged = deepMerge(defaultState(), s && typeof s === 'object' ? s : {});
  // Ældre version havde kun én rutine (morgen) under "routine".
  if (merged.routine) { merged.routines.morgen = merged.routine; delete merged.routine; }
  for (const k in merged.days) {
    const d = merged.days[k];
    if (Array.isArray(d.routine)) {
      d.rt = d.rt || {};
      d.rt.morgen = { steps: d.routine, done: !!d.routineDone, bonus: d.routineBonus || 0 };
      delete d.routine; delete d.routineDone; delete d.routineBonus;
    }
  }
  const keys = Object.keys(merged.days).sort();
  while (keys.length > 90) delete merged.days[keys.shift()];
  return merged;
}

function loadRoot() {
  let r = null;
  try { r = JSON.parse(localStorage.getItem(PLAYERS_KEY)); } catch (e) { /* ingen lagring */ }
  if (!r || typeof r !== 'object' || !r.players || typeof r.players !== 'object') {
    r = { active: '', order: [], players: {} };
    let old = null;
    try { old = JSON.parse(localStorage.getItem(STORE_KEY)); } catch (e) { /* */ }
    if (old && typeof old === 'object') { const id = newId(); r.players[id] = old; r.order.push(id); r.active = id; }
  }
  for (const id of Object.keys(r.players)) r.players[id] = normalize(r.players[id]);
  r.order = (Array.isArray(r.order) ? r.order : []).filter(id => r.players[id]);
  Object.keys(r.players).forEach(id => { if (!r.order.includes(id)) r.order.push(id); });
  if (!r.players[r.active]) r.active = r.order.find(id => r.players[id].created) || r.order[0] || '';
  if (!r.active) { const id = newId(); r.players[id] = defaultState(); r.order.push(id); r.active = id; }
  return r;
}
function save() {
  root.players[root.active] = state;
  try { localStorage.setItem(PLAYERS_KEY, JSON.stringify(root)); } catch (e) { /* ignorer */ }
}

const root = loadRoot();
let state = root.players[root.active];

const createdPlayers = () => root.order.filter(id => root.players[id].created).map(id => ({ id, s: root.players[id] }));
/* Fjern påbegyndte figurer uden navn, som aldrig blev gjort færdige. */
function pruneDrafts(keep) {
  root.order.filter(id => id !== keep && !root.players[id].created).forEach(id => { delete root.players[id]; });
  root.order = root.order.filter(id => root.players[id]);
}
function switchPlayer(id) {
  if (!root.players[id]) return;
  pruneDrafts(id);
  root.active = id;
  state = root.players[id];
  creatorTab = 'figure';
  save();
}
function newPlayer() {
  const id = newId(), s = defaultState();
  DEVICE_SETTINGS.forEach(k => { s.settings[k] = state.settings[k]; });
  root.players[id] = s; root.order.push(id);
  switchPlayer(id);
}
function deletePlayer(id) {
  delete root.players[id];
  root.order = root.order.filter(x => x !== id);
  if (root.active === id || !root.players[root.active]) {
    const next = createdPlayers()[0];
    if (next) switchPlayer(next.id);
    else newPlayer();
  }
  save();
}

function day(k) {
  k = k || todayStr();
  if (!state.days[k]) state.days[k] = { games: 0, pairs: 0, found: 0, waits: 0, diffs: 0, patterns: 0, breaths: 0, puzzles: 0, pieces: 0, fish: 0, seconds: 0, newGames: 0, byGame: {} };
  return state.days[k];
}
function gameStats(id) {
  if (!state.stats.byGame[id]) state.stats.byGame[id] = { played: 0, completed: 0, levels: { let: 0, mellem: 0, svaer: 0 }, best: null, last: null };
  return state.stats.byGame[id];
}
const isEnabled = id => state.settings.enabled[id] !== false;
const allowedLevels = id => {
  const rule = state.settings.levels[id] || 'alle', base = LEVEL_RULES[rule] || LEVEL_RULES.alle;
  // "Frit valg" og "Kun Svær" giver også Ekspert og Mester i spil, der har dem.
  const g = GAME(id);
  return g && g.extraLevels && (rule === 'alle' || rule === 'svaer') ? base.concat(['ekspert', 'mester']) : base;
};
const isOwned = (slot, it) => !it.price || state.owned.includes(slot + ':' + it.id);
function addPoints(n) { state.points += n; state.earned += n; }
function limitReached() {
  const s = state.settings, d = day();
  return (s.dailyGames > 0 && d.games >= s.dailyGames) || (s.dailyMinutes > 0 && d.seconds >= s.dailyMinutes * 60);
}

function ensureMissions() {
  const t = todayStr();
  if (state.missions.date === t && state.missions.list.length) return;
  const untried = GAMES.filter(g => isEnabled(g.id) && !state.stats.tried.includes(g.id));
  const pool = MISSION_POOL.filter(m => (!m.game || isEnabled(m.game)) && (m.id !== 'new1' || untried.length));
  const general = pool.filter(m => !m.game), specific = pool.filter(m => m.game);
  const chosen = [];
  if (general.length) chosen.push(pick(general));
  chosen.push(...sample(specific, 3 - chosen.length));
  state.missions = { date: t, list: chosen.map(m => ({ id: m.id, done: false })) };
  save();
}
function checkMissions() {
  ensureMissions();
  const d = day(), newly = [];
  for (const m of state.missions.list) {
    const def = MISSION_POOL.find(x => x.id === m.id);
    if (!m.done && def && def.metric(d) >= def.goal) { m.done = true; newly.push(def); addPoints(MISSION_POINTS); }
  }
  if (newly.length) save();
  return newly;
}

/* ---------- Lyd og oplæsning (bløde toner, ingen skarpe lyde) ---------- */
let actx = null;
function tone(freq, dur, when, vol) {
  if (!state.settings.sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    const t = actx.currentTime + (when || 0);
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol || 0.07, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(actx.destination);
    o.start(t); o.stop(t + dur + 0.05);
  } catch (e) { /* ingen lyd */ }
}
const SFX = {
  tap: () => tone(520, 0.12),
  flip: () => tone(660, 0.1, 0, 0.05),
  good: () => { tone(523, 0.2); tone(659, 0.2, 0.1); tone(784, 0.3, 0.2); },
  soft: () => tone(349, 0.3, 0, 0.045),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35, i * 0.13)),
  breathIn: () => tone(392, 1.4, 0, 0.035),
  breathOut: () => tone(294, 1.6, 0, 0.035),
};
const sfx = n => { if (SFX[n]) SFX[n](); };

/* Danske stemmer: vælg den mest naturlige, enheden har.
   Edge: "Christel/Jeppe Online (Natural)", iPad/Mac: "Sara (forbedret/premium)", Android: Google dansk.
   Gamle Windows-stemmer som "Microsoft Helle" lyder robotagtige og vælges kun som sidste udvej. */
function danishVoices() {
  if (!('speechSynthesis' in window)) return [];
  try { return speechSynthesis.getVoices().filter(v => v.lang && /^da([-_]|$)/i.test(v.lang)); } catch (e) { return []; }
}
function voiceScore(v) {
  const n = v.name;
  let s = 0;
  if (/natural|neural|online|premium|enhanced|forbedret|wavenet/i.test(n)) s += 100;
  if (/christel|jeppe|sara|google/i.test(n)) s += 30;
  if (/helle|desktop|compact|espeak/i.test(n)) s -= 50;
  return s;
}
const isNaturalVoice = v => voiceScore(v) >= 60;
function pickVoice() {
  const list = danishVoices();
  const chosen = state.settings.voice && list.find(v => v.name === state.settings.voice);
  if (chosen) return chosen;
  return list.slice().sort((a, b) => voiceScore(b) - voiceScore(a))[0] || null;
}

function say(text, force) {
  if (!text || !('speechSynthesis' in window)) return;
  if (!force && (!state.settings.sound || !state.settings.speech)) return;
  try {
    speechSynthesis.cancel();
    const clean = text.replace(/<[^>]+>/g, '').replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}️‍]/gu, '').replace(/\s+/g, ' ').trim();
    if (!clean) return;
    const u = new SpeechSynthesisUtterance(clean);
    const v = pickVoice();
    u.lang = v ? v.lang : 'da-DK';
    if (v) u.voice = v;
    u.rate = state.settings.speechRate || 0.95;
    u.pitch = 1;
    speechSynthesis.speak(u);
  } catch (e) { /* ingen oplæsning */ }
}
const stopSpeech = () => { try { speechSynthesis.cancel(); } catch (e) { /* */ } };

/* ---------- Timere der respekterer pause ---------- */
let session = null, paused = false;
const Timer = {
  list: [],
  add(ms, fn) { const t = { left: ms, fn }; this.list.push(t); return t; },
  cancel(t) { this.list = this.list.filter(x => x !== t); },
  clear() { this.list = []; },
};
setInterval(() => {
  if (paused || !Timer.list.length) return;
  for (const t of [...Timer.list]) {
    t.left -= 50;
    if (t.left <= 0) { Timer.cancel(t); try { t.fn(); } catch (e) { console.error(e); } }
  }
}, 50);
setInterval(() => { if (session && !paused && !document.hidden) { day().seconds += 5; save(); } }, 5000);

function setPaused(v) {
  paused = v;
  $('#pauseOverlay').hidden = !v;
  if (v) stopSpeech();
}

/* ---------- Navigation ---------- */
const SCREENS = {};
let current = { screen: 'welcome' };
const app = () => $('#app');

function go(screen, arg) {
  stopGame();
  if (typeof transitLeave === 'function') transitLeave();
  if (typeof calmLeave === 'function') calmLeave();
  current = { screen, arg };
  document.body.classList.toggle('focus', screen === 'transitGo');
  render();
  window.scrollTo(0, 0);
}
function render() {
  $('#decor').className = 'w-' + (state.profile.world || 'sky');
  $('#decor').innerHTML = decorHTML();
  SCREENS[current.screen](current.arg);
}

const WORLD_DECOR = {
  sky: ['☁️', '🌈', '⭐', '☁️', '☁️'],
  hav: ['🐟', '🐚', '🌊', '🐠', '🐙'],
  rum: ['⭐', '🪐', '✨', '🌙', '⭐'],
  slik: ['🍭', '🧁', '🍬', '🍩', '🍭'],
  regnbue: ['🌈', '☁️', '🦄', '⭐', '🌸'],
};
function decorHTML() {
  const pos = [[5, 14], [84, 9], [74, 72], [10, 80], [46, 3]];
  return (WORLD_DECOR[state.profile.world] || WORLD_DECOR.sky)
    .map((e, i) => `<span style="left:${pos[i][0]}%;top:${pos[i][1]}%;animation-delay:${i * 1.7}s">${e}</span>`).join('');
}

const soundBtn = () => `<button class="icon-btn" data-act="sound" aria-label="Lyd til eller fra">${state.settings.sound ? '🔊' : '🔇'}</button>`;
function topbar(o) {
  o = o || {};
  return `<header class="topbar">
    ${o.back ? `<button class="icon-btn" data-act="home" aria-label="Hjem">🏠</button>` : ''}
    ${o.players ? `<button class="icon-btn" data-act="players" aria-label="Skift spiller">👥</button>` : ''}
    ${o.title ? `<div class="top-title">${o.title}</div>` : ''}
    <div class="spacer"></div>
    <div class="pill points" aria-label="Stjerner">⭐ <b class="pts">${state.points}</b></div>
    ${soundBtn()}
  </header>`;
}
const updatePoints = () => $$('.pts').forEach(e => { e.textContent = state.points; });
const dotsHTML = (v, goal) => goal <= 5
  ? `<span class="dots">${Array.from({ length: goal }, (_, i) => `<span class="dot ${i < v ? 'on' : ''}"></span>`).join('')}</span>`
  : `<b>${v}/${goal}</b>`;

function toast(html) {
  const el = document.createElement('div');
  el.className = 'toast'; el.innerHTML = html;
  $('#toasts').appendChild(el);
  setTimeout(() => el.remove(), 2800);
}
function modal(html) { $('#modalBody').innerHTML = html; $('#modal').hidden = false; }
function closeModal() { $('#modal').hidden = true; $('#modalBody').innerHTML = ''; }

/* Globale knapper */
document.addEventListener('click', e => {
  const a = e.target.closest('[data-act]');
  if (!a) return;
  const act = a.dataset.act;
  if (act === 'home') go('home');
  else if (act === 'players') { sfx('tap'); go('players'); }
  else if (act === 'sound') {
    state.settings.sound = !state.settings.sound; save();
    $$('[data-act=sound]').forEach(b => { b.textContent = state.settings.sound ? '🔊' : '🔇'; });
    if (state.settings.sound) sfx('tap'); else stopSpeech();
  }
  else if (act === 'pause') setPaused(true);
  else if (act === 'resume') setPaused(false);
  else if (act === 'quit') { setPaused(false); go('home'); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && session) setPaused(!paused); });
document.addEventListener('visibilitychange', () => { if (document.hidden && session && !paused) setPaused(true); });
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });

/* =========================================================
   Skærme
   ========================================================= */

/* ---------- Velkomst ---------- */
SCREENS.welcome = () => {
  app().innerHTML = `<div class="screen welcome">
    <div class="card welcome-card">
      <div class="logo"><span class="grad">Mit Eventyr</span> ✨</div>
      <div class="welcome-av dance">${avatarHTML(state.profile, 'lg')}</div>
      <p class="big-line">Lav din egen figur!</p>
      <button class="btn primary big" id="startBtn">Start ▶</button>
    </div>
    ${createdPlayers().length ? `<button class="parent-link" data-act="players">👥 Vælg en anden spiller</button>` : ''}
    <button class="parent-link" id="parentBtn">👪 For voksne</button>
  </div>`;
  $('#startBtn').onclick = () => { sfx('good'); say('Hej! Lav din egen figur.'); go('creator'); };
  $('#parentBtn').onclick = () => go('parentGate');
};

/* ---------- Vælg spiller ---------- */
SCREENS.players = () => {
  const list = createdPlayers();
  if (!list.length) { current.screen = 'welcome'; return SCREENS.welcome(); }
  const cards = list.map(({ id, s }) => `
    <button class="player-card ${id === root.active ? 'on' : ''}" data-pid="${id}">
      <span class="pc-av">${avatarHTML(s.profile, 'md')}</span>
      <span class="pc-name">${esc(s.profile.name)}</span>
      <span class="pc-pts">⭐ ${s.points}</span>
    </button>`).join('');
  const canAdd = list.length < MAX_PLAYERS;
  app().innerHTML = `<div class="screen players">
    <header class="topbar"><div class="spacer"></div>${soundBtn()}</header>
    <h1 class="screen-h center">👥 Hvem skal spille?</h1>
    <div class="players-grid">${cards}
      ${canAdd ? `<button class="player-card add" id="addPlayer"><span class="pc-plus">➕</span><span class="pc-name">Ny spiller</span></button>` : ''}
    </div>
    <div class="center"><button class="parent-link" id="parentBtn">👪 For voksne</button></div>
  </div>`;
  $$('[data-pid]').forEach(b => {
    b.onclick = () => {
      switchPlayer(b.dataset.pid); sfx('good');
      say('Hej ' + state.profile.name + '!');
      go('home');
    };
  });
  if (canAdd) $('#addPlayer').onclick = () => { newPlayer(); sfx('good'); say('Hej! Lav din egen figur.'); go('creator'); };
  $('#parentBtn').onclick = () => go('parentGate');
  say('Hvem skal spille?');
};

/* ---------- Hjem ---------- */
SCREENS.home = () => {
  if (!state.created) { current.screen = 'welcome'; return SCREENS.welcome(); }
  ensureMissions();
  const newly = checkMissions();
  const p = state.profile, d = day(), lim = limitReached();
  const missions = state.missions.list.map(m => {
    const def = MISSION_POOL.find(x => x.id === m.id);
    if (!def) return '';
    const v = Math.min(def.metric(d), def.goal);
    return `<li class="mission ${m.done ? 'done' : ''}"><span class="m-icon">${def.icon}</span><span class="m-text">${def.text}</span><span class="m-prog">${m.done ? '✅' : dotsHTML(v, def.goal)}</span></li>`;
  }).join('');
  const gameTile = g => `
    <button class="tile" data-game="${g.id}" style="--c:${g.color}">
      <span class="t-icon">${g.icon}</span><span class="t-label">${g.menu}</span><span class="t-sub">${g.title}</span>
    </button>`;
  const tiles = (state.settings.categories
    ? GAME_CATS.map(c => ({ c, gs: catGames(c) })).filter(x => x.gs.length).map(({ c, gs }) => gs.length === 1 ? gameTile(gs[0]) : `
    <button class="tile tile-cat" data-cat="${c.id}" style="--c:${c.color}">
      <span class="t-icon">${c.icon}</span><span class="t-label">${c.name}</span>
      <span class="t-mini" aria-hidden="true">${gs.map(g => `<i>${g.icon}</i>`).join('')}</span>
    </button>`).join('')
    : GAMES.filter(g => isEnabled(g.id)).map(gameTile).join('')) + calmTileHTML() + `
    <button class="tile" id="rewardsTile" style="--c:#FFF1C2">
      <span class="t-icon">⭐</span><span class="t-label">Mine belønninger</span><span class="t-sub">Butik og min rejse</span>
    </button>`;

  app().innerHTML = `<div class="screen home">
    <header class="topbar">
      <div class="pill points" aria-label="Stjerner">⭐ <b class="pts">${state.points}</b></div>
      <div class="spacer"></div>${soundBtn()}
      ${transitTopBtn()}
      <button class="icon-btn" data-act="players" aria-label="Skift spiller">👥</button>
      <button class="icon-btn" id="parentBtn" aria-label="Forældreområde">👪</button>
    </header>
    <div class="home-grid">
      <div class="home-side">
        <section class="card hero">
          <button class="hero-avatar" id="editAvatar" aria-label="Skift udseende">${avatarHTML(p, 'lg')}<span class="edit-badge">👕</span></button>
          <div class="hero-text"><h1>Hej ${esc(p.name)}!</h1><p>${lim ? 'Godt spillet i dag 🌙' : 'Hvad vil du lege i dag?'}</p></div>
        </section>
        ${routineHomeHTML()}
        <section class="card missions">
          <h2>🗺️ Dagens missioner</h2>
          <ul>${missions}</ul>
          <p class="m-note">Helt frivillige · +${MISSION_POINTS} ⭐ hver</p>
        </section>
      </div>
      <nav class="menu" aria-label="Spil">${tiles}</nav>
    </div>
  </div>`;

  $$('.tile[data-game]').forEach(b => { b.onclick = () => { sfx('tap'); openGame(b.dataset.game); }; });
  $$('.tile[data-cat]').forEach(b => { b.onclick = () => { sfx('tap'); go('cat', b.dataset.cat); }; });
  $('#rewardsTile').onclick = () => { sfx('tap'); go('rewards', 'shop'); };
  $('#editAvatar').onclick = () => { sfx('tap'); go('creator'); };
  $('#parentBtn').onclick = () => go('parentGate');
  bindRoutineHome();
  bindTransitHome();
  bindCalmHome();
  newly.forEach((m, i) => setTimeout(() => toast(`🎉 Mission klaret! +${MISSION_POINTS} ⭐`), i * 600));
};

/* ---------- En kategori: kun de få spil, der hører til ---------- */
SCREENS.cat = id => {
  const c = GAME_CATS.find(x => x.id === id), gs = c ? catGames(c) : [];
  if (!gs.length) return go('home');
  app().innerHTML = `<div class="screen cat">${topbar({ back: true })}
    <h1 class="screen-h">${c.icon} ${c.name}</h1>
    <nav class="menu cat-menu" aria-label="${esc(c.name)}">${gs.map(g => `
      <button class="tile" data-game="${g.id}" style="--c:${g.color}">
        <span class="t-icon">${g.icon}</span><span class="t-label">${g.menu}</span><span class="t-sub">${g.short}</span>
      </button>`).join('')}</nav>
  </div>`;
  $$('.tile[data-game]').forEach(b => { b.onclick = () => { sfx('tap'); openGame(b.dataset.game); }; });
  say(c.name + '. Hvad vil du lege?');
};

function openGame(id) {
  if (limitReached() && !CALM_GAMES.includes(id)) go('limit');
  else go('intro', id);
}

/* ---------- Spilletid slut ---------- */
SCREENS.limit = () => {
  app().innerHTML = `<div class="screen">${topbar({ back: true })}
    <div class="card end-card">
      <div class="end-icon">🌙</div>
      <h1>Godt spillet i dag!</h1>
      <p class="big-line">Nu er det tid til en pause.<br>Kom tilbage i morgen 💛</p>
      <div class="end-actions">
        ${isEnabled('raket') ? `<button class="btn primary big" id="calmBtn">🌈 Rolig-raketten</button>` : ''}
        ${isEnabled('farvelaeg') ? `<button class="btn primary big" id="colorBtn">🎨 Farvelæg</button>` : ''}
        ${state.calm.enabled ? `<button class="btn soft big" id="feelBtn">🫧 Ro på</button>` : ''}
        <button class="btn soft big" data-act="home">🏠 Hjem</button>
      </div>
    </div></div>`;
  if ($('#feelBtn')) $('#feelBtn').onclick = () => go('calm');
  if ($('#calmBtn')) $('#calmBtn').onclick = () => go('intro', 'raket');
  if ($('#colorBtn')) $('#colorBtn').onclick = () => go('intro', 'farvelaeg');
  say('Godt spillet i dag! Nu er det tid til en pause.');
};

/* ---------- Intro + valg af niveau ---------- */
SCREENS.intro = id => {
  const g = GAME(id), allowed = allowedLevels(id);
  const gs = state.stats.byGame[id];
  const firstTime = !gs || !gs.completed;
  app().innerHTML = `<div class="screen intro">${topbar({ back: true })}
    <div class="card intro-card">
      <div class="intro-head"><span class="intro-icon">${g.icon}</span><h1>${g.title}</h1></div>
      <button class="say-line" id="sayBtn"><span>🔊</span> ${g.short}</button>
      ${HOW[id] ? pictoStrip(HOW[id]) : ''}
      <div class="demo">${DEMOS[id] || ''}</div>
      <h2 class="lvl-h">Vælg niveau</h2>
      <div class="levels">${allowed.map(l => {
        const L = LEVEL(l);
        return `<button class="btn level lv-${l}" data-l="${l}"><span class="lv-dot">${L.dot}</span><span class="lv-name">${L.name}</span><small>${L.desc}</small>${firstTime && l === allowed[0] ? '<span class="start-here">Start her ⭐</span>' : ''}</button>`;
      }).join('')}</div>
    </div></div>`;
  $('#sayBtn').onclick = () => say(g.title + '. ' + g.speak);
  $$('.level').forEach(b => { b.onclick = () => { sfx('tap'); startGame(id, b.dataset.l); }; });
  say(g.speak);
};

/* ---------- Spil-ramme ---------- */
const PRAISE = ['Super!', 'Flot!', 'Sejt!', 'Godt set!', 'Wow!', 'Du kan godt!', 'Hurra!', 'Fedt!'];
const ENCOURAGE = ['Næsten! Prøv igen 💛', 'Godt forsøg!', 'Prøv en gang til 😊', 'Det gør ikke noget!'];

function stopGame() {
  Timer.clear();
  session = null;
  document.querySelectorAll('.pz-drag').forEach(n => n.remove()); // brikker der trækkes ligger på <body>
  setPaused(false);
  stopSpeech();
}

function startGame(id, level) {
  if (limitReached() && !CALM_GAMES.includes(id)) return go('limit');
  stopGame();
  const g = GAME(id), L = LEVEL(level);
  const gs = gameStats(id); gs.played++; gs.last = todayStr(); save();
  session = { id, level, mistakes: 0, done: false };
  current = { screen: 'game', arg: id };
  app().innerHTML = `<div class="screen game game-${id}">
    <header class="topbar game-top">
      <button class="icon-btn" data-act="pause" aria-label="Pause">⏸️</button>
      <div class="game-title"><span>${g.icon}</span><span class="gt-text">${g.title}</span><span class="lv-chip" title="${L.name}">${L.dot}</span></div>
      <div class="spacer"></div>${soundBtn()}
    </header>
    <div class="progress" id="progress" aria-label="Fremskridt"></div>
    <div class="instr" id="instr"></div>
    <div class="stage" id="stage"></div>
    <div class="buddy" id="buddy"><div class="buddy-av">${avatarHTML(state.profile, 'sm', false)}</div><div class="bubble" id="bubble"></div></div>
  </div>`;
  window.scrollTo(0, 0);
  try { GAME_IMPL[id](makeApi(session)); } catch (e) { console.error(e); }
}

function makeApi(s) {
  const alive = () => session === s && !s.done;
  let bubbleT = null;
  const api = {
    level: s.level, stage: $('#stage'), alive, sfx, say,
    instr(html, speakText) {
      const el = $('#instr'); if (!el) return;
      el.innerHTML = `<button class="say-mini" aria-label="Læs op">🔊</button><span>${html}</span>`;
      $('.say-mini', el).onclick = () => say(speakText || html);
      if (speakText) say(speakText);
    },
    progress(done, total) {
      const el = $('#progress'); if (!el) return;
      el.innerHTML = total <= 14
        ? Array.from({ length: total }, (_, i) => `<span class="pdot ${i < done ? 'on' : ''}"></span>`).join('')
        : `<div class="pbar"><div style="width:${Math.round(done / total * 100)}%"></div></div>`;
    },
    bubble(text, kind) {
      const b = $('#buddy'); if (!b) return;
      $('#bubble').textContent = text;
      b.className = 'buddy show ' + (kind || '');
      if (bubbleT) Timer.cancel(bubbleT);
      bubbleT = Timer.add(1700, () => { const bb = $('#buddy'); if (bb) bb.className = 'buddy'; });
    },
    good(text) { if (!alive()) return; sfx('good'); api.bubble(text || pick(PRAISE), 'good'); },
    oops(text) { if (!alive()) return; s.mistakes++; sfx('soft'); api.bubble(text || pick(ENCOURAGE), 'oops'); },
    metric(k, n) {
      n = n || 1;
      const d = day(); d[k] = (d[k] || 0) + n;
      const r = state.stats.records; r['total_' + k] = (r['total_' + k] || 0) + n;
      save();
    },
    record(k, v) { const r = state.stats.records; if ((r[k] || 0) < v) { r[k] = v; save(); } },
    wait(ms, fn) { return Timer.add(ms, () => { if (alive()) fn(); }); },
    cancel(t) { if (t) Timer.cancel(t); },
    done() { if (!alive()) return; s.done = true; finishGame(s); },
  };
  return api;
}

function finishGame(s) {
  const { id, level } = s, d = day(), gs = gameStats(id), st = state.stats;
  if (!st.tried.includes(id)) { st.tried.push(id); d.newGames = (d.newGames || 0) + 1; }
  d.games++; d.byGame[id] = (d.byGame[id] || 0) + 1;
  gs.completed++; gs.levels[level] = (gs.levels[level] || 0) + 1;
  if (!gs.best || LEVEL_ORDER.indexOf(level) > LEVEL_ORDER.indexOf(gs.best)) gs.best = level;
  st.completed++;
  if (!st.daysPlayed.includes(todayStr())) st.daysPlayed.push(todayStr());
  if (d.games > (st.records.maxGamesDay || 0)) st.records.maxGamesDay = d.games;

  const lines = [[{ svaer: 'Svær udfordring klaret', ekspert: 'Ekspert-udfordring klaret', mester: 'Mester-udfordring klaret 🏆' }[level] || 'Spil gennemført', POINTS[level]]];
  if (s.mistakes > 0) lines.push(['Du prøvede igen – sejt!', RETRY_BONUS]);
  lines.forEach(l => addPoints(l[1]));
  checkMissions().forEach(m => lines.push(['Mission: ' + m.text, MISSION_POINTS]));
  save();
  sfx('win');
  go('end', { id, level, lines, total: lines.reduce((a, l) => a + l[1], 0) });
}

/* ---------- Slutskærm ---------- */
SCREENS.end = r => {
  const g = GAME(r.id);
  const head = pick(['Du klarede det!', 'Hvor er du sej!', 'Du kan godt!', 'Super flot klaret!']);
  const sub = g.id === 'raket' ? 'Du er helt rolig nu 🌙' : pick(['Du bliver bedre og bedre 🌟', 'Du gav ikke op 💪', 'Det var en flot indsats ✨']);
  const next = LEVEL_ORDER[LEVEL_ORDER.indexOf(r.level) + 1];
  const canNext = next && allowedLevels(r.id).includes(next);
  app().innerHTML = `<div class="screen">${topbar({ back: true })}
    <div class="card end-card">
      <div class="floaters" aria-hidden="true">${['⭐', '✨', '🌟', '⭐', '✨', '💛'].map((e, i) => `<span style="left:${8 + i * 16}%;animation-delay:${i * 0.8}s">${e}</span>`).join('')}</div>
      <div class="dance">${avatarHTML(state.profile, 'lg')}</div>
      <h1>${head}</h1>
      <p class="big-line">${sub}</p>
      <ul class="lines">${r.lines.map(l => `<li><span>${esc(l[0])}</span><b>+${l[1]} ⭐</b></li>`).join('')}</ul>
      <div class="total">+${r.total} ⭐</div>
      <div class="end-actions">
        <button class="btn primary big" id="againBtn">🔁 Spil igen</button>
        ${canNext ? `<button class="btn soft big" id="nextBtn">${LEVEL(next).dot} Prøv ${LEVEL(next).name}?</button>` : ''}
        <button class="btn soft big" data-act="home">🏠 Hjem</button>
      </div>
    </div></div>`;
  $('#againBtn').onclick = () => startGame(r.id, r.level);
  if ($('#nextBtn')) $('#nextBtn').onclick = () => startGame(r.id, next);
  say(head + ' Du fik ' + r.total + ' stjerner.');
};

/* ---------- Figur-værksted ---------- */
let creatorTab = 'figure';
const CREATOR_TABS = [
  { id: 'figure', icon: '🧒', label: 'Figur', slots: ['figure'] },
  { id: 'skin', icon: '🎨', label: 'Hud', slots: ['skin'] },
  { id: 'hair', icon: '💇', label: 'Hår', slots: ['hairStyle', 'hairColor'] },
  { id: 'clothes', icon: '👕', label: 'Tøj', slots: ['outfit', 'outfitColor'] },
  { id: 'shoes', icon: '👟', label: 'Sko', slots: ['shoes'] },
  { id: 'acc', icon: '🎩', label: 'Ting', slots: ['hat', 'glasses', 'wings', 'backpack'] },
  { id: 'friends', icon: '🐶', label: 'Venner', slots: ['pet', 'magic', 'world'] },
  { id: 'name', icon: '✍️', label: 'Navn' },
];
const SLOT_LABEL = {
  figure: 'Figur', skin: 'Hudfarve', hairStyle: 'Frisure', hairColor: 'Hårfarve', outfit: 'Tøj', outfitColor: 'Farve',
  shoes: 'Sko', glasses: 'Briller', hat: 'Hatte', wings: 'Vinger', backpack: 'Rygsække', pet: 'Kæledyr', magic: 'Magiske ting', world: 'Verdener',
};
const REMOVABLE = ['glasses', 'hat', 'wings', 'backpack', 'pet', 'magic'];
const NAME_IDEAS = ['Stjerne', 'Lyn', 'Sol', 'Robin', 'Luna', 'Max', 'Mille', 'Noah'];

function previewFor(slot, it) {
  if (it.id === 'ingen') return `<span class="opt-emoji">🚫</span>`;
  if (it.color) return `<span class="swatch" style="background:${it.color}"></span>`;
  if (CROPS[slot]) return avatarSVG(Object.assign({}, state.profile, { [slot]: it.id }), CROPS[slot]);
  return `<span class="opt-emoji">${it.icon || '✨'}</span>`;
}

SCREENS.creator = () => {
  const p = state.profile;
  app().innerHTML = `<div class="screen creator">${topbar({ back: state.created, players: !state.created && createdPlayers().length > 0 })}
    <h1 class="screen-h">👕 Min figur</h1>
    <div class="creator-layout">
      <div class="card creator-preview"><div id="prevAv">${avatarHTML(p, 'xl')}</div><div class="name-tag" id="nameTag"></div></div>
      <div class="card creator-panel">
        <div class="tabs" role="tablist">${CREATOR_TABS.map(t => `<button class="tab ${t.id === creatorTab ? 'on' : ''}" data-tab="${t.id}" role="tab"><span>${t.icon}</span><small>${t.label}</small></button>`).join('')}</div>
        <div class="options" id="opts"></div>
      </div>
    </div>
    <div class="creator-actions"><button class="btn primary big" id="doneBtn">Færdig ✓</button></div>
  </div>`;
  $('#nameTag').textContent = p.name || 'Mit navn?';
  $$('.tab').forEach(b => { b.onclick = () => { creatorTab = b.dataset.tab; sfx('tap'); $$('.tab').forEach(x => x.classList.toggle('on', x === b)); renderOpts(); }; });
  renderOpts();
  $('#doneBtn').onclick = () => {
    if (!state.profile.name.trim()) {
      creatorTab = 'name'; render();
      toast('✍️ Vælg et navn til din figur'); say('Vælg et navn til din figur.');
      return;
    }
    state.profile.name = state.profile.name.trim();
    state.created = true; save(); sfx('good');
    go('home');
  };
};
function refreshPreview() {
  $('#prevAv').innerHTML = avatarHTML(state.profile, 'xl');
  $('#nameTag').textContent = state.profile.name || 'Mit navn?';
}
function renderOpts() {
  const tab = CREATOR_TABS.find(t => t.id === creatorTab), box = $('#opts');
  if (tab.id === 'name') {
    box.innerHTML = `<label class="name-label" for="nameIn">Hvad hedder din figur?</label>
      <input id="nameIn" class="name-in" maxlength="14" autocomplete="off" placeholder="Skriv navn...">
      <div class="chips">${NAME_IDEAS.map(n => `<button class="chip" data-n="${n}">${n}</button>`).join('')}</div>`;
    const inp = $('#nameIn');
    inp.value = state.profile.name;
    inp.oninput = () => { state.profile.name = inp.value; save(); refreshPreview(); };
    $$('.chip', box).forEach(c => { c.onclick = () => { state.profile.name = c.dataset.n; inp.value = c.dataset.n; save(); refreshPreview(); sfx('tap'); }; });
    return;
  }
  box.innerHTML = tab.slots.map(slot => `<div class="opt-group"><div class="opt-title">${SLOT_LABEL[slot]}</div>
    <div class="opt-row">${CATALOG[slot].map(it => optBtn(slot, it)).join('')}</div></div>`).join('');
  $$('.opt', box).forEach(b => { b.onclick = () => chooseItem(b.dataset.slot, b.dataset.id, () => { renderOpts(); refreshPreview(); }); });
}
function optBtn(slot, it) {
  const own = isOwned(slot, it), on = state.profile[slot] === it.id;
  return `<button class="opt ${on ? 'on' : ''} ${own ? '' : 'locked'}" data-slot="${slot}" data-id="${it.id}" aria-label="${esc(it.name)}" title="${esc(it.name)}">
    <span class="opt-in">${previewFor(slot, it)}</span>${own ? '' : `<span class="price">⭐${it.price}</span>`}</button>`;
}
function chooseItem(slot, id, after) {
  const it = findItem(slot, id);
  if (isOwned(slot, it)) {
    state.profile[slot] = id; save(); sfx('tap');
    if (after) after();
  } else openBuy(slot, it, after);
}
function openBuy(slot, it, after) {
  const can = state.points >= it.price;
  modal(`<div class="buy">
    <div class="buy-prev">${previewFor(slot, it)}</div>
    <h2>${esc(it.name)}</h2>
    <div class="buy-price">⭐ ${it.price}</div>
    ${can ? `<button class="btn primary big" id="buyYes">Køb 🛍️</button>`
          : `<p class="buy-need">Du mangler ⭐ ${it.price - state.points}.<br>Spil et spil og saml flere stjerner! 🌟</p>`}
    <button class="btn soft" id="buyNo">${can ? 'Ikke nu' : 'OK'}</button>
  </div>`);
  $('#buyNo').onclick = closeModal;
  if (can) {
    say('Vil du købe ' + it.name + '?');
    $('#buyYes').onclick = () => {
      state.points -= it.price;
      state.owned.push(slot + ':' + it.id);
      state.profile[slot] = it.id;
      save(); sfx('win'); closeModal(); updatePoints();
      toast(`🎉 Ny ting: ${esc(it.name)}!`);
      if (slot === 'world') render();
      else if (after) after();
    };
  } else say('Du mangler lidt flere stjerner. Spil et spil og saml flere.');
}

/* ---------- Belønninger: butik, mine ting og min rejse ---------- */
let shopCat = 'toj', rewardsTab = 'shop';
const SHOP_CATS = [
  { id: 'toj', label: 'Tøj', icon: '👕', slots: ['outfit', 'outfitColor', 'shoes'] },
  { id: 'har', label: 'Hår', icon: '💇', slots: ['hairStyle', 'hairColor', 'skin'] },
  { id: 'ting', label: 'Ting', icon: '🎩', slots: ['hat', 'glasses', 'wings', 'backpack'] },
  { id: 'dyr', label: 'Kæledyr', icon: '🐶', slots: ['pet'] },
  { id: 'magi', label: 'Magi', icon: '🪄', slots: ['magic'] },
  { id: 'verden', label: 'Verdener', icon: '🌍', slots: ['world'] },
];

function shopItemHTML(slot, it) {
  const own = isOwned(slot, it), on = state.profile[slot] === it.id;
  return `<button class="shop-item ${own ? 'owned' : ''} ${on ? 'on' : ''}" data-slot="${slot}" data-id="${it.id}">
    <div class="si-prev">${previewFor(slot, it)}</div>
    <div class="si-name">${esc(it.name)}</div>
    <div class="si-price">${own ? (on ? '✓ På' : 'Din ✓') : '⭐ ' + it.price}</div>
  </button>`;
}

SCREENS.rewards = tab => {
  if (tab) rewardsTab = tab;
  let body = '';
  if (rewardsTab === 'shop') {
    const cat = SHOP_CATS.find(c => c.id === shopCat);
    const items = cat.slots.flatMap(slot => CATALOG[slot].filter(it => it.price > 0).map(it => shopItemHTML(slot, it)));
    body = `<div class="seg small">${SHOP_CATS.map(c => `<button class="${c.id === shopCat ? 'on' : ''}" data-cat="${c.id}">${c.icon} ${c.label}</button>`).join('')}</div>
      <div class="shop-grid">${items.join('')}</div>`;
  } else if (rewardsTab === 'mine') {
    const items = Object.keys(CATALOG).flatMap(slot => CATALOG[slot].filter(it => it.price > 0 && isOwned(slot, it)).map(it => shopItemHTML(slot, it)));
    body = items.length ? `<div class="shop-grid">${items.join('')}</div>`
      : `<div class="card empty"><div class="end-icon">🎒</div><p class="big-line">Her kommer dine ting.<br>Spil og saml stjerner! ⭐</p></div>`;
  } else if (rewardsTab === 'art') {
    const art = (state.gallery || []).filter(a => CL_PAGE(a.page));
    body = art.length ? `<div class="art-grid">${art.map((a, i) => `<button class="art-item" data-art="${i}">${coloringSVG(CL_PAGE(a.page), a.fills, a.ink, 'cl-thumb')}<small>${fmtDate(a.date)}</small></button>`).join('')}</div>`
      : `<div class="card empty"><div class="end-icon">🎨</div><p class="big-line">Her kommer dine tegninger.<br>Prøv at farvelægge! 🖌️</p></div>`;
  } else body = statsHTML();

  app().innerHTML = `<div class="screen rewards">${topbar({ back: true })}
    <section class="card rw-hero">
      <button class="hero-avatar" id="editAvatar" aria-label="Skift udseende">${avatarHTML(state.profile, 'md')}</button>
      <div><div class="big-points">⭐ ${state.points}</div><div class="muted">stjerner du kan bruge</div></div>
    </section>
    <div class="seg">
      <button class="${rewardsTab === 'shop' ? 'on' : ''}" data-tab="shop">🛍️ Butik</button>
      <button class="${rewardsTab === 'mine' ? 'on' : ''}" data-tab="mine">🎒 Mine ting</button>
      <button class="${rewardsTab === 'art' ? 'on' : ''}" data-tab="art">🎨 Tegninger</button>
      <button class="${rewardsTab === 'stats' ? 'on' : ''}" data-tab="stats">🗺️ Min rejse</button>
    </div>
    ${body}
  </div>`;
  $('#editAvatar').onclick = () => go('creator');
  $$('[data-tab]').forEach(b => { b.onclick = () => { sfx('tap'); SCREENS.rewards(b.dataset.tab); }; });
  $$('[data-cat]').forEach(b => { b.onclick = () => { shopCat = b.dataset.cat; sfx('tap'); SCREENS.rewards(); }; });
  $$('[data-art]').forEach(b => {
    b.onclick = () => {
      const a = state.gallery[+b.dataset.art], pg = CL_PAGE(a.page);
      sfx('tap');
      modal(`<div class="art-view">${coloringSVG(pg, a.fills, a.ink, 'cl-big')}<h2>${pg.icon} ${pg.name}</h2><p class="muted">Farvelagt ${fmtDate(a.date)}</p><button class="btn soft" id="artClose">Luk</button></div>`);
      $('#artClose').onclick = closeModal;
    };
  });
  $$('.shop-item').forEach(b => {
    b.onclick = () => {
      const slot = b.dataset.slot, id = b.dataset.id, it = findItem(slot, id);
      if (isOwned(slot, it)) {
        state.profile[slot] = (state.profile[slot] === id && REMOVABLE.includes(slot)) ? 'ingen' : id;
        save(); sfx('tap');
        if (slot === 'world') render(); else SCREENS.rewards();
      } else openBuy(slot, it, () => SCREENS.rewards());
    };
  });
};

function statsHTML() {
  const st = state.stats, r = st.records;
  const stat = (i, v, l) => `<div class="stat"><div class="si">${i}</div><b>${v}</b><small>${l}</small></div>`;
  const tried = GAMES.map(g => {
    const b = st.byGame[g.id], c = b ? b.completed : 0;
    return `<div class="tried ${c ? 'yes' : ''}"><span class="ti">${g.icon}</span><span class="tn">${g.title}</span>
      <span class="tc">${c ? `✅ ${c} gange · ${LEVEL(b.best).dot}` : 'Klar til at prøve ✨'}</span></div>`;
  }).join('');
  const recs = [
    ['🃏', 'Par fundet', r.total_pairs], ['🧠', 'Figurer fundet', r.total_found], ['🦉', 'Flotte ventninger', r.total_waits],
    ['🔍', 'Forskelle fundet', r.total_diffs], ['🎯', 'Mønstre løst', r.total_patterns], ['🚀', 'Rolige vejrtrækninger', r.total_breaths],
    ['🖼️', 'Puslespil lagt', r.total_puzzles], ['🎣', 'Fisk fanget', r.total_fish], ['🎨', 'Tegninger farvet', r.total_colorings],
    ['☀️', 'Rutiner klaret', r.total_routines], ['👣', 'Gange kommet frem', r.total_transits],
    ['🌟', 'Flest spil på én dag', r.maxGamesDay], ['🧩', 'Flest par i én runde', r.maxPairsRound],
  ].map(([i, l, v]) => `<div class="rec"><span>${i}</span><span class="rl">${l}</span><b>${v || 0}</b></div>`).join('');
  const owned = Object.keys(CATALOG).flatMap(slot => CATALOG[slot].filter(it => it.price > 0 && isOwned(slot, it)));
  return `<div class="stat-cards">
      ${stat('⭐', state.earned, 'stjerner samlet')}${stat('🏆', st.completed, 'spil klaret')}
      ${stat('🎁', owned.length, 'ting låst op')}${stat('📅', st.daysPlayed.length, 'dage med leg')}
    </div>
    <h2 class="section-h">Mine spil</h2><div class="tried-list">${tried}</div>
    <h2 class="section-h">Mine rekorder</h2><div class="recs">${recs}</div>
    <h2 class="section-h">Låst op</h2>
    <div class="card owned-row">${owned.length ? owned.map(it => `<span class="owned-ico" title="${esc(it.name)}">${it.icon || (it.color ? `<span class="swatch sm" style="background:${it.color}"></span>` : '🎁')}</span>`).join('') : '<span class="muted">Dine første ting venter i butikken 🛍️</span>'}</div>
    <div class="card cheer">🌟 Hver gang du spiller, bliver du lidt bedre. Du kan godt! 💪</div>`;
}

/* ---------- Forældreområde ---------- */
SCREENS.parentGate = () => {
  const a = 3 + rnd(7), b = 3 + rnd(7);
  app().innerHTML = `<div class="screen">${topbar({ back: true })}
    <div class="card gate-card">
      <div class="end-icon">👪</div>
      <h1>For voksne</h1>
      <p>Løs regnestykket for at åbne forældreområdet.</p>
      <div class="gate-q">${a} × ${b} = ?</div>
      <input id="gateIn" class="gate-in" inputmode="numeric" maxlength="3" autocomplete="off" aria-label="Svar">
      <div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, '✓'].map(k => `<button class="key" data-k="${k}">${k}</button>`).join('')}</div>
      <p class="gate-msg" id="gateMsg"></p>
    </div></div>`;
  const inp = $('#gateIn');
  const check = () => {
    if (+inp.value === a * b) go('parent');
    else { $('#gateMsg').textContent = 'Det var ikke rigtigt. Prøv igen.'; inp.value = ''; }
  };
  $$('.key').forEach(k => {
    k.onclick = () => {
      const v = k.dataset.k;
      if (v === '⌫') inp.value = inp.value.slice(0, -1);
      else if (v === '✓') check();
      else if (inp.value.length < 3) inp.value += v;
    };
  });
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') check(); });
};

function confirmButton(btn, fn) {
  let armed = false, t = null;
  const label = btn.textContent;
  btn.onclick = () => {
    if (armed) { clearTimeout(t); fn(); return; }
    armed = true; btn.classList.add('confirm'); btn.textContent = 'Tryk igen for at bekræfte';
    t = setTimeout(() => { armed = false; btn.classList.remove('confirm'); btn.textContent = label; }, 4000);
  };
}

SCREENS.parent = () => {
  if (!state.created && createdPlayers().length) switchPlayer(createdPlayers()[0].id);
  const s = state.settings, st = state.stats, td = day();
  const players = createdPlayers();
  const pName = esc(state.profile.name || 'Ny spiller');
  const wd = ['Søn', 'Man', 'Tir', 'Ons', 'Tor', 'Fre', 'Lør'];
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const dt = new Date(); dt.setDate(dt.getDate() - i);
    const v = state.days[dateKey(dt)] || {};
    days.push({ label: i === 0 ? 'I dag' : wd[dt.getDay()], g: v.games || 0, m: Math.round((v.seconds || 0) / 60), r: (v.rt && v.rt.morgen && v.rt.morgen.done ? '☀️' : '') + (v.rt && v.rt.aften && v.rt.aften.done ? '🌙' : '') });
  }
  const maxG = Math.max(1, ...days.map(x => x.g));
  const lvOpts = [['alle', 'Barnet vælger frit'], ['let', 'Kun Let'], ['letmellem', 'Let og Mellem'], ['mellem', 'Kun Mellem'], ['svaer', 'Kun Svær (+ Ekspert/Mester)']];
  const sel = (attr, val, opts) => `<select ${attr}>${opts.map(([v, l]) => `<option value="${v}" ${String(v) === String(val) ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
  const stat = (i, v, l) => `<div class="stat"><div class="si">${i}</div><b>${v}</b><small>${l}</small></div>`;
  const rows = GAMES.map(g => {
    const b = st.byGame[g.id] || { played: 0, completed: 0, levels: {}, last: null };
    return `<tr><td>${g.icon} ${g.title}</td><td>${b.played}</td><td>${b.completed}</td><td>${b.levels.let || 0} / ${b.levels.mellem || 0} / ${b.levels.svaer || 0}${g.extraLevels ? ` · 🟣 ${b.levels.ekspert || 0} · 🏆 ${b.levels.mester || 0}` : ''}</td><td>${b.last ? fmtDate(b.last) : '–'}</td></tr>`;
  }).join('');
  const r = st.records;

  app().innerHTML = `<div class="screen parent">${topbar({ back: true, title: '👪 Forældreområde' })}
    <section class="card"><h2>👥 Spillere</h2>
      ${players.length ? `<div class="player-rows">${players.map(({ id, s: ps }) => `
        <div class="player-row ${id === root.active ? 'on' : ''}">
          <span class="pr-av">${avatarHTML(ps.profile, 'sm', false)}</span>
          <span class="pr-name"><b>${esc(ps.profile.name)}</b><small>⭐ ${ps.points} · 🏆 ${ps.stats.completed} spil</small></span>
          ${id === root.active ? '<span class="pr-tag">Vises nu</span>' : `<button class="btn soft" data-show="${id}">Vis</button>`}
          <button class="btn danger" data-del="${id}">Slet</button>
        </div>`).join('')}</div>` : '<p class="note">Der er ingen spillere endnu.</p>'}
      ${players.length < MAX_PLAYERS ? `<div class="end-actions left"><button class="btn soft" id="addPlayer">➕ Tilføj spiller</button></div>` : ''}
      <p class="note">Hver spiller har sin egen figur, sine egne stjerner, statistik og indstillinger. Alt nedenfor gælder <b>${pName}</b>.</p>
    </section>

    <section class="card"><h2>Overblik – ${pName}</h2><div class="stat-cards">
      ${stat('⭐', state.points, 'point nu')}${stat('🌟', state.earned, 'optjent i alt')}
      ${stat('🏆', st.completed, 'spil gennemført')}${stat('⏱️', Math.round(td.seconds / 60) + ' min', 'spilletid i dag')}
    </div></section>

    <section class="card"><h2>Seneste 7 dage</h2>
      <div class="bars">${days.map(x => `<div class="bar"><b>${x.g}</b><div class="bar-track"><i style="height:${x.g / maxG * 100}%"></i></div><span>${x.label}</span><small>${x.m} min</small><em class="bar-rt">${x.r}</em></div>`).join('')}</div>
      <p class="note">Tal over søjlerne = gennemførte spil. Under = spilletid. ☀️ / 🌙 = morgen- / aftenrutinen blev klaret.</p>
    </section>

    <section class="card"><h2>Fremskridt pr. spil</h2>
      <div class="table-wrap"><table><thead><tr><th>Spil</th><th>Startet</th><th>Gennemført</th><th>🟢 / 🟡 / 🔴</th><th>Sidst</th></tr></thead><tbody>${rows}</tbody></table></div>
      <p class="note">Par fundet: ${r.total_pairs || 0} · Figurer fundet: ${r.total_found || 0} · Ventet ved stop-signal: ${r.total_waits || 0} · Forskelle: ${r.total_diffs || 0} · Mønstre: ${r.total_patterns || 0} · Vejrtrækninger: ${r.total_breaths || 0} · Puslespil: ${r.total_puzzles || 0} · Fisk: ${r.total_fish || 0}</p>
    </section>

    <section class="card"><h2>Tilgængelige spil og sværhedsgrader</h2>
      <div class="set-row"><label class="sr-label"><input type="checkbox" class="toggle" id="catT" ${s.categories ? 'checked' : ''}> 🗂️ Saml spillene i kategorier på forsiden</label></div>
      <p class="note">Med kategorier ser barnet kun ${GAME_CATS.map(c => c.icon + ' ' + c.name).join(', ')} – og vælger spillet bagefter. Det er mindre overvældende for de mindste. Er der kun ét spil slået til i en kategori, vises spillet direkte.</p>
      ${GAMES.map(g => `<div class="set-row"><label class="sr-label"><input type="checkbox" class="toggle" data-en="${g.id}" ${isEnabled(g.id) ? 'checked' : ''}> ${g.icon} ${g.title}</label>${sel(`data-lv="${g.id}" aria-label="Sværhedsgrad for ${g.title}"`, s.levels[g.id] || 'alle', lvOpts)}</div>`).join('')}
      <div class="set-row"><span>🔍 Antal forskelle i “Find forskellen”</span>${sel('id="diffSel"', s.diffCount, [[0, 'Automatisk (3 / 4 / 5)'], [1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, '6']])}</div>
    </section>

    <section class="card"><h2>Daglige spilgrænser</h2>
      <div class="set-row"><span>Antal spil pr. dag</span>${sel('id="limG"', s.dailyGames, [[0, 'Ingen grænse'], [2, '2 spil'], [3, '3 spil'], [5, '5 spil'], [8, '8 spil'], [10, '10 spil']])}</div>
      <div class="set-row"><span>Spilletid pr. dag</span>${sel('id="limM"', s.dailyMinutes, [[0, 'Ingen grænse'], [10, '10 min'], [15, '15 min'], [20, '20 min'], [30, '30 min'], [45, '45 min'], [60, '60 min']])}</div>
      <p class="note">Når grænsen er nået, får barnet en venlig besked. Et spil i gang afbrydes aldrig, og de rolige aktiviteter (Rolig-raketten, Farvelæg og Ro på) samt rutinerne er altid åbne.</p>
    </section>

    ${calmSettingsHTML()}
    ${transitSettingsHTML()}
    ${routineSettingsHTML()}

    <section class="card"><h2>Lyd</h2>
      <div class="set-row"><label class="sr-label"><input type="checkbox" class="toggle" id="sndT" ${s.sound ? 'checked' : ''}> 🔊 Lyde</label></div>
      <div class="set-row"><label class="sr-label"><input type="checkbox" class="toggle" id="spT" ${s.speech ? 'checked' : ''}> 🗣️ Oplæsning af instruktioner</label></div>
      ${voiceSettingsHTML()}
    </section>

    <section class="card"><h2>Nulstil</h2>
      <div class="end-actions left"><button class="btn danger" id="resetPts">Nulstil point for ${pName}</button><button class="btn danger" id="resetAll">Nulstil alt for ${pName} (ny figur)</button></div>
      <p class="note">Barnet mister aldrig point i spillet – kun her kan de nulstilles.</p>
    </section>

    <p class="note center">Mit Eventyr er lavet til leg, motivation og trivsel. Det er ikke en test, diagnose eller behandling.</p>
  </div>`;

  $$('[data-en]').forEach(i => { i.onchange = () => { s.enabled[i.dataset.en] = i.checked; save(); }; });
  $$('[data-lv]').forEach(x => { x.onchange = () => { s.levels[x.dataset.lv] = x.value; save(); }; });
  $('#diffSel').onchange = e => { s.diffCount = +e.target.value; save(); };
  $('#catT').onchange = e => { s.categories = e.target.checked; save(); };
  $('#limG').onchange = e => { s.dailyGames = +e.target.value; save(); };
  $('#limM').onchange = e => { s.dailyMinutes = +e.target.value; save(); };
  $('#sndT').onchange = e => { s.sound = e.target.checked; save(); $$('[data-act=sound]').forEach(b => { b.textContent = s.sound ? '🔊' : '🔇'; }); };
  $('#spT').onchange = e => { s.speech = e.target.checked; save(); };
  bindVoiceSettings();
  bindRoutineSettings();
  bindTransitSettings();
  bindCalmSettings();
  $$('[data-show]').forEach(b => { b.onclick = () => { switchPlayer(b.dataset.show); SCREENS.parent(); window.scrollTo(0, 0); }; });
  $$('[data-del]').forEach(b => confirmButton(b, () => {
    const name = root.players[b.dataset.del].profile.name;
    deletePlayer(b.dataset.del);
    toast(`${esc(name)} er slettet`);
    if (createdPlayers().length) SCREENS.parent(); else go('welcome');
  }));
  if ($('#addPlayer')) $('#addPlayer').onclick = () => { newPlayer(); go('creator'); };
  confirmButton($('#resetPts'), () => { state.points = 0; state.earned = 0; save(); toast('Point nulstillet'); SCREENS.parent(); });
  confirmButton($('#resetAll'), () => { state = defaultState(); save(); creatorTab = 'figure'; go('welcome'); });
};

/* ---------- Stemmevalg (forældreområde) ---------- */
function voiceSettingsHTML() {
  const s = state.settings, list = danishVoices().sort((a, b) => voiceScore(b) - voiceScore(a));
  const best = pickVoice();
  const opts = [['', `Automatisk – bedste stemme${best && !s.voice ? ` (${best.name})` : ''}`]]
    .concat(list.map(v => [v.name, (isNaturalVoice(v) ? '⭐ ' : '') + v.name]));
  const hasNatural = list.some(isNaturalVoice);
  return `<div id="voiceBox">
    <div class="set-row"><span>Stemme</span>
      <span class="voice-ctl"><select id="voiceSel" aria-label="Stemme">${opts.map(([v, l]) => `<option value="${esc(v)}" ${v === (s.voice || '') ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>
      <button class="btn soft" id="voiceTest" type="button">▶ Prøv</button></span></div>
    <div class="set-row"><span>Tempo</span><select id="rateSel">${[[0.8, 'Langsom'], [0.9, 'Lidt langsom'], [0.95, 'Normal'], [1.05, 'Lidt hurtig']].map(([v, l]) => `<option value="${v}" ${v === (s.speechRate || 0.95) ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
    ${!list.length ? `<p class="note">Der blev ikke fundet nogen dansk stemme på denne enhed. Se tippet nedenfor.</p>` : ''}
    ${!hasNatural ? `<p class="note">💡 <b>Tip til en mere naturlig stemme:</b><br>
      • <b>Computer:</b> Åbn spillet i <b>Microsoft Edge</b>. Den har de naturlige danske stemmer “Christel” og “Jeppe”.<br>
      • <b>iPad / iPhone:</b> Indstillinger → Tilgængelighed → Oplæst indhold → Stemmer → Dansk → hent “Sara (Forbedret)”.<br>
      • <b>Android:</b> Indstillinger → Tekst-til-tale → Googles talemaskine → installer dansk.<br>
      Genindlæs derefter siden.</p>` : `<p class="note">⭐ = naturlig stemme.</p>`}
  </div>`;
}
function bindVoiceSettings() {
  const s = state.settings;
  if (!$('#voiceSel')) return;
  $('#voiceSel').onchange = e => { s.voice = e.target.value; save(); say('Hej! Skal vi lege sammen?', true); };
  $('#rateSel').onchange = e => { s.speechRate = +e.target.value; save(); say('Hej! Skal vi lege sammen?', true); };
  $('#voiceTest').onclick = () => say('Hej! Skal vi lege sammen? Find to kort, der er ens.', true);
}
// Stemmer indlæses ofte forsinket – opdatér listen, når de er klar.
if ('speechSynthesis' in window) {
  try {
    speechSynthesis.addEventListener('voiceschanged', () => {
      if (current.screen === 'parent' && $('#voiceBox')) { $('#voiceBox').outerHTML = voiceSettingsHTML(); bindVoiceSettings(); }
    });
  } catch (e) { /* ældre browsere */ }
}

/* ---------- Start ---------- */
document.addEventListener('DOMContentLoaded', () => {
  if ('speechSynthesis' in window) { try { speechSynthesis.getVoices(); } catch (e) { /* */ } }
  const players = createdPlayers();
  if (players.length > 1) go('players');
  else if (players.length === 1) { switchPlayer(players[0].id); go('home'); }
  else go('welcome');
});
