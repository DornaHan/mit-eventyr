'use strict';
/* =========================================================
   Farvelæg – roligt kreativt spil uden tidspres og uden fejl.
   Tryk med 🪣 for at fylde et felt, eller tegn frit med 🖌️.
   Færdige tegninger gemmes i spillerens galleri.
   ========================================================= */

const CL_COLORS = [
  ['#FF6B6B', 'Rød'], ['#FF9F43', 'Orange'], ['#FFD93D', 'Gul'], ['#6BCB77', 'Grøn'],
  ['#2EC4B6', 'Turkis'], ['#4D96FF', 'Blå'], ['#9B5DE5', 'Lilla'], ['#F15BB5', 'Pink'],
  ['#A0522D', 'Brun'], ['#FFC8DD', 'Lyserød'], ['#3A3350', 'Sort'], ['#FFFFFF', 'Hvid'],
];
const CL_LINE = '#3A3350';
const GALLERY_MAX = 12;

function starPts(cx, cy, R, r, n) {
  n = n || 5;
  return Array.from({ length: n * 2 }, (_, i) => {
    const a = -Math.PI / 2 + i * Math.PI / n, rad = i % 2 ? r : R;
    return (cx + rad * Math.cos(a)).toFixed(1) + ',' + (cy + rad * Math.sin(a)).toFixed(1);
  }).join(' ');
}
const petals = (cx, cy, d, n, rx, ry) => Array.from({ length: n }, (_, k) => {
  const deg = k * 360 / n, a = deg * Math.PI / 180;
  const x = (cx + d * Math.cos(a)).toFixed(1), y = (cy + d * Math.sin(a)).toFixed(1);
  return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${deg} ${x} ${y})"/>`;
});
const BG = '<rect x="1.5" y="1.5" width="297" height="297"/>';

