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
        const keep = P.filter(p => (p.name || '').trim()).map(p => ({ id: p.id || Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name: p.name.trim(), age: Math.max(3, +p.age || 7), avatar: p.avatar, band: p.band, hw: p.hw }));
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
    const sel = el('select', { 'data-band': i, onchange: e => { const P = players(); P[i].band = e.target.value === '' ? null : +e.target.value; store.set('g_players', P); redo(); } }, el('option', { value: '' }, 'By age (' + BAND[bandOf({ age: p.age })] + ')'), BAND.map((t, k) => el('option', { value: k }, t)));
    sel.value = p.band == null ? '' : String(p.band);
    card.append(el('div', { class: 'row', style: 'margin-top:8px' }, el('b', {}, 'Band'), sel, el('span', {}, 'Coins earned today: ' + (hist[today()] || 0))));
    const hw = writesByHand(p); card.append(el('div', { class: 'row', style: 'margin-top:8px' }, el('b', {}, 'Writing answers by finger'), el('button', { class: 'pill ' + (hw ? 'g' : 's'), 'data-hw': i, style: 'padding:4px 14px', onclick: () => { const P = players(); P[i].hw = !hw; store.set('g_players', P); redo(); } }, hw ? 'On' : 'Off'), el('span', { class: 'sub' }, p.hw == null ? 'Set by age: on for 6 and under. Others use the number keys.' : 'Set by you.')));
    if (b > 0) { const n = store.get('chapN', 0); card.append(el('div', { class: 'row', style: 'margin-top:8px' }, el('b', {}, 'Algebra chapters passed: ' + n + ' of 12'), el('button', { class: 'pill w', style: 'padding:4px 12px', onclick: () => set('chapN', Math.max(0, n - 1)) }, 'Lock one'), el('button', { class: 'pill w', 'data-unlock': i, style: 'padding:4px 12px', onclick: () => set('chapN', Math.min(12, n + 1)) }, 'Unlock next'))); }
    const due = Facts.due('').length, slip = Facts.slipped().slice(0, 10);
    card.append(el('p', {}, el('b', {}, 'Revision: '), due + ' facts due. ', slip.length ? 'Slipped: ' + slip.map(k => k.replace(/^[a-z]+:/, '').replace('x', ' × ')).join(', ') : 'Nothing has slipped.'));
    const rows = App.games.filter(g => !g.fun && !g.folder && g.bands.includes(b)).map(g => {
      const n = levelsOf(g, b).length, v = dial[g.id] == null ? 1 : dial[g.id], s = stats[g.id] || {}, step = d => { const o = { ...dial }; o[g.id] = Math.round(Math.max(1, Math.min(n + 0.9, v + d)) * 10) / 10; set('dial', o); };
      return el('tr', {}, el('td', {}, g.name), el('td', {}, v.toFixed(1) + ' of ' + n), el('td', { style: 'color:#868e96' }, (dh[g.id] || []).slice(-5).map(x => x.toFixed(1)).join(' → ')), el('td', {}, (s.right || 0) + ' / ' + (s.wrong || 0)),
        el('td', {}, el('button', { class: 'pill w', style: 'padding:2px 10px', onclick: () => step(-0.5) }, '−'), ' ', el('button', { class: 'pill w', 'data-up': g.id, style: 'padding:2px 10px', onclick: () => step(0.5) }, '+'), ' ',
          el('button', { class: 'pill ' + (pin[g.id] != null ? 'o' : 'w'), style: 'padding:2px 10px', onclick: () => { const o = { ...pin }; if (o[g.id] != null) delete o[g.id]; else o[g.id] = v; set('pin', o); } }, pin[g.id] != null ? 'Pinned' : 'Pin'), ' ',
          el('button', { class: 'pill ' + (cap[g.id] != null ? 'o' : 'w'), style: 'padding:2px 10px', onclick: () => { const o = { ...cap }; if (o[g.id] != null) delete o[g.id]; else o[g.id] = Math.floor(v); set('cap', o); } }, cap[g.id] != null ? 'Capped at ' + cap[g.id] : 'Cap here')));
    });
    card.append(el('table', {}, el('tr', {}, ['Game', 'Dial', 'Recent', 'Right / wrong', 'Adjust'].map(t => el('th', {}, t))), rows));
    card.append(el('button', { class: 'pill s', onclick: () => confirmBox('Reset ' + p.name + '?', 'Coins, levels and progress go back to the start.', 'Reset', 'Cancel', y => { if (y) { Object.keys(localStorage).filter(k => k.startsWith('pb5_u' + i + '_')).forEach(k => localStorage.removeItem(k)); redo(); } }) }, 'Reset this player'));
    h.append(card);
  }));
  const c = CFG(), setC = (k, v) => { const o = store.get('g_cfg', {}); o[k] = v; store.set('g_cfg', o); redo(); }, num = (k, lo) => el('input', { type: 'number', value: c[k], min: lo, style: 'width:90px', onchange: e => setC(k, Math.max(lo, +e.target.value || 0)) });
  h.append(el('div', { class: 'card' }, el('h3', {}, 'Coins and sound'), el('div', { class: 'row' }, el('span', {}, 'First fun game of the day costs'), num('fun1', 0), el('span', {}, 'coins. Each one after costs'), num('fun2', 0), el('span', {}, 'coins. Battleships costs double.')),
    el('p', { class: 'sub' }, 'Each right answer pays its level number, finishing a board pays twice the level number, and wrong answers never cost anything.'),
    el('div', { class: 'row' }, el('button', { class: 'pill ' + (c.mute ? 's' : 'g'), onclick: () => setC('mute', !c.mute) }, c.mute ? 'Voice is off' : 'Voice is on'))));
  h.append(el('div', { class: 'card' }, el('h3', {}, 'This app'), el('p', {}, 'Version ' + VERSION + '. Handwriting examples learned: ' + Reco.learnedCount() + '.'),
    el('div', { class: 'row' }, el('button', { class: 'pill b', onclick: () => checkVersion(true) }, 'Check for update'), el('button', { class: 'pill s', onclick: hardReload }, 'Reload'),
      el('button', { class: 'pill s', id: 'pmPlayers', onclick: () => setupScreen(h, showParent, players().map(p => ({ ...p }))) }, 'Edit players'), el('button', { class: 'pill s', onclick: () => { Reco.forget(); redo(); } }, 'Forget learned handwriting'))));
}
