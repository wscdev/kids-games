'use strict';
// ================= arcade games. Each is opened by stars: one star for every Extension passed (ages 7 and up) or star check passed (ages 5 and 6),
// and every two stars open the next game. They are fun games like the others: the first of the day is free, after that they cost coins.
// One play is three lives. Everything is drawn here, with no pictures to download, so they work with no internet.
function arcade(ctx, W, H, o) {
  const st = ctx.stage, bar = el('div', { class: 'arcbar' }), cv = el('canvas', { class: 'arc', width: W, height: H }), g = cv.getContext('2d'); st.append(el('div', { class: 'page', style: 'padding:4px' }, bar, cv));
  const id = ctx.game.id, best = () => store.get('arc_' + id, 0), g0 = App.gen;
  const A = { cv, g, W, H, lives: 3, score: 0, over: false, t: 0, safe: 0, slow: ctx.band === 0 ? 0.62 : 1, tilt: null };
  const fit = () => { if (!cv.isConnected) return window.removeEventListener('resize', fit); const top = cv.getBoundingClientRect().top, sc = Math.min((st.clientWidth - 12) / W, Math.max(220, window.innerHeight - top - 14) / H); cv.style.width = Math.floor(W * sc) + 'px'; cv.style.height = Math.floor(H * sc) + 'px'; };
  A.hud = () => { bar.innerHTML = ''; bar.append(el('span', { id: 'arcLives' }, '❤️'.repeat(Math.max(0, A.lives)) + '🖤'.repeat(3 - Math.max(0, A.lives))), el('span', { id: 'arcScore' }, 'Score ' + A.score), el('span', { class: 'sub' }, 'Best ' + Math.max(best(), A.score)), ...(o.extra ? o.extra(A) : [])); };
  A.pt = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
  A.end = won => {
    if (A.over) return; A.over = true; if (live() && A.score > best()) store.set('arc_' + id, A.score); A.hud();
    if (won) { sfx('fan'); ctx.win((o.winMsg || 'You did it!') + ' Score ' + A.score + '.'); }
    else { sfx('lose'); toast('Game over. Score ' + A.score + '.', false); const s = $('#status'); if (!s.querySelector('.next')) s.append(el('button', { class: 'pill g next', id: 'arcAgain', onclick: () => $('#btnNew').click() }, 'Play again ▶')); }
  };
  A.die = () => { if (A.over || A.safe > 0) return; A.lives--; A.hud(); if (A.lives <= 0) return A.end(false); sfx('lose'); A.safe = 1.4; o.reset && o.reset(A); };
  A.add = n => { A.score += n; A.hud(); };
  // tilting the iPad or phone: asked for with a button, because an iPad wants a tap before it lets a page read its motion
  A.tiltBtn = () => el('button', { class: 'pill ' + (A.tilt != null ? 'g' : 'w'), id: 'arcTilt', style: 'padding:4px 12px', onclick: async () => {
    if (A.tilt != null) { A.tilt = null; return A.hud(); }
    try { const D = window.DeviceOrientationEvent; if (!D) return toast('This device cannot tell which way it is tilted.', false); if (typeof D.requestPermission === 'function' && (await D.requestPermission()) !== 'granted') return toast('Tilt was not allowed. Drag with a finger instead.', false); } catch (e) { return toast('Tilt is not available. Drag with a finger instead.', false); }
    A.tilt = 0; A.hud();
  } }, A.tilt != null ? '📱 Tilt: on' : '📱 Tilt');
  const onTilt = e => { if (A.tilt == null || e.gamma == null) return; const a = (screen.orientation && screen.orientation.angle) || 0; A.tilt = Math.max(-1, Math.min(1, (a === 90 ? e.beta : a === 270 ? -e.beta : a === 180 ? -e.gamma : e.gamma) / 22)); };
  window.addEventListener('deviceorientation', onTilt);
  let last = 0;
  const frame = ts => { if (App.gen !== g0 || !cv.isConnected) { window.removeEventListener('deviceorientation', onTilt); return; } const dt = Math.min(0.034, last ? (ts - last) / 1000 : 0.016); last = ts; if (!A.over && !A.hold) { A.t += dt; if (A.safe > 0) A.safe -= dt; o.step(A, dt * A.slow); } o.draw(A); requestAnimationFrame(frame); };
  A.hud(); fit(); window.addEventListener('resize', fit); [80, 400, 1200].forEach(ms => setTimeout(fit, ms)); requestAnimationFrame(frame);
  A.tick = dt => { if (!A.over) { A.t += dt; if (A.safe > 0) A.safe -= dt; o.step(A, dt); } }; window.__arc = A;
  return A;
}
const rr = (g, x, y, w, h, r, fill, stroke) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = 3; g.stroke(); } };
const disc = (g, x, y, r, fill) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = fill; g.fill(); };