/* Tegninger: "shapes" kan farves (tegnes i rækkefølge, bagerst først), "details" er kun streger. */
const CL_PAGES = [
  {
    id: 'fisk', name: 'Fisken', icon: '🐟', level: 'let',
    shapes: [BG, '<path d="M0 250 Q75 230 150 250 T300 250 V300 H0 Z"/>', '<polygon points="200,150 262,102 262,198"/>',
      '<path d="M118 106 Q140 66 172 108 Z"/>', '<ellipse cx="140" cy="150" rx="75" ry="50"/>',
      '<circle cx="60" cy="62" r="13"/>', '<circle cx="86" cy="34" r="8"/>', '<circle cx="250" cy="52" r="11"/>'],
    details: `<circle cx="100" cy="140" r="7" fill="${CL_LINE}"/><path d="M70 160 Q80 167 89 160"/><path d="M122 124 Q134 150 122 176"/>`,
  },
  {
    id: 'sol', name: 'Sol og sky', icon: '☀️', level: 'let',
    shapes: [BG, '<ellipse cx="150" cy="335" rx="240" ry="110"/>', '<circle cx="80" cy="80" r="38"/>',
      '<path d="M165 125 Q158 92 190 94 Q200 64 232 78 Q264 70 266 102 Q292 108 282 125 Z"/>',
      '<path d="M55 230 Q55 196 70 202 Q82 184 94 202 Q110 196 108 230 Q82 244 55 230 Z"/>',
      '<path d="M200 240 Q200 206 215 212 Q227 194 239 212 Q255 206 253 240 Q227 254 200 240 Z"/>'],
    details: Array.from({ length: 8 }, (_, k) => { const a = k * Math.PI / 4; return `<path d="M${(80 + 48 * Math.cos(a)).toFixed(1)} ${(80 + 48 * Math.sin(a)).toFixed(1)} L${(80 + 64 * Math.cos(a)).toFixed(1)} ${(80 + 64 * Math.sin(a)).toFixed(1)}"/>`; }).join('')
      + '<path d="M82 240 V278"/><path d="M227 250 V285"/>',
  },
  {
    id: 'balloner', name: 'Balloner', icon: '🎈', level: 'let',
    shapes: [BG, '<ellipse cx="90" cy="105" rx="40" ry="50"/>', '<ellipse cx="160" cy="82" rx="40" ry="50"/>',
      '<ellipse cx="228" cy="118" rx="38" ry="48"/>', '<polygon points="132,258 168,276 168,258 132,276"/>'],
    details: '<path d="M90 155 Q110 210 150 267"/><path d="M160 132 Q140 200 150 267"/><path d="M228 166 Q200 220 150 267"/>'
      + '<path d="M72 85 Q76 70 88 66"/><path d="M142 62 Q146 47 158 43"/><path d="M212 98 Q216 83 228 79"/>',
  },
  {
    id: 'hus', name: 'Huset', icon: '🏡', level: 'mellem',
    shapes: [BG, '<rect x="0" y="230" width="300" height="70"/>', '<circle cx="255" cy="48" r="26"/>',
      '<rect x="35" y="170" width="20" height="62"/>', '<circle cx="45" cy="148" r="36"/>',
      '<rect x="190" y="72" width="20" height="45"/>', '<polygon points="92,132 165,68 238,132"/>',
      '<rect x="105" y="132" width="120" height="98"/>', '<rect x="150" y="175" width="32" height="55"/>',
      '<rect x="116" y="150" width="26" height="26"/>', '<rect x="190" y="150" width="26" height="26"/>',
      '<polygon points="152,230 180,230 200,300 132,300"/>'],
    details: `<path d="M129 150 V176 M116 163 H142"/><path d="M203 150 V176 M190 163 H216"/><circle cx="175" cy="205" r="3" fill="${CL_LINE}"/>`,
  },
  {
    id: 'blomst', name: 'Blomsten', icon: '🌷', level: 'mellem',
    shapes: [BG, '<polygon points="112,232 188,232 178,290 122,290"/>', '<rect x="102" y="216" width="96" height="18" rx="4"/>',
      '<rect x="145" y="135" width="10" height="82"/>', '<path d="M150 192 Q108 168 98 196 Q126 212 150 192 Z"/>',
      '<path d="M150 176 Q192 152 202 180 Q174 196 150 176 Z"/>', ...petals(150, 105, 33, 6, 25, 15), '<circle cx="150" cy="105" r="18"/>'],
    details: '',
  },
  {
    id: 'raket', name: 'Raketten', icon: '🚀', level: 'mellem',
    shapes: [BG, '<circle cx="242" cy="232" r="40"/>', `<polygon points="${starPts(55, 60, 16, 7)}"/>`,
      `<polygon points="${starPts(250, 70, 12, 5)}"/>`, `<polygon points="${starPts(60, 240, 13, 6)}"/>`,
      '<path d="M134 224 Q150 290 166 224 Z"/>', '<polygon points="126,178 98,232 130,220"/>', '<polygon points="174,178 202,232 170,220"/>',
      '<rect x="125" y="88" width="50" height="138" rx="10"/>', '<path d="M125 98 Q150 28 175 98 Z"/>', '<circle cx="150" cy="138" r="14"/>'],
    details: '<ellipse cx="242" cy="232" rx="62" ry="12"/><path d="M125 190 H175"/>',
  },
  {
    id: 'sommerfugl', name: 'Sommerfuglen', icon: '🦋', level: 'svaer',
    shapes: [BG, '<path d="M0 300 V270 Q30 255 60 270 Q90 255 120 270 Q150 255 180 270 Q210 255 240 270 Q270 255 300 270 V300 Z"/>',
      '<circle cx="32" cy="32" r="18"/>',
      '<path d="M148 140 C100 60 40 70 55 130 C65 160 120 160 148 150 Z"/>', '<path d="M152 140 C200 60 260 70 245 130 C235 160 180 160 152 150 Z"/>',
      '<path d="M148 156 C110 160 68 192 90 226 C110 252 140 210 148 172 Z"/>', '<path d="M152 156 C190 160 232 192 210 226 C190 252 160 210 152 172 Z"/>',
      '<circle cx="95" cy="110" r="14"/>', '<circle cx="122" cy="136" r="8"/>', '<circle cx="205" cy="110" r="14"/>', '<circle cx="178" cy="136" r="8"/>',
      '<circle cx="110" cy="202" r="10"/>', '<circle cx="190" cy="202" r="10"/>',
      '<ellipse cx="150" cy="162" rx="8" ry="48"/>', '<circle cx="150" cy="106" r="12"/>', '<circle cx="136" cy="68" r="5"/>', '<circle cx="164" cy="68" r="5"/>'],
    details: '<path d="M146 96 Q140 82 136 73"/><path d="M154 96 Q160 82 164 73"/>',
  },
  {
    id: 'slot', name: 'Slottet', icon: '🏰', level: 'svaer',
    shapes: [BG, '<rect x="0" y="250" width="300" height="50"/>',
      '<path d="M120 52 Q116 34 134 36 Q142 22 160 32 Q182 30 178 52 Z"/>',
      '<polygon points="65,55 65,32 88,40"/>', '<polygon points="235,55 235,32 258,40"/>',
      '<rect x="40" y="110" width="50" height="140"/>', '<rect x="210" y="110" width="50" height="140"/>',
      '<polygon points="34,110 65,55 96,110"/>', '<polygon points="204,110 235,55 266,110"/>',
      '<rect x="90" y="150" width="120" height="100"/>',
      '<rect x="90" y="135" width="20" height="15"/>', '<rect x="123" y="135" width="20" height="15"/>',
      '<rect x="157" y="135" width="20" height="15"/>', '<rect x="190" y="135" width="20" height="15"/>',
      '<path d="M128 250 V210 Q150 182 172 210 V250 Z"/>', '<rect x="57" y="140" width="16" height="22" rx="8"/>',
      '<rect x="227" y="140" width="16" height="22" rx="8"/>', '<circle cx="112" cy="178" r="8"/>', '<circle cx="188" cy="178" r="8"/>',
      '<polygon points="128,250 172,250 188,300 112,300"/>'],
    details: '<path d="M150 190 V250"/>',
  },
  {
    id: 'hav', name: 'Under havet', icon: '🐙', level: 'svaer',
    shapes: [BG, '<path d="M0 255 Q80 235 160 255 T300 250 V300 H0 Z"/>',
      '<path d="M40 255 Q25 220 45 190 Q60 160 45 130 Q72 160 62 190 Q50 225 60 255 Z"/>', '<path d="M262 255 Q246 215 266 178 Q282 215 278 255 Z"/>',
      '<polygon points="96,95 116,80 116,110"/>', '<ellipse cx="72" cy="95" rx="28" ry="17"/>',
      '<polygon points="242,70 260,56 260,84"/>', '<ellipse cx="220" cy="70" rx="24" ry="15"/>',
      ...[[128, -20], [143, -7], [160, 7], [176, 20]].map(([x, r]) => `<ellipse cx="${x}" cy="206" rx="8" ry="28" transform="rotate(${r} ${x} 206)"/>`),
      '<ellipse cx="152" cy="168" rx="36" ry="32"/>', `<polygon points="${starPts(236, 262, 22, 9)}"/>`,
      '<path d="M88 276 Q104 246 120 276 Z"/>', '<circle cx="150" cy="62" r="8"/>', '<circle cx="160" cy="40" r="5"/>', '<circle cx="58" cy="48" r="6"/>'],
    details: `<circle cx="62" cy="91" r="3.5" fill="${CL_LINE}"/><circle cx="210" cy="66" r="3" fill="${CL_LINE}"/>`
      + `<circle cx="140" cy="164" r="4.5" fill="${CL_LINE}"/><circle cx="164" cy="164" r="4.5" fill="${CL_LINE}"/><path d="M142 180 Q152 188 162 180"/>`,
  },
];
const CL_PAGE = id => CL_PAGES.find(p => p.id === id);

