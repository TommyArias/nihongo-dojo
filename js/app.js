'use strict';

/* =========================================================
   Utilitaires
   ========================================================= */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sample = (arr, n) => shuffle(arr).slice(0, n);
const fmtDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const todayStr = () => fmtDate(new Date());
const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return fmtDate(d); };
const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

const ICON_SOUND = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M3 10v4a1 1 0 0 0 1 1h3l4.3 3.6A1 1 0 0 0 13 17.8V6.2a1 1 0 0 0-1.7-.8L7 9H4a1 1 0 0 0-1 1Z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/></svg>';
const sayBtn = (text, label = 'Écouter') => `<button class="icon-btn" data-say="${esc(text)}" aria-label="${label}" title="${label}">${ICON_SOUND}</button>`;

/* =========================================================
   État & sauvegarde (localStorage)
   ========================================================= */
const STORE_KEY = 'nihongo-dojo-v1';
const defaultState = () => ({
  xp: 0,
  streak: { count: 0, last: null },
  daily: { date: null, xp: 0 },
  kana: {},     // char -> {c, w}
  vocab: {},    // id -> {box, due}
  kanji: {},    // kanji -> {c, w}
  lessons: {},  // index -> true
  jlpt: {},     // 'N5' -> {best, attempts, passed, date}
  listen: {},   // dialogue id -> true (réussi)
  read: {},     // texte id -> true (réussi)
  manga: {},    // manga id -> true (compris)
  mistakes: {}, // clé de question -> {n, d}
  clips: {},    // clip id -> {seen, ok}
  clipLikes: {},
  history: {},  // 'YYYY-MM-DD' -> XP gagnés
  examLog: [],  // [{lv, d, p, ok}]
  bestStreak: 0,
  settings: {
    romaji: true, rate: 0.85, goal: 50, theme: 'auto', newPerSession: 10, cardDir: 'jp',
    furigana: true, reminder: { on: false, h: 19, m: 0 },
    notifQuiz: { on: false, every: 1, night: true },
    clipSubs: 'both', clipHint: false,
    conj: { forms: ['masu', 'masen', 'mashita', 'te'], mode: 'mcq' },
    kanaQuiz: { script: 'hira', groups: ['a', 'k', 's', 't', 'n'], mode: 'type', count: 20 },
  },
});

function loadState() {
  const d = defaultState();
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY));
    if (raw && typeof raw === 'object') {
      const rs = raw.settings || {};
      return { ...d, ...raw, settings: { ...d.settings, ...rs,
        kanaQuiz: { ...d.settings.kanaQuiz, ...(rs.kanaQuiz || {}) },
        reminder: { ...d.settings.reminder, ...(rs.reminder || {}) },
        notifQuiz: { ...d.settings.notifQuiz, ...(rs.notifQuiz || {}) },
        conj: { ...d.settings.conj, ...(rs.conj || {}) } } };
    }
  } catch (e) { /* état corrompu : on repart de zéro */ }
  return d;
}
let S = loadState();
const save = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); } catch (e) { /* stockage plein ou désactivé */ } };

function currentStreak() {
  const y = new Date(); y.setDate(y.getDate() - 1);
  return (S.streak.last === todayStr() || S.streak.last === fmtDate(y)) ? S.streak.count : 0;
}
const todayXP = () => (S.daily.date === todayStr() ? S.daily.xp : 0);

function addXP(n) {
  const t = todayStr();
  if (S.daily.date !== t) S.daily = { date: t, xp: 0 };
  const before = S.daily.xp;
  S.daily.xp += n;
  S.xp += n;
  S.history[t] = (S.history[t] || 0) + n;
  if (S.streak.last !== t) {
    const y = new Date(); y.setDate(y.getDate() - 1);
    S.streak.count = S.streak.last === fmtDate(y) ? S.streak.count + 1 : 1;
    S.streak.last = t;
    if (NATIVE && NATIVE.markStudied) NATIVE.markStudied(t);
  }
  S.bestStreak = Math.max(S.bestStreak || 0, S.streak.count);
  save();
  updateSideStats(true);
  if (before < S.settings.goal && S.daily.xp >= S.settings.goal) toast('🎯 Objectif du jour atteint ! お疲れさま！');
}

function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => el.classList.remove('show'), 2600);
}

function updateSideStats(bump) {
  $('#streakPill').innerHTML = `<span>🔥</span><b>${currentStreak()}</b><small>jour${currentStreak() > 1 ? 's' : ''}</small>`;
  $('#xpPill').innerHTML = `<span>⭐</span><b>${todayXP()}</b><small>/ ${S.settings.goal} XP</small>`;
  if (bump) { const p = $('#xpPill'); p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump'); }
}

function applySettings() {
  document.body.classList.toggle('hide-romaji', !S.settings.romaji);
  if (S.settings.theme === 'auto') document.documentElement.removeAttribute('data-theme');
  else document.documentElement.setAttribute('data-theme', S.settings.theme);
}

/* =========================================================
   Synthèse vocale japonaise
   ========================================================= */
const NATIVE = window.AndroidBridge || null;
let jaVoice = null;
function pickVoice() {
  const vs = speechSynthesis.getVoices().filter((v) => /^ja/i.test(v.lang));
  jaVoice = vs.find((v) => /google|nanami|kyoko|haruka|ayumi|o-ren/i.test(v.name)) || vs[0] || null;
}
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
function stopSpeech() {
  if (NATIVE) NATIVE.stop();
  else if ('speechSynthesis' in window) speechSynthesis.cancel();
}
function speak(text) {
  const clean = String(text).replace(/～/g, '、');
  if (NATIVE) { NATIVE.speak(clean, S.settings.rate); return; }
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(clean);
  u.lang = 'ja-JP';
  if (jaVoice) u.voice = jaVoice;
  u.rate = S.settings.rate;
  speechSynthesis.speak(u);
}
/* Dialogue : plusieurs répliques à la suite, avec une voix plus grave (M) ou plus aiguë (F) */
const PITCH = { M: 0.75, F: 1.3, N: 1 };
function speakSequence(items) {
  const list = items.map(([who, text]) => ({ t: String(text).replace(/～/g, '、'), p: PITCH[who] || 1 }));
  if (NATIVE) {
    if (NATIVE.speakSeq) NATIVE.speakSeq(JSON.stringify(list), S.settings.rate);
    else NATIVE.speak(list.map((x) => x.t).join('。'), S.settings.rate);
    return;
  }
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  list.forEach((x) => {
    const u = new SpeechSynthesisUtterance(x.t);
    u.lang = 'ja-JP';
    if (jaVoice) u.voice = jaVoice;
    u.rate = S.settings.rate;
    u.pitch = x.p;
    speechSynthesis.speak(u);
  });
}
const playDialogue = (d) => speakSequence([['N', d.jq], ...d.lines.map(([w, jp]) => [w, jp]), ['N', d.jq]]);

/* Romaji → hiragana (pour taper ses réponses sans clavier japonais) */
const ROMA = {
  a: 'あ', i: 'い', u: 'う', e: 'え', o: 'お',
  ka: 'か', ki: 'き', ku: 'く', ke: 'け', ko: 'こ', ga: 'が', gi: 'ぎ', gu: 'ぐ', ge: 'げ', go: 'ご',
  sa: 'さ', shi: 'し', si: 'し', su: 'す', se: 'せ', so: 'そ', za: 'ざ', ji: 'じ', zi: 'じ', zu: 'ず', ze: 'ぜ', zo: 'ぞ',
  ta: 'た', chi: 'ち', ti: 'ち', tsu: 'つ', tu: 'つ', te: 'て', to: 'と', da: 'だ', di: 'ぢ', du: 'づ', de: 'で', do: 'ど',
  na: 'な', ni: 'に', nu: 'ぬ', ne: 'ね', no: 'の', ha: 'は', hi: 'ひ', fu: 'ふ', hu: 'ふ', he: 'へ', ho: 'ほ',
  ba: 'ば', bi: 'び', bu: 'ぶ', be: 'べ', bo: 'ぼ', pa: 'ぱ', pi: 'ぴ', pu: 'ぷ', pe: 'ぺ', po: 'ぽ',
  ma: 'ま', mi: 'み', mu: 'む', me: 'め', mo: 'も', ya: 'や', yu: 'ゆ', yo: 'よ',
  ra: 'ら', ri: 'り', ru: 'る', re: 'れ', ro: 'ろ', wa: 'わ', wo: 'を', nn: 'ん', "n'": 'ん',
  kya: 'きゃ', kyu: 'きゅ', kyo: 'きょ', gya: 'ぎゃ', gyu: 'ぎゅ', gyo: 'ぎょ',
  sha: 'しゃ', shu: 'しゅ', sho: 'しょ', sya: 'しゃ', syu: 'しゅ', syo: 'しょ', ja: 'じゃ', ju: 'じゅ', jo: 'じょ',
  cha: 'ちゃ', chu: 'ちゅ', cho: 'ちょ', tya: 'ちゃ', tyu: 'ちゅ', tyo: 'ちょ', nya: 'にゃ', nyu: 'にゅ', nyo: 'にょ',
  hya: 'ひゃ', hyu: 'ひゅ', hyo: 'ひょ', bya: 'びゃ', byu: 'びゅ', byo: 'びょ', pya: 'ぴゃ', pyu: 'ぴゅ', pyo: 'ぴょ',
  mya: 'みゃ', myu: 'みゅ', myo: 'みょ', rya: 'りゃ', ryu: 'りゅ', ryo: 'りょ', '-': 'ー',
};
function romajiToKana(input) {
  const s = String(input).toLowerCase().replace(/[āâ]/g, 'aa').replace(/[īî]/g, 'ii').replace(/[ūû]/g, 'uu').replace(/[ēê]/g, 'ee').replace(/[ōô]/g, 'ou');
  let out = '', i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/[^a-z'\-]/.test(c)) { out += c; i++; continue; }
    if (c === s[i + 1] && /[bcdfghjkmprstvwyz]/.test(c)) { out += 'っ'; i++; continue; }
    if (c === 'n' && (i + 1 >= s.length || /[^aiueoy'n]/.test(s[i + 1]))) { out += 'ん'; i++; continue; }
    if (c === 'n' && s[i + 1] === 'n' && /[aiueoy]/.test(s[i + 2] || '')) { out += 'ん'; i++; continue; }
    let hit = false;
    for (const len of [3, 2, 1]) {
      const k = s.substr(i, len);
      if (ROMA[k]) { out += ROMA[k]; i += len; hit = true; break; }
    }
    if (!hit) { out += c; i++; }
  }
  return out;
}
const toHira = (s) => String(s).replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));

/* Lectures au-dessus des kanji : 漢字{かな} */
const RUBY_RE = /([㐀-鿿々〆ヶ]+)\{([^}]+)\}/g;
const rubyHTML = (s) => esc(s).replace(RUBY_RE, '<ruby>$1<rt>$2</rt></ruby>');
const rubyPlain = (s) => s.replace(RUBY_RE, '$2');

document.addEventListener('click', (e) => {
  const p = e.target.closest('[data-play]');
  if (p) { const d = LISTENING.find((x) => x.id === p.dataset.play); if (d) playDialogue(d); return; }
  const cp = e.target.closest('[data-clip]');
  if (cp) { const c = CLIPS.find((x) => x.id === cp.dataset.clip); if (c) playClipAudio(c); return; }
  const b = e.target.closest('[data-say]');
  if (b) { e.stopPropagation(); speak(b.dataset.say); }
}, true);

/* =========================================================
   Données dérivées
   ========================================================= */
const toKata = (s) => s.replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));
const KANA = [];
KANA_GROUPS.forEach((g) => g.chars.forEach((c) => {
  if (!c) return;
  KANA.push({ ch: c[0], r: c[1], script: 'hira', g: g.id, section: g.section });
  KANA.push({ ch: toKata(c[0]), r: c[1], script: 'kata', g: g.id, section: g.section });
}));
const acceptedRomaji = (r) => [r, ...(ROMAJI_ALT[r] || [])];

const VOCAB = [];
VOCAB_CATEGORIES.forEach((cat) => cat.words.forEach((w, i) => {
  VOCAB.push({ id: `${cat.id}-${i}`, cat: cat.id, level: cat.level, jp: w[0], kana: w[1], romaji: w[2], fr: w[3] });
}));
const wordHTML = (v, big) => (v.jp === v.kana
  ? `<span class="jp ${big ? 'word-big' : ''}">${esc(v.jp)}</span>`
  : `<ruby class="jp ${big ? 'word-big' : ''}">${esc(v.jp)}<rt>${esc(v.kana)}</rt></ruby>`);

/* Statistiques */
const isMastered = (rec, min = 3) => rec && rec.c >= min && rec.c / (rec.c + rec.w) >= 0.8;
function kanaLevel(ch) { const r = S.kana[ch]; if (!r) return 0; return isMastered(r) ? 2 : 1; }
function kanaMastery(script) {
  const list = KANA.filter((k) => k.script === script);
  return { m: list.filter((k) => isMastered(S.kana[k.ch])).length, t: list.length };
}
function vocabStats() {
  const t = todayStr();
  let learned = 0, due = 0, seen = 0;
  VOCAB.forEach((v) => { const r = S.vocab[v.id]; if (!r) return; seen++; if (r.box >= 2) learned++; if (r.due <= t) due++; });
  KANJI.forEach((k) => { const r = S.vocab['k:' + k.k]; if (r && r.due <= t) due++; });
  return { learned, due, seen, total: VOCAB.length };
}
const kanjiIsKnown = (k) => isMastered(S.kanji[k.k], 2) || ((S.vocab['k:' + k.k] || {}).box >= 2);
const kanjiKnown = () => KANJI.filter(kanjiIsKnown).length;

/* Niveaux JLPT */
const LEVEL_IDS = JLPT_LEVELS.map((l) => l.id);
const levelInfo = (id) => JLPT_LEVELS.find((l) => l.id === id);
const EXAM_PASS = 70;

function levelStats(lv) {
  const words = VOCAB.filter((v) => v.level === lv);
  const kanji = KANJI.filter((k) => k.level === lv);
  const lessons = LESSONS.map((l, i) => ({ l, i })).filter((x) => x.l.level === lv);
  const parts = [];
  if (lv === 'N5') {
    const base = KANA.filter((k) => k.section === 'base');
    parts.push({ key: 'kana', label: 'Kana', icon: 'あ', m: base.filter((k) => isMastered(S.kana[k.ch])).length, t: base.length });
  }
  parts.push({ key: 'vocab', label: 'Vocabulaire', icon: '語', m: words.filter((v) => (S.vocab[v.id] || {}).box >= 2).length, t: words.length });
  parts.push({ key: 'kanji', label: 'Kanji', icon: '漢', m: kanji.filter(kanjiIsKnown).length, t: kanji.length });
  parts.push({ key: 'grammar', label: 'Grammaire', icon: '文', m: lessons.filter((x) => S.lessons[x.i]).length, t: lessons.length });
  const dialogs = LISTENING.filter((d) => d.level === lv);
  const texts = READING.filter((r) => r.level === lv);
  const mangas = MANGA.filter((m) => m.level === lv);
  parts.push({ key: 'listening', label: 'Écoute', icon: '聴', m: dialogs.filter((d) => S.listen[d.id]).length, t: dialogs.length });
  parts.push({ key: 'reading', label: 'Lecture', icon: '読', m: texts.filter((r) => S.read[r.id]).length + mangas.filter((m) => S.manga[m.id]).length, t: texts.length + mangas.length });
  const prep = parts.reduce((a, p) => a + (p.t ? p.m / p.t : 1), 0) / parts.length;
  const exam = S.jlpt[lv] || null;
  return { parts, prep, exam, passed: !!(exam && exam.passed), words, kanji, lessons, dialogs, texts, mangas };
}
const targetLevel = () => LEVEL_IDS.find((id) => !(S.jlpt[id] && S.jlpt[id].passed)) || null;
function reachedLevel() {
  let r = null;
  for (const id of LEVEL_IDS) { if (S.jlpt[id] && S.jlpt[id].passed) r = id; else break; }
  return r;
}
const levelSeg = (base, active) => `<div class="seg level-seg">${LEVEL_IDS.map((id) =>
  `<a href="${base}lvl=${id}" class="${id === active ? 'on' : ''}">${id}${S.jlpt[id] && S.jlpt[id].passed ? ' ✓' : ''}</a>`).join('')}</div>`;
const pickLevel = (params) => (LEVEL_IDS.includes(params.get('lvl')) ? params.get('lvl') : (targetLevel() || 'N5'));

function ladderHTML() {
  const tl = targetLevel();
  return `<ol class="path ladder">${JLPT_LEVELS.map((L) => {
    const st = levelStats(L.id);
    const status = st.passed ? 'passed' : (L.id === tl ? 'current' : 'upcoming');
    const tag = st.passed ? '<span class="tag ok">✓ Validé</span>' : L.id === tl ? '<span class="tag warn">Objectif actuel</span>' : '<span class="tag">À venir</span>';
    const p = st.passed ? 100 : Math.round(st.prep * 100);
    return `<li><a class="card path-step ladder-step ${status}" href="#/jlpt/${L.id}">
      <span class="lv-badge">${L.id}</span>
      <span class="path-body">
        <span class="path-title"><b>${L.name}</b>${tag}</span>
        <span class="muted small">${st.passed ? `Examen blanc réussi · meilleur score ${st.exam.best} %` : `Préparation ${p} %${st.exam ? ` · meilleur examen ${st.exam.best} %` : ''}`}</span>
        <span class="bar"><span style="width:${p}%"></span></span>
      </span>
    </a></li>`;
  }).join('')}</ol>`;
}

/* La prochaine chose à faire pour avancer dans le niveau visé */
function nextStep() {
  const hira = kanaMastery('hira'), kata = kanaMastery('kata');
  const vs = vocabStats();
  const tl = targetLevel();
  if (hira.m / hira.t < 0.6) return { href: '#/kana-quiz?s=hira', label: 'Apprendre les hiragana', sub: 'Première étape du N5 : savoir lire les sons du japonais.' };
  if (vs.due > 0) return { href: '#/flashcards', label: `Réviser ${vs.due} mot${vs.due > 1 ? 's' : ''}`, sub: 'Des cartes arrivent à échéance aujourd’hui.' };
  if (!tl) return { href: '#/jlpt', label: 'Voir ton parcours', sub: 'Tu as validé les cinq niveaux. おめでとう！' };
  if (tl === 'N5' && kata.m / kata.t < 0.6) return { href: '#/kana-quiz?s=kata', label: 'Apprendre les katakana', sub: 'L’alphabet des mots étrangers, indispensable pour le N5.' };
  const st = levelStats(tl);
  const todo = st.parts.filter((p) => p.m < p.t).sort((a, b) => a.m / a.t - b.m / b.t)[0];
  if (!todo || st.prep >= 0.9) return { href: `#/exam/${tl}`, label: `Passer l’examen blanc ${tl}`, sub: `Ta préparation au ${tl} est à ${Math.round(st.prep * 100)} % : valide ton niveau !` };
  if (todo.key === 'grammar') {
    const open = st.lessons.find((x) => !S.lessons[x.i]);
    return { href: `#/grammar/${open.i}`, label: `Leçon : ${open.l.title}`, sub: `Grammaire du JLPT ${tl}.` };
  }
  if (todo.key === 'vocab') return { href: `#/flashcards?lvl=${tl}`, label: `Apprendre le vocabulaire ${tl}`, sub: `${todo.m} mots appris sur ${todo.t} pour le ${tl}.` };
  if (todo.key === 'kanji') return { href: `#/flashcards?type=kanji&lvl=${tl}`, label: `Apprendre les kanji ${tl}`, sub: `${todo.m} kanji reconnus sur ${todo.t} pour le ${tl}.` };
  if (todo.key === 'listening') return { href: `#/listening?lvl=${tl}`, label: `S’entraîner à l’écoute ${tl}`, sub: `${todo.m} dialogues réussis sur ${todo.t} : l’écoute compte pour un tiers du JLPT.` };
  if (todo.key === 'reading') return { href: `#/reading?lvl=${tl}`, label: `Lire un texte ${tl}`, sub: `${todo.m} textes réussis sur ${todo.t} pour le ${tl}.` };
  return { href: '#/kana-quiz', label: 'Maîtriser les kana', sub: 'Chaque kana doit être reconnu au moins 3 fois.' };
}

function recordStat(bucket, key, ok) {
  const r = bucket[key] || (bucket[key] = { c: 0, w: 0 });
  ok ? r.c++ : r.w++;
  save();
}

/* Tirage pondéré : favorise ce qui est raté ou jamais vu, évite les répétitions immédiates */
function weightedPick(pool, n, statFn) {
  const out = []; const picked = new Map(); let last = null;
  for (let i = 0; i < n; i++) {
    let cands = pool.filter((p) => p !== last);
    if (!cands.length) cands = pool;
    const ws = cands.map((p) => {
      const r = statFn(p);
      const base = !r ? 1.2 : (1 - (r.c + 1) / (r.c + r.w + 2)) + 0.1;
      return base * Math.pow(0.3, picked.get(p) || 0);
    });
    let x = Math.random() * ws.reduce((a, b) => a + b, 0);
    let idx = 0;
    while (idx < ws.length - 1 && x >= ws[idx]) { x -= ws[idx]; idx++; }
    const choice = cands[idx];
    out.push(choice); picked.set(choice, (picked.get(choice) || 0) + 1); last = choice;
  }
  return out;
}

function makeOptions(correct, pool, n = 4) {
  const others = shuffle([...new Set(pool.filter((p) => p !== correct))]).slice(0, n - 1);
  const opts = shuffle([correct, ...others]);
  return { options: opts, answer: opts.indexOf(correct) };
}
/* Options déjà écrites (la bonne est à l'index ans) : on les mélange */
function shuffleFixed(opts, ans) {
  const o = shuffle(opts.map((text, k) => ({ text, k })));
  return { options: o.map((x) => x.text), answer: o.findIndex((x) => x.k === ans) };
}

/* =========================================================
   Conjugaison
   ========================================================= */