// ---- Hop across: get the hopper over the road and the river to its homes
register({
  id: 'hop', name: 'Hop across', icon: 'hop', group: 'Fun games', fun: true, stars: 2, bands: [0, 1, 2], noClock: true, levels: ['Fill 3 homes', 'Fill 4 homes', 'Fill 5 homes'],
  start(ctx) {
    const C = 64, COLS = 9, ROWS = 11, W = COLS * C, H = ROWS * C, need = [3, 4, 5][ctx.level], sp = 1 + ctx.level * 0.22, home = [false, false, false, false, false];
    // row 0 homes, rows 1 to 3 river, row 4 bank, rows 5 to 8 road, rows 9 and 10 grass
    const mk = (v, w, n, col) => ({ v: v * sp, w: w * C, col, it: Array.from({ length: n }, (_, i) => ({ x: i * (W + w * C) / n + Math.random() * 30 })) });
    const lanes = { 1: mk(46, 3, 2, '#8d5524'), 2: mk(-62, 2, 3, '#a0672f'), 3: mk(38, 4, 2, '#8d5524'), 5: mk(-84, 1.6, 3, '#f03e3e'), 6: mk(66, 1.4, 3, '#1c7ed6'), 7: mk(-112, 2.2, 2, '#f59f00'), 8: mk(58, 1.4, 3, '#ae3ec9') };
    const P = { x: 4 * C, r: 10, far: 10 }; ctx.status(`Swipe to hop. A tap hops forward. Ride the logs, miss the carts, and fill ${need} homes.`);
    const reset = () => { P.x = 4 * C; P.r = 10; P.far = 10; };
    function hop(dx, dy) {
      if (A.over) return; const nr = Math.max(0, Math.min(10, P.r + dy)), nx = Math.max(0, Math.min(W - C, P.x + dx * C));
      if (nr === 0) { const c = Math.round(P.x / C); if (c % 2 || home[c / 2]) return; home[c / 2] = true; sfx('star'); A.add(50); reset(); if (home.filter(Boolean).length >= need) A.end(true); return; }
      P.r = nr; P.x = nr >= 4 ? Math.round(nx / C) * C : nx; sfx('pop'); if (nr < P.far) { P.far = nr; A.add(10); }
    }
    const span = (L, it) => { let x = ((it.x % (W + L.w)) + (W + L.w)) % (W + L.w) - L.w; return x; };
    const A = arcade(ctx, W, H, {
      winMsg: 'Every home is full!', reset,
      step(A, dt) {
        for (const r in lanes) lanes[r].it.forEach(it => { it.x += lanes[r].v * dt; });
        const L = lanes[P.r]; if (!L) return; const cx = P.x + C / 2, on = L.it.some(it => { const x = span(L, it); return cx > x + 4 && cx < x + L.w - 4; });
        if (P.r <= 3) { if (!on) return A.die(); P.x += L.v * dt; if (P.x < -C / 2 || P.x > W - C / 2) A.die(); }
        else if (L.it.some(it => { const x = span(L, it); return P.x + C - 12 > x && P.x + 12 < x + L.w; })) A.die();
      },
      draw(A) {
        const g = A.g; g.fillStyle = '#2f9e44'; g.fillRect(0, 0, W, H); g.fillStyle = '#1971c2'; g.fillRect(0, C, W, 3 * C); g.fillStyle = '#343a40'; g.fillRect(0, 5 * C, W, 4 * C); g.fillStyle = '#8ce99a'; g.fillRect(0, 4 * C, W, C);
        g.strokeStyle = '#ffe066'; g.setLineDash([22, 22]); g.lineWidth = 3; [6, 7, 8].forEach(r => { g.beginPath(); g.moveTo(0, r * C); g.lineTo(W, r * C); g.stroke(); }); g.setLineDash([]);
        g.fillStyle = '#1b6e2f'; g.fillRect(0, 0, W, C); home.forEach((f, i) => { rr(g, i * 2 * C + 6, 6, C - 12, C - 12, 14, f ? '#ffd43b' : '#74c0fc', '#0b3d1a'); if (f) hopper(g, i * 2 * C + C / 2, C / 2, 0.8); });
        for (const r in lanes) { const L = lanes[r]; L.it.forEach(it => { const x = span(L, it), y = r * C + 8; rr(g, x, y, L.w, C - 16, r <= 3 ? 22 : 12, L.col, '#212529'); if (r > 3) { g.fillStyle = '#e7f5ff'; const fx = L.v > 0 ? x + L.w - 26 : x + 8; g.fillRect(fx, y + 8, 18, C - 32); disc(g, x + 18, y + C - 16, 9, '#212529'); disc(g, x + L.w - 18, y + C - 16, 9, '#212529'); } else { g.strokeStyle = '#5c3a17'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 14, y + 14); g.lineTo(x + L.w - 14, y + 14); g.moveTo(x + 20, y + C - 30); g.lineTo(x + L.w - 20, y + C - 30); g.stroke(); } }); }
        if (!(A.safe > 0 && Math.floor(A.t * 10) % 2)) hopper(g, P.x + C / 2, P.r * C + C / 2, 1);
      }
    });
    function hopper(g, x, y, k) { disc(g, x, y + 4 * k, 22 * k, '#ffd43b'); disc(g, x - 14 * k, y - 16 * k, 10 * k, '#ffd43b'); disc(g, x + 14 * k, y - 16 * k, 10 * k, '#ffd43b'); disc(g, x - 14 * k, y - 17 * k, 6 * k, '#fff'); disc(g, x + 14 * k, y - 17 * k, 6 * k, '#fff'); disc(g, x - 14 * k, y - 18 * k, 3 * k, '#212529'); disc(g, x + 14 * k, y - 18 * k, 3 * k, '#212529'); g.strokeStyle = '#a15c00'; g.lineWidth = 3 * k; g.beginPath(); g.arc(x, y + 4 * k, 11 * k, 0.25, 2.9); g.stroke(); }
    let sx = 0, sy = 0, down = false;
    A.cv.addEventListener('pointerdown', e => { e.preventDefault(); down = true; sx = e.clientX; sy = e.clientY; });
    A.cv.addEventListener('pointerup', e => { if (!down) return; down = false; const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return hop(0, -1); Math.abs(dx) > Math.abs(dy) ? hop(Math.sign(dx), 0) : hop(0, Math.sign(dy)); });
    const key = e => { if (!A.cv.isConnected) return window.removeEventListener('keydown', key); const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (d) { e.preventDefault(); hop(d[0], d[1]); } }; window.addEventListener('keydown', key);
    A.P = P; A.hop = hop; A.home = home; A.lanes = lanes; A.span = span; A.C = C;
  }
});

