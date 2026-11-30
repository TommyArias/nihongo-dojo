'use strict';

/* =========================================================
   Mangas (yonkoma) — dessinés en SVG, sans aucune image externe.
   Repère d'une case : 300 × 200. Les bulles sont du HTML posé par-dessus
   (lectures au-dessus des kanji, synthèse vocale) ; leurs queues sont
   tracées après mise en page pour pointer vers la bouche du locuteur.
   ========================================================= */

const INK = '#2B2321';
const SKIN = '#FFE4D2', SKIN_SH = '#F2C3AC', BLUSH = '#F59C9C', MOUTH = '#9C3B3B', TEAR = '#8FD3FF';

const MANGA_CAST = {
  yuki:   { name: 'Yuki', voice: 'F', iris: '#7A4632', hair: '#4A3029', hairSh: '#33201B', hairHi: '#86655A', cloth: '#FBFBFD' },
  ken:    { name: 'Ken', voice: 'M', iris: '#9A6420', hair: '#F2B84B', hairSh: '#D08F2A', hairHi: '#FFE6A8', cloth: '#262B36' },
  sensei: { name: 'Tanaka-sensei', voice: 'M', iris: '#3F3A38', hair: '#A9AEB4', hairSh: '#868B91', hairHi: '#D5D9DD', cloth: '#CBB58F' },
  mama:   { name: 'La mère de Yuki', voice: 'F', iris: '#5A3B30', hair: '#5B3A32', hairSh: '#3F2722', hairHi: '#8C665C', cloth: '#B9A4D6' },
  staff:  { name: 'Le vendeur', voice: 'F', iris: '#3C4A3C', hair: '#2E2A2A', hairSh: '#1C1919', hairHi: '#5A5454', cloth: '#FFFFFF' },
  tama:   { name: 'Tama (le chat)', voice: 'F' },
};
const GIRLS = new Set(['yuki', 'mama', 'staff']);

/* Position de la bouche (pour les queues de bulles), dans le repère 300×200 */
function mouthPoint(who, x) { return who === 'tama' ? [x, 160] : [x, 128]; }

/* ---------- Yeux & expressions ---------- */
function mEyes(x, c, girl, kind = 'open', look = [0, 0]) {
  const y = 114;
  return [x - 9.5, x + 9.5].map((ex, k) => {
    const out = k === 0 ? -1 : 1;
    if (kind === 'happy') return `<path d="M${ex - 5.5},${y + 1.5} Q${ex},${y - 5.5} ${ex + 5.5},${y + 1.5}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`;
    if (kind === 'closed') return `<path d="M${ex - 5.5},${y} Q${ex},${y + 3.5} ${ex + 5.5},${y}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`;
    if (kind === 'cry') return `<path d="M${ex - 5.5},${y - 1} Q${ex},${y + 4} ${ex + 5.5},${y - 1}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`;
    if (kind === 'shock') return `<ellipse cx="${ex}" cy="${y}" rx="6" ry="7.6" fill="#fff" stroke="${INK}" stroke-width="1.8"/><circle cx="${ex}" cy="${y + 0.5}" r="2.3" fill="${INK}"/>`;
    const [lx, ly] = look;
    const lid = kind === 'half' ? `<rect x="${ex - 6.5}" y="${y - 9}" width="13" height="7.5" fill="${SKIN}"/><path d="M${ex - 6.2},${y - 1.5} L${ex + 6.2},${y - 1.5}" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`
      : kind === 'angry' ? `<path d="M${ex - 6.4},${y - (out < 0 ? 6 : 2.5)} L${ex + 6.4},${y - (out < 0 ? 2.5 : 6)}" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>`
      : `<path d="M${ex - 6},${y - 4.4} Q${ex},${y - 9.2} ${ex + 6},${y - 4.4}" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>`
        + (girl ? `<path d="M${ex + 6 * out},${y - 4.4} l${2.4 * out},-1.8" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>` : '');
    return `<ellipse cx="${ex}" cy="${y}" rx="5.3" ry="6.7" fill="#fff"/>
      <ellipse cx="${ex + lx}" cy="${y + 0.8 + ly}" rx="4.2" ry="5.5" fill="${c.iris}"/>
      <ellipse cx="${ex + lx}" cy="${y + 1.6 + ly}" rx="2.3" ry="3.1" fill="#1A1414"/>
      <circle cx="${ex + lx + 1.7}" cy="${y - 1.8 + ly}" r="1.7" fill="#fff"/><circle cx="${ex + lx - 1.4}" cy="${y + 3 + ly}" r=".8" fill="#fff"/>
      ${lid}`;
  }).join('');
}
function mBrows(x, kind) {
  const y = 101;
  const d = {
    n: [`M${x - 15},${y + 1} Q${x - 10},${y - 2} ${x - 5},${y}`, `M${x + 5},${y} Q${x + 10},${y - 2} ${x + 15},${y + 1}`],
    up: [`M${x - 15},${y - 2} Q${x - 10},${y - 6} ${x - 5},${y - 3}`, `M${x + 5},${y - 3} Q${x + 10},${y - 6} ${x + 15},${y - 2}`],
    sad: [`M${x - 15},${y + 2} L${x - 5},${y - 3}`, `M${x + 5},${y - 3} L${x + 15},${y + 2}`],
    angry: [`M${x - 15},${y - 3} L${x - 4},${y + 3}`, `M${x + 4},${y + 3} L${x + 15},${y - 3}`],
  }[kind] || [];
  return d.map((p) => `<path d="${p}" fill="none" stroke="${INK}" stroke-width="${kind === 'angry' ? 2.8 : 1.8}" stroke-linecap="round"/>`).join('');
}
const blush = (x, strong) => `<ellipse cx="${x - 15}" cy="123" rx="4.6" ry="2.4" fill="${BLUSH}" opacity="${strong ? 0.85 : 0.55}"/><ellipse cx="${x + 15}" cy="123" rx="4.6" ry="2.4" fill="${BLUSH}" opacity="${strong ? 0.85 : 0.55}"/>`
  + (strong ? [x - 19, x + 11].map((bx) => `<path d="M${bx},125 l2.5,-4 M${bx + 3},125 l2.5,-4 M${bx + 6},125 l2.5,-4" stroke="#D9534F" stroke-width="1.1"/>`).join('') : '');

function mFace(x, who, expr) {
  const c = MANGA_CAST[who], girl = GIRLS.has(who);
  const m = 129;
  const nose = `<path d="M${x},121 l-1.2,2.4 l1.8,.2" fill="none" stroke="#D99A80" stroke-width="1.4" stroke-linecap="round"/>`;
  const sweatDrop = (sx, sy) => `<path d="M${sx},${sy} q-6,10 0,13 q6,-3 0,-13 Z" fill="#CFEFFF" stroke="${INK}" stroke-width="1.5"/>`;
  const E = {
    n: mBrows(x, 'n') + mEyes(x, c, girl) + `<path d="M${x - 4},${m} Q${x},${m + 2.4} ${x + 4},${m}" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>` + (girl ? blush(x) : ''),
    talk: mBrows(x, 'n') + mEyes(x, c, girl) + `<path d="M${x - 4.5},${m - 1} Q${x},${m + 6} ${x + 4.5},${m - 1} Z" fill="${MOUTH}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>` + (girl ? blush(x) : ''),
    happy: mBrows(x, 'up') + mEyes(x, c, girl, 'happy') + `<path d="M${x - 7},${m - 2} Q${x},${m + 9} ${x + 7},${m - 2} Z" fill="${MOUTH}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/><path d="M${x - 4},${m + 3} Q${x},${m + 1} ${x + 4},${m + 3} Q${x},${m + 6} ${x - 4},${m + 3} Z" fill="#E77F7F"/>` + blush(x),
    surprised: mBrows(x, 'up') + mEyes(x, c, girl, 'shock') + `<ellipse cx="${x}" cy="${m + 1}" rx="3.6" ry="4.8" fill="${MOUTH}" stroke="${INK}" stroke-width="1.6"/>`
      + `<path d="M${x - 34},84 l-8,-9 M${x - 39},97 l-12,-3 M${x + 34},84 l8,-9 M${x + 39},97 l12,-3" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`,
    sad: mBrows(x, 'sad') + mEyes(x, c, girl, 'half', [0, 1]) + `<path d="M${x - 5},${m + 2} Q${x},${m - 3} ${x + 5},${m + 2}" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>`,
    cry: mBrows(x, 'sad') + mEyes(x, c, girl, 'cry')
      + `<path d="M${x - 13},117 q-3,9 1,18 q4,-9 3,-18 Z M${x + 13},117 q3,9 -1,18 q-4,-9 -3,-18 Z" fill="${TEAR}" stroke="#4BA7D9" stroke-width="1"/>`
      + `<path d="M${x - 6},${m + 1} q3,-4 6,0 q3,4 6,0 L${x + 6},${m + 4} q-3,3 -6,0 q-3,-3 -6,0 Z" fill="${MOUTH}" stroke="${INK}" stroke-width="1.5"/>` + blush(x),
    angry: mBrows(x, 'angry') + mEyes(x, c, girl, 'angry') + `<path d="M${x - 8},${m - 2} L${x + 8},${m - 2} L${x + 5},${m + 6} L${x - 5},${m + 6} Z" fill="${MOUTH}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/><path d="M${x - 7},${m - 1} L${x + 7},${m - 1}" stroke="#fff" stroke-width="2"/>`
      + `<path d="M${x + 22},88 q5,5 0,10 M${x + 29},86 q-5,5 0,10 M${x + 20},95 q5,-5 10,0 M${x + 20},88 q5,5 10,0" fill="none" stroke="#E04848" stroke-width="2.4" stroke-linecap="round"/>`,
    sweat: mBrows(x, 'sad') + mEyes(x, c, girl) + `<path d="M${x - 7},${m} q2,-3 4,0 q2,3 4,0 q2,-3 4,0" fill="none" stroke="${INK}" stroke-width="1.8"/>` + sweatDrop(x + 28, 98) + sweatDrop(x - 31, 104),
    blush: mBrows(x, 'up') + mEyes(x, c, girl, 'open', [1.5, 1]) + `<path d="M${x - 5},${m} q2.5,-2.5 5,0 q2.5,2.5 5,0" fill="none" stroke="${INK}" stroke-width="1.8"/>` + blush(x, true),
    sleep: mBrows(x, 'n') + mEyes(x, c, girl, 'closed') + `<ellipse cx="${x + 1}" cy="${m + 1}" rx="2.4" ry="2" fill="${MOUTH}"/>`
      + `<text x="${x + 26}" y="88" font-size="15" font-weight="800" fill="#4A6FA5" font-family="sans-serif">Z</text><text x="${x + 39}" y="76" font-size="11" font-weight="800" fill="#4A6FA5" font-family="sans-serif">z</text>`,
    think: `<path d="M${x - 15},101 Q${x - 10},98 ${x - 5},100" fill="none" stroke="${INK}" stroke-width="1.8"/><path d="M${x + 5},96 Q${x + 10},92 ${x + 15},96" fill="none" stroke="${INK}" stroke-width="1.8"/>`
      + mEyes(x, c, girl, 'open', [-1.4, -1.6]) + `<path d="M${x - 4},${m + 1} L${x + 4},${m - 1}" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>`,
  };
  return (E[expr] || E.n) + (expr === 'sleep' || expr === 'happy' ? '' : nose);
}

