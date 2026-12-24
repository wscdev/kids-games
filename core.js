'use strict';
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
const RI = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const sample = (a, n) => shuffle(a.slice()).slice(0, n);
const PAL = ['#ff6b6b', '#ffa94d', '#fcc419', '#51cf66', '#339af0', '#9775fa', '#f783ac', '#20c997', '#ff922b', '#5c7cfa', '#e599f7', '#94d82d'];
const store = {
  get(k, d) { try { const v = localStorage.getItem('pb_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('pb_' + k, JSON.stringify(v)); } catch (e) { } }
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

// ================= feedback
let toastT = 0;
function toast(msg, ok = true) {
  const t = $('#toast'); t.textContent = msg; t.className = ok ? '' : 'bad'; t.style.opacity = 1;
  clearTimeout(toastT); toastT = setTimeout(() => t.style.opacity = 0, 1500);
}
function confetti() {
  const c = $('#confetti'), em = ['⭐', '🎉', '✨', '🌟', '🎈', '💜', '💚', '🧡'];
  for (let i = 0; i < 26; i++) {
    const s = el('span', { style: `left:${Math.random() * 100}%;animation-delay:${Math.random() * 0.5}s;font-size:${22 + Math.random() * 22}px` }, pick(em));
    c.append(s); setTimeout(() => s.remove(), 2600);
  }
}
const CHEERS = ['Brilliant!', 'You did it!', 'Super work!', 'Amazing!', 'Fantastic!', 'Great thinking!'];

// ================= handwriting recogniser ($P point cloud)
const Reco = (() => {
  const N = 32;
  const ell = () => { const a = []; for (let i = 0; i <= 20; i++) { const t = i / 20 * Math.PI * 2; a.push([50 + 32 * Math.sin(t), 50 - 48 * Math.cos(t)]); } return [a]; };
  const T = {
    '0': [ell()],
    '1': [[[[50, 0], [50, 100]]], [[[28, 28], [52, 0], [52, 100]]], [[[28, 28], [52, 0], [52, 100]], [[25, 100], [80, 100]]]],
    '2': [[[[18, 25], [30, 6], [52, 0], [74, 8], [80, 28], [68, 50], [18, 100], [84, 100]]], [[[20, 20], [45, 0], [75, 15], [70, 45], [40, 75], [18, 100], [50, 95], [85, 100]]]],
    '3': [[[[20, 10], [50, 0], [76, 14], [72, 38], [45, 48], [74, 58], [80, 82], [52, 100], [18, 90]]], [[[20, 0], [78, 0], [45, 42], [74, 55], [80, 80], [52, 100], [18, 90]]]],
    '4': [[[[62, 0], [12, 68], [92, 68]], [[66, 30], [66, 100]]], [[[25, 0], [22, 55], [85, 55]], [[68, 0], [68, 100]]], [[[70, 100], [70, 0], [12, 66], [92, 66]]]],
    '5': [[[[78, 0], [26, 0], [22, 44], [48, 36], [74, 46], [80, 72], [58, 98], [20, 90]]], [[[26, 0], [22, 44], [48, 36], [74, 46], [80, 72], [58, 98], [20, 90]], [[26, 0], [80, 0]]]],
    '6': [[[[72, 4], [42, 22], [24, 55], [26, 84], [50, 100], [74, 86], [76, 64], [52, 50], [28, 62]]], [[[60, 0], [30, 35], [22, 70], [40, 98], [66, 92], [74, 70], [55, 55], [28, 66]]]],
    '7': [[[[14, 0], [86, 0], [40, 100]]], [[[14, 0], [86, 0], [42, 100]], [[36, 52], [76, 52]]]],
    '8': [[[[70, 18], [50, 0], [30, 14], [34, 34], [66, 62], [72, 84], [50, 100], [28, 84], [34, 62], [66, 34], [70, 18]]]],
    '9': [[[[76, 26], [58, 4], [34, 6], [22, 26], [36, 46], [62, 44], [76, 24], [76, 60], [62, 100]]], [[[74, 22], [52, 0], [28, 14], [30, 38], [55, 46], [74, 26], [70, 100]]]],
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
  return {
    recognize(strokes, allowed) {
      const r = resample(cloud(strokes), N); if (!r) return null;
      const p = norm(r); let best = null, bs = Infinity;
      for (const t of lib) { if (allowed && !allowed.includes(t.ch)) continue; const s = match(p, t.pts); if (s < bs) { bs = s; best = t.ch; } }
      return best;
    }
  };
})();

// ================= input pad: draw or tap
const KEYS = { num: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'], sign: ['+', '−', '×', '='], cmp: ['<', '>', '='] };
let padResolve = null;
function askInput(kind, cur = '', maxLen = 3) {
  return new Promise(resolve => {
    const pad = $('#pad'), cv = $('#padCanvas'), valEl = $('#padVal'), keys = $('#padKeys');
    let val = String(cur || ''), strokes = [], curS = null, timer = 0, accT = 0, fresh = true;
    const single = kind !== 'num';
    const show = () => valEl.textContent = val;
    const done = v => { clearTimeout(timer); clearTimeout(accT); pad.hidden = true; padResolve = null; resolve(v); };
    padResolve = done;
    const put = ch => {
      if (single) val = ch; else { if (fresh) val = ''; val = (val + ch).slice(0, maxLen); if (val.length > 1 && val[0] === '0') val = val.slice(1); }
      fresh = false; show();
    };
    keys.innerHTML = ''; keys.className = single ? 'few' : '';
    KEYS[kind].forEach(k => keys.append(el('button', { class: 'key', onpointerdown: e => { e.preventDefault(); put(k); if (single) done(val); } }, k)));
    $('#padDel').onpointerdown = e => { e.preventDefault(); val = single ? '' : val.slice(0, -1); fresh = false; show(); clear(); };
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
      timer = setTimeout(() => {
        const ch = Reco.recognize(strokes, KEYS[kind]); clear();
        if (ch) { put(ch); if (single) accT = setTimeout(() => done(val), 900); }
      }, single ? 550 : 700);
    };
  });
}

// ================= app shell
const App = { games: [], cur: null };
function register(g) { App.games.push(g); }
function stars(id) { return store.get('star_' + id, 0); }
function showHome() {
  if (padResolve) padResolve(null);
  App.cur = null; $('#game').hidden = true; const h = $('#home'); h.hidden = false; h.innerHTML = '';
  h.append(el('h1', {}, '🧩 Puzzle Box'), el('p', { class: 'sub' }, 'Pick a game. Everything works offline.'));
  const groups = [...new Set(App.games.map(g => g.group))];
  for (const gr of groups) {
    h.append(el('h2', {}, gr));
    const box = el('div', { class: 'tiles' });
    App.games.filter(g => g.group === gr).forEach(g => {
      const n = stars(g.id);
      box.append(el('button', { class: 'tile', style: `background:${g.color}`, onclick: () => openGame(g) },
        el('div', { class: 'em' }, g.emoji), el('div', { class: 'nm' }, g.name), el('div', { class: 'st' }, n ? '⭐ ' + n : '')));
    });
    h.append(box);
  }
}
function openGame(g) {
  App.cur = g; $('#home').hidden = true; $('#game').hidden = false;
  $('#title').textContent = g.emoji + ' ' + g.name; $('#bar').style.background = g.color;
  const ctx = {
    game: g, stage: $('#stage'), level: Math.min(store.get('lv_' + g.id, 0), (g.levels || [1]).length - 1), _check: null, _new: null,
    status(t) { const s = $('#status'); s.innerHTML = ''; s.append(...[].concat(t)); },
    setCheck(fn) { ctx._check = fn; $('#btnCheck').hidden = !fn; },
    setNew(fn) { ctx._new = fn; },
    win(msg) {
      confetti(); toast(msg || pick(CHEERS)); store.set('star_' + g.id, stars(g.id) + 1);
      if (!g.noNew) setTimeout(() => { const s = $('#status'); if (!s.querySelector('.next')) s.append(el('button', { class: 'pill g next', onclick: () => $('#btnNew').click() }, g.id === 'dots' ? 'Play again ▶' : 'Next puzzle ▶')); }, 80);
    },
    restart() { start(); }
  };
  function start() {
    if (padResolve) padResolve(null);
    ctx.stage.innerHTML = ''; ctx.stage.scrollTop = 0; ctx.setCheck(null); ctx._new = null; ctx.status('');
    const lv = $('#levels'); lv.innerHTML = '';
    (g.levels || []).forEach((name, i) => lv.append(el('button', { class: 'chip' + (i === ctx.level ? ' on' : ''), onclick: () => { ctx.level = i; store.set('lv_' + g.id, i); start(); } }, name)));
    $('#btnNew').hidden = !!g.noNew;
    g.start(ctx);
  }
  $('#btnNew').onclick = () => ctx._new ? ctx._new() : start();
  $('#btnCheck').onclick = () => ctx._check && ctx._check();
  $('#btnBack').onclick = showHome;
  start();
}
function board(ctx, w, h) { const s = sv('svg', { class: 'board', viewBox: `0 0 ${w} ${h}` }); ctx.stage.append(s); return s; }