const ROWS = {
  a: { う: 'わ', く: 'か', ぐ: 'が', す: 'さ', つ: 'た', ぬ: 'な', ぶ: 'ば', む: 'ま', る: 'ら' },
  i: { う: 'い', く: 'き', ぐ: 'ぎ', す: 'し', つ: 'ち', ぬ: 'に', ぶ: 'び', む: 'み', る: 'り' },
  e: { う: 'え', く: 'け', ぐ: 'げ', す: 'せ', つ: 'て', ぬ: 'ね', ぶ: 'べ', む: 'め', る: 'れ' },
  o: { う: 'お', く: 'こ', ぐ: 'ご', す: 'そ', つ: 'と', ぬ: 'の', ぶ: 'ぼ', む: 'も', る: 'ろ' },
};
const TE = { う: 'って', つ: 'って', る: 'って', む: 'んで', ぶ: 'んで', ぬ: 'んで', く: 'いて', ぐ: 'いで', す: 'して' };
const SURU = { masu: 'します', masen: 'しません', mashita: 'しました', te: 'して', nai: 'しない', ta: 'した', nakatta: 'しなかった', pot: 'できる', ba: 'すれば', vol: 'しよう', pass: 'される', caus: 'させる' };
const KURU = { masu: 'きます', masen: 'きません', mashita: 'きました', te: 'きて', nai: 'こない', ta: 'きた', nakatta: 'こなかった', pot: 'こられる', ba: 'くれば', vol: 'こよう', pass: 'こられる', caus: 'こさせる' };

function conjugate(kana, group, form) {
  if (group === 'irr') {
    if (kana.endsWith('くる')) return kana.slice(0, -2) + KURU[form];
    return kana.slice(0, -2) + SURU[form];
  }
  if (group === 'ru') {
    const st = kana.slice(0, -1);
    return st + { masu: 'ます', masen: 'ません', mashita: 'ました', te: 'て', nai: 'ない', ta: 'た', nakatta: 'なかった', pot: 'られる', ba: 'れば', vol: 'よう', pass: 'られる', caus: 'させる' }[form];
  }
  const base = kana.slice(0, -1), last = kana.slice(-1);
  const te = kana === 'いく' ? 'いって' : base + TE[last];
  const neg = kana === 'ある' ? '' : base + ROWS.a[last];
  switch (form) {
    case 'masu': return base + ROWS.i[last] + 'ます';
    case 'masen': return base + ROWS.i[last] + 'ません';
    case 'mashita': return base + ROWS.i[last] + 'ました';
    case 'te': return te;
    case 'ta': return te.replace(/て$/, 'た').replace(/で$/, 'だ');
    case 'nai': return neg + 'ない';
    case 'nakatta': return neg + 'なかった';
    case 'pot': return base + ROWS.e[last] + 'る';
    case 'ba': return base + ROWS.e[last] + 'ば';
    case 'vol': return base + ROWS.o[last] + 'う';
    case 'pass': return base + ROWS.a[last] + 'れる';
    case 'caus': return base + ROWS.a[last] + 'せる';
    default: return kana;
  }
}
/* Mauvaises réponses plausibles : autres formes du même verbe, ou erreur de groupe */
function conjDistractors(v, form) {
  const [kana, , , group] = v;
  const right = conjugate(kana, group, form);
  const set = new Set();
  if (group === 'u' && kana.endsWith('る')) set.add(conjugate(kana, 'ru', form));
  if (group === 'ru') set.add(conjugate(kana, 'u', form));
  if (group === 'u' && kana === 'いく' && form === 'te') set.add('いいて');
  CONJ_FORMS.forEach((f) => { if (f.id !== form) set.add(conjugate(kana, group, f.id)); });
  set.delete(right);
  return [...set];
}

/* =========================================================
   Générateurs de questions (utilisés par les quiz, l'examen et le carnet d'erreurs)
   mk = clé du carnet d'erreurs
   ========================================================= */
function qVocab(v, toFr = Math.random() < 0.5) {
  const neighbours = VOCAB.filter((x) => x.cat === v.cat && x.id !== v.id);
  const others = shuffle(neighbours.length >= 3 ? neighbours : VOCAB.filter((x) => x.id !== v.id && x.level === v.level)).slice(0, 3);
  const all = shuffle([v, ...others]);
  return {
    mk: `v:${v.id}`,
    label: toFr ? 'Que signifie ce mot ?' : 'Comment dit-on en japonais…',
    prompt: toFr ? wordHTML(v, true) : `<span class="prompt-fr">${esc(v.fr)}</span>`,
    say: toFr ? v.kana : null,
    options: all.map((x) => (toFr ? esc(x.fr) : `${wordHTML(x)} <span class="romaji muted small">${esc(x.romaji)}</span>`)),
    answer: all.indexOf(v),
    reveal: `${wordHTML(v)} <span class="romaji">(${esc(v.romaji)})</span> = ${esc(v.fr)}`,
    review: `${esc(v.jp)} (${esc(v.kana)}) = ${esc(v.fr)}`,
    sayAfter: v.kana,
  };
}
function qReading(v) {
  const pool = VOCAB.filter((w) => w.jp !== w.kana && w.level === v.level).map((w) => w.kana);
  const { options, answer } = makeOptions(v.kana, pool.length >= 4 ? pool : VOCAB.filter((w) => w.jp !== w.kana).map((w) => w.kana));
  return {
    mk: `r:${v.id}`, label: '漢字読み Lecture — comment se lit ce mot ?', prompt: `<span class="jp word-big">${esc(v.jp)}</span>`,
    options: options.map((o) => `<span class="jp opt-kana">${esc(o)}</span>`), answer,
    reveal: `<span class="jp">${esc(v.jp)}</span> se lit <b class="jp">${esc(v.kana)}</b> (${esc(v.fr)})`,
    review: `${esc(v.jp)} se lit ${esc(v.kana)}`, sayAfter: v.kana,
  };
}
function qKanji(k, toFr = Math.random() < 0.6) {
  const pool = KANJI.filter((x) => x.level === k.level);
  const { options, answer } = toFr ? makeOptions(k.fr, pool.map((x) => x.fr)) : makeOptions(k.k, pool.map((x) => x.k));
  return {
    mk: `k:${k.k}`,
    label: toFr ? 'Que signifie ce kanji ?' : 'Quel kanji signifie…',
    prompt: toFr ? `<span class="jp giant">${k.k}</span>` : `<span class="prompt-fr">${esc(k.fr)}</span>`,
    options: toFr ? options.map(esc) : options.map((o) => `<span class="jp opt-kana">${o}</span>`),
    answer,
    onResult: (ok) => recordStat(S.kanji, k.k, ok),
    reveal: `<span class="jp">${k.k}</span> = ${esc(k.fr)} · ex : <ruby class="jp">${k.ex[0][0]}<rt>${k.ex[0][1]}</rt></ruby> (${esc(k.ex[0][2])})`,
    review: `${k.k} = ${esc(k.fr)}`,
    sayAfter: k.ex[0][1],
  };
}
function qKana(k) {
  const pool = KANA.filter((x) => x.script === k.script && x.section === k.section).map((x) => x.r);
  const { options, answer } = makeOptions(k.r, pool);
  return {
    mk: `kana:${k.ch}`, label: 'Comment se lit ce caractère ?', prompt: `<span class="jp giant">${k.ch}</span>`, options, answer,
    onResult: (ok) => recordStat(S.kana, k.ch, ok),
    reveal: `<span class="jp">${k.ch}</span> se lit <b>${k.r}</b>`, review: `${k.ch} = ${k.r}`, sayAfter: k.ch,
  };
}
function qGrammar(li, qi) {
  const [q, opts, ans] = LESSONS[li].quiz[qi];
  const { options, answer } = shuffleFixed(opts, ans);
  return {
    mk: `g:${li}:${qi}`, section: 'know', label: `文法 Grammaire · ${esc(LESSONS[li].title)}`,
    prompt: `<span class="prompt-q">${esc(q)}</span>`,
    options: options.map((o) => `<span class="jp-mixed">${esc(o)}</span>`), answer,
    reveal: `Réponse : <b class="jp-mixed">${esc(opts[ans])}</b>`,
    review: `${esc(q)} → <b class="jp-mixed">${esc(opts[ans])}</b>`,
  };
}
function qParticle(i) {
  const [sent, ans, fr, alts] = PARTICLES[i];
  const pool = PARTICLE_POOL.filter((p) => p !== ans && !alts.includes(p));
  const { options, answer } = makeOptions(ans, pool);
  const full = sent.replace('＿', ans);
  return {
    mk: `p:${i}`, label: 'Quelle particule manque ?',
    prompt: `<span class="jp prompt-sentence">${esc(sent).replace('＿', '<span class="blank">？</span>')}</span>`,
    options: options.map((o) => `<span class="jp opt-kana">${o}</span>`), answer,
    reveal: `<span class="jp">${esc(full)}</span> — ${esc(fr)}`, review: `${esc(full)} (${esc(fr)})`, sayAfter: full,
  };
}
function qConj(vi, form, typed) {
  const v = VERBS[vi];
  const [kana, kanji, fr, group] = v;
  const right = conjugate(kana, group, form);
  const f = CONJ_FORMS.find((x) => x.id === form);
  const groupLabel = { u: 'groupe 1', ru: 'groupe 2', irr: 'irrégulier' }[group];
  const base = {
    mk: `c:${vi}:${form}`, label: esc(f.label),
    prompt: `<span class="conj-prompt"><ruby class="jp word-big">${esc(kanji)}<rt>${kanji === kana ? '' : esc(kana)}</rt></ruby><span class="muted small">${esc(fr)} · ${groupLabel}</span></span>`,
    reveal: `<span class="jp">${esc(kana)}</span> → <b class="jp">${esc(right)}</b> <span class="romaji muted">(${esc(f.label)})</span>`,
    review: `${esc(kana)} → ${esc(right)} (${esc(f.label)})`, sayAfter: right,
  };
  if (typed) {
    return { ...base, placeholder: 'en kana ou en romaji (ex : tabemasu)', kanaPreview: true,
      check: (val) => toHira(romajiToKana(val.replace(/\s+/g, ''))) === right };
  }
  const { options, answer } = makeOptions(right, conjDistractors(v, form));
  return { ...base, options: options.map((o) => `<span class="jp opt-kana">${esc(o)}</span>`), answer };
}
function qListening(d) {
  const { options, answer } = shuffleFixed(d.opts, d.a);
  return {
    mk: `l:${d.id}`, section: 'listen', label: `聴解 Écoute · ${esc(d.title)}`,
    prompt: `<div class="listen-box"><button class="play-btn" data-play="${d.id}">${ICON_SOUND}<span>Écouter le dialogue</span></button>
      <p class="muted small">${esc(d.q)}</p></div>`,
    onShow: () => playDialogue(d),
    options: options.map(esc), answer,
    onResult: (ok) => { if (ok) { S.listen[d.id] = true; save(); } },
    reveal: `Réponse : <b>${esc(d.opts[d.a])}</b>${transcriptHTML(d)}`,
    review: `${esc(d.title)} : ${esc(d.q)} → ${esc(d.opts[d.a])}`,
  };
}
const transcriptHTML = (d) => `<details class="transcript"><summary>Voir la transcription</summary>
  <ol>${d.lines.map(([w, jp, fr]) => `<li><span class="spk spk-${w}">${w === 'M' ? '男' : '女'}</span><span><span class="jp">${esc(jp)}</span><br><span class="muted small">${esc(fr)}</span></span></li>`).join('')}</ol></details>`;
function qText(r, qi, withText = true) {
  const [q, opts, ans] = r.qs[qi];
  const { options, answer } = shuffleFixed(opts, ans);
  return {
    mk: `t:${r.id}:${qi}`, section: 'read', label: `読解 Lecture · ${esc(r.title)}`,
    prompt: `${withText ? `<div class="read-text jp ${S.settings.furigana ? '' : 'no-furi'}">${rubyHTML(r.text)}</div>` : ''}<span class="prompt-q">${esc(q)}</span>`,
    options: options.map(esc), answer,
    reveal: `Réponse : <b>${esc(opts[ans])}</b>`, review: `${esc(r.title)} : ${esc(q)} → ${esc(opts[ans])}`,
  };
}

/* Retrouver une question à partir de sa clé (carnet d'erreurs) */
function questionFromKey(key) {
  const [t, a, b] = key.split(':');
  try {
    if (t === 'v') { const v = VOCAB.find((x) => x.id === a); return v && qVocab(v); }
    if (t === 'r') { const v = VOCAB.find((x) => x.id === a); return v && qReading(v); }
    if (t === 'k') { const k = KANJI.find((x) => x.k === a); return k && qKanji(k); }
    if (t === 'cl') { const c = CLIPS.find((x) => x.id === a); return c && qClip(c); }
    if (t === 'kana') { const k = KANA.find((x) => x.ch === a); return k && qKana(k); }
    if (t === 'g') return LESSONS[+a] && LESSONS[+a].quiz[+b] ? qGrammar(+a, +b) : null;
    if (t === 'p') return PARTICLES[+a] ? qParticle(+a) : null;
    if (t === 'c') return VERBS[+a] ? qConj(+a, b, false) : null;
    if (t === 'l') { const d = LISTENING.find((x) => x.id === a); return d && qListening(d); }
    if (t === 't') { const r = READING.find((x) => x.id === a); return r && r.qs[+b] ? qText(r, +b) : null; }
    if (t === 'm') { const m = MANGA.find((x) => x.id === a); return m && m.qs[+b] ? qManga(m, +b) : null; }
  } catch (e) { /* clé obsolète */ }
  return null;
}
const MISTAKE_TYPES = { v: 'Vocabulaire', r: 'Lecture de mots', k: 'Kanji', kana: 'Kana', g: 'Grammaire', p: 'Particules', c: 'Conjugaison', l: 'Écoute', t: 'Lecture de textes', m: 'Manga', cl: 'Clips vidéo' };
function addMistake(key) {
  if (!key) return;
  const m = S.mistakes[key] || { n: 0 };
  m.n++; m.d = todayStr();
  S.mistakes[key] = m;
  save();
}
function resolveMistake(key) {
  if (key && S.mistakes[key]) { delete S.mistakes[key]; save(); }
}
const mistakeCount = () => Object.keys(S.mistakes).length;

/* =========================================================
   Routeur
   ========================================================= */
const view = $('#view');
let keyHandler = null;
let routeCleanup = null; // appelé quand on quitte une page (ex. : arrêter le feed de clips)
document.addEventListener('keydown', (e) => { if (keyHandler) keyHandler(e); });

const NAV_PARENT = {
  'kana-quiz': 'kana', flashcards: 'vocab', 'vocab-quiz': 'vocab', 'kanji-quiz': 'kanji', exam: 'jlpt',
  listening: 'practice', reading: 'practice', manga: 'practice', clips: 'practice', conj: 'practice', particles: 'practice', review: 'practice', numbers: 'practice',
};
const ROUTES = {
  '': renderHome, jlpt: renderJlpt, exam: renderExam, kana: renderKana, 'kana-quiz': renderKanaQuiz,
  vocab: renderVocab, flashcards: renderFlashcards, 'vocab-quiz': renderVocabQuiz,
  kanji: renderKanji, 'kanji-quiz': renderKanjiQuiz,
  grammar: renderGrammar, phrases: renderPhrases, numbers: renderNumbers, settings: renderSettings,
  practice: renderPractice, listening: renderListening, reading: renderReading, conj: renderConj,
  particles: renderParticles, review: renderReview, stats: renderStats, manga: renderManga,
  learn: renderLearn, clips: renderClips,
};
/* Onglet actif de la barre du bas (mobile) */
const TAB_OF = {
  jlpt: 'jlpt', exam: 'jlpt',
  learn: 'learn', kana: 'learn', 'kana-quiz': 'learn', vocab: 'learn', flashcards: 'learn', 'vocab-quiz': 'learn',
  kanji: 'learn', 'kanji-quiz': 'learn', grammar: 'learn', phrases: 'learn',
  practice: 'practice', listening: 'practice', reading: 'practice', conj: 'practice', particles: 'practice',
  review: 'practice', numbers: 'practice', manga: 'practice', clips: 'practice',
  stats: 'stats', settings: 'stats',
};

function router() {
  const hash = location.hash.replace(/^#\/?/, '');
  const [pathPart, query] = hash.split('?');
  const [route, arg] = pathPart.split('/');
  const params = new URLSearchParams(query || '');
  const fn = ROUTES[route] || renderHome;
  keyHandler = null;
  if (routeCleanup) { const fnc = routeCleanup; routeCleanup = null; fnc(); }
  stopSpeech();
  const active = NAV_PARENT[route] ?? (ROUTES[route] ? route : '');
  $$('.nav a').forEach((a) => a.classList.toggle('active', a.dataset.route === active));
  const tab = TAB_OF[route] || (route === '' || !ROUTES[route] ? 'home' : 'home');
  $$('.tabbar a').forEach((a) => a.classList.toggle('active', a.dataset.tab === tab));
  view.innerHTML = '';
  fn(arg, params);
  window.scrollTo(0, 0);
  updateSideStats();
}
window.addEventListener('hashchange', router);
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (a && a.getAttribute('href') === location.hash) { e.preventDefault(); router(); }
});

/* =========================================================
   Moteur de quiz générique
   question = {
     label?, prompt (html), say?, options? (html[]), answer? (index),
     check?(value) -> bool, placeholder?, inputMode?,
     reveal (html), sayAfter?, onResult?(ok), review (html)
   }
   ========================================================= */