/* Bygger tegningen som SVG: felter med kontur (bagerst først, så skjulte kanter dækkes) → frihåndslag → detaljer. */
function coloringSVG(page, fills, ink, cls) {
  fills = fills || [];
  const regions = page.shapes.map((s, i) => s.replace(/^<(\w+)/, `<$1 data-r="${i}" fill="${fills[i] || '#FFFFFF'}"`)).join('');
  const strokes = (ink || []).map(s => `<path d="${s.d}" stroke="${s.c}" stroke-width="${s.w}"/>`).join('');
  return `<svg class="${cls || 'cl-svg'}" viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <g class="cl-fill" stroke="${CL_LINE}" stroke-width="3" stroke-linejoin="round">${regions}</g>
    <g class="cl-ink" fill="none" stroke-linecap="round" stroke-linejoin="round" pointer-events="none">${strokes}</g>
    <g class="cl-line" fill="none" stroke="${CL_LINE}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" pointer-events="none">${page.details}</g>
  </svg>`;
}

DEMOS.farvelaeg = `<div class="demo-cl">${coloringSVG(CL_PAGES[0], ['#FFF6D8', '#FFD93D', '#FF9F43', '#9B5DE5', '#4D96FF'], [], 'cl-thumb')}<span class="cl-dbrush">🖌️</span></div>`;

