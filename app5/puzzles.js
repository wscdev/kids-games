'use strict';
// ================= shared helpers for the puzzle games
function pframe(ctx, w, h) {
  const wrap = el('div', { style: 'width:100%;height:100%;display:flex;flex-direction:column;align-items:center;gap:6px' }), svg = sv('svg', { class: 'board', viewBox: `0 0 ${w} ${h}`, style: 'flex:1;min-height:0' }), bar = el('div', { class: 'row', style: 'justify-content:center;flex:0 0 auto;padding:0 0 6px' });
  wrap.append(svg, bar); ctx.stage.append(wrap); return { svg, bar, wrap };
}
// A blank the child fills by writing a number. Nothing is judged as they type: they can change any box, and press Check when ready.
// Check locks in the right ones and marks the wrong ones red, with the reason (o.why(v) gives it; b.val is what is typed so far).
function blankNum(ctx, g, x, y, o) {
  if (ctx._bgen !== App.gen) { ctx._bgen = App.gen; ctx._blanks = []; ctx.setCheck(() => blankCheck(ctx)); }
  const r = o.r || 34, shape = o.rect ? sv('rect', { x: x - o.rect[0] / 2, y: y - o.rect[1] / 2, width: o.rect[0], height: o.rect[1], rx: 12, fill: '#f3f0ff', stroke: '#7048e8', 'stroke-width': 4, 'stroke-dasharray': '9 7' }) : sv('circle', { cx: x, cy: y, r, fill: '#f3f0ff', stroke: '#7048e8', 'stroke-width': 4, 'stroke-dasharray': '9 7' });
  const lab = o.label && /[a-z]/.test(o.label), t = sv('text', { x, y: y + (o.fs || 30) * 0.36, 'text-anchor': 'middle', 'font-size': o.fs || 30, 'font-weight': 800, fill: o.col || '#7048e8', 'font-style': lab ? 'italic' : 'normal', 'font-family': lab ? 'Georgia,serif' : 'inherit', text: o.label || '?' }), node = sv('g', { class: 'blank', 'data-ans': o.ans }, shape, t); g.append(node);
  const plain = () => { t.setAttribute('font-style', 'normal'); t.setAttribute('font-family', 'inherit'); };
  const b = { done: false, val: null, ans: o.ans, o, node,
    fill() { b.done = true; b.val = o.ans; t.textContent = o.ans; t.setAttribute('fill', '#2b8a3e'); plain(); shape.setAttribute('fill', '#d3f9d8'); shape.setAttribute('stroke', '#37b24d'); shape.removeAttribute('stroke-dasharray'); },
    wrong() { shape.setAttribute('fill', '#ffc9c9'); shape.setAttribute('stroke', '#f03e3e'); t.setAttribute('fill', '#c92a2a'); } };
  tap(node, async () => {
    if (b.done || (o.locked && o.locked())) return; const v = await askInput('num', '', o.max || 3); if (v == null || v === '') return;
    b.val = +v; t.textContent = v; plain(); t.setAttribute('fill', '#1864ab'); shape.setAttribute('fill', '#e7f5ff'); shape.setAttribute('stroke', '#7048e8');
  });
  ctx._blanks.push(b); return b;
}
function blankCheck(ctx) {
  const typed = ctx._blanks.filter(b => !b.done && b.val != null); if (!typed.length) return toast('Tap a box and type a number first.', false);
  const right = typed.filter(b => b.val === b.ans), wrong = typed.filter(b => b.val !== b.ans), w = wrong[0];
  right.forEach(b => { b.fill(); b.o.ok && b.o.ok(); });
  const msg = w && ((w.o.why && w.o.why(w.val)) || (typeof w.o.no === 'function' ? w.o.no() : w.o.no) || `${w.val} is not right there.`);
  if (wrong.length) { wrong.forEach(b => b.wrong()); ctx.miss(w.o.key); shakeEl(w.node); return toast(msg + (wrong.length > 1 ? ' (More are marked in red.)' : ''), false); }
  if (ctx._blanks.some(b => !b.done)) toast('Right so far. Keep going!');
}
const cellText = (x, y, v, fs = 34, fill = '#343a40') => sv('text', { x, y: y + fs * 0.36, 'text-anchor': 'middle', 'font-size': fs, 'font-weight': 800, fill, text: v });