// ---- Brick breaker: drag (or tilt) the bat, bounce the ball, clear the wall
register({
  id: 'bricks', name: 'Brick breaker', icon: 'bricks', group: 'Fun games', fun: true, stars: 4, bands: [0, 1, 2], noClock: true, levels: ['4 rows', '5 rows', '6 rows, faster'],
  start(ctx) {
    const W = 600, H = 720, rows = 4 + ctx.level, cols = 8, bw = (W - 24) / cols, bh = 28, sp = 330 + ctx.level * 45, COL = ['#f03e3e', '#f59f00', '#ffd43b', '#37b24d', '#1c7ed6', '#ae3ec9'];
    const bat = { x: W / 2, w: ctx.band === 0 ? 150 : 116, y: H - 46 }, ball = { x: W / 2, y: H - 64, vx: 0, vy: 0, r: 10, stuck: true, wait: 0.9 }, bricks = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) bricks.push({ x: 12 + c * bw, y: 70 + r * (bh + 6), on: true, col: COL[r % COL.length] });
    ctx.status('Drag the bat left and right. Bounce the ball to clear every brick.');
    const launch = () => { if (!ball.stuck) return; ball.stuck = false; const a = (Math.random() - 0.5) * 0.9; ball.vx = Math.sin(a) * sp; ball.vy = -Math.cos(a) * sp; };
    const A = arcade(ctx, W, H, {
      winMsg: 'Wall cleared!', extra: A => [A.tiltBtn()],
      reset() { ball.stuck = true; ball.wait = 0.9; },
      step(A, dt) {
        if (A.tilt != null) bat.x += A.tilt * 620 * dt; bat.x = Math.max(bat.w / 2, Math.min(W - bat.w / 2, bat.x));
        if (ball.stuck) { ball.x = bat.x; ball.y = bat.y - ball.r - 8; ball.wait -= dt; if (ball.wait <= 0) launch(); return; }
        let steps = 2; while (steps--) {
          ball.x += ball.vx * dt / 2; ball.y += ball.vy * dt / 2;
          if (ball.x < ball.r) { ball.x = ball.r; ball.vx = Math.abs(ball.vx); } if (ball.x > W - ball.r) { ball.x = W - ball.r; ball.vx = -Math.abs(ball.vx); } if (ball.y < ball.r) { ball.y = ball.r; ball.vy = Math.abs(ball.vy); }
          if (ball.vy > 0 && ball.y + ball.r >= bat.y - 8 && ball.y - ball.r < bat.y + 10 && Math.abs(ball.x - bat.x) < bat.w / 2 + ball.r) { const a = Math.max(-1, Math.min(1, (ball.x - bat.x) / (bat.w / 2))) * 1.05; ball.vx = Math.sin(a) * sp; ball.vy = -Math.cos(a) * sp; ball.y = bat.y - 8 - ball.r; sfx('pop'); }
          for (const b of bricks) { if (!b.on || ball.x + ball.r < b.x || ball.x - ball.r > b.x + bw - 4 || ball.y + ball.r < b.y || ball.y - ball.r > b.y + bh) continue; b.on = false; A.add(10); sfx('hit'); const ox = Math.min(ball.x + ball.r - b.x, b.x + bw - 4 - (ball.x - ball.r)), oy = Math.min(ball.y + ball.r - b.y, b.y + bh - (ball.y - ball.r)); if (ox < oy) ball.vx = -ball.vx; else ball.vy = -ball.vy; break; }
          if (ball.y > H + 20) return A.die();
        }
        if (!bricks.some(b => b.on)) A.end(true);
      },
      draw(A) {
        const g = A.g; g.fillStyle = '#0b1026'; g.fillRect(0, 0, W, H);
        bricks.forEach(b => { if (b.on) rr(g, b.x, b.y, bw - 4, bh, 7, b.col, '#0b1026'); });
        rr(g, bat.x - bat.w / 2, bat.y - 8, bat.w, 18, 9, '#e7f5ff', '#74c0fc'); if (!(A.safe > 0 && Math.floor(A.t * 10) % 2)) disc(g, ball.x, ball.y, ball.r, '#ffd43b');
      }
    });
    const mv = e => { if (A.tilt != null) return; bat.x = A.pt(e).x; };
    A.cv.addEventListener('pointerdown', e => { e.preventDefault(); mv(e); }); A.cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.buttons || e.pressure > 0) mv(e); }); A.cv.addEventListener('pointerup', launch);
    A.bat = bat; A.ball = ball; A.bricks = bricks;
  }
});

