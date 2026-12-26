'use strict';
// ================= shared helpers for the puzzle games
function pframe(ctx, w, h) {
  const wrap = el('div', { style: 'width:100%;height:100%;display:flex;flex-direction:column;align-items:center;gap:6px' }), svg = sv('svg', { class: 'board', viewBox: `0 0 ${w} ${h}`, style: 'flex:1;min-height:0' }), bar = el('div', { class: 'row', style: 'justify-content:center;flex:0 0 auto;padding:0 0 6px' });
  wrap.append(svg, bar); ctx.stage.append(wrap); return { svg, bar, wrap };
}
// a blank the child fills by writing a number. Checked at once: right answers lock in, wrong ones never cost
function blankNum(ctx, g, x, y, o) {
  const r = o.r || 34, shape = o.rect ? sv('rect', { x: x - o.rect[0] / 2, y: y - o.rect[1] / 2, width: o.rect[0], height: o.rect[1], rx: 12, fill: '#f3f0ff', stroke: '#7048e8', 'stroke-width': 4, 'stroke-dasharray': '9 7' }) : sv('circle', { cx: x, cy: y, r, fill: '#f3f0ff', stroke: '#7048e8', 'stroke-width': 4, 'stroke-dasharray': '9 7' });
  const t = sv('text', { x, y: y + (o.fs || 30) * 0.36, 'text-anchor': 'middle', 'font-size': o.fs || 30, 'font-weight': 800, fill: o.col || '#7048e8', 'font-style': o.label && /[a-z]/.test(o.label) ? 'italic' : 'normal', 'font-family': o.label && /[a-z]/.test(o.label) ? 'Georgia,serif' : 'inherit', text: o.label || '?' }), node = sv('g', { class: 'blank', 'data-ans': o.ans }, shape, t); g.append(node);
  const b = { done: false, node, fill() { b.done = true; t.textContent = o.ans; t.setAttribute('fill', '#2b8a3e'); t.setAttribute('font-style', 'normal'); t.setAttribute('font-family', 'inherit'); shape.setAttribute('fill', '#d3f9d8'); shape.setAttribute('stroke', '#37b24d'); shape.removeAttribute('stroke-dasharray'); } };
  tap(node, async () => {
    if (b.done || (o.locked && o.locked())) return; const v = await askInput('num', '', o.max || 3); if (v == null || v === '') return;
    if (+v === o.ans) { b.fill(); o.ok && o.ok(); } else { ctx.miss(o.key); shakeEl(node); toast((typeof o.no === 'function' ? o.no() : o.no) || 'Not that one. Try again!', false); }
  });
  return b;
}
const cellText = (x, y, v, fs = 34, fill = '#343a40') => sv('text', { x, y: y + fs * 0.36, 'text-anchor': 'middle', 'font-size': fs, 'font-weight': 800, fill, text: v });