function runQuiz(root, questions, opts) {
  let i = 0, score = 0;
  const wrong = [];
  const results = [];
  const total = questions.length;

  function show() {
    if (i >= total) return finish();
    const q = questions[i];
    let answered = false;
    root.innerHTML = `
      <div class="quiz">
        <div class="quiz-top">
          <a class="link" href="${opts.backHref}">✕ Quitter</a>
          <div class="progress"><div style="width:${(i / total) * 100}%"></div></div>
          <span class="muted tabnum">${i + 1}/${total}</span>
        </div>
        <div class="card quiz-card">
          ${q.label ? `<p class="eyebrow">${q.label}</p>` : ''}
          <div class="prompt">${q.prompt}</div>
          ${q.say ? `<div class="prompt-say">${sayBtn(q.say)}</div>` : ''}
          ${q.options
            ? `<div class="options">${q.options.map((o, k) => `<button class="option" data-k="${k}"><kbd>${k + 1}</kbd><span>${o}</span></button>`).join('')}</div>`
            : `<form class="type-form"><input class="type-input" ${q.inputMode ? `inputmode="${q.inputMode}"` : ''} autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${esc(q.placeholder || 'Ta réponse…')}" aria-label="Réponse"><button class="btn primary" type="submit">Valider</button></form>
               ${q.kanaPreview ? '<div class="kana-preview jp" aria-live="polite"></div>' : ''}`}
          <div class="feedback" aria-live="polite"></div>
        </div>
        <p class="hint muted">${q.options ? 'Raccourcis : touches 1 à 4' : 'Appuie sur Entrée pour valider'}</p>
      </div>`;
    if (q.say && opts.autoSay) speak(q.say);
    if (q.onShow) q.onShow(root);
    if (root === view) window.scrollTo(0, 0);
    else if (i > 0 && root.getBoundingClientRect().top < 0) root.scrollIntoView({ block: 'start' });

    const fb = $('.feedback', root);
    const input = $('.type-input', root);
    if (input) input.focus();
    if (input && q.kanaPreview) {
      input.addEventListener('input', () => { $('.kana-preview', root).textContent = input.value ? romajiToKana(input.value) : ''; });
    }

    function answer(ok, chosenEl) {
      if (answered) return;
      answered = true;
      if (q.onResult) q.onResult(ok);
      results.push({ section: q.section || 'know', ok });
      if (ok) { score++; addXP(opts.xpPer || 1); if (opts.review) resolveMistake(q.mk); }
      else { wrong.push(q.review || q.reveal); addMistake(q.mk); }
      if (q.options) {
        $$('.option', root).forEach((b, k) => {
          b.disabled = true;
          if (k === q.answer) b.classList.add('correct');
        });
        if (!ok && chosenEl) chosenEl.classList.add('wrong');
      }
      if (input) { input.disabled = true; input.classList.add(ok ? 'correct' : 'wrong'); $('.type-form button', root).disabled = true; }
      if (q.sayAfter) speak(q.sayAfter);
      fb.innerHTML = `<div class="fb ${ok ? 'ok' : 'ko'}"><b>${ok ? 'Correct !' : 'Pas tout à fait…'}</b> <span>${q.reveal}</span></div>
        <button class="btn ${ok ? '' : 'primary'} next-btn">Continuer <kbd>Entrée</kbd></button>`;
      $('.next-btn', root).addEventListener('click', next);
      if (navigator.vibrate) { try { navigator.vibrate(ok ? 12 : [30, 50, 30]); } catch (e) { /* ignoré */ } }
      if (ok && !opts.noAutoAdvance && q.section !== 'listen') answer.t = setTimeout(next, 900);
      else {
        $('.next-btn', root).focus({ preventScroll: true });
        const r = $('.next-btn', root).getBoundingClientRect();
        if (r.bottom > window.innerHeight - 80) $('.next-btn', root).scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
    }
    function next() { clearTimeout(answer.t); i++; show(); }

    if (q.options) {
      $$('.option', root).forEach((b) => b.addEventListener('click', () => answer(+b.dataset.k === q.answer, b)));
    } else {
      $('.type-form', root).addEventListener('submit', (e) => {
        e.preventDefault();
        const v = input.value.trim();
        if (!v || answered) return;
        answer(q.check(v));
      });
    }
    keyHandler = (e) => {
      if (answered && e.key === 'Enter') { e.preventDefault(); next(); return; }
      if (!answered && q.options && /^[1-9]$/.test(e.key)) {
        const b = $$('.option', root)[+e.key - 1];
        if (b) b.click();
      }
    };
  }

  function finish() {
    keyHandler = null;
    const p = pct(score, total);
    const msg = p === 100 ? 'Parfait ! 完璧！' : p >= 80 ? 'Très bien ! すごい！' : p >= 50 ? 'Pas mal, continue ! がんばって！' : 'On recommence ? 大丈夫！';
    root.innerHTML = `
      <div class="quiz">
        <div class="card result-card">
          <p class="eyebrow">Résultat</p>
          <div class="result-score"><b>${score}</b><span>/ ${total}</span></div>
          <p class="lead">${msg}</p>
          ${wrong.length ? `<div class="review"><h3>À revoir</h3><ul>${wrong.map((w) => `<li>${w}</li>`).join('')}</ul></div>` : ''}
          <div class="row center">
            <button class="btn primary" id="again">Recommencer</button>
            <a class="btn" href="${opts.backHref}">Retour</a>
          </div>
        </div>
      </div>`;
    $('#again', root).addEventListener('click', opts.restart);
    if (opts.onFinish) opts.onFinish(score, total, root, results);
  }

  show();
}

/* =========================================================
   Accueil
   ========================================================= */
function renderHome() {
  const hira = kanaMastery('hira'), kata = kanaMastery('kata');
  const vs = vocabStats();
  const goal = S.settings.goal, dxp = todayXP();
  const ratio = Math.min(1, dxp / goal);
  const C = 2 * Math.PI * 52;
  const next = nextStep();
  const tl = targetLevel(), reached = reachedLevel();
  const ts = tl ? levelStats(tl) : null;

  view.innerHTML = `
    <section class="hero card">
      <div class="hero-text">
        <p class="eyebrow">${dxp ? 'おかえり！ Content de te revoir' : 'ようこそ！ Bienvenue au dojo'}</p>
        <h1>Apprends le japonais,<br>un peu chaque jour.</h1>
        <a class="level-line" href="#/jlpt${tl ? `/${tl}` : ''}">
          <span>Niveau validé : <b>${reached || 'aucun'}</b></span>
          ${tl ? `<span>Objectif : <b>JLPT ${tl}</b> · préparé à <b>${Math.round(ts.prep * 100)} %</b></span>` : '<span><b>Tous les niveaux validés !</b></span>'}
        </a>
        <p class="lead">${esc(next.sub)}</p>
        <div class="row">
          <a class="btn primary big" href="${next.href}">${esc(next.label)} →</a>
        </div>
      </div>
      <div class="ring" title="Objectif du jour">
        <svg viewBox="0 0 120 120" width="148" height="148">
          <circle cx="60" cy="60" r="52" class="ring-bg"/>
          <circle cx="60" cy="60" r="52" class="ring-fg" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - ratio)}" transform="rotate(-90 60 60)"/>
        </svg>
        <div class="ring-label"><b>${dxp}</b><span>/ ${goal} XP</span><small>aujourd'hui</small></div>
      </div>
    </section>

    <section class="stats">
      <div class="stat card"><span class="stat-k">🔥</span><b>${currentStreak()}</b><span>jour${currentStreak() > 1 ? 's' : ''} d'affilée</span></div>
      <div class="stat card"><span class="stat-k">⭐</span><b>${S.xp}</b><span>XP au total</span></div>
      <div class="stat card"><span class="stat-k jp">復</span><b>${vs.due}</b><span>carte${vs.due > 1 ? 's' : ''} à réviser</span></div>
      <div class="stat card"><span class="stat-k jp">仮</span><b>${hira.m + kata.m}</b><span>kana maîtrisés</span></div>
    </section>

    <section>
      <div class="row space"><h2 class="section-title">Ton parcours JLPT</h2><a class="link small" href="#/jlpt">Comment ça marche ? →</a></div>
      ${ladderHTML()}
    </section>

    <section class="card tips">
      <h2 class="section-title">Comment ça marche ?</h2>
      <div class="tips-grid">
        <div><b>1. Un niveau à la fois</b><p class="muted">Tu commences au N5. Chaque niveau a son vocabulaire, ses kanji et sa grammaire.</p></div>
        <div><b>2. Valide avec l'examen blanc</b><p class="muted">${EXAM_PASS} % de bonnes réponses et le niveau est validé : le suivant devient ton objectif.</p></div>
        <div><b>3. Écoute et reviens chaque jour</b><p class="muted">Clique sur ${ICON_SOUND} pour entendre. Les mots reviennent au bon moment grâce à la répétition espacée.</p></div>
      </div>
    </section>`;
}

/* =========================================================
   Kana : tableau
   ========================================================= */
function renderKana(_, params) {
  const script = params.get('s') === 'kata' ? 'kata' : 'hira';
  const conv = (c) => (script === 'kata' ? toKata(c) : c);
  const m = kanaMastery(script);

  view.innerHTML = `
    <header class="page-head">
      <div>
        <p class="eyebrow">Les alphabets</p>
        <h1>${script === 'hira' ? 'Hiragana ひらがな' : 'Katakana カタカナ'}</h1>
        <p class="lead">${script === 'hira'
          ? 'Les hiragana servent à écrire les mots japonais et la grammaire. C\'est la base absolue.'
          : 'Les katakana servent surtout aux mots étrangers (コーヒー kōhī = café) et aux onomatopées.'}</p>
      </div>
      <div class="head-actions">
        <div class="seg">
          <a href="#/kana?s=hira" class="${script === 'hira' ? 'on' : ''}">ひらがな</a>
          <a href="#/kana?s=kata" class="${script === 'kata' ? 'on' : ''}">カタカナ</a>
        </div>
        <a class="btn primary" href="#/kana-quiz?s=${script}">S'entraîner →</a>
      </div>
    </header>

    <div class="legend muted small">
      <span><i class="dot l0"></i>Jamais vu</span><span><i class="dot l1"></i>En cours</span><span><i class="dot l2"></i>Maîtrisé</span>
      <span class="tabnum">· ${m.m}/${m.t} maîtrisés · Clique sur un caractère pour l'entendre</span>
    </div>

    ${KANA_SECTIONS.map((sec) => {
      const groups = KANA_GROUPS.filter((g) => g.section === sec.id);
      const cols = sec.id === 'yoon' ? 3 : 5;
      return `
        <section class="kana-section">
          <h2 class="section-title">${sec.title}</h2>
          <p class="muted small">${sec.desc}</p>
          <div class="kana-grid cols-${cols}">
            ${groups.map((g) => g.chars.map((c) => {
              if (!c) return '<span class="kana-cell empty"></span>';
              const ch = conv(c[0]);
              return `<button class="kana-cell lvl-${kanaLevel(ch)}" data-say="${esc(ch)}"><span class="k jp">${ch}</span><span class="kr">${c[1]}</span></button>`;
            }).join('')).join('')}
          </div>
        </section>`;
    }).join('')}

    <section class="card tips">
      <h2 class="section-title">Bon à savoir</h2>
      <ul class="clean">
        <li><b class="jp">${conv('っ')}</b> (petit tsu) double la consonne suivante : <span class="jp">${conv('きって')}</span> = kitte (timbre).</li>
        <li>${script === 'hira'
          ? 'Voyelle longue : on ajoute une voyelle. <span class="jp">おかあさん</span> = okāsan (maman).'
          : 'Voyelle longue : on utilise le trait <span class="jp">ー</span>. <span class="jp">ラーメン</span> = rāmen.'}</li>
        <li>Les particules <span class="jp">は</span>, <span class="jp">へ</span> et <span class="jp">を</span> se prononcent <b>wa</b>, <b>e</b> et <b>o</b>.</li>
      </ul>
    </section>`;
}

/* =========================================================
   Kana : quiz
   ========================================================= */
function renderKanaQuiz(_, params) {
  const cfg = S.settings.kanaQuiz;
  if (params.get('s') === 'kata' || params.get('s') === 'hira') {
    if (cfg.script !== params.get('s')) { cfg.script = params.get('s'); save(); }
  }

  function setup() {
    keyHandler = null;
    const conv = (c) => (cfg.script === 'kata' ? toKata(c) : c);
    const firstChar = (g) => conv(g.chars.find(Boolean)[0]);
    view.innerHTML = `
      <header class="page-head">
        <div>
          <p class="eyebrow">Entraînement</p>
          <h1>Quiz de kana</h1>
          <p class="lead">Choisis ce que tu veux travailler. Les caractères que tu rates reviennent plus souvent.</p>
        </div>
      </header>
      <div class="card setup">
        <div class="field">
          <label>Alphabet</label>
          <div class="seg" id="scriptSeg">
            ${[['hira', 'ひらがな'], ['kata', 'カタカナ'], ['both', 'Les deux']].map(([v, l]) => `<button data-v="${v}" class="${cfg.script === v ? 'on' : ''}">${l}</button>`).join('')}
          </div>
        </div>
        <div class="field">
          <label>Mode</label>
          <div class="seg" id="modeSeg">
            ${[['type', 'Taper le romaji'], ['mcq-r', 'QCM kana → romaji'], ['mcq-k', 'QCM romaji → kana']].map(([v, l]) => `<button data-v="${v}" class="${cfg.mode === v ? 'on' : ''}">${l}</button>`).join('')}
          </div>
        </div>
        <div class="field">
          <label>Lignes</label>
          <div class="row wrap small-gap">
            <button class="chip-btn" data-preset="start">Débutant (あ→な)</button>
            <button class="chip-btn" data-preset="base">Base</button>
            <button class="chip-btn" data-preset="dakuten">+ Dakuten</button>
            <button class="chip-btn" data-preset="all">Tout</button>
            <button class="chip-btn" data-preset="none">Aucun</button>
          </div>
          ${KANA_SECTIONS.map((sec) => `
            <div class="group-row">
              <span class="muted small">${sec.title}</span>
              <div class="chips">
                ${KANA_GROUPS.filter((g) => g.section === sec.id).map((g) => `
                  <label class="chip"><input type="checkbox" value="${g.id}" ${cfg.groups.includes(g.id) ? 'checked' : ''}><span class="jp">${firstChar(g)}</span></label>`).join('')}
              </div>
            </div>`).join('')}
        </div>
        <div class="field">
          <label>Nombre de questions</label>
          <div class="seg" id="countSeg">
            ${[10, 20, 40].map((n) => `<button data-v="${n}" class="${cfg.count === n ? 'on' : ''}">${n}</button>`).join('')}
          </div>
        </div>
        <div class="row">
          <button class="btn primary big" id="start">Commencer</button>
          <span class="muted small" id="poolInfo"></span>
        </div>
      </div>`;

    const refreshInfo = () => {
      const n = kanaPool().length;
      $('#poolInfo').textContent = n ? `${n} caractères sélectionnés` : 'Sélectionne au moins une ligne';
      $('#start').disabled = n === 0;
    };
    const segBind = (id, key, cast = (x) => x, rerender) => $$(`#${id} button`).forEach((b) => b.addEventListener('click', () => {
      cfg[key] = cast(b.dataset.v); save();
      if (rerender) setup(); else { $$(`#${id} button`).forEach((x) => x.classList.toggle('on', x === b)); refreshInfo(); }
    }));
    segBind('scriptSeg', 'script', String, true);
    segBind('modeSeg', 'mode');
    segBind('countSeg', 'count', Number);
    $$('.chip input').forEach((cb) => cb.addEventListener('change', () => {
      cfg.groups = $$('.chip input').filter((x) => x.checked).map((x) => x.value); save(); refreshInfo();
    }));
    const PRESETS = {
      start: ['a', 'k', 's', 't', 'n'],
      base: KANA_GROUPS.filter((g) => g.section === 'base').map((g) => g.id),
      dakuten: KANA_GROUPS.filter((g) => g.section !== 'yoon').map((g) => g.id),
      all: KANA_GROUPS.map((g) => g.id),
      none: [],
    };
    $$('[data-preset]').forEach((b) => b.addEventListener('click', () => { cfg.groups = [...PRESETS[b.dataset.preset]]; save(); setup(); }));
    $('#start').addEventListener('click', start);
    refreshInfo();
  }

  function kanaPool() {
    return KANA.filter((k) => (cfg.script === 'both' || k.script === cfg.script) && cfg.groups.includes(k.g));
  }

  function start() {
    const pool = kanaPool();
    if (!pool.length) return;
    const picks = weightedPick(pool, cfg.count, (k) => S.kana[k.ch]);
    const questions = picks.map((k) => {
      const sameScript = KANA.filter((x) => x.script === k.script);
      const src = new Set(pool.map((x) => x.r)).size >= 4 ? pool : sameScript;
      const base = {
        mk: `kana:${k.ch}`,
        onResult: (ok) => recordStat(S.kana, k.ch, ok),
        reveal: `<span class="jp">${k.ch}</span> se lit <b>${k.r}</b>`,
        review: `<span class="jp">${k.ch}</span> = ${k.r}`,
        sayAfter: k.ch,
      };
      if (cfg.mode === 'type') {
        return { ...base, label: 'Comment se lit ce caractère ?', prompt: `<span class="jp giant">${k.ch}</span>`,
          placeholder: 'ex : ka, shi, tsu…', check: (v) => acceptedRomaji(k.r).includes(v.toLowerCase().replace(/\s+/g, '')) };
      }
      if (cfg.mode === 'mcq-r') {
        const { options, answer } = makeOptions(k.r, src.map((x) => x.r));
        return { ...base, label: 'Comment se lit ce caractère ?', prompt: `<span class="jp giant">${k.ch}</span>`, options, answer };
      }
      const distract = src.filter((x) => x.r !== k.r && x.script === k.script).map((x) => x.ch);
      const { options, answer } = makeOptions(k.ch, [k.ch, ...distract]);
      return { ...base, label: `Quel ${k.script === 'hira' ? 'hiragana' : 'katakana'} se lit…`, prompt: `<span class="giant latin">${k.r}</span>`,
        options: options.map((o) => `<span class="jp opt-kana">${o}</span>`), answer };
    });
    runQuiz(view, questions, { backHref: '#/kana-quiz', restart: start, xpPer: 1 });
  }

  setup();
}

/* =========================================================
   Vocabulaire : liste
   ========================================================= */
function renderVocab(_, params) {
  const catParam = VOCAB_CATEGORIES.find((x) => x.id === params.get('cat'));
  const lvl = catParam && !params.get('lvl') ? catParam.level : pickLevel(params);
  const cats = VOCAB_CATEGORIES.filter((x) => x.level === lvl);
  const c = (catParam && catParam.level === lvl) ? catParam : cats[0];
  const vs = vocabStats();
  const ls = levelStats(lvl).parts.find((p) => p.key === 'vocab');
  const lvlDue = VOCAB.filter((v) => v.level === lvl && S.vocab[v.id] && S.vocab[v.id].due <= todayStr()).length;
  const words = VOCAB.filter((v) => v.cat === c.id);
  const boxLabel = (v) => {
    const r = S.vocab[v.id];
    if (!r) return '<span class="tag">nouveau</span>';
    if (r.box >= 4) return '<span class="tag ok">acquis</span>';
    if (r.box >= 2) return '<span class="tag mid">appris</span>';
    return '<span class="tag warn">en cours</span>';
  };

  view.innerHTML = `
    <header class="page-head">
      <div>
        <p class="eyebrow">Vocabulaire · JLPT ${lvl}</p>
        <h1>Les mots du ${lvl}</h1>
        <p class="lead">${ls.m} mots appris sur ${ls.t} pour ce niveau · ${vs.due} à réviser aujourd'hui (tous niveaux).</p>
      </div>
      <div class="head-actions">
        <a class="btn primary" href="#/flashcards?lvl=${lvl}">Cartes du ${lvl}${lvlDue ? ` (${lvlDue} à revoir)` : ''} →</a>
      </div>
    </header>

    ${levelSeg('#/vocab?', lvl)}

    <nav class="cat-tabs">
      ${cats.map((x) => `<a href="#/vocab?cat=${x.id}" class="${x.id === c.id ? 'on' : ''}"><span class="jp">${x.icon}</span>${x.title}</a>`).join('')}
    </nav>

    <div class="card">
      <div class="row space">
        <h2 class="section-title flush">${c.title}</h2>
        <div class="row small-gap">
          <a class="btn" href="#/flashcards?cat=${c.id}">Cartes</a>
          <a class="btn" href="#/vocab-quiz?cat=${c.id}">Quiz</a>
        </div>
      </div>
      <ul class="word-list">
        ${words.map((v) => `
          <li>
            ${sayBtn(v.kana)}
            <span class="w-jp">${wordHTML(v)}</span>
            <span class="w-meta"><span class="romaji">${esc(v.romaji)}</span><span class="w-fr">${esc(v.fr)}</span></span>
            ${boxLabel(v)}
          </li>`).join('')}
      </ul>
    </div>`;
}

/* =========================================================
   Vocabulaire : cartes (répétition espacée, système de Leitner)
   ========================================================= */
const INTERVALS = [0, 1, 3, 7, 14, 30, 60];

function renderFlashcards(_, params) {
  const cat = params.get('cat');
  const lvl = LEVEL_IDS.includes(params.get('lvl')) ? params.get('lvl') : null;
  const type = params.get('type') === 'kanji' ? 'kanji' : (params.get('type') === 'vocab' ? 'vocab' : 'mixed');
  const scopeQS = [cat ? `cat=${cat}` : '', lvl ? `lvl=${lvl}` : '', type !== 'mixed' ? `type=${type}` : ''].filter(Boolean).join('&');
  const backHref = type === 'kanji' ? `#/kanji${lvl ? `?lvl=${lvl}` : ''}` : `#/vocab${cat ? `?cat=${cat}` : lvl ? `?lvl=${lvl}` : ''}`;
  const t = todayStr();
  /* Chaque carte : {id, level, say, front(dirJp), back, mk} */
  const vocabItems = VOCAB.filter((v) => (!cat || v.cat === cat) && (!lvl || v.level === lvl)).map((v) => ({
    id: v.id, level: v.level, say: v.kana, mk: `v:${v.id}`,
    front: (jp) => (jp ? `<div>${wordHTML(v, true)}</div>` : `<div class="fc-fr">${esc(v.fr)}</div>`),
    back: `<div>${wordHTML(v, true)}</div><div class="romaji fc-romaji">${esc(v.romaji)}</div><div class="fc-fr">${esc(v.fr)}</div>`,
  }));
  const kanjiItems = KANJI.filter((k) => !lvl || k.level === lvl).map((k) => ({
    id: `k:${k.k}`, level: k.level, say: k.ex[0][1], mk: `k:${k.k}`,
    front: (jp) => (jp ? `<span class="jp kanji-card">${k.k}</span>` : `<div class="fc-fr">${esc(k.fr)}</div>`),
    back: `<span class="jp kanji-card small-card">${k.k}</span><div class="fc-fr">${esc(k.fr)}</div>
      <div class="muted small"><span class="jp">${k.on}</span> · <span class="jp">${k.kun}</span></div>
      <div class="small">ex : <ruby class="jp">${k.ex[0][0]}<rt>${k.ex[0][1]}</rt></ruby> ${esc(k.ex[0][2])}</div>`,
  }));
  const scope = type === 'kanji' ? kanjiItems : type === 'vocab' || cat ? vocabItems : [...vocabItems, ...kanjiItems];
  const newSource = type === 'kanji' ? kanjiItems : vocabItems;
  const due = shuffle(scope.filter((v) => S.vocab[v.id] && S.vocab[v.id].due <= t));
  const unseen = newSource.filter((v) => !S.vocab[v.id]);
  const tl = targetLevel();
  const preferred = !cat && !lvl && tl ? unseen.filter((v) => v.level === tl) : [];
  const fresh = (preferred.length ? preferred : unseen).slice(0, S.settings.newPerSession);
  let queue = [...due, ...shuffle(fresh)];
  if (params.get('all')) queue = sample(newSource.filter((v) => S.vocab[v.id]).length >= 5 ? newSource.filter((v) => S.vocab[v.id]) : newSource, 15);
  const catTitle = cat ? (VOCAB_CATEGORIES.find((x) => x.id === cat) || {}).title
    : `${type === 'kanji' ? 'Kanji' : type === 'vocab' ? 'Mots' : 'Mots & kanji'}${lvl ? ` · JLPT ${lvl}` : ''}`;

  if (!queue.length) {
    view.innerHTML = `
      <div class="card empty-state">
        <p class="jp giant">🎉</p>
        <h1>Rien à réviser pour l'instant</h1>
        <p class="lead">Toutes tes cartes « ${esc(catTitle)} » sont à jour. Reviens demain, ou entraîne-toi quand même.</p>
        <div class="row center">
          <a class="btn primary" href="#/flashcards?all=1${scopeQS ? `&${scopeQS}` : ''}">Réviser quand même</a>
          <a class="btn" href="${backHref}">Retour</a>
        </div>
      </div>`;
    return;
  }

  let done = 0, known = 0;
  const startLen = queue.length;
  const failedOnce = new Set();

  function show() {
    if (!queue.length) return finish();
    const v = queue[0];
    const dirJp = S.settings.cardDir === 'jp';
    const isNew = !S.vocab[v.id];
    let flipped = false;

    view.innerHTML = `
      <div class="quiz">
        <div class="quiz-top">
          <a class="link" href="${backHref}">✕ Quitter</a>
          <div class="progress"><div style="width:${(done / (done + queue.length)) * 100}%"></div></div>
          <span class="muted tabnum">${queue.length} restante${queue.length > 1 ? 's' : ''}</span>
        </div>
        <div class="row space small">
          <span class="muted">${esc(catTitle)} ${isNew ? '· <span class="tag">nouvelle carte</span>' : ''}</span>
          <button class="link" id="dirBtn">Sens : ${dirJp ? 'japonais → français' : 'français → japonais'} ⇄</button>
        </div>
        <button class="flashcard" id="card" aria-label="Retourner la carte">
          <div class="fc-inner">
            <div class="fc-face fc-front">
              ${v.front(dirJp)}
              <span class="muted small">${matchMedia('(hover: none)').matches ? 'Touche la carte pour la retourner' : 'Clique ou appuie sur Espace pour retourner'}</span>
            </div>
            <div class="fc-face fc-back">${v.back}</div>
          </div>
        </button>
        <div class="grade" id="grade" hidden>
          <button class="btn bad" id="bad"><kbd>1</kbd> À revoir</button>
          ${sayBtn(v.say)}
          <button class="btn good" id="good"><kbd>2</kbd> Je savais</button>
        </div>
        <p class="swipe-hint muted small" id="swipeHint" hidden>Astuce : glisse la carte → « Je savais », ← « À revoir »</p>
      </div>`;

    if (dirJp && !v.id.startsWith('k:')) speak(v.say);
    const flip = () => {
      if (flipped) return;
      flipped = true;
      $('#card').classList.add('flipped');
      $('#grade').hidden = false;
      $('#swipeHint').hidden = false;
      if (!dirJp || v.id.startsWith('k:')) speak(v.say);
    };
    /* Balayage : → je savais, ← à revoir (une fois la carte retournée) */
    const card = $('#card');
    let sx = null, dx = 0, moved = false;
    card.addEventListener('pointerdown', (e) => { sx = e.clientX; dx = 0; moved = false; });
    card.addEventListener('pointermove', (e) => {
      if (sx === null || !flipped) return;
      dx = e.clientX - sx;
      if (Math.abs(dx) > 8) {
        moved = true;
        card.style.transform = `translateX(${dx}px) rotate(${dx / 28}deg)`;
        card.classList.toggle('swipe-ok', dx > 70);
        card.classList.toggle('swipe-ko', dx < -70);
      }
    });
    const endSwipe = () => {
      if (sx === null) return;
      sx = null;
      if (moved && Math.abs(dx) > 90) { grade(dx > 0); return; }
      card.style.transform = '';
      card.classList.remove('swipe-ok', 'swipe-ko');
    };
    card.addEventListener('pointerup', endSwipe);
    card.addEventListener('pointercancel', endSwipe);
    card.addEventListener('pointerleave', endSwipe);
    card.addEventListener('click', () => { if (!moved) flip(); moved = false; });
    $('#dirBtn').addEventListener('click', () => { S.settings.cardDir = dirJp ? 'fr' : 'jp'; save(); show(); });
    $('#good').addEventListener('click', () => grade(true));
    $('#bad').addEventListener('click', () => grade(false));

    function grade(ok) {
      const rec = S.vocab[v.id] || { box: 0, due: t };
      queue.shift();
      if (ok) {
        if (!failedOnce.has(v.id)) rec.box = Math.min(rec.box + 1, INTERVALS.length - 1);
        else rec.box = Math.max(rec.box, 1);
        rec.due = addDays(INTERVALS[rec.box]);
        done++; known++;
        addXP(isNew ? 2 : 1);
      } else {
        rec.box = 0; rec.due = t;
        if (!failedOnce.has(v.id)) addMistake(v.mk);
        failedOnce.add(v.id);
        queue.splice(Math.min(3, queue.length), 0, v);
      }
      S.vocab[v.id] = rec;
      save();
      show();
    }
    keyHandler = (e) => {
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!flipped) flip(); }
      else if (flipped && e.key === '1') grade(false);
      else if (flipped && e.key === '2') grade(true);
    };
  }

  function finish() {
    keyHandler = null;
    const vs = vocabStats();
    view.innerHTML = `
      <div class="quiz">
        <div class="card result-card">
          <p class="eyebrow">Session terminée</p>
          <div class="result-score"><b>${startLen}</b><span>carte${startLen > 1 ? 's' : ''}</span></div>
          <p class="lead">Bravo ! Tu as maintenant <b>${vs.learned}</b> mots et <b>${kanjiKnown()}</b> kanji appris. Les cartes reviendront au bon moment.</p>
          <div class="row center">
            <a class="btn primary" href="${type === 'kanji' ? `#/kanji-quiz${lvl ? `?lvl=${lvl}` : ''}` : `#/vocab-quiz${cat ? `?cat=${cat}` : lvl ? `?lvl=${lvl}` : ''}`}">Faire un quiz</a>
            <a class="btn" href="${backHref}">Retour</a>
          </div>
        </div>
      </div>`;
  }

  show();
}

/* =========================================================
   Vocabulaire : quiz
   ========================================================= */
function renderVocabQuiz(_, params) {
  const cat = params.get('cat');
  const lvl = LEVEL_IDS.includes(params.get('lvl')) ? params.get('lvl') : null;
  function start() {
    const scope = cat ? VOCAB.filter((v) => v.cat === cat)
      : lvl ? VOCAB.filter((v) => v.level === lvl)
      : VOCAB.filter((v) => S.vocab[v.id]);
    const pool = scope.length >= 4 ? scope : VOCAB;
    const picks = sample(pool, Math.min(10, pool.length));
    const questions = picks.map((v) => qVocab(v));
    runQuiz(view, questions, { backHref: `#/vocab${cat ? `?cat=${cat}` : lvl ? `?lvl=${lvl}` : ''}`, restart: start, xpPer: 2 });
  }
  start();
}