/* ---------- Bras & mains ---------- */
function mArmPoses(x, pose, prop) {
  const d = x < 150 ? 1 : -1;
  const P = {
    wave: [{ s: [x + 32, 162], e: [x + 47, 146], h: [x + 47, 115], hand: 'open' }],
    point: [{ s: [x + 30 * d, 163], e: [x + 48 * d, 161], h: [x + 66 * d, 150], hand: 'point', d }],
    cheeks: [{ s: [x - 32, 163], e: [x - 41, 147], h: [x - 21, 126], hand: 'open' }, { s: [x + 32, 163], e: [x + 41, 147], h: [x + 21, 126], hand: 'open' }],
    fist: [{ s: [x - 32, 162], e: [x - 51, 146], h: [x - 43, 113], hand: 'fist' }],
    head: [{ s: [x + 32, 162], e: [x + 53, 130], h: [x + 31, 93], hand: 'open' }],
    phone: [{ s: [x + 32, 162], e: [x + 45, 150], h: [x + 28, 121], hand: 'fist' }],
    think: [{ s: [x + 30, 163], e: [x + 26, 192], h: [x + 9, 141], hand: 'fist' }],
    hold: [{ s: [x - 32, 163], e: [x - 35, 190], h: [x - 13, 175], hand: 'fist' }, { s: [x + 32, 163], e: [x + 35, 190], h: [x + 13, 175], hand: 'fist' }],
    umbrella: [{ s: [x + 32, 162], e: [x + 54, 148], h: [x + 41, 116], hand: 'fist' }],
    run: [{ s: [x - 30, 163], e: [x - 49, 170], h: [x - 57, 146], hand: 'fist' }, { s: [x + 30, 163], e: [x + 47, 182], h: [x + 59, 197], hand: 'fist' }],
    desk: [{ s: [x - 32, 163], e: [x - 40, 178], h: [x - 21, 168], hand: 'fist' }, { s: [x + 32, 163], e: [x + 40, 178], h: [x + 21, 168], hand: 'fist' }],
  };
  if (prop === 'desk' && pose === 'fist') return [...P.fist, P.desk[1]];
  return P[pose] || [];
}
function mSleeves(arms, color) {
  return arms.map(({ s, e, h }) => {
    const d = `M${s[0]},${s[1]} L${e[0]},${e[1]} L${h[0]},${h[1]}`;
    return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="15.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${d}" fill="none" stroke="${color}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`;
  }).join('');
}
function mHands(arms) {
  const fingers = (hx, hy) => {
    const d = `M${hx - 3.5},${hy - 6.3} l-.6,-4 M${hx},${hy - 6.8} l0,-4.4 M${hx + 3.5},${hy - 6.3} l.6,-4`;
    return `<path d="${d}" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/><path d="${d}" stroke="${SKIN}" stroke-width="1.8" stroke-linecap="round"/>`;
  };
  return arms.map(({ h, hand, d = 1 }) => {
    const [hx, hy] = h;
    if (hand === 'point') return `<rect x="${d > 0 ? hx : hx - 13}" y="${hy - 3}" width="13" height="5.6" rx="2.8" fill="${SKIN}" stroke="${INK}" stroke-width="1.6"/><circle cx="${hx}" cy="${hy + 2}" r="6" fill="${SKIN}" stroke="${INK}" stroke-width="1.8"/>`;
    if (hand === 'open') return `${fingers(hx, hy)}<circle cx="${hx}" cy="${hy}" r="6.8" fill="${SKIN}" stroke="${INK}" stroke-width="1.8"/>`;
    return `<circle cx="${hx}" cy="${hy}" r="6.5" fill="${SKIN}" stroke="${INK}" stroke-width="1.8"/><path d="M${hx - 3},${hy - 1.5} q1.5,1.5 3,0 q1.5,1.5 3,0" fill="none" stroke="${INK}" stroke-width="1.1"/>`;
  }).join('');
}