// ================= Hexagons: a hidden number in the middle links each pair of opposite sides
const HEXOP = { '+': (a, c) => a + c, '−': (a, c) => a - c, '×': (a, c) => a * c, '÷': (a, c) => a % c === 0 ? a / c : NaN }, HEXINV = { '+': '−', '−': '+', '×': '÷', '÷': '×' };
// every spoke reads left to right as a sum: left side, sign, middle number, equals, right side
const HL = p => p === 2 ? 2 : p + 3, HR = p => p === 2 ? 5 : p;
function hexBoard(N, cls, blanksPer, div) {
  const A = 1, D = [0, 1, 2, 3, 4, 5].map(i => [Math.cos(i * Math.PI / 3) * 2 * A, Math.sin(i * Math.PI / 3) * 2 * A]), order = [0, 1, 5, 2, 4, 3], pos = [[0, 0]].concat(order.slice(0, N - 1).map(i => D[i]));
  const near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.01;
  for (let attempt = 0; attempt < 400; attempt++) {
    const H = pos.map(p => ({ p, side: [], c: 0, op: [] })), sides = [];
    H.forEach((h, hi) => { for (let i = 0; i < 6; i++) { const np = [h.p[0] + D[i][0], h.p[1] + D[i][1]], nb = H.findIndex((o, oi) => oi < hi && near(o.p, np)); if (nb >= 0) { h.side[i] = H[nb].side[(i + 3) % 6]; h.side[i].share = true; } else { const s = { v: 0, blank: false }; sides.push(s); h.side[i] = s; } } });
    let ok = true;
    for (const h of H) {
      h.c = cls === 1 ? RI(2, 9) : cls === 2 ? RI(10, 15) : pick([RI(2, 9), RI(2, 9), RI(10, 12)]); const types = shuffle(['+', '−', '×'].concat(div ? ['÷'] : []));
      for (let p = 0; p < 3 && ok; p++) {
        const a = h.side[HL(p)], b = h.side[HR(p)], c = h.c; let done = false;
        for (let k = 0; k < types.length && !done; k++) {
          const t = types[(p + k) % types.length];
          if (!a.v && !b.v) { const lo = t === '+' || t === '−' ? RI(1, 30) : RI(2, c > 9 ? 6 : 9); if (t === '+') { a.v = lo; b.v = lo + c; } else if (t === '−') { a.v = lo + c; b.v = lo; } else if (t === '×') { a.v = lo; b.v = lo * c; } else { a.v = lo * c; b.v = lo; } h.op[p] = t; done = true; }
          else if (a.v && !b.v) { const r = HEXOP[t](a.v, c); if (r >= 1 && r <= 200 && Number.isInteger(r)) { b.v = r; h.op[p] = t; done = true; } }
          else if (!a.v && b.v) { const r = HEXOP[HEXINV[t]](b.v, c); if (r >= 1 && r <= 200 && Number.isInteger(r)) { a.v = r; h.op[p] = t; done = true; } }
          else { if (HEXOP[t](a.v, c) === b.v) { h.op[p] = t; done = true; } }
        }
        if (!done) ok = false;
      }
    }
    if (!ok) continue;
    // choose blanks: at most two per hexagon, a shared blank counts for both
    // without division, never blank the side that could only be found by dividing (the first number of a times spoke)
    const noBlank = new Set(); if (!div) H.forEach(h => { for (let q = 0; q < 3; q++) if (h.op[q] === '×') noBlank.add(h.side[HL(q)]); });
    const cnt = H.map(() => 0); let want = blanksPer * N, guard = 0;
    while (want > 0 && guard++ < 200) { const s = pick(sides); if (s.blank || noBlank.has(s)) continue; const hs = H.map((h, i) => h.side.includes(s) ? i : -1).filter(i => i >= 0); if (hs.some(i => cnt[i] >= Math.min(2, blanksPer || 0))) continue; s.blank = true; hs.forEach(i => cnt[i]++); want--; }
    // solve it the way a child must: only steps that follow for certain
    const known = new Map(sides.map(s => [s, s.blank ? 0 : s.v])), cen = H.map(() => 0); let moved = true;
    const sign = (h, p, toB) => toB ? h.op[p] : HEXINV[h.op[p]];
    while (moved) {
      moved = false;
      H.forEach((h, hi) => {
        if (!cen[hi]) {
          const cand = [];
          for (let c = 2; c <= 99; c++) {
            let fits = true, clue = 0;
            for (let p = 0; p < 3 && fits; p++) { const a = known.get(h.side[HL(p)]), b = known.get(h.side[HR(p)]); if (a && b) { clue++; fits = Math.abs(a - b) === c || a * c === b || b * c === a; } else if (a || b) { const r = HEXOP[sign(h, p, !!a)](a || b, c); fits = r >= 1 && Number.isInteger(r); clue += 0.5; } }
            if (fits && clue >= 1) cand.push(c);
          }
          if (cand.length === 1 && cand[0] === h.c) { cen[hi] = h.c; moved = true; }
        }
        if (cen[hi]) for (let p = 0; p < 3; p++) { const sa = h.side[HL(p)], sb = h.side[HR(p)], a = known.get(sa), b = known.get(sb); if (a && !b) { known.set(sb, HEXOP[sign(h, p, true)](a, h.c)); moved = true; } else if (b && !a) { known.set(sa, HEXOP[sign(h, p, false)](b, h.c)); moved = true; } }
      });
    }
    if (cen.every(Boolean) && sides.every(s => known.get(s) === s.v)) return { H, sides, sign };
  }
  return null;
}
register({
  id: 'hex', name: 'Hexagons', icon: 'hex', group: 'Puzzles', winDelay: 4000, winMore: 'See why', levels: ['One digit in the middle', 'Two digits in the middle', 'One side missing', 'Two sides missing', 'Two hexagons', 'Three hexagons', 'Honeycomb'],
  start(ctx) {
    const lv = ctx.level, N = lv < 4 ? 1 : lv === 4 ? 2 : lv === 5 ? 3 : PHONE ? 4 : 4 + Math.floor(ctx.frac * 3.99), B = hexBoard(N, lv === 0 ? 1 : lv === 1 ? 2 : 3, lv < 2 ? 0 : lv === 2 ? 1 : lv === 3 ? 2 : N === 2 ? 1.5 : 1.34, ctx.band === 2);
    if (!B) return ctx.restart();
    const R = 150, Ap = R * Math.cos(Math.PI / 6), xs = B.H.map(h => h.p[0] * Ap), ys = B.H.map(h => h.p[1] * Ap), x0 = Math.min(...xs) - R - 30, y0 = Math.min(...ys) - R - 30, W = Math.max(...xs) - Math.min(...xs) + 2 * R + 60, Hh = Math.max(...ys) - Math.min(...ys) + 2 * R + 60;
    const svg = board(ctx, W, Hh), gL = sv('g'), gS = sv('g'), blanks = B.sides.filter(s => s.blank).length, total = B.H.length + blanks; let got = 0; ctx.goal(total); svg.append(gL, gS);
    const tick = () => { got++; ctx.earn(1); show(); if (got === total) { why(); ctx.status('Solved! Read each line as a sum, from left to right.'); ctx.win(); } }, show = () => ctx.status(`${got} of ${total} found.  ` + (blanks ? 'Find each middle number. A line with signs reads as a sum, from left to right. Press Check when you are ready.' : 'What number in the middle links every pair of opposite sides? Type it, then press Check.'));
    // a spoke written out as a sum: the sign sits between the left side and the middle, the equals between the middle and the right side.
    // Spokes with a blank show it from the start; when the board is solved every spoke shows it, which is the reason for each link
    const told = new Set(), sentence = (h, p) => {
      if (told.has(h.side[HL(p)]) && told.has(h.side[HR(p)]) && h['s' + p]) return; h['s' + p] = 1; told.add(h.side[HL(p)]); told.add(h.side[HR(p)]);
      const cx = h.p[0] * Ap - x0, cy = h.p[1] * Ap - y0, col = '#e67700';
      [[HL(p), h.op[p]], [HR(p), '=']].forEach(([i, t]) => { const mx = cx + Ap * 0.53 * Math.cos(i * Math.PI / 3), my = cy + Ap * 0.53 * Math.sin(i * Math.PI / 3); gS.append(sv('circle', { cx: mx, cy: my, r: 17, fill: '#fff3bf', stroke: col, 'stroke-width': 3 }), cellText(mx, my, t, 24, col)); });
    };
    const why = () => B.H.forEach(h => { for (let p = 0; p < 3; p++) sentence(h, p); });
    const drawn = new Set(); window.__dbg = { B };
    B.H.forEach(h => {
      const cx = h.p[0] * Ap - x0, cy = h.p[1] * Ap - y0;
      gL.append(sv('polygon', { points: [0, 1, 2, 3, 4, 5].map(k => [cx + R * Math.cos(Math.PI / 6 + k * Math.PI / 3), cy + R * Math.sin(Math.PI / 6 + k * Math.PI / 3)].join(',')).join(' '), fill: '#fff', stroke: '#343a40', 'stroke-width': 5, 'stroke-linejoin': 'round' }));
      for (let i = 0; i < 6; i++) {
        const s = h.side[i], sx = cx + Ap * Math.cos(i * Math.PI / 3), sy = cy + Ap * Math.sin(i * Math.PI / 3), p = i % 3, other = h.side[(i + 3) % 6];
        gL.append(sv('line', { x1: cx, y1: cy, x2: sx, y2: sy, stroke: PAL[(p * 4 + 4) % PAL.length], 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-opacity': .55 }));
        if (s.blank && !other.blank) { sentence(h, p); if (!s.hint) s.hint = v => { const l = h.side[HL(p)], r = h.side[HR(p)]; return h.found ? `${l === s ? v : l.v} ${h.op[p]} ${h.c} is not ${r === s ? v : r.v}.` : 'Find the middle number first. Then read the line as a sum.'; }; }
        if (drawn.has(s)) continue; drawn.add(s);
        if (s.blank) blankNum(ctx, gS, sx, sy, { ans: s.v, r: 32, ok: tick, why: v => s.hint ? s.hint(v) : null }); else gS.append(sv('circle', { cx: sx, cy: sy, r: 32, fill: '#e6fcf5', stroke: '#0ca678', 'stroke-width': 4 }), cellText(sx, sy, s.v, s.v > 99 ? 24 : 30));
      }
      blankNum(ctx, gS, cx, cy, { ans: h.c, r: 42, fs: 38, max: 2, ok: () => { h.found = true; tick(); }, why: v => { for (let p = 0; p < 3; p++) { const l = h.side[HL(p)], r = h.side[HR(p)]; if (!l.blank && !r.blank && HEXOP[h.op[p]](l.v, v) !== r.v && !['+', '−', '×', '÷'].some(t => HEXOP[t](l.v, v) === r.v)) return `${v} does not link ${l.v} and ${r.v}.`; } return `${v} does not link every pair.`; } });
    });
    show();
  }
});

// ================= Sum square, growing into Sudoku
function sudokuGrid(n) {
  const bh = n === 9 ? 3 : 2, bw = n / bh, base = (r, c) => (bw * (r % bh) + Math.floor(r / bh) + c) % n, bands = shuffle([...Array(n / bh).keys()]), stacks = shuffle([...Array(n / bw).keys()]);
  const rows = [].concat(...bands.map(b => shuffle([...Array(bh).keys()]).map(k => b * bh + k))), cols = [].concat(...stacks.map(s => shuffle([...Array(bw).keys()]).map(k => s * bw + k))), map = shuffle([...Array(n).keys()].map(i => i + 1));
  return { bh, bw, g: rows.map(r => cols.map(c => map[base(r, c)])) };
}
function sudokuCount(g, n, bh, bw, limit) {
  let count = 0;
  (function go() {
    if (count >= limit) return; let br = -1, bc = -1, best = null;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (!g[r][c]) { const used = new Set(); for (let k = 0; k < n; k++) { used.add(g[r][k]); used.add(g[k][c]); } const r0 = r - r % bh, c0 = c - c % bw; for (let i = 0; i < bh; i++) for (let j = 0; j < bw; j++) used.add(g[r0 + i][c0 + j]); const opts = []; for (let v = 1; v <= n; v++) if (!used.has(v)) opts.push(v); if (!best || opts.length < best.length) { best = opts; br = r; bc = c; } }
    if (!best) { count++; return; }
    for (const v of best) { g[br][bc] = v; go(); g[br][bc] = 0; if (count >= limit) return; }
  })();
  return count;
}
const SUMSQ = ['One missing', 'Two missing', 'Three missing', 'Two in the same row', 'Four or five missing', 'Some totals hidden', 'Sudoku 4 × 4', 'Sudoku 6 × 6', 'Sudoku 9 × 9'];
register({
  id: 'sumsquare', name: 'Sum square', icon: 'sumsquare', group: 'Puzzles', chapter: 3, levels: SUMSQ,
  start(ctx) {
    const lv = ctx.level; if (lv >= 6) return sudokuPlay(ctx, [4, 6, 9][lv - 6]);
    let g, blanks, hideR, hideC;
    for (let t = 0; t < 300; t++) {
      g = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]); const k = [1, 2, 3, 2, pick([4, 5]), 4][lv];
      if (lv === 3) { const r = RI(0, 2), cs = sample([0, 1, 2], 2); blanks = cs.map(c => r * 3 + c); } else blanks = sample([0, 1, 2, 3, 4, 5, 6, 7, 8], k);
      if (lv === 1 && (Math.floor(blanks[0] / 3) === Math.floor(blanks[1] / 3) || blanks[0] % 3 === blanks[1] % 3)) continue;
      hideR = lv === 5 ? sample([0, 1, 2], 1) : []; hideC = lv === 5 ? sample([0, 1, 2], 1) : [];
      const miss = blanks.map(i => g[i]), perms = []; (function pm(a, rest) { if (!rest.length) return perms.push(a); rest.forEach((v, i) => pm(a.concat(v), rest.filter((_, j) => j !== i))); })([], miss);
      const fits = pmv => { const h = g.slice(); blanks.forEach((i, j) => h[i] = pmv[j]); for (let r = 0; r < 3; r++) if (!hideR.includes(r) && h[r * 3] + h[r * 3 + 1] + h[r * 3 + 2] !== g[r * 3] + g[r * 3 + 1] + g[r * 3 + 2]) return false; for (let c = 0; c < 3; c++) if (!hideC.includes(c) && h[c] + h[c + 3] + h[c + 6] !== g[c] + g[c + 3] + g[c + 6]) return false; return true; };
      if (perms.filter(fits).length === 1) break; g = null;
    }
    if (!g) return ctx.restart();
    const S = 150, P = 30, W = 3 * S + 2 * P + 170, svg = board(ctx, W, W), LET = ['x', 'y', 'z', 'w', 'v'], COL = ['#d26f00', '#00838f', '#6a1b9a', '#c62828', '#1565c0']; let got = 0; const BL = {}; ctx.goal(blanks.length); window.__dbg = { g, blanks };
    const show = () => ctx.status(`${got} of ${blanks.length} found.  Every number from 1 to 9 is used once. The totals are for each row and each column. Press Check when you are ready.`);
    for (let i = 0; i < 9; i++) {
      const x = P + (i % 3) * S + S / 2, y = P + Math.floor(i / 3) * S + S / 2, b = blanks.indexOf(i);
      svg.append(sv('rect', { x: x - S / 2 + 4, y: y - S / 2 + 4, width: S - 8, height: S - 8, rx: 16, fill: '#fff', stroke: '#343a40', 'stroke-width': 4 }));
      if (b < 0) svg.append(cellText(x, y, g[i], 64)); else BL[i] = blankNum(ctx, svg, x, y, { ans: g[i], rect: [S - 30, S - 30], fs: 64, label: LET[b], col: COL[b], max: 1, ok: () => { got++; ctx.earn(1); show(); if (got === blanks.length) ctx.win(); },
        why: v => { const cur = j => BL[j] ? BL[j].val : g[j], r = Math.floor(i / 3), c = i % 3, row = [0, 1, 2].map(k => cur(r * 3 + k)), col = [0, 1, 2].map(k => cur(k * 3 + c)), sum = a => a.reduce((p, x) => p + x, 0), rs = g[r * 3] + g[r * 3 + 1] + g[r * 3 + 2], cs = g[c] + g[c + 3] + g[c + 6];
          if ([...Array(9).keys()].some(j => j !== i && cur(j) === v)) return `${v} is already in the square. Every number is used once.`;
          if (row.every(x => x != null) && sum(row) !== rs) return `Row ${r + 1} adds up to ${sum(row)}, not ${rs}.`; if (col.every(x => x != null) && sum(col) !== cs) return `Column ${c + 1} adds up to ${sum(col)}, not ${cs}.`; return `${v} is not right there. Look at its row and its column.`; } });
    }
    for (let k = 0; k < 3; k++) {
      const rs = g[k * 3] + g[k * 3 + 1] + g[k * 3 + 2], cs = g[k] + g[k + 3] + g[k + 6], rx = P + 3 * S + 85, ry = P + k * S + S / 2, cx = P + k * S + S / 2, cy = P + 3 * S + 85;
      svg.append(sv('rect', { x: rx - 55, y: ry - 45, width: 110, height: 90, rx: 14, fill: '#e9ecef' }), cellText(rx, ry, hideR.includes(k) ? '?' : rs, 46, '#495057'), sv('rect', { x: cx - 55, y: cy - 45, width: 110, height: 90, rx: 14, fill: '#e9ecef' }), cellText(cx, cy, hideC.includes(k) ? '?' : cs, 46, '#495057'));
    }
    show();
  }
});
function sudokuPlay(ctx, n) {
  const { bh, bw, g: sol } = sudokuGrid(n), cur = sol.map(r => r.slice()), target = n === 4 ? 8 : n === 6 ? 18 : PHONE ? 36 : 42; let removed = 0;
  for (const k of shuffle([...Array(n * n).keys()])) { if (removed >= target) break; const r = Math.floor(k / n), c = k % n, v = cur[r][c]; cur[r][c] = 0; if (sudokuCount(cur.map(x => x.slice()), n, bh, bw, 2) === 1) removed++; else cur[r][c] = v; }
  const S = 900 / n, P = 14, { svg, bar } = pframe(ctx, 900 + 2 * P, 900 + 2 * P), cells = [], per = Math.ceil(removed / 6); let sel = -1, over = false, red = new Set(); ctx.goal(Math.ceil(removed / per)); window.__dbg = { sol, cur, n };
  const count = () => cells.filter(q => q.blank && cur[q.r][q.c]).length, show = () => ctx.status(`${count()} of ${removed} filled.  Tap a square, then tap a number. Each row, column and box holds every number once. Press Check when you are ready.`);
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    const x = P + c * S, y = P + r * S, blank = !cur[r][c], rc = sv('rect', { x, y, width: S, height: S, fill: blank ? '#fff' : '#f1f3f5', stroke: '#adb5bd', 'stroke-width': 2 }), t = cellText(x + S / 2, y + S / 2, blank ? '' : cur[r][c], S * 0.56, '#343a40'), cell = { r, c, rc, t, blank }, gg = sv('g', {}, rc, t); svg.append(gg); cells.push(cell);
    if (blank) { t.setAttribute('fill', '#1864ab'); tap(gg, () => { if (over) return; sel = r * n + c; paint(); }); }
  }
  let d = ''; for (let k = 0; k <= n; k++) { if (k % bh === 0) d += `M${P} ${P + k * S}H${P + 900}`; if (k % bw === 0) d += `M${P + k * S} ${P}V${P + 900}`; } svg.append(sv('path', { d, stroke: '#343a40', 'stroke-width': 6, 'stroke-linecap': 'round', fill: 'none' }));
  // free entry: nothing is judged until Check, and Check says which row, column or box has a number twice
  const paint = () => cells.forEach((q, i) => q.rc.setAttribute('fill', i === sel ? '#ffec99' : red.has(i) ? '#ffc9c9' : q.blank ? (over ? '#d3f9d8' : '#fff') : '#f1f3f5'));
  const put = v => { if (over) return; if (sel < 0) return toast('Tap an empty square first.', false); const q = cells[sel]; cur[q.r][q.c] = v; q.t.textContent = v || ''; red = new Set(); paint(); show(); };
  const check = () => {
    if (over) return; const bad = [], group = (name, list) => { for (let v = 1; v <= n; v++) { const hit = list.filter(([r, c]) => cur[r][c] === v); if (hit.length > 1) bad.push({ cells: hit, msg: `${name} has ${v} more than once.` }); } };
    for (let i = 0; i < n; i++) { group('Row ' + (i + 1), [...Array(n).keys()].map(k => [i, k])); group('Column ' + (i + 1), [...Array(n).keys()].map(k => [k, i])); }
    for (let r0 = 0; r0 < n; r0 += bh) for (let c0 = 0; c0 < n; c0 += bw) { const list = []; for (let a = 0; a < bh; a++) for (let b = 0; b < bw; b++) list.push([r0 + a, c0 + b]); group('One box', list); }
    if (bad.length) { red = new Set(); bad.forEach(b => b.cells.forEach(([r, c]) => red.add(r * n + c))); sel = -1; paint(); ctx.miss(); shakeEl(svg); return toast(bad[0].msg + (bad.length > 1 ? ' (More are marked in red.)' : ''), false); }
    if (count() < removed) return toast('No mistakes so far. Keep going!');
    over = true; sel = -1; cells.forEach(q => { if (q.blank) q.t.setAttribute('fill', '#2b8a3e'); }); paint(); for (let k = 0; k < Math.ceil(removed / per); k++) ctx.earn(1); show(); ctx.win('Solved!');
  };
  const kw = 'width:' + (PHONE ? 34 : 58) + 'px'; for (let v = 1; v <= n; v++) bar.append(el('button', { class: 'key', 'data-d': v, style: kw, onclick: () => put(v) }, String(v)));
  bar.append(el('button', { class: 'key', 'data-d': 'x', style: kw, onclick: () => put(0) }, '⌫'), el('button', { class: 'pill g', id: 'gridCheck', style: 'font-size:20px;padding:10px 18px;margin-left:8px', onclick: check }, '✓ Check'));
  show();
}

