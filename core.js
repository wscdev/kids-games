'use strict';
const VERSION = 4;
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
  key(k) { return 'pb_' + (k.startsWith('g_') ? k : 'u' + App.player + '_' + k); },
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

// ================= feedback and voice
let toastT = 0;
function toast(msg, ok = true) {
  const t = $('#toast'); t.textContent = msg; t.className = ok ? '' : 'bad'; t.style.opacity = 1;
  clearTimeout(toastT); toastT = setTimeout(() => t.style.opacity = 0, 1700);
}
function confetti() {
  const c = $('#confetti'), em = ['⭐', '🎉', '✨', '🌟', '🎈', '💜', '💚', '🧡'];
  for (let i = 0; i < 26; i++) {
    const s = el('span', { style: `left:${Math.random() * 100}%;animation-delay:${Math.random() * 0.5}s;font-size:${22 + Math.random() * 22}px` }, pick(em));
    c.append(s); setTimeout(() => s.remove(), 2600);
  }
}
const CHEERS = ['Brilliant!', 'You did it!', 'Super work!', 'Amazing!', 'Fantastic!', 'Great thinking!'];
function speak(text) {
  try {
    if (!window.speechSynthesis || store.get('g_cfg', {}).mute) return;
    speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(String(text)); u.lang = 'en-US'; u.rate = 0.85; u.pitch = 1.1; speechSynthesis.speak(u);
  } catch (e) { }
}
function stopSpeak() { try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) { } }

// ================= settings, rewards (Magen David segments) and tracking
const CFG = () => Object.assign({ ups: 5, funCost: 1, cap: 0 }, store.get('g_cfg', {}));
const players = () => store.get('g_players', []);
const RATES = {}, RATE_LABEL = {};
function rateFor(key) { const o = store.get('g_rates', {}); return key in o ? +o[key] : (key in RATES ? RATES[key] : 1); }
function wallet() { const u = store.get('units', 0), c = CFG(), per = 6 * c.ups; return { units: u, stars: Math.floor(u / per), segs: Math.floor((u % per) / c.ups) }; }
const today = () => new Date().toISOString().slice(0, 10);
function addUnits(n) {
  if (!(n > 0) || App.player < 0) return 0;
  const c = CFG(), h = store.get('hist', {}), d = today(), cap = c.cap * 6 * c.ups;
  if (cap > 0 && (h[d] || 0) >= cap) return 0;
  const before = wallet().stars; store.set('units', store.get('units', 0) + n); h[d] = (h[d] || 0) + n; store.set('hist', h); drawWallet(true);
  if (wallet().stars > before) { confetti(); toast('A whole star! ✡'); }
  return n;
}
function spendStars(n) { const c = CFG(), cost = n * 6 * c.ups, u = store.get('units', 0); if (u < cost) return false; store.set('units', u - cost); drawWallet(); return true; }
function track(id, field, n = 1) { if (App.player < 0 || !(n > 0)) return; const s = store.get('stats', {}); const r = s[id] = s[id] || { right: 0, wrong: 0, wins: 0, plays: 0 }; r[field] = (r[field] || 0) + n; store.set('stats', s); }
function trackMiss(key, d = 1) { if (!key || App.player < 0) return; const m = store.get('miss', {}); m[key] = Math.max(0, (m[key] || 0) + d); if (!m[key]) delete m[key]; store.set('miss', m); }
function starSVG(segs, size = 44) {
  const s = sv('svg', { viewBox: '-52 -52 104 104', width: size, height: size, style: 'vertical-align:middle;flex:0 0 auto' }), R = 48, r = R / Math.sqrt(3), P = (rad, deg) => [rad * Math.cos(deg * Math.PI / 180), rad * Math.sin(deg * Math.PI / 180)];
  for (let i = 0; i < 6; i++) s.append(sv('polygon', { points: [P(R, -90 + 60 * i), P(r, -120 + 60 * i), P(r, -60 + 60 * i)].map(p => p.join(',')).join(' '), fill: i < segs ? '#fcc419' : '#fff', 'fill-opacity': i < segs ? 1 : .55, stroke: '#e67700', 'stroke-width': 4, 'stroke-linejoin': 'round' }));
  s.append(sv('polygon', { points: [0, 1, 2, 3, 4, 5].map(i => P(r, -120 + 60 * i).join(',')).join(' '), fill: segs >= 6 ? '#fcc419' : '#fff9db', stroke: '#e67700', 'stroke-width': 4, 'stroke-linejoin': 'round' }));
  return s;
}
function walletNode(size) { const w = wallet(); return el('span', { class: 'wallet' }, starSVG(w.segs, size), el('b', {}, '× ' + w.stars)); }
function drawWallet(pop) { document.querySelectorAll('.walletSlot').forEach(n => { n.innerHTML = ''; if (App.player >= 0) { const w = walletNode(n.dataset.size || 38); n.append(w); if (pop) w.classList.add('pop'); } }); }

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
const KEYS = { num: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'], sign: ['+', '−', '×', '='], cmp: ['<', '>', '='] };
let padResolve = null;
function askInput(kind, cur = '', maxLen = 3) {
  return new Promise(resolve => {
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
    keys.innerHTML = ''; keys.className = single ? 'few' : ''; setAlt(null);
    KEYS[kind].forEach(k => keys.append(el('button', { class: 'key', onpointerdown: e => { e.preventDefault(); setAlt(null); put(k); if (single) done(val); } }, k)));
    $('#padDel').onpointerdown = e => { e.preventDefault(); clearTimeout(accT); val = single ? '' : val.slice(0, -1); fresh = false; show(); clear(); setAlt(null); };
    $('#padOk').onpointerdown = e => { e.preventDefault(); done(val); };
    pad.onpointerdown = e => { if (e.target === pad) done(null); };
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
        const order = Reco.rank(strokes, KEYS[kind]); lastStrokes = strokes.map(s => s.slice()); clear();
        if (order.length) { put(order[0]); setAlt(order.slice(1, 3)); if (single) accT = setTimeout(() => done(val), 1500); }
      }, single ? 750 : 1150);
    };
  });
}