/* ---------- Coiffures & vêtements ---------- */
function mBackHair(who, x, c) {
  if (who === 'yuki') return `<path d="M${x - 31},150 C${x - 38},122 ${x - 35},84 ${x},80 C${x + 35},84 ${x + 38},122 ${x + 31},150 C${x + 22},148 ${x + 20},140 ${x + 18},132 L${x - 18},132 C${x - 20},140 ${x - 22},148 ${x - 31},150 Z" fill="${c.hair}" stroke="${INK}" stroke-width="2"/>`;
  if (who === 'mama') return `<path d="M${x - 28},134 C${x - 33},96 ${x - 22},82 ${x},81 C${x + 22},82 ${x + 33},96 ${x + 28},134 Z" fill="${c.hair}" stroke="${INK}" stroke-width="2"/><circle cx="${x + 2}" cy="78" r="11" fill="${c.hair}" stroke="${INK}" stroke-width="2"/><path d="M${x - 4},73 q6,-3 11,3" fill="none" stroke="${c.hairHi}" stroke-width="2"/>`;
  return '';
}
function mFrontHair(who, x, c) {
  if (who === 'yuki') return `
    <path d="M${x - 25},104 C${x - 29},118 ${x - 28},133 ${x - 22},143 L${x - 19},126 Z M${x + 25},104 C${x + 29},118 ${x + 28},133 ${x + 22},143 L${x + 19},126 Z" fill="${c.hair}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M${x - 26},111 C${x - 27},90 ${x - 16},81 ${x},81 C${x + 16},81 ${x + 27},90 ${x + 26},111 L${x + 22},103 L${x + 17},109 L${x + 13},98 L${x + 6},107 L${x + 1},96 L${x - 6},106 L${x - 11},97 L${x - 16},107 L${x - 21},100 Z" fill="${c.hair}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M${x - 16},88 Q${x},82 ${x + 16},88" fill="none" stroke="${c.hairHi}" stroke-width="2.6" stroke-dasharray="6 3" stroke-linecap="round"/>
    <rect x="${x + 11}" y="92" width="10" height="4.5" rx="2.2" fill="#E04848" stroke="${INK}" stroke-width="1.2" transform="rotate(-22 ${x + 16} 94)"/>`;
  if (who === 'ken') return `
    <path d="M${x - 27},115 L${x - 32},95 L${x - 21},98 L${x - 25},81 L${x - 11},92 L${x - 7},75 L${x + 3},90 L${x + 12},77 L${x + 14},93 L${x + 28},84 L${x + 23},100 L${x + 32},99 L${x + 27},115 Q${x + 21},103 ${x + 9},104 L${x + 3},97 L${x - 4},105 Q${x - 18},102 ${x - 27},115 Z" fill="${c.hair}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M${x - 13},90 l5,9 M${x + 4},88 l1,9 M${x + 17},93 l-4,7 M${x - 22},100 l4,5" stroke="${c.hairSh}" stroke-width="2" stroke-linecap="round"/>
    <path d="M${x - 9},86 Q${x + 2},82 ${x + 12},87" fill="none" stroke="${c.hairHi}" stroke-width="2.4" stroke-linecap="round"/>`;
  if (who === 'sensei') return `
    <path d="M${x - 25},121 Q${x - 29},97 ${x - 14},91 Q${x - 20},105 ${x - 20},123 Z M${x + 25},121 Q${x + 29},97 ${x + 14},91 Q${x + 20},105 ${x + 20},123 Z" fill="${c.hair}" stroke="${INK}" stroke-width="1.6"/>
    <path d="M${x - 14},90 Q${x},83 ${x + 15},90 M${x - 10},87 Q${x + 3},81 ${x + 16},92" fill="none" stroke="${c.hairSh}" stroke-width="2"/>`;
  if (who === 'mama') return `<path d="M${x - 25},112 C${x - 25},90 ${x - 12},83 ${x + 4},83 C${x + 18},84 ${x + 26},93 ${x + 25},112 C${x + 18},98 ${x + 6},94 ${x - 6},100 C${x - 14},104 ${x - 20},106 ${x - 25},112 Z" fill="${c.hair}" stroke="${INK}" stroke-width="1.8"/>
    <path d="M${x - 6},88 Q${x + 6},85 ${x + 16},90" fill="none" stroke="${c.hairHi}" stroke-width="2.2" stroke-linecap="round"/>`;
  if (who === 'staff') return `
    <path d="M${x - 24},112 L${x - 24},100 L${x - 17},106 Z M${x + 24},112 L${x + 24},100 L${x + 17},106 Z" fill="${c.hair}" stroke="${INK}" stroke-width="1.6"/>
    <path d="M${x - 27},104 C${x - 27},80 ${x + 27},80 ${x + 27},104 Z" fill="#3E8A5A" stroke="${INK}" stroke-width="2"/>
    <path d="M${x - 27},103 L${x - 48},108 Q${x - 37},112 ${x - 25},108 Z" fill="#2F6E46" stroke="${INK}" stroke-width="1.8"/>
    <circle cx="${x + 2}" cy="93" r="4.5" fill="#fff" stroke="${INK}" stroke-width="1.2"/>`;
  return '';
}
const TORSO = (x) => `M${x - 42},201 C${x - 42},174 ${x - 36},160 ${x - 18},155 L${x + 18},155 C${x + 36},160 ${x + 42},174 ${x + 42},201 Z`;
function mClothes(who, x, c) {
  const base = `<path d="${TORSO(x)}" fill="${c.cloth}" stroke="${INK}" stroke-width="2"/>`;
  if (who === 'yuki') return base + `
    <path d="M${x - 37},164 C${x - 31},158 ${x - 25},156 ${x - 18},155 L${x},178 L${x + 18},155 C${x + 25},156 ${x + 31},158 ${x + 37},164 L${x + 30},173 L${x},191 L${x - 30},173 Z" fill="#2C3E6B" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M${x - 30},167 L${x},187 L${x + 30},167" fill="none" stroke="#fff" stroke-width="1.4"/>
    <path d="M${x},182 L${x - 13},175 L${x - 13},190 Z M${x},182 L${x + 13},175 L${x + 13},190 Z" fill="#E04848" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M${x - 3},184 L${x - 8},199 L${x - 1},197 Z M${x + 3},184 L${x + 8},199 L${x + 1},197 Z" fill="#C93A3A" stroke="${INK}" stroke-width="1.2"/><circle cx="${x}" cy="182" r="3.2" fill="#C93A3A" stroke="${INK}" stroke-width="1.2"/>`;
  if (who === 'ken') return base + `
    <rect x="${x - 14}" y="149" width="28" height="10" rx="2" fill="${c.cloth}" stroke="${INK}" stroke-width="1.8"/>
    <path d="M${x},159 L${x},201" stroke="#14171E" stroke-width="1.6"/>
    <circle cx="${x}" cy="171" r="2.8" fill="#E8C25A" stroke="${INK}" stroke-width="1"/><circle cx="${x}" cy="187" r="2.8" fill="#E8C25A" stroke="${INK}" stroke-width="1"/>
    <path d="M${x - 31},170 Q${x - 35},186 ${x - 35},200 M${x + 31},170 Q${x + 35},186 ${x + 35},200" fill="none" stroke="#3D4556" stroke-width="3"/>`;
  if (who === 'sensei') return base + `
    <path d="M${x - 15},155 L${x},192 L${x + 15},155 Z" fill="#fff" stroke="${INK}" stroke-width="1.6"/>
    <path d="M${x - 15},155 L${x - 6},164 L${x - 1},157 M${x + 15},155 L${x + 6},164 L${x + 1},157" fill="#fff" stroke="${INK}" stroke-width="1.4"/>
    <path d="M${x - 3.5},160 L${x + 3.5},160 L${x + 5},185 L${x},191 L${x - 5},185 Z" fill="#2C3E6B" stroke="${INK}" stroke-width="1.2"/>
    <circle cx="${x + 9}" cy="185" r="1.8" fill="#8B6B45"/><circle cx="${x + 7}" cy="196" r="1.8" fill="#8B6B45"/>`;
  if (who === 'mama') return base + `
    <path d="M${x - 23},166 L${x + 23},166 L${x + 27},201 L${x - 27},201 Z" fill="#F4B6C2" stroke="${INK}" stroke-width="1.8"/>
    <path d="M${x - 23},166 L${x - 17},155 M${x + 23},166 L${x + 17},155" stroke="${INK}" stroke-width="2.2"/>
    <rect x="${x - 10}" y="180" width="20" height="12" rx="2" fill="#F8CCD5" stroke="${INK}" stroke-width="1.2"/>`;
  if (who === 'staff') return base + `
    <path d="M${x - 25},165 L${x + 25},165 L${x + 29},201 L${x - 29},201 Z" fill="#3E8A5A" stroke="${INK}" stroke-width="1.8"/>
    <rect x="${x + 6}" y="171" width="15" height="8" rx="1.5" fill="#fff" stroke="${INK}" stroke-width="1.1"/>
    <path d="M${x - 12},155 L${x},163 L${x + 12},155" fill="none" stroke="${INK}" stroke-width="1.6"/>`;
  return base;
}

/* ---------- Accessoires ---------- */
function mPropBack(prop, x) {
  if (prop === 'umbrella') {
    const cx = x + 30;
    return `
    <path d="M${cx - 66},80 Q${cx},12 ${cx + 66},80 q-11,-8 -22,0 q-11,-8 -22,0 q-11,-8 -22,0 q-11,-8 -22,0 q-11,-8 -22,0 q-11,-8 -22,0 Z" fill="#E46A6A" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M${cx},34 L${cx - 22},79 M${cx},34 L${cx},80 M${cx},34 L${cx + 22},79" stroke="#B84B4B" stroke-width="1.5"/>
    <path d="M${cx},34 L${cx},26" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M${cx},80 L${x + 41},116" stroke="#555" stroke-width="2.6"/>`;
  }
  if (prop === 'bag') return `<path d="M${x - 24},157 L${x + 32},198" stroke="#2C3E6B" stroke-width="4.5"/>`;
  return '';
}
function mPropFront(prop, x) {
  switch (prop) {
    case 'bag': return `<rect x="${x + 26}" y="174" width="30" height="27" rx="4" fill="#2C3E6B" stroke="${INK}" stroke-width="2"/><path d="M${x + 26},184 L${x + 56},184" stroke="${INK}" stroke-width="1.5"/><rect x="${x + 37}" y="181" width="8" height="6" rx="1" fill="#E8C25A" stroke="${INK}" stroke-width="1"/>`;
    case 'phone': return `<rect x="${x + 21}" y="100" width="10" height="21" rx="2.5" fill="#333A44" stroke="${INK}" stroke-width="1.6"/><path d="M${x + 23},103 l4,0" stroke="#9FD3FF" stroke-width="1.4"/>`;
    case 'food': return `<path d="M${x - 19},165 L${x + 19},165 Q${x + 16},183 ${x},183 Q${x - 16},183 ${x - 19},165 Z" fill="#E46A6A" stroke="${INK}" stroke-width="2"/><path d="M${x - 15},166 Q${x},158 ${x + 15},166 Z" fill="#B57A45" stroke="${INK}" stroke-width="1.4"/>${[-8, -2, 5, 10].map((k) => `<circle cx="${x + k}" cy="${163 - (k % 2)}" r="1.6" fill="#7A4A25"/>`).join('')}<path d="M${x - 10},172 q4,3 8,0 q-4,-3 -8,0 Z M${x - 2},172 l4,-3 l0,6 Z" fill="#fff" stroke="${INK}" stroke-width=".9"/>`;
    case 'cup': return `<ellipse cx="${x}" cy="181" rx="18" ry="4.5" fill="#fff" stroke="${INK}" stroke-width="1.8"/><path d="M${x - 10},162 L${x + 10},162 L${x + 8},179 L${x - 8},179 Z" fill="#fff" stroke="${INK}" stroke-width="1.8"/><ellipse cx="${x}" cy="162.5" rx="10" ry="2.6" fill="#7A4A25" stroke="${INK}" stroke-width="1.2"/><path d="M${x + 10},166 q7,1 5,7 q-1,3 -6,3" fill="none" stroke="${INK}" stroke-width="1.8"/><path d="M${x - 4},157 q3,-5 0,-9 M${x + 3},157 q3,-5 0,-9" fill="none" stroke="#B9B2AE" stroke-width="1.6" stroke-linecap="round"/>`;
    case 'wallet': return `<rect x="${x - 17}" y="160" width="34" height="22" rx="3" fill="#8B5E3C" stroke="${INK}" stroke-width="2"/><path d="M${x - 17},168 L${x + 17},168" stroke="#5E3D25" stroke-width="1.6"/><rect x="${x - 5}" y="164" width="10" height="7" rx="1.5" fill="#C8A26E" stroke="${INK}" stroke-width="1"/><path d="M${x - 8},152 l-3,-5 M${x + 1},150 l0,-6 M${x + 9},152 l3,-5" stroke="#999" stroke-width="1.4" stroke-linecap="round"/>`;
    case 'flower': return `<path d="M${x + 1},196 Q${x - 2},170 ${x + 2},150" fill="none" stroke="#4E9A5A" stroke-width="2.6"/><path d="M${x},176 q-9,-6 -12,1 q7,3 12,-1 Z" fill="#6DBB76" stroke="${INK}" stroke-width="1"/>${[0, 72, 144, 216, 288].map((a) => `<circle cx="${(x + 2 + 6.2 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(146 + 6.2 * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="5.4" fill="#E85D75" stroke="${INK}" stroke-width="1.3"/>`).join('')}<circle cx="${x + 2}" cy="146" r="3.4" fill="#F4C542" stroke="${INK}" stroke-width="1"/>`;
    case 'bouquet': return `${[['#E85D75', -9, 150], ['#F4C542', 2, 144], ['#9B6DD6', 11, 151], ['#F28C3A', -2, 155], ['#E85D75', 7, 158]].map(([col, dx, y]) => `<circle cx="${x + dx}" cy="${y}" r="6.4" fill="${col}" stroke="${INK}" stroke-width="1.3"/><circle cx="${x + dx}" cy="${y}" r="2" fill="#fff" opacity=".7"/>`).join('')}<path d="M${x - 16},160 L${x + 16},160 L${x + 2},199 L${x - 2},199 Z" fill="#F6E3B4" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/><path d="M${x - 6},176 l6,4 l6,-4" fill="none" stroke="#E85D75" stroke-width="2"/>`;
    case 'desk': return `<rect x="${x - 85}" y="168" width="170" height="11" fill="#C99A6B" stroke="${INK}" stroke-width="2"/><rect x="${x - 85}" y="179" width="170" height="22" fill="#A97C52" stroke="${INK}" stroke-width="2"/>
      <path d="M${x - 30},167 L${x - 2},163 L${x - 2},168 Z M${x - 2},163 L${x + 26},167 L${x - 2},168 Z" fill="#fff" stroke="${INK}" stroke-width="1.4"/>
      <path d="M${x + 58},168 L${x + 58},132 L${x + 70},122" fill="none" stroke="${INK}" stroke-width="2.4"/><path d="M${x + 62},118 L${x + 80},118 L${x + 76},129 L${x + 66},129 Z" fill="#F4C542" stroke="${INK}" stroke-width="1.6"/><circle cx="${x + 71}" cy="138" r="14" fill="#FFF3B0" opacity=".45"/>`;
    case 'paper': return `<g transform="rotate(-4 ${x} 169)"><rect x="${x - 17}" y="148" width="34" height="42" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M${x - 11},158 l18,-1 M${x - 11},164 l14,-1" stroke="#bbb" stroke-width="1.4"/><text x="${x}" y="184" font-size="14" text-anchor="middle" fill="#E04848" font-weight="800" font-family="sans-serif">12点</text><ellipse cx="${x}" cy="179" rx="15" ry="9" fill="none" stroke="#E04848" stroke-width="1.6"/></g>`;
    default: return '';
  }
}

