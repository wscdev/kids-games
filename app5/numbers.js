'use strict';
// ================= triangle lattice (shared by the number and fraction triangles)
// share: chance that a new triangle is built onto one corner of an earlier one, so that number belongs to both. makeTriple(i, must) must then return a triple containing must, or null
function plantLattice(n, rows, k, makeTriple, fill, valid, share) {
  const cells = [], tris = [], by = {};
  for (let r = 0; r < rows; r++) for (let i = 0; i < n - (r % 2); i++) cells.push(r + ',' + i);
  for (let r = 0; r < rows - 1; r++) {
    if (r % 2 === 0) { for (let i = 0; i < n - 1; i++) tris.push([`${r},${i}`, `${r},${i + 1}`, `${r + 1},${i}`]); for (let i = 0; i < n - 2; i++) tris.push([`${r},${i + 1}`, `${r + 1},${i}`, `${r + 1},${i + 1}`]); }
    else { for (let i = 0; i < n - 1; i++) tris.push([`${r},${i}`, `${r + 1},${i}`, `${r + 1},${i + 1}`]); for (let i = 0; i < n - 2; i++) tris.push([`${r},${i}`, `${r},${i + 1}`, `${r + 1},${i + 1}`]); }
  }
  cells.forEach(c => by[c] = tris.filter(t => t.includes(c)));
  for (let attempt = 0; attempt < 600; attempt++) {
    const val = {}, planted = [], meta = [], shared = new Set();
    for (const t of shuffle(tris.slice())) {
      if (planted.length === k) break; const have = t.filter(q => q in val); if (have.length > 1) continue;
      if (have.length === 1) {
        if (!share || shared.has(have[0]) || Math.random() >= share) continue; const m = makeTriple(planted.length, val[have[0]]); if (!m) continue;
        const v = (m.v || m).slice(), at = v.indexOf(val[have[0]]); if (at < 0) continue; v.splice(at, 1); shuffle(v); t.filter(q => q !== have[0]).forEach((q, j) => val[q] = v[j]); shared.add(have[0]); planted.push(t); meta.push(m); continue;
      }
      const m = makeTriple(planted.length), v = shuffle((m.v || m).slice()); t.forEach((q, j) => val[q] = v[j]); planted.push(t); meta.push(m);
    }
    if (planted.length < k) continue;
    let ok = true;
    for (const q of shuffle(cells.filter(c => !(c in val)))) {
      let done = false;
      for (let j = 0; j < 60 && !done; j++) { val[q] = fill(); done = !by[q].some(t => t.every(z => z in val) && valid(t.map(z => val[z]))); }
      if (!done) { ok = false; break; }
    }
    if (!ok) continue;
    const sol = tris.filter(t => valid(t.map(z => val[z])));
    if (sol.length === k && sol.every(t => planted.includes(t))) return { n, rows, cells, tris, val, planted, meta, shared: shared.size };
  }
  return null;
}
// L.meta[i] may carry { l: level this triangle came from, key: fact key }. With L.missing, one corner of each triangle is blank and the child writes it.
function triangleUI(ctx, L, drawVal, what) {
  const s = 118, M = 80, W = (L.n - 1) * s + 2 * M, Hh = (L.rows - 1) * s * 0.9 + 2 * M, svg = board(ctx, W, Hh);
  const pos = q => { const [r, i] = q.split(',').map(Number); return [M + (i + 0.5 * (r % 2)) * s, M + r * s * 0.9]; };
  const gT = sv('g'), gC = sv('g'); svg.append(gT, gC);
  const circ = {}, done = new Set(), total = L.planted.length; let sel = [], found = 0, busy = false; ctx.goal(total);
  const metaOf = t => (L.meta && L.meta[L.planted.indexOf(t)]) || {};
  // ages 5 and 6: two wrong goes in a row means guessing. The board stops for ten seconds and shows why the last go did not work,
  // and it stops again after every further wrong go until one is right. No coins are lost
  let streak = 0;
  const slowDown = why => {
    if (ctx.band !== 0 || ++streak < 2) return false; busy = true; let left = 10;
    const num = el('div', { class: 'slown' }, '10'), box = el('div', { class: 'slow', id: 'slowBox' }, el('div', { class: 'slowc' }, el('div', { class: 'slowt' }, '✋ Slow down'), el('p', {}, why), el('p', {}, L.missing ? 'Look at the two numbers you can see. Work it out before you write.' : 'Pick two numbers. Add them up. Then look for the answer next to them.'), num));
    ctx.stage.append(box); speak('Slow down. ' + why + (L.missing ? ' Work it out before you write.' : ' Pick two numbers. Add them up. Then look for the answer next to them.'));
    const tick = () => { if (!box.isConnected) return; if (--left <= 0) { box.remove(); sel = []; busy = false; paint(); return; } num.textContent = left; ctx.after(tick, 1000); }; ctx.after(tick, 1000);
    return true;
  };
  const show = () => ctx.status(L.missing ? `Filled ${found} of ${total}.  Tap a dotted circle and write the missing number.` : `Found ${found} of ${total}.  Tap three touching ${what}.` + (L.shared ? '  A number can belong to two triangles.' : ''));
  const mark = t => {
    streak = 0; done.add(t); const col = PAL[found % PAL.length], pts = t.map(pos), cx = (pts[0][0] + pts[1][0] + pts[2][0]) / 3, cy = (pts[0][1] + pts[1][1] + pts[2][1]) / 3;
    gT.append(sv('polygon', { class: 'fade', points: pts.map(p => [cx + (p[0] - cx) * 1.55, cy + (p[1] - cy) * 1.55].join(',')).join(' '), fill: col, 'fill-opacity': .28, stroke: col, 'stroke-width': 9, 'stroke-linejoin': 'round' }));
    t.forEach(z => circ[z].setAttribute('stroke', col)); found++; const m = metaOf(t); ctx.earn(1, { l: m.l, key: m.key }); show(); toast(pick(CHEERS));
    if (found === total) ctx.win('You found them all!');
  };
  const blankOf = {};
  if (L.missing) L.planted.forEach((t, i) => {
    const pts = t.map(pos), cx = (pts[0][0] + pts[1][0] + pts[2][0]) / 3, cy = (pts[0][1] + pts[1][1] + pts[2][1]) / 3;
    gT.append(sv('polygon', { points: pts.map(p => [cx + (p[0] - cx) * 1.5, cy + (p[1] - cy) * 1.5].join(',')).join(' '), fill: '#f1f3f5', stroke: '#ced4da', 'stroke-width': 4, 'stroke-linejoin': 'round' }));
    blankOf[t[L.blank[i]]] = t;
  });
  window.__dbg = { L, pos, blankOf };
  for (const q of L.cells) {
    const [x, y] = pos(q), t = blankOf[q], cc = sv('circle', { cx: x, cy: y, r: 44, fill: '#fff', stroke: t ? '#7048e8' : '#ced4da', 'stroke-width': t ? 4 : 3, 'stroke-dasharray': t ? '9 7' : null });
    const inner = t ? sv('text', { x, y: y + 12, 'text-anchor': 'middle', 'font-size': 34, 'font-weight': 800, fill: '#7048e8', text: '?' }) : drawVal(x, y, L.val[q]), g = sv('g', { 'data-q': q }, cc, inner);
    circ[q] = cc; gC.append(g);
    if (L.missing) {
      if (t) tap(g, async () => {
        if (done.has(t) || busy) return; const v = await askInput('num', '', 3); if (v == null || v === '') return;
        if (+v === L.val[q]) { inner.textContent = v; inner.setAttribute('fill', '#343a40'); cc.removeAttribute('stroke-dasharray'); mark(t); }
        else { ctx.miss(metaOf(t).key); shakeEl(svg); if (!slowDown(`${v} does not fit this triangle.`)) toast('Not that one. Try again!', false); }
      });
      continue;
    }
    tap(g, () => {
      if (busy) return;
      if (sel.includes(q)) sel = sel.filter(z => z !== q); else if (sel.length < 3) sel.push(q);
      paint();
      if (sel.length === 3) {
        const t = L.tris.find(t => sel.every(z => t.includes(z)));
        if (t && L.planted.includes(t) && !done.has(t)) { mark(t); sel = []; paint(); }
        else {
          ctx.miss(); busy = true; shakeEl(svg); const v = sel.map(z => L.val[z]).sort((a, b) => a - b), why = !t ? 'Those three do not all touch each other.' : typeof v[0] === 'number' ? `${v[0]} + ${v[1]} is ${v[0] + v[1]}, not ${v[2]}.` : 'Those three do not work.';
          if (!slowDown(why)) { toast(t ? 'Those do not work. Try again!' : 'They must all touch each other.', false); ctx.after(() => { sel = []; busy = false; paint(); }, 450); }
        }
      }
    });
  }
  function paint() { for (const q of L.cells) circ[q].setAttribute('fill', sel.includes(q) ? '#ffec99' : '#fff'); }
  show();
}
const numText = (x, y, v) => sv('text', { x, y: y + 12, 'text-anchor': 'middle', 'font-size': v > 999 ? 26 : 34, 'font-weight': 800, fill: '#343a40', text: v });
function sumTriple(lo, hi) { for (; ;) { const s = RI(lo, hi), a = RI(5, s - 5); if (a % 10 && (s - a) % 10) return [a, s - a, s]; } }
const carries = (a, b) => (a % 10) + (b % 10) >= 10;
const latticeSize = k => PHONE ? [5, k <= 4 ? 5 : 8, Math.min(k, 6)] : k <= 4 ? [5, 4, 4] : k <= 6 ? [6, 5, 6] : [7, 6, Math.min(k, 9)];
const isAdd = v => v[0] + v[1] === v[2] || v[0] + v[2] === v[1] || v[1] + v[2] === v[0], isMul = v => v[0] * v[1] === v[2] || v[0] * v[2] === v[1] || v[1] * v[2] === v[0];

