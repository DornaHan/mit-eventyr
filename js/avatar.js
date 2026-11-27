'use strict';
/* =========================================================
   Figur-katalog og tegning af figuren (SVG)
   ========================================================= */

const CATALOG = {
  figure: [
    { id: 'barn', name: 'Barn', icon: '🧒', price: 0 },
    { id: 'kanin', name: 'Kanin', icon: '🐰', price: 0 },
    { id: 'kat', name: 'Kat', icon: '🐱', price: 0 },
    { id: 'bjorn', name: 'Bjørn', icon: '🐻', price: 0 },
  ],
  skin: [
    { id: 's1', name: 'Lys', color: '#FDE3CF', price: 0 },
    { id: 's2', name: 'Fersken', color: '#F5C9A3', price: 0 },
    { id: 's3', name: 'Gylden', color: '#DDA77A', price: 0 },
    { id: 's4', name: 'Brun', color: '#B37B50', price: 0 },
    { id: 's5', name: 'Mørkebrun', color: '#7C5134', price: 0 },
    { id: 's6', name: 'Hvid pels', color: '#F6F1EA', price: 0 },
    { id: 's7', name: 'Lilla magi', color: '#D9C6F0', price: 20 },
    { id: 's8', name: 'Mint magi', color: '#BFE6D2', price: 20 },
    { id: 's9', name: 'Himmelblå', color: '#BFDDF7', price: 20 },
  ],
  hairStyle: [
    { id: 'kort', name: 'Kort hår', price: 0 },
    { id: 'langt', name: 'Langt hår', price: 0 },
    { id: 'krol', name: 'Krøller', price: 0 },
    { id: 'hestehale', name: 'Hestehale', price: 0 },
    { id: 'pigget', name: 'Pigget', price: 0 },
    { id: 'ingen', name: 'Intet hår', price: 0 },
    { id: 'knold', name: 'Knold', price: 30 },
    { id: 'fletninger', name: 'Fletninger', price: 40 },
  ],
  hairColor: [
    { id: 'h1', name: 'Sort', color: '#2B2230', price: 0 },
    { id: 'h2', name: 'Brun', color: '#6B4228', price: 0 },
    { id: 'h3', name: 'Lysebrun', color: '#A8703F', price: 0 },
    { id: 'h4', name: 'Blond', color: '#E9C46A', price: 0 },
    { id: 'h5', name: 'Rød', color: '#D9622B', price: 0 },
    { id: 'h6', name: 'Lyserød', color: '#F49AC1', price: 20 },
    { id: 'h7', name: 'Blå', color: '#7FB2F0', price: 20 },
    { id: 'h8', name: 'Lilla', color: '#A98BE0', price: 20 },
    { id: 'h9', name: 'Grøn', color: '#7ACB91', price: 25 },
  ],
  outfit: [
    { id: 'bluse', name: 'Bluse', price: 0 },
    { id: 'kjole', name: 'Kjole', price: 0 },
    { id: 'overall', name: 'Overall', price: 0 },
    { id: 'superhelt', name: 'Superhelt', price: 50 },
    { id: 'astronaut', name: 'Astronaut', price: 60 },
    { id: 'troldkappe', name: 'Troldkappe', price: 70 },
  ],
  outfitColor: [
    { id: 'o1', name: 'Rosa', color: '#FF9AA2', price: 0 },
    { id: 'o2', name: 'Gul', color: '#FFD27F', price: 0 },
    { id: 'o3', name: 'Blå', color: '#8FD3FE', price: 0 },
    { id: 'o4', name: 'Grøn', color: '#A8E6A1', price: 0 },
    { id: 'o5', name: 'Lilla', color: '#C3A6FF', price: 0 },
    { id: 'o6', name: 'Orange', color: '#FFB37F', price: 0 },
    { id: 'o7', name: 'Guld', color: '#F6C945', price: 30 },
    { id: 'o8', name: 'Natblå', color: '#5B6FD8', price: 30 },
  ],
  shoes: [
    { id: 'sh1', name: 'Røde sko', color: '#E85D75', price: 0 },
    { id: 'sh2', name: 'Blå sko', color: '#4D8FE0', price: 0 },
    { id: 'sh3', name: 'Hvide sko', color: '#FFFFFF', price: 0 },
    { id: 'sh4', name: 'Grønne sko', color: '#5CBF7A', price: 0 },
    { id: 'sh5', name: 'Glimmersko', color: '#F6C945', type: 'glimmer', price: 30 },
    { id: 'sh6', name: 'Raketsko', color: '#E85D75', type: 'raket', price: 50 },
  ],
  glasses: [
    { id: 'ingen', name: 'Ingen briller', price: 0 },
    { id: 'runde', name: 'Runde briller', price: 0 },
    { id: 'sol', name: 'Solbriller', price: 25 },
    { id: 'stjerne', name: 'Stjernebriller', price: 35 },
  ],
  hat: [
    { id: 'ingen', name: 'Ingen hat', price: 0 },
    { id: 'kasket', name: 'Kasket', price: 0 },
    { id: 'blomster', name: 'Blomsterkrans', price: 25 },
    { id: 'krone', name: 'Krone', price: 45 },
    { id: 'troldhat', name: 'Troldmandshat', price: 55 },
  ],
  wings: [
    { id: 'ingen', name: 'Ingen vinger', price: 0 },
    { id: 'fe', name: 'Fevinger', price: 40 },
    { id: 'sommerfugl', name: 'Sommerfuglevinger', price: 50 },
    { id: 'drage', name: 'Dragevinger', price: 70 },
  ],
  backpack: [
    { id: 'ingen', name: 'Ingen rygsæk', price: 0 },
    { id: 'rygsaek', name: 'Rygsæk', price: 0 },
    { id: 'raket', name: 'Raket-rygsæk', price: 60 },
  ],
  pet: [
    { id: 'ingen', name: 'Intet kæledyr', price: 0 },
    { id: 'hvalp', name: 'Hvalp', icon: '🐶', price: 40 },
    { id: 'killing', name: 'Killing', icon: '🐱', price: 40 },
    { id: 'kanin', name: 'Kanin', icon: '🐰', price: 40 },
    { id: 'skildpadde', name: 'Skildpadde', icon: '🐢', price: 45 },
    { id: 'enhjorning', name: 'Enhjørning', icon: '🦄', price: 80 },
    { id: 'drage', name: 'Lille drage', icon: '🐲', price: 90 },
  ],
  magic: [
    { id: 'ingen', name: 'Ingen magi', price: 0 },
    { id: 'ballon', name: 'Ballon', icon: '🎈', price: 15 },
    { id: 'stjerne', name: 'Stjerne', icon: '⭐', price: 25 },
    { id: 'stav', name: 'Tryllestav', icon: '🪄', price: 30 },
    { id: 'krystal', name: 'Krystalkugle', icon: '🔮', price: 50 },
    { id: 'regnbue', name: 'Regnbue', icon: '🌈', price: 60 },
  ],
  world: [
    { id: 'sky', name: 'Skyøen', icon: '☁️', price: 0 },
    { id: 'hav', name: 'Havbunden', icon: '🐠', price: 60 },
    { id: 'rum', name: 'Rummet', icon: '🚀', price: 80 },
    { id: 'slik', name: 'Slikskoven', icon: '🍭', price: 100 },
    { id: 'regnbue', name: 'Regnbuedalen', icon: '🌈', price: 120 },
  ],
};