/* ---------- Personnage complet ---------- */
function mChar(who, x, expr = 'n', prop, pose) {
  if (who === 'tama') return mCat(x, expr, prop);
  const c = MANGA_CAST[who];
  pose = pose || ({ food: 'hold', cup: 'hold', wallet: 'hold', flower: 'hold', bouquet: 'hold', paper: 'hold', phone: 'phone', umbrella: 'umbrella', desk: 'desk' })[prop] || 'down';
  const arms = mArmPoses(x, pose, prop);
  const face = `M${x - 24},106 C${x - 24},88 ${x - 14},84 ${x},84 C${x + 14},84 ${x + 24},88 ${x + 24},106 C${x + 24},123 ${x + 15},136 ${x},139 C${x - 15},136 ${x - 24},123 ${x - 24},106 Z`;
  return [
    mPropBack(prop, x),
    mBackHair(who, x, c),
    `<rect x="${x - 7}" y="128" width="14" height="30" fill="${SKIN}" stroke="${INK}" stroke-width="2"/><path d="M${x - 7},134 Q${x},143 ${x + 7},134 L${x + 7},141 L${x - 7},141 Z" fill="${SKIN_SH}"/>`,
    mClothes(who, x, c),
    pose === 'down' ? `<path d="M${x - 33},172 Q${x - 31},186 ${x - 32},200 M${x + 33},172 Q${x + 31},186 ${x + 32},200" fill="none" stroke="${INK}" stroke-width="1.3" opacity=".55"/>` : '',
    `<ellipse cx="${x - 24}" cy="114" rx="4" ry="6" fill="${SKIN}" stroke="${INK}" stroke-width="1.8"/><ellipse cx="${x + 24}" cy="114" rx="4" ry="6" fill="${SKIN}" stroke="${INK}" stroke-width="1.8"/>`,
    `<path d="${face}" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>`,
    `<path d="M${x - 23},103 Q${x},95 ${x + 23},103 L${x + 23},108 Q${x},101 ${x - 23},108 Z" fill="${SKIN_SH}" opacity=".8"/>`,
    mFace(x, who, expr),
    mFrontHair(who, x, c),
    who === 'sensei' ? `<path d="M${x - 7},124 Q${x - 3},121 ${x},124 Q${x + 3},121 ${x + 7},124 Q${x + 3},127.5 ${x},125.5 Q${x - 3},127.5 ${x - 7},124 Z" fill="${c.hair}" stroke="${INK}" stroke-width="1"/>
      <circle cx="${x - 9.5}" cy="114" r="8" fill="#DDEFFF" fill-opacity=".35" stroke="${INK}" stroke-width="1.8"/><circle cx="${x + 9.5}" cy="114" r="8" fill="#DDEFFF" fill-opacity=".35" stroke="${INK}" stroke-width="1.8"/>
      <path d="M${x - 1.5},113 L${x + 1.5},113" stroke="${INK}" stroke-width="1.8"/><path d="M${x - 14},110 l3,-3 M${x + 5},110 l3,-3" stroke="#fff" stroke-width="1.6"/>` : '',
    mSleeves(arms, c.cloth),
    mPropFront(prop, x),
    mHands(arms),
  ].join('');
}

function mCat(x, expr, prop) {
  const y = 156, O = '#E8A25A', OS = '#C9853F';
  const eyes = {
    happy: `<path d="M${x - 12},${y} q4,-5 8,0 M${x + 4},${y} q4,-5 8,0" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`,
    sleep: `<path d="M${x - 12},${y} q4,3 8,0 M${x + 4},${y} q4,3 8,0" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/><text x="${x + 22}" y="${y - 26}" font-size="14" font-weight="800" fill="#4A6FA5" font-family="sans-serif">Z</text><text x="${x + 33}" y="${y - 37}" font-size="10" font-weight="800" fill="#4A6FA5" font-family="sans-serif">z</text>`,
    surprised: `<circle cx="${x - 8}" cy="${y}" r="5" fill="#fff" stroke="${INK}" stroke-width="1.8"/><circle cx="${x + 8}" cy="${y}" r="5" fill="#fff" stroke="${INK}" stroke-width="1.8"/><circle cx="${x - 8}" cy="${y}" r="1.8" fill="${INK}"/><circle cx="${x + 8}" cy="${y}" r="1.8" fill="${INK}"/>`,
  }[expr] || `<ellipse cx="${x - 8}" cy="${y}" rx="4" ry="5" fill="#7CC36B" stroke="${INK}" stroke-width="1.4"/><ellipse cx="${x + 8}" cy="${y}" rx="4" ry="5" fill="#7CC36B" stroke="${INK}" stroke-width="1.4"/><ellipse cx="${x - 8}" cy="${y}" rx="1.3" ry="3.6" fill="${INK}"/><ellipse cx="${x + 8}" cy="${y}" rx="1.3" ry="3.6" fill="${INK}"/><circle cx="${x - 6.5}" cy="${y - 2}" r="1.1" fill="#fff"/><circle cx="${x + 9.5}" cy="${y - 2}" r="1.1" fill="#fff"/>`;
  const head = `
    <path d="M${x - 19},${y - 10} L${x - 17},${y - 31} L${x - 4},${y - 18} Z" fill="${O}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M${x - 16},${y - 15} L${x - 15},${y - 25} L${x - 8},${y - 18} Z" fill="#F7B6C2"/>
    <path d="M${x + 19},${y - 10} L${x + 17},${y - 31} L${x + 4},${y - 18} Z" fill="#fff" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M${x + 16},${y - 15} L${x + 15},${y - 25} L${x + 8},${y - 18} Z" fill="#F7B6C2"/>
    <ellipse cx="${x}" cy="${y + 2}" rx="21" ry="18" fill="#fff" stroke="${INK}" stroke-width="2"/>
    <path d="M${x - 20},${y - 3} Q${x - 14},${y - 17} ${x - 2},${y - 15} Q${x - 8},${y - 4} ${x - 20},${y - 3} Z" fill="${O}"/>
    ${eyes}
    <path d="M${x - 2},${y + 6} L${x + 2},${y + 6} L${x},${y + 8.5} Z" fill="#F08AA0"/>
    <path d="M${x - 4},${y + 9} q2,3 4,0 q2,3 4,0" fill="none" stroke="${INK}" stroke-width="1.5"/>
    <path d="M${x - 13},${y + 6} l-14,-2 M${x - 13},${y + 9} l-13,3 M${x + 13},${y + 6} l14,-2 M${x + 13},${y + 9} l13,3" stroke="${INK}" stroke-width="1.1"/>`;
  if (prop === 'inbag') return `${head}
    <rect x="${x - 34}" y="${y + 14}" width="68" height="34" rx="6" fill="#2C3E6B" stroke="${INK}" stroke-width="2"/><path d="M${x - 34},${y + 24} L${x + 34},${y + 24}" stroke="${INK}" stroke-width="1.6"/>
    <rect x="${x - 5}" y="${y + 20}" width="10" height="8" rx="1.5" fill="#E8C25A" stroke="${INK}" stroke-width="1"/><path d="M${x - 22},${y + 14} q22,-22 44,0" fill="none" stroke="${INK}" stroke-width="2.5"/>`;
  return `
    <path d="M${x + 20},192 q28,-4 23,-31 q-2,-9 -8,-5" fill="none" stroke="${INK}" stroke-width="7.5" stroke-linecap="round"/>
    <path d="M${x + 20},192 q28,-4 23,-31 q-2,-9 -8,-5" fill="none" stroke="${O}" stroke-width="4.5" stroke-linecap="round"/>
    <ellipse cx="${x}" cy="184" rx="26" ry="18" fill="#fff" stroke="${INK}" stroke-width="2"/>
    <path d="M${x + 6},170 Q${x + 22},168 ${x + 24},182 Q${x + 12},184 ${x + 6},170 Z" fill="${O}"/><path d="M${x - 20},186 Q${x - 12},178 ${x - 4},186 Q${x - 12},192 ${x - 20},186 Z" fill="${OS}"/>
    ${head}
    <path d="M${x - 14},${y + 17} Q${x},${y + 22} ${x + 14},${y + 17}" fill="none" stroke="#E04848" stroke-width="3.2"/><circle cx="${x}" cy="${y + 22}" r="3.2" fill="#F4C542" stroke="${INK}" stroke-width="1.2"/>`;
}