/* =========================================================
   Kanji
   ========================================================= */
function renderKanji(_, params) {
  const lvl = pickLevel(params);
  const list = KANJI.map((k, i) => ({ k, i })).filter((x) => x.k.level === lvl);
  const known = list.filter((x) => kanjiIsKnown(x.k)).length;
  view.innerHTML = `
    <header class="page-head">
      <div>
        <p class="eyebrow">Kanji 漢字 · JLPT ${lvl}</p>
        <h1>Les kanji du ${lvl}</h1>
        <p class="lead">Les kanji portent le sens. Chacun a une lecture <b>on</b> (d'origine chinoise, en katakana) et une lecture <b>kun</b> (japonaise, en hiragana).</p>
      </div>
      <div class="head-actions">
        <span class="muted tabnum">${known} / ${list.length} reconnus</span>
        <a class="btn" href="#/kanji-quiz?lvl=${lvl}">Quiz</a>
        <a class="btn primary" href="#/flashcards?type=kanji&lvl=${lvl}">Cartes ${lvl} →</a>
      </div>
    </header>
    ${levelSeg('#/kanji?', lvl)}
    <p class="muted small">Touche un kanji pour voir l'ordre des traits et t'entraîner à l'écrire. Un kanji est « reconnu » après 2 révisions réussies en cartes, ou 2 réussites au quiz avec 80 % de bonnes réponses. Le classement par niveau est indicatif.</p>
    <div class="kanji-grid">
      ${list.map(({ k, i }) => `
        <button class="kanji-tile card ${kanjiIsKnown(k) ? 'known' : ''}" data-i="${i}">
          <span class="jp kanji-char">${k.k}</span>
          <span class="small">${esc(k.fr)}</span>
        </button>`).join('')}
    </div>
    <dialog id="kanjiDlg" class="dlg"></dialog>`;

  const dlg = $('#kanjiDlg');
  $$('.kanji-tile').forEach((b) => b.addEventListener('click', () => {
    const k = KANJI[+b.dataset.i];
    const strokes = typeof STROKES !== 'undefined' ? STROKES[k.k] : null;
    const guideSVG = '<svg viewBox="0 0 109 109" class="guide"><path d="M54.5 0V109M0 54.5H109"/></svg>';
    dlg.innerHTML = `
      <div class="dlg-body">
        <button class="dlg-close" aria-label="Fermer">✕</button>
        <div class="kanji-detail">
          <span class="jp kanji-huge">${k.k}</span>
          <div>
            <h2>${esc(k.fr)}</h2>
            <p><span class="tag">on</span> <span class="jp">${k.on}</span></p>
            <p><span class="tag">kun</span> <span class="jp">${k.kun}</span></p>
          </div>
        </div>
        ${strokes ? `
        <div class="stroke-area">
          <div class="stroke-col">
            <span class="muted small">Ordre des traits · ${strokes.length} trait${strokes.length > 1 ? 's' : ''}</span>
            <div class="stroke-box">${guideSVG}<svg viewBox="0 0 109 109" class="strokes anim">${strokes.map((d) => `<path d="${d}"/>`).join('')}</svg></div>
            <button class="btn" id="replay">↻ Rejouer</button>
          </div>
          <div class="stroke-col">
            <span class="muted small">À toi : trace-le avec le doigt ou la souris</span>
            <div class="stroke-box draw-box">${guideSVG}<svg viewBox="0 0 109 109" class="strokes ghost" id="ghost">${strokes.map((d) => `<path d="${d}"/>`).join('')}</svg><canvas id="pad"></canvas></div>
            <div class="row small-gap"><button class="btn" id="clearPad">Effacer</button><button class="btn" id="ghostBtn">Masquer le modèle</button></div>
          </div>
        </div>` : ''}
        <h3>Exemples</h3>
        <ul class="word-list">
          ${k.ex.map(([w, r, fr]) => `<li>${sayBtn(r)}<span class="w-jp"><ruby class="jp">${w}<rt>${r}</rt></ruby></span><span class="w-meta"><span class="w-fr">${esc(fr)}</span></span></li>`).join('')}
        </ul>
        ${strokes ? '<p class="muted small credit">Tracés : KanjiVG (Ulrich Apel), licence CC BY-SA 3.0.</p>' : ''}
      </div>`;
    $('.dlg-close', dlg).addEventListener('click', () => dlg.close());
    dlg.showModal();
    speak(k.ex[0][1]);
    if (strokes) {
      animateStrokes($('.strokes.anim', dlg));
      $('#replay', dlg).addEventListener('click', () => animateStrokes($('.strokes.anim', dlg)));
      setupPad($('#pad', dlg));
      $('#ghostBtn', dlg).addEventListener('click', (e) => {
        const g = $('#ghost', dlg); g.classList.toggle('hidden');
        e.target.textContent = g.classList.contains('hidden') ? 'Afficher le modèle' : 'Masquer le modèle';
      });
    }
  }));
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
}

/* Anime les traits un par un dans l'ordre d'écriture */
function animateStrokes(svg) {
  const token = (animateStrokes.token = (animateStrokes.token || 0) + 1);
  const paths = $$('path', svg).map((p) => {
    const len = p.getTotalLength() + 1;
    p.style.strokeDasharray = len;
    p.style.strokeDashoffset = len;
    return { p, len };
  });
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    paths.forEach(({ p }) => { p.style.strokeDashoffset = 0; });
    return;
  }
  let i = 0, t0 = null;
  const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
  const tick = () => {
    if (token !== animateStrokes.token || i >= paths.length) return;
    const now = performance.now();
    const { p, len } = paths[i];
    const dur = Math.max(280, len * 9);
    if (t0 === null) t0 = now;
    const x = Math.max(0, Math.min(1, (now - t0) / dur));
    p.style.strokeDashoffset = len * (1 - ease(x));
    if (x >= 1) { i++; t0 = null; setTimeout(tick, 120); } else setTimeout(tick, 16);
  };
  setTimeout(tick, 250);
}

/* Zone de tracé libre (doigt / souris / stylet) */
function setupPad(canvas) {
  const ctx = canvas.getContext('2d');
  const fit = () => {
    const r = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = r.width * dpr; canvas.height = r.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(4, r.width / 28);
    ctx.strokeStyle = getComputedStyle(document.body).color;
  };
  fit();
  let drawing = false, last = null;
  const pos = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  canvas.addEventListener('pointerdown', (e) => { drawing = true; last = pos(e); canvas.setPointerCapture(e.pointerId); e.preventDefault(); });
  canvas.addEventListener('pointermove', (e) => {
    if (!drawing) return;
    const p = pos(e);
    ctx.beginPath(); ctx.moveTo(...last); ctx.lineTo(...p); ctx.stroke();
    last = p;
  });
  const end = () => { drawing = false; };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  $('#clearPad').addEventListener('click', () => ctx.clearRect(0, 0, canvas.width, canvas.height));
}

function renderKanjiQuiz(_, params) {
  const lvl = pickLevel(params);
  const pool = KANJI.filter((k) => k.level === lvl);
  function start() {
    const picks = weightedPick(pool, 10, (k) => S.kanji[k.k]);
    const questions = picks.map((k) => qKanji(k));
    runQuiz(view, questions, { backHref: `#/kanji?lvl=${lvl}`, restart: start, xpPer: 2 });
  }
  start();
}

/* =========================================================
   Grammaire
   ========================================================= */
function renderGrammar(arg, params) {
  if (arg !== undefined && arg !== '' && LESSONS[+arg]) return renderLesson(+arg);
  const lvl = pickLevel(params);
  const list = LESSONS.map((l, i) => ({ l, i })).filter((x) => x.l.level === lvl);
  const done = list.filter((x) => S.lessons[x.i]).length;
  view.innerHTML = `
    <header class="page-head">
      <div>
        <p class="eyebrow">Grammaire 文法 · JLPT ${lvl}</p>
        <h1>La grammaire du ${lvl}</h1>
        <p class="lead">${done} / ${list.length} leçons validées pour ce niveau. Chaque leçon se termine par un petit test : il faut environ 2 bonnes réponses sur 3 pour la valider.</p>
      </div>
    </header>
    ${levelSeg('#/grammar?', lvl)}
    <ol class="lesson-list">
      ${list.map(({ l, i }, k) => `
        <li><a class="card lesson-item ${S.lessons[i] ? 'done' : ''}" href="#/grammar/${i}">
          <span class="lesson-n tabnum">${S.lessons[i] ? '✓' : k + 1}</span>
          <span><b class="jp-mixed">${esc(l.title)}</b><span class="muted small block">${esc(l.summary)}</span></span>
        </a></li>`).join('')}
    </ol>
    ${done === list.length ? `<div class="card lesson-quiz-cta"><div><b>Toute la grammaire du ${lvl} est validée !</b><p class="muted small">Vérifie ton niveau avec l'examen blanc.</p></div><a class="btn primary" href="#/exam/${lvl}">Examen blanc ${lvl}</a></div>` : ''}`;
}

