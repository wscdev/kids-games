'use strict';
// ================= avatars (original drawings)
function avatarSVG(kind, size = 120) {
  const s = sv('svg', { viewBox: '0 0 100 100', width: size, height: size, style: 'flex:0 0 auto' });
  const skin = '#f1c27d', ln = { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
  if (kind === 'princess') {
    s.append(sv('circle', { cx: 50, cy: 50, r: 48, fill: '#9775fa' }), sv('ellipse', { cx: 50, cy: 60, rx: 33, ry: 34, fill: '#3b2a5c' }),
      sv('path', { d: 'M22 96 Q50 70 78 96 Z', fill: '#e64980' }), sv('circle', { cx: 50, cy: 55, r: 24, fill: skin }),
      sv('path', { d: 'M27 50 Q32 30 50 30 Q68 30 73 50 Q60 38 50 40 Q40 38 27 50 Z', fill: '#3b2a5c' }),
      sv('polygon', { points: '30,31 33,11 43,24 50,7 57,24 67,11 70,31', fill: '#fcc419', stroke: '#e67700', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }),
      sv('circle', { cx: 50, cy: 23, r: 3.2, fill: '#e03131' }), sv('circle', { cx: 37, cy: 26, r: 2.2, fill: '#1c7ed6' }), sv('circle', { cx: 63, cy: 26, r: 2.2, fill: '#1c7ed6' }),
      sv('path', { d: 'M35 47 L46 50 M65 47 L54 50', stroke: '#3b2a5c', 'stroke-width': 3, ...ln }),
      sv('circle', { cx: 41, cy: 55, r: 3.3, fill: '#222' }), sv('path', { d: 'M55 55 Q59 52 63 55', stroke: '#222', 'stroke-width': 3, ...ln }),
      sv('circle', { cx: 35, cy: 63, r: 4, fill: '#ff8fab', 'fill-opacity': .7 }), sv('circle', { cx: 65, cy: 63, r: 4, fill: '#ff8fab', 'fill-opacity': .7 }),
      sv('path', { d: 'M42 67 Q52 74 61 64', stroke: '#a61e4d', 'stroke-width': 3, ...ln }),
      sv('polygon', { points: '80,58 82.5,64 89,64.5 84,68.5 85.5,75 80,71.5 74.5,75 76,68.5 71,64.5 77.5,64', fill: '#fcc419', stroke: '#e67700', 'stroke-width': 1.2 }));
  } else {
    s.append(sv('circle', { cx: 50, cy: 50, r: 48, fill: '#339af0' }), sv('path', { d: 'M20 97 Q50 70 80 97 Z', fill: '#ff922b' }), sv('circle', { cx: 50, cy: 54, r: 26, fill: skin }),
      sv('polygon', { points: '23,47 26,22 37,31 43,14 52,28 61,12 66,29 77,21 77,47 66,38 50,36 34,38', fill: '#5c3b1e' }),
      sv('rect', { x: 25, y: 46, width: 22, height: 14, rx: 5, fill: '#111' }), sv('rect', { x: 53, y: 46, width: 22, height: 14, rx: 5, fill: '#111' }),
      sv('path', { d: 'M47 51 H53 M25 50 L20 47 M75 50 L80 47', stroke: '#111', 'stroke-width': 3.2, ...ln }),
      sv('path', { d: 'M30 50 L35 56 M58 50 L63 56', stroke: '#fff', 'stroke-width': 2.2, 'stroke-opacity': .7, ...ln }),
      sv('path', { d: 'M40 70 Q53 78 63 67', stroke: '#5c3b1e', 'stroke-width': 3.2, ...ln }));
  }
  return s;
}
const AVATARS = ['dude', 'princess'];

// ================= splash, set-up and "who is playing"
function splash() {
  const sp = el('div', { id: 'splash' }), msg = el('div', { class: 'spmsg' }, 'Looking for updates…'), btns = el('div', { class: 'row', style: 'justify-content:center;min-height:64px' });
  const star = starSVG(6, 170); star.classList.add('spin');
  sp.append(star, el('h1', {}, 'Puzzle Box'), el('div', { class: 'spver' }, 'version ' + VERSION), msg, btns); document.body.append(sp);
  let gone = false; const go = () => { if (gone) return; gone = true; sp.classList.add('out'); setTimeout(() => sp.remove(), 350); };
  const startBtn = () => el('button', { class: 'pill g', style: 'font-size:24px;padding:14px 34px', onclick: go }, 'Start ▶');
  const settle = (text, update) => { msg.textContent = text; btns.innerHTML = ''; if (update) btns.append(el('button', { class: 'pill o', style: 'font-size:22px;padding:14px 26px', onclick: hardReload }, '✨ Update to version ' + update)); btns.append(startBtn()); if (!update) setTimeout(go, 1600); };
  if (location.protocol !== 'https:' && location.protocol !== 'http:') { settle('Single-file copy. Works with no internet.'); return; }
  const t = setTimeout(() => settle('Offline. Everything still works.'), 3500);
  fetch('version.json?t=' + Date.now(), { cache: 'no-store' }).then(r => r.json()).then(j => { clearTimeout(t); j.v > VERSION ? settle('A newer version is ready.', j.v) : settle('You have the newest version.'); }).catch(() => { clearTimeout(t); settle('Offline. Everything still works.'); });
}
function setupScreen(h, done, P0) {
  const P = P0 || players().map(p => ({ ...p })); while (P.length < 2) P.push({ name: '', age: '', avatar: AVATARS[P.length % 2] });
  const rows = el('div');
  const draw = () => {
    rows.innerHTML = '';
    P.forEach((p, i) => {
      const av = el('button', { class: 'avpick', onclick: () => { p.avatar = AVATARS[(AVATARS.indexOf(p.avatar) + 1) % AVATARS.length]; draw(); } }, avatarSVG(p.avatar, 84), el('small', {}, 'tap to change'));
      rows.append(el('div', { class: 'card row' }, av, el('div', { style: 'flex:1;min-width:180px' },
        el('label', {}, 'Name'), el('input', { type: 'text', value: p.name, maxlength: 14, placeholder: 'Player ' + (i + 1), oninput: e => p.name = e.target.value }),
        el('label', {}, 'Age'), el('input', { type: 'number', value: p.age, min: 3, max: 16, inputmode: 'numeric', placeholder: 'e.g. 7', oninput: e => p.age = e.target.value }))));
    });
  };
  draw();
  h.append(el('h1', {}, '👋 Set up the players'), el('p', { class: 'sub' }, 'Names and ages stay on this device. Age decides which games each child sees: 6 and under get the early games, 6 and over get the rest.'), rows,
    el('div', { class: 'row', style: 'margin-top:8px' }, P.length < 4 ? el('button', { class: 'pill s', onclick: () => { P.push({ name: '', age: '', avatar: AVATARS[P.length % 2] }); h.innerHTML = ''; setupScreen(h, done, P); } }, '+ Add a player') : null,
      el('button', { class: 'pill g', style: 'font-size:22px;padding:12px 28px', onclick: () => savePlayers(P, done) }, 'Save ✓')));
}
function savePlayers(P, done) {
  const keep = P.map((p, i) => ({ name: (p.name || '').trim(), age: +p.age || 7, avatar: p.avatar })).filter((p, i) => p.name || i < players().length);
  keep.forEach((p, i) => { if (!p.name) p.name = 'Player ' + (i + 1); });
  if (!keep.length) return toast('Type at least one name.', false);
  store.set('g_players', keep); done ? done() : showHome();
}
function whoScreen(h) {
  h.append(el('h1', { style: 'text-align:center;margin-top:8vh' }, "Who's playing?"));
  const row = el('div', { class: 'who' });
  players().forEach((p, i) => row.append(el('button', { class: 'whoBtn', onclick: () => { App.player = i; App.parent = false; showHome(); speak('Hi ' + p.name); } }, avatarSVG(p.avatar, PHONE ? 130 : 190), el('div', {}, p.name))));
  h.append(row, el('div', { style: 'text-align:center;margin-top:5vh' }, el('button', { class: 'pill s', onclick: () => parentGate(showParent) }, '🔒 Parents')), el('p', { class: 'ver' }, 'Puzzle Box version ' + VERSION));
}

// ================= parent gate: unscramble a six-letter word
function parentGate(cb) {
  if (App.parent) return cb();
  const lock = store.get('g_lock', 0); if (Date.now() < lock) return toast(`Locked for ${Math.ceil((lock - Date.now()) / 1000)} seconds.`, false);
  const words = PWORDS.split(','); let word, tiles, ans, fails = 0;
  const ov = el('div', { class: 'gate' }), card = el('div', { class: 'card', style: 'max-width:520px;width:100%;text-align:center' }); ov.append(card); document.body.append(ov);
  const close = () => ov.remove();
  function fresh() { word = pick(words); do { tiles = shuffle(word.split('').map((ch, i) => ({ ch, i, used: false }))); } while (tiles.map(t => t.ch).join('') === word); ans = []; draw(); }
  function draw() {
    card.innerHTML = '';
    card.append(el('h3', {}, '🔒 Grown-ups only'), el('p', { class: 'big' }, 'Unscramble the word.'),
      el('div', { class: 'slots' }, [0, 1, 2, 3, 4, 5].map(i => el('span', { class: 'slot' }, ans[i] ? ans[i].ch.toUpperCase() : ''))),
      el('div', { class: 'slots' }, tiles.map(t => el('button', { class: 'key', style: 'width:56px' + (t.used ? ';visibility:hidden' : ''), onclick: () => { t.used = true; ans.push(t); draw(); if (ans.length === 6) check(); } }, t.ch.toUpperCase()))),
      el('div', { class: 'row', style: 'justify-content:center;margin-top:14px' }, el('button', { class: 'pill s', onclick: () => { const t = ans.pop(); if (t) t.used = false; draw(); } }, '⌫ Undo'), el('button', { class: 'pill s', onclick: close }, 'Cancel')));
  }
  function check() {
    if (ans.map(t => t.ch).join('') === word) { App.parent = true; close(); cb(); return; }
    shakeEl(card);
    if (++fails >= 3) { store.set('g_lock', Date.now() + 60000); close(); toast('Three misses. Locked for a minute.', false); } else { toast('Not that word. Here is a new one.', false); fresh(); }
  }
  fresh();
}

// ================= parent panel
function asPlayer(i, fn) { const old = App.player; App.player = i; try { return fn(); } finally { App.player = old; } }
function showParent() {
  $('#game').hidden = true; const h = $('#home'); h.hidden = false; h.innerHTML = ''; h.scrollTop = 0;
  const num = (val, on, w = 90) => el('input', { type: 'number', value: val, min: 0, step: 'any', inputmode: 'decimal', style: `width:${w}px`, onchange: e => on(Math.max(0, +e.target.value || 0)) });
  const cfg = CFG(), saveCfg = () => { store.set('g_cfg', cfg); showParent(); };
  h.append(el('div', { class: 'row', style: 'justify-content:space-between' }, el('h1', {}, '🔓 Parent mode'), el('div', { class: 'row' }, el('button', { class: 'pill b', onclick: () => { if (App.player < 0) App.player = 0; showHome(); } }, '🎮 Play (games unlocked)'), el('button', { class: 'pill s', onclick: () => { App.parent = false; App.player = -1; showHome(); } }, '🔒 Lock'))));
  // ---- players and what they have been doing
  players().forEach((p, i) => asPlayer(i, () => {
    const w = wallet(), per = 6 * cfg.ups, st = store.get('stats', {}), miss = store.get('miss', {}), hist = store.get('hist', {});
    const adj = d => asPlayer(i, () => { store.set('units', Math.max(0, store.get('units', 0) + d)); showParent(); });
    const tb = el('table', {}, el('tr', {}, ['Game', 'Right', 'Wrong', 'Accuracy', 'Finished', 'Level'].map(t => el('th', {}, t))));
    App.games.filter(g => st[g.id]).forEach(g => { const r = st[g.id], tot = (r.right || 0) + (r.wrong || 0); tb.append(el('tr', {}, el('td', {}, g.emoji + ' ' + g.name), el('td', {}, r.right || 0), el('td', {}, r.wrong || 0), el('td', {}, tot ? Math.round(100 * (r.right || 0) / tot) + '%' : '–'), el('td', {}, (r.wins || 0) + (r.plays ? ` (${r.plays} played)` : '')), el('td', {}, g.levels ? g.levels[Math.min(store.get('lv_' + g.id, 0), g.levels.length - 1)] : '–'))); });
    const top = Object.entries(miss).sort((a, b) => b[1] - a[1]).slice(0, 10), days = Object.keys(hist).sort().slice(-7);
    h.append(el('div', { class: 'card' }, el('div', { class: 'row' }, avatarSVG(p.avatar, 64), el('h3', { style: 'margin:0;flex:1' }, `${p.name}, age ${p.age}`), walletNode(46)),
      el('p', { class: 'big' }, `${w.stars} full star${w.stars === 1 ? '' : 's'} and ${w.segs} of 6 pieces.`),
      el('div', { class: 'row' }, el('button', { class: 'pill p', onclick: () => adj(-per) }, '− 1 star'), el('button', { class: 'pill g', onclick: () => adj(per) }, '+ 1 star'), el('button', { class: 'pill g', onclick: () => adj(cfg.ups) }, '+ 1 piece'), el('button', { class: 'pill s', onclick: () => adj(-cfg.ups) }, '− 1 piece')),
      Object.keys(st).length ? tb : el('p', { class: 'sub' }, 'Nothing played yet.'),
      top.length ? el('p', { class: 'big' }, el('b', {}, 'Trickiest: '), top.map(([k, n]) => `${k} (missed ${n}×)`).join(',  ')) : null,
      days.length ? el('p', { class: 'sub' }, 'Points earned, last days: ' + days.map(d => `${d.slice(5)}: ${hist[d]}`).join('   ')) : null));
  }));
  // ---- rewards
  const rates = store.get('g_rates', {}), rt = el('table', {}, el('tr', {}, el('th', {}, 'Each correct answer in…'), el('th', {}, 'Points')));
  Object.keys(RATE_LABEL).forEach(k => rt.append(el('tr', {}, el('td', {}, RATE_LABEL[k]), el('td', {}, num(rateFor(k), v => { rates[k] = v; store.set('g_rates', rates); }, 76)))));
  h.append(el('div', { class: 'card' }, el('h3', {}, '✡ Rewards'), el('p', { class: 'sub' }, 'A star has 6 pieces. Correct answers earn points, points fill pieces, and full stars buy fun games.'),
    el('div', { class: 'row big' }, 'Points to fill one piece:', num(cfg.ups, v => { cfg.ups = Math.max(1, v); saveCfg(); })),
    el('div', { class: 'row big' }, 'Stars a fun game costs:', num(cfg.funCost, v => { cfg.funCost = Math.round(v); saveCfg(); })),
    el('div', { class: 'row big' }, 'Most stars per day (0 = no limit):', num(cfg.cap, v => { cfg.cap = v; saveCfg(); })),
    el('div', { class: 'row big' }, el('label', { style: 'display:flex;gap:10px;align-items:center' }, el('input', { type: 'checkbox', checked: cfg.mute ? '' : null, style: 'width:26px;height:26px', onchange: e => { cfg.mute = e.target.checked; saveCfg(); } }), 'Turn the voice off')),
    el('details', {}, el('summary', { class: 'big', style: 'cursor:pointer;margin:10px 0' }, 'Points for each game and level'), rt, el('button', { class: 'pill s', style: 'margin-top:10px', onclick: () => { store.set('g_rates', {}); showParent(); } }, 'Reset all to the defaults'))));
  // ---- app
  h.append(el('div', { class: 'card' }, el('h3', {}, '⚙️ App'), el('p', { class: 'big' }, 'This is version ' + VERSION + '.'),
    el('div', { class: 'row' }, el('button', { class: 'pill b', onclick: () => checkVersion(true) }, 'Check for a new version'), el('button', { class: 'pill o', onclick: hardReload }, 'Reload now'),
      el('button', { class: 'pill s', onclick: () => { h.innerHTML = ''; setupScreen(h, showParent); } }, 'Edit players'),
      el('button', { class: 'pill s', onclick: () => { Reco.forget(); toast('Handwriting memory cleared.'); showParent(); } }, `Forget learned handwriting (${Reco.learnedCount()})`))));
}