/* ---------- Décors (en couleur) ---------- */
function mBackground(bg, uid, board) {
  const sky = `<linearGradient id="sky${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FCBEF"/><stop offset="1" stop-color="#DDF0FA"/></linearGradient>`;
  const cloud = (cx, cy, s = 1) => `<g transform="translate(${cx} ${cy}) scale(${s})"><ellipse cx="0" cy="0" rx="16" ry="8" fill="#fff"/><ellipse cx="-10" cy="3" rx="10" ry="6" fill="#fff"/><ellipse cx="11" cy="3" rx="11" ry="6" fill="#fff"/></g>`;
  switch (bg) {
    case 'room': return `<defs>${sky}</defs>
      <rect width="300" height="200" fill="#F6EBDD"/>
      ${Array.from({ length: 15 }, (_, k) => `<path d="M${10 + k * 20},0 L${10 + k * 20},162" stroke="#EFDFCB" stroke-width="5"/>`).join('')}
      <rect x="0" y="162" width="300" height="38" fill="#D9B48A"/>${[0, 1, 2].map((k) => `<path d="M0,${170 + k * 10} L300,${170 + k * 10}" stroke="#C49A6C" stroke-width="1"/>`).join('')}
      <path d="M0,162 L300,162" stroke="#A97C52" stroke-width="3"/>
      <rect x="204" y="24" width="72" height="74" fill="url(#sky${uid})" stroke="#8B6B4A" stroke-width="4"/>${cloud(232, 48, 0.8)}
      <path d="M240,24 L240,98 M204,61 L276,61" stroke="#8B6B4A" stroke-width="3"/>
      <path d="M196,18 Q204,60 194,104 L188,104 Q194,60 186,18 Z M284,18 Q276,60 286,104 L292,104 Q286,60 294,18 Z" fill="#E9A0A0" stroke="#C97A7A" stroke-width="1.2"/>
      <rect x="22" y="30" width="44" height="34" rx="2" fill="#fff" stroke="#8B6B4A" stroke-width="3"/><path d="M27,59 l11,-13 l8,8 l7,-6 l8,11 Z" fill="#9CCB8F"/><circle cx="55" cy="40" r="4" fill="#F4C542"/>
      <rect x="18" y="138" width="22" height="24" rx="3" fill="#C0724A" stroke="#8B4E30" stroke-width="1.5"/><path d="M29,138 Q20,118 12,116 M29,138 Q30,112 36,106 M29,138 Q38,120 46,120" fill="none" stroke="#4E9A5A" stroke-width="3" stroke-linecap="round"/>`;
    case 'cafe': return `
      <rect width="300" height="200" fill="#EADBC8"/>
      <rect y="0" width="300" height="58" fill="#C98F62"/>${Array.from({ length: 10 }, (_, k) => `<path d="M${k * 32},0 L${k * 32},58" stroke="#B57E52" stroke-width="2"/>`).join('')}
      <rect x="16" y="16" width="76" height="56" rx="3" fill="#2F3A33" stroke="#7A5233" stroke-width="4"/>
      <text x="54" y="35" font-size="12" text-anchor="middle" fill="#F6F1E7" font-weight="700" font-family="sans-serif">メニュー</text>
      <path d="M26,46 h44 M26,56 h32 M26,64 h38" stroke="#D9D4C7" stroke-width="1.6" stroke-dasharray="3 2"/>
      ${[150, 232].map((lx) => `<path d="M${lx},0 L${lx},20" stroke="#333" stroke-width="1.5"/><path d="M${lx - 12},32 L${lx + 12},32 L${lx + 7},20 L${lx - 7},20 Z" fill="#2F3A33" stroke="${INK}" stroke-width="1.4"/><ellipse cx="${lx}" cy="40" rx="18" ry="9" fill="#FFE7A3" opacity=".55"/>`).join('')}
      <rect x="0" y="170" width="300" height="30" fill="#8B5E3C" stroke="${INK}" stroke-width="2"/><path d="M0,177 L300,177" stroke="#A97C52" stroke-width="2"/>`;
    case 'station': return `<defs>${sky}</defs>
      <rect width="300" height="200" fill="url(#sky${uid})"/>${cloud(70, 22, 0.9)}${cloud(190, 14, 0.7)}
      <rect x="0" y="0" width="300" height="10" fill="#7D8792"/>${[60, 150, 240].map((bx) => `<path d="M${bx},10 L${bx - 20},0" stroke="#5E6873" stroke-width="3"/>`).join('')}
      <path d="M40,0 L40,58 M120,0 L120,58" stroke="#5E6873" stroke-width="2.5"/>
      <rect x="20" y="56" width="120" height="34" rx="2" fill="#fff" stroke="${INK}" stroke-width="2"/><rect x="20" y="80" width="120" height="10" fill="#2E7D5B"/>
      <text x="80" y="74" font-size="15" text-anchor="middle" fill="${INK}" font-weight="800" font-family="sans-serif">しぶや駅</text>
      <text x="80" y="88" font-size="7" text-anchor="middle" fill="#fff" font-weight="700" font-family="sans-serif" letter-spacing="2">SHIBUYA</text>
      <circle cx="222" cy="72" r="14" fill="#fff" stroke="${INK}" stroke-width="2.5"/><path d="M222,72 L222,62 M222,72 L229,75" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
      <rect x="252" y="10" width="16" height="164" fill="#C9CED4" stroke="#7D8792" stroke-width="1.5"/>
      <rect x="0" y="174" width="300" height="26" fill="#C9C9C9"/><path d="M0,174 L300,174" stroke="#7D8792" stroke-width="2"/><rect x="0" y="180" width="300" height="6" fill="#F2C94C"/>
      ${Array.from({ length: 30 }, (_, k) => `<circle cx="${k * 10 + 5}" cy="183" r="1.3" fill="#D9A92F"/>`).join('')}`;
    case 'street': return `<defs>${sky}</defs>
      <rect width="300" height="200" fill="url(#sky${uid})"/>${cloud(60, 20)}${cloud(200, 30, 0.8)}
      <path d="M0,170 L0,60 L44,60 L44,170 Z" fill="#F2D7B6" stroke="#B39272" stroke-width="1.5"/>
      <path d="M44,170 L44,40 L98,40 L98,170 Z" fill="#CFE0EE" stroke="#8EA5B8" stroke-width="1.5"/>
      <path d="M98,170 L98,82 L140,82 L140,170 Z" fill="#F6E4E9" stroke="#C7A5AF" stroke-width="1.5"/>
      <path d="M140,170 L140,66 L196,66 L196,170 Z" fill="#E3EBD2" stroke="#A6B78C" stroke-width="1.5"/>
      <path d="M196,170 L196,96 L300,96 L300,170 Z" fill="#F4ECD8" stroke="#BFB18E" stroke-width="1.5"/>
      ${[[10, 72], [24, 72], [10, 96], [24, 96], [54, 52], [70, 52], [54, 78], [70, 78], [54, 104], [70, 104], [108, 94], [122, 94], [150, 78], [168, 78], [150, 104], [168, 104], [206, 108], [222, 108], [238, 108]].map(([wx, wy]) => `<rect x="${wx}" y="${wy}" width="10" height="13" fill="#9FC6E3" stroke="#6F8CA3" stroke-width="1"/>`).join('')}
      <rect x="112" y="44" width="18" height="40" fill="#E04848" stroke="${INK}" stroke-width="1.4"/>${['ラ', 'ー', 'メ'].map((ch, k) => `<text x="121" y="${57 + k * 11}" font-size="9" text-anchor="middle" fill="#fff" font-weight="800" font-family="sans-serif">${ch}</text>`).join('')}
      <rect x="212" y="124" width="30" height="48" rx="2" fill="#D9443A" stroke="${INK}" stroke-width="1.8"/><rect x="216" y="128" width="22" height="18" fill="#EAF6FF" stroke="${INK}" stroke-width="1"/>
      ${[0, 1, 2].map((k) => `<rect x="${218 + k * 7}" y="131" width="4" height="12" rx="1" fill="${['#4E9A5A', '#F28C3A', '#4A6FA5'][k]}"/>`).join('')}<rect x="220" y="152" width="14" height="6" fill="#333"/>
      <rect x="262" y="20" width="7" height="152" fill="#9A9A9A" stroke="${INK}" stroke-width="1.5"/><path d="M250,34 L282,34 M254,44 L278,44" stroke="${INK}" stroke-width="2.4"/>
      <path d="M0,24 Q130,46 265,34 M265,40 Q285,44 300,42 M0,34 Q130,56 255,44" fill="none" stroke="${INK}" stroke-width="1"/>
      <rect x="0" y="170" width="300" height="30" fill="#9EA3A8"/><path d="M0,170 L300,170" stroke="${INK}" stroke-width="2"/><path d="M0,186 L300,186" stroke="#fff" stroke-width="2" stroke-dasharray="14 10"/>`;
    case 'classroom': return `
      <rect width="300" height="200" fill="#EFE7D7"/>
      <rect x="12" y="12" width="276" height="78" rx="2" fill="#2F5D4A" stroke="#8B6B4A" stroke-width="5"/>
      <path d="M22,26 q30,-4 60,2 M190,76 q40,4 80,-2" fill="none" stroke="#4F7D69" stroke-width="2"/>
      <rect x="12" y="92" width="276" height="5" fill="#8B6B4A"/><rect x="40" y="90" width="12" height="3" fill="#fff"/><rect x="230" y="90" width="9" height="3" fill="#F4C542"/>
      <rect x="0" y="168" width="300" height="32" fill="#C99A6B"/><path d="M0,168 L300,168" stroke="#8B6B4A" stroke-width="2"/>${[0, 1].map((k) => `<path d="M0,${178 + k * 11} L300,${178 + k * 11}" stroke="#B9875A" stroke-width="1"/>`).join('')}`;
    case 'park': return `<defs>${sky}</defs>
      <rect width="300" height="200" fill="url(#sky${uid})"/>${cloud(150, 24)}${cloud(90, 40, 0.6)}
      <path d="M0,140 Q80,118 160,134 Q230,146 300,128 L300,200 L0,200 Z" fill="#A8D69A"/>
      ${[[38, 58], [262, 52]].map(([tx, ty]) => `<rect x="${tx - 6}" y="${ty + 22}" width="12" height="${150 - ty}" fill="#8B5E3C" stroke="${INK}" stroke-width="1.6"/>
        <circle cx="${tx - 17}" cy="${ty + 8}" r="21" fill="#6DBB76" stroke="${INK}" stroke-width="1.8"/><circle cx="${tx + 17}" cy="${ty + 8}" r="21" fill="#6DBB76" stroke="${INK}" stroke-width="1.8"/><circle cx="${tx}" cy="${ty - 11}" r="23" fill="#7BC984" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="${tx - 8}" cy="${ty - 16}" r="6" fill="#9ADB9F"/>`).join('')}
      <path d="M100,200 Q140,170 200,172 Q260,176 300,190 L300,200 Z" fill="#E8D7B5"/>
      ${[[80, 176], [116, 186], [230, 160], [58, 160], [180, 150]].map(([fx, fy]) => `<circle cx="${fx}" cy="${fy}" r="3" fill="#F7B6C2"/><circle cx="${fx}" cy="${fy}" r="1.2" fill="#F4C542"/>`).join('')}`;
    case 'shop': return `
      <rect width="300" height="200" fill="#DDEFE3"/>
      <rect x="0" y="0" width="300" height="16" fill="#3E8A5A"/>${Array.from({ length: 10 }, (_, k) => `<path d="M${k * 30},16 q15,12 30,0" fill="#F6F1E7" stroke="#3E8A5A" stroke-width="1.5"/>`).join('')}
      <path d="M0,74 L300,74 M0,124 L300,124" stroke="#A97C52" stroke-width="5"/>
      ${[[18, '#E85D75'], [52, '#F4C542'], [86, '#9B6DD6'], [192, '#F28C3A'], [226, '#E85D75'], [260, '#7FB6E8']].map(([fx, col], k) => { const by = k < 3 ? 52 : 102; return `<path d="M${fx},${by} L${fx + 22},${by} L${fx + 19},${by + 20} L${fx + 3},${by + 20} Z" fill="#9EA9B3" stroke="${INK}" stroke-width="1.3"/>
        ${[0, 1, 2].map((j) => `<circle cx="${fx + 4 + j * 7}" cy="${by - 5 - (j % 2) * 6}" r="5.6" fill="${col}" stroke="${INK}" stroke-width="1.1"/><circle cx="${fx + 4 + j * 7}" cy="${by - 5 - (j % 2) * 6}" r="1.8" fill="#fff" opacity=".7"/>`).join('')}
        <rect x="${fx + 6}" y="${by + 6}" width="10" height="7" fill="#fff" stroke="${INK}" stroke-width=".8"/>`; }).join('')}
      <rect x="0" y="174" width="300" height="26" fill="#C99A6B" stroke="${INK}" stroke-width="2"/>`;
    case 'night': return `<defs><linearGradient id="nsky${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1B2440"/><stop offset="1" stop-color="#3B4A7A"/></linearGradient></defs>
      <rect width="300" height="200" fill="url(#nsky${uid})"/>
      <circle cx="246" cy="36" r="17" fill="#FFF3C4"/><circle cx="238" cy="31" r="14" fill="#1E2848"/>
      ${[[30, 30], [80, 18], [130, 44], [180, 22], [280, 80], [44, 84], [200, 60]].map(([sx, sy]) => `<circle cx="${sx}" cy="${sy}" r="1.5" fill="#fff"/>`).join('')}
      <path d="M0,172 L0,110 L50,110 L50,130 L100,130 L100,96 L150,96 L150,172 Z" fill="#141A2E"/>
      ${[[10, 120], [30, 120], [112, 106], [130, 120]].map(([wx, wy]) => `<rect x="${wx}" y="${wy}" width="8" height="9" fill="#F4D77A"/>`).join('')}
      <rect x="268" y="70" width="6" height="102" fill="#555D70"/><path d="M271,70 Q271,58 256,58" fill="none" stroke="#555D70" stroke-width="5"/><ellipse cx="254" cy="62" rx="9" ry="5" fill="#FFF3C4"/><path d="M254,66 L222,172 L286,172 Z" fill="#FFF3C4" opacity=".14"/>
      <rect x="0" y="172" width="300" height="28" fill="#2A3150"/>`;
    default: return '<rect width="300" height="200" fill="#fff"/>';
  }
}