// ---- Add Triangles: one board, one operation
const ADD = {
  0: [{ n: 'Sums to 10', hi: 10, k: 4 }, { n: 'Finish the triangle', hi: 10, k: 4, miss: 1 }, { n: 'Sums to 20', hi: 20, k: 6 }, { n: 'Sums to 20, bigger board', hi: 20, k: 8 }, { n: 'Sums to 50', hi: 50, k: 8, nocarry: 1 }, { n: 'Doubles', hi: 40, k: 8, dbl: 1 }],
  1: [{ n: 'Sums to 50', hi: 50, lo: 11, k: 6, nocarry: 1 }, { n: 'Sums to 99', hi: 99, lo: 21, k: 8, carry: 1 }, { n: 'Sums to 200', hi: 200, lo: 60, k: 8, carry: 1 }, { n: 'Missing corner to 99', hi: 99, lo: 21, k: 8, miss: 1 }, { n: 'Missing corner to 200', hi: 200, lo: 60, k: 8, miss: 1 }],
  2: [{ n: 'Sums to 99', hi: 99, lo: 21, k: 8, carry: 1 }, { n: 'Sums to 200', hi: 200, lo: 60, k: 9, carry: 1 }, { n: 'Missing corner to 99', hi: 99, lo: 21, k: 8, miss: 1 }, { n: 'Missing corner to 200', hi: 200, lo: 60, k: 9, miss: 1 }]
};
function addTriple(c) {
  for (let t = 0; t < 400; t++) {
    const s = RI(c.lo || (c.hi <= 20 ? 3 : 11), c.hi), a = c.dbl ? s >> 1 : RI(1, s - 1), b = c.dbl ? a : s - a, sum = a + b;
    if (c.dbl && a < 2) continue; if (c.nocarry && carries(a, b)) continue; if (c.carry && !carries(a, b) && t < 200) continue; if (c.hi > 20 && (a < 3 || b < 3)) continue;
    return [a, b, sum];
  }
  return [2, 3, 5];
}
function addTripleWith(c, x) {
  if (c.dbl) return null;
  for (let t = 0; t < 200; t++) {
    const asSum = Math.random() < 0.5, a = asSum ? RI(1, x - 1) : x, b = asSum ? x - a : RI(1, c.hi - x), sum = a + b;
    if (!(a >= 1 && b >= 1) || sum > c.hi || sum < (c.lo || (c.hi <= 20 ? 3 : 11))) continue; if (c.nocarry && carries(a, b)) continue; if (c.carry && !carries(a, b) && t < 100) continue; if (c.hi > 20 && (a < 3 || b < 3)) continue; if (a === b) continue;
    return [a, b, sum];
  }
  return null;
}
register({
  id: 'addtri', name: 'Add Triangles', icon: 'add_tri', group: 'Numbers', bands: [0, 1, 2], chapter: 0, starCheck: true, levels: { 0: ADD[0].map(x => x.n), 1: ADD[1].map(x => x.n), 2: ADD[2].map(x => x.n) },
  start(ctx) {
    // a level was added for ages 5 and 6 (Finish the triangle, second in the list): a child already past it keeps the level they were on
    if (ctx.band === 0 && live() && !store.get('triMig', 0)) { store.set('triMig', 1); const d = store.get('dial', {}); if (d.addtri >= 2) { d.addtri = Math.min(6.9, d.addtri + 1); store.set('dial', d); return ctx.restart(); } }
    const cfgs = ADD[ctx.band], c = cfgs[ctx.level], [n, rows, k] = latticeSize(c.k), dec = c.k >= 8;
    const mk = (i, must) => { const p = ctx.pickLevel(), cc = cfgs[p.l].miss === c.miss || !c.miss ? cfgs[p.l] : c, v = must == null ? addTriple(cc) : addTripleWith(cc, must); return v && { v, l: p.l, key: 'a:' + Math.min(v[0], v[1]) + '+' + Math.max(v[0], v[1]) }; };
    const fill = () => dec && Math.random() < 0.5 ? pick(addTriple(c)) + pick([-1, 1, 2, -2, 10, -10]) || 1 : Math.max(1, RI(1, c.hi));
    const L = plantLattice(n, rows, k, mk, fill, isAdd, ctx.band > 0 && ctx.level >= 2 && !c.miss ? 0.15 : 0); if (!L) return ctx.restart();
    if (c.miss) { L.missing = true; L.blank = L.planted.map(() => RI(0, 2)); }
    triangleUI(ctx, L, numText, 'numbers where two add up to the third');
    if (ctx.band === 0) ctx.say(c.miss ? 'Write the missing number.' : 'Find three numbers that touch, where two add up to the third.');
  }
});
// ---- Times Triangles
const TIMES = {
  1: [{ n: '2 to 6', lo: 2, hi: 6, k: 8 }, { n: '2 to 9', lo: 2, hi: 9, k: 8 }, { n: '3 to 12', lo: 3, hi: 12, k: 9 }, { n: '2 to 20', lo: 2, hi: 20, k: 9 }, { n: 'Missing corner, to 12', lo: 2, hi: 12, k: 8, miss: 1 }],
  2: [{ n: '3 to 12', lo: 3, hi: 12, k: 8 }, { n: '2 to 20', lo: 2, hi: 20, k: 9 }, { n: 'Missing corner, to 12', lo: 3, hi: 12, k: 8, miss: 1 }, { n: 'Missing corner, to 200', lo: 3, hi: 20, k: 9, miss: 1, cap: 200 }]
};
register({
  id: 'timestri', name: 'Times Triangles', icon: 'times_tri', group: 'Numbers', bands: [1, 2], chapter: 0, levels: { 1: TIMES[1].map(x => x.n), 2: TIMES[2].map(x => x.n) },
  start(ctx) {
    const cfgs = TIMES[ctx.band], c = cfgs[ctx.level], [n, rows, k] = latticeSize(c.k), used = new Set(), table = ctx.table || 0;
    const due = Facts.due('t:').map(key => key.slice(2).split('x').map(Number));
    const mk = (i, must) => {
      if (i === 0) used.clear(); const p = ctx.pickLevel(), cc = cfgs[p.l]; let a, b;
      if (must != null) {
        // the shared number is either one of the two factors or the product
        const top = Math.min(cc.hi, 12 + (cc.hi > 12 ? 8 : 0)), opts = []; if (must >= cc.lo && must <= cc.hi) for (let q = cc.lo; q <= top; q++) opts.push([must, q]); for (let q = cc.lo; q <= cc.hi; q++) if (must % q === 0 && must / q >= cc.lo && must / q <= top && must / q !== 1) opts.push([q, must / q]);
        const ok = shuffle(opts).find(o => !(cc.cap && o[0] * o[1] > cc.cap) && !used.has(Math.min(o[0], o[1]) + 'x' + Math.max(o[0], o[1])) && !(table && o[0] !== table && o[1] !== table)); if (!ok) return null; [a, b] = ok; used.add(Math.min(a, b) + 'x' + Math.max(a, b));
        return { v: [a, b, a * b], l: table ? 0 : p.l, key: 't:' + Math.min(a, b) + 'x' + Math.max(a, b) };
      }
      for (let t = 0; t < 60; t++) {
        if (table) { a = table; b = RI(2, 12); } else if (p.rev && due.length && t === 0) { [a, b] = due.shift(); } else { a = RI(cc.lo, cc.hi); b = RI(cc.lo, Math.min(cc.hi, 12 + (cc.hi > 12 ? 8 : 0))); }
        if (cc.cap && a * b > cc.cap) continue; const key = Math.min(a, b) + 'x' + Math.max(a, b); if (!used.has(key)) { used.add(key); break; }
      }
      return { v: [a, b, a * b], l: table ? 0 : p.l, key: 't:' + Math.min(a, b) + 'x' + Math.max(a, b) };
    };
    const hi = table ? 12 : c.hi, fill = () => Math.random() < 0.25 ? RI(hi + 1, hi * Math.min(hi, 12)) : pick([RI(c.lo, hi), RI(c.lo, hi), RI(c.lo, hi) * RI(c.lo, Math.min(hi, 12))]);
    const L = plantLattice(n, rows, k, mk, fill, isMul, ctx.level >= 2 && !c.miss && !table ? 0.15 : 0); if (!L) return ctx.restart();
    if (c.miss && !table) { L.missing = true; L.blank = L.planted.map(() => RI(0, 2)); }
    triangleUI(ctx, L, numText, 'numbers where two multiply to make the third');
    // one-table practice: drill the table this child misses most
    const worst = Facts.worst('t:'); if (worst.length && !table && !ctx.timed) {
      const cnt = {}; worst.forEach(key => key.slice(2).split('x').forEach(x => cnt[x] = (cnt[x] || 0) + 1)); const tb = +Object.keys(cnt).sort((x, y) => cnt[y] - cnt[x])[0];
      if (tb > 1) $('#status').append(el('button', { class: 'pill o', id: 'oneTable', onclick: () => { ctx.table = tb; ctx.restart(); } }, 'Practise the ' + tb + ' times table'));
    } else if (table) { $('#status').append(el('span', { class: 'chip on' }, 'The ' + table + ' times table')); ctx.table = 0; }
  }
});