// ================= Number pyramids: every brick is the sum of the two below it
function rankOf(rows) {
  const m = rows.map(r => r.slice()); let rank = 0;
  for (let c = 0; c < m[0].length && rank < m.length; c++) { let p = -1; for (let r = rank; r < m.length; r++) if (Math.abs(m[r][c]) > 1e-9) { p = r; break; } if (p < 0) continue;[m[rank], m[p]] = [m[p], m[rank]]; for (let r = 0; r < m.length; r++) if (r !== rank && Math.abs(m[r][c]) > 1e-9) { const f = m[r][c] / m[rank][c]; for (let k = c; k < m[0].length; k++) m[r][k] -= f * m[rank][k]; } rank++; }
  return rank;
}
register({
  id: 'pyramids', name: 'Number pyramids', icon: 'pyramids', group: 'Puzzles', chapter: 2, levels: ['Three rows', 'Three rows, fewer clues', 'Four rows', 'Four rows, fewer clues', 'Five rows'],
  start(ctx) {
    const lv = ctx.level, R = [3, 3, 4, 4, PHONE ? 4 : 5][lv], extra = [1, 0, 1, 0, 0][lv], hi = [9, 9, 9, 12, 12][lv], base = Array.from({ length: R }, () => RI(1, hi)), val = [base], coef = [base.map((_, i) => base.map((_, j) => i === j ? 1 : 0))];
    for (let r = 1; r < R; r++) { val.push(val[r - 1].slice(1).map((v, i) => v + val[r - 1][i])); coef.push(coef[r - 1].slice(1).map((c, i) => c.map((x, j) => x + coef[r - 1][i][j]))); }
    const all = []; val.forEach((row, r) => row.forEach((_, i) => all.push([r, i]))); let shown = null;
    for (let t = 0; t < 400 && !shown; t++) { const s = sample(all, R + extra); const nb = s.filter(q => q[0] === 0).length; if (t < 300 && lv < 4 && (lv % 2 === 0 ? nb < R - 1 : nb > R - 2)) continue; if (rankOf(s.map(q => coef[q[0]][q[1]])) === R) shown = s; }
    if (!shown) return ctx.restart();
    const BW = 150, BH = 90, W = R * BW + 60, Hh = R * BH + 60, svg = board(ctx, W, Hh), total = all.length - shown.length; let got = 0; const BL = {}; ctx.goal(total); window.__dbg = { val, shown };
    const show = () => ctx.status(`${got} of ${total} filled.  Each brick is the sum of the two bricks under it. Press Check when you are ready.`);
    val.forEach((row, r) => row.forEach((v, i) => {
      const x = 30 + (i + 0.5 + r / 2) * BW, y = Hh - 30 - (r + 0.5) * BH, isShown = shown.some(q => q[0] === r && q[1] === i);
      svg.append(sv('rect', { x: x - BW / 2 + 4, y: y - BH / 2 + 4, width: BW - 8, height: BH - 8, rx: 12, fill: isShown ? PAL[(r * 3 + 1) % PAL.length] : '#fff', 'fill-opacity': isShown ? .35 : 1, stroke: '#343a40', 'stroke-width': 4 }));
      if (isShown) svg.append(cellText(x, y, v, 40)); else BL[r + ',' + i] = blankNum(ctx, svg, x, y, { ans: v, rect: [BW - 36, BH - 28], fs: 38, ok: () => { got++; ctx.earn(1); show(); if (got === total) ctx.win(); },
        why: t => { const cur = (a, b) => a < 0 || a >= R || b < 0 || b >= val[a].length ? null : BL[a + ',' + b] ? BL[a + ',' + b].val : val[a][b], lo = [cur(r - 1, i), cur(r - 1, i + 1)];
          if (r > 0 && lo[0] != null && lo[1] != null && lo[0] + lo[1] !== t) return `${lo[0]} + ${lo[1]} is not ${t}.`;
          for (const [pi, si] of [[i - 1, i - 1], [i, i + 1]]) { const p = cur(r + 1, pi), s = cur(r, si); if (p != null && s != null && s + t !== p) return si < i ? `${s} + ${t} is not ${p}.` : `${t} + ${s} is not ${p}.`; }
          return `${t} is not right there. The bricks above and below must still add up.`; } });
    }));
    show();
  }
});