GAME_IMPL.farvelaeg = api => {
  const pages = CL_PAGES.filter(p => p.level === api.level);

  function chooser() {
    api.instr('Vælg en tegning 🎨', 'Vælg den tegning, du vil farvelægge.');
    api.progress(0, 0);
    api.stage.innerHTML = `<div class="cl-pick">${pages.map(p => `
      <button class="cl-pick-item" data-p="${p.id}">${coloringSVG(p, [], [], 'cl-thumb')}<span>${p.icon} ${p.name}</span></button>`).join('')}</div>`;
    $$('.cl-pick-item', api.stage).forEach(b => { b.onclick = () => { api.sfx('tap'); paint(CL_PAGE(b.dataset.p)); }; });
  }

  function paint(page) {
    const fills = page.shapes.map(() => null), ink = [], undo = [];
    let color = CL_COLORS[0][0], tool = 'fill', colored = 0;
    const total = page.shapes.length;

    api.stage.innerHTML = `<div class="cl-wrap">
      <div class="cl-canvas" id="clCanvas">${coloringSVG(page, [], [])}</div>
      <div class="cl-tools">
        <div class="cl-modes">
          <button class="cl-mode on" data-tool="fill" aria-label="Fyld">🪣<small>Fyld</small></button>
          <button class="cl-mode" data-tool="brush" aria-label="Pensel">🖌️<small>Tegn</small></button>
          <button class="cl-mode" id="clUndo" aria-label="Fortryd" disabled>↩️<small>Fortryd</small></button>
        </div>
        <div class="cl-palette">${CL_COLORS.map(([c, n], i) => `<button class="cl-color ${i === 0 ? 'on' : ''}" data-c="${c}" style="--c:${c}" aria-label="${n}"></button>`).join('')}</div>
        <button class="btn primary big" id="clDone" disabled>Færdig ✓</button>
      </div>
    </div>`;
    api.instr('Vælg en farve og tryk 🎨', 'Vælg en farve. Tryk på tegningen for at farve den.');
    api.progress(0, total);

    const svg = $('.cl-svg', api.stage), inkG = $('.cl-ink', svg), undoBtn = $('#clUndo'), doneBtn = $('#clDone');
    const refresh = () => {
      colored = fills.filter(Boolean).length;
      api.progress(colored, total);
      undoBtn.disabled = !undo.length;
      doneBtn.disabled = !colored && !ink.length;
    };

    $$('.cl-color', api.stage).forEach(b => {
      b.onclick = () => { color = b.dataset.c; api.sfx('tap'); $$('.cl-color', api.stage).forEach(x => x.classList.toggle('on', x === b)); };
    });
    $$('[data-tool]', api.stage).forEach(b => {
      b.onclick = () => { tool = b.dataset.tool; api.sfx('tap'); $$('[data-tool]', api.stage).forEach(x => x.classList.toggle('on', x === b)); };
    });
    undoBtn.onclick = () => {
      const u = undo.pop(); if (!u) return;
      if (u.type === 'fill') { fills[u.i] = u.prev; u.el.setAttribute('fill', u.prev || '#FFFFFF'); }
      else { ink.pop(); u.el.remove(); }
      api.sfx('flip'); refresh();
    };

    const toSvg = e => {
      const m = svg.getScreenCTM();
      if (!m) return { x: 0, y: 0 };
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
      return { x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10 };
    };
    let stroke = null;
    svg.addEventListener('pointerdown', e => {
      if (e.button > 0 || !api.alive()) return;
      e.preventDefault();
      if (tool === 'fill') {
        const r = e.target.closest('[data-r]');
        if (!r) return;
        const i = +r.dataset.r;
        if ((fills[i] || '#FFFFFF') === color) return;
        undo.push({ type: 'fill', i, prev: fills[i], el: r });
        fills[i] = color; r.setAttribute('fill', color);
        r.classList.remove('cl-pop'); void r.getBBox(); r.classList.add('cl-pop');
        api.sfx('tap');
        refresh();
        if (colored === total) api.good('Hvor er det flot! 🌈');
        else if (undo.length % 6 === 0) api.bubble(pick(['Smukke farver! 🎨', 'Flot! ✨', 'Hvor fint! 🌟']));
        return;
      }
      try { svg.setPointerCapture(e.pointerId); } catch (err) { /* */ }
      const p = toSvg(e);
      const el = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      el.setAttribute('stroke', color); el.setAttribute('stroke-width', 8);
      stroke = { el, pts: [p], d: `M${p.x} ${p.y} l0.1 0` };
      el.setAttribute('d', stroke.d);
      inkG.appendChild(el);
    });
    svg.addEventListener('pointermove', e => {
      if (!stroke) return;
      const p = toSvg(e), q = stroke.pts[stroke.pts.length - 1];
      if (Math.hypot(p.x - q.x, p.y - q.y) < 2) return;
      stroke.pts.push(p);
      stroke.d = 'M' + stroke.pts.map(o => o.x + ' ' + o.y).join(' L');
      stroke.el.setAttribute('d', stroke.d);
    });
    const endStroke = () => {
      if (!stroke) return;
      ink.push({ d: stroke.d, c: color, w: 8 });
      undo.push({ type: 'ink', el: stroke.el });
      stroke = null; refresh();
    };
    svg.addEventListener('pointerup', endStroke);
    svg.addEventListener('pointercancel', endStroke);

    doneBtn.onclick = () => {
      if (doneBtn.disabled) return;
      state.gallery = state.gallery || [];
      state.gallery.unshift({ page: page.id, fills: fills.slice(), ink: ink.slice(), date: todayStr() });
      state.gallery.length = Math.min(state.gallery.length, GALLERY_MAX);
      api.metric('colorings');
      api.done();
    };
  }

  chooser();
};