function renderLesson(i) {
  const l = LESSONS[i];
  const sameLevel = LESSONS.map((x, j) => ({ x, j })).filter((o) => o.x.level === l.level);
  const pos = sameLevel.findIndex((o) => o.j === i);
  view.innerHTML = `
    <div class="lesson">
      <a class="link" href="#/grammar?lvl=${l.level}">← Leçons du ${l.level}</a>
      <header class="page-head">
        <div>
          <p class="eyebrow">JLPT ${l.level} · Leçon ${pos + 1} / ${sameLevel.length} ${S.lessons[i] ? '· <span class="tag ok">validée</span>' : ''}</p>
          <h1>${esc(l.title)}</h1>
        </div>
      </header>
      <article class="card prose">${l.body}</article>
      <h2 class="section-title">Exemples</h2>
      <ul class="examples">
        ${l.ex.map(([jp, ro, fr]) => `
          <li class="card example">
            ${sayBtn(jp)}
            <div><div class="jp ex-jp">${esc(jp)}</div><div class="romaji muted">${esc(ro)}</div><div class="ex-fr">${esc(fr)}</div></div>
          </li>`).join('')}
      </ul>
      <div id="lessonQuiz" class="card lesson-quiz-cta">
        <div><b>Teste-toi</b><p class="muted small">${l.quiz.length} questions pour valider la leçon (+10 XP).</p></div>
        <button class="btn primary" id="startQuiz">Commencer le test</button>
      </div>
      <nav class="row space lesson-nav">
        ${pos > 0 ? `<a class="btn" href="#/grammar/${sameLevel[pos - 1].j}">← Leçon précédente</a>` : '<span></span>'}
        ${pos < sameLevel.length - 1 ? `<a class="btn" href="#/grammar/${sameLevel[pos + 1].j}">Leçon suivante →</a>` : `<a class="btn" href="#/jlpt/${l.level}">Retour au niveau ${l.level} →</a>`}
      </nav>
    </div>`;

  function start() {
    const box = $('#lessonQuiz');
    box.classList.remove('lesson-quiz-cta');
    const questions = l.quiz.map((_, qi) => ({ ...qGrammar(i, qi), label: '' }));
    runQuiz(box, questions, {
      backHref: `#/grammar/${i}`, restart: start, xpPer: 1, noAutoAdvance: false,
      onFinish: (score, total, root) => {
        const passed = score >= Math.ceil(total * 2 / 3);
        if (passed && !S.lessons[i]) { S.lessons[i] = true; save(); addXP(10); toast(`Leçon validée ! +10 XP`); }
        const note = document.createElement('p');
        note.className = 'center-text';
        const nextOpen = sameLevel.find((o) => !S.lessons[o.j]);
        note.innerHTML = passed
          ? (nextOpen ? `<a class="btn primary" href="#/grammar/${nextOpen.j}">Leçon suivante →</a>`
            : `<b>Toute la grammaire du ${l.level} est validée ! 🎉</b><br><a class="btn primary" href="#/exam/${l.level}">Passer l'examen blanc ${l.level}</a>`)
          : '<span class="muted">Relis les exemples et réessaie : il faut environ 2 bonnes réponses sur 3.</span>';
        $('.result-card', root).appendChild(note);
      },
    });
    box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  $('#startQuiz').addEventListener('click', start);
}

/* =========================================================
   Parcours JLPT
   ========================================================= */
function renderJlpt(arg) {
  if (LEVEL_IDS.includes(arg)) return renderLevel(arg);
  const tl = targetLevel(), reached = reachedLevel();
  const ts = tl ? levelStats(tl) : null;
  view.innerHTML = `
    <header class="page-head">
      <div>
        <p class="eyebrow">JLPT 日本語能力試験</p>
        <h1>Ton parcours JLPT</h1>
        <p class="lead">Le JLPT est l'examen officiel de japonais, reconnu dans le monde entier. Il a 5 niveaux : du <b>N5</b> (débutant) au <b>N1</b> (expert).</p>
      </div>
    </header>

    <div class="card where">
      <div class="where-col">
        <span class="muted small">Niveau validé</span>
        <span class="where-big">${reached || '—'}</span>
        <span class="muted small">${reached ? levelInfo(reached).name : 'Pas encore de niveau validé'}</span>
      </div>
      <div class="where-arrow" aria-hidden="true">→</div>
      <div class="where-col">
        <span class="muted small">Objectif actuel</span>
        <span class="where-big accent">${tl || '🎉'}</span>
        <span class="muted small">${tl ? `${levelInfo(tl).name} · préparé à ${Math.round(ts.prep * 100)} %` : 'Tous les niveaux sont validés'}</span>
      </div>
      ${tl ? `<a class="btn primary" href="#/jlpt/${tl}">Continuer le ${tl} →</a>` : ''}
    </div>

    ${ladderHTML()}

    <section class="card tips">
      <h2 class="section-title">Comment valider un niveau ?</h2>
      <div class="tips-grid">
        <div><b>1. Prépare-toi</b><p class="muted">Chaque niveau a son vocabulaire, ses kanji, sa grammaire, ses dialogues et ses textes. Ta « préparation » est la moyenne de ces parties.</p></div>
        <div><b>2. Passe l'examen blanc</b><p class="muted">3 sections comme au vrai JLPT : connaissances (vocabulaire, kanji, grammaire), lecture et écoute.</p></div>
        <div><b>3. ${EXAM_PASS} % pour valider</b><p class="muted">Avec au moins un tiers des points dans chaque section, comme au vrai examen. Le niveau suivant devient alors ton objectif.</p></div>
      </div>
      <p class="muted small">Le vrai JLPT a lieu une ou deux fois par an (juillet et/ou décembre selon les pays). Cette appli te donne une base solide, mais pas l'intégralité des listes : complète avec de la lecture et de l'écoute.</p>
    </section>`;
}

function renderLevel(lv) {
  const L = levelInfo(lv);
  const st = levelStats(lv);
  const tl = targetLevel();
  const idx = LEVEL_IDS.indexOf(lv);
  const p = Math.round(st.prep * 100);
  const status = st.passed ? '<span class="tag ok">✓ Validé</span>' : lv === tl ? '<span class="tag warn">Objectif actuel</span>' : '<span class="tag">À venir</span>';
  const openLesson = st.lessons.find((x) => !S.lessons[x.i]);
  const actions = {
    kana: `<a class="btn" href="#/kana">Tableau</a><a class="btn" href="#/kana-quiz">Quiz</a>`,
    vocab: `<a class="btn" href="#/flashcards?type=vocab&lvl=${lv}">Cartes</a><a class="btn" href="#/vocab?lvl=${lv}">Liste</a>`,
    kanji: `<a class="btn" href="#/flashcards?type=kanji&lvl=${lv}">Cartes</a><a class="btn" href="#/kanji?lvl=${lv}">Voir</a><a class="btn" href="#/kanji-quiz?lvl=${lv}">Quiz</a>`,
    grammar: `${openLesson ? `<a class="btn" href="#/grammar/${openLesson.i}">Leçon suivante</a>` : ''}<a class="btn" href="#/grammar?lvl=${lv}">Toutes</a>`,
    listening: `<a class="btn" href="#/listening?lvl=${lv}">Écouter</a>`,
    reading: `<a class="btn" href="#/reading?lvl=${lv}">Textes</a>${st.mangas.length ? `<a class="btn" href="#/manga?lvl=${lv}">Mangas</a>` : ''}`,
  };
  const hints = {
    kana: 'Kana de base reconnus au moins 3 fois',
    vocab: 'Mots révisés avec succès au moins 2 fois',
    kanji: 'Kanji révisés 2 fois en cartes ou réussis au quiz',
    grammar: 'Leçons validées par leur test',
    listening: 'Dialogues compris (bonne réponse)',
    reading: 'Textes et mangas compris (toutes les questions justes)',
  };

  view.innerHTML = `
    <a class="link" href="#/jlpt">← Tous les niveaux</a>
    <header class="page-head">
      <div>
        <p class="eyebrow">JLPT ${lv} · ${L.name}</p>
        <h1>Niveau ${lv} ${status}</h1>
      </div>
    </header>

    <div class="card level-hero">
      <div class="level-prep">
        <div class="row space"><b>Préparation</b><b class="tabnum">${st.passed ? '100' : p} %</b></div>
        <span class="bar big"><span style="width:${st.passed ? 100 : p}%"></span></span>
        <p class="muted small">${st.passed ? `Niveau validé le ${esc(st.exam.date || '')} avec ${st.exam.best} %.`
          : p >= 70 ? 'Tu sembles prêt(e) : tente l’examen blanc !'
          : 'Avance dans chaque partie ci-dessous, puis passe l’examen blanc.'}</p>
      </div>
      <div>
        <b>Ce que tu sauras faire</b>
        <ul class="clean small">${L.can.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
      </div>
    </div>

    <div class="parts">
      ${st.parts.map((pt) => `
        <div class="card part">
          <div class="row space">
            <span class="row small-gap"><span class="path-n jp part-ic">${pt.icon}</span><b>${pt.label}</b></span>
            <span class="tabnum muted">${pt.m} / ${pt.t}</span>
          </div>
          <span class="bar"><span style="width:${pct(pt.m, pt.t)}%"></span></span>
          <span class="muted small">${hints[pt.key]}</span>
          <div class="row small-gap wrap">${actions[pt.key]}</div>
        </div>`).join('')}
    </div>

    <div class="card exam-cta ${st.passed ? 'passed' : ''}">
      <div>
        <p class="eyebrow">試験 Examen blanc ${lv}</p>
        <b>3 sections · ${EXAM_PASS} % pour valider le niveau (et au moins 1/3 par section)</b>
        <p class="muted small">${st.exam ? `Meilleur score : <b>${st.exam.best} %</b> · ${st.exam.attempts} tentative${st.exam.attempts > 1 ? 's' : ''}` : 'Pas encore tenté.'}
        ${!st.passed && p < 60 ? '<br>Conseil : vise au moins 60 % de préparation avant (mais tu peux essayer quand tu veux).' : ''}</p>
      </div>
      <a class="btn primary big" href="#/exam/${lv}">${st.passed ? 'Repasser l’examen' : 'Passer l’examen'}</a>
    </div>

    <div class="card">
      <h2 class="section-title flush">Le vrai JLPT ${lv}</h2>
      <ul class="clean small">
        <li>Il demande environ <b>${L.estimate.kanji} kanji</b> et <b>${L.estimate.vocab.toLocaleString('fr-FR')} mots</b> au total (cumulés avec les niveaux inférieurs). Ces chiffres sont des estimations : le JLPT ne publie plus de listes officielles.</li>
        <li>Ici, le ${lv} contient une sélection essentielle : <b>${st.words.length} mots</b>, <b>${st.kanji.length} kanji</b>, <b>${st.lessons.length} points de grammaire</b>, <b>${st.dialogs.length} dialogues</b> et <b>${st.texts.length} textes</b>. C'est une base, à compléter par de la vraie lecture et de la vraie écoute (séries, podcasts, mangas).</li>
        <li>Le score est sur 180 points. Il faut au moins <b>${L.passMark} points</b>, plus un minimum dans chaque section (dont l'écoute).</li>
      </ul>
    </div>

    <nav class="row space lesson-nav">
      ${idx > 0 ? `<a class="btn" href="#/jlpt/${LEVEL_IDS[idx - 1]}">← ${LEVEL_IDS[idx - 1]}</a>` : '<span></span>'}
      ${idx < LEVEL_IDS.length - 1 ? `<a class="btn" href="#/jlpt/${LEVEL_IDS[idx + 1]}">${LEVEL_IDS[idx + 1]} →</a>` : ''}
    </nav>`;
}

function renderExam(lv) {
  if (!LEVEL_IDS.includes(lv)) { location.hash = '#/jlpt'; return; }
  const st = levelStats(lv);

  const SECTIONS = { know: '言語知識 Connaissances', read: '読解 Lecture', listen: '聴解 Écoute' };

  function buildQuestions() {
    const qs = [];
    const withKanji = st.words.filter((v) => v.jp !== v.kana);
    const readingWords = sample(withKanji, 3);
    const meaningWords = sample(st.words.filter((v) => !readingWords.includes(v)), 5);
    meaningWords.forEach((v) => qs.push({ ...qVocab(v, true), section: 'know', label: '語彙 Vocabulaire — que signifie ce mot ?' }));
    readingWords.forEach((v) => qs.push({ ...qReading(v), section: 'know' }));
    sample(st.kanji, 3).forEach((k) => qs.push({ ...qKanji(k, true), section: 'know', label: '漢字 Kanji — que signifie ce kanji ?', onResult: null }));
    const gram = st.lessons.flatMap((x) => x.l.quiz.map((_, qi) => [x.i, qi]));
    sample(gram, 5).forEach(([li, qi]) => qs.push(qGrammar(li, qi)));
    sample(st.texts, 2).forEach((r) => r.qs.forEach((_, qi) => qs.push(qText(r, qi))));
    sample(st.dialogs, 4).forEach((d) => qs.push({ ...qListening(d), onResult: null }));
    return qs;
  }

  function intro() {
    keyHandler = null;
    view.innerHTML = `
      <div class="quiz">
        <div class="card result-card">
          <p class="eyebrow">試験 Examen blanc</p>
          <h1>JLPT ${lv} · ${levelInfo(lv).name}</h1>
          <p class="lead">Environ 24 questions en 3 sections, comme au vrai JLPT :</p>
          <ul class="clean exam-sections">
            <li><b>${SECTIONS.know}</b> : vocabulaire, lecture et sens des kanji, grammaire</li>
            <li><b>${SECTIONS.read}</b> : comprendre de courts textes</li>
            <li><b>${SECTIONS.listen}</b> : comprendre des dialogues (monte le son 🔊)</li>
          </ul>
          <p class="lead">Pour valider : <b>${EXAM_PASS} %</b> au total <b>et</b> au moins un tiers des points dans chaque section.</p>
          <p class="muted small">Préparation actuelle : ${Math.round(st.prep * 100)} % ${st.exam ? `· meilleur score : ${st.exam.best} %` : ''}</p>
          <div class="row center">
            <button class="btn primary big" id="go">Commencer l’examen</button>
            <a class="btn" href="#/jlpt/${lv}">Retour</a>
          </div>
        </div>
      </div>`;
    $('#go').addEventListener('click', start);
  }

  function start() {
    runQuiz(view, buildQuestions(), {
      backHref: `#/jlpt/${lv}`, restart: start, xpPer: 1,
      onFinish: (score, total, root, results) => {
        const p = pct(score, total);
        const secs = Object.keys(SECTIONS).map((key) => {
          const r = results.filter((x) => x.section === key);
          const ok = r.filter((x) => x.ok).length;
          return { key, ok, n: r.length, pass: !r.length || ok / r.length >= 1 / 3 };
        });
        const passed = p >= EXAM_PASS && secs.every((s) => s.pass);
        const rec = S.jlpt[lv] || { best: 0, attempts: 0, passed: false };
        rec.best = Math.max(rec.best, p);
        rec.attempts++;
        const firstPass = passed && !rec.passed;
        if (firstPass) { rec.passed = true; rec.date = todayStr(); }
        S.jlpt[lv] = rec;
        S.examLog = [...(S.examLog || []), { lv, d: todayStr(), p, ok: passed }].slice(-100);
        save();
        if (firstPass) { addXP(50); toast(`🎉 JLPT ${lv} validé ! +50 XP`); }
        const nextLv = targetLevel();
        const failedSec = secs.find((s) => !s.pass);
        const note = document.createElement('div');
        note.className = 'center-text exam-result';
        note.innerHTML = `
          <div class="sec-scores">${secs.filter((s) => s.n).map((s) => `
            <div class="sec-score ${s.pass ? '' : 'fail'}"><span class="muted small">${SECTIONS[s.key]}</span><b class="tabnum">${s.ok} / ${s.n}</b>
              <span class="bar"><span style="width:${pct(s.ok, s.n)}%"></span></span></div>`).join('')}</div>
          ${passed
            ? `<p class="lead"><b>${p} % : niveau ${lv} validé ✓</b></p>
               ${nextLv ? `<a class="btn primary" href="#/jlpt/${nextLv}">Prochain objectif : ${nextLv} →</a>` : '<b>Tu as validé tous les niveaux ! 🎉</b>'}`
            : `<p class="lead"><b>${p} %</b> : ${p < EXAM_PASS ? `il faut ${EXAM_PASS} % pour valider le ${lv}.` : `score suffisant, mais la section « ${SECTIONS[failedSec.key]} » est sous le minimum d'un tiers.`}</p>
               <p class="muted small">Tes erreurs sont dans le carnet d'erreurs. Travaille les parties les moins avancées, puis retente.</p>
               <div class="row center wrap"><a class="btn primary" href="#/jlpt/${lv}">Voir ma préparation ${lv}</a><a class="btn" href="#/review">Carnet d'erreurs</a></div>`}`;
        $('.result-card', root).appendChild(note);
      },
    });
  }

  intro();
}

/* =========================================================
   Apprendre (hub)
   ========================================================= */
function renderLearn(_, params) {
  const lvl = pickLevel(params);
  const st = levelStats(lvl);
  const part = (k) => st.parts.find((p) => p.key === k) || { m: 0, t: 0 };
  const hira = kanaMastery('hira'), kata = kanaMastery('kata');
  const open = st.lessons.find((x) => !S.lessons[x.i]);
  const vs = vocabStats();
  const cards = [
    { href: '#/kana', ic: 'あ', title: 'Kana', desc: 'Hiragana et katakana : les deux alphabets.', m: hira.m + kata.m, t: hira.t + kata.t,
      go: hira.m / hira.t < 0.9 ? '#/kana-quiz?s=hira' : '#/kana-quiz?s=kata', goLabel: 'Quiz' },
    { href: `#/vocab?lvl=${lvl}`, ic: '語', title: 'Vocabulaire', desc: vs.due ? `${vs.due} carte${vs.due > 1 ? 's' : ''} à réviser aujourd’hui.` : `Les mots du ${lvl}, en cartes à réviser.`, ...part('vocab'),
      go: `#/flashcards?lvl=${lvl}`, goLabel: 'Cartes' },
    { href: `#/grammar?lvl=${lvl}`, ic: '文', title: 'Grammaire', desc: open ? `Prochaine leçon : ${open.l.title}` : `Toute la grammaire du ${lvl} est validée.`, ...part('grammar'),
      go: open ? `#/grammar/${open.i}` : `#/grammar?lvl=${lvl}`, goLabel: open ? 'Leçon' : 'Revoir' },
    { href: `#/kanji?lvl=${lvl}`, ic: '漢', title: 'Kanji', desc: 'Sens, lectures, ordre des traits et tracé au doigt.', ...part('kanji'),
      go: `#/flashcards?type=kanji&lvl=${lvl}`, goLabel: 'Cartes' },
    { href: '#/phrases', ic: '話', title: 'Phrases utiles', desc: 'Les phrases de survie au Japon, à écouter.', m: null },
  ];
  view.innerHTML = `
    <header class="page-head"><div>
      <p class="eyebrow">学ぶ Apprendre · JLPT ${lvl}</p>
      <h1>Apprendre</h1>
      <p class="lead">Les bases de ton niveau actuel. Commence par le bouton de droite de chaque ligne.</p>
    </div></header>
    ${levelSeg('#/learn?', lvl)}
    <ul class="learn-list">
      ${cards.map((c) => `<li class="card learn-item">
        <a class="learn-main" href="${c.href}">
          <span class="path-n jp">${c.ic}</span>
          <span class="path-body">
            <span class="path-title"><b>${c.title}</b>${c.m !== null ? `<span class="muted tabnum small">${c.m} / ${c.t}</span>` : ''}</span>
            <span class="muted small">${esc(c.desc)}</span>
            ${c.m !== null ? `<span class="bar"><span style="width:${pct(c.m, c.t)}%"></span></span>` : ''}
          </span>
        </a>
        ${c.go ? `<a class="btn primary learn-go" href="${c.go}">${c.goLabel} →</a>` : ''}
      </li>`).join('')}
    </ul>`;
}

/* =========================================================
   Entraînement (hub)
   ========================================================= */
function renderPractice() {
  const tl = targetLevel() || 'N1';
  const mc = mistakeCount();
  const cards = [
    { href: '#/review', ic: '誤', title: 'Carnet d’erreurs', desc: mc ? `${mc} point${mc > 1 ? 's' : ''} à retravailler. Chaque bonne réponse le retire du carnet.` : 'Vide pour l’instant : tes erreurs des quiz et examens viendront ici.', badge: mc || '' },
    { href: '#/clips', ic: '動', title: 'Clips vidéo', desc: 'Un fil façon TikTok : de petites scènes animées et doublées en japonais. Touche un mot pour sa traduction, glisse pour la suite.', badge: CLIPS.filter((c) => !(S.clips[c.id] || {}).seen).length ? `${CLIPS.filter((c) => !(S.clips[c.id] || {}).seen).length} nouveaux` : '' },
    { href: `#/listening?lvl=${tl}`, ic: '聴', title: 'Écoute', desc: 'Des dialogues lus à deux voix, avec une question comme au JLPT.' },
    { href: `#/manga?lvl=${MANGA.some((m) => m.level === tl) ? tl : 'N5'}`, ic: '漫', title: 'Mangas', desc: 'De petites BD en 4 cases (yonkoma) : touche une bulle pour l’entendre et voir sa traduction.' },
    { href: `#/reading?lvl=${tl}`, ic: '読', title: 'Lecture', desc: 'De courts textes avec lecture des kanji affichable, et des questions de compréhension.' },
    { href: '#/conj', ic: '活', title: 'Conjugaison', desc: 'Un verbe et une forme au hasard : ～ます, て, ない, potentiel, passif… En QCM ou à taper.' },
    { href: '#/particles', ic: '助', title: 'Particules', desc: 'は, が, を, に, で… Complète la phrase avec la bonne particule.' },
    { href: '#/numbers', ic: '数', title: 'Nombres', desc: 'Lire et comprendre les nombres à l’oral, jusqu’à 99 999.' },
  ];
  view.innerHTML = `
    <header class="page-head"><div>
      <p class="eyebrow">練習 Entraînement</p>
      <h1>S’entraîner</h1>
      <p class="lead">Des exercices ciblés pour les compétences que le JLPT évalue, en plus des cartes et des leçons.</p>
    </div></header>
    <div class="practice-grid">
      ${cards.map((c) => `<a class="card practice-card" href="${c.href}">
        <span class="path-n jp">${c.ic}</span>
        <span><b>${c.title}</b>${c.badge ? ` <span class="tag warn">${c.badge}</span>` : ''}<span class="muted small block">${c.desc}</span></span>
      </a>`).join('')}
    </div>`;
}

/* =========================================================
   Écoute
   ========================================================= */
function renderListening(arg, params) {
  const single = LISTENING.find((d) => d.id === arg);
  const lvl = single ? single.level : pickLevel(params);
  const list = LISTENING.filter((d) => d.level === lvl);
  const back = `#/listening?lvl=${lvl}`;
  const run = (items) => runQuiz(view, items.map(qListening), { backHref: back, restart: () => run(items), xpPer: 3, noAutoAdvance: true });
  if (single) return run([single]);
  const done = list.filter((d) => S.listen[d.id]).length;
  view.innerHTML = `
    <header class="page-head">
      <div>
        <p class="eyebrow">聴解 Écoute · JLPT ${lvl}</p>
        <h1>Comprendre à l’oral</h1>
        <p class="lead">${done} / ${list.length} dialogues réussis. Au JLPT, l’écoute compte pour environ un tiers des points.</p>
      </div>
      <div class="head-actions"><button class="btn primary" id="all">Tout écouter (${list.length}) →</button></div>
    </header>
    ${levelSeg('#/listening?', lvl)}
    <div class="card tip-card small">
      <b>Comment faire :</b> écoute sans lire, comme au vrai examen. La question est posée avant et après le dialogue.
      La voix grave est l’homme (男), la voix aiguë la femme (女). Tu peux réécouter autant que tu veux et voir la transcription après avoir répondu.
    </div>
    <ul class="item-list">
      ${list.map((d) => `<li><a class="card item-row" href="#/listening/${d.id}">
        <span class="lesson-n ${S.listen[d.id] ? 'ok' : ''}">${S.listen[d.id] ? '✓' : '聴'}</span>
        <span><b>${esc(d.title)}</b><span class="muted small block">${esc(d.q)}</span></span>
      </a></li>`).join('')}
    </ul>`;
  $('#all').addEventListener('click', () => run([...list.filter((d) => !S.listen[d.id]), ...list.filter((d) => S.listen[d.id])]));
}

/* =========================================================
   Lecture
   ========================================================= */
function renderReading(arg, params) {
  const text = READING.find((r) => r.id === arg);
  if (text) return renderText(text);
  const lvl = pickLevel(params);
  const list = READING.filter((r) => r.level === lvl);
  const done = list.filter((r) => S.read[r.id]).length;
  view.innerHTML = `
    <header class="page-head"><div>
      <p class="eyebrow">読解 Lecture · JLPT ${lvl}</p>
      <h1>Lire et comprendre</h1>
      <p class="lead">${done} / ${list.length} textes compris. Lis d’abord sans l’aide des lectures au-dessus des kanji, puis vérifie.</p>
    </div>
    ${MANGA.some((x) => x.level === lvl) ? `<div class="head-actions"><a class="btn" href="#/manga?lvl=${lvl}">漫 Lire des mangas ${lvl} →</a></div>` : ''}</header>
    ${levelSeg('#/reading?', lvl)}
    <ul class="item-list">
      ${list.map((r) => `<li><a class="card item-row" href="#/reading/${r.id}">
        <span class="lesson-n ${S.read[r.id] ? 'ok' : ''}">${S.read[r.id] ? '✓' : '読'}</span>
        <span><b>${esc(r.title)}</b><span class="muted small block jp">${esc(rubyPlain(r.text).slice(0, 38))}…</span></span>
      </a></li>`).join('')}
    </ul>`;
}

function renderText(r) {
  const furi = () => S.settings.furigana;
  view.innerHTML = `
    <a class="link" href="#/reading?lvl=${r.level}">← Textes du ${r.level}</a>
    <header class="page-head"><div>
      <p class="eyebrow">読解 Lecture · JLPT ${r.level} ${S.read[r.id] ? '· <span class="tag ok">compris</span>' : ''}</p>
      <h1>${esc(r.title)}</h1>
    </div>
    <div class="head-actions">
      <button class="btn" id="furi">${furi() ? 'Masquer' : 'Afficher'} les lectures</button>
      ${sayBtn(rubyPlain(r.text), 'Écouter le texte')}
    </div></header>
    <article class="card read-text jp ${furi() ? '' : 'no-furi'}" id="txt">${rubyHTML(r.text)}</article>
    <div id="textQuiz" class="card lesson-quiz-cta">
      <div><b>Questions de compréhension</b><p class="muted small">${r.qs.length} questions. Toutes justes = texte compris (+5 XP).</p></div>
      <button class="btn primary" id="startQ">Répondre</button>
    </div>
    <details class="card" id="trDetails" ${S.read[r.id] ? '' : 'hidden'}><summary><b>Traduction</b></summary><p>${esc(r.tr)}</p></details>`;
  $('#furi').addEventListener('click', () => {
    S.settings.furigana = !furi(); save();
    $('#txt').classList.toggle('no-furi', !furi());
    $('#furi').textContent = `${furi() ? 'Masquer' : 'Afficher'} les lectures`;
  });
  function start() {
    const box = $('#textQuiz');
    box.classList.remove('lesson-quiz-cta');
    runQuiz(box, r.qs.map((_, qi) => ({ ...qText(r, qi, false), label: '' })), {
      backHref: `#/reading/${r.id}`, restart: start, xpPer: 2,
      onFinish: (score, total, root) => {
        $('#trDetails').hidden = false;
        if (score === total && !S.read[r.id]) { S.read[r.id] = true; save(); addXP(5); toast('Texte compris ! +5 XP'); }
        const note = document.createElement('p');
        note.className = 'center-text muted small';
        note.textContent = score === total ? 'La traduction est disponible plus bas.' : 'Relis le texte (affiche les lectures si besoin) puis réessaie.';
        $('.result-card', root).appendChild(note);
      },
    });
  }
  $('#startQ').addEventListener('click', start);
}

/* =========================================================
   Conjugaison
   ========================================================= */
function renderConj() {
  const cfg = S.settings.conj;
  const groupLabel = { u: 'groupe 1 (godan)', ru: 'groupe 2 (ichidan)', irr: 'irrégulier' };
  view.innerHTML = `
    <header class="page-head"><div>
      <p class="eyebrow">活用 Conjugaison</p>
      <h1>Entraîneur de conjugaison</h1>
      <p class="lead">Un verbe, une forme : à toi de conjuguer. Les exercices sont générés à l’infini.</p>
    </div></header>
    <div class="card setup">
      <div class="field">
        <label>Formes à travailler</label>
        ${['N5', 'N4', 'N3'].map((lv) => `<div class="group-row"><span class="muted small">JLPT ${lv}</span><div class="chips">
          ${CONJ_FORMS.filter((f) => f.level === lv).map((f) => `<label class="chip"><input type="checkbox" value="${f.id}" ${cfg.forms.includes(f.id) ? 'checked' : ''}><span class="chip-text">${esc(f.label)}</span></label>`).join('')}
        </div></div>`).join('')}
      </div>
      <div class="field">
        <label>Mode</label>
        <div class="seg" id="modeSeg">
          ${[['mcq', 'QCM'], ['type', 'Taper la réponse (kana ou romaji)']].map(([v, l]) => `<button data-v="${v}" class="${cfg.mode === v ? 'on' : ''}">${l}</button>`).join('')}
        </div>
      </div>
      <div class="row"><button class="btn primary big" id="start">Commencer (15 questions)</button><span class="muted small" id="info"></span></div>
    </div>
    <div class="card">
      <h2 class="section-title flush">Tableau de conjugaison</h2>
      <div class="row wrap conj-pick">
        <select id="verbSel" class="select">${VERBS.map((v, i) => `<option value="${i}">${v[1]} (${v[0]}) — ${esc(v[2])}</option>`).join('')}</select>
      </div>
      <div id="conjTable"></div>
      <p class="muted small">Groupe 1 : la dernière syllabe change (書く → 書きます). Groupe 2 : on enlève る (食べる → 食べます). Attention : 帰る, 入る, 走る, 知る finissent par る mais sont du groupe 1 !</p>
    </div>`;
  const refresh = () => {
    cfg.forms = $$('.chip input').filter((x) => x.checked).map((x) => x.value); save();
    $('#start').disabled = !cfg.forms.length;
    $('#info').textContent = cfg.forms.length ? `${cfg.forms.length} forme${cfg.forms.length > 1 ? 's' : ''} × ${VERBS.length} verbes` : 'Choisis au moins une forme';
  };
  $$('.chip input').forEach((c) => c.addEventListener('change', refresh));
  $$('#modeSeg button').forEach((b) => b.addEventListener('click', () => {
    cfg.mode = b.dataset.v; save(); $$('#modeSeg button').forEach((x) => x.classList.toggle('on', x === b));
  }));
  const table = () => {
    const v = VERBS[+$('#verbSel').value];
    $('#conjTable').innerHTML = `<p class="muted small">${groupLabel[v[3]]}</p><table class="mini-table">
      ${CONJ_FORMS.map((f) => { const c = conjugate(v[0], v[3], f.id); return `<tr><td>${esc(f.label)}</td><td class="jp">${c}</td><td>${sayBtn(c)}</td></tr>`; }).join('')}</table>`;
  };
  $('#verbSel').addEventListener('change', table);
  table();
  refresh();
  function start() {
    const pairs = [];
    VERBS.forEach((_, vi) => cfg.forms.forEach((f) => pairs.push([vi, f])));
    const qs = sample(pairs, 15).map(([vi, f]) => qConj(vi, f, cfg.mode === 'type'));
    runQuiz(view, qs, { backHref: '#/conj', restart: start, xpPer: 2 });
  }
  $('#start').addEventListener('click', start);
}

/* =========================================================
   Particules
   ========================================================= */
function renderParticles() {
  view.innerHTML = `
    <header class="page-head"><div>
      <p class="eyebrow">助詞 Particules</p>
      <h1>Les particules</h1>
      <p class="lead">Les petits mots qui donnent leur rôle aux autres. Complète chaque phrase avec la bonne particule.</p>
    </div></header>
    <div class="card">
      <table class="mini-table">
        <tr><td class="jp">は</td><td>le thème (« quant à… »)</td><td class="jp">が</td><td>le sujet, ce qui existe, ce qu’on aime</td></tr>
        <tr><td class="jp">を</td><td>le complément d’objet</td><td class="jp">に</td><td>destination, heure, cible</td></tr>
        <tr><td class="jp">で</td><td>lieu de l’action, moyen</td><td class="jp">へ</td><td>direction</td></tr>
        <tr><td class="jp">と</td><td>avec, et</td><td class="jp">の</td><td>possession, « de »</td></tr>
        <tr><td class="jp">から</td><td>depuis, à partir de</td><td class="jp">まで</td><td>jusqu’à</td></tr>
      </table>
      <button class="btn primary big" id="start">Commencer (10 phrases)</button>
    </div>`;
  function start() {
    const idx = sample(PARTICLES.map((_, i) => i), 10);
    runQuiz(view, idx.map(qParticle), { backHref: '#/particles', restart: start, xpPer: 1 });
  }
  $('#start').addEventListener('click', start);
}

/* =========================================================
   Carnet d'erreurs
   ========================================================= */
function renderReview() {
  const keys = Object.keys(S.mistakes)
    .map((k) => ({ k, ...S.mistakes[k], q: questionFromKey(k) }))
    .filter((x) => x.q)
    .sort((a, b) => b.n - a.n || (b.d || '').localeCompare(a.d || ''));
  const byType = {};
  keys.forEach((x) => { const t = x.k.split(':')[0]; byType[t] = (byType[t] || 0) + 1; });
  view.innerHTML = `
    <header class="page-head">
      <div>
        <p class="eyebrow">誤り Carnet d’erreurs</p>
        <h1>Tes points faibles</h1>
        <p class="lead">${keys.length ? `${keys.length} point${keys.length > 1 ? 's' : ''} à retravailler. Une bonne réponse ici retire le point du carnet.` : 'Ton carnet est vide. Les questions ratées dans les quiz, cartes et examens apparaîtront ici.'}</p>
      </div>
      ${keys.length ? `<div class="head-actions"><button class="btn primary" id="go">Réviser (${Math.min(15, keys.length)}) →</button></div>` : ''}
    </header>
    ${keys.length ? `
      <div class="chips">${Object.entries(byType).map(([t, n]) => `<span class="tag">${MISTAKE_TYPES[t] || t} · ${n}</span>`).join('')}</div>
      <div class="card"><ul class="mistake-list">
        ${keys.slice(0, 60).map((x) => `<li><span class="tag ${x.n > 2 ? 'warn' : ''}">×${x.n}</span><span>${x.q.review || x.q.reveal}</span></li>`).join('')}
      </ul></div>
      <button class="link small" id="clear">Vider le carnet</button>` : `<a class="btn" href="#/practice">Retour à l’entraînement</a>`}`;
  if (!keys.length) return;
  $('#go').addEventListener('click', function start() {
    const qs = keys.slice(0, 15).map((x) => questionFromKey(x.k)).filter(Boolean);
    runQuiz(view, shuffle(qs), { backHref: '#/review', restart: () => router(), xpPer: 2, review: true });
  });
  $('#clear').addEventListener('click', () => {
    if (!confirm('Vider tout le carnet d’erreurs ?')) return;
    S.mistakes = {}; save(); router();
  });
}

/* =========================================================
   Mangas (yonkoma)
   ========================================================= */
function qManga(m, qi) {
  const [q, opts, ans] = m.qs[qi];
  const { options, answer } = shuffleFixed(opts, ans);
  return {
    mk: `m:${m.id}:${qi}`, section: 'read', label: `漫画 Manga · ${esc(m.title)}`,
    prompt: `<span class="prompt-q">${esc(q)}</span>`, options: options.map(esc), answer,
    reveal: `Réponse : <b>${esc(opts[ans])}</b>`, review: `${esc(m.title)} : ${esc(q)} → ${esc(opts[ans])}`,
  };
}

/* Une case : dessin SVG + bulles HTML réparties à gauche, au centre ou à droite selon la place du locuteur */
function mangaPanelHTML(p, uid) {
  const xs = Object.fromEntries((p.cast || []).map(([who, x]) => [who, x]));
  const cols = { l: [], c: [], r: [] };
  if (p.cap) cols.l.push(`<div class="m-cap"><span class="jp">${rubyHTML(p.cap[0])}</span><span class="m-tr">${esc(p.cap[1])}</span></div>`);
  const used = Object.values(xs);
  (p.b || []).forEach(([who, jp, fr, style]) => {
    let x = xs[who], off = false;
    if (x === undefined) { off = true; x = used.some((u) => u < 150) ? 260 : 40; }
    const side = p.board || (p.cast || []).length > 1 || off ? (x < 150 ? 'l' : 'r') : (x < 120 ? 'l' : x > 180 ? 'r' : 'c');
    const t = off ? null : mangaTarget(p, who);
    cols[side].push(`<button class="m-bubble ${off ? 'off' : ''} ${style || ''}" ${t ? `data-tx="${t[0].toFixed(1)}" data-ty="${t[1].toFixed(1)}"` : ''} data-bsay="${esc(rubyPlain(jp))}" data-voice="${(MANGA_CAST[who] || {}).voice || 'N'}">
      ${style === 'shout' ? '<span class="m-spike" aria-hidden="true"></span>' : ''}<span class="m-in"><span class="jp m-jp">${rubyHTML(jp)}</span><span class="m-tr">${esc(fr)}</span></span></button>`);
  });
  return `<div class="m-panel ${p.board ? 'has-board' : ''}">${mangaPanelSVG(p, uid)}
    <div class="m-over">${['l', 'c', 'r'].map((k) => `<div class="m-col m-${k}">${cols[k].join('')}</div>`).join('')}</div>
    <svg class="m-tails" aria-hidden="true"></svg></div>`;
}

/* Queues des bulles : tracées après la mise en page, vers la bouche du locuteur */
function drawMangaTails(root) {
  $$('.m-panel', root).forEach((panel) => {
    const pr = panel.getBoundingClientRect();
    if (!pr.width) return;
    const k = pr.width / 300;
    const svg = $('.m-tails', panel);
    svg.setAttribute('viewBox', `0 0 ${pr.width} ${pr.height}`);
    svg.innerHTML = $$('.m-bubble[data-tx]', panel).map((b) => {
      const r = b.getBoundingClientRect();
      const L = r.left - pr.left, R = r.right - pr.left, B = r.bottom - pr.top;
      const tx = +b.dataset.tx * k, ty = +b.dataset.ty * k;
      const bx = Math.min(Math.max(tx, L + 18), R - 18), by = B - 3;
      const dx = tx - bx, dy = ty - by, dist = Math.hypot(dx, dy) || 1;
      const len = Math.min(Math.max(dist * 0.5, 10), 20 * Math.max(1, k * 0.75));
      const ux = dx / dist, uy = dy / dist;
      if (b.classList.contains('think')) {
        return [0.45, 0.85].map((f, i) => `<circle cx="${bx + ux * len * f}" cy="${by + 6 + uy * len * f}" r="${i ? 2.6 : 4.2}" fill="#fff" stroke="#2B2321" stroke-width="1.8"/>`).join('');
      }
      const half = Math.max(7, 9 * Math.min(k, 1.4));
      const tipx = bx + ux * len, tipy = by + uy * len;
      const a = `${bx - half},${by}`, c = `${bx + half},${by}`;
      return `<polygon points="${a} ${tipx},${tipy} ${c}" fill="#fff"/>
        <polyline points="${a} ${tipx},${tipy} ${c}" fill="none" stroke="#2B2321" stroke-width="2" stroke-linejoin="round"/>
        ${b.classList.contains('shout') ? '' : `<rect x="${bx - half + 1.2}" y="${by - 0.5}" width="${half * 2 - 2.4}" height="4" fill="#fff"/>`}`;
    }).join('');
  });
}

function renderManga(arg, params) {
  const m = MANGA.find((x) => x.id === arg);
  if (m) return renderMangaStory(m);
  const lvl = pickLevel(params);
  const list = MANGA.filter((x) => x.level === lvl);
  view.innerHTML = `
    <header class="page-head"><div>
      <p class="eyebrow">漫画 Mangas · JLPT ${lvl}</p>
      <h1>Lire des petits mangas</h1>
      <p class="lead">Des histoires en 4 cases (yonkoma) avec Yuki, Ken, Tanaka-sensei et Tama le chat. Touche une bulle pour l’entendre et voir sa traduction.</p>
    </div></header>
    ${levelSeg('#/manga?', lvl)}
    ${list.length ? `<div class="manga-grid">${list.map((x, k) => `
      <a class="card manga-card" href="#/manga/${x.id}">
        <div class="m-thumb">${mangaPanelSVG(x.panels[0], `th${k}`)}</div>
        <span class="row space"><b>${esc(x.title)}</b>${S.manga[x.id] ? '<span class="tag ok">✓ compris</span>' : `<span class="tag">${x.panels.length} cases</span>`}</span>
      </a>`).join('')}</div>`
    : `<div class="card empty-state"><p class="lead">Pas encore de manga au niveau ${lvl}. Les mangas sont pensés pour débuter : essaie le N5, le N4 ou le N3.</p>
        <a class="btn primary" href="#/manga?lvl=N5">Mangas N5</a></div>`}`;
}

function renderMangaStory(m) {
  const furi = () => S.settings.furigana;
  view.innerHTML = `
    <a class="link" href="#/manga?lvl=${m.level}">← Mangas du ${m.level}</a>
    <header class="page-head"><div>
      <p class="eyebrow">漫画 Manga · JLPT ${m.level} ${S.manga[m.id] ? '· <span class="tag ok">compris</span>' : ''}</p>
      <h1>${esc(m.title)}</h1>
    </div>
    <div class="head-actions m-tools">
      <button class="btn" id="furi">${furi() ? 'Masquer' : 'Afficher'} les lectures</button>
      <button class="btn" id="tr">Toutes les traductions</button>
      <button class="btn" id="bw">${S.settings.mangaBW ? 'En couleur' : 'Noir & blanc'}</button>
      <button class="btn" id="playAll">${ICON_SOUND} Écouter</button>
    </div></header>
    <p class="muted small">Lis de haut en bas. Touche une bulle pour l’entendre et voir sa traduction. (Les vrais mangas se lisent de droite à gauche !)</p>
    <div class="manga-strip ${furi() ? '' : 'no-furi'} ${S.settings.mangaBW ? 'bw' : ''}" id="strip">
      <div class="m-title"><span class="m-title-jp jp">${rubyHTML(m.jt || '')}</span><span class="m-title-fr">${esc(m.title)}</span></div>
      ${m.panels.map((p, k) => mangaPanelHTML(p, `${m.id}-${k}`)).join('')}
    </div>
    <div id="mangaQuiz" class="card lesson-quiz-cta">
      <div><b>As-tu compris l’histoire ?</b><p class="muted small">${m.qs.length} questions. Toutes justes = manga compris (+5 XP).</p></div>
      <button class="btn primary" id="startQ">Répondre</button>
    </div>
    ${(() => { const k = MANGA.indexOf(m), nx = MANGA[k + 1]; return nx ? `<nav class="row space lesson-nav"><span></span><a class="btn" href="#/manga/${nx.id}">Manga suivant : ${esc(nx.title)} →</a></nav>` : ''; })()}`;

  const strip = $('#strip');
  const tails = () => drawMangaTails(strip);
  requestAnimationFrame(tails);
  setTimeout(tails, 300);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(tails);
  if ('ResizeObserver' in window) new ResizeObserver(tails).observe(strip);
  strip.addEventListener('click', (e) => {
    const b = e.target.closest('.m-bubble');
    if (!b) return;
    speakSequence([[b.dataset.voice, b.dataset.bsay]]);
    b.classList.toggle('open');
    tails();
  });
  $('#bw').addEventListener('click', () => {
    S.settings.mangaBW = !S.settings.mangaBW; save();
    strip.classList.toggle('bw', S.settings.mangaBW);
    $('#bw').textContent = S.settings.mangaBW ? 'En couleur' : 'Noir & blanc';
  });
  $('#furi').addEventListener('click', () => {
    S.settings.furigana = !furi(); save();
    strip.classList.toggle('no-furi', !furi());
    $('#furi').textContent = `${furi() ? 'Masquer' : 'Afficher'} les lectures`;
    tails();
  });
  $('#tr').addEventListener('click', () => {
    const on = strip.classList.toggle('show-tr');
    $('#tr').textContent = on ? 'Masquer les traductions' : 'Toutes les traductions';
    tails();
  });
  $('#playAll').addEventListener('click', () => {
    const seq = [];
    m.panels.forEach((p) => {
      if (p.cap) seq.push(['N', rubyPlain(p.cap[0])]);
      (p.b || []).forEach(([who, jp]) => seq.push([(MANGA_CAST[who] || {}).voice || 'N', rubyPlain(jp)]));
    });
    speakSequence(seq);
  });
  function start() {
    const box = $('#mangaQuiz');
    box.classList.remove('lesson-quiz-cta');
    runQuiz(box, m.qs.map((_, qi) => ({ ...qManga(m, qi), label: '' })), {
      backHref: `#/manga/${m.id}`, restart: start, xpPer: 2,
      onFinish: (score, total) => {
        if (score === total && !S.manga[m.id]) { S.manga[m.id] = true; save(); addXP(5); toast('Manga compris ! +5 XP'); }
      },
    });
  }
  $('#startQ').addEventListener('click', start);
}

/* =========================================================
   Statistiques
   ========================================================= */
function renderStats() {
  const days = [];
  for (let k = 29; k >= 0; k--) { const d = new Date(); d.setDate(d.getDate() - k); const key = fmtDate(d); days.push({ key, d, xp: S.history[key] || 0 }); }
  if (S.daily.date === todayStr()) days[29].xp = Math.max(days[29].xp, S.daily.xp);
  const studied = Object.values(S.history).filter((x) => x > 0).length;
  const last30 = days.reduce((a, x) => a + x.xp, 0);
  const goal = S.settings.goal;
  const maxY = Math.max(goal * 1.2, ...days.map((x) => x.xp), 10);
  const W = 600, H = 190, padL = 30, padB = 22, padT = 10;
  const bw = (W - padL) / days.length;
  const y = (v) => padT + (H - padT - padB) * (1 - v / maxY);
  const vs = vocabStats();
  const tiles = [
    ['⭐', S.xp, 'XP au total'], ['🔥', currentStreak(), 'jours d’affilée'], ['🏆', Math.max(S.bestStreak || 0, currentStreak()), 'meilleure série'],
    ['日', studied, 'jours étudiés'], ['語', vs.learned, 'mots appris'], ['漢', kanjiKnown(), 'kanji reconnus'],
    ['文', Object.keys(S.lessons).length, 'leçons validées'], ['誤', mistakeCount(), 'erreurs à revoir'],
  ];
  const fmtDay = (d) => d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
  const log = (S.examLog || []).slice(-10).reverse();

  view.innerHTML = `
    <header class="page-head"><div>
      <p class="eyebrow">統計 Statistiques</p>
      <h1>Ta progression</h1>
      <p class="lead">${last30} XP gagnés ces 30 derniers jours.</p>
    </div></header>
    <section class="stats stats-8">
      ${tiles.map(([ic, n, l]) => `<div class="stat card"><span class="stat-k jp">${ic}</span><b>${n}</b><span>${l}</span></div>`).join('')}
    </section>
    <section class="card chart-card">
      <div class="row space"><h2 class="section-title flush">XP par jour · 30 derniers jours</h2><span class="muted small">ligne pointillée : objectif (${goal} XP)</span></div>
      <div class="chart-wrap">
        <svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="XP gagnés par jour sur les 30 derniers jours">
          ${[0, 0.5, 1].map((f) => { const v = Math.round(maxY * f); return `<line x1="${padL}" x2="${W}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${padL - 6}" y="${y(v) + 4}" class="axis" text-anchor="end">${v}</text>`; }).join('')}
          <line x1="${padL}" x2="${W}" y1="${y(goal)}" y2="${y(goal)}" class="goal-line"/>
          ${days.map((x, k) => {
            const bx = padL + k * bw + 1, h = Math.max(5, (H - padB) - y(x.xp));
            const bar = x.xp ? `<path class="bar-mark" d="M${bx},${H - padB} v${-(h - 4)} q0,-4 4,-4 h${bw - 10} q4,0 4,4 v${h - 4} z"/>` : '';
            return `${bar}<rect class="hit" x="${padL + k * bw}" y="${padT}" width="${bw}" height="${H - padT - padB}" data-k="${k}"/>
              ${k % 7 === 2 || k === 29 ? `<text x="${bx + (bw - 2) / 2}" y="${H - 6}" class="axis" text-anchor="middle">${x.d.getDate()}/${x.d.getMonth() + 1}</text>` : ''}`;
          }).join('')}
        </svg>
        <div class="chart-tip" hidden></div>
      </div>
      <details><summary class="small">Voir en tableau</summary>
        <table class="mini-table small"><tr><th>Jour</th><th>XP</th></tr>${days.filter((x) => x.xp).reverse().map((x) => `<tr><td>${fmtDay(x.d)}</td><td class="tabnum">${x.xp}</td></tr>`).join('') || '<tr><td colspan="2">Aucune activité pour l’instant.</td></tr>'}</table>
      </details>
    </section>
    <section>
      <h2 class="section-title">Préparation par niveau</h2>
      ${ladderHTML()}
    </section>
    <section class="card">
      <h2 class="section-title flush">Examens blancs</h2>
      ${log.length ? `<table class="mini-table"><tr><th>Date</th><th>Niveau</th><th>Score</th><th>Résultat</th></tr>
        ${log.map((e) => `<tr><td>${esc(e.d)}</td><td>${e.lv}</td><td class="tabnum">${e.p} %</td><td>${e.ok ? '<span class="tag ok">✓ validé</span>' : '<span class="tag">non validé</span>'}</td></tr>`).join('')}</table>`
        : '<p class="muted small" style="margin-top:.6rem">Pas encore d’examen blanc passé.</p>'}
    </section>`;

  const tip = $('.chart-tip'), wrap = $('.chart-wrap');
  const showTip = (el) => {
    const x = days[+el.dataset.k];
    tip.innerHTML = `<b>${x.xp} XP</b><span>${fmtDay(x.d)}</span>`;
    tip.hidden = false;
    const r = el.getBoundingClientRect(), wr = wrap.getBoundingClientRect();
    tip.style.left = `${Math.min(Math.max(r.left - wr.left + r.width / 2, 50), wr.width - 50)}px`;
    $$('.hit', wrap).forEach((h) => h.classList.toggle('on', h === el));
  };
  $$('.hit', wrap).forEach((h) => { h.addEventListener('mouseenter', () => showTip(h)); h.addEventListener('click', () => showTip(h)); });
  wrap.addEventListener('mouseleave', () => { tip.hidden = true; $$('.hit', wrap).forEach((h) => h.classList.remove('on')); });
}

/* =========================================================
   Phrases utiles
   ========================================================= */
function renderPhrases() {
  view.innerHTML = `
    <header class="page-head">
      <div>
        <p class="eyebrow">Survie au Japon</p>
        <h1>Phrases utiles</h1>
        <p class="lead">Les phrases qui te sauveront en voyage. Écoute-les et répète à voix haute — c'est le meilleur exercice.</p>
      </div>
    </header>
    ${PHRASES.map((sec) => `
      <section>
        <h2 class="section-title">${esc(sec.title)}</h2>
        <ul class="examples">
          ${sec.items.map(([jp, ro, fr]) => `
            <li class="card example">
              ${sayBtn(jp)}
              <div><div class="jp ex-jp">${esc(jp)}</div><div class="romaji muted">${esc(ro)}</div><div class="ex-fr">${esc(fr)}</div></div>
            </li>`).join('')}
        </ul>
      </section>`).join('')}`;
}

/* =========================================================
   Nombres
   ========================================================= */
const DIG = [null, ['いち', 'ichi'], ['に', 'ni'], ['さん', 'san'], ['よん', 'yon'], ['ご', 'go'], ['ろく', 'roku'], ['なな', 'nana'], ['はち', 'hachi'], ['きゅう', 'kyū']];
const HUND = { 1: ['ひゃく', 'hyaku'], 3: ['さんびゃく', 'sanbyaku'], 6: ['ろっぴゃく', 'roppyaku'], 8: ['はっぴゃく', 'happyaku'] };
const THOU = { 1: ['せん', 'sen'], 3: ['さんぜん', 'sanzen'], 8: ['はっせん', 'hassen'] };
function below10k(n) {
  const parts = [];
  const th = Math.floor(n / 1000), h = Math.floor((n % 1000) / 100), t = Math.floor((n % 100) / 10), u = n % 10;
  if (th) parts.push(THOU[th] || [DIG[th][0] + 'せん', DIG[th][1] + 'sen']);
  if (h) parts.push(HUND[h] || [DIG[h][0] + 'ひゃく', DIG[h][1] + 'hyaku']);
  if (t) parts.push(t === 1 ? ['じゅう', 'jū'] : [DIG[t][0] + 'じゅう', DIG[t][1] + 'jū']);
  if (u) parts.push(DIG[u]);
  return parts;
}
function numReading(n) {
  if (n === 0) return { kana: 'ゼロ', romaji: 'zero' };
  const parts = [];
  const man = Math.floor(n / 10000);
  if (man) { const p = below10k(man); parts.push([p.map((x) => x[0]).join('') + 'まん', p.map((x) => x[1]).join('') + 'man']); }
  parts.push(...below10k(n % 10000));
  return { kana: parts.map((p) => p[0]).join(''), romaji: parts.map((p) => p[1]).join(' ') };
}

function renderNumbers(_, params) {
  const mode = params.get('m') === 'listen' ? 'listen' : 'read';
  const RANGES = { 10: [1, 10], 100: [1, 99], 1000: [100, 999], 10000: [1000, 9999], 100000: [10000, 99999] };
  const rangeKey = RANGES[params.get('r')] ? params.get('r') : '100';
  const [lo, hi] = RANGES[rangeKey];
  const rnd = () => lo + Math.floor(Math.random() * (hi - lo + 1));
  let streakLocal = 0;

  view.innerHTML = `
    <header class="page-head">
      <div>
        <p class="eyebrow">Nombres 数字</p>
        <h1>Compter en japonais</h1>
        <p class="lead">Le système est très logique : 23 = « deux-dix-trois » (にじゅうさん). Seuls quelques sons changent.</p>
      </div>
    </header>
    <div class="row wrap space">
      <div class="seg">
        <a href="#/numbers?m=read&r=${rangeKey}" class="${mode === 'read' ? 'on' : ''}">Lire</a>
        <a href="#/numbers?m=listen&r=${rangeKey}" class="${mode === 'listen' ? 'on' : ''}">Écouter</a>
      </div>
      <div class="seg">
        ${[['10', '1–10'], ['100', '1–99'], ['1000', '100–999'], ['10000', '1 000+'], ['100000', '10 000+']].map(([k, l]) => `<a href="#/numbers?m=${mode}&r=${k}" class="${k === rangeKey ? 'on' : ''}">${l}</a>`).join('')}
      </div>
    </div>
    <div class="card num-card" id="numCard"></div>
    <details class="card">
      <summary><b>Les lectures spéciales à retenir</b></summary>
      <table class="mini-table">
        <tr><td>4</td><td class="jp">よん</td><td>(parfois し, mais し évoque la mort)</td></tr>
        <tr><td>7</td><td class="jp">なな</td><td>(parfois しち)</td></tr>
        <tr><td>9</td><td class="jp">きゅう</td><td>(parfois く)</td></tr>
        <tr><td>300 · 600 · 800</td><td class="jp">さんびゃく · ろっぴゃく · はっぴゃく</td><td></td></tr>
        <tr><td>3 000 · 8 000</td><td class="jp">さんぜん · はっせん</td><td></td></tr>
        <tr><td>10 000</td><td class="jp">いちまん</td><td>Le japonais compte par 10 000 (まん) !</td></tr>
      </table>
    </details>`;

  const card = $('#numCard');
  const fmtN = (n) => n.toLocaleString('fr-FR');

  function nextRead() {
    const n = rnd(); const r = numReading(n);
    card.innerHTML = `
      <p class="eyebrow">Comment se lit ce nombre ?</p>
      <div class="num-big tabnum">${fmtN(n)}</div>
      <div id="ans" class="num-ans" hidden><div class="jp ex-jp">${r.kana}</div><div class="romaji muted">${r.romaji}</div></div>
      <div class="row center" id="actions"><button class="btn primary" id="reveal">Voir la réponse <kbd>Espace</kbd></button></div>`;
    const reveal = () => {
      $('#ans').hidden = false; speak(r.kana);
      $('#actions').innerHTML = `<button class="btn bad" id="no"><kbd>1</kbd> Pas encore</button>${sayBtn(r.kana)}<button class="btn good" id="yes"><kbd>2</kbd> Je savais</button>`;
      $('#no').addEventListener('click', nextRead);
      $('#yes').addEventListener('click', () => { addXP(1); nextRead(); });
      keyHandler = (e) => { if (e.key === '1') nextRead(); if (e.key === '2') { addXP(1); nextRead(); } };
    };
    $('#reveal').addEventListener('click', reveal);
    keyHandler = (e) => { if (e.key === ' ') { e.preventDefault(); reveal(); } };
  }

  function nextListen() {
    const n = rnd(); const r = numReading(n);
    card.innerHTML = `
      <p class="eyebrow">Écoute et tape le nombre en chiffres</p>
      <button class="play-btn" data-say="${r.kana}" aria-label="Réécouter">${ICON_SOUND}<span>Réécouter</span></button>
      <form class="type-form"><input class="type-input" inputmode="numeric" autocomplete="off" placeholder="ex : 42" aria-label="Nombre entendu"><button class="btn primary">Valider</button></form>
      <div class="feedback" aria-live="polite"></div>
      <p class="muted small">Série en cours : <b class="tabnum">${streakLocal}</b></p>`;
    speak(r.kana);
    const input = $('.type-input', card); input.focus();
    let answered = false;
    $('.type-form', card).addEventListener('submit', (e) => {
      e.preventDefault();
      if (answered) { nextListen(); return; }
      const v = parseInt(input.value.replace(/\D/g, ''), 10);
      if (Number.isNaN(v)) return;
      answered = true;
      const ok = v === n;
      if (ok) { streakLocal++; addXP(1); } else streakLocal = 0;
      input.classList.add(ok ? 'correct' : 'wrong'); input.readOnly = true;
      $('.feedback', card).innerHTML = `<div class="fb ${ok ? 'ok' : 'ko'}"><b>${ok ? 'Correct !' : `C'était ${fmtN(n)}`}</b> <span class="jp">${r.kana}</span> <span class="romaji">(${r.romaji})</span></div>
        <button class="btn next-btn" type="button">Suivant <kbd>Entrée</kbd></button>`;
      $('.next-btn', card).addEventListener('click', nextListen);
      if (ok) setTimeout(() => { if (card.contains(input)) nextListen(); }, 1200);
    });
  }

  mode === 'read' ? nextRead() : nextListen();
}

/* =========================================================
   Réglages
   ========================================================= */
function renderSettings() {
  const st = S.settings;
  const hasTTS = NATIVE || 'speechSynthesis' in window;
  const nativeStatus = NATIVE ? NATIVE.ttsStatus() : null;
  const voiceNote = NATIVE
    ? (nativeStatus === 'ok' ? 'Voix japonaise Android active.'
      : nativeStatus === 'init' ? 'La voix est en cours de chargement…'
      : 'Aucune voix japonaise installée sur ce téléphone. <button class="link" id="installVoice"><u>Installer la voix japonaise</u></button> (Paramètres → Synthèse vocale → Google → Installer les données vocales → Japonais).')
    : null;
  view.innerHTML = `
    <header class="page-head"><div><p class="eyebrow">Réglages</p><h1>Personnaliser ton dojo</h1></div></header>
    <div class="card setup">
      <div class="field row space">
        <label for="romaji">Afficher le romaji dans les mots et phrases<span class="muted small block">Désactive-le dès que tu lis bien les kana.</span></label>
        <input type="checkbox" id="romaji" class="switch" ${st.romaji ? 'checked' : ''}>
      </div>
      <div class="field row space">
        <label for="furi">Lectures au-dessus des kanji dans les textes<span class="muted small block">Les petites lectures en kana (furigana) de la page Lecture.</span></label>
        <input type="checkbox" id="furi" class="switch" ${st.furigana ? 'checked' : ''}>
      </div>
      ${NATIVE && NATIVE.setReminder ? `
      <div class="field">
        <div class="row space">
          <label for="remOn">Rappel quotidien<span class="muted small block">Une notification si tu n'as pas encore étudié ce jour-là.</span></label>
          <input type="checkbox" id="remOn" class="switch" ${st.reminder.on ? 'checked' : ''}>
        </div>
        <div class="row"><span class="muted small">Heure du rappel</span>
          <input type="time" id="remTime" class="select" value="${String(st.reminder.h).padStart(2, '0')}:${String(st.reminder.m).padStart(2, '0')}"></div>
      </div>` : ''}
      ${NATIVE && NATIVE.setQuiz ? `
      <div class="field">
        <div class="row space">
          <label for="nqOn">Quiz express en notification<span class="muted small block">Une question arrive, même téléphone verrouillé : réponds avec les 3 boutons, sans ouvrir l'app. Tes réponses comptent (XP, série, cartes, carnet d'erreurs).</span></label>
          <input type="checkbox" id="nqOn" class="switch" ${st.notifQuiz.on ? 'checked' : ''}>
        </div>
        <label class="muted small">Une question toutes les…</label>
        <div class="seg" id="nqEvery">${[[1, '1 min (test)'], [30, '30 min'], [60, '1 h'], [120, '2 h'], [240, '4 h']].map(([v, l]) => `<button data-v="${v}" class="${st.notifQuiz.every === v ? 'on' : ''}">${l}</button>`).join('')}</div>
        <div class="row space"><label for="nqNight" class="small">Pause la nuit (22 h – 8 h)<span class="muted small block">Ignorée en mode test « 1 min ».</span></label>
          <input type="checkbox" id="nqNight" class="switch" ${st.notifQuiz.night ? 'checked' : ''}></div>
        <div class="row"><button class="btn" id="nqNow">Envoyer une question maintenant</button></div>
        ${NATIVE.quizInfo ? '<div id="nqDiag" class="muted small"></div>' : ''}
      </div>` : ''}
      <div class="field">
        <label for="goal">Objectif quotidien</label>
        <div class="seg" id="goalSeg">${[[20, 'Tranquille · 20 XP'], [50, 'Sérieux · 50 XP'], [100, 'Intense · 100 XP']].map(([v, l]) => `<button data-v="${v}" class="${st.goal === v ? 'on' : ''}">${l}</button>`).join('')}</div>
      </div>
      <div class="field">
        <label>Nouveaux mots par session de cartes</label>
        <div class="seg" id="newSeg">${[5, 10, 20].map((v) => `<button data-v="${v}" class="${st.newPerSession === v ? 'on' : ''}">${v}</button>`).join('')}</div>
      </div>
      <div class="field">
        <label>Thème</label>
        <div class="seg" id="themeSeg">${[['auto', 'Automatique'], ['light', 'Clair'], ['dark', 'Sombre']].map(([v, l]) => `<button data-v="${v}" class="${st.theme === v ? 'on' : ''}">${l}</button>`).join('')}</div>
      </div>
      <div class="field">
        <label for="rate">Vitesse de la voix : <b id="rateVal" class="tabnum">${st.rate.toFixed(2)}</b></label>
        <div class="row">
          <input type="range" id="rate" min="0.5" max="1.2" step="0.05" value="${st.rate}">
          <button class="btn" data-say="こんにちは。にほんごを べんきょうしましょう！">Tester la voix</button>
        </div>
        <p class="muted small">${voiceNote || (hasTTS
          ? (jaVoice ? `Voix japonaise détectée : ${esc(jaVoice.name)}` : 'Aucune voix japonaise détectée. Sous Windows : Paramètres → Heure et langue → Voix → ajouter « Japonais ». Chrome et Edge en proposent souvent une en ligne.')
          : 'Ton navigateur ne gère pas la synthèse vocale.')}</p>
      </div>
    </div>

    <div class="card setup">
      <h2 class="section-title flush">Ta progression</h2>
      <p class="muted small">Elle est enregistrée uniquement dans ce navigateur. Exporte-la pour la sauvegarder ou la transférer.</p>
      <div class="row wrap">
        <button class="btn" id="export">Exporter (.json)</button>
        <label class="btn">Importer<input type="file" id="import" accept="application/json" hidden></label>
        <button class="btn danger" id="reset">Tout réinitialiser</button>
      </div>
    </div>

    <div class="card">
      <h2 class="section-title flush">Crédits</h2>
      <p class="muted small" style="margin-top:.6rem">Ordre des traits des kanji : <b>KanjiVG</b> © Ulrich Apel et contributeurs, licence Creative Commons BY-SA 3.0 (kanjivg.tagaini.net). Les voix sont celles de ton appareil.</p>
    </div>`;

  $('#romaji').addEventListener('change', (e) => { st.romaji = e.target.checked; save(); applySettings(); });
  $('#furi').addEventListener('change', (e) => { st.furigana = e.target.checked; save(); });
  if ($('#remOn')) {
    const applyReminder = () => {
      const [h, m] = $('#remTime').value.split(':').map(Number);
      st.reminder = { on: $('#remOn').checked, h: h || 0, m: m || 0 };
      save();
      NATIVE.setReminder(st.reminder.on, st.reminder.h, st.reminder.m);
      if (st.reminder.on) toast(`Rappel programmé à ${$('#remTime').value}`);
    };
    $('#remOn').addEventListener('change', applyReminder);
    $('#remTime').addEventListener('change', applyReminder);
  }
  if ($('#nqOn')) {
    const applyQuiz = () => {
      save(); pushNotifPool();
      const q = st.notifQuiz;
      NATIVE.setQuiz(q.on, q.every, q.night);
      if (q.on) toast(q.every === 1 ? 'Quiz activé : une question chaque minute (test)' : 'Quiz express activé');
    };
    $('#nqOn').addEventListener('change', (e) => { st.notifQuiz.on = e.target.checked; applyQuiz(); });
    $('#nqNight').addEventListener('change', (e) => { st.notifQuiz.night = e.target.checked; applyQuiz(); });
    $$('#nqEvery button').forEach((b) => b.addEventListener('click', () => {
      st.notifQuiz.every = +b.dataset.v;
      $$('#nqEvery button').forEach((x) => x.classList.toggle('on', x === b));
      applyQuiz();
    }));
    $('#nqNow').addEventListener('click', () => { pushNotifPool(); NATIVE.quizNow(); toast('Question envoyée — regarde tes notifications'); setTimeout(showQuizDiag, 500); });
    showQuizDiag();
  }
  const seg = (id, key, cast) => $$(`#${id} button`).forEach((b) => b.addEventListener('click', () => {
    st[key] = cast(b.dataset.v); save(); applySettings(); updateSideStats();
    $$(`#${id} button`).forEach((x) => x.classList.toggle('on', x === b));
  }));
  seg('goalSeg', 'goal', Number);
  seg('newSeg', 'newPerSession', Number);
  seg('themeSeg', 'theme', String);
  $('#rate').addEventListener('input', (e) => { st.rate = parseFloat(e.target.value); $('#rateVal').textContent = st.rate.toFixed(2); save(); });

  if ($('#installVoice')) $('#installVoice').addEventListener('click', () => NATIVE.installVoice());
  $('#export').addEventListener('click', () => {
    if (NATIVE) { NATIVE.share(`nihongo-dojo-${todayStr()}.json`, JSON.stringify(S)); return; }
    const name = `nihongo-dojo-${todayStr()}.json`;
    try {
      const file = new File([JSON.stringify(S, null, 2)], name, { type: 'application/json' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: name }).catch(() => {}); return; }
    } catch (e) { /* partage de fichiers indisponible : téléchargement classique */ }
    const blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `nihongo-dojo-${todayStr()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  });
  $('#import').addEventListener('change', async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (typeof data !== 'object' || data === null || !('xp' in data)) throw new Error('format');
      localStorage.setItem(STORE_KEY, JSON.stringify(data));
      S = loadState(); applySettings(); toast('Progression importée ✓'); router();
    } catch (err) { toast('Fichier invalide'); }
  });
  $('#reset').addEventListener('click', () => {
    if (!confirm('Effacer toute ta progression ? Cette action est définitive.')) return;
    S = defaultState(); save(); applySettings();
    if (NATIVE && NATIVE.setReminder) NATIVE.setReminder(false, 19, 0);
    if (NATIVE && NATIVE.setQuiz) NATIVE.setQuiz(false, 1, true);
    toast('Progression réinitialisée'); router();
  });
}

/* =========================================================
   Clips : feed vertical façon TikTok de petites scènes animées et doublées
   ========================================================= */
const CLIP_SUBS = { both: 'JP + FR', jp: 'JP', none: 'Aucun' };
const clipPlainKanji = (s) => s.replace(RUBY_RE, '$1');
const clipLineText = (l) => l.toks.map((t) => clipPlainKanji(t.s)).join('');
const clipPitch = (who) => PITCH[(MANGA_CAST[who] || {}).voice] || 1;
const clipName = (c, who) => `${c.cast.some((x) => x[0] === who) ? '' : '📞 '}${(c.roles && c.roles[who]) || (MANGA_CAST[who] || {}).name || who}`;
const CLIP_HANDLE = { yuki: 'yuki', ken: 'ken', sensei: 'tanaka.sensei', mama: 'maman.de.yuki', staff: 'staff', tama: 'tama.le.chat' };
const clipHandle = (c) => c.cast.map((x) => `@${(c.roles && c.roles[x[0]]) ? c.roles[x[0]].replace(/^(Le |La |L’)/, '').toLowerCase().replace(/\s+/g, '.') : CLIP_HANDLE[x[0]]}`).join(' · ');
const isPunct = (s) => /^[、。！？…「」・ー\s!?]+$/.test(s);
const moraCount = (s) => rubyPlain(s).replace(/[、。！？…「」\s!?]/g, '').replace(/[ゃゅょャュョァィゥェォ]/g, '').length;
const playClipAudio = (c) => speakSequence(c.lines.map((l) => [(MANGA_CAST[l[0]] || {}).voice || 'N', clipLineText(l)]));
function qClip(c) {
  const [q, opts, a] = c.q;
  const { options, answer } = shuffleFixed(opts, a);
  return {
    mk: `cl:${c.id}`, section: 'listen', label: `動画 Clip · ${esc(c.title)}`,
    prompt: `<div class="listen-box"><button class="play-btn" data-clip="${c.id}">${ICON_SOUND}<span>Écouter la scène</span></button>
      <p class="muted small">${esc(q)}</p></div>`,
    onShow: () => playClipAudio(c),
    options: options.map(esc), answer,
    onResult: (ok) => { S.clips[c.id] = { ...(S.clips[c.id] || {}), seen: true, ok: ok || (S.clips[c.id] || {}).ok }; save(); },
    reveal: `Réponse : <b>${esc(opts[a])}</b><details class="transcript"><summary>Voir la transcription</summary><ol>${c.lines.map((l) => `<li><span><b class="small">${esc(clipName(c, l[0]))}</b><br><span class="jp">${rubyHTML(l.toks.map((t) => t.s).join(''))}</span><br><span class="muted small">${esc(l[2])}</span></span></li>`).join('')}</ol></details>`,
    review: `${esc(c.title)} : ${esc(q)} → ${esc(opts[a])}`,
  };
}

/* Voix d'une réplique, avec événements début/fin (Android : speakId, navigateur : SpeechSynthesis) */
let clipTts = null; // { id, start(), done() }
window.__ttsEvent = (kind, id) => { if (clipTts && clipTts.id === id && clipTts[kind]) clipTts[kind](); };
function clipSpeak(text, pitch, rate, id) {
  if (NATIVE && NATIVE.speakId) { NATIVE.speakId(text, rate, pitch, id); return true; }
  if (NATIVE) { NATIVE.speak(text, rate); return false; }
  if (!('speechSynthesis' in window)) return false;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'ja-JP'; if (jaVoice) u.voice = jaVoice;
  u.rate = rate; u.pitch = pitch;
  u.onstart = () => window.__ttsEvent('start', id);
  u.onend = () => window.__ttsEvent('done', id);
  u.onerror = () => window.__ttsEvent('done', id);
  speechSynthesis.speak(u);
  return true;
}

function clipSceneSVG(c, uid) {
  return `<svg viewBox="0 0 300 200" class="clip-art" aria-hidden="true">${mBackground(c.bg, uid)}
    <g class="fxb">${mFxBack(c.fx)}</g>
    ${c.cast.map(([who, x, expr, prop, pose], k) => `<g class="who" data-k="${k}">${mChar(who, x, expr, prop, pose)}</g>`).join('')}
    <g class="fxf">${mFxFront(c.fx)}</g></svg>`;
}

function clipOrder(tab) {
  if (tab !== 'fy') return CLIPS.filter((c) => c.level === tab);
  const tl = targetLevel() || 'N1';
  const ti = LEVEL_IDS.indexOf(tl);
  const rank = (c) => {
    const li = LEVEL_IDS.indexOf(c.level), seen = (S.clips[c.id] || {}).seen;
    const base = li === ti ? 0 : li < ti ? 1 : 2;
    return (seen ? 3 : 0) + base + Math.random() * 0.9;
  };
  return CLIPS.filter((c) => LEVEL_IDS.indexOf(c.level) <= ti + 1).map((c) => [rank(c), c]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
}

function renderClips(arg, params) {
  const tab = LEVEL_IDS.includes(params.get('lvl')) ? params.get('lvl') : 'fy';
  let list = clipOrder(tab);
  const first = CLIPS.find((c) => c.id === arg);
  if (first) list = [first, ...list.filter((c) => c !== first)];
  const st = S.settings;
  document.body.classList.add('clips-on');
  view.innerHTML = `
    <div class="clips" id="clips">
      <div class="clips-top">
        <a class="clips-x" href="#/practice" aria-label="Fermer">✕</a>
        <nav class="clips-tabs">${[['fy', 'Pour toi'], ...LEVEL_IDS.filter((id) => CLIPS.some((c) => c.level === id)).map((id) => [id, id])].map(([id, l]) =>
          `<a href="#/clips${id === 'fy' ? '' : `?lvl=${id}`}" class="${tab === id ? 'on' : ''}">${l}</a>`).join('')}</nav>
      </div>
      <div class="clips-feed" id="feed">
        ${list.map((c, i) => `
        <section class="clip" data-i="${i}" data-id="${c.id}">
          <div class="clip-stage">
            <div class="clip-screen">${clipSceneSVG(c, `cl${i}`)}<div class="clip-sfx"></div><div class="clip-paused" hidden>▶</div><div class="clip-heart"></div></div>
          </div>
          <div class="clip-subs"><div class="clip-who"></div><div class="clip-jp jp"></div><div class="clip-fr"></div></div>
          <div class="clip-meta">
            <div class="clip-bars">${c.lines.map(() => '<i><b></b></i>').join('')}</div>
            <b>${esc(clipHandle(c))}</b>
            <span>${esc(c.title)} <span class="clip-tag">${esc(c.tag)}</span> <span class="clip-lv">${c.level}</span></span>
          </div>
          <div class="clip-rail">
            <button data-act="like" class="${S.clipLikes[c.id] ? 'on' : ''}" aria-label="J’aime"><span>♥</span><small>J’aime</small></button>
            <button data-act="slow" aria-label="Ralentir"><span>🐢</span><small>Lent</small></button>
            <button data-act="subs" aria-label="Sous-titres"><span class="jp">字</span><small class="subs-l">${CLIP_SUBS[st.clipSubs]}</small></button>
            <button data-act="replay" aria-label="Rejouer"><span>↻</span><small>Rejouer</small></button>
            <button data-act="quiz" aria-label="Question"><span>?</span><small>Quiz</small></button>
          </div>
          <div class="clip-pop" hidden></div>
          <div class="clip-quiz" hidden></div>
        </section>`).join('')}
        <section class="clip clip-end">
          <div class="clip-end-in">
            <div class="jp" style="font-size:3rem">お疲れさま！</div>
            <p>Tu as vu tous les clips de ce fil.</p>
            <p class="muted" id="clipScore"></p>
            <div class="row wrap" style="justify-content:center">
              <a class="btn primary" href="#/clips${tab === 'fy' ? '' : `?lvl=${tab}`}">Recommencer</a>
              <a class="btn" href="#/practice">Autres exercices</a>
            </div>
          </div>
        </section>
      </div>
      ${st.clipHint ? '' : '<div class="clips-hint" id="clipHint"><span>☝️</span>Glisse vers le haut pour la vidéo suivante<br><small>Touche l’image : pause · double-touche : j’aime · touche un mot : traduction</small></div>'}
    </div>`;

  const feed = $('#feed');
  const sections = $$('.clip[data-id]', feed);
  let current = null; // lecteur actif
  const players = sections.map((sec, i) => clipPlayer(sec, list[i]));
  const hint = $('#clipHint');
  if (hint) hint.addEventListener('click', () => { hint.remove(); st.clipHint = true; save(); });

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting || e.intersectionRatio < 0.6) return;
      const i = +e.target.dataset.i;
      const p = Number.isNaN(i) ? null : players[i];
      if (current && current !== p) current.stop();
      current = p;
      if (p) p.start();
      else {
        const done = list.filter((c) => (S.clips[c.id] || {}).ok).length;
        $('#clipScore').textContent = `${done} / ${list.length} questions réussies dans ce fil.`;
      }
      if (hint && i > 0) { hint.remove(); st.clipHint = true; save(); }
    });
  }, { root: feed, threshold: [0.6] });
  [...sections, $('.clip-end', feed)].forEach((s) => io.observe(s));

  const go = (d) => {
    const all = $$('.clip', feed);
    const idx = Math.round(feed.scrollTop / feed.clientHeight);
    const to = Math.max(0, Math.min(all.length - 1, idx + d));
    feed.scrollTo({ top: to * feed.clientHeight, behavior: 'smooth' });
  };
  feed.addEventListener('clipnext', () => go(1));
  keyHandler = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'j') { e.preventDefault(); go(1); }
    else if (e.key === 'ArrowUp' || e.key === 'k') { e.preventDefault(); go(-1); }
    else if (e.key === ' ' && current) { e.preventDefault(); current.toggle(); }
    else if (e.key === 'Escape') location.hash = '#/practice';
  };
  routeCleanup = () => {
    io.disconnect();
    if (current) current.stop();
    clipTts = null;
    document.body.classList.remove('clips-on');
  };
}

/* Un clip : lecture réplique par réplique, bouche animée, karaoké, mots touchables, question finale */
function clipPlayer(sec, c) {
  const st = S.settings;
  const svg = $('svg', sec);
  const jpEl = $('.clip-jp', sec), frEl = $('.clip-fr', sec), whoEl = $('.clip-who', sec);
  const bars = $$('.clip-bars i', sec);
  const pausedEl = $('.clip-paused', sec), sfxEl = $('.clip-sfx', sec), pop = $('.clip-pop', sec), quiz = $('.clip-quiz', sec);
  const exprNow = c.cast.map((x) => x[2] || 'n');
  let line = 0, playing = false, timers = [], seq = 0, slow = false, finished = false;

  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
  const clearTimers = () => { timers.forEach(clearTimeout); timers.forEach(clearInterval); timers = []; };
  const charG = (k) => $(`.who[data-k="${k}"]`, svg);
  const drawChar = (k, expr) => { const [who, x, , prop, pose] = c.cast[k]; charG(k).innerHTML = mChar(who, x, expr, prop, pose); };
  const subsMode = () => st.clipSubs;
  const applySubs = () => {
    sec.classList.toggle('subs-jp', subsMode() === 'jp');
    sec.classList.toggle('subs-none', subsMode() === 'none' && !finished);
  };
  applySubs();

  function showLine(i) {
    const l = c.lines[i];
    whoEl.textContent = clipName(c, l[0]);
    jpEl.innerHTML = l.toks.map((t, k) => (isPunct(t.s) ? `<span class="tk p" data-k="${k}">${esc(t.s)}</span>`
      : `<span class="tk${t.g ? ' g' : ''}" data-k="${k}">${rubyHTML(t.s)}</span>`)).join('');
    frEl.textContent = l[2];
  }
  function setBars(i, ms) {
    bars.forEach((b, k) => {
      const fill = b.firstChild;
      fill.style.transition = 'none';
      fill.style.width = k < i ? '100%' : '0%';
    });
    if (bars[i] && ms) { const f = bars[i].firstChild; void f.offsetWidth; f.style.transition = `width ${ms}ms linear`; f.style.width = '100%'; }
  }
  function applyFx(opt) {
    if (!opt) return;
    if (opt.fx) { $('.fxb', svg).innerHTML = mFxBack(opt.fx); $('.fxf', svg).innerHTML = mFxFront(opt.fx); }
    if (opt.sfx) { sfxEl.textContent = opt.sfx; sfxEl.classList.remove('pop'); void sfxEl.offsetWidth; sfxEl.classList.add('pop'); }
  }

  function playLine(i) {
    clearTimers();
    if (i >= c.lines.length) { finish(); return; }
    line = i;
    const l = c.lines[i];
    const [who, , , expr, opt] = l;
    const k = c.cast.findIndex((x) => x[0] === who);
    showLine(i);
    applyFx(opt);
    const rate = st.rate * (slow ? 0.7 : 1);
    const toks = l.toks.map((t) => (isPunct(t.s) ? 1.6 : Math.max(1, moraCount(t.s))));
    const total = toks.reduce((a, b) => a + b, 0);
    const est = Math.round((total * 125 + 350) / rate);
    const id = `cl${++seq}`;
    let started = false, ended = false;
    const tkEls = $$('.tk', jpEl);

    const begin = () => {
      if (started || ended) return;
      started = true;
      setBars(i, est);
      if (k >= 0) {
        charG(k).classList.add('speaking');
        const talky = !expr || expr === 'talk' || expr === 'n';
        if (talky) {
          let open = false;
          timers.push(setInterval(() => { open = !open; drawChar(k, open ? 'talk' : 'n'); }, 150));
        } else drawChar(k, expr);
      }
      let acc = 0;
      toks.forEach((w, n) => { later(() => { tkEls.forEach((el, m) => el.classList.toggle('on', m === n)); for (let m = 0; m < n; m++) tkEls[m].classList.add('done'); }, (acc / total) * est); acc += w; });
      later(end, est * 1.6 + 2500); // sécurité si la fin de la voix n'arrive jamais
    };
    const end = () => {
      if (ended) return;
      if (!started) begin();
      ended = true;
      clearTimers();
      clipTts = null;
      tkEls.forEach((el) => { el.classList.remove('on'); el.classList.add('done'); });
      setBars(i + 1, 0);
      if (k >= 0) {
        charG(k).classList.remove('speaking');
        exprNow[k] = (!expr || expr === 'talk') ? (c.cast[k][2] || 'n') : expr;
        drawChar(k, exprNow[k]);
      }
      later(() => { if (playing) playLine(i + 1); }, slow ? 900 : 600);
    };
    clipTts = { id, start: begin, done: end };
    const voiced = clipSpeak(clipLineText(l), clipPitch(who), rate, id);
    if (!voiced) { begin(); later(end, est + 300); } else later(begin, 1200); // pas d'événement de début : on démarre quand même
  }

  function finish() {
    playing = false;
    finished = true;
    applySubs();
    setBars(c.lines.length, 0);
    S.clips[c.id] = { ...(S.clips[c.id] || {}), seen: true };
    save();
    showQuiz();
  }

  function showQuiz() {
    const [q, opts, a] = c.q;
    const { options, answer } = shuffleFixed(opts, a);
    quiz.hidden = false;
    quiz.innerHTML = `<p class="clip-q-l">Question</p><p class="clip-q">${esc(q)}</p>
      <div class="clip-opts">${options.map((o, n) => `<button class="clip-opt" data-n="${n}">${esc(o)}</button>`).join('')}</div>`;
    $$('.clip-opt', quiz).forEach((b) => b.addEventListener('click', (e) => {
      e.stopPropagation();
      const ok = +b.dataset.n === answer;
      $$('.clip-opt', quiz).forEach((x, n) => { x.disabled = true; x.classList.toggle('right', n === answer); });
      if (!ok) b.classList.add('wrong');
      const rec = S.clips[c.id] || {};
      const firstWin = ok && !rec.ok;
      S.clips[c.id] = { ...rec, seen: true, ok: rec.ok || ok };
      if (ok) { resolveMistake(`cl:${c.id}`); addXP(firstWin ? 5 : 1); } else addMistake(`cl:${c.id}`);
      save();
      if (navigator.vibrate) navigator.vibrate(ok ? 12 : [30, 50, 30]);
      quiz.insertAdjacentHTML('beforeend', `
        <p class="clip-res ${ok ? 'ok' : 'ko'}">${ok ? `✓ 正解！ ${firstWin ? '+5 XP' : '+1 XP'}` : `✗ C’était : ${esc(opts[a])}`}</p>
        <details class="clip-tr"><summary>Transcription et traduction</summary>${c.lines.map((l) => `<p><b>${esc(clipName(c, l[0]))}</b> <span class="jp">${rubyHTML(l.toks.map((t) => t.s).join(''))}</span><br><span class="muted">${esc(l[2])}</span></p>`).join('')}</details>
        <div class="clip-q-btns"><button class="btn" data-q="again">↻ Revoir</button><button class="btn primary" data-q="next">Suivant ↓</button></div>`);
      $('[data-q="again"]', quiz).addEventListener('click', (ev) => { ev.stopPropagation(); restart(); });
      $('[data-q="next"]', quiz).addEventListener('click', (ev) => { ev.stopPropagation(); sec.parentNode.dispatchEvent(new Event('clipnext')); });
    }));
  }

  function restart() {
    stop();
    quiz.hidden = true; quiz.innerHTML = '';
    finished = false; applySubs();
    c.cast.forEach((x, k) => { exprNow[k] = x[2] || 'n'; drawChar(k, exprNow[k]); });
    $('.fxb', svg).innerHTML = mFxBack(c.fx); $('.fxf', svg).innerHTML = mFxFront(c.fx);
    start();
  }
  function start() {
    closePop();
    if (finished) { if (quiz.hidden) showQuiz(); return; }
    if (playing) return;
    playing = true; pausedEl.hidden = true;
    playLine(line);
  }
  function stop() {
    playing = false;
    clearTimers();
    clipTts = null;
    stopSpeech();
    $$('.who.speaking', svg).forEach((g) => g.classList.remove('speaking'));
    c.cast.forEach((x, k) => drawChar(k, exprNow[k]));
  }
  function pause() { if (!playing) return; stop(); pausedEl.hidden = false; }
  function toggle() { if (finished) return; if (playing) pause(); else start(); }

  /* Toucher l'image : pause ; double-toucher : j'aime */
  let lastTap = 0, tapT = null;
  $('.clip-stage', sec).addEventListener('click', () => {
    const now = Date.now();
    if (now - lastTap < 300) { clearTimeout(tapT); lastTap = 0; like(true); return; }
    lastTap = now;
    tapT = setTimeout(() => { if (pop.hidden) toggle(); else closePop(); }, 280);
  });
  function like(force) {
    const on = force ? true : !S.clipLikes[c.id];
    if (on) S.clipLikes[c.id] = true; else delete S.clipLikes[c.id];
    save();
    $('[data-act="like"]', sec).classList.toggle('on', on);
    if (force) { const h = $('.clip-heart', sec); h.classList.remove('go'); void h.offsetWidth; h.classList.add('go'); }
  }

  /* Rail d'actions */
  $('.clip-rail', sec).addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const act = b.dataset.act;
    if (act === 'like') like(false);
    else if (act === 'slow') { slow = !slow; b.classList.toggle('on', slow); toast(slow ? '🐢 Voix ralentie' : 'Vitesse normale'); if (playing) playLine(line); }
    else if (act === 'subs') {
      st.clipSubs = { both: 'jp', jp: 'none', none: 'both' }[st.clipSubs] || 'both'; save();
      $$('.subs-l').forEach((x) => { x.textContent = CLIP_SUBS[st.clipSubs]; });
      $$('.clip').forEach((s) => { s.classList.toggle('subs-jp', st.clipSubs === 'jp'); if (!s.querySelector('.clip-quiz:not([hidden])')) s.classList.toggle('subs-none', st.clipSubs === 'none'); });
      toast(st.clipSubs === 'none' ? 'Sans sous-titres : écoute seulement !' : `Sous-titres : ${CLIP_SUBS[st.clipSubs]}`);
    } else if (act === 'replay') restart();
    else if (act === 'quiz') { stop(); finished = true; applySubs(); if (quiz.hidden) showQuiz(); }
  });

  /* Toucher un mot : lecture, traduction, ajout aux cartes */
  let wasPlaying = false;
  function closePop() { if (pop.hidden) return; pop.hidden = true; if (wasPlaying && !finished) start(); wasPlaying = false; }
  jpEl.addEventListener('click', (e) => {
    const el = e.target.closest('.tk:not(.p)'); if (!el) return;
    e.stopPropagation();
    const t = c.lines[line].toks[+el.dataset.k];
    if (!t) return;
    wasPlaying = wasPlaying || playing;
    if (playing) { stop(); pausedEl.hidden = true; }
    const plainK = clipPlainKanji(t.s).replace(/[、。！？…]/g, ''), reading = rubyPlain(t.s).replace(/[、。！？…]/g, '');
    const v = VOCAB.find((x) => x.jp === plainK || (x.kana === reading && x.jp === x.kana) || x.jp === reading);
    pop.hidden = false;
    pop.innerHTML = `<button class="clip-pop-x" aria-label="Fermer">✕</button>
      <div class="clip-pop-w jp">${rubyHTML(t.s)}</div>
      ${reading !== plainK ? `<div class="clip-pop-r jp">${esc(reading)}</div>` : ''}
      <div class="clip-pop-g">${t.g ? esc(t.g) : '<span class="muted">particule / ponctuation</span>'}</div>
      <div class="row wrap">
        <button class="btn small" data-w="say">🔊 Écouter</button>
        ${v ? (S.vocab[v.id] ? '<span class="tag">Déjà dans tes cartes</span>' : '<button class="btn small primary" data-w="add">＋ Ajouter aux cartes</button>') : ''}
      </div>`;
    $('.clip-pop-x', pop).addEventListener('click', (ev) => { ev.stopPropagation(); closePop(); });
    $('[data-w="say"]', pop).addEventListener('click', (ev) => { ev.stopPropagation(); speak(reading); });
    const add = $('[data-w="add"]', pop);
    if (add) add.addEventListener('click', (ev) => { ev.stopPropagation(); S.vocab[v.id] = { box: 0, due: todayStr() }; save(); add.outerHTML = '<span class="tag">Ajouté ✓</span>'; toast(`${v.jp} ajouté à tes cartes`); });
  });
  pop.addEventListener('click', (e) => e.stopPropagation());
  $('.clip-subs', sec).addEventListener('click', (e) => { if (!e.target.closest('.tk')) closePop(); });

  return { start, stop, toggle };
}

/* =========================================================
   Quiz express en notification (Android)
   L'app prépare des questions à 3 choix ; le téléphone les pose
   dans les notifications et garde les réponses jusqu'au retour dans l'app.
   ========================================================= */
const shortFr = (fr) => fr.split(/\s*[,;/(]\s*/)[0].trim() || fr;
function notifQuestion(kind, item, lv) {
  const three = (correct, pool) => makeOptions(correct, pool, 3);
  const jpOf = (v) => (v.jp === v.kana ? v.jp : `${v.jp}（${v.kana}）`);
  if (kind === 'meaning' || kind === 'say') {
    const v = item;
    const same = VOCAB.filter((x) => x.cat === v.cat && x.id !== v.id);
    const near = same.length >= 2 ? same : VOCAB.filter((x) => x.level === v.level && x.id !== v.id);
    if (kind === 'meaning') {
      const { options, answer } = three(shortFr(v.fr), near.map((x) => shortFr(x.fr)));
      return { k: `v:${v.id}`, l: 'Que veut dire ce mot ?', q: jpOf(v), o: options, a: answer, x: `${jpOf(v)} = ${v.fr}`, lv };
    }
    const { options, answer } = three(v.kana, near.map((x) => x.kana));
    return { k: `v:${v.id}`, l: 'Comment dit-on en japonais ?', q: `« ${v.fr} »`, o: options, a: answer, x: `${v.fr} = ${jpOf(v)}`, lv };
  }
  if (kind === 'reading') {
    const v = item;
    const pool = VOCAB.filter((w) => w.jp !== w.kana && w.level === v.level && w.id !== v.id).map((w) => w.kana);
    const { options, answer } = three(v.kana, pool);
    return { k: `r:${v.id}`, l: 'Comment se lit ce mot ?', q: v.jp, o: options, a: answer, x: `${v.jp} se lit ${v.kana} (${v.fr})`, lv };
  }
  const k = item; // kanji
  const { options, answer } = three(shortFr(k.fr), KANJI.filter((x) => x.level === k.level && x.k !== k.k).map((x) => shortFr(x.fr)));
  return { k: `k:${k.k}`, l: 'Que signifie ce kanji ?', q: k.k, o: options, a: answer,
    x: `${k.k} = ${k.fr} · ex : ${k.ex[0][0]}（${k.ex[0][1]}） ${k.ex[0][2]}`, lv };
}
function pushNotifPool() {
  if (!NATIVE || !NATIVE.setQuizPool) return;
  const lv = targetLevel() || 'N1';
  const upTo = LEVEL_IDS.slice(0, LEVEL_IDS.indexOf(lv) + 1);
  const t = todayStr();
  // Priorité : erreurs et mots à réviser, puis mots déjà vus, puis nouveaux mots du niveau visé
  const rank = (v) => (S.mistakes[`v:${v.id}`] || S.mistakes[`r:${v.id}`] ? 0 : (S.vocab[v.id] && S.vocab[v.id].due <= t) ? 1
    : S.vocab[v.id] ? 2 : v.level === lv ? 3 : 4) + Math.random();
  const words = VOCAB.filter((v) => upTo.includes(v.level)).map((v) => [rank(v), v]).sort((a, b) => a[0] - b[0]).slice(0, 70).map((x) => x[1]);
  const kanji = sample(KANJI.filter((k) => upTo.includes(k.level) && k.ex && k.ex[0]), 20);
  const qs = [];
  words.forEach((v, i) => {
    const kind = v.jp !== v.kana && i % 4 === 1 ? 'reading' : i % 4 === 3 ? 'say' : 'meaning';
    qs.push(notifQuestion(kind, v, v.level));
  });
  kanji.forEach((k) => qs.push(notifQuestion('kanji', k, k.level)));
  try { NATIVE.setQuizPool(JSON.stringify(shuffle(qs).filter((q) => q.o.length === 3))); } catch (e) { /* pas grave */ }
}
/* Diagnostic du quiz (Réglages) : dernière question envoyée et réglages Android qui l'empêchent de s'afficher */
function showQuizDiag() {
  const box = $('#nqDiag');
  if (!box || !NATIVE.quizInfo) return;
  let i = {};
  try { i = JSON.parse(NATIVE.quizInfo()); } catch (e) { return; }
  const ago = (ms) => {
    if (!ms) return 'jamais';
    const m = Math.round((Date.now() - ms) / 60000);
    return m < 1 ? "à l'instant" : m < 60 ? `il y a ${m} min` : `il y a ${Math.round(m / 60)} h`;
  };
  const line = (ok, txt, btn) => `<li>${ok ? '✅' : '⚠️'} ${txt}${!ok && btn ? ` ${btn}` : ''}</li>`;
  box.innerHTML = `<ul class="plain-list" style="margin:.5rem 0 0;padding:0;list-style:none;display:grid;gap:.35rem">
    <li>🕒 Dernière question envoyée : <b>${ago(i.lastAsk)}</b></li>
    ${line(i.notif, i.notif ? 'Notifications autorisées' : 'Notifications bloquées', '<button class="btn small" id="nqNotif">Autoriser</button>')}
    ${line(i.popup, i.popup ? 'Affichage en pop-up activé' : 'Pop-up désactivé pour le quiz', '<button class="btn small" id="nqNotif2">Réglages</button>')}
    ${line(i.battery, i.battery ? "Pas de mise en veille de l'app" : "Android peut endormir l'app (questions en retard ou bloquées, écran éteint)", '<button class="btn small" id="nqBat">Corriger</button>')}
  </ul>`;
  ['#nqNotif', '#nqNotif2'].forEach((s) => { if ($(s)) $(s).addEventListener('click', () => NATIVE.openNotifSettings()); });
  if ($('#nqBat')) $('#nqBat').addEventListener('click', () => NATIVE.askBatteryExemption());
}
/* Reprend les réponses données depuis les notifications */
window.syncNotifQuiz = function syncNotifQuiz() {
  if (!NATIVE || !NATIVE.takeQuizResults) return;
  showQuizDiag(); // retour dans l'app depuis les réglages Android : on rafraîchit
  let res = [];
  try { res = JSON.parse(NATIVE.takeQuizResults()) || []; } catch (e) { return; }
  if (!res.length) return;
  const t = todayStr();
  let good = 0;
  res.forEach((r) => {
    const cut = r.k.indexOf(':');
    const type = r.k.slice(0, cut), id = r.k.slice(cut + 1);
    if (type === 'v' || type === 'r') {
      const rec = S.vocab[id] || { box: 0, due: t };
      if (r.ok) { if (rec.due <= t) { rec.box = Math.min(rec.box + 1, INTERVALS.length - 1); rec.due = addDays(INTERVALS[rec.box]); } }
      else { rec.box = 0; rec.due = t; }
      S.vocab[id] = rec;
    } else if (type === 'k') recordStat(S.kanji, id, r.ok);
    if (r.ok) { good++; resolveMistake(r.k); } else addMistake(r.k);
    // XP et série comptés au jour de la réponse
    if (r.ok) S.history[r.d] = (S.history[r.d] || 0) + 1;
    if (!S.streak.last || r.d > S.streak.last) {
      const prev = new Date(r.d + 'T12:00:00'); prev.setDate(prev.getDate() - 1);
      S.streak.count = S.streak.last === fmtDate(prev) ? S.streak.count + 1 : 1;
      S.streak.last = r.d;
    }
  });
  const goodToday = res.filter((r) => r.ok && r.d === t).length;
  S.xp += good;
  if (goodToday) { if (S.daily.date !== t) S.daily = { date: t, xp: 0 }; S.daily.xp += goodToday; }
  S.bestStreak = Math.max(S.bestStreak || 0, S.streak.count);
  save();
  updateSideStats(true);
  toast(`📱 Quiz express : ${good} / ${res.length} bonnes réponses (+${good} XP)`);
  pushNotifPool();
  const route = location.hash.replace(/^#\/?/, '').split(/[/?]/)[0];
  if (['', 'stats', 'review', 'jlpt'].includes(route)) router();
};

/* =========================================================
   Démarrage
   ========================================================= */
applySettings();
router();
if (NATIVE && NATIVE.setQuizPool) { window.syncNotifQuiz(); pushNotifPool(); }

/* Mode hors ligne (web app installée sur iPhone / ordinateur) */
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !NATIVE) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
