'use strict';
// ================= a grid the child fills with 1..n, each once per row and column. Used by Cage sums and Bigger-or-smaller squares
function latinSquare(n) { const rows = shuffle([...Array(n).keys()]), cols = shuffle([...Array(n).keys()]), map = shuffle([...Array(n).keys()].map(i => i + 1)); return rows.map(r => cols.map(c => map[(r + c) % n])); }
function latinCount(n, given, okCell, limit = 2) {
  const g = given.map(r => r.slice()); let count = 0;
  (function go(k) {
    if (count >= limit) return; if (k === n * n) { count++; return; } const r = Math.floor(k / n), c = k % n; if (g[r][c]) { if (okCell(g, r, c)) go(k + 1); return; }
    for (let v = 1; v <= n; v++) { let clash = false; for (let i = 0; i < n && !clash; i++) clash = g[r][i] === v || g[i][c] === v; if (clash) continue; g[r][c] = v; if (okCell(g, r, c)) go(k + 1); g[r][c] = 0; if (count >= limit) return; }
  })(0);
  return count;
}
// The child fills squares freely and can change them. Nothing is judged until they press Check, and Check says which rule is broken and where.
// rules(g) gives the game's own broken clues as [{ cells: [[r, c]...], msg }]; rows and columns are checked here.
function latinPlay(ctx, n, sol, given, gap, decorate, text, rules) {
  const S = Math.floor((900 - gap * (n - 1)) / n), P = 20, W = n * S + (n - 1) * gap + 2 * P, { svg, bar } = pframe(ctx, W, W), cells = [], X = c => P + c * (S + gap), blanks = given.flat().filter(v => !v).length, per = Math.max(1, Math.ceil(blanks / 6)); let sel = -1, over = false, red = new Set(); ctx.goal(Math.ceil(blanks / per));
  const count = () => cells.filter(q => q.blank && q.v).length, show = () => ctx.status(`${count()} of ${blanks} filled.  ${text}`); window.__dbg = { sol, given, n };
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    const blank = !given[r][c], rc = sv('rect', { x: X(c), y: X(r), width: S, height: S, rx: gap ? 14 : 0, fill: blank ? '#fff' : '#f1f3f5', stroke: '#adb5bd', 'stroke-width': gap ? 4 : 2 }), t = cellText(X(c) + S / 2, X(r) + S / 2 + (gap ? 0 : S * 0.06), blank ? '' : given[r][c], S * 0.5), q = { r, c, rc, t, blank, v: given[r][c] }, gg = sv('g', {}, rc, t); svg.append(gg); cells.push(q);
    if (blank) { t.setAttribute('fill', '#1864ab'); tap(gg, () => { if (over) return; sel = r * n + c; paint(); }); }
  }
  decorate(svg, { S, X, P, n });
  const paint = () => cells.forEach((q, i) => q.rc.setAttribute('fill', i === sel ? '#ffec99' : red.has(i) ? '#ffc9c9' : q.blank ? (over ? '#d3f9d8' : '#fff') : '#f1f3f5'));
  const put = v => { if (over) return; if (sel < 0) return toast('Tap a square first.', false); const q = cells[sel]; q.v = v; q.t.textContent = v || ''; red = new Set(); paint(); show(); };
  const check = () => {
    if (over) return; const g = Array.from({ length: n }, (_, r) => cells.slice(r * n, r * n + n).map(q => q.v || 0)), bad = [];
    for (let i = 0; i < n; i++) for (let v = 1; v <= n; v++) { const inRow = [], inCol = []; for (let k = 0; k < n; k++) { if (g[i][k] === v) inRow.push([i, k]); if (g[k][i] === v) inCol.push([k, i]); } if (inRow.length > 1) bad.push({ cells: inRow, msg: `Row ${i + 1} has ${v} more than once.` }); if (inCol.length > 1) bad.push({ cells: inCol, msg: `Column ${i + 1} has ${v} more than once.` }); }
    (rules ? rules(g) : []).forEach(b => bad.push(b));
    if (bad.length) { red = new Set(); bad.forEach(b => b.cells.forEach(([r, c]) => red.add(r * n + c))); sel = -1; paint(); ctx.miss(); shakeEl(svg); return toast(bad[0].msg + (bad.length > 1 ? ` (${bad.length - 1} more marked in red.)` : ''), false); }
    if (count() < blanks) return toast('No mistakes so far. Keep going!');
    over = true; sel = -1; cells.forEach(q => { if (q.blank) q.t.setAttribute('fill', '#2b8a3e'); }); paint(); for (let k = 0; k < Math.ceil(blanks / per); k++) ctx.earn(1); show(); ctx.win('Solved!');
  };
  for (let v = 1; v <= n; v++) bar.append(el('button', { class: 'key', 'data-d': v, style: 'width:58px', onclick: () => put(v) }, String(v)));
  bar.append(el('button', { class: 'key', 'data-d': 'x', style: 'width:58px', onclick: () => put(0) }, '⌫'), el('button', { class: 'pill g', id: 'gridCheck', style: 'font-size:20px;padding:10px 18px;margin-left:8px', onclick: check }, '✓ Check'));
  show();
}
// ================= Cage sums
register({
  id: 'cages', name: 'Cage sums', icon: 'cages', group: 'Puzzles', chapter: 7, levels: ['3 × 3, sums', '4 × 4, sums', '4 × 4, sums and times', '5 × 5', '5 × 5, bigger cages'],
  start(ctx) {
    const lv = ctx.level, n = [3, 4, 4, PHONE ? 4 : 5, PHONE ? 4 : 5][lv], times = lv >= 2, maxSize = lv === 4 ? 4 : 3; let sol, cage, cages;
    for (let t = 0; t < 120; t++) {
      sol = latinSquare(n); cage = Array.from({ length: n }, () => Array(n).fill(-1)); cages = [];
      for (const k of shuffle([...Array(n * n).keys()])) {
        let r = Math.floor(k / n), c = k % n; if (cage[r][c] >= 0) continue; const id = cages.length, cells = [[r, c]], want = pick([1, 2, 2, 2, 3, 3, maxSize]); cage[r][c] = id;
        while (cells.length < want) { const opts = []; cells.forEach(([a, b]) => [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]].forEach(([x, y]) => { if (x >= 0 && y >= 0 && x < n && y < n && cage[x][y] < 0) opts.push([x, y]); })); if (!opts.length) break; const [x, y] = pick(opts); cage[x][y] = id; cells.push([x, y]); }
        const vals = cells.map(([a, b]) => sol[a][b]), op = cells.length === 1 ? '' : times && Math.random() < 0.45 && vals.reduce((p, v) => p * v, 1) <= 120 ? '×' : '+';
        cages.push({ cells, op, target: op === '×' ? vals.reduce((p, v) => p * v, 1) : vals.reduce((p, v) => p + v, 0) });
      }
      if (cages.filter(c => c.cells.length === 1).length > (lv === 0 ? 3 : 2)) { sol = null; continue; }
      const ok = (g, r, c) => { const cg = cages[cage[r][c]], vs = cg.cells.map(([a, b]) => g[a][b]), full = vs.every(Boolean), acc = cg.op === '×' ? vs.reduce((p, v) => p * (v || 1), 1) : vs.reduce((p, v) => p + v, 0); return full ? acc === cg.target : cg.op === '×' ? cg.target % acc === 0 : acc < cg.target; };
      if (latinCount(n, Array.from({ length: n }, () => Array(n).fill(0)), ok) === 1) break; sol = null;
    }
    if (!sol) return ctx.restart();
    latinPlay(ctx, n, sol, Array.from({ length: n }, () => Array(n).fill(0)), 0, (svg, G) => {
      let d = ''; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { const x = G.X(c), y = G.X(r), id = cage[r][c]; if (r === 0 || cage[r - 1][c] !== id) d += `M${x} ${y}H${x + G.S}`; if (c === 0 || cage[r][c - 1] !== id) d += `M${x} ${y}V${y + G.S}`; if (r === n - 1) d += `M${x} ${y + G.S}H${x + G.S}`; if (c === n - 1) d += `M${x + G.S} ${y}V${y + G.S}`; }
      svg.append(sv('path', { d, stroke: '#343a40', 'stroke-width': 8, 'stroke-linecap': 'round', fill: 'none' }));
      cages.forEach(cg => { const [r, c] = cg.cells.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1])[0]; svg.append(sv('text', { x: G.X(c) + 12, y: G.X(r) + G.S * 0.24, 'font-size': G.S * 0.2, 'font-weight': 800, fill: '#5f3dc4', text: cg.target + cg.op })); });
    }, `Use 1 to ${n} once in every row and column. The numbers inside each thick outline must make its small number. Press Check when you are ready.`,
      g => cages.map(cg => { const vs = cg.cells.map(([a, b]) => g[a][b]); if (!vs.every(Boolean)) return null; const acc = cg.op === '×' ? vs.reduce((p, v) => p * v, 1) : vs.reduce((p, v) => p + v, 0); return acc === cg.target ? null : { cells: cg.cells, msg: cg.cells.length === 1 ? `The box marked ${cg.target} must be ${cg.target}.` : `The ${cg.target}${cg.op} box makes ${acc}, not ${cg.target}.` }; }).filter(Boolean));
  }
});
// ================= Bigger-or-smaller squares
register({
  id: 'bigsmall', name: 'Bigger or smaller squares', icon: 'bigsmall', group: 'Puzzles', chapter: 10, levels: ['3 × 3', '4 × 4', '4 × 4, fewer clues', '5 × 5', '5 × 5, fewer clues'],
  start(ctx) {
    const lv = ctx.level, n = [3, 4, 4, PHONE ? 4 : 5, PHONE ? 4 : 5][lv], sol = latinSquare(n), keep = [3, 3, 0, 4, 0][lv], given = sol.map(r => r.slice()), ineq = [];
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { if (c < n - 1) ineq.push({ a: [r, c], b: [r, c + 1], on: true }); if (r < n - 1) ineq.push({ a: [r, c], b: [r + 1, c], on: true }); }
    const ok = g => ineq.every(q => { if (!q.on) return true; const x = g[q.a[0]][q.a[1]], y = g[q.b[0]][q.b[1]]; return !x || !y || (x < y) === (sol[q.a[0]][q.a[1]] < sol[q.b[0]][q.b[1]]); }), uniq = () => latinCount(n, given, g => ok(g)) === 1;
    for (const k of shuffle([...Array(n * n).keys()])) { const r = Math.floor(k / n), c = k % n, v = given[r][c]; given[r][c] = 0; if (!uniq()) given[r][c] = v; }
    let cut = 0; for (const q of shuffle(ineq.slice())) { q.on = false; if (!uniq()) q.on = true; else cut++; }
    for (const q of shuffle(ineq.filter(q => !q.on)).slice(0, keep)) q.on = true;
    latinPlay(ctx, n, sol, given, Math.floor(260 / n), (svg, G) => ineq.filter(q => q.on).forEach(q => {
      const horiz = q.a[0] === q.b[0], less = sol[q.a[0]][q.a[1]] < sol[q.b[0]][q.b[1]], x = horiz ? G.X(q.a[1]) + G.S + (G.X(1) - G.X(0) - G.S) / 2 : G.X(q.a[1]) + G.S / 2, y = horiz ? G.X(q.a[0]) + G.S / 2 : G.X(q.a[0]) + G.S + (G.X(1) - G.X(0) - G.S) / 2;
      const t = cellText(x, y, less ? '<' : '>', (G.X(1) - G.X(0) - G.S) * 1.1, '#e8590c'); if (!horiz) t.setAttribute('transform', `rotate(90 ${x} ${y})`); svg.append(t);
    }), `Use 1 to ${n} once in every row and column. The signs show which neighbour is bigger. Press Check when you are ready.`,
      g => ineq.filter(q => q.on).map(q => { const x = g[q.a[0]][q.a[1]], y = g[q.b[0]][q.b[1]], less = sol[q.a[0]][q.a[1]] < sol[q.b[0]][q.b[1]]; return !x || !y || (x < y) === less ? null : { cells: [q.a, q.b], msg: `${x} is not ${less ? 'smaller' : 'bigger'} than ${y}.` }; }).filter(Boolean));
  }
});
// ================= Cross sums
const KAK = [['BBB', 'BWW', 'BWW'], ['BBBB', 'BWWB', 'BWWW', 'BBWW'], ['BBBBB', 'BWWBB', 'BWWWB', 'BBWWW', 'BBBWW'], ['BBBBBB', 'BWWBBB', 'BWWWBB', 'BBWWWB', 'BBBWWW', 'BBBBWW'], ['BBBBB', 'BWWWB', 'BWBWW', 'BWWWW', 'BBWWB']];
register({
  id: 'crosssums', name: 'Cross sums', icon: 'crosssums', group: 'Puzzles', chapter: 9, levels: ['2 × 2', 'A small cross', 'Staircase', 'Long staircase', 'Ring'],
  start(ctx) {
    const T = KAK[ctx.level], R = T.length, C = T[0].length, white = (r, c) => r < R && c < C && T[r][c] === 'W', runs = [], runOf = {};
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (!white(r, c)) { let cells = []; for (let k = c + 1; white(r, k); k++) cells.push(r * C + k); if (cells.length > 1) runs.push({ cells, at: [r, c], dir: 'a' }); cells = []; for (let k = r + 1; white(k, c); k++) cells.push(k * C + c); if (cells.length > 1) runs.push({ cells, at: [r, c], dir: 'd' }); }
    const W = []; for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (white(r, c)) W.push(r * C + c); W.forEach(k => runOf[k] = runs.filter(u => u.cells.includes(k)));
    const top = ctx.level < 2 ? 6 : 9, given = {}; let sol = null;
    // numbers near the ends (1, 2, 8, 9) leave fewer ways to make a total, so favour them; if no fill has one answer, show a few squares until it does
    const wt = x => top === 9 ? (x <= 2 || x >= 8 ? 4 : x === 3 || x === 7 ? 2 : 1) : 1, t0 = Date.now();
    const count = v => { let n = 0; const g = {}; (function go(i) { if (n > 1) return; if (i === W.length) { n++; return; } const k = W[i]; for (let x = given[k] ? v[k] : 1; x <= (given[k] ? v[k] : 9); x++) { let bad = false; for (const u of runOf[k]) { let s = x, full = true; for (const q of u.cells) { if (q === k) continue; if (g[q] === x) { bad = true; break; } if (g[q]) s += g[q]; else full = false; } if (bad || s > u.sum || (full && s !== u.sum)) { bad = true; break; } } if (bad) continue; g[k] = x; go(i + 1); g[k] = 0; } })(0); return n; };
    let last = null;
    for (let t = 0; t < 6000 && !sol && Date.now() - t0 < 300; t++) {
      const v = {}; let ok = true;
      for (const k of W) { const used = new Set(); runOf[k].forEach(u => u.cells.forEach(q => v[q] && used.add(v[q]))); const opts = []; for (let x = 1; x <= top; x++) if (!used.has(x)) for (let w = 0; w < wt(x); w++) opts.push(x); if (!opts.length) { ok = false; break; } v[k] = pick(opts); }
      if (!ok) continue; runs.forEach(u => u.sum = u.cells.reduce((s, q) => s + v[q], 0)); last = v;
      if (count(v) === 1) sol = v;
    }
    if (!sol && last) { sol = last; runs.forEach(u => u.sum = u.cells.reduce((s, q) => s + sol[q], 0)); for (const k of shuffle(W.slice())) { if (count(sol) === 1) break; given[k] = true; } }
    if (!sol) return ctx.restart();
    const todo = W.filter(k => !given[k]).length;
    const S = Math.floor(880 / Math.max(R, C)), P = 20, { svg, bar } = pframe(ctx, C * S + 2 * P, R * S + 2 * P), cells = {}; let sel = -1, filled = 0; ctx.goal(todo); window.__dbg = { sol, W, given };
    const show = () => ctx.status(`${filled} of ${todo} filled.  Each run of white squares must add up to its clue. No number twice in a run. Press Check when you are ready.`);
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      const x = P + c * S, y = P + r * S, k = r * C + c;
      if (white(r, c)) { const rc = sv('rect', { x, y, width: S, height: S, fill: given[k] ? '#f1f3f5' : '#fff', stroke: '#343a40', 'stroke-width': 3 }), t = cellText(x + S / 2, y + S / 2, given[k] ? sol[k] : '', S * 0.5), gg = sv('g', {}, rc, t); svg.append(gg); cells[k] = { rc, t, v: given[k] ? sol[k] : 0, given: given[k] }; if (!given[k]) { t.setAttribute('fill', '#1864ab'); tap(gg, () => { if (over) return; sel = k; paint(); }); } }
      else { svg.append(sv('rect', { x, y, width: S, height: S, fill: '#343a40', stroke: '#343a40', 'stroke-width': 3 })); const a = runs.find(u => u.at[0] === r && u.at[1] === c && u.dir === 'a'), d = runs.find(u => u.at[0] === r && u.at[1] === c && u.dir === 'd'); if (a || d) svg.append(sv('line', { x1: x, y1: y, x2: x + S, y2: y + S, stroke: '#adb5bd', 'stroke-width': 3 })); if (a) svg.append(cellText(x + S * 0.7, y + S * 0.3, a.sum, S * 0.26, '#fff')); if (d) svg.append(cellText(x + S * 0.3, y + S * 0.72, d.sum, S * 0.26, '#fff')); }
    }
    // free entry: nothing is judged until Check, and Check says which run is wrong and why
    let over = false, red = new Set();
    const paint = () => W.forEach(k => cells[k].rc.setAttribute('fill', k === sel ? '#ffec99' : red.has(k) ? '#ffc9c9' : cells[k].given ? '#f1f3f5' : over ? '#d3f9d8' : '#fff'));
    const put = v => { if (over) return; if (sel < 0) return toast('Tap a white square first.', false); const q = cells[sel]; q.v = v; q.t.textContent = v || ''; red = new Set(); filled = W.filter(k => !cells[k].given && cells[k].v).length; paint(); show(); };
    const check = () => {
      if (over) return; const bad = [];
      runs.forEach(u => { const vs = u.cells.map(k => cells[k].v), where = u.dir === 'a' ? 'across' : 'down', dup = vs.find((v, i) => v && vs.indexOf(v) !== i), s = vs.reduce((p, v) => p + v, 0);
        if (dup) bad.push({ cells: u.cells.filter(k => cells[k].v === dup), msg: `The run of ${u.sum} ${where} has ${dup} twice.` });
        else if (vs.every(Boolean) && s !== u.sum) bad.push({ cells: u.cells, msg: `The run of ${u.sum} ${where} adds up to ${s}.` });
        else if (s >= u.sum && !vs.every(Boolean)) bad.push({ cells: u.cells.filter(k => cells[k].v), msg: `The run of ${u.sum} ${where} is already at ${s} with squares still empty.` }); });
      if (bad.length) { red = new Set(); bad.forEach(b => b.cells.forEach(k => red.add(k))); sel = -1; paint(); ctx.miss(); shakeEl(svg); return toast(bad[0].msg + (bad.length > 1 ? ' (More are marked in red.)' : ''), false); }
      if (filled < todo) return toast('No mistakes so far. Keep going!');
      over = true; sel = -1; W.forEach(k => { if (!cells[k].given) cells[k].t.setAttribute('fill', '#2b8a3e'); }); paint(); for (let k = 0; k < todo; k++) ctx.earn(1); show(); ctx.win('Solved!');
    };
    const kw = 'width:' + (PHONE ? 30 : 58) + 'px'; for (let v = 1; v <= 9; v++) bar.append(el('button', { class: 'key', 'data-d': v, style: kw, onclick: () => put(v) }, String(v)));
    bar.append(el('button', { class: 'key', 'data-d': 'x', style: kw, onclick: () => put(0) }, '⌫'), el('button', { class: 'pill g', id: 'gridCheck', style: 'font-size:20px;padding:10px 18px;margin-left:8px', onclick: check }, '✓ Check'));
    show();
  }
});
// ================= Make the target
register({
  id: 'target', name: 'Make the target', icon: 'target', group: 'Puzzles', chapter: 8, levels: ['Three numbers, plus and minus', 'Four numbers, plus and minus', 'Four numbers, with times', 'Use all four', 'Bigger targets'],
  start(ctx) {
    const page = el('div', { class: 'page kid' }); ctx.stage.append(page); const N = 4; ctx.goal(N); let round = 0;
    (function next() {
      page.innerHTML = ''; if (round >= N) return ctx.win(); const P = ctx.pickLevel(), lv = P.l, cnt = lv === 0 ? 3 : 4, ops = lv < 2 ? ['+', '−'] : ['+', '−', '×'], all = lv >= 3; let nums, target, path;
      for (; ;) {
        nums = Array.from({ length: cnt }, () => RI(1, lv === 4 ? 12 : 9)); let pool = nums.slice(); path = [];
        const steps = all ? cnt - 1 : RI(2, cnt - 1);
        for (let s = 0; s < steps; s++) { const i = RI(0, pool.length - 1), a = pool.splice(i, 1)[0], j = RI(0, pool.length - 1), b = pool.splice(j, 1)[0], op = pick(ops), r = op === '+' ? a + b : op === '−' ? Math.abs(a - b) : a * b; path.push(`${Math.max(a, b)} ${op} ${Math.min(a, b)} = ${r}`); pool.push(r); }
        target = pool[pool.length - 1]; if (target >= (lv === 4 ? 30 : 10) && target <= (lv === 4 ? 150 : lv >= 2 ? 80 : 30) && !nums.includes(target)) break;
      }
      window.__dbg = { nums, target, path }; ctx.status(`Puzzle ${round + 1} of ${N}`);
      let tiles = nums.map(v => ({ v })), pickA = null, op = null, tries = 0, locked = false; const past = []; const row = el('div', { class: 'choices' }), opRow = el('div', { class: 'row', style: 'justify-content:center' }), log = el('div', { class: 'big', style: 'min-height:34px;color:#495057' });
      const draw = () => {
        row.innerHTML = ''; tiles.forEach(t => row.append(el('button', { class: 'choice' + (t === pickA ? ' good' : ''), style: 'font-size:48px', onclick: () => {
          if (locked) return; if (!pickA) { pickA = t; return draw(); } if (t === pickA) { pickA = null; op = null; return draw(); } if (!op) { pickA = t; return draw(); }
          const a = pickA.v, b = t.v, r = op === '+' ? a + b : op === '−' ? a - b : a * b; if (r < 0) { toast('That would go below zero. Try the other way round.', false); return; }
          past.push({ tiles: tiles.slice(), log: log.textContent }); log.textContent = `${a} ${op} ${b} = ${r}`; tiles = tiles.filter(x => x !== pickA && x !== t).concat({ v: r }); pickA = null; op = null; draw();
          if (r === target && (!all || tiles.length === 1)) { locked = true; if (!tries) ctx.earn(1, { l: lv }); else ctx.got++; round++; toast(pick(CHEERS)); ctx.after(next, 900); }
          else if (tiles.length === 1) { tries++; ctx.miss(); toast(`That makes ${r}, not ${target}. Tap Undo to take back one step.`, false); }
        } }, String(t.v))));
        opRow.innerHTML = ''; ops.forEach(o => opRow.append(el('button', { class: 'key' + (o === op ? ' alt' : ''), 'data-op': o, style: 'width:76px;height:64px', onclick: () => { if (!pickA) return toast('Tap a number first.', false); op = o; draw(); } }, o)));
        opRow.append(el('button', { class: 'pill b', id: 'tgUndo', style: past.length ? '' : 'opacity:.4', onclick: () => { if (locked || !past.length) return; const q = past.pop(); tiles = q.tiles; log.textContent = q.log; pickA = null; op = null; draw(); } }, '↩ Undo'), el('button', { class: 'pill s', id: 'tgReset', onclick: () => { if (locked) return; tiles = nums.map(v => ({ v })); past.length = 0; pickA = null; op = null; log.textContent = ''; draw(); } }, 'Start again'));
      };
      page.append(el('h2', { class: 'bigq' }, 'Make ', el('span', { style: 'background:#ffec99;border-radius:14px;padding:2px 18px;border:3px solid #343a40' }, String(target))), el('p', { class: 'sub' }, 'Tap a number, a sign, then another number. ' + (all ? 'You must use every number.' : 'You do not have to use every number.')), row, opRow, log); draw();
    })();
  }
});
// ================= Picture grid
const PG5 = ['.#.#.#####.###...#...###.', '..#...###.#####.###..#.#.', '#...#.#.#...#...#.#.#...#', '..#...###.#.#.#..#....#..', '.###.#...##.#.##...#.###.', '#####..#....#....#....#..', '..#..#####.###.#.#.##.##.'];
function lineSolve(R, C, rows, cols) {
  const g = Array.from({ length: R }, () => Array(C).fill(0)), fits = (line, clue) => { const n = line.length, out = []; (function go(i, pos, cur) { if (i === clue.length) { for (let k = pos; k < n; k++) if (line[k] === 1) return; out.push(cur.concat(Array(n - cur.length).fill(-1))); return; } const rest = clue.slice(i + 1).reduce((s, v) => s + v + 1, 0); for (let st = pos; st + clue[i] + rest <= n; st++) { let ok = true; for (let k = pos; k < st && ok; k++) if (line[k] === 1) ok = false; for (let k = st; k < st + clue[i] && ok; k++) if (line[k] === -1) ok = false; if (ok && st + clue[i] < n && line[st + clue[i]] === 1) ok = false; if (!ok) { if (line[st] === 1) break; continue; } const nxt = cur.concat(Array(st - cur.length).fill(-1), Array(clue[i]).fill(1)); if (st + clue[i] < n) nxt.push(-1); go(i + 1, Math.min(n, st + clue[i] + 1), nxt.slice(0, n)); if (line[st] === 1) break; } })(0, 0, []); return out; };
  let moved = true;
  while (moved) {
    moved = false;
    const pass = (len, get, set, clues) => { for (let i = 0; i < len; i++) { const line = get(i), opts = fits(line, clues[i]); if (!opts.length) return false; for (let k = 0; k < line.length; k++) if (!line[k]) { const v = opts[0][k]; if (opts.every(o => o[k] === v)) { set(i, k, v); moved = true; } } } return true; };
    if (!pass(R, r => g[r].slice(), (r, k, v) => g[r][k] = v, rows) || !pass(C, c => g.map(r => r[c]), (c, k, v) => g[k][c] = v, cols)) return false;
  }
  return g.every(r => r.every(v => v !== 0));
}
register({
  id: 'picgrid', name: 'Picture grid', icon: 'picgrid', group: 'Puzzles', chapter: 11, levels: ['5 × 5', '6 × 6', '8 × 8', '10 × 10'],
  start(ctx) {
    const n = [5, 6, 8, PHONE ? 8 : 10][ctx.level], clue = line => { const o = []; let run = 0; line.forEach(v => { if (v) run++; else if (run) { o.push(run); run = 0; } }); if (run) o.push(run); return o; }; let sol, rows, cols;
    for (let t = 0; t < 500; t++) {
      if (n === 5 && t === 0 && Math.random() < 0.6) { const s = pick(PG5); sol = [0, 1, 2, 3, 4].map(r => [0, 1, 2, 3, 4].map(c => s[r * 5 + c] === '#' ? 1 : 0)); }
      else { sol = Array.from({ length: n }, () => Array(n).fill(0)); for (let r = 0; r < n; r++) for (let c = 0; c < Math.ceil(n / 2); c++) { const v = Math.random() < 0.58 ? 1 : 0; sol[r][c] = v; sol[r][n - 1 - c] = v; } }
      rows = sol.map(clue); cols = sol[0].map((_, c) => clue(sol.map(r => r[c]))); if (rows.some(r => !r.length) || cols.some(c => !c.length)) continue; if (lineSolve(n, n, rows, cols)) break; sol = null;
    }
    if (!sol) return ctx.restart();
    const M = Math.ceil(n / 2), S = Math.floor(860 / (n + M * 0.62)), off = Math.round(S * M * 0.62), P = 14, Wd = off + n * S + 2 * P, { svg, bar } = pframe(ctx, Wd, Wd), cur = sol.map(r => r.map(() => 0)), rects = []; let mode = 1, done = false; ctx.goal(3); window.__dbg = { sol };
    const rT = rows.map(() => []), cT = cols.map(() => []);
    rows.forEach((cl, r) => cl.forEach((v, i) => { const t = cellText(P + off - (cl.length - i - 0.45) * S * 0.56, P + off + r * S + S / 2, v, S * 0.42, '#495057'); rT[r].push(t); svg.append(t); }));
    cols.forEach((cl, c) => cl.forEach((v, i) => { const t = cellText(P + off + c * S + S / 2, P + off - (cl.length - i - 0.45) * S * 0.56, v, S * 0.42, '#495057'); cT[c].push(t); svg.append(t); }));
    // a clue turns green as soon as its line matches it, so the child can see which lines are settled
    const lineOf = (isRow, k) => isRow ? cur[k].map(v => v === 1 ? 1 : 0) : cur.map(row => row[k] === 1 ? 1 : 0), marks = () => { rows.forEach((cl, r) => rT[r].forEach(t => t.setAttribute('fill', clue(lineOf(true, r)).join() === cl.join() ? '#2b8a3e' : '#495057'))); cols.forEach((cl, c) => cT[c].forEach(t => t.setAttribute('fill', clue(lineOf(false, c)).join() === cl.join() ? '#2b8a3e' : '#495057'))); };
    const paint = (r, c) => { const q = rects[r * n + c]; q.rc.setAttribute('fill', cur[r][c] === 1 ? '#5f3dc4' : '#fff'); q.x.textContent = cur[r][c] === -1 ? '×' : ''; };
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const x = P + off + c * S, y = P + off + r * S, rc = sv('rect', { x, y, width: S, height: S, fill: '#fff', stroke: '#adb5bd', 'stroke-width': 2 }), xx = cellText(x + S / 2, y + S / 2, '', S * 0.6, '#adb5bd'), gg = sv('g', { 'data-rc': r + '-' + c }, rc, xx); svg.append(gg); rects.push({ rc, x: xx });
      tap(gg, () => { if (done) return; cur[r][c] = cur[r][c] === mode ? 0 : mode; paint(r, c); marks(); if (cur.every((row, i) => clue(row.map(v => v === 1 ? 1 : 0)).join() === rows[i].join()) && cols.every((cl, j) => clue(cur.map(row => row[j] === 1 ? 1 : 0)).join() === cl.join())) { done = true; ctx.earn(3); ctx.win('Picture found!'); } });
    }
    let d = ''; for (let k = 0; k <= n; k += (n >= 8 ? (n === 10 ? 5 : 4) : n)) d += `M${P + off} ${P + off + k * S}H${P + off + n * S}M${P + off + k * S} ${P + off}V${P + off + n * S}`; svg.append(sv('path', { d, stroke: '#343a40', 'stroke-width': 5, fill: 'none' }));
    const mb = el('button', { class: 'pill', id: 'pgMode', onclick: () => { mode = mode === 1 ? -1 : 1; mb.textContent = mode === 1 ? 'Tapping fills a square' : 'Tapping marks an × (empty for sure)'; mb.className = 'pill ' + (mode === 1 ? '' : 's'); } }, 'Tapping fills a square'); bar.append(mb);
    const pgCheck = () => { if (done) return; const sum = a => a.reduce((s, v) => s + v, 0), bad = [];
      for (let k = 0; k < n; k++) for (const isRow of [true, false]) { const cl = isRow ? rows[k] : cols[k], L = lineOf(isRow, k), got = clue(L), nm = (isRow ? 'Row ' : 'Column ') + (k + 1);
        if (sum(L) > sum(cl)) bad.push({ isRow, k, msg: `${nm} has ${sum(L)} filled squares, but its clue adds up to ${sum(cl)}.` }); else if (got.length && Math.max(...got) > Math.max(...cl)) bad.push({ isRow, k, msg: `${nm} has a block of ${Math.max(...got)}, but its biggest clue is ${Math.max(...cl)}.` }); else if (sum(L) === sum(cl) && got.join() !== cl.join()) bad.push({ isRow, k, msg: `${nm} has the right number of squares, but the blocks should be ${cl.join(', ')} and they are ${got.join(', ')}.` }); }
      if (bad.length) { bad.forEach(q => (q.isRow ? rT[q.k] : cT[q.k]).forEach(t => t.setAttribute('fill', '#e03131'))); ctx.miss(); return toast(bad[0].msg + (bad.length > 1 ? ' (More clues are marked in red.)' : ''), false); }
      const ok = rows.filter((cl, r) => clue(lineOf(true, r)).join() === cl.join()).length + cols.filter((cl, c) => clue(lineOf(false, c)).join() === cl.join()).length; toast(`Nothing wrong so far. ${ok} of ${2 * n} lines match their clue.`); };
    bar.append(el('button', { class: 'pill g', id: 'pgCheck', style: 'margin-left:8px', onclick: pgCheck }, '✓ Check'));
    ctx.status('A clue of 3 means three filled squares in a row in that line. Two numbers mean two blocks with a gap between. A clue turns green when its line is right. Press Check for help.');
  }
});