/* ---------- Effets ---------- */
function mFxBack(fx = []) {
  return fx.map((f) => {
    if (f === 'focus' || f === 'shock') {
      const bgc = f === 'shock' ? '<rect width="300" height="200" fill="#2B2321" opacity=".88"/>' : '<rect width="300" height="200" fill="#fff" opacity=".55"/>';
      const col = f === 'shock' ? '#fff' : INK;
      const lines = Array.from({ length: 64 }, (_, k) => {
        const a = (k / 64) * Math.PI * 2 + (k % 3) * 0.02;
        const r1 = 105 + ((k * 37) % 28), w = 0.012 + (k % 4) * 0.006;
        const p = (rr, aa) => `${(150 + Math.cos(aa) * rr * 1.45).toFixed(1)},${(112 + Math.sin(aa) * rr).toFixed(1)}`;
        return `<polygon points="${p(r1, a)} ${p(260, a - w)} ${p(260, a + w)}" fill="${col}" opacity="${f === 'shock' ? 0.85 : 0.6}"/>`;
      }).join('');
      return bgc + lines;
    }
    if (f === 'gloom') return '<rect width="300" height="200" fill="#4B5A86" opacity=".28"/>' + Array.from({ length: 30 }, (_, k) => `<path d="M${k * 10 + 4},0 L${k * 10 + 4},${30 + ((k * 29) % 60)}" stroke="#2B3350" stroke-width="${1 + (k % 2)}" opacity=".7"/>`).join('');
    if (f === 'flowers') return '<rect width="300" height="200" fill="#FFE3EC" opacity=".55"/>' + [[30, 40], [270, 44], [24, 150], [276, 150], [150, 20], [88, 90], [214, 92]].map(([fx, fy], k) => `<g transform="translate(${fx} ${fy}) rotate(${k * 23})">${[0, 72, 144, 216, 288].map((a) => { const px = (Math.cos(a * Math.PI / 180) * 9).toFixed(1), py = (Math.sin(a * Math.PI / 180) * 9).toFixed(1); return `<ellipse cx="${px}" cy="${py}" rx="7" ry="5" transform="rotate(${a} ${px} ${py})" fill="#F7B6C9" stroke="#E58FA8" stroke-width="1"/>`; }).join('')}<circle r="4" fill="#FFE27A"/></g>`).join('');
    if (f === 'speed') return '<rect width="300" height="200" fill="#fff" opacity=".45"/>' + Array.from({ length: 16 }, (_, k) => `<path d="M0,${12 + k * 12} L${110 + ((k * 47) % 90)},${12 + k * 12}" stroke="${INK}" stroke-width="${1 + (k % 3) * 0.7}" opacity=".55"/>`).join('');
    if (f === 'rain') return '<rect width="300" height="200" fill="#5F7C9E" opacity=".35"/>';
    if (f === 'dim') return '<rect width="300" height="200" fill="#1B2440" opacity=".5"/>';
    return '';
  }).join('');
}
function mFxFront(fx = []) {
  return fx.map((f) => {
    if (f === 'rain') return Array.from({ length: 34 }, (_, k) => { const rx = (k * 37) % 310, ry = (k * 53) % 190; return `<path d="M${rx},${ry} l-5,14" stroke="#DCEBFA" stroke-width="1.5" opacity=".9"/>`; }).join('');
    if (f === 'sparkle') return [[40, 40], [262, 58], [58, 150], [250, 150], [150, 30]].map(([sx, sy], k) => { const s = k % 2 ? 7 : 10; return `<path d="M${sx},${sy - s} L${sx + 2},${sy - 2} L${sx + s},${sy} L${sx + 2},${sy + 2} L${sx},${sy + s} L${sx - 2},${sy + 2} L${sx - s},${sy} L${sx - 2},${sy - 2} Z" fill="#FFE27A" stroke="#E0A800" stroke-width="1"/>`; }).join('');
    return '';
  }).join('');
}