// ================= Code breaker
const CB_COL = ['#f03e3e', '#1c7ed6', '#37b24d', '#f59f00', '#9c36b5', '#0ca678', '#e8590c'];
register({
  id: 'code', name: 'Code breaker', icon: 'code', group: 'Puzzles', chapter: 4, levels: ['3 pegs, 4 colours', '4 pegs, 5 colours', '4 pegs, 6 colours', 'Colours can repeat', '5 pegs, 7 colours'],
  start(ctx) {
    const [P, C, rep] = [[3, 4, 0], [4, 5, 0], [4, 6, 0], [4, 6, 1], [5, 7, 1]][ctx.level], code = rep ? Array.from({ length: P }, () => RI(0, C - 1)) : sample([...Array(C).keys()], P), MAX = 8, each = ctx.level < 3;   // the first three levels mark every peg; after that only counts are given
    const page = el('div', { class: 'page', style: 'text-align:center' }), hist = el('div'), secret = el('div', { class: 'row', style: 'justify-content:center;gap:4px' }), slots = el('div', { class: 'row', style: 'justify-content:center;margin:6px 0' }), pal = el('div', { class: 'row', style: 'justify-content:center' }), turn = el('h3', { style: 'margin:14px 0 2px' }); let cur = [], n = 0, over = false; ctx.stage.append(page); ctx.goal(3); window.__dbg = { code };
    const SZ = PHONE ? 0.8 : 1, peg = (c, sz = 46, q) => el('span', { style: `display:inline-grid;place-items:center;width:${sz * SZ}px;height:${sz * SZ}px;border-radius:50%;background:${c == null ? '#e9ecef' : CB_COL[c]};border:3px solid #343a40;margin:3px;font-weight:800;font-size:${sz * SZ * 0.5}px;color:#868e96` }, q || '');
    const MARK = { y: ['✓', '#2b8a3e', '#d3f9d8'], m: ['↔', '#e67700', '#fff3bf'], n: ['✗', '#868e96', '#f1f3f5'] }, mark = (k, sz = 38) => el('span', { style: `display:inline-grid;place-items:center;width:${sz * SZ}px;height:${26 * SZ}px;margin:0 6px;border-radius:8px;font-weight:800;font-size:${18 * SZ}px;color:${MARK[k][1]};background:${MARK[k][2]}` }, MARK[k][0]);
    const showSecret = open => { secret.innerHTML = ''; secret.append(el('b', { style: 'margin-right:8px' }, open ? 'The code was:' : 'Secret code:'), ...code.map(c => open ? peg(c, 42) : peg(null, 42, '?'))); };
    const drawCur = () => { slots.innerHTML = ''; for (let i = 0; i < P; i++) slots.append(el('button', { onclick: () => { cur.splice(i, 1); drawCur(); } }, peg(cur[i], 58))); go.disabled = cur.length < P || over; go.style.opacity = go.disabled ? .45 : 1; turn.textContent = over ? '' : `Your guess ${n + 1} of ${MAX}`; };
    const score = g => { let b = 0; const cc = Array(C).fill(0), gc = Array(C).fill(0); g.forEach((v, i) => { if (v === code[i]) b++; else { cc[code[i]]++; gc[v]++; } }); return [b, cc.reduce((s, v, i) => s + Math.min(v, gc[i]), 0)]; };
    for (let c = 0; c < C; c++) pal.append(el('button', { 'data-c': c, onclick: () => { if (over || cur.length >= P) return; if (!rep && cur.includes(c)) return toast('Every colour in the code is different.', false); cur.push(c); drawCur(); } }, peg(c, 62)));
    const check = () => {
      if (over) return; if (cur.length < P) return toast('Fill every space first.', false); const [b, w] = score(cur), g = cur.slice(); n++;
      const line = el('div', { style: 'margin:6px 0' }, el('div', { class: 'row', style: 'justify-content:center;gap:4px;flex-wrap:nowrap' }, el('b', { style: 'width:26px' }, n + '.'), g.map(c => peg(c, 38)), el('b', { style: 'width:26px' })));
      if (each) line.append(el('div', { class: 'row', style: 'justify-content:center;gap:4px;flex-wrap:nowrap' }, g.map((c, i) => mark(c === code[i] ? 'y' : code.includes(c) ? 'm' : 'n'))));
      else line.append(el('div', {}, mark('y', 30), el('b', {}, ` ${b} in the right place`)), el('div', {}, mark('m', 30), el('b', {}, ` ${w} right colour, wrong place`)));
      hist.append(line);
      if (b === P) { over = true; showSecret(true); ctx.earn(3); ctx.win('Code cracked in ' + n + '!'); }
      else if (n >= MAX) { over = true; showSecret(true); toast('Out of guesses. Try a new code!', false); $('#status').append(el('button', { class: 'pill g next', onclick: () => $('#btnNew').click() }, 'Next puzzle ▶')); }
      cur = []; drawCur(); ctx.status(over ? '' : `Guess ${n + 1} of ${MAX}.`); page.parentNode.scrollTop = page.parentNode.scrollHeight;
    };
    const go = el('button', { class: 'pill g', id: 'cbGo', style: 'font-size:20px;padding:10px 22px;margin-top:8px', onclick: check }, '✓ Check my guess'); ctx.setCheck(check);
    const key = (k, t) => el('div', { style: 'display:flex;align-items:center;gap:8px;margin:3px 0;text-align:left' }, mark(k, 30), el('span', {}, t));
    page.append(el('div', { class: 'card' },
      el('p', { class: 'big', style: 'margin:0 0 8px' }, `I have hidden ${P} colours in a secret order. Work out the code in ${MAX} guesses or fewer. ` + (rep ? 'A colour can be used more than once.' : 'Every colour is different.')), secret,
      el('div', { style: 'display:inline-block;margin:10px auto 4px;padding:8px 12px;border-radius:12px;background:#f8f9fa' }, el('b', {}, each ? 'After each guess, every peg gets a mark:' : 'After each guess you are told how many, but not which:'), key('y', 'right colour, in the right place'), key('m', 'right colour, but it belongs in another place'), each ? key('n', 'that colour is not in the code') : null),
      hist, turn, slots, el('p', { class: 'sub', style: 'margin:2px 0' }, 'Tap colours to fill your guess. Tap a peg to take it back.'), pal, go));
    showSecret(false); drawCur(); ctx.status(`Guess 1 of ${MAX}.`);
  }
});