function findItem(slot, id) {
  const list = CATALOG[slot] || [];
  return list.find(i => i.id === id) || list[0];
}

function shade(hex, amt) {
  let c = hex.replace('#', '');
  if (c.length === 3) c = c.split('').map(x => x + x).join('');
  const n = parseInt(c, 16);
  let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const t = amt < 0 ? 0 : 255, p = Math.abs(amt);
  r = Math.round((t - r) * p + r);
  g = Math.round((t - g) * p + g);
  b = Math.round((t - b) * p + b);
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

function starPath(cx, cy, R, r) {
  r = r || R * 0.45;
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5;
    const rad = i % 2 ? r : R;
    d += (i ? 'L' : 'M') + (cx + rad * Math.cos(a)).toFixed(1) + ',' + (cy + rad * Math.sin(a)).toFixed(1);
  }
  return d + 'Z';
}

const FRINGE = 'M52,84 C50,30 150,30 148,84 C136,64 118,56 100,58 C82,56 64,64 52,84Z';

function avatarSVG(p, viewBox) {
  viewBox = viewBox || '0 -30 200 290';
  const skin = findItem('skin', p.skin).color;
  const hair = findItem('hairColor', p.hairColor).color;
  const oc = findItem('outfitColor', p.outfitColor).color;
  const shoe = findItem('shoes', p.shoes);
  const fig = p.figure, hs = p.hairStyle, of = p.outfit;
  const skinD = shade(skin, -0.14);
  const ink = '#2D2440';
  let s = '';

  /* 1. Vinger */
  if (p.wings === 'fe' || p.wings === 'sommerfugl') {
    const big = p.wings === 'fe' ? '#E3F5FF' : '#FFB5D0';
    const small = p.wings === 'fe' ? '#F3E6FF' : '#FFD38A';
    const st = p.wings === 'fe' ? '#9FD3F2' : '#F08BB0';
    s += `<g opacity=".92" stroke="${st}" stroke-width="3">
      <ellipse cx="52" cy="140" rx="42" ry="24" fill="${big}" transform="rotate(-30 52 140)"/>
      <ellipse cx="148" cy="140" rx="42" ry="24" fill="${big}" transform="rotate(30 148 140)"/>
      <ellipse cx="60" cy="182" rx="26" ry="15" fill="${small}" transform="rotate(25 60 182)"/>
      <ellipse cx="140" cy="182" rx="26" ry="15" fill="${small}" transform="rotate(-25 140 182)"/></g>`;
    if (p.wings === 'sommerfugl') s += `<g fill="#fff" opacity=".8"><circle cx="38" cy="130" r="5"/><circle cx="162" cy="130" r="5"/><circle cx="52" cy="184" r="4"/><circle cx="148" cy="184" r="4"/></g>`;
  } else if (p.wings === 'drage') {
    const w = `<path d="M72,135 C40,95 18,92 8,104 C24,112 22,124 12,134 C28,138 30,150 22,162 C40,160 52,168 72,175Z" fill="#8ED081" stroke="#5DA453" stroke-width="3" stroke-linejoin="round"/>`;
    s += w + `<g transform="translate(200,0) scale(-1,1)">${w}</g>`;
  }

  /* 2. Kappe */
  if (of === 'superhelt') s += `<path d="M70,128 L130,128 L152,220 Q100,230 48,220Z" fill="#E85D75"/>`;

  /* 3. Rygsæk */
  let bc = null;
  if (p.backpack && p.backpack !== 'ingen') {
    const raket = p.backpack === 'raket';
    bc = raket ? '#B8C4D6' : '#F4A259';
    s += `<rect x="54" y="128" width="92" height="66" rx="18" fill="${bc}" stroke="${shade(bc, -0.2)}" stroke-width="3"/>`;
    if (raket) s += `<path d="M66,194 Q72,222 78,194Z" fill="#FFB347"/><path d="M122,194 Q128,222 134,194Z" fill="#FFB347"/><path d="M69,194 Q72,210 75,194Z" fill="#FFE08A"/><path d="M125,194 Q128,210 131,194Z" fill="#FFE08A"/>`;
  }

  /* 4. Hår bagved */
  if (hs === 'langt') s += `<path d="M50,86 C46,36 154,36 150,86 L156,156 Q100,172 44,156Z" fill="${hair}"/>`;
  if (hs === 'hestehale') s += `<path d="M138,52 C184,50 184,122 160,142 C166,110 160,82 134,70Z" fill="${hair}"/>`;
  if (hs === 'knold') s += `<circle cx="100" cy="30" r="20" fill="${hair}"/>`;

  /* 5. Ører */
  if (fig === 'kanin') {
    s += `<g transform="rotate(-12 80 40)"><ellipse cx="80" cy="16" rx="13" ry="34" fill="${skin}" stroke="${skinD}" stroke-width="2"/><ellipse cx="80" cy="20" rx="6" ry="24" fill="#F7B6C8"/></g>
          <g transform="rotate(12 120 40)"><ellipse cx="120" cy="16" rx="13" ry="34" fill="${skin}" stroke="${skinD}" stroke-width="2"/><ellipse cx="120" cy="20" rx="6" ry="24" fill="#F7B6C8"/></g>`;
  } else if (fig === 'kat') {
    s += `<path d="M56,66 L62,14 L96,42Z" fill="${skin}" stroke="${skinD}" stroke-width="2" stroke-linejoin="round"/><path d="M64,52 L67,28 L86,43Z" fill="#F7B6C8"/>
          <path d="M144,66 L138,14 L104,42Z" fill="${skin}" stroke="${skinD}" stroke-width="2" stroke-linejoin="round"/><path d="M136,52 L133,28 L114,43Z" fill="#F7B6C8"/>`;
  } else if (fig === 'bjorn') {
    s += `<circle cx="62" cy="46" r="18" fill="${skin}" stroke="${skinD}" stroke-width="2"/><circle cx="62" cy="46" r="9" fill="${skinD}"/>
          <circle cx="138" cy="46" r="18" fill="${skin}" stroke="${skinD}" stroke-width="2"/><circle cx="138" cy="46" r="9" fill="${skinD}"/>`;
  } else {
    s += `<circle cx="53" cy="92" r="10" fill="${skin}"/><circle cx="147" cy="92" r="10" fill="${skin}"/>`;
  }

  /* 6. Ben og sko */
  const bare = of === 'kjole' || of === 'troldkappe';
  const legC = bare ? skin : ({ bluse: '#5B6FA8', overall: shade(oc, -0.25), superhelt: shade(oc, -0.3), astronaut: '#E6ECF4' }[of] || '#5B6FA8');
  s += `<rect x="78" y="186" width="17" height="44" rx="8" fill="${legC}"/><rect x="105" y="186" width="17" height="44" rx="8" fill="${legC}"/>`;
  const sc = shoe.color, scD = shade(sc, -0.25);
  s += `<ellipse cx="85" cy="231" rx="15" ry="9" fill="${sc}" stroke="${scD}" stroke-width="2.5"/><ellipse cx="115" cy="231" rx="15" ry="9" fill="${sc}" stroke="${scD}" stroke-width="2.5"/>`;
  if (shoe.type === 'glimmer') s += `<g fill="#fff"><circle cx="80" cy="229" r="1.8"/><circle cx="89" cy="233" r="1.5"/><circle cx="111" cy="229" r="1.8"/><circle cx="120" cy="233" r="1.5"/></g>`;
  if (shoe.type === 'raket') s += `<path d="M71,231 Q58,236 69,241Z" fill="#FFB347"/><path d="M129,231 Q142,236 131,241Z" fill="#FFB347"/>`;

  /* 7. Arme */
  const sleeve = of === 'astronaut' ? '#F1F5FA' : oc;
  s += `<path d="M72,136 Q54,154 50,178" stroke="${sleeve}" stroke-width="16" stroke-linecap="round" fill="none"/>
        <path d="M128,136 Q146,154 150,178" stroke="${sleeve}" stroke-width="16" stroke-linecap="round" fill="none"/>
        <circle cx="50" cy="184" r="9" fill="${skin}"/><circle cx="150" cy="184" r="9" fill="${skin}"/>`;

  /* 8. Krop / tøj */
  if (of === 'kjole') {
    s += `<path d="M78,122 L122,122 Q130,124 131,136 L148,200 Q100,214 52,200 L69,136 Q70,124 78,122Z" fill="${oc}"/><rect x="70" y="150" width="60" height="7" rx="3" fill="${shade(oc, -0.15)}"/>`;
  } else if (of === 'troldkappe') {
    s += `<path d="M78,122 L122,122 Q130,124 132,136 L152,222 Q100,234 48,222 L68,136 Q70,124 78,122Z" fill="${oc}"/>
          <path d="${starPath(84, 176, 7)}" fill="#fff" opacity=".9"/><path d="${starPath(116, 202, 6)}" fill="#fff" opacity=".9"/><path d="${starPath(102, 148, 5)}" fill="#fff" opacity=".9"/>`;
  } else if (of === 'overall') {
    s += `<rect x="66" y="122" width="68" height="72" rx="22" fill="#FFF7E6"/><path d="M74,150 L126,150 L126,196 Q100,204 74,196Z" fill="${oc}"/>
          <path d="M80,124 L80,152 M120,124 L120,152" stroke="${oc}" stroke-width="7" stroke-linecap="round"/><circle cx="80" cy="156" r="3" fill="#fff"/><circle cx="120" cy="156" r="3" fill="#fff"/>`;
  } else if (of === 'astronaut') {
    s += `<rect x="66" y="122" width="68" height="74" rx="22" fill="#F1F5FA" stroke="#C9D3E0" stroke-width="3"/><rect x="84" y="146" width="32" height="22" rx="6" fill="${oc}"/>
          <circle cx="92" cy="157" r="3" fill="#fff"/><circle cx="100" cy="157" r="3" fill="#FFE08A"/><circle cx="108" cy="157" r="3" fill="#fff"/>`;
  } else {
    s += `<rect x="66" y="122" width="68" height="74" rx="22" fill="${oc}"/>`;
    if (of === 'superhelt') s += `<path d="${starPath(100, 158, 15)}" fill="#FFE08A" stroke="#F2B705" stroke-width="2" stroke-linejoin="round"/><rect x="66" y="180" width="68" height="7" fill="${shade(oc, -0.2)}"/>`;
    else s += `<path d="M86,122 Q100,134 114,122" fill="${shade(oc, -0.12)}"/>`;
  }

  /* 9. Rygsækstropper */
  if (bc) s += `<path d="M74,126 L78,176 M126,126 L122,176" stroke="${shade(bc, -0.1)}" stroke-width="6" stroke-linecap="round"/>`;

  /* 10. Hoved */
  s += `<circle cx="100" cy="84" r="48" fill="${skin}"/>`;

  /* 11. Ansigt */
  if (fig === 'bjorn') s += `<ellipse cx="100" cy="106" rx="18" ry="13" fill="${shade(skin, 0.35)}"/>`;
  s += `<ellipse cx="82" cy="86" rx="6" ry="7.5" fill="${ink}"/><ellipse cx="118" cy="86" rx="6" ry="7.5" fill="${ink}"/>
        <circle cx="84.5" cy="83" r="2.3" fill="#fff"/><circle cx="120.5" cy="83" r="2.3" fill="#fff"/>
        <circle cx="68" cy="104" r="8" fill="#FF8FA3" opacity=".45"/><circle cx="132" cy="104" r="8" fill="#FF8FA3" opacity=".45"/>`;
  if (fig !== 'barn') s += `<path d="M94,98 L106,98 L100,105Z" fill="${fig === 'bjorn' ? '#4A3528' : '#EC7F9B'}" stroke-linejoin="round"/>`;
  const my = fig === 'barn' ? 106 : 109;
  s += `<path d="M88,${my} Q100,${my + 12} 112,${my}" stroke="${ink}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  if (fig === 'kat') s += `<path d="M60,100 L76,102 M60,108 L76,106 M140,100 L124,102 M140,108 L124,106" stroke="${ink}" stroke-width="1.6" opacity=".45" stroke-linecap="round"/>`;

  /* 12. Hår foran */
  if (['kort', 'langt', 'hestehale', 'knold', 'fletninger'].includes(hs)) s += `<path d="${FRINGE}" fill="${hair}"/>`;
  if (hs === 'krol') {
    let c = '';
    for (let i = 0; i <= 8; i++) {
      const a = Math.PI + i * Math.PI / 8;
      c += `<circle cx="${(100 + 44 * Math.cos(a)).toFixed(1)}" cy="${(78 + 40 * Math.sin(a)).toFixed(1)}" r="15"/>`;
    }
    s += `<g fill="${hair}">${c}</g>`;
  }
  if (hs === 'pigget') s += `<path d="M52,86 L56,52 L68,60 L72,32 L88,48 L100,22 L112,48 L128,32 L132,60 L144,52 L148,86 C134,64 66,64 52,86Z" fill="${hair}" stroke-linejoin="round"/>`;
  if (hs === 'hestehale') s += `<circle cx="146" cy="62" r="5" fill="#FF8FB1"/>`;
  if (hs === 'fletninger') {
    s += `<g fill="${hair}"><circle cx="54" cy="112" r="10"/><circle cx="52" cy="130" r="9"/><circle cx="51" cy="146" r="8"/><circle cx="146" cy="112" r="10"/><circle cx="148" cy="130" r="9"/><circle cx="149" cy="146" r="8"/></g>
          <circle cx="51" cy="157" r="4" fill="#FF8FB1"/><circle cx="149" cy="157" r="4" fill="#FF8FB1"/>`;
  }

  /* 13. Briller */
  if (p.glasses === 'runde') {
    s += `<g fill="rgba(255,255,255,.25)" stroke="#3A3350" stroke-width="3.5"><circle cx="82" cy="87" r="13"/><circle cx="118" cy="87" r="13"/><path d="M95,86 Q100,82 105,86" fill="none"/></g>`;
  } else if (p.glasses === 'sol') {
    s += `<rect x="66" y="78" width="30" height="20" rx="8" fill="${ink}"/><rect x="104" y="78" width="30" height="20" rx="8" fill="${ink}"/><path d="M96,86 L104,86" stroke="${ink}" stroke-width="4"/>
          <path d="M72,83 L80,83" stroke="#fff" stroke-width="2.5" opacity=".6" stroke-linecap="round"/><path d="M110,83 L118,83" stroke="#fff" stroke-width="2.5" opacity=".6" stroke-linecap="round"/>`;
  } else if (p.glasses === 'stjerne') {
    s += `<path d="${starPath(82, 87, 16)}" fill="rgba(255,182,213,.55)" stroke="#E85D9A" stroke-width="3" stroke-linejoin="round"/>
          <path d="${starPath(118, 87, 16)}" fill="rgba(255,182,213,.55)" stroke="#E85D9A" stroke-width="3" stroke-linejoin="round"/><path d="M95,86 L105,86" stroke="#E85D9A" stroke-width="3"/>`;
  }

  /* 14. Hatte */
  if (p.hat === 'kasket') {
    s += `<path d="M54,70 C54,20 146,20 146,70Z" fill="#5AA9E6"/><path d="M118,64 Q172,60 170,72 Q142,78 116,72Z" fill="#3F8FD0"/><circle cx="100" cy="26" r="5" fill="#3F8FD0"/>`;
  } else if (p.hat === 'blomster') {
    let f = '';
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (1.08 + i * 0.14);
      f += `<text x="${(100 + 46 * Math.cos(a)).toFixed(1)}" y="${(76 + 42 * Math.sin(a)).toFixed(1)}" font-size="20" text-anchor="middle" dominant-baseline="central">${i % 2 ? '🌼' : '🌸'}</text>`;
    }
    s += f;
  } else if (p.hat === 'krone') {
    s += `<path d="M68,48 L72,14 L86,32 L100,8 L114,32 L128,14 L132,48Z" fill="#FFD447" stroke="#E0A800" stroke-width="3" stroke-linejoin="round"/>
          <circle cx="100" cy="38" r="5" fill="#FF6FA0"/><circle cx="82" cy="40" r="3.5" fill="#5AA9E6"/><circle cx="118" cy="40" r="3.5" fill="#5AA9E6"/>`;
  } else if (p.hat === 'troldhat') {
    s += `<path d="M56,58 L104,-26 L146,58Z" fill="#7B6CF0" stroke-linejoin="round"/><ellipse cx="100" cy="58" rx="58" ry="11" fill="#6457D6"/>
          <path d="${starPath(106, 22, 8)}" fill="#FFE08A"/><path d="${starPath(88, 42, 5)}" fill="#FFE08A"/>`;
  }

  /* 15. Magisk ting i hånden */
  if (p.magic && p.magic !== 'ingen') {
    const m = findItem('magic', p.magic);
    if (p.magic === 'ballon') s += `<path d="M150,180 Q160,150 164,128" stroke="#9A8FB0" stroke-width="2" fill="none"/><text x="166" y="118" font-size="40" text-anchor="middle">${m.icon}</text>`;
    else s += `<text x="160" y="198" font-size="34" text-anchor="middle">${m.icon}</text>`;
  }

  return `<svg class="av-svg" viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${s}</svg>`;
}

function avatarHTML(p, size, withPet) {
  size = size || 'md';
  if (withPet === undefined) withPet = true;
  const pet = withPet && p.pet && p.pet !== 'ingen' ? `<span class="pet">${findItem('pet', p.pet).icon}</span>` : '';
  return `<div class="avatar av-${size}">${avatarSVG(p)}${pet}</div>`;
}

/* Udsnit til små forhåndsvisninger i figur-værkstedet */
const CROPS = {
  figure: '0 -30 200 170', hairStyle: '0 -30 200 170', hat: '0 -40 200 180', glasses: '40 50 120 70',
  outfit: '30 110 140 130', shoes: '50 200 100 45', wings: '-10 80 220 140', backpack: '20 100 160 120',
};