function mangaPanelSVG(p, uid) {
  const z = p.zoom || 1;
  const fxp = p.zoomX || ((p.cast && p.cast[0]) ? p.cast[0][1] : 150);
  const castT = z !== 1 ? `transform="translate(${fxp} 205) scale(${z}) translate(${-fxp} -205)"` : '';
  const sfx = (p.sfx || []).map(([t, x, y, r = -8, size = 22, col = '#E04848']) =>
    `<text x="${x}" y="${y}" font-size="${size}" font-weight="900" fill="${col}" stroke="#fff" stroke-width="5" stroke-linejoin="round" paint-order="stroke" transform="rotate(${r} ${x} ${y})" font-family="sans-serif">${t}</text>`).join('');
  return `<svg viewBox="0 0 300 200" class="m-art" aria-hidden="true">
    ${mBackground(p.bg, uid, p.board)}
    ${mFxBack(p.fx)}
    ${p.board ? `<rect x="${(p.board.x || 150) - (p.board.size || 46) * p.board.t.length * 0.62}" y="${(p.board.y || 68) - (p.board.size || 46) * 0.95}" width="${(p.board.size || 46) * p.board.t.length * 1.24}" height="${(p.board.size || 46) * 1.25}" rx="4" fill="#2F5D4A"/>
      <text x="${p.board.x || 150}" y="${p.board.y || 68}" font-size="${p.board.size || 46}" text-anchor="middle" fill="#F6F1E7" font-family="'Yu Mincho','Hiragino Mincho ProN',serif" font-weight="700">${p.board.t}</text>` : ''}
    <g ${castT}>${(p.cast || []).map(([who, x, expr, prop, pose]) => mChar(who, x, expr, prop, pose)).join('')}</g>
    ${mFxFront(p.fx)}
    ${sfx}
    <rect x="1.5" y="1.5" width="297" height="197" fill="none" stroke="${INK}" stroke-width="3"/>
  </svg>`;
}
/* Point visé par la queue d'une bulle, en tenant compte du zoom de la case */
function mangaTarget(p, who) {
  const c = (p.cast || []).find((x) => x[0] === who);
  if (!c) return null;
  const [mx, my] = mouthPoint(who, c[1]);
  const z = p.zoom || 1, fxp = p.zoomX || p.cast[0][1];
  return [fxp + (mx - fxp) * z, 205 + (my - 205) * z];
}

/* =========================================================
   Les histoires.
   Bulles : [locuteur, japonais (漢字{かな}), français, style?]  style : shout | think
   cast : [personnage, x, expression, accessoire?, pose?]
   poses : wave, point, cheeks, fist, head, think, run (les accessoires choisissent leur pose)
   ========================================================= */