// ================= Hexagons: a hidden number in the middle links each pair of opposite sides
const HEXOP = { '+': (a, c) => a + c, '−': (a, c) => a - c, '×': (a, c) => a * c, '÷': (a, c) => a % c === 0 ? a / c : NaN }, HEXINV = { '+': '−', '−': '+', '×': '÷', '÷': '×' };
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
        const a = h.side[p], b = h.side[p + 3], c = h.c; let done = false;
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
    const noBlank = new Set(); if (!div) H.forEach(h => { for (let q = 0; q < 3; q++) if (h.op[q] === '×') noBlank.add(h.side[q]); });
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
            for (let p = 0; p < 3 && fits; p++) { const a = known.get(h.side[p]), b = known.get(h.side[p + 3]); if (a && b) { clue++; fits = Math.abs(a - b) === c || a * c === b || b * c === a; } else if (a || b) { const r = HEXOP[sign(h, p, !!a)](a || b, c); fits = r >= 1 && Number.isInteger(r); clue += 0.5; } }
            if (fits && clue >= 1) cand.push(c);
          }
          if (cand.length === 1 && cand[0] === h.c) { cen[hi] = h.c; moved = true; }
        }
        if (cen[hi]) for (let p = 0; p < 3; p++) { const sa = h.side[p], sb = h.side[p + 3], a = known.get(sa), b = known.get(sb); if (a && !b) { known.set(sb, HEXOP[sign(h, p, true)](a, h.c)); moved = true; } else if (b && !a) { known.set(sa, HEXOP[sign(h, p, false)](b, h.c)); moved = true; } }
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
    const tick = () => { got++; ctx.earn(1); show(); if (got === total) { why(); ctx.status('Solved! Each arrow shows how the middle number takes you from one side to the side opposite.'); ctx.win(); } }, show = () => ctx.status(`${got} of ${total} found.  ` + (blanks ? 'Find each middle number. For a blank, start from the number opposite and use the sign with the middle number.' : 'What number in the middle links every pair of opposite sides?'));
    // once solved, every spoke says why: an arrow from one side to the side opposite, labelled with the sign and the middle number
    const gW = sv('g'), gA = sv('g'); svg.append(gW);
    const why = () => {
      gS.querySelectorAll('.hsg').forEach(n => n.remove());
      B.H.forEach(h => { const cx = h.p[0] * Ap - x0, cy = h.p[1] * Ap - y0; for (let p = 0; p < 3; p++) {
        const an = (p + 3) * Math.PI / 3, ux = Math.cos(an), uy = Math.sin(an), col = PAL[(p * 4 + 4) % PAL.length], tx = cx + ux * 105, ty = cy + uy * 105, lx = cx + ux * 62, ly = cy + uy * 62, t = h.op[p] + h.c, w = 16 + t.length * 12;
        gW.append(sv('line', { x1: cx - ux * 97, y1: cy - uy * 97, x2: cx + ux * 86, y2: cy + uy * 86, stroke: col, 'stroke-width': 7, 'stroke-linecap': 'round' }), sv('rect', { x: lx - w / 2, y: ly - 15, width: w, height: 30, rx: 15, fill: '#fff', stroke: col, 'stroke-width': 3 }), cellText(lx, ly, t, 19, '#212529'));
        gA.append(sv('polygon', { points: [[tx, ty], [tx - ux * 22 - uy * 13, ty - uy * 22 + ux * 13], [tx - ux * 22 + uy * 13, ty - uy * 22 - ux * 13]].map(q => q.join(',')).join(' '), fill: col, stroke: '#fff', 'stroke-width': 2, 'stroke-linejoin': 'round' }));
      } });
      svg.append(gS, gA);
    };
    const drawn = new Set(); window.__dbg = { B };
    B.H.forEach(h => {
      const cx = h.p[0] * Ap - x0, cy = h.p[1] * Ap - y0;
      gL.append(sv('polygon', { points: [0, 1, 2, 3, 4, 5].map(k => [cx + R * Math.cos(Math.PI / 6 + k * Math.PI / 3), cy + R * Math.sin(Math.PI / 6 + k * Math.PI / 3)].join(',')).join(' '), fill: '#fff', stroke: '#343a40', 'stroke-width': 5, 'stroke-linejoin': 'round' }));
      for (let i = 0; i < 6; i++) {
        const s = h.side[i], sx = cx + Ap * Math.cos(i * Math.PI / 3), sy = cy + Ap * Math.sin(i * Math.PI / 3), p = i % 3, other = h.side[(i + 3) % 6];
        gL.append(sv('line', { x1: cx, y1: cy, x2: sx, y2: sy, stroke: PAL[(p * 4 + 4) % PAL.length], 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-opacity': .55 }));
        if (s.blank && !other.blank) { const mx = cx + Ap * 0.52 * Math.cos(i * Math.PI / 3), my = cy + Ap * 0.52 * Math.sin(i * Math.PI / 3); const sg = B.sign(h, p, i >= 3), tx = cellText(mx, my, sg + '?', 21, '#e67700'), bd = sv('g', { class: 'hsg' }, sv('rect', { x: mx - 25, y: my - 16, width: 50, height: 32, rx: 16, fill: '#fff3bf', stroke: '#e67700', 'stroke-width': 3 }), tx); gS.append(bd); (h.badges = h.badges || []).push(() => tx.textContent = sg + h.c); if (!s.hint) s.hint = () => h.found ? `Not quite. ${other.v} ${sg} ${h.c} = ?` : 'Find the middle number first. Then the sign tells you the sum.'; }
        if (drawn.has(s)) continue; drawn.add(s);
        if (s.blank) blankNum(ctx, gS, sx, sy, { ans: s.v, r: 32, ok: tick, no: () => s.hint && s.hint() }); else gS.append(sv('circle', { cx: sx, cy: sy, r: 32, fill: '#e6fcf5', stroke: '#0ca678', 'stroke-width': 4 }), cellText(sx, sy, s.v, s.v > 99 ? 24 : 30));
      }
      blankNum(ctx, gS, cx, cy, { ans: h.c, r: 42, fs: 38, max: 2, ok: () => { h.found = true; (h.badges || []).forEach(fn => fn()); tick(); }, no: 'That does not link every pair. Try again!' });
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
    const S = 150, P = 30, W = 3 * S + 2 * P + 170, svg = board(ctx, W, W), LET = ['x', 'y', 'z', 'w', 'v'], COL = ['#d26f00', '#00838f', '#6a1b9a', '#c62828', '#1565c0']; let got = 0; ctx.goal(blanks.length); window.__dbg = { g, blanks };
    const show = () => ctx.status(`${got} of ${blanks.length} found.  Every number from 1 to 9 is used once. The totals are for each row and each column.`);
    for (let i = 0; i < 9; i++) {
      const x = P + (i % 3) * S + S / 2, y = P + Math.floor(i / 3) * S + S / 2, b = blanks.indexOf(i);
      svg.append(sv('rect', { x: x - S / 2 + 4, y: y - S / 2 + 4, width: S - 8, height: S - 8, rx: 16, fill: '#fff', stroke: '#343a40', 'stroke-width': 4 }));
      if (b < 0) svg.append(cellText(x, y, g[i], 64)); else blankNum(ctx, svg, x, y, { ans: g[i], rect: [S - 30, S - 30], fs: 64, label: LET[b], col: COL[b], max: 1, ok: () => { got++; ctx.earn(1); show(); if (got === blanks.length) ctx.win(); } });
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
  const S = 900 / n, P = 14, { svg, bar } = pframe(ctx, 900 + 2 * P, 900 + 2 * P), cells = [], per = Math.ceil(removed / 6); let sel = -1, filled = 0; ctx.goal(Math.ceil(removed / per)); window.__dbg = { sol, cur, n };
  const show = () => ctx.status(`${filled} of ${removed} filled.  Tap a square, then tap a number. Each row, column and box holds every number once.`);
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    const x = P + c * S, y = P + r * S, blank = !cur[r][c], rc = sv('rect', { x, y, width: S, height: S, fill: blank ? '#fff' : '#f1f3f5', stroke: '#adb5bd', 'stroke-width': 2 }), t = cellText(x + S / 2, y + S / 2, blank ? '' : cur[r][c], S * 0.56, '#343a40'), cell = { r, c, rc, t, blank }, gg = sv('g', {}, rc, t); svg.append(gg); cells.push(cell);
    if (blank) tap(gg, () => { if (cur[r][c]) return; sel = r * n + c; paint(); });
  }
  let d = ''; for (let k = 0; k <= n; k++) { if (k % bh === 0) d += `M${P} ${P + k * S}H${P + 900}`; if (k % bw === 0) d += `M${P + k * S} ${P}V${P + 900}`; } svg.append(sv('path', { d, stroke: '#343a40', 'stroke-width': 6, 'stroke-linecap': 'round', fill: 'none' }));
  const paint = () => cells.forEach((q, i) => q.rc.setAttribute('fill', i === sel ? '#ffec99' : q.blank ? (cur[q.r][q.c] ? '#d3f9d8' : '#fff') : '#f1f3f5'));
  for (let v = 1; v <= n; v++) bar.append(el('button', { class: 'key', 'data-d': v, style: 'width:' + (PHONE ? 34 : 58) + 'px', onclick: () => {
    if (sel < 0) return toast('Tap an empty square first.', false); const q = cells[sel];
    if (sol[q.r][q.c] === v) { cur[q.r][q.c] = v; q.t.textContent = v; q.t.setAttribute('fill', '#2b8a3e'); filled++; sel = -1; paint(); if (filled % per === 0 || filled === removed) ctx.earn(1); show(); if (filled === removed) ctx.win('Solved!'); }
    else { ctx.miss(); shakeEl(svg); toast(v + ' is already in that row, column or box. Look again.', false); }
  } }, String(v)));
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
    const BW = 150, BH = 90, W = R * BW + 60, Hh = R * BH + 60, svg = board(ctx, W, Hh), total = all.length - shown.length; let got = 0; ctx.goal(total); window.__dbg = { val, shown };
    const show = () => ctx.status(`${got} of ${total} filled.  Each brick is the sum of the two bricks under it.`);
    val.forEach((row, r) => row.forEach((v, i) => {
      const x = 30 + (i + 0.5 + r / 2) * BW, y = Hh - 30 - (r + 0.5) * BH, isShown = shown.some(q => q[0] === r && q[1] === i);
      svg.append(sv('rect', { x: x - BW / 2 + 4, y: y - BH / 2 + 4, width: BW - 8, height: BH - 8, rx: 12, fill: isShown ? PAL[(r * 3 + 1) % PAL.length] : '#fff', 'fill-opacity': isShown ? .35 : 1, stroke: '#343a40', 'stroke-width': 4 }));
      if (isShown) svg.append(cellText(x, y, v, 40)); else blankNum(ctx, svg, x, y, { ans: v, rect: [BW - 36, BH - 28], fs: 38, ok: () => { got++; ctx.earn(1); show(); if (got === total) ctx.win(); } });
    }));
    show();
  }
});

// ================= Code breaker
const CB_COL = ['#f03e3e', '#1c7ed6', '#37b24d', '#f59f00', '#9c36b5', '#0ca678', '#e8590c'];
register({
  id: 'code', name: 'Code breaker', icon: 'code', group: 'Puzzles', chapter: 4, levels: ['3 pegs, 4 colours', '4 pegs, 5 colours', '4 pegs, 6 colours', 'Colours can repeat', '5 pegs, 7 colours'],
  start(ctx) {
    const [P, C, rep] = [[3, 4, 0], [4, 5, 0], [4, 6, 0], [4, 6, 1], [5, 7, 1]][ctx.level], code = rep ? Array.from({ length: P }, () => RI(0, C - 1)) : sample([...Array(C).keys()], P), MAX = 8;
    const page = el('div', { class: 'page', style: 'text-align:center' }), hist = el('div'), slots = el('div', { class: 'row', style: 'justify-content:center;margin:12px 0' }), pal = el('div', { class: 'row', style: 'justify-content:center' }); let cur = [], n = 0, over = false; ctx.stage.append(page); ctx.goal(3); window.__dbg = { code };
    const peg = (c, sz = 46) => el('span', { style: `display:inline-block;width:${sz}px;height:${sz}px;border-radius:50%;background:${c == null ? '#e9ecef' : CB_COL[c]};border:3px solid #343a40;margin:3px` });
    const drawCur = () => { slots.innerHTML = ''; for (let i = 0; i < P; i++) slots.append(el('button', { onclick: () => { cur.splice(i, 1); drawCur(); } }, peg(cur[i], 58))); };
    const score = g => { let b = 0; const cc = Array(C).fill(0), gc = Array(C).fill(0); g.forEach((v, i) => { if (v === code[i]) b++; else { cc[code[i]]++; gc[v]++; } }); return [b, cc.reduce((s, v, i) => s + Math.min(v, gc[i]), 0)]; };
    for (let c = 0; c < C; c++) pal.append(el('button', { 'data-c': c, onclick: () => { if (over || cur.length >= P || (!rep && cur.includes(c))) return; cur.push(c); drawCur(); } }, peg(c, 62)));
    ctx.setCheck(() => {
      if (over) return; if (cur.length < P) return toast('Fill every space first.', false); const [b, w] = score(cur); n++;
      hist.append(el('div', { class: 'row', style: 'justify-content:center;gap:4px' }, el('b', { style: 'width:28px' }, n + '.'), cur.map(c => peg(c, 38)), el('span', { class: 'big', style: 'margin-left:14px;min-width:230px;text-align:left' }, `${b} in the right place, ${w} right colour, wrong place`)));
      if (b === P) { over = true; ctx.earn(3); ctx.win('Code cracked in ' + n + '!'); }
      else if (n >= MAX) { over = true; hist.append(el('div', { class: 'row', style: 'justify-content:center;margin-top:8px' }, el('b', {}, 'The code was: '), code.map(c => peg(c, 38)))); toast('Out of guesses. Try a new code!', false); $('#status').append(el('button', { class: 'pill g next', onclick: () => $('#btnNew').click() }, 'Next puzzle ▶')); }
      cur = []; drawCur(); ctx.status(over ? '' : `Guess ${n + 1} of ${MAX}.`);
    });
    page.append(el('div', { class: 'card' }, el('p', { class: 'big' }, `A secret code of ${P} colours is hidden. ` + (rep ? 'A colour can be used more than once.' : 'Every colour is different.')), hist, slots, pal, el('p', { class: 'sub' }, 'Tap colours to make a guess, then press Check. Tap a peg to take it back.')));
    drawCur(); ctx.status(`Guess 1 of ${MAX}.`);
  }
});

// ================= Picture sums: the same picture always hides the same number
const PICS = ['🍎', '⭐', '🐟', '🌙', '🎈', '🦋', '🍪', '🔔'];
register({
  id: 'picsums', name: 'Picture sums', icon: 'picsums', group: 'Puzzles', chapter: 5, levels: ['Two pictures', 'Three pictures', 'Three pictures, fewer totals', 'Four pictures', 'Four pictures, fewer totals'],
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
    pics.forEach((p, k) => { const b = el('span', { class: 'bx in', 'data-pic': k }, '?'); b.onclick = async () => { if (b.classList.contains('good')) return; const v = await askInput('num', '', 2); if (v == null || v === '') return; if (+v === vals[k]) { b.textContent = v; b.className = 'bx in good'; got++; ctx.earn(1); if (got === K) ctx.win(); } else { ctx.miss(); shakeEl(b); toast('Check it against the totals and try again.', false); } }; bar.append(el('span', { class: 'eq sm', style: 'margin:0 10px' }, el('span', { style: 'font-size:40px' }, p), '=', b)); });
    ctx.status('Each picture hides a number. The same picture is always the same number. Use the totals to find them all.');
  }
});
