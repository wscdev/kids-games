'use strict';
// ================= coin-priced games. The device opponent gets a little stronger after each win and a little weaker after each loss
const aiSkill = id => store.get('ai_' + id, 0.4), aiAdjust = (id, won) => { if (live()) store.set('ai_' + id, Math.max(0.05, Math.min(1, aiSkill(id) + (won ? 0.12 : -0.12)))); };
// ---- Doubling tiles
register({
  id: 'doubling', name: 'Doubling tiles', icon: 'doubling', group: 'Fun games', fun: true, chapter: 6, bands: [1, 2], levels: ['Reach 128', 'Reach 512', 'Reach 2048'],
  start(ctx) {
    const goal = [128, 512, 2048][ctx.level], N = 4, g = Array(16).fill(0), S = 200, P = 20, svg = board(ctx, N * S + 2 * P, N * S + 2 * P), COL = { 2: '#fff3bf', 4: '#ffe066', 8: '#ffc078', 16: '#ffa94d', 32: '#ff8787', 64: '#f06595', 128: '#b197fc', 256: '#748ffc', 512: '#4dabf7', 1024: '#38d9a9', 2048: '#69db7c' }; let over = false, best = 0;
    const add = () => { const e = g.map((v, i) => v ? -1 : i).filter(i => i >= 0); if (e.length) g[pick(e)] = Math.random() < 0.9 ? 2 : 4; };
    function draw() {
      svg.innerHTML = ''; svg.append(sv('rect', { x: 0, y: 0, width: N * S + 2 * P, height: N * S + 2 * P, rx: 30, fill: '#ced4da' }));
      g.forEach((v, i) => { const x = P + (i % N) * S, y = P + Math.floor(i / N) * S; svg.append(sv('rect', { x: x + 8, y: y + 8, width: S - 16, height: S - 16, rx: 22, fill: v ? COL[v] || '#343a40' : '#e9ecef', stroke: v ? '#343a40' : 'none', 'stroke-width': 4 })); if (v) svg.append(cellText(x + S / 2, y + S / 2, v, v > 999 ? 56 : v > 99 ? 70 : 84, v > 2048 ? '#fff' : '#343a40')); });
      best = Math.max(...g); ctx.status(`Biggest tile: ${best}.  Swipe to slide. Matching tiles join and double. Reach ${goal}.`);
    }
    function move(dx, dy) {
      if (over) return; let moved = false;
      for (let a = 0; a < N; a++) {
        const idx = [...Array(N).keys()].map(b => dx ? a * N + (dx > 0 ? N - 1 - b : b) : (dy > 0 ? N - 1 - b : b) * N + a), line = idx.map(i => g[i]).filter(Boolean), out = [];
        for (let k = 0; k < line.length; k++) { if (line[k] === line[k + 1]) { out.push(line[k] * 2); k++; } else out.push(line[k]); }
        idx.forEach((i, k) => { const v = out[k] || 0; if (g[i] !== v) moved = true; g[i] = v; });
      }
      if (!moved) return; add(); draw();
      if (Math.max(...g) >= goal) { over = true; ctx.win('You reached ' + goal + '!'); }
      else if (!g.includes(0) && !g.some((v, i) => (i % N < N - 1 && g[i + 1] === v) || (i + N < 16 && g[i + N] === v))) { over = true; toast('No moves left. You reached ' + best + '.', false); $('#status').append(el('button', { class: 'pill g next', onclick: () => $('#btnNew').click() }, 'Play again ▶')); }
    }
    let sx = 0, sy = 0, down = false; window.__dbg = { g, move };
    svg.addEventListener('pointerdown', e => { e.preventDefault(); down = true; sx = e.clientX; sy = e.clientY; });
    svg.addEventListener('pointerup', e => { if (!down) return; down = false; const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return; Math.abs(dx) > Math.abs(dy) ? move(Math.sign(dx), 0) : move(0, Math.sign(dy)); });
    add(); add(); draw();
  }
});
// ---- Battleships
register({
  id: 'battleships', name: 'Battleships', icon: 'battleships', group: 'Fun games', fun: true, chapter: 8, costMul: 2, bands: [1, 2], levels: ['6 × 6', '8 × 8', '10 × 10'],
  start(ctx) {
    const n = [6, 8, 10][ctx.level], fleet = [[3, 2, 2], [4, 3, 2, 2], [5, 4, 3, 3, 2]][ctx.level];
    const place = () => { for (; ;) { const g = Array(n * n).fill(0); let ok = true; fleet.forEach((len, id) => { let done = false; for (let t = 0; t < 200 && !done; t++) { const h = Math.random() < 0.5, r = RI(0, h ? n - 1 : n - len), c = RI(0, h ? n - len : n - 1), cells = [...Array(len).keys()].map(k => (r + (h ? 0 : k)) * n + c + (h ? k : 0)); if (cells.every(q => !g[q])) { cells.forEach(q => g[q] = id + 1); done = true; } } if (!done) ok = false; }); if (ok) return g; } };
    let mine = place(), theirs = place(); const shotAt = [Array(n * n).fill(0), Array(n * n).fill(0)], S = 620 / n, G = 60, P = 46, tall = innerHeight > innerWidth, W = tall ? n * S + P + 30 : 2 * (n * S + P) + G + 20, Hh = tall ? 2 * (n * S + P + 70) : n * S + P + 70, svg = board(ctx, W, Hh), sk = aiSkill('battleships'); let turn = 0, over = false, started = false; const hunt = [];
    const ox = b => 10 + P + (tall ? 0 : b * (n * S + P + G)), oy = b => P + (tall ? b * (n * S + P + 70) : 0), left = (g, shots) => new Set(g.filter((v, i) => v && !shots[i])).size;
    function draw() {
      svg.innerHTML = '';
      [0, 1].forEach(b => {
        const g = b ? mine : theirs, sh = shotAt[b]; svg.append(cellText(ox(b) + n * S / 2, oy(b) + n * S + 38, b ? 'Your ships' : 'Fire here: the hidden fleet', 30, '#495057'));
        for (let k = 0; k < n; k++) svg.append(cellText(ox(b) + k * S + S / 2, oy(b) - 18, 'ABCDEFGHIJ'[k], 26, '#868e96'), cellText(ox(b) - 20, oy(b) + k * S + S / 2, k + 1, 26, '#868e96'));
        for (let i = 0; i < n * n; i++) {
          const x = ox(b) + (i % n) * S, y = oy(b) + Math.floor(i / n) * S, hit = sh[i] && g[i], sunk = hit && !g.some((v, j) => v === g[i] && !sh[j]), rc = sv('rect', { x: x + 2, y: y + 2, width: S - 4, height: S - 4, rx: 8, fill: hit ? (sunk ? '#c92a2a' : '#ff8787') : sh[i] ? '#d0ebff' : b && g[i] ? '#868e96' : '#e7f5ff', stroke: '#74c0fc', 'stroke-width': 2, 'data-cell': b + '-' + i }); svg.append(rc);
          if (sh[i]) svg.append(cellText(x + S / 2, y + S / 2, g[i] ? '✕' : '•', S * 0.5, g[i] ? '#fff' : '#1c7ed6'));
          if (!b && !sh[i]) tap(rc, () => fire(i));
        }
      });
      ctx.status(over ? '' : `Ships left to find: ${left(theirs, shotAt[0])}.  Your ships still afloat: ${left(mine, shotAt[1])}.  Tap a square in the ${tall ? 'top' : 'left'} grid to fire.`);
      if (!started) $('#status').append(el('button', { class: 'pill s', onclick: () => { mine = place(); draw(); } }, 'Move my ships'));
    }
    function fire(i) {
      if (over || turn) return; started = true; shotAt[0][i] = 1; const hit = theirs[i]; draw(); toast(hit ? 'Hit at ' + 'ABCDEFGHIJ'[i % n] + (Math.floor(i / n) + 1) + '!' : 'Splash. A miss.', !!hit);
      if (!left(theirs, shotAt[0])) { over = true; aiAdjust('battleships', true); return ctx.win('You sank the whole fleet!'); }
      turn = 1; ctx.after(reply, 800);
    }
    function reply() {
      let i = -1; while (hunt.length && shotAt[1][hunt[hunt.length - 1]]) hunt.pop();
      if (hunt.length && Math.random() < 0.35 + sk * 0.65) i = hunt.pop(); else { const free = shotAt[1].map((v, k) => v ? -1 : k).filter(k => k >= 0), smart = free.filter(k => (k % n + Math.floor(k / n)) % 2 === 0); i = pick(Math.random() < sk && smart.length ? smart : free); }
      shotAt[1][i] = 1; if (mine[i]) [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(([dr, dc]) => { const r = Math.floor(i / n) + dr, c = i % n + dc; if (r >= 0 && c >= 0 && r < n && c < n && !shotAt[1][r * n + c]) hunt.push(r * n + c); });
      turn = 0; draw(); if (!left(mine, shotAt[1])) { over = true; aiAdjust('battleships', false); toast('Your fleet was sunk. Good game!', false); $('#status').append(el('button', { class: 'pill g next', onclick: () => $('#btnNew').click() }, 'Play again ▶')); }
    }
    window.__dbg = { theirs, fire }; draw();
  }
});
// ---- Four in a row
register({
  id: 'four', name: 'Four in a row', icon: 'four', group: 'Fun games', fun: true, chapter: 12, bands: [1, 2], levels: ['Against the computer', 'Two players'],
  start(ctx) {
    const C = 7, R = 6, g = Array.from({ length: R }, () => Array(C).fill(0)), two = ctx.level === 1, S = 130, P = 20, svg = board(ctx, C * S + 2 * P, R * S + 2 * P), NAME = [me() && !App.parent ? me().name : 'Yellow', two ? 'Guest' : 'Computer'], COL = ['#fcc419', '#f03e3e'], sk = aiSkill('four'); let turn = 0, over = false;
    const drop = (b, c) => { for (let r = R - 1; r >= 0; r--) if (!b[r][c]) return r; return -1; };
    const wins = (b, p) => { for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) { let k = 0; while (k < 4 && b[r + dr * k] && b[r + dr * k][c + dc * k] === p) k++; if (k === 4) return [r, c, dr, dc]; } return null; };
    const score = (b, p) => { let s = 0; for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) { let a = 0, o = 0, ok = true; for (let k = 0; k < 4; k++) { const row = b[r + dr * k]; if (!row || row[c + dc * k] === undefined) { ok = false; break; } const v = row[c + dc * k]; if (v === p) a++; else if (v) o++; } if (ok) { if (a && !o) s += [0, 1, 6, 40, 1000][a]; if (o && !a) s -= [0, 1, 7, 60, 1000][o]; } } return s; };
    function best(depth) {
      const cols = [3, 2, 4, 1, 5, 0, 6].filter(c => drop(g, c) >= 0); let bv = -Infinity, bc = cols[0];
      const mm = (d, p, al, be) => { if (wins(g, 2)) return 5000 + d; if (wins(g, 1)) return -5000 - d; if (!d) return score(g, 2); const cs = [3, 2, 4, 1, 5, 0, 6].filter(c => drop(g, c) >= 0); if (!cs.length) return 0; let v = p === 2 ? -Infinity : Infinity; for (const c of cs) { const r = drop(g, c); g[r][c] = p; const x = mm(d - 1, 3 - p, al, be); g[r][c] = 0; if (p === 2) { v = Math.max(v, x); al = Math.max(al, v); } else { v = Math.min(v, x); be = Math.min(be, v); } if (al >= be) break; } return v; };
      for (const c of cols) { const r = drop(g, c); g[r][c] = 2; const v = mm(depth - 1, 1, -Infinity, Infinity) + Math.random(); g[r][c] = 0; if (v > bv) { bv = v; bc = c; } }
      return bc;
    }
    function draw(w) {
      svg.innerHTML = ''; svg.append(sv('rect', { x: 0, y: 0, width: C * S + 2 * P, height: R * S + 2 * P, rx: 30, fill: '#1c7ed6' }));
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) svg.append(sv('circle', { cx: P + c * S + S / 2, cy: P + r * S + S / 2, r: S * 0.4, fill: g[r][c] ? COL[g[r][c] - 1] : '#e7f5ff', stroke: '#1864ab', 'stroke-width': 4 }));
      if (w) svg.append(sv('line', { x1: P + w[1] * S + S / 2, y1: P + w[0] * S + S / 2, x2: P + (w[1] + 3 * w[3]) * S + S / 2, y2: P + (w[0] + 3 * w[2]) * S + S / 2, stroke: '#fff', 'stroke-width': 16, 'stroke-linecap': 'round' }));
      for (let c = 0; c < C; c++) { const h = sv('rect', { x: P + c * S, y: 0, width: S, height: R * S + 2 * P, fill: 'transparent', 'data-col': c }); svg.append(h); tap(h, () => play(c)); }
      ctx.status(over ? '' : `${NAME[turn]}'s turn. Tap a column to drop a disc. Four in a line wins.`);
    }
    function play(c, ai) {
      if (over || (turn === 1 && !two && !ai)) return; const r = drop(g, c); if (r < 0) return; g[r][c] = turn + 1; const w = wins(g, turn + 1);
      if (w) { over = true; draw(w); if (!two) aiAdjust('four', turn === 0); if (turn === 0 || two) ctx.win(NAME[turn] + ' wins!'); else { toast('The computer wins this one.', false); $('#status').append(el('button', { class: 'pill g next', onclick: () => $('#btnNew').click() }, 'Play again ▶')); } return; }
      if (g[0].every(Boolean)) { over = true; draw(); return ctx.win('A draw!'); }
      turn = 1 - turn; draw(); if (turn === 1 && !two) ctx.after(() => play(Math.random() < 0.25 - sk * 0.25 ? pick([...Array(C).keys()].filter(k => drop(g, k) >= 0)) : best(1 + Math.round(sk * 4)), true), 500);
    }
    window.__dbg = { g, play }; draw();
  }
});
