'use strict';
const VERSION = '5.1.14.0001';   // set by the build: big version . small version . code build . picture build
// is version a newer than version b? Compared part by part as numbers
const verNewer = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d > 0; } return false; };
// ================= helpers
const $ = (s, r = document) => r.querySelector(s);
function el(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const k in attrs) {
    const v = attrs[k];
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k === 'style') e.style.cssText = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v);
  }
  for (const c of kids.flat()) { if (c == null || c === false) continue; e.append(c.nodeType ? c : document.createTextNode(c)); }
  return e;
}
const SVGNS = 'http://www.w3.org/2000/svg';
function sv(tag, attrs = {}, ...kids) {
  const e = document.createElementNS(SVGNS, tag);
  for (const k in attrs) {
    const v = attrs[k];
    if (v == null || v === false) continue;
    if (k === 'text') e.textContent = v;
    else if (k === 'style') e.style.cssText = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v);
  }
  for (const c of kids.flat()) if (c) e.append(c);
  return e;
}
const PHONE = Math.min(screen.width, screen.height) < 600;
if (PHONE) document.documentElement.classList.add('phone');
const RI = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const sample = (a, n) => shuffle(a.slice()).slice(0, n);
const PAL = ['#ff6b6b', '#ffa94d', '#fcc419', '#51cf66', '#339af0', '#9775fa', '#f783ac', '#20c997', '#ff922b', '#5c7cfa', '#e599f7', '#94d82d'];
const App = { games: [], cur: null, player: -1, parent: false };
// keys starting g_ are shared; everything else belongs to the current player
const store = {
  key(k) { return 'pb5_' + (k.startsWith('g_') ? k : 'u' + App.player + '_' + k); },
  get(k, d) { try { const v = localStorage.getItem(this.key(k)); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(this.key(k), JSON.stringify(v)); } catch (e) { } }
};
function svgPt(svg, e) { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
function tap(node, fn) { node.addEventListener('pointerdown', e => { e.preventDefault(); fn(e); }); node.style.cursor = 'pointer'; return node; }
function fracG(x, y, n, d, fs = 26, fill = '#222') {
  return sv('g', {},
    sv('text', { x, y: y - fs * 0.22, 'text-anchor': 'middle', 'font-size': fs, 'font-weight': 800, fill, text: n }),
    sv('line', { x1: x - fs * 0.55, x2: x + fs * 0.55, y1: y, y2: y, stroke: fill, 'stroke-width': Math.max(2, fs / 10), 'stroke-linecap': 'round' }),
    sv('text', { x, y: y + fs * 0.92, 'text-anchor': 'middle', 'font-size': fs, 'font-weight': 800, fill, text: d }));
}
function shakeEl(node) { node.classList.remove('shake'); void node.getBoundingClientRect(); node.classList.add('shake'); }
const median = a => { if (!a || !a.length) return 0; const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
function mulberry(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// in the single-file copy every picture is carried inside the page itself
const pic = p => (window.__INLINE && window.__INLINE[p]) || p;
const icon = n => pic('assets/icons/' + n + '.webp');
const avatarSrc = a => a && a !== 'guest' ? pic('assets/avatars/' + a + '.webp') : icon('guest');
const AVATARS = Array.from({ length: 30 }, (_, i) => 'h' + String(i).padStart(2, '0'));

// ================= feedback and voice
let toastT = 0;
function toast(msg, ok = true) {
  const t = $('#toast'); t.textContent = msg; t.className = ok ? '' : 'bad'; t.style.opacity = 1;
  clearTimeout(toastT); toastT = setTimeout(() => t.style.opacity = 0, 2000);
}
function confetti() {
  const c = $('#confetti'), em = ['7', '+', 'x', '=', '3', '×', 'A', '9', '?', '½'], col = ['#ff8a65', '#4dd9c0', '#ffd24a', '#a79bff', '#ff6f91', '#5ec8ff'];
  for (let i = 0; i < 26; i++) {
    const s = el('span', { style: `left:${Math.random() * 100}%;animation-delay:${Math.random() * 0.5}s;font-size:${18 + Math.random() * 16}px;font-weight:900;color:#1f2a44;background:${pick(col)};border-radius:10px;padding:2px 9px;border:2px solid #1f2a44` }, pick(em));
    c.append(s); setTimeout(() => s.remove(), 2600);
  }
}
const CHEERS = ['Brilliant!', 'You did it!', 'Super work!', 'Amazing!', 'Fantastic!', 'Great thinking!'];
function speak(text) {
  try {
    if (!window.speechSynthesis || CFG().mute) return;
    speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(String(text)); u.lang = 'en-US'; u.rate = 0.85; u.pitch = 1.1; speechSynthesis.speak(u);
  } catch (e) { }
}
// short sounds made in the app itself, so they work with no internet. Silent when sound is switched off
let AC = null;
function sfx(name) {
  try {
    if (CFG().mute) return; const A = window.AudioContext || window.webkitAudioContext; if (!A) return; AC = AC || new A(); if (AC.state === 'suspended') AC.resume();
    const T = { up: [[523, 0, .12], [659, .1, .12], [784, .2, .12], [1047, .3, .3]], fan: [[523, 0, .14], [523, .15, .1], [523, .27, .1], [659, .39, .16], [784, .57, .16], [1047, .75, .55], [1319, .75, .55]], coin: [[988, 0, .07], [1319, .07, .22]], star: [[784, 0, .1], [1175, .1, .1], [1568, .2, .3]], hit: [[200, 0, .07]], pop: [[700, 0, .05]], lose: [[330, 0, .15], [247, .16, .3]] }[name] || [];
    T.forEach(([f, at, len]) => { const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + at; o.type = name === 'hit' || name === 'lose' ? 'square' : 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(name === 'hit' || name === 'pop' ? 0.08 : 0.16, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + len + 0.05); });
  } catch (e) { }
}
// a big message across the whole screen for a couple of seconds, with falling coins if asked
function banner(title, sub, o = {}) {
  const b = el('div', { class: 'banner ' + (o.cls || ''), id: 'banner' }, el('div', { class: 'bbox' }, el('div', { class: 'bbig' }, title), sub ? el('div', { class: 'bsub' }, sub) : null));
  if (o.coins) for (let i = 0; i < 28; i++) b.append(el('i', { class: 'bcoin', style: `left:${2 + Math.random() * 94}%;animation-delay:${(Math.random() * 0.9).toFixed(2)}s;animation-duration:${(1.2 + Math.random()).toFixed(2)}s` }));
  document.body.append(b); const g0 = App.gen; setTimeout(() => { b.remove(); if (o.then && App.gen === g0) o.then(); }, o.ms || 2000);
}
function stopSpeak() { try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) { } }
// asked before a game that pays nothing yet is opened. Yes goes to what switches coins on; the other button plays anyway; Back or "Not now" does neither
function earnAsk(g, need, play) {
  const box = el('div', { class: 'gate' }), shut = () => box.remove();
  box.append(el('div', { class: 'card', style: 'max-width:500px;text-align:center' }, el('div', { class: 'coinSlot off', style: 'display:inline-block;margin-bottom:6px' }, coinNode()), el('h3', {}, 'You will not earn coins in ' + g.name + ' yet'),
    el('p', { class: 'big' }, 'Coins switch on when you finish ' + need.text + '. ' + (need.next ? need.next + ' ' : '') + (need.wait ? 'You have learned today\'s idea already, so the next one opens tomorrow.' : 'Do you want to earn coins?')),
    el('div', { class: 'row', style: 'justify-content:center' }, need.wait ? null : el('button', { class: 'pill g', id: 'earnYes', style: 'font-size:20px;padding:12px 20px', onclick: () => { shut(); need.go(); } }, 'Yes, show me how'), el('button', { class: 'pill s', id: 'earnNo', onclick: () => { shut(); play(); } }, 'Play with no coins')),
    el('button', { class: 'pill w', id: 'cbNo', style: 'margin-top:10px;padding:4px 14px', onclick: shut }, 'Not now')));
  document.body.append(box);
}
function confirmBox(title, text, yes, no, cb) {
  const g = el('div', { class: 'gate' }); const close = v => { g.remove(); cb && cb(v); };
  g.append(el('div', { class: 'card', style: 'max-width:480px;text-align:center' }, el('h3', {}, title), text ? el('p', { class: 'big' }, text) : null,
    el('div', { class: 'row', style: 'justify-content:center' }, el('button', { class: 'pill g', id: 'cbNo', onclick: () => close(false) }, no), el('button', { class: 'pill s', id: 'cbYes', onclick: () => close(true) }, yes))));
  document.body.append(g);
}

// ================= players, settings, coins, tracking
const CFG = () => Object.assign({ free: 1, fpct: 20, fmin: 20, mute: false }, store.get('g_cfg', {}));
const players = () => store.get('g_players', []);
const me = () => players()[App.player] || null;
// writing answers by finger is for ages 6 and under; older children get the keys only, unless a parent turns writing on for them
const writesByHand = p => { p = p || me(); if (!p) return false; if (p.hw != null) return !!p.hw; return (+p.age || 7) <= 6; };
// is this game for this child? By age band, and for a few games by a minimum age as well (ages 9 and up always qualify)
const fits = (g, b, p) => g.bands.includes(b) && (!g.minAge || b === 2 || (+((p || me() || {}).age) || 7) >= g.minAge);
function bandOf(p) { p = p || me(); if (!p) return 1; if (p.band != null && p.band !== '') return +p.band; const a = +p.age || 7; return a <= 6 ? 0 : a <= 8 ? 1 : 2; }
const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const live = () => App.player >= 0 && !App.parent;
const keep = (k, v) => { if (live()) store.set(k, v); };   // progress marks are not written in parent mode
const coins = () => store.get('coins', 0);
function addCoins(n) {
  n = Math.round(n); if (!(n > 0) || !live()) return 0;
  store.set('coins', coins() + n); const h = store.get('hist', {}), d = today(); h[d] = (h[d] || 0) + n; store.set('hist', h); drawCoins(true);
  const slot = [...document.querySelectorAll('.coinSlot')].find(s => s.offsetParent);
  if (slot) { const r = slot.getBoundingClientRect(), p = el('div', { class: 'plus', style: `left:${r.left + r.width / 2 - 14}px;top:${r.bottom - 4}px` }, '+' + n); document.body.append(p); setTimeout(() => p.remove(), 1000); }
  return n;
}
function spendCoins(n) { if (App.parent) return true; if (coins() < n) return false; store.set('coins', coins() - n); drawCoins(); return true; }
function coinNode(sm) { return el('span', { class: 'coin' + (sm ? ' sm' : '') }, el('i'), el('b', {}, String(coins()))); }
function drawCoins(pop) { document.querySelectorAll('.coinSlot').forEach(n => { n.innerHTML = ''; if (App.player >= 0) { const c = coinNode(n.dataset.sm || PHONE); n.append(c); if (pop) c.classList.add('pop'); } }); }
// Fun games: the first each day is free. After that one costs a share of the child's coins (never less than a floor), so a big pile
// of coins does not buy hours of play, and one learning puzzle has to be finished between fun games.
const funN = () => store.get('fun_' + today(), 0);
function funCost(g) { const c = CFG(); return funN() < c.free ? 0 : Math.max(c.fmin, Math.ceil(coins() * c.fpct / 100)) * (g.costMul || 1); }
// how many fun games a child may play in a row before a learning puzzle is needed: two for ages 5 to 6, one for older children, unless a parent sets it
const funGap = p => { p = p || me() || {}; return p.fgap != null && p.fgap !== '' ? Math.max(1, +p.fgap) : bandOf(p) === 0 ? 2 : 1; };
const funNeedsWork = () => { const w = store.get('funw', null); return !!(w && w.d === today() && (w.n || 0) >= funGap() && funN() >= CFG().free); };
const funWorked = () => { if (live() && store.get('funw', null)) store.set('funw', null); };
// ---- what happened on each board, for the adults' report. One total per day, game and level:
// [boards, won, left unfinished, right answers, wrong answers, seconds of play, coins earned]
const dayKey = () => { const d = new Date(); return String(d.getFullYear() % 100).padStart(2, '0') + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0'); };
function logBoard(id, level, won, right, wrong, secs, got) {
  if (!live()) return; const L = store.get('log', {}), k = dayKey() + '|' + id + '|' + level, r = L[k] || [0, 0, 0, 0, 0, 0, 0];
  r[0]++; r[won ? 1 : 2]++; r[3] += right; r[4] += wrong; r[5] += Math.round(secs); r[6] += got; L[k] = r;
  const keys = Object.keys(L); if (keys.length > 1500) keys.sort().slice(0, 400).forEach(o => { const m = o.slice(0, 4) + '00' + o.slice(6), a = L[m] || [0, 0, 0, 0, 0, 0, 0]; if (o !== m) { L[o].forEach((v, i) => a[i] += v); L[m] = a; delete L[o]; } });   // old days are folded into their month
  store.set('log', L);
}
document.addEventListener('pointerdown', () => { if (App.tick) App.tick(); }, true);
function track(id, field, n = 1) { if (!live() || !(n > 0)) return; const s = store.get('stats', {}); const r = s[id] = s[id] || { right: 0, wrong: 0, wins: 0, plays: 0 }; r[field] = (r[field] || 0) + n; store.set('stats', s); }
function trackMiss(key, d = 1) { if (!key || !live()) return; const m = store.get('miss', {}); m[key] = Math.max(0, (m[key] || 0) + d); if (!m[key]) delete m[key]; store.set('miss', m); }
// spaced revision of single facts: right answers push a fact further into the future, a miss brings it straight back
const Facts = {
  all: () => store.get('facts', {}),
  note(key, ok) {
    if (!key || !live()) return; const f = this.all(), e = f[key] || { g: 0, n: 0, w: 0 };
    if (ok) { e.g = e.g ? Math.min(e.g * 3, 30) : 1; e.due = Date.now() + e.g * 864e5; } else { e.g = 0; e.due = Date.now(); e.w++; }
    e.n++; f[key] = e; store.set('facts', f);
  },
  due(prefix) { const f = this.all(), now = Date.now(); return Object.keys(f).filter(k => k.startsWith(prefix) && f[k].due <= now).sort((a, b) => f[b].w - f[a].w); },
  slipped() { const f = this.all(); return Object.keys(f).filter(k => f[k].g === 0 && f[k].w > 0).sort((a, b) => f[b].w - f[a].w); },
  worst(prefix) { const f = this.all(); return Object.keys(f).filter(k => k.startsWith(prefix) && f[k].w > 0).sort((a, b) => f[b].w - f[a].w); }
};
// ================= difficulty dial: a hidden number per game, 1.0 up to (levels + 0.9)
function levelsOf(g, b) { const L = g.levels; if (!L) return ['']; if (Array.isArray(L)) return L; b = b == null ? bandOf() : b; if (typeof L === 'function') return L(b, me()); return L[b] || L[1] || L[2] || L[0] || ['']; }
function dialGet(g) {
  const n = levelsOf(g).length; let v = store.get('dial', {})[g.id]; if (v == null) v = 1;
  const pin = store.get('pin', {})[g.id]; if (pin != null) v = pin;
  const cap = store.get('cap', {})[g.id]; if (cap != null) v = Math.min(v, cap + 0.9);
  if (g.caps) v = Math.min(v, levelLimit(g) + 0.9);
  return Math.max(1, Math.min(n + 0.9, v));
}
function dialSet(g, v) {
  if (!live()) return; const d = store.get('dial', {}), n = levelsOf(g).length; v = Math.round(Math.max(1, Math.min(n + 0.9, v)) * 100) / 100; d[g.id] = v; store.set('dial', d);
  const s = store.get('shown', {}); s[g.id] = Math.max(s[g.id] || 1, Math.floor(v)); store.set('shown', s);
  const h = store.get('dialh', {}); (h[g.id] = h[g.id] || []).push(v); if (h[g.id].length > 12) h[g.id].shift(); store.set('dialh', h);
}
const shownLevel = g => Math.max(store.get('shown', {})[g.id] || 1, Math.floor(dialGet(g)));
// ================= algebra chapters unlock the other games
const chapN = () => store.get('chapN', 0);
// the working-out chapter sits between chapters 4 and 5, so on screen every chapter after it is numbered one higher
const chapNo = n => n > 4 ? n + 1 : n, CHAPS = 13;
// stars: one for each Extension passed (ages 7 and up) or each star check passed (ages 5 and 6). Every two stars open an arcade game
const extDone = () => store.get('algX', {}), starDone = () => store.get('lstar', {}), stars = () => Object.keys(extDone()).length + Object.keys(starDone()).length;
function isOpen(g) { if (App.parent) return true; if (g.stars) return stars() >= g.stars; if (g.needX) return !!extDone()[g.needX]; return bandOf() === 0 || !g.fun || !g.chapter || g.chapter <= chapN(); }
// a level of an algebra game opens when what it needs has been taught: a chapter number, 'W' for the working-out chapter, or 'X6' for chapter 6's Extension.
// Levels a child had already reached before this rule came in stay open on that device
function reqMet(r) { if (!r) return true; if (Array.isArray(r)) return r.some(reqMet); if (typeof r === 'number') return chapN() >= r; if (r === 'W') return !!store.get('algW', 0); return !!extDone()[r.slice(1)]; }
function levelLimit(g) {
  const n = levelsOf(g).length; if (!g.caps || App.parent || !live()) return n;
  if (!store.get('capInit', 0)) { const d = store.get('dial', {}), r = {}; App.games.forEach(x => { if (x.caps && d[x.id] != null) r[x.id] = Math.floor(d[x.id]); }); store.set('reach', r); store.set('capInit', 1); }
  let k = 0; while (k < n && reqMet(g.caps[k])) k++;
  return Math.max(1, k, Math.min(n, store.get('reach', {})[g.id] || 0));
}
// ---- earning. A learning game pays coins once the idea behind it has been learned:
// the algebra games by their chapter, the others by their concept lesson (when that lesson exists). A game the child had already
// played before lessons arrived keeps earning, and what has been earned is never switched off again.
const LESSONS = {}, LESSON_ORDER = {};
const lesState = () => store.get('les', {}), lessonPassed = id => !!(lesState()[id] || {}).p;
function grandfather() { if (App.player < 0 || store.get('gfInit', 0)) return; const s = store.get('stats', {}), gf = {}; Object.keys(s).forEach(id => { if ((s[id].wins || 0) > 0 || (s[id].right || 0) > 0) gf[id] = 1; }); store.set('gf', gf); store.set('gfInit', 1); }
function earnNeed(g) {   // what still has to be done before this game pays, or null when it pays already
  if (!g || g.fun || g.folder || g.id === 'alg' || bandOf() === 0) return null; if (store.get('gf', {})[g.id]) return null;
  if (g.cat === 'cat_algebra') return chapN() >= g.chapter ? null : { text: 'algebra chapter ' + chapNo(g.chapter), go: () => openGame(gameById('alg'), gameById('cat_algebra')) };
  const L = g.needs && LESSONS[g.needs]; if (!L || lessonPassed(L.id)) return null;
  // ideas are learned in order, one a day: point at the next one the child can actually start, which may come before this game's own
  const first = LESSONS[(LESSON_ORDER[L.cat] || []).find(id => !lessonPassed(id)) || L.id], op = lessonOpen(first.id);
  return { text: 'the lesson "' + L.title + '"', next: first.id === L.id ? '' : 'The next idea to learn is "' + first.title + '".', wait: !op.ok, go: () => op.ok ? openLesson(first.id, gameById(g.cat)) : (openGame(gameById(g.cat)), toast('One new idea a day in each category. The next one opens tomorrow.', false)) };
}
const earnOK = g => !live() || !earnNeed(g);
function passChapter(n) { const was = chapN(); if (!live() || n <= was) return []; funWorked(); store.set('chapN', n); return App.games.filter(g => g.chapter > was && g.chapter <= n && g.id !== 'alg' && fits(g, bandOf()) && !g.sub && (g.fun || g.cat === 'cat_algebra')); }
// ================= daily quest: one board from each of three games
function quest() {
  let q = store.get('quest', null);
  if (!q || q.d !== today()) {
    const b = bandOf(), open = App.games.filter(g => !g.fun && !g.sub && (b === 0 ? !g.folder : !g.cat) && g.id !== 'cat_algebra' && (g.folder ? App.games.some(x => (x.cat === g.id || x.sub === g.id) && fits(x, b)) : fits(g, b)) && isOpen(g)).map(g => g.id).concat(b > 0 ? ['alg'] : []);
    // algebra every day for those who have it, plus two other open games that change from day to day
    let ids = ['alg'].filter(i => open.includes(i)); ids = ids.concat(sample(open.filter(i => !ids.includes(i)), 3)).slice(0, 3);
    q = { d: today(), ids, done: [], paid: false }; store.set('quest', q);
  }
  return q;
}
function questDone(id) {
  if (!live()) return; const q = quest(), g0 = gameById(id) || {}; id = [id, g0.sub, g0.cat].find(x => x && q.ids.includes(x)); if (!id || q.done.includes(id)) return;
  q.done.push(id); if (q.done.length === q.ids.length && !q.paid) { q.paid = true; setTimeout(() => { toast('Today\'s bonus earned! 10 extra coins.'); addCoins(10); }, 2300); }
  store.set('quest', q);
}
function applyTheme() { const t = store.get('g_theme', null), dark = t ? t === 'night' : matchMedia('(prefers-color-scheme: dark)').matches; document.body.className = dark ? 'night' : 'day'; const m = $('meta[name=theme-color]'); if (m) m.content = dark ? '#1a2140' : '#f6efe2'; }
function toggleTheme() { store.set('g_theme', document.body.classList.contains('night') ? 'day' : 'night'); applyTheme(); }

// ================= handwriting recogniser ($P point cloud) that also learns from corrections
const Reco = (() => {
  const N = 32;
  const ell = () => { const a = []; for (let i = 0; i <= 20; i++) { const t = i / 20 * Math.PI * 2; a.push([50 + 32 * Math.sin(t), 50 - 48 * Math.cos(t)]); } return [a]; };
  const T = {
    '0': [ell()],
    '1': [[[[50, 0], [50, 100]]], [[[28, 28], [52, 0], [52, 100]]], [[[28, 28], [52, 0], [52, 100]], [[25, 100], [80, 100]]]],
    '2': [[[[18, 25], [30, 6], [52, 0], [74, 8], [80, 28], [68, 50], [18, 100], [84, 100]]], [[[20, 20], [45, 0], [75, 15], [70, 45], [40, 75], [18, 100], [50, 95], [85, 100]]]],
    '3': [[[[20, 10], [50, 0], [76, 14], [72, 38], [45, 48], [74, 58], [80, 82], [52, 100], [18, 90]]], [[[20, 0], [78, 0], [45, 42], [74, 55], [80, 80], [52, 100], [18, 90]]]],
    '4': [[[[62, 0], [12, 68], [92, 68]], [[66, 30], [66, 100]]], [[[25, 0], [22, 55], [85, 55]], [[68, 0], [68, 100]]], [[[70, 100], [70, 0], [12, 66], [92, 66]]],
    [[[20, 0], [20, 50], [80, 50]], [[80, 0], [80, 100]]], [[[30, 5], [25, 45], [75, 45]], [[72, 0], [72, 100]]], [[[55, 0], [10, 60], [90, 60]], [[60, 0], [60, 100]]], [[[15, 0], [15, 48], [70, 48]], [[55, 20], [55, 100]]], [[[75, 100], [75, 0], [10, 70], [95, 70]]]],
    '5': [[[[78, 0], [26, 0], [22, 44], [48, 36], [74, 46], [80, 72], [58, 98], [20, 90]]], [[[26, 0], [22, 44], [48, 36], [74, 46], [80, 72], [58, 98], [20, 90]], [[26, 0], [80, 0]]]],
    '6': [[[[72, 4], [42, 22], [24, 55], [26, 84], [50, 100], [74, 86], [76, 64], [52, 50], [28, 62]]], [[[60, 0], [30, 35], [22, 70], [40, 98], [66, 92], [74, 70], [55, 55], [28, 66]]]],
    '7': [[[[14, 0], [86, 0], [40, 100]]], [[[14, 0], [86, 0], [42, 100]], [[36, 52], [76, 52]]], [[[14, 12], [14, 0], [86, 0], [45, 100]]]],
    '8': [[[[70, 18], [50, 0], [30, 14], [34, 34], [66, 62], [72, 84], [50, 100], [28, 84], [34, 62], [66, 34], [70, 18]]], [[[50, 0], [28, 12], [30, 36], [50, 48], [72, 36], [70, 12], [50, 0]], [[50, 48], [26, 62], [28, 88], [50, 100], [74, 88], [72, 62], [50, 48]]]],
    '9': [[[[76, 26], [58, 4], [34, 6], [22, 26], [36, 46], [62, 44], [76, 24], [76, 60], [62, 100]]], [[[74, 22], [52, 0], [28, 14], [30, 38], [55, 46], [74, 26], [70, 100]]], [[[72, 10], [45, 0], [25, 18], [35, 42], [70, 38]], [[74, 5], [72, 100]]]],
    '+': [[[[50, 0], [50, 100]], [[0, 50], [100, 50]]]],
    '−': [[[[0, 50], [100, 50]]]],
    '×': [[[[5, 5], [95, 95]], [[95, 5], [5, 95]]]],
    '=': [[[[0, 32], [100, 32]], [[0, 68], [100, 68]]]],
    '<': [[[[88, 5], [12, 50], [88, 95]]]],
    '>': [[[[12, 5], [88, 50], [12, 95]]]]
  };
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  function cloud(strokes) { const p = []; strokes.forEach((s, i) => s.forEach(q => p.push({ x: q[0], y: q[1], id: i }))); return p; }
  function plen(p) { let d = 0; for (let i = 1; i < p.length; i++) if (p[i].id === p[i - 1].id) d += dist(p[i - 1], p[i]); return d; }
  function resample(pts, n) {
    const I = plen(pts) / (n - 1); if (!(I > 0)) return null;
    let D = 0; pts = pts.map(p => ({ ...p })); const out = [{ ...pts[0] }];
    for (let i = 1; i < pts.length; i++) {
      if (pts[i].id === pts[i - 1].id) {
        const d = dist(pts[i - 1], pts[i]);
        if (d > 0 && D + d >= I) {
          const t = (I - D) / d, q = { x: pts[i - 1].x + t * (pts[i].x - pts[i - 1].x), y: pts[i - 1].y + t * (pts[i].y - pts[i - 1].y), id: pts[i].id };
          out.push(q); pts.splice(i, 0, q); D = 0;
        } else D += d;
      }
    }
    while (out.length < n) out.push({ ...pts[pts.length - 1] });
    return out.slice(0, n);
  }
  function norm(pts) {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const p of pts) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
    const s = Math.max(x1 - x0, y1 - y0) || 1; let cx = 0, cy = 0;
    const q = pts.map(p => ({ x: (p.x - x0) / s, y: (p.y - y0) / s }));
    for (const p of q) { cx += p.x; cy += p.y; } cx /= q.length; cy /= q.length;
    return q.map(p => ({ x: p.x - cx, y: p.y - cy }));
  }
  function cdist(a, b, start) {
    const n = a.length, m = new Array(n).fill(false); let sum = 0, i = start;
    do {
      let min = Infinity, idx = -1;
      for (let j = 0; j < n; j++) if (!m[j]) { const d = dist(a[i], b[j]); if (d < min) { min = d; idx = j; } }
      m[idx] = true; sum += (1 - ((i - start + n) % n) / n) * min; i = (i + 1) % n;
    } while (i !== start);
    return sum;
  }
  function match(a, b) { const n = a.length, step = Math.floor(Math.sqrt(n)); let min = Infinity; for (let i = 0; i < n; i += step) min = Math.min(min, cdist(a, b, i), cdist(b, a, i)); return min; }
  const lib = [];
  for (const ch in T) for (const strokes of T[ch]) { const r = resample(cloud(strokes), N); if (r) lib.push({ ch, pts: norm(r) }); }
  let learned = store.get('g_hw', []); learned.forEach(t => lib.push(t));
  function rank(strokes, allowed) {
    const r = resample(cloud(strokes), N); if (!r) return [];
    const p = norm(r), best = {};
    for (const t of lib) { if (allowed && !allowed.includes(t.ch)) continue; const s = match(p, t.pts); if (!(t.ch in best) || s < best[t.ch]) best[t.ch] = s; }
    return Object.keys(best).sort((a, b) => best[a] - best[b]);
  }
  return {
    rank, recognize(strokes, allowed) { return rank(strokes, allowed)[0] || null; },
    // remember how this child draws a character, when they correct a misread
    learn(ch, strokes) {
      const r = resample(cloud(strokes), N); if (!r) return; const t = { ch, pts: norm(r).map(p => ({ x: +p.x.toFixed(3), y: +p.y.toFixed(3) })) };
      lib.push(t); learned.push(t); const mine = learned.filter(x => x.ch === ch); if (mine.length > 6) { const old = mine[0]; learned = learned.filter(x => x !== old); lib.splice(lib.indexOf(old), 1); }
      store.set('g_hw', learned);
    },
    learnedCount: () => learned.length, forget() { learned.forEach(t => lib.splice(lib.indexOf(t), 1)); learned = []; store.set('g_hw', []); }
  };
})();

// ================= input pad: draw or tap
const KEYS = { num: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'], sign: ['+', '−', '×', '÷', '='], cmp: ['<', '>', '='] };
let padResolve = null;
function askInput(kind, cur = '', maxLen = 3) {
  return new Promise(resolve => {
    // no division sign for children who have not met division
    const KL = kind === 'sign' && bandOf() < 2 && !App.parent ? KEYS.sign.filter(k => k !== '÷') : KEYS[kind];
    const pad = $('#pad'), cv = $('#padCanvas'), valEl = $('#padVal'), keys = $('#padKeys'), alt = $('#padAlt');
    let val = String(cur || ''), strokes = [], curS = null, timer = 0, accT = 0, fresh = true, lastStrokes = null;
    const single = kind !== 'num';
    const show = () => valEl.textContent = val;
    const done = v => { clearTimeout(timer); clearTimeout(accT); pad.hidden = true; padResolve = null; resolve(v); };
    padResolve = done;
    const put = ch => {
      if (single) val = ch; else { if (fresh) val = ''; val = (val + ch).slice(0, maxLen); if (val.length > 1 && val[0] === '0') val = val.slice(1); }
      fresh = false; show();
    };
    const setAlt = list => {
      alt.innerHTML = ''; if (!list || !list.length) return; alt.append('Not right? ');
      list.forEach(ch => alt.append(el('button', { class: 'key alt', onpointerdown: e => { e.preventDefault(); clearTimeout(accT); if (lastStrokes) Reco.learn(ch, lastStrokes); val = single ? ch : val.slice(0, -1) + ch; show(); setAlt(null); if (single) done(val); } }, ch)));
    };
    keys.innerHTML = ''; keys.className = single && KL.length < 5 ? 'few' : ''; setAlt(null);
    KL.forEach(k => keys.append(el('button', { class: 'key', onpointerdown: e => { e.preventDefault(); setAlt(null); put(k); if (single) done(val); } }, k)));
    $('#padDel').onpointerdown = e => { e.preventDefault(); clearTimeout(accT); val = single ? '' : val.slice(0, -1); fresh = false; show(); clear(); setAlt(null); };
    $('#padOk').onpointerdown = e => { e.preventDefault(); done(val); };
    pad.onpointerdown = e => { if (e.target === pad) done(null); };
    const hw = writesByHand(); cv.style.display = hw ? 'block' : 'none'; $('#padHint').style.display = hw ? '' : 'none'; pad.classList.toggle('keysOnly', !hw);
    pad.hidden = false; show();
    const dpr = window.devicePixelRatio || 1, r = cv.getBoundingClientRect();
    cv.width = r.width * dpr; cv.height = r.height * dpr;
    const g = cv.getContext('2d'); g.scale(dpr, dpr); g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = '#5f3dc4';
    function clear() { g.clearRect(0, 0, r.width, r.height); strokes = []; }
    const pos = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    cv.onpointerdown = e => { e.preventDefault(); clearTimeout(timer); clearTimeout(accT); cv.setPointerCapture(e.pointerId); curS = [pos(e)]; strokes.push(curS); };
    cv.onpointermove = e => { if (!curS) return; const p = pos(e), q = curS[curS.length - 1]; g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(p[0], p[1]); g.stroke(); curS.push(p); };
    cv.onpointerup = cv.onpointercancel = () => {
      if (!curS) return; curS = null;
      // wait long enough for a second stroke: a slow two-stroke 4 must not be read as two characters
      timer = setTimeout(() => {
        const order = Reco.rank(strokes, KL); lastStrokes = strokes.map(s => s.slice()); clear();
        if (order.length) { put(order[0]); setAlt(order.slice(1, 3)); if (single) accT = setTimeout(() => done(val), 1500); }
      }, single ? 750 : 1150);
    };
  });
}

// Build one question of a round-based game so that it does not repeat an earlier question on the same board.
// A question is recognised by its text (whatever order the choices come in) plus how much is drawn; after a few tries a repeat is let through rather than hang.
// One answer out of a few buttons: two tries at most, so the answers cannot simply be tapped through. Mistakes cost nothing.
// After the first wrong pick the buttons lock and the child chooses: one more try, or see the answer. After a second wrong pick
// (or when only one button would be left) the right answer is shown, with a Next button. The right button carries data-right.
// o.next runs when the child presses Next after the answer has been shown; o.said is spoken for the youngest.
function wrongPick(page, row, b, o = {}) {
  b.classList.add('bad'); b.disabled = true; shakeEl(row); row._picks = (row._picks || 0) + 1; const all = [...row.querySelectorAll('button')], open = all.filter(x => !x.classList.contains('bad')), lock = on => open.forEach(x => x.disabled = on);
  let box = page.querySelector('.pickBox'); if (box) box.remove(); box = el('div', { class: 'pickBox', style: 'text-align:center;margin-top:10px' }); page.append(box); lock(true);
  const reveal = () => { box.innerHTML = ''; lock(true); const r = row.querySelector('[data-right]'); if (r) r.classList.add('good'); if (o.said) speak(o.said);
    box.append(el('div', { class: 'explain' }, 'The answer is marked in green. Look at why before you go on.'), el('button', { class: 'pill g', id: 'pickNext', style: 'margin-top:8px;font-size:20px;padding:10px 22px', onclick: () => { box.remove(); o.next && o.next(); } }, 'Next ▶')); if (page.parentNode) page.parentNode.scrollTop = page.parentNode.scrollHeight; };
  if (row._picks >= 2 || open.length <= 1) return void setTimeout(reveal, 700);
  box.append(el('div', { class: 'explain', style: 'background:#ffe3e3;border-color:#f03e3e;color:#a51111' }, 'Not that one. Look again before you choose.'), el('div', { class: 'row', style: 'justify-content:center;margin-top:8px' },
    el('button', { class: 'pill b', id: 'pickAgain', style: 'font-size:20px;padding:10px 18px', onclick: () => { box.remove(); lock(false); } }, '🔁 One more try'), el('button', { class: 'pill s', id: 'pickShow', onclick: reveal }, '👀 Show me the answer')));
  if (page.parentNode) page.parentNode.scrollTop = page.parentNode.scrollHeight;
}
// After the second wrong try at one question, show how it is worked out. A game sets ctx.why to a function giving that text.
function whyHint(ctx, page, tries) { if (tries === 2 && ctx.why && !page.querySelector('.whyBox')) { page.append(el('div', { class: 'explain whyBox' }, el('b', {}, 'Here is how. '), ctx.why())); page.parentNode.scrollTop = page.parentNode.scrollHeight; } }
function freshRound(ctx, page, build) {
  ctx._seen = ctx._seen || new Set(); ctx.why = null;
  for (let t = 0; ; t++) { page.innerHTML = ''; build(); const sig = [...page.textContent.replace(/\s/g, '')].sort().join('') + '|' + page.querySelectorAll('svg *').length + '|' + [...page.querySelectorAll('svg [fill]')].slice(0, 40).map(n => n.getAttribute('fill')).join(''); if (!ctx._seen.has(sig) || t >= 40) { ctx._seen.add(sig); return; } }
}
// ================= app shell
const GROUPS = ['Categories', 'Algebra', 'My games', 'Numbers', 'Words', 'Puzzles', 'Patterns', 'Fun games'];
const GCOL = { Categories: 't1', Algebra: 't4', 'My games': 't3', Numbers: 't1', Words: 't2', Puzzles: 't3', Patterns: 't5', 'Fun games': 't4' };
function register(g) {
  g.bands = g.bands || [1, 2]; if (g.chapter == null) g.chapter = g.bands.includes(0) && g.bands.length === 1 ? 0 : 1;
  g.color = g.color || GCOL[g.group] || 't1'; App.games.push(g);
}
const gameById = id => App.games.find(g => g.id === id);
const closeWinCard = () => document.querySelectorAll('.winGate').forEach(n => n.remove());
const algSub = () => { const a = gameById('alg'), c = a && a.current ? a.current() : null; return (c ? `Chapter ${c.no} of ${CHAPS}: ${c.name}` : `All ${CHAPS} chapters done`) + (stars() ? `  ·  ${stars()} ★` : ''); };
function tileFor(g, o = {}) {
  const locked = !isOpen(g), sub = o.sub || (g.fun ? (App.parent ? 'Free in parent mode' : funNeedsWork() ? 'Do one puzzle first' : funCost(g) ? 'Costs ' + funCost(g) + ' coins' : 'Free today') : g.folder ? (g.catSub ? g.catSub() : '') : (!App.parent && earnNeed(g) ? 'No coins yet · ' : '') + 'Level ' + shownLevel(g));
  return el('button', { class: 'tile' + (locked ? ' lock' : '') + (o.wide ? ' wide' : ''), 'data-id': g.id, style: `background:var(--${g.color})`, onclick: () => { if (locked) return toast(g.stars ? `Earn ${g.stars - stars()} more star${g.stars - stars() > 1 ? 's' : ''} to open this. ` + (bandOf() === 0 ? 'Stars come from star checks.' : 'Stars come from Extension maths.') : g.needX ? 'Pass the Extension of "Show your working" to open this.' : 'Finish algebra chapter ' + chapNo(g.chapter) + ' to open this.', false);
      // a game that does not pay yet asks first: go and learn the idea so it pays, or play it anyway for no coins
      const need = live() ? earnNeed(g) : null;
      if (need) return earnAsk(g, need, () => openGame(g, o.from));
      openGame(g, o.from); if (typeof offerStrategy === 'function') offerStrategy(g, o.from); } },
    el('img', { src: icon(g.icon), alt: '' }), el('div', {}, el('div', { class: 'nm' }, g.name), el('div', { class: 'st' }, locked ? (g.stars ? `Opens at ${g.stars} stars` : g.needX ? 'Opens with Extension maths' : 'Opens after chapter ' + chapNo(g.chapter)) : sub)));
}
let resumeTried = {};
function showHome() {
  { const n = $('#earnNote'); if (n) n.hidden = true; }
  if (padResolve) padResolve(null); stopSpeak(); stopClock(); closeWinCard(); document.body.classList.remove('ext'); document.querySelectorAll('#workBox,#banner').forEach(n => n.remove());
  App.gen = (App.gen || 0) + 1; App.cur = null; $('#game').hidden = true; const h = $('#home'); h.hidden = false; h.innerHTML = ''; h.scrollTop = 0;
  const P = players();
  if (!P.length) return setupScreen(h);
  if (P.length === 1 && App.player < 0) App.player = 0;
  if (App.player < 0 || !P[App.player]) { App.player = -1; return whoScreen(h); }
  const p = me(), b = bandOf();
  // an unfinished board from last time comes back, so closing the app is not a free way out
  const op = store.get('open', null);
  if (op && !App.parent && !resumeTried[App.player]) { resumeTried[App.player] = 1; const g = gameById(op.id); if (g && op.got > 0 && isOpen(g)) { setTimeout(() => toast('Back to your puzzle.'), 300); return openGame(g, null, op); } }
  resumeTried[App.player] = 1;
  h.append(el('div', { class: 'me' }, el('img', { class: 'av', src: avatarSrc(p.avatar), alt: '' }), el('div', { class: 'who' }, el('h1', {}, p.name)), el('span', { class: 'coinSlot' }),
    el('button', { class: 'rnd lbl', id: 'btnTheme', 'aria-label': 'Day or night colours', onclick: () => { toggleTheme(); showHome(); } }, document.body.classList.contains('night') ? '🌙' : '☀️', el('small', {}, document.body.classList.contains('night') ? 'Night' : 'Day')),
    P.length > 1 ? el('button', { class: 'rnd', id: 'btnSwitch', 'aria-label': 'Switch player', onclick: () => { App.player = -1; App.parent = false; showHome(); } }, el('img', { src: icon('guest'), alt: '' })) : null,
    el('button', { class: 'rnd', id: 'btnParent', 'aria-label': 'Parent', onclick: () => App.parent ? showParent() : parentGate(showParent) }, el('img', { src: icon(App.parent ? 'parentkey' : 'padlock'), alt: '' }))));
  if (App.parent) h.append(el('p', { class: 'note' }, 'Parent mode is on: every game is open and free, and nothing is recorded. ', el('button', { class: 'pill s', style: 'padding:4px 12px;font-size:15px', onclick: () => { App.parent = false; showHome(); } }, 'Leave parent mode')));
  grandfather();
  // ages 7 and up see one tile for each category; the youngest see their few games directly
  const mine = App.games.filter(g => b === 0 && !App.parent ? !g.folder && g.id !== 'lesson' && fits(g, b) : !g.sub && !g.cat && g.id !== 'lesson' && (g.folder ? App.games.some(x => (x.cat === g.id || x.sub === g.id) && (fits(x, b) || App.parent)) : fits(g, b) || App.parent));
  if (!App.parent) {
    const q = quest(); if (q.ids.length) h.append(el('div', { class: 'quest' }, el('img', { src: icon('quest'), alt: '' }), el('span', {}, q.paid ? 'Today\'s bonus earned: 10 extra coins!' : `Today's bonus: finish one puzzle in each of these ${q.ids.length} and get 10 extra coins. ${q.done.length} of ${q.ids.length} done.`),
      ...q.ids.map(id => { const g = gameById(id); return g ? el('button', { class: 'q' + (q.done.includes(id) ? ' done' : ''), 'data-quest': id, onclick: () => openGame(g, g.cat ? gameById(g.cat) : null) }, (q.done.includes(id) ? '✓ ' : '▶ ') + g.name) : null; })));
  }
  if (b === 0 && !App.parent) { const sN = stars(), ng = App.games.filter(g => g.stars && fits(g, b)).sort((x, y) => x.stars - y.stars).find(g => g.stars > sN); h.append(el('div', { class: 'card starbar', id: 'starBar', style: 'margin:12px 0' }, el('b', {}, '⭐ Stars: ' + sN), el('span', {}, ng ? `  ${ng.stars - sN} more to open the game "${ng.name}". Win stars in Counting, Adding and Add Triangles.` : '  Every arcade game is open!'))); }
  const alg = mine.find(g => g.id === 'alg');
  if (alg) { const n = chapN(); h.append(el('div', { class: 'tiles', style: 'margin-top:16px' }, tileFor(alg, { wide: true, sub: algSub() }))); }
  const open = mine.filter(g => g !== alg && isOpen(g)), next = mine.filter(g => !isOpen(g) && (g.stars ? g.stars <= stars() + 2 : g.chapter === chapN() + 1)), later = mine.filter(g => !isOpen(g) && !next.includes(g) && (g.stars || g.chapter > chapN() + 1));
  for (const gr of GROUPS) {
    const L = open.filter(g => g.group === gr); if (!L.length) continue;
    h.append(el('h2', {}, gr === 'Fun games' ? 'Fun games' : gr === 'Categories' ? 'Learning' : gr)); h.append(el('div', { class: 'tiles' }, L.map(g => tileFor(g))));
  }
  if (next.length || later.length) {
    h.append(el('h2', {}, 'Still locked')); const box = el('div', { class: 'tiles' }); next.forEach(g => box.append(tileFor(g)));
    if (later.length) box.append(el('div', { class: 'tile mys' }, el('img', { src: icon('mysterybox'), alt: '' }), el('div', { class: 'nm' }, later.length + ' more to discover')));
    h.append(box);
  }
  const ver = el('p', { class: 'ver' }, 'Puzzle Box version ' + VERSION); h.append(ver); offlineReady().then(ok => { if (ok != null) ver.textContent += ok ? '  ·  ✓ ready to use with no internet' : '  ·  still saving itself for use with no internet: stay online a little longer'; }); drawCoins();
}
let clockT = 0;
function stopClock() { clearInterval(clockT); clockT = 0; const c = $('#clock'); if (c) c.hidden = true; }
function openGame(g, from, resume) {
  App.cur = g; $('#home').hidden = true; $('#game').hidden = false;
  $('#title').textContent = g.name; $('#gicon').src = icon(g.icon);
  const b = bandOf(), names = levelsOf(g), nl = names.length;
  const ctx = {
    game: g, stage: $('#stage'), band: b, names, nl, level: 0, frac: 0, manual: null, wrongs: 0, got: 0, total: 0, won: false, coinsHere: 0, checked: false, paid: false, prompt: '', timed: false, seed: 0, t0: 0, _skip: 0, _check: null, _new: null,
    status(t) {
      // "Found 2 of 8. Tap three…" is split: the instruction stays on its own line, the count goes to its own strip with a bar
      let prog = null;
      if (typeof t === 'string') { const m = t.match(/^\s*((?:[A-Za-zÀ-ÿ]+ )?(\d+) (?:of|\/) (\d+)(?: [a-z]+)?)[.:]?\s*([\s\S]*)$/); if (m) { const step = /^(Puzzle|Question|Word|Round)/.test(m[1]); prog = { txt: m[1], n: +m[2] - (step ? 1 : 0), m: +m[3] }; t = m[4] || ctx._inst || ''; if (m[4]) ctx._inst = m[4]; } else if (t) ctx._inst = t; }
      const pr = $('#progress'); pr.hidden = !prog || prog.m <= 1; if (prog) { pr.firstElementChild.textContent = prog.txt; pr.querySelector('u').style.width = Math.max(0, Math.min(100, 100 * prog.n / (prog.m || 1))) + '%'; }
      const s = $('#status'); s.innerHTML = ''; s.append(...[].concat(t)); if (ctx.prompt) s.prepend(el('button', { class: 'pill o spk', style: 'padding:6px 12px', onclick: () => speak(ctx.prompt) }, '🔊')); offerClock(); },
    say(t) { ctx.prompt = t; const s = $('#status'); if (s && !s.querySelector('.spk')) s.prepend(el('button', { class: 'pill o spk', style: 'padding:6px 12px', onclick: () => speak(ctx.prompt) }, '🔊')); if (b === 0 || g.voice) speak(t); },
    setCheck(fn) { ctx._check = fn; $('#btnCheck').hidden = !fn; },
    setNew(fn) { ctx._new = fn; },
    goal(n) { ctx.total = n; },
    // which level one item on this board comes from: mostly the dial's level, sometimes the next one up, and about one in four from below as revision
    // a delayed step that is dropped if the board has been replaced or left in the meantime
    after(fn, ms) { const g0 = App.gen; return setTimeout(() => { if (App.gen === g0) fn(); }, ms); },
    pickLevel() { if (ctx.star != null) return { l: ctx.star, rev: false }; const r = Math.random(); if (ctx.level > 0 && r < 0.25) return { l: RI(0, ctx.level - 1), rev: true }; if (ctx.level < Math.min(nl, levelLimit(g)) - 1 && Math.random() < ctx.frac) return { l: ctx.level + 1, rev: false }; return { l: ctx.level, rev: false }; },
    // pay for n right answers. Wrong answers never cost anything
    earn(n = 1, o = {}) {
      track(g.id, 'right', n); if (o.key) { trackMiss(o.key, -1); Facts.note(o.key, true); }
      ctx.got += n; saveOpen(); if (ctx._skip > 0) { ctx._skip -= n; return 0; }
      if (!ctx.pays) return 0;
      const c = (o.coins != null ? o.coins : (o.l != null ? o.l : ctx.level) + 1) * n; ctx.coinsHere += c; return addCoins(c);
    },
    miss(key) { ctx.wrongs++; ctx._qm = true; track(g.id, 'wrong'); if (key) { trackMiss(key); Facts.note(key, false); } },
    // for games with a Check button: each newly right answer pays once; wrong ones only count on the first check
    grade(ok, bad) { if (!ctx.checked && bad) { track(g.id, 'wrong', bad); ctx.wrongs += bad; } ctx.checked = true; const inc = ok - ctx._best; if (inc > 0) { ctx._best = ok; ctx.earn(inc); } },
    win(msg) {
      if (ctx.won) return; ctx.won = true; { const u = $('#progress u'); if (u) u.style.width = '100%'; } store.set('open', null); const T = (Date.now() - ctx.t0) / 1000;
      confetti(); toast(msg || pick(CHEERS)); track(g.id, 'wins');
      if (ctx.star != null && live()) {
        // a star check: ten questions at one level (or one triangle board) with few slips earns that level's star, once
        const L = ctx.star, right = ctx._sr != null ? ctx._sr : null, pass = right != null ? right >= 8 : ctx.wrongs <= 2; ctx.star = null;
        if (pass) { const before = stars(), o = starDone(); o[g.id + '|' + L] = dayKey(); store.set('lstar', o); const ng = App.games.find(x => x.stars && x.stars > before && x.stars <= stars() && fits(x, b));
          msg = 'You got a star!'; sfx('fan'); speak(ng ? 'You got a star! A new game is open!' : 'You got a star!'); banner('⭐ A STAR!', ng ? 'New game unlocked: ' + ng.name + '!' : `You have ${stars()} star${stars() === 1 ? '' : 's'}.`, { cls: 'gold', coins: true, ms: 2600 }); setTimeout(() => addCoins(10), 1200); }
        else { msg = right != null ? `${right} out of 10. Nearly a star!` : 'Nearly a star!'; speak('Nearly a star. You can try again.'); toast(msg + ' You need 8. Try again any time.', false); }
        ctx._starMsg = msg;
      }
      if (!g.fun && live()) {
        if (!g.noBonus && ctx.pays) { const bonus = 2 * (ctx.level + 1); ctx.coinsHere += bonus; setTimeout(() => addCoins(bonus), 500); }
        const key = g.id + '|' + ctx.level, tm = store.get('tm', {}), med = (tm[key] || []).length >= 2 ? median(tm[key]) : 0;
        if (ctx.timed) clockWon(key, T); else if (clockT === 0 && ctx.clockLost) { }
        if (ctx.manual == null && !g.noDial && !ctx._wasStar) {
          const bc = store.get('bc', {}), n = bc[g.id] || 0; bc[g.id] = n + 1; store.set('bc', bc);
          const clean = ctx.wrongs === 0, d = ctx.wrongs >= 3 ? -0.2 : clean ? (n < 3 ? 1 : med && T < med ? 0.3 : 0.1) : ctx.wrongs === 1 ? 0.05 : 0;
          const before = shownLevel(g); dialSet(g, dialGet(g) + d); if (shownLevel(g) > before) setTimeout(() => toast('Level ' + shownLevel(g) + '! The next one is harder.'), 1900);
        }
        if (ctx.wrongs === 0 && !ctx.timed) { (tm[key] = tm[key] || []).push(Math.round(T)); if (tm[key].length > 5) tm[key].shift(); store.set('tm', tm); }
        questDone(g.id);
      }
      if (!g.fun) funWorked(); endBoard(true);
      stopClock();
      if (!g.noNew) setTimeout(() => { const s = $('#status'); if (!s.querySelector('.next')) s.append(el('button', { class: 'pill g next', onclick: () => go(false) }, g.fun ? 'Play again ▶' : 'Next puzzle ▶')); }, 80);
      if (!g.noNew) ctx.after(() => winCard(msg), g.winDelay || 900);
    },
    restart() { start(); }
  };
  // finishing a board is announced by a card in the middle of the screen, not just a passing message
  function winCard(msg) {
    closeWinCard(); const gate = el('div', { class: 'gate winGate' }), shut = () => gate.remove(), more = g.winMore;
    gate.append(el('div', { class: 'card', style: 'max-width:460px;text-align:center' }, el('img', { src: icon('trophy'), alt: '', style: 'width:110px;height:110px' }), el('h3', { style: 'font-size:30px;margin:4px 0' }, g.fun ? (msg || 'Game over') : ctx._starMsg || 'Puzzle finished!'),
      !g.fun && live() && ctx.coinsHere ? el('p', { class: 'big', style: 'margin:6px 0 12px' }, el('span', { class: 'coin' }, el('i'), el('b', {}, '+' + ctx.coinsHere)), ' coins from this puzzle') : null,
      el('div', { class: 'row', style: 'justify-content:center' }, el('button', { class: 'pill g', id: 'wcNext', style: 'font-size:22px;padding:12px 22px', onclick: () => { shut(); go(false); } }, g.fun ? 'Play again ▶' : 'Next puzzle ▶'), el('button', { class: 'pill s', id: 'wcStay', onclick: shut }, more || 'Look at it'), el('button', { class: 'pill s', id: 'wcHome', onclick: () => { shut(); back(); } }, '◀ Home'))));
    gate.onpointerdown = e => { if (e.target === gate) shut(); }; document.body.append(gate);
  }
  if (g.fun) ctx.manual = Math.min(store.get('fl_' + g.id, 0), nl - 1);
  const saveOpen = () => { if (live() && !g.fun && !g.noResume && !ctx.won) store.set('open', { id: g.id, seed: ctx.seed, got: ctx.got, level: ctx.level, frac: ctx.frac }); };
  // ---- the clock: an extra ladder at each level. Each win shortens it, two misses ease it
  const ckey = () => g.id + '|' + ctx.level;
  function clockState() {
    const all = store.get('ck', {}), k = ckey(); if (all[k]) return all[k];
    const tm = (store.get('tm', {})[k] || []); if (tm.length < 2) return null;
    const t0 = Math.max(8, Math.round(median(tm) * 0.9 * (b === 2 ? 0.8 : 1))); return { t: t0, t0, floor: Math.max(5, Math.round(t0 * 0.4)), miss: 0, fresh: true };
  }
  function offerClock() {
    if (b === 0 || g.fun || g.noClock || !live() || !ctx.pays || ctx.timed || ctx.got || ctx.won || ctx.checked || ctx.manual != null) return; const cs = clockState(); if (!cs) return;
    const s = $('#status'); if (s.querySelector('.clk')) return; const mast = store.get('mast', {})[ckey()];
    s.append(el('button', { class: 'pill b clk', onclick: () => { ctx.timed = true; start(); } }, el('img', { src: icon('clock'), alt: '', style: 'width:22px;height:22px;vertical-align:-4px;margin-right:4px' }), mast ? 'Mastered. Race again' : 'Beat the clock: ' + cs.t + ' s'));
  }
  function runClock() {
    const cs = clockState(); if (!cs) { ctx.timed = false; return; } const bar = $('#clock'), fill = bar.firstElementChild; bar.hidden = false; const end = Date.now() + cs.t * 1000;
    clearInterval(clockT); clockT = setInterval(() => {
      const left = (end - Date.now()) / (cs.t * 1000); fill.style.transform = `scaleX(${Math.max(0, left)})`;
      if (left <= 0) { stopClock(); ctx.timed = false; ctx.clockLost = true; const all = store.get('ck', {}), k = ckey(); cs.fresh = false; cs.miss++; if (cs.miss >= 2) { cs.t = Math.min(cs.t0, Math.round(cs.t / 0.9)); cs.miss = 0; } all[k] = cs; store.set('ck', all); toast('Time is up. Finish it for the normal coins.', false); }
    }, 150);
  }
  function clockWon(k) {
    const all = store.get('ck', {}), cs = clockState(); if (!cs) return; const span = Math.max(1, cs.t0 - cs.floor), pct = 25 + 75 * Math.min(1, (cs.t0 - cs.t) / span), extra = Math.max(1, Math.round(ctx.coinsHere * pct / 100));
    setTimeout(() => { toast('You beat the clock! ' + extra + ' bonus coins.'); addCoins(extra); }, 1300);
    if (cs.t <= cs.floor) { const m = store.get('mast', {}); if (!m[k]) { m[k] = 1; store.set('mast', m); setTimeout(() => toast('Level mastered!'), 2600); } }
    cs.fresh = false; cs.miss = 0; cs.t = Math.max(cs.floor, Math.round(cs.t * 0.9)); all[k] = cs; store.set('ck', all);
  }
  // write this board to the log once: when it is won, left, or replaced by a new one. Untouched boards are not counted.
  // Seconds are time actually playing: a gap of more than 45 seconds between touches counts as 45.
  function endBoard(won) {
    if (ctx._logged || !ctx.t0) return; if (!won && !(ctx.got > 0 || ctx.wrongs > 0 || ctx.touched)) return; ctx._logged = true; App.tick && App.tick();
    logBoard(g.id, ctx.level, won, ctx.got, ctx.wrongs, ctx.act / 1000, ctx.coinsHere);
  }
  function start(keep) {
    endBoard(false);
    if (padResolve) padResolve(null); stopSpeak(); stopClock(); closeWinCard();
    App.gen = (App.gen || 0) + 1;
    ctx.stage.innerHTML = ''; ctx.stage.scrollTop = 0; ctx.setCheck(null); ctx._new = null; ctx.prompt = ''; ctx.wrongs = 0; ctx.checked = false; ctx.got = 0; ctx.total = 0; ctx.won = false; ctx.coinsHere = 0; ctx.clockLost = false; ctx._skip = 0; ctx._best = 0; ctx._inst = ''; ctx._seen = null; ctx.touched = false; ctx.stage.onpointerdown = () => { ctx.touched = true; }; ctx.t0 = 0; ctx._logged = false; ctx.act = 0; ctx.lastAct = Date.now(); App.tick = () => { const n = Date.now(); ctx.act += Math.min(45000, n - ctx.lastAct); ctx.lastAct = n; };
    if (keep) { ctx.level = Math.min(keep.level, nl - 1); ctx.frac = keep.frac || 0; ctx.seed = keep.seed; ctx._skip = keep.got; }
    else { const d = ctx.manual != null ? ctx.manual + 1 : dialGet(g); ctx.level = Math.min(nl - 1, Math.floor(d) - 1); ctx.frac = d - Math.floor(d); ctx.seed = (Math.random() * 4294967296) >>> 0; }
    // ages 5 and 6: each level of a few games has a star to win. The lowest level without one, up to where the child is playing, is on offer
    const starAt = b === 0 && g.starCheck && live() && !keep ? (() => { const d = Math.min(nl - 1, Math.floor(dialGet(g)) - 1), o = starDone(); for (let L = 0; L <= d; L++) if (!o[g.id + '|' + L]) return L; return null; })() : null;
    ctx._wasStar = ctx.star != null; ctx._starMsg = ''; ctx._sr = null; ctx._qm = false; if (ctx.star != null) { ctx.level = ctx.star; ctx.frac = 0; }
    const lv = $('#levels'); lv.innerHTML = '';
    if ((App.parent || g.fun) && nl > 1) names.forEach((name, i) => lv.append(el('button', { class: 'chip' + (i === ctx.level ? ' on' : ''), onclick: () => { ctx.manual = i; if (g.fun) store.set('fl_' + g.id, i); start(); } }, name)));
    else if (ctx.star != null) lv.append(el('span', { class: 'chip on', id: 'starChip', style: 'background:#ffd43b;color:#5c3d00' }, '⭐ Star check: ' + names[ctx.star]), el('button', { class: 'chip', id: 'starStop', onclick: () => { ctx.star = null; start(); } }, 'Stop the star check'));
    else if (!g.fun && !g.folder && nl > 1) lv.append(el('span', { class: 'chip on' }, (store.get('mast', {})[ckey()] ? '🏅 ' : '') + 'Level ' + (ctx.level + 1) + (names[ctx.level] ? ': ' + names[ctx.level] : '')));
    if (starAt != null && ctx.star == null && !App.parent) lv.append(el('button', { class: 'pill gold', id: 'starGo', style: 'padding:6px 14px', onclick: () => { ctx.star = starAt; sfx('up'); speak('Star check! Get eight right for a star.'); start(); } }, '⭐ Try for a star: ' + names[starAt]));
    $('#btnNew').hidden = !!g.noNew; $('#btnNew').textContent = PHONE ? '🔄 New' : '🔄 New puzzle';
    { // a game whose idea has not been learned yet can be played, but pays nothing, and says how to switch coins on
      const need = live() ? earnNeed(g) : null; ctx.pays = !need; document.querySelectorAll('#game .coinSlot').forEach(n => n.classList.toggle('off', !!need)); let note = $('#earnNote'); if (!note) { note = el('div', { id: 'earnNote' }); $('#stage').before(note); } note.hidden = !need; note.innerHTML = '';
      if (need) note.append(el('span', {}, '🪙 No coins here yet. Finish ' + need.text + ' and this game pays coins for good.' + (need.wait ? ' The next idea opens tomorrow.' : '')), need.wait ? null : el('button', { class: 'pill o', id: 'earnGo', style: 'padding:4px 12px;margin-left:8px', onclick: () => leave(need.go) }, need.next ? 'Start learning' : 'Go to the lesson')); }
    ctx.status('');
    if (g.fun && !App.parent && !ctx.paid) {
      const cost = funCost(g), wait = funNeedsWork(), can = !wait && coins() >= cost, C = CFG(); lv.innerHTML = ''; $('#btnNew').hidden = true;
      const play = () => { if (spendCoins(cost)) { store.set('fun_' + today(), funN() + 1); { const w = store.get('funw', null); store.set('funw', { d: today(), n: (w && w.d === today() ? w.n || 0 : 0) + 1 }); } ctx.paid = true; track(g.id, 'plays'); start(); } };
      ctx.stage.append(el('div', { class: 'card', style: 'text-align:center;max-width:520px' }, el('img', { src: icon(g.icon), alt: '', style: 'width:140px;height:140px' }),
        el('h3', {}, wait ? 'Finish one puzzle first' : !cost ? 'Your free game for today!' : can ? `Play for ${cost} coins?` : `This game costs ${cost} coins.`),
        el('p', { class: 'big' }, wait ? (funGap() > 1 ? `You have had ${funGap()} fun games.` : 'You have just had a fun game.') + ' Finish one learning puzzle, then come back and play again.' : !cost ? 'The first fun game each day is free.' : `You have ${coins()}. After the free one, a fun game costs one coin in every ${Math.round(100 / C.fpct)} you have` + (g.costMul > 1 ? ', and this game costs double.' : '.') + (can ? '' : ' Earn coins by doing puzzles.')),
        el('div', { class: 'row', style: 'justify-content:center' }, can ? el('button', { class: 'pill g', id: 'payPlay', style: 'font-size:24px;padding:14px 30px', onclick: play }, 'Play ▶') : null, el('button', { class: 'pill s', id: 'payBack', onclick: back }, wait ? 'Choose a puzzle' : 'Back'))));
      return;
    }
    ctx.t0 = Date.now();
    const orig = Math.random; Math.random = mulberry(ctx.seed);     // the board comes from a seed, so it can be rebuilt exactly after the app is closed
    try { g.start(ctx); } finally { Math.random = orig; }
    if (ctx.timed) runClock();
  }
  // leaving a started board before 80% costs one coin; after that, or before the first right answer, it is free
  function leave(then) {
    const frac = ctx.total ? ctx.got / ctx.total : 0, fee = live() && !g.fun && !g.noQuitFee && ctx.pays && ctx.got > 0 && !ctx.won && frac < 0.8;
    const started = !ctx.won && !g.folder && (ctx.got > 0 || ctx.wrongs > 0 || ctx.touched) && !(g.fun && !App.parent && !ctx.paid);
    if (!started) { if (!fee) store.set('open', null); return then(); }
    const text = fee ? (coins() > 0 ? 'Leaving now costs 1 coin. Finish it and you keep everything.' : 'You are so close. Keep going!') : g.fun && !App.parent ? 'Leaving ends this game. It still counts as your fun game.' : 'This puzzle will be gone if you leave.';
    confirmBox('Leave this puzzle?', text, 'Leave', 'Keep playing', yes => { if (!yes) return; endBoard(false); if (fee) { spendCoins(Math.min(1, coins())); if (ctx.manual == null && !g.noDial) dialSet(g, dialGet(g) - 0.2); } store.set('open', null); then(); });
  }
  const back = () => from ? openGame(from) : showHome();
  function go(ask) { const f = () => { ctx.paid = false; ctx.timed = false; ctx._new ? ctx._new() : start(); }; ask ? leave(f) : f(); }
  $('#btnNew').onclick = () => go(true);
  $('#btnCheck').onclick = () => ctx._check && ctx._check();
  $('#btnBack').onclick = () => leave(back);
  $('#btnBack').textContent = from ? '◀ Back' : '◀ Home';
  drawCoins(); start(resume);
}
function board(ctx, w, h) { const s = sv('svg', { class: 'board', viewBox: `0 0 ${w} ${h}` }); ctx.stage.append(s); return s; }

// ================= splash: the box opens and letters, numbers and signs burst out
function splash(newer) {
  const old = $('#splash'); if (old) old.remove();
  const cv = el('canvas'), txt = el('div', { class: 'spTxt' }), sp = el('div', { id: 'splash' }, cv, txt); document.body.append(sp);
  const g = cv.getContext('2d'), INK = '#1f2a44', COLS = ['#ff8a65', '#4dd9c0', '#ffd24a', '#a79bff', '#ff6f91', '#5ec8ff', '#9be15d', '#ffffff'];
  const LET = 'ABCDEFGHKMNPQRSTWYZabdeghkmnprt'.split(''), NUM = '0123456789'.split(''), SIGN = ['+', '−', '×', '÷', '=', '<', '>', '%', '½', '¼'], rnd = (a, b) => a + Math.random() * (b - a);
  let W, H, D, S, BX, BY, t0, parts = [], raf = 0, last = 0, alive = true;
  const TH = 0.60, PH = 0.50, cT = Math.cos(TH), sT = Math.sin(TH), cP = Math.cos(PH), sP = Math.sin(PH), BA = 100, BB = 100, BH = 128;
  const P3 = (x, y, z) => [x * cT + z * sT, -y * cP + (-x * sT + z * cT) * sP];
  function size() { D = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * D; cv.height = H * D; const land = W > H; S = Math.min(W, H) / 820; BX = land ? W * 0.29 : W * 0.5; BY = land ? H * 0.66 : H * 0.70; }
  function begin() {
    cancelAnimationFrame(raf); size(); parts = []; t0 = performance.now(); const n = 90;
    for (let i = 0; i < n; i++) {
      const r = i % 10, ch = r < 4 ? pick(NUM) : r < 7 ? pick(LET) : r < 9 ? pick(SIGN) : 'x', a = (W > H ? rnd(0.10, 0.72) : rnd(0.2, 0.8)) * Math.PI, spd = rnd(900, 2000) * S, sz = rnd(44, 78) * S;
      parts.push({ ch, x: BX + rnd(-60, 60) * S, y: BY + 10 * S, vx: Math.cos(a) * spd * (W > H ? 1.9 : 1.1), vy: -Math.sin(a) * spd, sz, rot: rnd(-3, 3), vr: rnd(-9, 9), col: pick(COLS), round: Math.random() < .35, born: 1.25 + Math.random() * 0.45, ph: rnd(0, 6.3), fq: rnd(1.2, 2.4), amp: rnd(25, 70) * S, floor: H - sz * 0.5 - rnd(0, 34) * S, done: false, tw: rnd(0, 6.3) });
    }
    parts.sort((a, b) => a.sz - b.sz); last = t0; raf = requestAnimationFrame(frame);
  }
  function tile(p, night) {
    const h = p.sz / 2; g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.scale(1, p.done ? 1 : 0.78 + 0.22 * Math.abs(Math.cos(p.tw + p.y / 90)));
    const path = () => { g.beginPath(); if (p.round) g.arc(0, 0, h, 0, 6.3); else if (g.roundRect) g.roundRect(-h, -h, p.sz, p.sz, p.sz * .24); else g.rect(-h, -h, p.sz, p.sz); };
    g.save(); g.translate(0, 5 * S); g.globalAlpha = .35; g.fillStyle = night ? '#0b0f20' : '#b9ab8d'; path(); g.fill(); g.restore();
    g.fillStyle = p.col; path(); g.fill(); g.lineWidth = 3.5 * S; g.strokeStyle = INK; g.stroke();
    g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = (p.ch === 'x' ? 'italic ' : '') + `900 ${p.sz * .64}px ui-rounded,"Arial Rounded MT Bold",Arial,sans-serif`; g.fillText(p.ch, 0, p.sz * .04); g.restore();
  }
  const poly = (pts, fill) => { g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fillStyle = fill; g.fill(); g.stroke(); };
  function flap(p1, p2, n, len, ang) { const c = Math.cos(ang), sn = Math.sin(ang), tip = q => P3(q[0] - n[0] * c * len, q[1] + sn * len, q[2] - n[1] * c * len); return [P3(...p1), P3(...p2), tip(p2), tip(p1)]; }
  function setup(t, open) { const sh = t > 0.25 && t < 0.9 ? Math.sin(t * 46) * 5 * S : 0, pop = open > 0 && open < 1 ? -12 * S * Math.sin(open * Math.PI) : 0, k = S * 1.25; g.translate(BX + sh, BY + pop + BH * cP * k); g.rotate(sh * 0.006); g.scale(k, k); g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = INK; }
  function flaps(open, which) {
    const e = open * open * (3 - 2 * open), a = BA, b = BB, h = BH, A1 = e * 2.5, A2 = e * 2.3;
    const F = { back: [[-a, h, -b], [a, h, -b], [0, -1], b * .98, A2, '#f3bd7e'], right: [[a, h, -b], [a, h, b], [1, 0], a * .98, A1, '#edb06c'], front: [[a, h, b], [-a, h, b], [0, 1], b * .98, A2, '#f6c88f'], left: [[-a, h, b], [-a, h, -b], [-1, 0], a * .98, A1, '#f3bd7e'] };
    for (const n of which) { const f = F[n]; poly(flap(f[0], f[1], f[2], f[3], f[4]), f[5]); }
  }
  function frame(now) {
    if (!alive) return; const t = (now - t0) / 1000, dt = Math.min((now - last) / 1000, 0.033); last = now; const night = document.body.classList.contains('night'), a = BA, b = BB, h = BH;
    g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); const open = Math.max(0, Math.min(1, (t - 0.9) / 0.35));
    if (open > 0) { const gr = g.createRadialGradient(BX, BY - 60 * S, 0, BX, BY - 60 * S, 520 * S), c = night ? '127,141,255' : '255,210,74'; gr.addColorStop(0, `rgba(${c},${0.55 * open})`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
    g.save(); setup(t, open); if (open > 0.5) flaps(open, ['back', 'right']);
    poly([P3(-a, h, -b), P3(a, h, -b), P3(a, 0, -b), P3(-a, 0, -b)], '#8a5424'); poly([P3(a, h, -b), P3(a, h, b), P3(a, 0, b), P3(a, 0, -b)], '#774618'); g.restore();
    let moving = false;
    for (const p of parts) {
      if (t < p.born) { moving = true; continue; }
      if (!p.done) {
        moving = true; p.vx -= p.vx * 1.9 * dt; p.vy -= p.vy * 1.9 * dt; p.vy += 330 * S * dt; const sway = Math.cos((t + p.ph) * p.fq) * p.amp * (p.vy > 0 ? 1 : 0.2);
        p.x += (p.vx + sway) * dt; p.y += p.vy * dt; p.vr -= p.vr * 1.2 * dt; p.rot += p.vr * dt + (p.vy > 0 ? Math.cos((t + p.ph) * p.fq) * 0.9 * dt : 0);
        if (p.x < p.sz / 2) { p.x = p.sz / 2; p.vx = Math.abs(p.vx) * .5; } if (p.x > W - p.sz / 2) { p.x = W - p.sz / 2; p.vx = -Math.abs(p.vx) * .5; }
        if (p.y >= p.floor && p.vy > 0) { p.y = p.floor; p.done = true; p.rot = Math.round(p.rot / (Math.PI / 2)) * (Math.PI / 2) + rnd(-.22, .22); }
      }
      tile(p, night);
    }
    g.save(); setup(t, open);
    poly([P3(-a, h, -b), P3(-a, h, b), P3(-a, 0, b), P3(-a, 0, -b)], '#c97f3c'); poly([P3(-a, h, b), P3(a, h, b), P3(a, 0, b), P3(-a, 0, b)], '#e9a15b');
    const c = P3(0, h * .5, b); g.save(); g.transform(cT, -sT * sP, 0, cP, c[0], c[1]); g.fillStyle = INK; g.font = '900 78px ui-rounded,"Arial Rounded MT Bold",Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 0, 4); g.restore();
    if (open > 0.5) flaps(open, ['front', 'left']); else flaps(open, ['back', 'front', 'right', 'left']); g.restore();
    if (moving || t < 2.6) raf = requestAnimationFrame(frame);
  }
  const close = () => { alive = false; cancelAnimationFrame(raf); removeEventListener('resize', begin); sp.classList.add('out'); setTimeout(() => sp.remove(), 400); };
  function fill(v) {
    txt.innerHTML = ''; txt.append(el('h1', {}, 'Puzzle Box'), el('div', { class: 'spVer' }, 'Version ' + VERSION));
    if (v) txt.append(el('div', { class: 'spNew' }, el('i'), 'Version ' + v + ' is ready'), el('button', { class: 'spBtn', id: 'spUpdate', onclick: () => {
      txt.querySelectorAll('button').forEach(x => x.remove()); const note = el('div', { class: 'spVer' }, 'Updating…'), bar = el('div', { class: 'bar2' }, el('i')); txt.append(note, bar); setTimeout(() => bar.firstChild.style.width = '90%', 50);
      updateTo(v).then(ok => { if (ok) return location.reload(); note.textContent = 'The update could not finish. Check the internet and try again later.'; bar.remove(); txt.append(el('button', { class: 'spBtn', id: 'spStart', style: 'margin-top:18px', onclick: close }, 'Play ', el('i', { class: 'tri' }))); });
    } }, 'Update now'),
      el('button', { class: 'spBtn alt', id: 'spStart', onclick: close }, 'Not now, just play ', el('i', { class: 'tri' })));
    else txt.append(el('button', { class: 'spBtn', id: 'spStart', style: 'margin-top:34px', onclick: close }, 'Start ', el('i', { class: 'tri' })));
  }
  fill(newer); addEventListener('resize', begin); begin(); setTimeout(() => txt.classList.add('in'), newer === undefined ? 1900 : 300);
  if (newer === undefined) newestVersion().then(v => { if (v && verNewer(v, VERSION) && document.body.contains(sp)) fill(v); });
}
// ================= the device's Back button (Android) or back swipe goes back one step inside the app instead of closing it
// While anything is open on top of the home screen, one extra history entry is kept. Back removes that entry, the app steps back once, and the entry is put back if there is still something open.
const Back = {
  armed: false,
  deep() { return !$('#pad').hidden || !!document.querySelector('.gate') || !$('#game').hidden || !!document.querySelector('#home [data-child]'); },
  sync() { if (Back.deep() && !Back.armed) { try { history.pushState({ pb: 1 }, ''); Back.armed = true; } catch (e) { } } },
  step() {
    if (!$('#pad').hidden && padResolve) return padResolve(null);
    const gates = document.querySelectorAll('.gate'), top = gates[gates.length - 1];
    if (top) { const no = top.querySelector('#cbNo'); return no ? no.click() : top.remove(); }
    if (!$('#game').hidden) return $('#btnBack').click();
    if (document.querySelector('#home [data-child]')) return showHome();
  },
  start() {
    addEventListener('popstate', () => { Back.armed = false; if (Back.deep()) Back.step(); setTimeout(Back.sync, 0); });
    const mo = new MutationObserver(() => Back.sync()); mo.observe(document.body, { childList: true }); mo.observe($('#home'), { childList: true });
    [$('#game'), $('#pad')].forEach(n => mo.observe(n, { attributes: true, attributeFilter: ['hidden'] })); Back.sync();
  }
};
// ================= updates
// Fetch and store version v, then say whether it is in place. The new version's worker is asked for under its own address, so no
// stale copy anywhere on the way can answer; it stores every file under that file's own content address; only then is the page reloaded.
function updateTo(v) {
  return new Promise(res => {
    if (!navigator.serviceWorker || !window.caches || location.protocol === 'file:') return res(false);
    navigator.serviceWorker.register('sw.js?v=' + v).catch(() => { }); const t0 = Date.now();
    const again = () => { if (Date.now() - t0 > 90000) res(false); else setTimeout(tick, 600); };
    const tick = () => caches.has('puzzlebox-' + v).then(has => !has ? again() : navigator.serviceWorker.getRegistration().then(reg => reg && reg.active && !reg.installing && !reg.waiting && reg.active.scriptURL.indexOf('v=' + v) >= 0 && reg.active.state === 'activated' ? res(true) : again())).catch(again);
    tick();
  });
}
function hardReload() {
  const go = () => location.reload();
  try {
    const jobs = []; if (window.caches) jobs.push(caches.keys().then(ks => Promise.all(ks.map(k => caches.delete(k)))));
    if (navigator.serviceWorker) jobs.push(navigator.serviceWorker.getRegistrations().then(rs => Promise.all(rs.map(r => r.unregister().catch(() => { })))));
    Promise.all(jobs).then(go, go); setTimeout(go, 4000);
  } catch (e) { go(); }
}
function newestVersion() {
  if (location.protocol !== 'https:' && location.protocol !== 'http:') return Promise.resolve('');
  const ask = fetch('version.json?t=' + Date.now(), { cache: 'no-store' }).then(r => r.json()).then(j => String(j.v || ''));
  return Promise.race([ask, new Promise(r => setTimeout(() => r(''), 4000))]).catch(() => '');
}
// true once every file is stored on the device, false while that is still under way, null where it cannot be known
function offlineReady() { if (!navigator.serviceWorker || !window.caches || location.protocol === 'file:') return Promise.resolve(null); return caches.has('puzzlebox-' + VERSION).then(has => has ? caches.open('puzzlebox-' + VERSION).then(c => c.keys()).then(k => k.length >= 100) : false).catch(() => null); }
const warm = [];
function warmImages() { const want = new Set(['coin', 'padlock', 'guest', 'parentkey', 'quest', 'clock', 'mysterybox', 'trophy', 'mastered']); App.games.forEach(g => want.add(g.icon)); [...want].map(icon).concat(players().map(p => avatarSrc(p.avatar))).forEach(src => { const i = new Image(); i.decoding = 'async'; i.src = src; warm.push(i); }); }
function checkVersion(manual) {
  newestVersion().then(v => {
    if (v && verNewer(v, VERSION)) { if (!$('#splash') && (manual || !App.cur)) splash(v); }
    else if (manual) toast(!v ? 'Could not check. Are you online?' : 'This is the newest version (' + VERSION + ').', !!v);
  });
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) checkVersion(false); });