// ================= app shell
function register(g) {
  App.games.push(g);
  if (g.rateMap) for (const k in g.rateMap) { RATES[g.id + '|' + k] = g.rateMap[k]; RATE_LABEL[g.id + '|' + k] = g.name + ': ' + (g.rateNames ? g.rateNames[k] : k); }
  else if (!g.fun) (g.levels || ['']).forEach((lv, i) => { RATES[g.id + '|' + i] = (g.rates || [1, 2, 3, 4])[i] || 1; RATE_LABEL[g.id + '|' + i] = g.name + (lv ? ': ' + lv : ''); });
}
function stars(id) { return (store.get('stats', {})[id] || {}).wins || 0; }
function showHome() {
  if (padResolve) padResolve(null); stopSpeak();
  App.cur = null; $('#game').hidden = true; const h = $('#home'); h.hidden = false; h.innerHTML = ''; h.scrollTop = 0;
  const P = players();
  if (!P.length) return setupScreen(h);
  if (App.player < 0 || !P[App.player]) { App.player = -1; return whoScreen(h); }
  const me = P[App.player], age = +me.age || 7;
  h.append(el('div', { class: 'me' }, avatarSVG(me.avatar, PHONE ? 60 : 84), el('div', { style: 'flex:1;min-width:0' }, el('h1', {}, me.name), el('span', { class: 'walletSlot', 'data-size': PHONE ? 40 : 52 })),
    el('button', { class: 'pill s', onclick: () => { App.player = -1; App.parent = false; showHome(); } }, '👥 Switch'), el('button', { class: 'pill s', onclick: () => parentGate(showParent) }, App.parent ? '🔓 Parent' : '🔒')));
  if (App.parent) h.append(el('p', { class: 'sub', style: 'background:#fff3bf;border-radius:12px;padding:8px 12px' }, 'Parent mode is on: every game is shown and fun games are free.'));
  const list = App.games.filter(g => App.parent || g.fun || (g.little ? age <= 6 : age >= 6));
  for (const gr of [...new Set(list.map(g => g.group))]) {
    h.append(el('h2', {}, gr));
    const box = el('div', { class: 'tiles' });
    list.filter(g => g.group === gr).forEach(g => {
      const n = stars(g.id);
      box.append(el('button', { class: 'tile', style: `background:${g.color}`, onclick: () => openGame(g) },
        el('div', { class: 'em' }, g.emoji), el('div', { class: 'nm' }, g.name), el('div', { class: 'st' }, g.fun ? `costs ✡ × ${CFG().funCost}` : n ? '🏆 ' + n : '')));
    });
    h.append(box);
  }
  h.append(el('p', { class: 'ver' }, 'Puzzle Box version ' + VERSION)); drawWallet();
}
function openGame(g) {
  App.cur = g; $('#home').hidden = true; $('#game').hidden = false;
  $('#title').textContent = g.emoji + ' ' + g.name; $('#bar').style.background = g.color;
  const nl = (g.levels || [1]).length;
  const ctx = {
    game: g, stage: $('#stage'), level: Math.min(store.get('lv_' + g.id, g.ageLevel ? g.ageLevel(+(players()[App.player] || {}).age || 7) : 0), nl - 1), _check: null, _new: null, wrongs: 0, checked: false, paid: false, prompt: '',
    status(t) { const s = $('#status'); s.innerHTML = ''; s.append(...[].concat(t)); if (ctx.prompt) s.prepend(el('button', { class: 'pill o', style: 'padding:6px 12px', onclick: () => speak(ctx.prompt) }, '🔊')); },
    say(t) { ctx.prompt = t; speak(t); },
    setCheck(fn) { ctx._check = fn; $('#btnCheck').hidden = !fn; },
    setNew(fn) { ctx._new = fn; },
    // pay for n correct items; three wrong tries on one puzzle stops its payouts
    earn(n = 1, o = {}) {
      track(g.id, 'right', n); if (o.key) trackMiss(o.key, -1);
      if (o.guard !== false && ctx.wrongs >= 3) return 0;
      return addUnits(rateFor(g.id + '|' + (o.rate != null ? o.rate : ctx.level)) * n);
    },
    miss(key) { ctx.wrongs++; track(g.id, 'wrong'); trackMiss(key || null); if (ctx.wrongs === 3) toast('Slow down and think. No more star pieces on this one.', false); },
    // for games with a Check button: only the first check of a puzzle pays
    grade(ok, bad) { if (ctx.checked) return; ctx.checked = true; track(g.id, 'wrong', bad); if (bad) ctx.wrongs += bad; track(g.id, 'right', ok); addUnits(rateFor(g.id + '|' + ctx.level) * ok); },
    win(msg) {
      confetti(); toast(msg || pick(CHEERS)); track(g.id, 'wins');
      if (g.levels && !g.fun) {
        const k = 'streak_' + g.id + '_' + ctx.level, s = ctx.wrongs === 0 ? store.get(k, 0) + 1 : 0; store.set(k, s);
        if (s >= 3 && ctx.level < nl - 1) { store.set(k, 0); ctx.level++; store.set('lv_' + g.id, ctx.level); setTimeout(() => toast('Level up! Next one is harder.'), 1800); }
      }
      if (!g.noNew) setTimeout(() => { const s = $('#status'); if (!s.querySelector('.next')) s.append(el('button', { class: 'pill g next', onclick: () => $('#btnNew').click() }, g.fun ? 'Play again ▶' : 'Next puzzle ▶')); }, 80);
    },
    restart() { start(); }
  };
  function start() {
    if (padResolve) padResolve(null); stopSpeak();
    ctx.stage.innerHTML = ''; ctx.stage.scrollTop = 0; ctx.setCheck(null); ctx._new = null; ctx.prompt = ''; ctx.wrongs = 0; ctx.checked = false; ctx.status('');
    const lv = $('#levels'); lv.innerHTML = '';
    (g.levels || []).forEach((name, i) => lv.append(el('button', { class: 'chip' + (i === ctx.level ? ' on' : ''), onclick: () => { ctx.level = i; store.set('lv_' + g.id, i); start(); } }, name)));
    $('#btnNew').hidden = !!g.noNew; $('#btnNew').textContent = PHONE ? '🔄 New' : '🔄 New puzzle';
    if (g.fun && !App.parent && !ctx.paid) {
      const cost = CFG().funCost, w = wallet(), can = w.stars >= cost; lv.innerHTML = ''; $('#btnNew').hidden = true;
      ctx.stage.append(el('div', { class: 'card', style: 'text-align:center;max-width:520px' }, starSVG(can ? 6 : w.segs, 120), el('h3', {}, can ? `Play for ${cost} star${cost > 1 ? 's' : ''}?` : `This game costs ${cost} star${cost > 1 ? 's' : ''}.`),
        el('p', { class: 'big' }, can ? `You have ${w.stars}.` : `You have ${w.stars}. Earn star pieces by doing puzzles.`),
        el('div', { class: 'row', style: 'justify-content:center' }, can ? el('button', { class: 'pill g', style: 'font-size:24px;padding:14px 30px', onclick: () => { if (spendStars(cost)) { ctx.paid = true; track(g.id, 'plays'); start(); } } }, 'Play ▶') : null, el('button', { class: 'pill s', onclick: showHome }, 'Back'))));
      return;
    }
    g.start(ctx);
  }
  $('#btnNew').onclick = () => { ctx.paid = false; ctx._new ? ctx._new() : start(); };
  $('#btnCheck').onclick = () => ctx._check && ctx._check();
  $('#btnBack').onclick = showHome;
  drawWallet(); start();
}
function board(ctx, w, h) { const s = sv('svg', { class: 'board', viewBox: `0 0 ${w} ${h}` }); ctx.stage.append(s); return s; }

// ================= updates: look for a newer version whenever the app comes to the front
function hardReload() {
  const go = () => location.reload();
  try {
    const jobs = []; if (window.caches) jobs.push(caches.keys().then(ks => Promise.all(ks.map(k => caches.delete(k)))));
    if (navigator.serviceWorker) jobs.push(navigator.serviceWorker.getRegistrations().then(rs => Promise.all(rs.map(r => r.update().catch(() => { })))));
    Promise.all(jobs).then(go, go); setTimeout(go, 4000);
  } catch (e) { go(); }
}
function checkVersion(manual) {
  if (location.protocol !== 'https:' && location.protocol !== 'http:') { if (manual) toast('This copy is a single file. Ask for a new file to update.', false); return; }
  fetch('version.json?t=' + Date.now(), { cache: 'no-store' }).then(r => r.json()).then(j => {
    if (j.v > VERSION) { if (!$('#upd')) document.body.append(el('button', { id: 'upd', onclick: hardReload }, `✨ New version ${j.v} is ready. Tap to update.`)); }
    else if (manual) toast('You have the newest version (' + VERSION + ').');
  }).catch(() => { if (manual) toast('Could not check. Are you online?', false); });
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) checkVersion(false); });