// ================= Equation Search
// cfg: n grid size, per { '+': count, '−': count, '×': count, '÷': count }, sum() -> [a, b, s], mul() -> [a, b]
function genEquations(n, cfg) {
  const nb = k => { const r = Math.floor(k / n), c = k % n, o = []; if (c < n - 1) o.push(k + 1); if (r < n - 1) o.push(k + n); if (c > 0) o.push(k - 1); if (r > 0) o.push(k - n); return o; };
  const PATHS = [], BY = [], KEY = {}, DP = [], div = !!cfg.per['÷'];
  for (let m = 0; m < n * n; m++) { BY.push([]); }
  for (let m = 0; m < n * n; m++) { const ns = nb(m); for (let i = 0; i < ns.length; i++) for (let j = i + 1; j < ns.length; j++) { const p = [ns[i], m, ns[j]]; PATHS.push(p); p.forEach(q => BY[q].push(p)); KEY[m + '|' + Math.min(ns[i], ns[j]) + '|' + Math.max(ns[i], ns[j])] = p; } }
  for (let s = 0; s < n * n; s++) for (const d1 of [1, n]) for (const d2 of [1, n]) { const m = s + d1, e = m + d2; if ((d1 === 1 && s % n === n - 1) || (d2 === 1 && m % n === n - 1) || e >= n * n || m >= n * n) continue; DP.push([s, m, e]); }
  const solv = (a, m, b) => a + m === b || b + m === a || a + b === m || a * m === b || b * m === a || (div && a * b === m);
  const fillv = () => { const u = Math.random(); if (u < 0.5) return pick(cfg.sum()); if (u < 0.85) { const [a, b] = cfg.mul(); return pick([a, b, a * b]); } return RI(2, cfg.big || 25); };
  const kinds = [].concat(...Object.keys(cfg.per).map(s => Array(cfg.per[s]).fill(s)));
  for (let attempt = 0; attempt < 400; attempt++) {
    const val = new Array(n * n).fill(null), planted = [], mine = new Set(); let ok = true;
    const bad = q => BY[q].some(p => !mine.has(p) && p.every(z => val[z] != null) && solv(val[p[0]], val[p[1]], val[p[2]]));
    for (const kind of shuffle(kinds.slice())) {
      let done = false;
      for (let t = 0; t < 300 && !done; t++) {
        const p = pick(DP); if (p.some(q => val[q] != null)) continue;
        let v; if (kind === '×') { const [a, b] = cfg.mul(); v = [a, b, a * b]; } else if (kind === '÷') { const [a, b] = cfg.mul(); v = [a * b, a, b]; } else { const [a, b, s] = cfg.sum(); v = kind === '+' ? [a, b, s] : [s, a, b]; }
        p.forEach((q, i) => val[q] = v[i]); const u = KEY[p[1] + '|' + Math.min(p[0], p[2]) + '|' + Math.max(p[0], p[2])]; mine.add(u);
        if (p.some(bad)) { p.forEach(q => val[q] = null); mine.delete(u); continue; }
        planted.push({ path: p, kind }); done = true;
      }
      if (!done) { ok = false; break; }
    }
    if (!ok) continue;
    for (const q of shuffle([...Array(n * n).keys()].filter(q => val[q] == null))) {
      let done = false;
      for (let t = 0; t < 80 && !done; t++) { val[q] = fillv(); done = !bad(q); }
      if (!done) { ok = false; break; }
    }
    if (!ok) continue;
    if (PATHS.every(p => mine.has(p) === solv(val[p[0]], val[p[1]], val[p[2]]))) return { n, val, planted, DP };
  }
  return null;
}
const sumIn = (lo, hi) => () => { if (hi > 30) return sumTriple(lo, hi); const s = RI(lo, hi), a = RI(2, s - 2); return [a, s - a, s]; };
const mulIn = (lo, hi, hi2) => () => [RI(lo, hi), RI(lo, hi2 || hi)];
const EQL = {
  1: [{ n: 'Plus and minus to 20', g: 6, per: { '+': 3, '−': 3 }, sum: sumIn(6, 20), mul: mulIn(2, 4), big: 22 },
  { n: 'To 99, times tables 2 to 6', g: 7, per: { '+': 3, '−': 3, '×': 3 }, sum: sumIn(11, 99), mul: mulIn(2, 6), big: 99 },
  { n: 'Times tables to 9', g: 7, per: { '+': 3, '−': 3, '×': 4 }, sum: sumIn(11, 99), mul: mulIn(2, 9), big: 99 },
  { n: 'Tables to 12, sums to 200', g: 8, per: { '+': 4, '−': 4, '×': 4 }, sum: sumIn(30, 200), mul: mulIn(3, 12, 10), big: 200 },
  { n: 'Missing number', rows: 'miss' }],
  2: [{ n: 'Times tables to 9', g: 7, per: { '+': 3, '−': 3, '×': 4 }, sum: sumIn(11, 99), mul: mulIn(2, 9), big: 99 },
  { n: 'Tables to 12', g: 8, per: { '+': 4, '−': 4, '×': 4 }, sum: sumIn(30, 200), mul: mulIn(3, 12, 10), big: 200 },
  { n: 'With division', g: 7, per: { '+': 2, '−': 2, '×': 3, '÷': 3 }, sum: sumIn(11, 99), mul: mulIn(2, 9), big: 99 },
  { n: 'Two steps', rows: 'two' }]
};
const OPS = { '+': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b, '÷': (a, b) => b && a % b === 0 ? a / b : NaN };
// a op1 b op2 c with the usual order: times and divide before plus and minus
function calc3(a, o1, b, o2, c) { const hi = o => o === '×' || o === '÷'; return !hi(o1) && hi(o2) ? OPS[o1](a, OPS[o2](b, c)) : OPS[o2](OPS[o1](a, b), c); }
function rowsBoard(ctx, kind) {
  const N = PHONE ? 6 : 8, page = el('div', { class: 'page' }), card = el('div', { class: 'card' }), probs = []; ctx.stage.append(page); page.append(card); ctx.goal(N);
  card.append(el('h3', {}, kind === 'miss' ? 'Write the missing number' : 'Write the two signs that make it true'));
  const grid = el('div', { class: 'grid2' }); card.append(grid); let done = 0;
  for (let i = 0; i < N; i++) {
    let p;
    if (kind === 'miss') {
      const op = pick(['+', '−', '×', '×']), m = op === '×' ? [RI(2, 9), RI(2, 9)] : null, s = op === '×' ? null : sumTriple(11, 99);
      const full = op === '×' ? [m[0], '×', m[1], '=', m[0] * m[1]] : op === '+' ? [s[0], '+', s[1], '=', s[2]] : [s[2], '−', s[0], '=', s[1]], hole = pick([0, 2, 2, 4]);
      p = { full, holes: [hole], key: op === '×' ? 't:' + Math.min(m[0], m[1]) + 'x' + Math.max(m[0], m[1]) : null };
    } else {
      for (; ;) {
        const a = RI(2, 9), b = RI(2, 9), c = RI(2, 9), o1 = pick(['+', '−', '×']), o2 = pick(['+', '−', '×']), r = calc3(a, o1, b, o2, c);
        if (!(r >= 0 && r <= 99) || (o1 !== '×' && o2 !== '×')) continue;
        let n = 0; for (const x of ['+', '−', '×', '÷']) for (const y of ['+', '−', '×', '÷']) if (calc3(a, x, b, y, c) === r) n++;
        if (n === 1) { p = { full: [a, o1, b, o2, c, '=', r], holes: [1, 3] }; break; }
      }
    }
    p.vals = p.holes.map(() => ''); p.ok = false; probs.push(p);
    const row = el('div', { class: 'prob' }, el('span', { class: 'n' }, i + 1)), eq = el('span', { class: 'eq sm' }), mark = el('span', { class: 'mark' }); row.append(eq, mark); grid.append(row);
    const draw = () => {
      eq.innerHTML = ''; p.full.forEach((tok, j) => {
        const h = p.holes.indexOf(j); if (h < 0) return eq.append(el('span', {}, String(tok)));
        eq.append(el('span', { class: 'bx in' + (p.ok ? ' good' : ''), 'data-hole': i + '-' + h, onclick: async () => {
          if (p.ok) return; const v = await askInput(kind === 'miss' ? 'num' : 'sign', p.vals[h], 3); if (v == null) return; p.vals[h] = v; draw();
          if (p.vals.every(x => x !== '')) {
            if (p.vals.every((x, q) => String(p.full[p.holes[q]]) === x)) { p.ok = true; done++; draw(); mark.textContent = '✅'; ctx.earn(1, { key: p.key }); ctx.status(`${done} of ${N} done.`); if (done === N) ctx.win(); }
            else { ctx.miss(p.key); shakeEl(row); mark.textContent = '❌'; toast('Not yet. Try again!', false); }
          }
        } }, p.vals[h] || '?'));
      });
    };
    draw();
  }
  window.__dbg = { probs }; ctx.status(`0 of ${N} done.`);
}
// found equations: a strong fill with a darker edge of the same colour, so the shape stands out on the board in day and night mode
const EQCOL = [['#ffd43b', '#e67700'], ['#74c0fc', '#1864ab'], ['#8ce99a', '#2b8a3e'], ['#ffa8a8', '#c92a2a'], ['#d0bfff', '#5f3dc4'], ['#ffc078', '#d9480f'], ['#66d9e8', '#0b7285'], ['#faa2c1', '#a61e4d']];
register({
  id: 'eq', name: 'Equation Search', icon: 'eq_search', group: 'Numbers', bands: [1, 2], levels: { 1: EQL[1].map(x => x.n), 2: EQL[2].map(x => x.n) },
  start(ctx) {
    const c = EQL[ctx.band][ctx.level]; if (c.rows) return rowsBoard(ctx, c.rows);
    const n = PHONE ? Math.min(5, c.g) : c.g, cut = PHONE ? 2 : 0, per = {}; Object.keys(c.per).forEach(k => per[k] = Math.max(1, c.per[k] - cut));   // five across on a phone, so the numbers and circles are big enough to read and tap
    const G = genEquations(n, { per, sum: c.sum, mul: c.mul, big: c.big }); if (!G) return ctx.restart();
    const S = 104, P = 62, W = (n - 1) * S + 2 * P, svg = board(ctx, W, W), xy = k => [P + (k % n) * S, P + Math.floor(k / n) * S];
    const gHi = sv('g'), gN = sv('g'), gC = sv('g'); svg.append(gHi, gN, gC);
    const circ = {}, ck = (a, b) => Math.min(a, b) + '|' + Math.max(a, b), signs = Object.keys(per), seenBad = new Set();
    for (let k = 0; k < n * n; k++) { const [x, y] = xy(k); gN.append(sv('text', { x, y: y + 12, 'text-anchor': 'middle', 'font-size': G.val[k] > 99 ? 28 : 34, 'font-weight': 800, fill: '#343a40', text: G.val[k] })); }
    function addCircle(a, b) {
      const [x1, y1] = xy(a), [x2, y2] = xy(b), x = (x1 + x2) / 2, y = (y1 + y2) / 2;
      const c = sv('circle', { cx: x, cy: y, r: 21, fill: '#fff', stroke: '#adb5bd', 'stroke-width': 2.5 }), t = sv('text', { x, y: y + 10, 'text-anchor': 'middle', 'font-size': 30, 'font-weight': 800, fill: '#5f3dc4' });
      const o = { v: '', c, t }; circ[ck(a, b)] = o; const g = sv('g', {}, sv('circle', { cx: x, cy: y, r: 30, fill: 'transparent' }), c, t); gC.append(g);
      tap(g, async () => { if (o.lock || won) return; const v = await askInput('sign', o.v); if (v == null) return; o.v = v; plain(o); judge(); });
    }
    for (let k = 0; k < n * n; k++) { if (k % n < n - 1) addCircle(k, k + 1); if (k + n < n * n) addCircle(k, k + n); }
    const total = G.planted.length, done = new Set(); let won = false; ctx.goal(total);
    const show = () => ctx.status(`Found ${done.size} of ${total}.  Tap a circle and write ${signs.join(', ')} or =.  Read across or down.  An equation is checked as soon as you write its = sign.`);
    const paintC = (o, fill, stroke, ink) => { o.t.textContent = o.v; o.c.setAttribute('fill', fill); o.c.setAttribute('stroke', stroke); o.c.setAttribute('stroke-width', stroke === '#adb5bd' ? 2.5 : 4); o.t.setAttribute('fill', ink); };
    const plain = o => paintC(o, o.v ? '#f3f0ff' : '#fff', o.v ? '#7048e8' : '#adb5bd', '#5f3dc4');
    // every equation that now has both a sign and an = is judged on the spot: right ones are locked in and paid, wrong ones turn red
    function judge() {
      const bad = new Set(); let fresh = 0;
      for (const [s, m, e] of G.DP) {
        const c1 = circ[ck(s, m)], c2 = circ[ck(m, e)], id = s + '|' + m + '|' + e; if (done.has(id) || !OPS[c1.v] || c2.v !== '=') continue;
        if (OPS[c1.v](G.val[s], G.val[m]) === G.val[e]) {
          done.add(id); fresh++; const col = EQCOL[(done.size - 1) % EQCOL.length], pts = [s, m, e].map(k => xy(k).join(',')).join(' ');
          gHi.append(sv('polyline', { points: pts, fill: 'none', stroke: col[1], 'stroke-width': 50, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }), sv('polyline', { class: 'fade', points: pts, fill: 'none', stroke: col[0], 'stroke-width': 41, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
          [c1, c2].forEach(o => { o.lock = true; paintC(o, '#fff', col[1], col[1]); }); ctx.earn(1);
        } else { bad.add(c1); bad.add(c2); const key = id + c1.v; if (!seenBad.has(key)) { seenBad.add(key); ctx.miss(); } }
      }
      for (const k in circ) { const o = circ[k]; if (!o.lock) bad.has(o) ? paintC(o, '#ffe3e3', '#f03e3e', '#c92a2a') : plain(o); }
      show(); if (fresh) toast(pick(CHEERS)); else if (bad.size) { shakeEl(svg); toast('That one is not true. Change a sign.', false); }
      if (done.size === total && !won) { won = true; ctx.win('Every equation found!'); }
    }
    window.__dbg = { G, circ, ck, sig: G.val.join() };
    show();
  }
});
