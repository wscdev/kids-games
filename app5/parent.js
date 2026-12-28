// Players, the parent gate and the parent panel. Names and ages live only on this device.
'use strict';
function pickAvatar(cur, cb) {
  const g = el('div', { class: 'gate' }), pages = el('div', { class: 'avPages' }), per = PHONE ? 9 : 10, n = Math.ceil(AVATARS.length / per), dots = el('div', { class: 'dots' });
  const drawDots = i => dots.textContent = Array.from({ length: n }, (_, k) => k === i ? '●' : '○').join('');
  for (let p = 0; p < n; p++) pages.append(el('div', { class: 'avPage' }, AVATARS.slice(p * per, p * per + per).map(a => el('button', { class: a === cur ? 'on' : '', 'data-av': a, onclick: () => { g.remove(); cb(a); } }, el('img', { src: avatarSrc(a), alt: '' })))));
  pages.addEventListener('scroll', () => drawDots(Math.round(pages.scrollLeft / pages.clientWidth)));
  g.append(el('div', { class: 'card', style: 'width:min(720px,100%)' }, el('h3', {}, 'Choose your picture'), el('p', { class: 'sub' }, 'Swipe sideways for more.'), pages, dots, el('div', { class: 'row', style: 'justify-content:center;margin-top:8px' }, el('button', { class: 'pill s', onclick: () => g.remove() }, 'Cancel'))));
  document.body.append(g); drawDots(0); const at = Math.floor(Math.max(0, AVATARS.indexOf(cur)) / per); if (at) pages.scrollLeft = at * pages.clientWidth;
}
function setupScreen(h, done, P0) {
  const P = P0 || players().map(p => ({ ...p })); if (!P.length) P.push({ name: '', age: '', avatar: pick(AVATARS) });
  function draw() {
    h.innerHTML = ''; h.append(el('h1', {}, P0 ? 'Players' : 'Welcome to Puzzle Box'), el('p', { class: 'sub' }, 'Who will play on this device? Names and ages stay on this device only.'));
    const card = el('div', { class: 'card', style: 'max-width:640px' });
    P.forEach((p, i) => card.append(el('div', { class: 'row', style: 'margin:8px 0;align-items:flex-end' },
      el('button', { 'data-pick': i, onclick: () => pickAvatar(p.avatar, a => { p.avatar = a; draw(); }) }, el('img', { src: avatarSrc(p.avatar), alt: 'Choose picture', style: 'width:84px;height:84px' })),
      el('div', {}, el('label', {}, 'Name'), el('input', { value: p.name || '', maxlength: 12, size: 10, 'data-name': i, oninput: e => p.name = e.target.value })),
      el('div', {}, el('label', {}, 'Age'), el('input', { value: p.age || '', type: 'number', min: 3, max: 99, style: 'width:86px', 'data-age': i, oninput: e => p.age = e.target.value })),
      P.length > 1 ? el('button', { class: 'pill s', onclick: () => confirmBox('Remove ' + (p.name || 'this player') + '?', 'Their coins and progress on this device are deleted.', 'Remove', 'Keep', y => { if (y) { p._gone = true; P.splice(i, 1); draw(); } }) }, 'Remove') : null)));
    card.append(el('div', { class: 'row', style: 'margin-top:12px' }, P.length < 6 ? el('button', { class: 'pill s', id: 'addPlayer', onclick: () => { P.push({ name: '', age: '', avatar: pick(AVATARS) }); draw(); } }, '+ Add another player') : null,
      el('button', { class: 'pill g', id: 'savePlayers', style: 'font-size:22px', onclick: () => {
        const keep = P.filter(p => (p.name || '').trim()).map(p => ({ id: p.id || Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name: p.name.trim(), age: Math.max(3, +p.age || 7), avatar: p.avatar, band: p.band, hw: p.hw, fgap: p.fgap }));
        if (!keep.length) return toast('Type a name first.', false);
        savePlayers(keep); done ? done() : showHome();
      } }, 'Save')));
    h.append(card);
  }
  draw();
}
// each player's data is stored under their place in the list, so moving the list means moving the data with it
function savePlayers(keep) {
  const old = players(), dump = i => { const o = {}, pre = 'pb5_u' + i + '_'; for (let k = 0; k < localStorage.length; k++) { const key = localStorage.key(k); if (key.startsWith(pre)) o[key.slice(pre.length)] = localStorage.getItem(key); } return o; };
  const data = old.map((p, i) => ({ id: p.id, d: dump(i) }));
  Object.keys(localStorage).filter(k => /^pb5_u\d+_/.test(k)).forEach(k => localStorage.removeItem(k));
  keep.forEach((p, i) => { const m = data.find(x => x.id === p.id); if (m) for (const k in m.d) localStorage.setItem('pb5_u' + i + '_' + k, m.d[k]); });
  store.set('g_players', keep); App.player = keep.length === 1 ? 0 : -1; App.parent = false; resumeTried = {};
}
function whoScreen(h) {
  h.append(el('h1', { style: 'text-align:center;font-size:44px;margin-top:4vh' }, "Who's playing?"));
  const row = el('div', { class: 'whoRow' });
  players().forEach((p, i) => row.append(el('button', { class: 'whoBtn', 'data-who': i, onclick: () => { App.player = i; App.parent = false; showHome(); } }, el('img', { src: avatarSrc(p.avatar), alt: '' }), p.name)));
  h.append(row, el('p', { class: 'ver' }, 'Puzzle Box version ' + VERSION));
}
function parentGate(cb) {
  if (App.parent) return cb();
  const lock = store.get('g_lock', 0); if (Date.now() < lock) return toast(`Locked for ${Math.ceil((lock - Date.now()) / 1000)} seconds.`, false);
  const words = PWORDS.split(','); let word, tiles, ans, fails = 0;
  const ov = el('div', { class: 'gate' }), card = el('div', { class: 'card', style: 'max-width:520px;width:100%;text-align:center' }); ov.append(card); document.body.append(ov);
  const close = () => ov.remove();
  function fresh() { word = pick(words); do { tiles = shuffle(word.split('').map((ch, i) => ({ ch, i, used: false }))); } while (tiles.map(t => t.ch).join('') === word); ans = []; draw(); }
  function draw() {
    card.innerHTML = '';
    card.append(el('h3', {}, 'Grown-ups only'), el('p', { class: 'big' }, 'Unscramble the word.'),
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
  App.parent = true; App.cur = null; $('#game').hidden = true; const h = $('#home'); h.hidden = false; h.innerHTML = ''; h.scrollTop = 0;
  const BAND = ['Ages 5 to 6', 'Ages 7 to 8', 'Ages 9 and up'], redo = () => { const y = h.scrollTop; showParent(); $('#home').scrollTop = y; };
  h.append(el('div', { class: 'me' }, el('img', { class: 'av', src: icon('parentkey'), alt: '' }), el('div', { class: 'who' }, el('h1', {}, 'Parent mode')), el('button', { class: 'pill g', id: 'pmGames', onclick: showHome }, 'Open the games'), el('button', { class: 'pill s', id: 'pmLeave', onclick: () => { App.parent = false; showHome(); } }, 'Leave parent mode')),
    el('p', { class: 'sub' }, 'While parent mode is on, every game and level is open and free, and nothing you play is recorded.'));
  players().forEach((p, i) => asPlayer(i, () => {
    const b = bandOf(p), set = (k, v) => { asPlayer(i, () => store.set(k, v)); redo(); }, card = el('div', { class: 'card', 'data-child': i });
    const hist = store.get('hist', {}), stats = store.get('stats', {}), dial = store.get('dial', {}), pin = store.get('pin', {}), cap = store.get('cap', {}), dh = store.get('dialh', {});
    card.append(el('div', { class: 'row' }, el('img', { src: avatarSrc(p.avatar), alt: '', style: 'width:64px;height:64px' }), el('h3', { style: 'margin:0' }, p.name + ', age ' + p.age), el('span', { class: 'coin sm' }, el('i'), el('b', {}, String(store.get('coins', 0)))),
      ...[-10, -1, 1, 10].map(d => el('button', { class: 'pill w', style: 'padding:4px 12px', onclick: () => set('coins', Math.max(0, store.get('coins', 0) + d)) }, (d > 0 ? '+' : '') + d))));
    // any amount in one go, for example when coins are cashed in for pocket money or another reward. Each change is noted with its date.
    { const inp = el('input', { type: 'number', min: 1, placeholder: 'How many', 'data-amt': i, style: 'width:120px' }), adj = store.get('adj', []), move = sign => { const n = Math.floor(+inp.value); if (!(n > 0)) return toast('Type how many coins first.', false); const have = store.get('coins', 0), d = sign < 0 ? -Math.min(n, have) : n; if (!d) return toast(p.name + ' has no coins to take.', false); asPlayer(i, () => { store.set('coins', have + d); store.set('adj', store.get('adj', []).concat([[today(), d]]).slice(-12)); }); redo(); };
      card.append(el('div', { class: 'row', style: 'margin-top:8px' }, el('b', {}, 'Change coins by any amount'), inp, el('button', { class: 'pill s', 'data-take': i, style: 'padding:4px 14px', onclick: () => move(-1) }, 'Take away'), el('button', { class: 'pill g', 'data-give': i, style: 'padding:4px 14px', onclick: () => move(1) }, 'Add')));
      if (adj.length) card.append(el('p', { class: 'sub', style: 'margin:4px 0 0' }, 'Changed by a parent: ' + adj.slice(-6).reverse().map(([d, n]) => (n > 0 ? '+' : '−') + Math.abs(n) + ' on ' + d.split('-').slice(1).reverse().join('/')).join(', '))); }
    const sel = el('select', { 'data-band': i, onchange: e => { const P = players(); P[i].band = e.target.value === '' ? null : +e.target.value; store.set('g_players', P); redo(); } }, el('option', { value: '' }, 'By age (' + BAND[bandOf({ age: p.age })] + ')'), BAND.map((t, k) => el('option', { value: k }, t)));
    sel.value = p.band == null ? '' : String(p.band);
    card.append(el('div', { class: 'row', style: 'margin-top:8px' }, el('b', {}, 'Band'), sel, el('span', {}, 'Coins earned today: ' + (hist[today()] || 0))));
    const hw = writesByHand(p); card.append(el('div', { class: 'row', style: 'margin-top:8px' }, el('b', {}, 'Writing answers by finger'), el('button', { class: 'pill ' + (hw ? 'g' : 's'), 'data-hw': i, style: 'padding:4px 14px', onclick: () => { const P = players(); P[i].hw = !hw; store.set('g_players', P); redo(); } }, hw ? 'On' : 'Off'), el('span', { class: 'sub' }, p.hw == null ? 'Set by age: on for 6 and under. Others use the number keys.' : 'Set by you.')));
    { const gp = funGap(p), setGap = v => { const P = players(); P[i].fgap = v; store.set('g_players', P); redo(); }; card.append(el('div', { class: 'row', style: 'margin-top:8px' }, el('b', {}, 'Fun games in a row before a puzzle is needed: ' + gp), el('button', { class: 'pill w', style: 'padding:4px 12px', onclick: () => setGap(Math.max(1, gp - 1)) }, '−'), el('button', { class: 'pill w', 'data-gap': i, style: 'padding:4px 12px', onclick: () => setGap(Math.min(9, gp + 1)) }, '+'), el('span', { class: 'sub' }, p.fgap == null ? 'Set by age: 2 for ages 5 to 6, 1 for older children.' : 'Set by you.'))); }
    if (b > 0) { const n = store.get('chapN', 0), wk = store.get('algW', 0) ? 1 : 0, lock = () => { if (n > 4) set('chapN', n - 1); else if (n === 4 && wk) set('algW', 0); else set('chapN', Math.max(0, n - 1)); }, open = () => { if (n === 4 && !wk) return set('algW', 1); if (n >= 4 && !wk) asPlayer(i, () => store.set('algW', 1)); set('chapN', Math.min(12, n + 1)); };
      card.append(el('div', { class: 'row', style: 'margin-top:8px' }, el('b', {}, 'Algebra chapters passed: ' + (n + wk) + ' of 13'), el('button', { class: 'pill w', 'data-lockch': i, style: 'padding:4px 12px', onclick: lock }, 'Lock one'), el('button', { class: 'pill w', 'data-unlock': i, style: 'padding:4px 12px', onclick: open }, 'Unlock next'), el('span', { class: 'sub' }, (n > 4 && !wk ? 'Chapter 5, Show your working, is still to do and comes next. ' : '') + 'Use this to start an older child further on.'))); }
    card.append(el('div', { class: 'row', style: 'margin-top:8px' }, el('b', {}, '★ Stars: ' + stars()), el('span', { class: 'sub' }, b > 0 ? 'One for each Extension maths passed. Every two stars open an arcade game.' : 'One for each star check passed in Counting, Adding and Add Triangles. Every two stars open an arcade game.')));
    const due = Facts.due('').length, slip = Facts.slipped().slice(0, 10);
    card.append(el('p', {}, el('b', {}, 'Revision: '), due + ' facts due. ', slip.length ? 'Slipped: ' + slip.map(k => k.replace(/^[a-z]+:/, '').replace('x', ' × ')).join(', ') : 'Nothing has slipped.'));
    const rows = App.games.filter(g => !g.fun && !g.folder && fits(g, b, p)).map(g => {
      const n = levelsOf(g, b).length, v = dial[g.id] == null ? 1 : dial[g.id], s = stats[g.id] || {}, step = d => { const o = { ...dial }; o[g.id] = Math.round(Math.max(1, Math.min(n + 0.9, v + d)) * 10) / 10; set('dial', o); };
      return el('tr', {}, el('td', {}, g.name), el('td', {}, v.toFixed(1) + ' of ' + n), el('td', { style: 'color:#868e96' }, (dh[g.id] || []).slice(-5).map(x => x.toFixed(1)).join(' → ')), el('td', {}, (s.right || 0) + ' / ' + (s.wrong || 0)),
        el('td', {}, el('button', { class: 'pill w', style: 'padding:2px 10px', onclick: () => step(-0.5) }, '−'), ' ', el('button', { class: 'pill w', 'data-up': g.id, style: 'padding:2px 10px', onclick: () => step(0.5) }, '+'), ' ',
          el('button', { class: 'pill ' + (pin[g.id] != null ? 'o' : 'w'), style: 'padding:2px 10px', onclick: () => { const o = { ...pin }; if (o[g.id] != null) delete o[g.id]; else o[g.id] = v; set('pin', o); } }, pin[g.id] != null ? 'Pinned' : 'Pin'), ' ',
          el('button', { class: 'pill ' + (cap[g.id] != null ? 'o' : 'w'), style: 'padding:2px 10px', onclick: () => { const o = { ...cap }; if (o[g.id] != null) delete o[g.id]; else o[g.id] = Math.floor(v); set('cap', o); } }, cap[g.id] != null ? 'Capped at ' + cap[g.id] : 'Cap here')));
    });
    card.append(el('table', {}, el('tr', {}, ['Game', 'Dial', 'Recent', 'Right / wrong', 'Adjust'].map(t => el('th', {}, t))), rows));
    card.append(el('button', { class: 'pill b', 'data-report': i, style: 'margin-right:8px', onclick: () => showReport(i) }, 'Report: what is working'));
    card.append(el('button', { class: 'pill s', onclick: () => confirmBox('Reset ' + p.name + '?', 'Coins, levels and progress go back to the start.', 'Reset', 'Cancel', y => { if (y) { Object.keys(localStorage).filter(k => k.startsWith('pb5_u' + i + '_')).forEach(k => localStorage.removeItem(k)); redo(); } }) }, 'Reset this player'));
    h.append(card);
  }));
  const c = CFG(), setC = (k, v) => { const o = store.get('g_cfg', {}); o[k] = v; store.set('g_cfg', o); redo(); }, num = (k, lo) => el('input', { type: 'number', value: c[k], min: lo, style: 'width:90px', onchange: e => setC(k, Math.max(lo, +e.target.value || 0)) });
  h.append(el('div', { class: 'card' }, el('h3', {}, 'Coins and sound'), el('div', { class: 'row' }, el('span', {}, 'Free fun games each day:'), num('free', 0), el('span', {}, 'After that a fun game costs'), num('fpct', 1), el('span', {}, 'percent of the child\'s coins, and never less than'), num('fmin', 0), el('span', {}, 'coins. Battleships costs double.')),
    el('p', { class: 'sub' }, 'After a fun game, one learning puzzle has to be finished before the next fun game. Games you open from parent mode are free and do not count.'),
    el('p', { class: 'sub' }, 'Each right answer pays its level number, finishing a board pays twice the level number, and wrong answers never cost anything.'),
    el('div', { class: 'row' }, el('button', { class: 'pill ' + (c.mute ? 's' : 'g'), onclick: () => setC('mute', !c.mute) }, c.mute ? 'Voice is off' : 'Voice is on'))));
  h.append(el('div', { class: 'card' }, el('h3', {}, 'This app'), el('p', {}, 'Version ' + VERSION + '. Handwriting examples learned: ' + Reco.learnedCount() + '.'),
    el('div', { class: 'row' }, el('button', { class: 'pill b', onclick: () => checkVersion(true) }, 'Check for update'), el('button', { class: 'pill s', onclick: hardReload }, 'Reload'),
      el('button', { class: 'pill s', id: 'pmPlayers', onclick: () => setupScreen(h, showParent, players().map(p => ({ ...p }))) }, 'Edit players'), el('button', { class: 'pill s', onclick: () => { Reco.forget(); redo(); } }, 'Forget learned handwriting'))));
}

// ================= report for adults: what each child plays, where they do well and where they make mistakes
// Built from the per-board log. Rows are one game; tap a game for its levels.
const fmtTime = s => s >= 3600 ? Math.floor(s / 3600) + ' h ' + Math.round(s % 3600 / 60) + ' min' : s >= 60 ? Math.round(s / 60) + ' min' : Math.round(s) + ' s';
function reportData(i, days) {
  return asPlayer(i, () => {
    const L = store.get('log', {}), cut = (() => { if (!days) return ''; const d = new Date(Date.now() - (days - 1) * 864e5); return String(d.getFullYear() % 100).padStart(2, '0') + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0'); })();
    const games = {}, byDay = {}; let n = 0;
    Object.keys(L).forEach(k => { const [d, id, lv] = k.split('|'), r = L[k], g = gameById(id); if (!g || (cut && d < cut)) return; n += r[0];
      const G = games[id] = games[id] || { id, g, t: [0, 0, 0, 0, 0, 0, 0], lv: {}, top: 0 }; r.forEach((v, j) => G.t[j] += v); const lr = G.lv[lv] = G.lv[lv] || [0, 0, 0, 0, 0, 0, 0]; r.forEach((v, j) => lr[j] += v); G.top = Math.max(G.top, +lv + 1);
      const D = byDay[d] = byDay[d] || { learn: 0, fun: 0 }; D[g.fun ? 'fun' : 'learn'] += r[5]; });
    return { games: Object.values(games), byDay, n };
  });
}
function showReport(i, days = 7, openId) {
  const p = players()[i], h = $('#home'); h.innerHTML = ''; h.scrollTop = 0; const R = reportData(i, days), b = bandOf(p), learn = R.games.filter(G => !G.g.fun), fun = R.games.filter(G => G.g.fun);
  h.append(el('div', { class: 'me' }, el('img', { class: 'av', src: avatarSrc(p.avatar), alt: '' }), el('div', { class: 'who' }, el('h1', {}, 'Report: ' + p.name)), el('button', { class: 'pill s', id: 'repBack', onclick: showParent }, '◀ Parent mode')),
    el('div', { class: 'row', style: 'margin:8px 0' }, [[7, 'Last 7 days'], [30, 'Last 30 days'], [0, 'All time']].map(([d, t]) => el('button', { class: 'pill ' + (d === days ? 'g' : 'w'), 'data-days': d, onclick: () => showReport(i, d) }, t)), el('button', { class: 'pill b', id: 'repExport', onclick: () => exportStats() }, 'Export for the developer')));
  if (!R.n) return h.append(el('div', { class: 'card' }, el('p', { class: 'big' }, 'Nothing has been played in this time yet.'), el('p', { class: 'sub' }, 'The report starts counting from the version that added it. Boards played in parent mode are not counted.')));
  // time per day
  const dk = Object.keys(R.byDay).filter(d => d.slice(4, 6) !== '00').sort().slice(-14), mx = Math.max(60, ...dk.map(d => R.byDay[d].learn + R.byDay[d].fun)), tot = dk.reduce((s, d) => [s[0] + R.byDay[d].learn, s[1] + R.byDay[d].fun], [0, 0]);
  h.append(el('div', { class: 'card' }, el('h3', {}, 'Time playing each day'), el('p', { class: 'sub' }, `Learning ${fmtTime(tot[0])}, fun games ${fmtTime(tot[1])} over ${dk.length} day${dk.length === 1 ? '' : 's'} played. Time with no touch for 45 seconds is not counted.`),
    el('div', { style: 'display:flex;align-items:flex-end;gap:6px;height:130px;margin-top:6px' }, dk.map(d => { const D = R.byDay[d]; return el('div', { style: 'flex:1;max-width:60px;text-align:center;font-size:12px' }, el('div', { style: 'font-weight:700' }, fmtTime(D.learn + D.fun)), el('div', { style: `height:${Math.round(90 * D.fun / mx)}px;background:#ffa94d;border-radius:4px 4px 0 0` }), el('div', { style: `height:${Math.round(90 * D.learn / mx)}px;background:#4dabf7;border-radius:${D.fun ? 0 : 4}px ${D.fun ? 0 : 4}px 0 0` }), el('div', {}, +d.slice(4, 6) + '/' + +d.slice(2, 4))); })),
    el('p', { class: 'sub' }, el('span', { style: 'color:#4dabf7;font-weight:800' }, '■'), ' learning   ', el('span', { style: 'color:#ffa94d;font-weight:800' }, '■'), ' fun games')));
  // what stands out
  const per = G => G.t[4] / G.t[0], hard = learn.filter(G => G.t[0] >= 3 && (per(G) >= 2 || G.t[2] / G.t[0] >= 0.4)).sort((x, y) => per(y) - per(x)), easy = learn.filter(G => G.t[0] >= 4 && per(G) <= 0.2 && G.t[2] === 0), played = new Set(R.games.map(G => G.id)), never = App.games.filter(g => !g.fun && !g.folder && g.id !== 'alg' && fits(g, b, p) && !played.has(g.id));
  const names = a => a.length ? a.map(G => (G.g || G).name).join(', ') : 'none';
  h.append(el('div', { class: 'card' }, el('h3', {}, 'What stands out'),
    el('p', {}, el('b', {}, 'Finding it hard: '), names(hard), el('span', { class: 'sub' }, '  (2 or more mistakes a board, or 4 in 10 boards left unfinished)')),
    el('p', {}, el('b', {}, 'Probably too easy: '), names(easy), el('span', { class: 'sub' }, '  (4 or more boards, almost no mistakes, none left unfinished)')),
    el('p', {}, el('b', {}, 'Not played in this time: '), names(never))));
  // every game
  const row = (name, r, extra, attrs) => el('tr', attrs || {}, el('td', {}, name), el('td', {}, String(r[0])), el('td', {}, Math.round(100 * r[1] / r[0]) + '%'), el('td', {}, Math.round(100 * r[2] / r[0]) + '%'), el('td', {}, (r[4] / r[0]).toFixed(1)), el('td', {}, fmtTime(r[5] / r[0])), el('td', {}, fmtTime(r[5])), el('td', {}, r[5] >= 30 ? (r[6] / (r[5] / 60)).toFixed(1) : '–'), el('td', {}, extra || ''));
  const table = (title, list) => { if (!list.length) return; const rows = [];
    list.sort((x, y) => y.t[5] - x.t[5]).forEach(G => { const lv = levelsOf(G.g, b); rows.push(row(el('button', { class: 'pill w', style: 'padding:2px 10px', 'data-rg': G.id, onclick: () => showReport(i, days, openId === G.id ? null : G.id) }, (openId === G.id ? '▾ ' : '▸ ') + G.g.name), G.t, G.g.fun ? '' : String(G.top)));
      if (openId === G.id) Object.keys(G.lv).sort((x, y) => x - y).forEach(l => rows.push(row('   Level ' + (+l + 1) + (lv[l] ? ': ' + lv[l] : ''), G.lv[l], '', { style: 'color:#5c6470;font-size:14px' }))); });
    h.append(el('div', { class: 'card', style: 'overflow-x:auto' }, el('h3', {}, title), el('table', { class: 'rep' }, el('tr', {}, ['Game', 'Boards', 'Finished', 'Left', 'Mistakes a board', 'Time a board', 'Total time', 'Coins a minute', 'Top level'].map(t => el('th', {}, t))), rows))); };
  table('Learning games', learn); table('Fun games', fun);
  // lessons: which ideas are passed, and which pages took longest or drew the most wrong tries
  asPlayer(i, () => { const lp = store.get('lp', {}), les = store.get('les', {}), ids = Object.keys(LESSONS).filter(id => lp[id] || les[id]); if (!ids.length) return;
    const rows = ids.map(id => { const L = LESSONS[id], pg = lp[id] || {}, ks = Object.keys(pg), secs = ks.reduce((s, k) => s + pg[k][1], 0), wr = ks.reduce((s, k) => s + pg[k][2], 0), worst = ks.filter(k => pg[k][2] > 0).sort((x, y) => pg[y][2] - pg[x][2])[0], st = les[id] || {};
      return el('tr', {}, el('td', {}, L.title), el('td', {}, L.kind === 'concept' ? 'Idea' : 'Game method'), el('td', {}, L.kind === 'concept' ? (st.p ? 'Passed' : 'Not yet') : (st.s ? 'Seen' : 'Not yet')), el('td', {}, fmtTime(secs)), el('td', {}, String(wr)), el('td', {}, worst != null ? 'Page ' + (+worst + 1) + ' (' + pg[worst][2] + ' wrong)' : '–')); });
    h.append(el('div', { class: 'card', style: 'overflow-x:auto' }, el('h3', {}, 'Lessons'), el('table', { class: 'rep' }, el('tr', {}, ['Lesson', 'Kind', 'State', 'Time on pages', 'Wrong tries', 'Hardest page'].map(t => el('th', {}, t))), rows))); });
  h.append(el('p', { class: 'sub' }, '"Left" means a board that was started and then abandoned or swapped for a new one. Tap a game to see each level.'));
}
// A file the developer can read: no names, only "player 1", the age band, and the numbers.
function exportStats() {
  const out = { app: 'Puzzle Box', version: VERSION, made: new Date().toISOString().slice(0, 10), note: 'log rows: yymmdd|game|level -> [boards, won, left, right, wrong, seconds, coins]; lessonPages: lesson -> page -> [visits, seconds, wrong tries]', players: players().map((p, i) => asPlayer(i, () => ({ player: i + 1, band: bandOf(p), coins: store.get('coins', 0), chapters: store.get('chapN', 0), workingChapter: store.get('algW', 0), extensions: store.get('algX', {}), starChecks: store.get('lstar', {}), checkFails: store.get('algf', {}), arcadeBest: ['hop', 'bricks', 'fighter'].map(id => store.get('arc_' + id, 0)), dial: store.get('dial', {}), totals: store.get('stats', {}), missed: store.get('miss', {}), coinsByDay: store.get('hist', {}), log: store.get('log', {}), lessons: store.get('les', {}), lessonPages: store.get('lp', {}) }))) };
  const text = JSON.stringify(out), name = 'puzzle-box-stats-' + out.made + '.json', file = (() => { try { return new File([text], name, { type: 'application/json' }); } catch (e) { return null; } })();
  window.__export = text;
  if (file && navigator.canShare && navigator.canShare({ files: [file] })) return navigator.share({ files: [file], title: 'Puzzle Box stats' }).catch(() => { });
  try { const a = el('a', { href: URL.createObjectURL(new Blob([text], { type: 'application/json' })), download: name }); document.body.append(a); a.click(); setTimeout(() => a.remove(), 500); toast('Saved as ' + name); } catch (e) { toast('Could not make the file on this device.', false); }
}