// ---- Star fighter: slide the ship, which fires by itself, and clear three waves of swooping saucers
register({
  id: 'fighter', name: 'Star fighter', icon: 'fighter', group: 'Fun games', fun: true, stars: 6, bands: [0, 1, 2], noClock: true, levels: ['3 rows', '4 rows', '4 rows, faster'],
  start(ctx) {
    const W = 600, H = 720, rows = ctx.level ? 4 : 3, cols = 6, fast = 1 + ctx.level * 0.2, ship = { x: W / 2, y: H - 56 }, shots = [], bombs = [], stars = Array.from({ length: 40 }, () => ({ x: Math.random() * W, y: Math.random() * H, s: 20 + Math.random() * 60 }));
    let foes = [], wave = 0, fire = 0, dive = 2;
    const spawn = () => { foes = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) foes.push({ bx: 90 + c * 84, by: 80 + r * 62, x: 90 + c * 84, y: -40 - r * 40, mode: 'in', t: 0, col: ['#ff6b6b', '#ffd43b', '#69db7c', '#74c0fc'][r % 4] }); dive = 2.2; };
    ctx.status('Slide the ship left and right. It fires by itself. Clear three waves.'); spawn();
    const A = arcade(ctx, W, H, {
      winMsg: 'All three waves cleared!',
      reset() { bombs.length = 0; ship.x = W / 2; foes.forEach(f => { if (f.mode === 'dive') { f.mode = 'in'; f.y = -40; } }); },
      step(A, dt) {
        stars.forEach(s => { s.y += s.s * dt; if (s.y > H) { s.y = 0; s.x = Math.random() * W; } });
        fire -= dt; if (fire <= 0) { fire = 0.34; shots.push({ x: ship.x, y: ship.y - 22 }); }
        shots.forEach(s => { s.y -= 640 * dt; }); bombs.forEach(b => { b.y += 250 * fast * dt; });
        const sway = Math.sin(A.t * 0.9) * 58;
        dive -= dt; if (dive <= 0) { dive = Math.max(0.8, 2.6 - wave * 0.5) / fast; const c = foes.filter(f => f.mode === 'form'); if (c.length) { const f = pick(c); f.mode = 'dive'; f.t = 0; f.sx = f.x; f.tx = ship.x; } }
        foes.forEach(f => {
          if (f.mode === 'in') { f.x = f.bx + sway; f.y += 230 * dt; if (f.y >= f.by) { f.y = f.by; f.mode = 'form'; } }
          else if (f.mode === 'form') { f.x = f.bx + sway; f.y = f.by; }
          else { f.t += dt; f.y += 250 * fast * dt; f.x = f.sx + (f.tx - f.sx) * Math.min(1, f.t / 1.6) + Math.sin(f.t * 5) * 46; if (ctx.level + wave > 0 && !f.b && f.y > 260) { f.b = true; bombs.push({ x: f.x, y: f.y + 16 }); } if (f.y > H + 30) { f.mode = 'in'; f.y = -40; f.b = false; } }
        });
        for (const s of shots) for (const f of foes) if (!f.dead && !s.dead && Math.abs(s.x - f.x) < 26 && Math.abs(s.y - f.y) < 22) { f.dead = s.dead = true; A.add(f.mode === 'dive' ? 40 : 20); sfx('hit'); }
        foes = foes.filter(f => !f.dead); for (let i = shots.length - 1; i >= 0; i--) if (shots[i].dead || shots[i].y < -20) shots.splice(i, 1); for (let i = bombs.length - 1; i >= 0; i--) if (bombs[i].y > H + 20) bombs.splice(i, 1);
        if (foes.some(f => Math.abs(f.x - ship.x) < 34 && Math.abs(f.y - ship.y) < 30) || bombs.some(b => Math.abs(b.x - ship.x) < 22 && Math.abs(b.y - ship.y) < 24)) A.die();
        if (!foes.length) { wave++; if (wave >= 3) return A.end(true); sfx('star'); toast('Wave ' + (wave + 1) + ' of 3'); spawn(); }
        A.foes = foes;
      },
      draw(A) {
        const g = A.g; g.fillStyle = '#080b1f'; g.fillRect(0, 0, W, H); g.fillStyle = '#ced4da'; stars.forEach(s => g.fillRect(s.x, s.y, 2, 2));
        foes.forEach(f => { g.beginPath(); g.ellipse(f.x, f.y + 4, 26, 10, 0, 0, 7); g.fillStyle = f.col; g.fill(); g.beginPath(); g.arc(f.x, f.y, 13, Math.PI, 0); g.fillStyle = '#e7f5ff'; g.fill(); disc(g, f.x - 12, f.y + 6, 3, '#212529'); disc(g, f.x, f.y + 8, 3, '#212529'); disc(g, f.x + 12, f.y + 6, 3, '#212529'); });
        g.fillStyle = '#ffe066'; shots.forEach(s => g.fillRect(s.x - 2, s.y - 10, 4, 14)); bombs.forEach(b => disc(g, b.x, b.y, 6, '#ff8787'));
        if (!(A.safe > 0 && Math.floor(A.t * 10) % 2)) { g.beginPath(); g.moveTo(ship.x, ship.y - 26); g.lineTo(ship.x + 24, ship.y + 18); g.lineTo(ship.x, ship.y + 8); g.lineTo(ship.x - 24, ship.y + 18); g.closePath(); g.fillStyle = '#4dabf7'; g.fill(); g.strokeStyle = '#e7f5ff'; g.lineWidth = 3; g.stroke(); disc(g, ship.x, ship.y, 6, '#fff'); }
      }
    });
    const mv = e => { ship.x = Math.max(24, Math.min(W - 24, A.pt(e).x)); };
    A.cv.addEventListener('pointerdown', e => { e.preventDefault(); mv(e); }); A.cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.buttons || e.pressure > 0) mv(e); });
    A.ship = ship; A.foes = foes; A.wave = () => wave;
  }
});