const MANGA = [
  { id: 'm5-1', level: 'N5', title: 'Le chat affamé', jt: 'おなかの すいた ねこ', panels: [
    { bg: 'room', cast: [['yuki', 95, 'happy', 'bag', 'wave'], ['tama', 225, 'happy']], b: [['yuki', 'ただいま！', 'Je suis rentrée !']], sfx: [['ニャー', 228, 112, 8]] },
    { bg: 'room', cast: [['yuki', 95, 'talk', null, 'point'], ['tama', 225, 'n']], b: [['yuki', 'タマ、おなかが すいた？', 'Tama, tu as faim ?'], ['tama', 'ニャー！', 'Miaou !']] },
    { bg: 'room', fx: ['sparkle'], cast: [['yuki', 95, 'happy', 'food'], ['tama', 225, 'happy']], b: [['yuki', 'はい、ごはんだよ。', 'Tiens, voilà ton repas.']], sfx: [['もぐもぐ', 192, 116, 6, 18, '#E8A25A']] },
    { bg: 'room', fx: ['focus'], cast: [['yuki', 80, 'surprised', null, 'cheeks'], ['mama', 205, 'talk'], ['tama', 268, 'sleep']], b: [['mama', 'タマは さっき たべたよ。', 'Tama a déjà mangé tout à l’heure.'], ['yuki', 'えっ！？', 'Hein ?!', 'shout']] },
  ], qs: [
    ['Qui est Tama ?', ['Le chat de Yuki', 'Le frère de Yuki', 'La mère de Yuki', 'Un chien'], 0],
    ['Pourquoi Yuki est-elle surprise ?', ['Tama avait déjà mangé', 'Tama a parlé', 'Le repas était froid', 'Sa mère est partie'], 0],
  ] },
  { id: 'm5-2', level: 'N5', title: 'Au café', jt: 'カフェで', panels: [
    { bg: 'cafe', cast: [['ken', 90, 'n', null, 'wave'], ['staff', 210, 'happy']], b: [['staff', 'いらっしゃいませ！', 'Bienvenue !'], ['ken', 'こんにちは。', 'Bonjour.']] },
    { bg: 'cafe', cast: [['ken', 90, 'talk', null, 'point'], ['staff', 210, 'n']], b: [['ken', 'コーヒーを ひとつ ください。', 'Un café, s’il vous plaît.'], ['staff', 'ホットですか、アイスですか。', 'Chaud ou glacé ?']] },
    { bg: 'cafe', cast: [['ken', 90, 'happy'], ['staff', 210, 'happy', 'cup']], b: [['ken', 'ホットで おねがいします。', 'Chaud, s’il vous plaît.'], ['staff', 'よんひゃく えんです。', 'Ça fera 400 yens.']] },
    { bg: 'cafe', fx: ['gloom'], zoom: 1.35, zoomX: 150, cast: [['ken', 150, 'sweat', 'wallet']], b: [['ken', 'あ…さいふが ない…', 'Ah… je n’ai pas mon portefeuille…', 'think']], sfx: [['ガーン', 200, 92, 10, 25, '#4A6FA5']] },
  ], qs: [
    ['Qu’est-ce que Ken commande ?', ['Un café chaud', 'Un café glacé', 'Un thé', 'Un gâteau'], 0],
    ['Quel est le problème à la fin ?', ['Il a oublié son portefeuille', 'Le café est trop cher', 'Le café est froid', 'Le café est fermé'], 0],
  ] },
  { id: 'm5-3', level: 'N5', title: 'Le rendez-vous', jt: 'まちあわせ', panels: [
    { bg: 'station', cap: ['ごご さんじ', '15 h'], cast: [['yuki', 150, 'sad']], b: [['yuki', 'けんくん、おそいなあ…', 'Ken est en retard…']] },
    { bg: 'station', cast: [['yuki', 110, 'talk', 'phone']], b: [['yuki', 'もしもし、けんくん？ いま どこ？', 'Allô, Ken ? Tu es où ?'], ['ken', 'え？ やくそくは あしたでしょう？', 'Hein ? Notre rendez-vous, c’est demain, non ?']] },
    { bg: 'station', fx: ['focus'], zoom: 1.25, zoomX: 150, cast: [['yuki', 150, 'angry', 'phone']], b: [['yuki', 'ちがうよ！ きょうだよ！', 'Mais non ! C’est aujourd’hui !', 'shout']], sfx: [['ムカッ', 226, 64, 10, 24]] },
    { bg: 'street', fx: ['speed'], cast: [['ken', 175, 'sweat', null, 'run']], b: [['ken', 'ごめん！ すぐ いく！', 'Pardon ! J’arrive tout de suite !', 'shout']], sfx: [['ダダダ', 34, 150, -10, 26]] },
  ], qs: [
    ['Où Yuki attend-elle ?', ['À la gare', 'Au café', 'À l’école', 'Chez elle'], 0],
    ['Pourquoi Ken n’est-il pas là ?', ['Il pensait que c’était demain', 'Il était malade', 'Il a raté son train', 'Il dormait'], 0],
  ] },
  { id: 'm5-4', level: 'N5', title: 'En classe', jt: 'かんじの じかん', panels: [
    { bg: 'classroom', cast: [['sensei', 150, 'happy', null, 'wave']], b: [['sensei', 'みなさん、おはようございます。', 'Bonjour à tous.']] },
    { bg: 'classroom', board: { t: '山', x: 150 }, cast: [['sensei', 65, 'talk', null, 'point'], ['ken', 222, 'think', null, 'think']], b: [['sensei', 'けんくん、これは なんですか。', 'Ken, qu’est-ce que c’est ?'], ['ken', 'えーと…「やま」です！', 'Euh… « montagne » !']] },
    { bg: 'classroom', board: { t: '川', x: 150 }, fx: ['sparkle'], cast: [['sensei', 65, 'happy'], ['ken', 222, 'blush', null, 'head']], b: [['sensei', 'すばらしい！ じゃ、これは？', 'Excellent ! Et ça ?'], ['ken', '「かわ」です！', '« Rivière » !']] },
    { bg: 'classroom', board: { t: '薔薇', x: 150, size: 30 }, fx: ['shock'], cast: [['sensei', 65, 'happy', null, 'point'], ['ken', 222, 'surprised', null, 'cheeks']], b: [['sensei', 'じゃ、これは？', 'Et celui-là ?'], ['ken', 'せんせい、むりです！', 'Monsieur, c’est impossible !', 'shout']] },
  ], qs: [
    ['Que veut dire 山 ?', ['montagne', 'rivière', 'arbre', 'feu'], 0],
    ['Que répond Ken pour le dernier mot ?', ['Que c’est impossible', 'Que c’est une rose', 'Qu’il le connaît', 'Merci'], 0],
  ] },

  { id: 'm4-1', level: 'N4', title: 'La pluie', jt: '雨{あめ}の 日{ひ}', panels: [
    { bg: 'street', fx: ['rain'], cast: [['ken', 150, 'surprised', null, 'head']], b: [['ken', 'あ、雨{あめ}が 降{ふ}って きた。', 'Ah, il s’est mis à pleuvoir.']], sfx: [['ザーッ', 30, 72, -8, 26, '#4A6FA5']] },
    { bg: 'street', fx: ['rain', 'gloom'], cast: [['ken', 150, 'cry']], b: [['ken', 'かさを 持{も}って くれば よかった…', 'J’aurais dû prendre un parapluie…', 'think']] },
    { bg: 'street', fx: ['rain', 'sparkle'], cast: [['yuki', 80, 'happy', 'umbrella'], ['ken', 222, 'blush', null, 'head']], b: [['yuki', 'いっしょに 入{はい}る？', 'Tu viens sous mon parapluie ?'], ['ken', 'えっ、いいの？', 'Hein, c’est vrai ?']] },
    { bg: 'street', fx: ['rain'], cast: [['yuki', 110, 'happy', 'umbrella'], ['ken', 192, 'sweat']], b: [['ken', 'ありがとう。', 'Merci.'], ['yuki', 'その かわり、アイス おごってね！', 'En échange, tu m’offres une glace !']] },
  ], qs: [
    ['Qu’est-ce que Ken a oublié ?', ['Son parapluie', 'Son portefeuille', 'Son sac', 'Ses clés'], 0],
    ['Que demande Yuki en échange ?', ['Qu’il lui offre une glace', 'Qu’il porte son sac', 'Qu’il l’aide à réviser', 'Rien du tout'], 0],
  ] },
  { id: 'm4-2', level: 'N4', title: 'Le cadeau', jt: 'プレゼント', panels: [
    { bg: 'shop', cast: [['ken', 88, 'talk'], ['staff', 215, 'happy', null, 'point']], b: [['ken', '母{はは}の たんじょうびの プレゼントを さがして いるんですが。', 'Je cherche un cadeau d’anniversaire pour ma mère.'], ['staff', 'この 花{はな}は いかがですか。', 'Que diriez-vous de ces fleurs ?']] },
    { bg: 'shop', cast: [['ken', 88, 'happy'], ['staff', 215, 'talk', 'bouquet']], b: [['ken', 'きれいですね。いくらですか。', 'Elles sont belles. Combien ?'], ['staff', '三千円{さんぜんえん}です。', '3 000 yens.']] },
    { bg: 'shop', fx: ['gloom'], zoom: 1.3, zoomX: 150, cast: [['ken', 150, 'sweat', 'wallet']], b: [['ken', 'うーん、ちょっと 高{たか}いな…', 'Hmm, c’est un peu cher…', 'think']] },
    { bg: 'room', fx: ['flowers'], cap: ['一本{いっぽん}だけ 買{か}いました。', 'Il n’en a acheté qu’une seule.'], cast: [['ken', 88, 'blush', 'flower'], ['mama', 215, 'cry', null, 'cheeks']], b: [['ken', 'お母{かあ}さん、おめでとう！', 'Joyeux anniversaire, maman !'], ['mama', 'ありがとう！ うれしい！', 'Merci ! Je suis si contente !']] },
  ], qs: [
    ['Pour qui Ken cherche-t-il un cadeau ?', ['Sa mère', 'Yuki', 'Son professeur', 'Son chat'], 0],
    ['Combien de fleurs Ken a-t-il achetées ?', ['Une seule', 'Un bouquet entier', 'Trois', 'Aucune'], 0],
  ] },
  { id: 'm4-3', level: 'N4', title: 'Où est Tama ?', jt: 'タマは どこ？', panels: [
    { bg: 'room', fx: ['focus'], cast: [['yuki', 150, 'surprised', null, 'cheeks']], b: [['yuki', 'タマが いない！ どこに 行{い}ったんだろう。', 'Tama n’est plus là ! Où est-elle partie ?', 'shout']] },
    { bg: 'park', cast: [['yuki', 85, 'sad'], ['sensei', 215, 'n', null, 'think']], b: [['yuki', '白{しろ}い ねこを 見{み}ませんでしたか。', 'Vous n’auriez pas vu un chat blanc ?'], ['sensei', 'いいえ、見{み}て いませんね。', 'Non, je ne l’ai pas vu.']] },
    { bg: 'night', fx: ['gloom'], cap: ['夜{よる}に なりました。', 'La nuit est tombée.'], cast: [['yuki', 150, 'cry']], b: [['yuki', 'タマ… どこ…？', 'Tama… où es-tu… ?', 'think']] },
    { bg: 'room', fx: ['sparkle'], cap: ['タマは かばんの 中{なか}で 寝{ね}て いました。', 'Tama dormait dans le sac.'], cast: [['yuki', 90, 'surprised', null, 'point'], ['tama', 218, 'sleep', 'inbag']], b: [['yuki', 'ずっと ここに いたの！？', 'Tu étais là depuis le début ?!', 'shout']], sfx: [['すやすや', 196, 108, 0, 15, '#4A6FA5']] },
  ], qs: [
    ['Que cherche Yuki ?', ['Son chat', 'Son sac', 'Son professeur', 'Sa mère'], 0],
    ['Où était Tama ?', ['Dans un sac, à la maison', 'Au parc', 'Chez le professeur', 'Dans la rue'], 0],
  ] },

  { id: 'm3-1', level: 'N3', title: 'La veille de l’examen', jt: '試験{しけん}の 前{まえ}の 夜{よる}', panels: [
    { bg: 'classroom', board: { t: '試験', x: 150, size: 34 }, cast: [['sensei', 65, 'talk', null, 'point'], ['ken', 222, 'sweat', null, 'head']], b: [['sensei', '明日{あした}の 試験{しけん}は かなり 難{むずか}しいですよ。', 'L’examen de demain sera assez difficile.']] },
    { bg: 'room', fx: ['focus'], cast: [['ken', 150, 'angry', 'desk', 'fist']], b: [['ken', 'よし、今夜{こんや}は 寝{ね}ないで 勉強{べんきょう}するぞ！', 'Bon ! Cette nuit, je révise sans dormir !', 'shout']], sfx: [['メラメラ', 26, 64, -10, 20, '#F28C3A']] },
    { bg: 'room', fx: ['dim'], cap: ['三十分後{さんじゅっぷんご}', 'Trente minutes plus tard'], cast: [['ken', 150, 'sleep', 'desk']], sfx: [['ぐうぐう', 206, 92, 8, 20, '#9FB8E8']] },
    { bg: 'classroom', fx: ['gloom'], cast: [['yuki', 85, 'talk'], ['ken', 215, 'cry', 'paper']], b: [['yuki', '試験{しけん}、どうだった？', 'Alors, cet examen ?'], ['ken', '夢{ゆめ}の 中{なか}では 満点{まんてん}だったんだけど…', 'Dans mon rêve, j’avais la note maximale…']] },
  ], qs: [
    ['Qu’avait décidé Ken ?', ['Réviser toute la nuit sans dormir', 'Se coucher tôt', 'Ne pas passer l’examen', 'Réviser avec Yuki'], 0],
    ['Comment s’est passé l’examen ?', ['Mal : il n’a eu la note maximale qu’en rêve', 'Très bien', 'Il était absent', 'L’examen a été annulé'], 0],
  ] },
];