// ================= Picture sums: the same picture always hides the same number
const PICS = ['🍎', '⭐', '🐟', '🌙', '🎈', '🦋', '🍪', '🔔'];
register({
  id: 'picsums', name: 'Picture sums', icon: 'picsums', group: 'Puzzles', chapter: 5, caps: [5, 5, 5, 'X5', 'X5'], levels: ['Two pictures', 'Three pictures', 'Three pictures, fewer totals', 'Four pictures', 'Four pictures, fewer totals'],
  start(ctx) {
    const lv = ctx.level, K = [2, 3, 3, 4, 4][lv], n = [2, 3, 3, 4, 3][lv], hi = lv >= 3 ? 12 : 9, pics = sample(PICS, K); let vals, grid, rowsOn, colsOn;
    for (let t = 0; t < 400; t++) {
      vals = sample([...Array(hi).keys()].map(i => i + 1), K); grid = Array.from({ length: n * n }, () => RI(0, K - 1)); if (new Set(grid).size < K) continue;
      rowsOn = [...Array(n).keys()]; colsOn = lv === 2 ? [RI(0, n - 1)] : lv === 4 ? [] : [...Array(n).keys()];
      const sums = v => rowsOn.map(r => { let s = 0; for (let c = 0; c < n; c++) s += v[grid[r * n + c]]; return s; }).concat(colsOn.map(c => { let s = 0; for (let r = 0; r < n; r++) s += v[grid[r * n + c]]; return s; })).join(), want = sums(vals); let cnt = 0;
      (function go(v) { if (cnt > 1) return; if (v.length === K) { if (sums(v) === want) cnt++; return; } for (let x = 1; x <= hi; x++) go(v.concat(x)); })([]);
      if (cnt === 1) break; vals = null;
    }
    if (!vals) return ctx.restart();
    const S = 120, P = 20, W = n * S + 2 * P + 130, Hh = n * S + 2 * P + (colsOn.length ? 110 : 10), { svg, bar } = pframe(ctx, W, Hh); let got = 0; ctx.goal(K); window.__dbg = { vals, pics };
    for (let i = 0; i < n * n; i++) { const x = P + (i % n) * S + S / 2, y = P + Math.floor(i / n) * S + S / 2; svg.append(sv('rect', { x: x - S / 2 + 4, y: y - S / 2 + 4, width: S - 8, height: S - 8, rx: 16, fill: '#fff', stroke: '#ced4da', 'stroke-width': 3 }), sv('text', { x, y: y + 24, 'text-anchor': 'middle', 'font-size': 66, text: pics[grid[i]] })); }
    rowsOn.forEach(r => { let s = 0; for (let c = 0; c < n; c++) s += vals[grid[r * n + c]]; svg.append(cellText(P + n * S + 30, P + r * S + S / 2, '=', 40, '#868e96'), cellText(P + n * S + 85, P + r * S + S / 2, s, 44)); });
    colsOn.forEach(c => { let s = 0; for (let r = 0; r < n; r++) s += vals[grid[r * n + c]]; svg.append(cellText(P + c * S + S / 2, P + n * S + 22, '=', 34, '#868e96'), cellText(P + c * S + S / 2, P + n * S + 72, s, 44)); });
    // free entry: type a number for each picture, change them as often as you like, then Check. Check names the first line that does not add up.
    const guess = Array(K).fill(null), boxes = []; let over = false;
    pics.forEach((p, k) => { const b = el('span', { class: 'bx in', 'data-pic': k }, '?'); boxes.push(b); b.onclick = async () => { if (over) return; const v = await askInput('num', '', 2); if (v == null || v === '') return; guess[k] = +v; b.textContent = v; b.className = 'bx in'; }; bar.append(el('span', { class: 'eq sm', style: 'margin:0 10px' }, el('span', { style: 'font-size:40px' }, p), '=', b)); });
    const lines = rowsOn.map(r => ({ name: 'Row ' + (r + 1), cells: [...Array(n).keys()].map(c => grid[r * n + c]) })).concat(colsOn.map(c => ({ name: 'Column ' + (c + 1), cells: [...Array(n).keys()].map(r => grid[r * n + c]) })));
    const check = () => {
      if (over) return; if (guess.every(v => v == null)) return toast('Tap a ? box and type a number first.', false);
      const bad = lines.map(L => { if (L.cells.some(k => guess[k] == null)) return null; const mine = L.cells.reduce((s, k) => s + guess[k], 0), want = L.cells.reduce((s, k) => s + vals[k], 0); return mine === want ? null : { L, mine, want }; }).filter(Boolean);
      if (bad.length) { const q = bad[0]; new Set(bad.flatMap(x => x.L.cells)).forEach(k => { if (guess[k] !== vals[k]) boxes[k].className = 'bx in bad'; }); ctx.miss(); shakeEl(svg); return toast(`${q.L.name}: ${q.L.cells.map(k => guess[k]).join(' + ')} makes ${q.mine}, not ${q.want}.`, false); }
      if (guess.some(v => v == null)) return toast('Right so far. Keep going!');
      over = true; boxes.forEach(b => b.className = 'bx in good'); for (let k = 0; k < K; k++) ctx.earn(1); ctx.win();
    };
    bar.append(el('button', { class: 'pill g', id: 'gridCheck', style: 'font-size:20px;padding:10px 18px;margin-left:8px', onclick: check }, '✓ Check'));
    ctx.status('Each picture hides a number. The same picture is always the same number. Use the totals to find them all, then press Check.');
  }
});
