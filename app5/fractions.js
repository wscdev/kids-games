'use strict';
// ================= Fraction games
const DEN = [[2, 3, 4], [2, 3, 4, 5, 6, 8], [3, 4, 5, 6, 8, 10], [6, 8, 9, 10, 12], [6, 8, 9, 10, 12]];
const FBASE = ['Halves to quarters', 'Up to eighths', 'Up to tenths', 'Up to twelfths'];
// ages 9 and up start one step higher on the same ladder
const flevels = extra => { const a = FBASE.concat(extra ? [extra] : []); return { 1: a, 2: a.slice(1) }; };
const flv = ctx => ctx.level + (ctx.band === 2 ? 1 : 0);
const gcd = (a, b) => b ? gcd(b, a % b) : a, reduce = f => { const g = gcd(f[0], f[1]); return [f[0] / g, f[1] / g]; };
const feq = (a, b) => a[0] * b[1] === b[0] * a[1];
const fcmp = (a, b) => a[0] * b[1] - b[0] * a[1];
const fsum1 = (a, b) => a[0] * b[1] + b[0] * a[1] === a[1] * b[1];
const fadd = (a, b, c) => (a[0] * b[1] + b[0] * a[1]) * c[1] === c[0] * a[1] * b[1];
function shapeSVG(kind, n, d, cx, cy, w, o = {}) {
  const g = sv('g'), parts = [], col = o.color || '#ffa94d', on = [];
  const paint = i => parts[i].setAttribute('fill', on[i] ? col : '#fff');
  const add = (node, i) => { on[i] = i < n; parts.push(node); g.append(node); paint(i); if (o.toggle) tap(node, () => { on[i] = !on[i]; paint(i); }); };
  const st = { stroke: '#343a40', 'stroke-width': 3, 'stroke-linejoin': 'round' };
  if (kind === 'bar') { const h = o.h || 60; for (let i = 0; i < d; i++) add(sv('rect', { x: cx - w / 2 + i * w / d, y: cy - h / 2, width: w / d, height: h, ...st }), i); }
  else if (kind === 'grid') { const cols = d / 2, cw = Math.min(64, w / cols), ch = 52, x0 = cx - cols * cw / 2; for (let i = 0; i < d; i++) add(sv('rect', { x: x0 + (i % cols) * cw, y: cy - ch + Math.floor(i / cols) * ch, width: cw, height: ch, ...st }), i); }
  else { const r = o.r || 80; for (let i = 0; i < d; i++) { const a0 = -Math.PI / 2 + 2 * Math.PI * i / d, a1 = a0 + 2 * Math.PI / d; add(sv('path', { d: `M${cx} ${cy}L${cx + r * Math.cos(a0)} ${cy + r * Math.sin(a0)}A${r} ${r} 0 0 1 ${cx + r * Math.cos(a1)} ${cy + r * Math.sin(a1)}Z`, ...st }), i); } }
  return { g, parts, count: () => on.filter(Boolean).length };
}
// a plain circle with no slices marked, shaded by the amount: the size of a fraction at a glance, whatever its bottom number
function amountPie(cx, cy, r, n, d, col) {
  const g = sv('g'), fr = Math.min(1, n / d), a1 = -Math.PI / 2 + 2 * Math.PI * fr; g.append(sv('circle', { cx, cy, r, fill: '#fff', stroke: '#343a40', 'stroke-width': 3 }));
  if (fr >= 1) g.append(sv('circle', { cx, cy, r, fill: col, stroke: '#343a40', 'stroke-width': 3 }));
  else if (fr > 0) g.append(sv('path', { d: `M${cx} ${cy}L${cx} ${cy - r}A${r} ${r} 0 ${fr > 0.5 ? 1 : 0} 1 ${cx + r * Math.cos(a1)} ${cy + r * Math.sin(a1)}Z`, fill: col, stroke: '#343a40', 'stroke-width': 3, 'stroke-linejoin': 'round' }));
  return g;
}
function pickShape(lv) { const d = pick(DEN[lv]), n = RI(1, d - 1), kinds = ['bar']; if (d <= 8) kinds.push('pie'); if (d % 2 === 0 && d >= 4 && d <= 10) kinds.push('grid'); return { n, d, kind: pick(kinds) }; }
function sixShapes(lv) { const out = [], seen = new Set(); while (out.length < 6) { const s = pickShape(lv), k = s.n + '/' + s.d; if (seen.has(k)) continue; seen.add(k); out.push(s); } return out; }
function cards(ctx, fn) {
  const cols = PHONE ? 2 : 3, W = cols * 330, Hh = 6 / cols * 330, svg = board(ctx, W, Hh), list = [];
  for (let i = 0; i < 6; i++) {
    const cx = 165 + (i % cols) * 330, cy = 165 + Math.floor(i / cols) * 330, bg = sv('rect', { x: cx - 152, y: cy - 152, width: 304, height: 304, rx: 26, fill: ['#fff5f5', '#fff9db', '#ebfbee', '#e7f5ff', '#f3f0ff', '#fff0f6'][i], stroke: '#dee2e6', 'stroke-width': 4 });
    svg.append(bg); list.push({ bg, ...fn(svg, cx, cy, i) });
  }
  return list;
}
function mark(bg, ok) { bg.setAttribute('stroke', ok ? '#37b24d' : '#f03e3e'); bg.setAttribute('stroke-width', 8); }
function inputBox(svg, x, y, w, h, kind, max) {
  const r = sv('rect', { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: 12, fill: '#f3f0ff', stroke: '#7048e8', 'stroke-width': 4 }), t = sv('text', { x, y: y + h * 0.26, 'text-anchor': 'middle', 'font-size': h * 0.72, 'font-weight': 800, fill: '#5f3dc4' });
  const o = { v: '' }, g = sv('g', {}, r, t); o.g = g; svg.append(g);
  tap(g, async () => { const v = await askInput(kind, o.v, max); if (v == null) return; o.v = v; t.textContent = v; });
  return o;
}
// the seven games sit behind one tile
register({
  id: 'fractions', name: 'Fractions', icon: 'fractions', group: 'Numbers', folder: true, noNew: true, noResume: true, noClock: true, noDial: true, noQuitFee: true,
  start(ctx) { const me2 = ctx.game, page = el('div', { class: 'page' }); ctx.stage.append(page); page.append(el('div', { class: 'tiles', style: 'padding:14px' }, App.games.filter(g => g.sub === 'fractions' && (App.parent || fits(g, ctx.band))).map(g => tileFor(g, { from: me2 })))); ctx.status('Pick a fraction game.'); }
});
register({
  id: 'f_name', name: 'Name it', icon: 'f_name', group: 'Fractions', sub: 'fractions', levels: flevels('Bigger than one'),
  start(ctx) {
    const lv = flv(ctx), sh = lv < 4 ? sixShapes(lv) : shuffle([[3, 2], [5, 4], [4, 3], [7, 4], [5, 3], [7, 6], [9, 8], [6, 5], [7, 5], [5, 2], [8, 3], [11, 6]]).slice(0, 6).map(([n, d]) => ({ n, d, kind: pick(d <= 6 ? ['bar', 'pie'] : ['bar']) })); ctx.goal(6);
    const cs = cards(ctx, (svg, cx, cy, i) => {
      const s = sh[i]; if (s.n > s.d) { const k = Math.ceil(s.n / s.d), w = 250 / k - 8; for (let j = 0; j < k; j++) svg.append(shapeSVG(s.kind, Math.min(s.d, s.n - j * s.d), s.d, cx - 125 + (j + 0.5) * 250 / k, cy - 55, w, { r: Math.min(80, w / 2) }).g); }
      else svg.append(shapeSVG(s.kind, s.n, s.d, cx, cy - 55, 250).g); svg.append( sv('text', { x: cx - 62, y: cy + 110, 'text-anchor': 'middle', 'font-size': 46, 'font-weight': 800, fill: '#495057', text: '=' }));
      const a = inputBox(svg, cx + 20, cy + 68, 76, 52, 'num', 2); svg.append(sv('line', { x1: cx - 24, x2: cx + 64, y1: cy + 99, y2: cy + 99, stroke: '#343a40', 'stroke-width': 4, 'stroke-linecap': 'round' }));
      const b = inputBox(svg, cx + 20, cy + 130, 76, 52, 'num', 2); return { s, a, b };
    });
    window.__dbg = { cs };
    ctx.status(lv < 4 ? 'Count the parts. How many are coloured, out of how many? Tap a box to write. Then press Check.' : 'More than one whole! Count the coloured parts, and the parts in ONE shape. Then press Check.');
    ctx.setCheck(() => { let ok = 0; cs.forEach(c => { const g = +c.a.v === c.s.n && +c.b.v === c.s.d && c.a.v !== ''; if (g) ok++; if (c.a.v || c.b.v) mark(c.bg, g); }); ctx.grade(ok, 6 - ok); ok === 6 ? ctx.win() : toast(`${ok} of 6 right.`, ok > 0); });
  }
});
register({
  id: 'f_shade', name: 'Shade it', icon: 'f_shade', group: 'Fractions', sub: 'fractions', levels: flevels('Equal amounts'),
  start(ctx) {
    const lv = flv(ctx), sh = lv < 4 ? sixShapes(lv) : shuffle([[1, 2, 4], [1, 2, 3], [1, 3, 2], [2, 3, 2], [1, 4, 2], [3, 4, 2], [1, 2, 5], [1, 3, 4], [2, 3, 4], [1, 2, 6], [1, 4, 3], [3, 4, 3]]).slice(0, 6).map(([n, d, m]) => ({ n, d, m, kind: 'bar' })); ctx.goal(6);
    const cs = cards(ctx, (svg, cx, cy, i) => { const s = sh[i], m = s.m || 1, shp = shapeSVG(s.kind, 0, s.d * m, cx, cy - 50, 250, { toggle: true, color: PAL[i] }); s.want = s.n * m; svg.append(shp.g, fracG(cx, cy + 92, s.n, s.d, 44)); return { s, shp }; });
    window.__dbg = { cs };
    ctx.status(lv < 4 ? 'Tap the parts to colour them in. Tap again to rub out. Then press Check.' : 'The shape is cut into smaller parts. Colour the same amount as the fraction. Then press Check.');
    ctx.setCheck(() => { let ok = 0; cs.forEach(c => { const g = c.shp.count() === c.s.want; if (g) ok++; if (c.shp.count()) mark(c.bg, g); }); ctx.grade(ok, 6 - ok); ok === 6 ? ctx.win() : toast(`${ok} of 6 right.`, ok > 0); });
  }
});
register({
  id: 'f_cmp', name: 'Compare', icon: 'f_cmp', group: 'Fractions', sub: 'fractions', levels: flevels('Different bottoms, no pictures'),
  start(ctx) {
    const lv = flv(ctx), dens = DEN[lv], prs = [], NP = PHONE ? 3 : 6, cols = PHONE ? 1 : 2, pics = lv < 4; ctx.goal(NP);
    while (prs.length < NP) {
      let a, b;
      if (lv === 0) { const d = pick(dens); if (Math.random() < 0.5) { a = [1, d]; b = [1, pick(dens.filter(x => x !== d))]; } else { a = [RI(1, d - 1), d]; b = [RI(1, d - 1), d]; } }
      else { const d1 = pick(dens), d2 = pick(dens); a = [RI(1, d1 - 1), d1]; b = [RI(1, d2 - 1), d2]; }
      if ((a[0] === b[0] && a[1] === b[1]) || prs.some(p => p[0] + '' === a + '' && p[1] + '' === b + '')) continue;
      if (feq(a, b) && prs.some(p => feq(p[0], p[1]))) continue;
      prs.push([a, b]);
    }
    const RH = pics ? 270 : 210, W = cols * 500, Hh = NP / cols * RH, svg = board(ctx, W, Hh), rows = [];
    prs.forEach(([a, b], i) => {
      const cx = 250 + (i % cols) * 500, cy = RH / 2 + Math.floor(i / cols) * RH, bg = sv('rect', { x: cx - 238, y: cy - RH / 2 + 13, width: 476, height: RH - 26, rx: 22, fill: i % 2 ? '#e7f5ff' : '#fff9db', stroke: '#dee2e6', 'stroke-width': 4 });
      svg.append(bg, fracG(cx - (pics ? 62 : 90), cy, a[0], a[1], pics ? 34 : 44), fracG(cx + (pics ? 62 : 90), cy, b[0], b[1], pics ? 34 : 44)); if (pics) svg.append(amountPie(cx - 160, cy - 42, 54, a[0], a[1], '#74c0fc'), amountPie(cx + 160, cy - 42, 54, b[0], b[1], '#ffa94d'), shapeSVG('bar', a[0], a[1], cx - 160, cy + 64, 130, { h: 40, color: '#74c0fc' }).g, shapeSVG('bar', b[0], b[1], cx + 160, cy + 64, 130, { h: 40, color: '#ffa94d' }).g);
      const c = sv('circle', { cx, cy, r: 30, fill: '#fff', stroke: '#7048e8', 'stroke-width': 4 }), t = sv('text', { x: cx, y: cy + 13, 'text-anchor': 'middle', 'font-size': 38, 'font-weight': 800, fill: '#5f3dc4' }), o = { v: '', a, b, bg }, g = sv('g', {}, c, t);
      o.g = g; svg.append(g); rows.push(o); tap(g, async () => { const v = await askInput('cmp', o.v); if (v == null) return; o.v = v; t.textContent = v; });
    });
    window.__dbg = { rows };
    ctx.status((pics ? 'The circles show how much each fraction is. ' : 'No pictures this time. ') + 'Tap each circle and write <, > or =. Then press Check.');
    ctx.setCheck(() => { let ok = 0; rows.forEach(o => { const d = fcmp(o.a, o.b), want = d > 0 ? '>' : d < 0 ? '<' : '=', g = o.v === want; if (g) ok++; if (o.v) mark(o.bg, g); }); ctx.grade(ok, NP - ok); ok === NP ? ctx.win() : toast(`${ok} of ${NP} right.`, ok > 0); });
  }
});
// this game always starts at eighths: with only halves, thirds and quarters there are too few different pieces to fill a board
const WHOLEL = ['Up to eighths', 'Up to tenths', 'Up to twelfths', 'Twelfths, more pairs', 'Mixed pieces'];
register({
  id: 'f_whole', name: 'Make a whole', icon: 'f_whole', group: 'Fractions', sub: 'fractions', levels: { 1: WHOLEL, 2: WHOLEL.slice(1) },
  start(ctx) {
    const cols = PHONE ? 4 : 6, rows = PHONE ? 6 : 4, lv = flv(ctx), dens = DEN[Math.min(lv + 1, 3)].filter(d => d !== 9), np = lv === 3 ? 8 : 6, K = (r, c) => r * cols + c, mixed = lv >= 4; ctx.goal(np);
    // neighbours touch sideways, up and down, or corner to corner
    const nb = k => { const r = Math.floor(k / cols), c = k % cols, o = []; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const rr = r + dr, cc = c + dc; if ((dr || dc) && rr >= 0 && rr < rows && cc >= 0 && cc < cols) o.push(rr * cols + cc); } return o; };
    let v, pairs;
    for (let at = 0; at < 500; at++) {
      v = new Array(cols * rows).fill(null); pairs = []; let t = 0;
      while (pairs.length < np && t++ < 400) {
        const a = RI(0, cols * rows - 1), b = pick(nb(a)); if (v[a] || v[b]) continue; const d = pick(dens), n = RI(1, d - 1); v[a] = mixed ? reduce([n, d]) : [n, d]; v[b] = [d - n, d];
        if (nb(a).some(z => z !== b && v[z] && fsum1(v[a], v[z])) || nb(b).some(z => z !== a && v[z] && fsum1(v[b], v[z]))) { v[a] = v[b] = null; continue; }
        pairs.push([a, b]);
      }
      if (pairs.length < np) continue; let ok = true;
      for (let q = 0; q < v.length && ok; q++) { if (v[q]) continue; let done = false; for (let j = 0; j < 60 && !done; j++) { const d = pick(dens), x = [RI(1, d - 1), d]; if (nb(q).every(z => !v[z] || !fsum1(x, v[z]))) { v[q] = x; done = true; } } ok = done; }
      if (!ok) continue; let cnt = 0; for (let a = 0; a < v.length; a++) for (const b of nb(a)) if (a < b && fsum1(v[a], v[b])) cnt++;
      if (cnt === np) break; v = null;
    }
    if (!v) return ctx.restart();
    const SX = 150, SY = 140, W = cols * SX + 40, Hh = rows * SY + 40, svg = board(ctx, W, Hh), gL = sv('g'), gC = sv('g'); svg.append(gL, gC);
    const xy = k => [20 + SX / 2 + (k % cols) * SX, 20 + SY / 2 + Math.floor(k / cols) * SY], circ = [], used = new Set(); let sel = [], found = 0, busy = false;
    const show = () => ctx.status(`Found ${found} of ${np} pairs.  Tap two fractions that touch and add up to a whole. They can touch sideways, up and down, or corner to corner.`); window.__dbg = { pairs, gC };
    const paint = () => circ.forEach((c, k) => c.setAttribute('fill', sel.includes(k) ? '#ffec99' : '#fff'));
    v.forEach((f, k) => {
      const [x, y] = xy(k), c = sv('circle', { cx: x, cy: y, r: 46, fill: '#fff', stroke: '#ced4da', 'stroke-width': 3 }), g = sv('g', {}, c, fracG(x, y, f[0], f[1], 32)); circ.push(c); gC.append(g);
      tap(g, () => {
        if (busy || used.has(k)) return; if (sel.includes(k)) sel = []; else sel.push(k); paint(); if (sel.length < 2) return;
        const [a, b] = sel;
        if (nb(a).includes(b) && fsum1(v[a], v[b])) {
          // circles are 46 wide and the band 53: a corner-to-corner band then passes between the other two circles of the square without touching them
          const col = PAL[found % PAL.length], [x1, y1] = xy(a), [x2, y2] = xy(b); used.add(a); used.add(b); found++;
          gL.append(sv('line', { x1, y1, x2, y2, stroke: col, 'stroke-width': 106, 'stroke-linecap': 'round' }), sv('line', { class: 'fade', x1, y1, x2, y2, stroke: '#fff', 'stroke-opacity': .55, 'stroke-width': 93, 'stroke-linecap': 'round' }));
          ctx.earn(1); sel = []; paint(); show(); toast(pick(CHEERS)); if (found === np) ctx.win('All the wholes!');
        } else { ctx.miss(); busy = true; shakeEl(svg); toast(nb(a).includes(b) ? 'Those do not make a whole.' : 'They must touch each other.', false); ctx.after(() => { sel = []; busy = false; paint(); }, 450); }
      });
    });
    show();
  }
});
// level names say what is really on the board: adding needs at least thirds, and a board needs more than thirds and quarters to be worth playing
const FTRIL = ['Thirds to eighths', 'Up to tenths', 'Up to twelfths', 'Twelfths, five triangles', 'Different bottoms'];
register({
  id: 'f_tri', name: 'Fraction triangles', icon: 'f_tri', group: 'Fractions', sub: 'fractions', levels: { 1: FTRIL, 2: FTRIL.slice(1) },
  start(ctx) {
    const lv = flv(ctx), dens = DEN[Math.min(lv + 1, 3)].filter(d => d >= 3), mixed = lv >= 4, ok3 = v => fadd(v[0], v[1], v[2]) || fadd(v[0], v[2], v[1]) || fadd(v[1], v[2], v[0]);
    const L = plantLattice(PHONE ? 4 : 6, PHONE ? 6 : 4, lv === 3 ? 5 : 4, () => { const d = pick(dens), s = RI(2, d - 1), a = RI(1, s - 1); return mixed ? [reduce([a, d]), reduce([s - a, d]), [s, d]] : [[a, d], [s - a, d], [s, d]]; }, () => { const d = pick(dens), f = [RI(1, d - 1), d]; return mixed && Math.random() < .5 ? reduce(f) : f; }, ok3);
    if (!L) return ctx.restart();
    triangleUI(ctx, L, (x, y, v) => fracG(x, y, v[0], v[1], 28), 'fractions where two add up to the third');
  }
});
const FEQL = ['Halves, thirds and quarters', 'With fifths and sixths', 'More fifths and sixths', 'Bigger numbers', 'No pictures'];
register({
  id: 'f_equal', name: 'Find equals', icon: 'f_equal', group: 'Fractions', sub: 'fractions', levels: { 1: FEQL, 2: FEQL.slice(1) },
  start(ctx) {
    const lv = flv(ctx), pics = lv < 4, base = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]].concat(lv ? [[1, 5], [2, 5], [3, 5], [1, 6], [5, 6]] : []).concat(lv >= 2 ? [[4, 5], [3, 6]] : []); ctx.goal(5);
    let Lf, Rt, order;
    do { Lf = sample(base, 5); Rt = Lf.map(([n, d]) => { const m = pick((lv >= 3 ? [3, 4, 5, 6] : [2, 3, 4]).filter(m => d * m <= (lv >= 3 ? 24 : 12))); return [n * m, d * m]; }); order = shuffle([0, 1, 2, 3, 4]); } while (order.some((o, i) => o === i));
    const W = PHONE ? 640 : 1000, Hh = 640, svg = board(ctx, W, Hh), gL = sv('g'); svg.append(gL);
    const CL = PHONE ? 160 : 230, CR = PHONE ? 480 : 770, HW = PHONE ? 150 : 215, BW = PHONE ? 150 : 250, BO = PHONE ? 60 : 70, FO = PHONE ? 105 : 150;
    const y = i => 80 + i * 120, left = [], right = [], COL = '#74c0fc'; let sel = -1, found = 0, drag = null;
    const mk = (f, i, isL) => {
      const cx = isL ? CL : CR, bx = isL ? cx - BO : cx + BO, bg = sv('rect', { x: cx - HW, y: y(i) - 50, width: 2 * HW, height: 100, rx: 20, fill: '#fff', stroke: '#ced4da', 'stroke-width': 4 });
      // the same colour on both sides, so that only the amount differs
      const g = pics ? sv('g', {}, bg, shapeSVG('bar', f[0], f[1], bx, y(i), BW, { h: 46, color: COL }).g, fracG(isL ? cx + FO : cx - FO, y(i), f[0], f[1], 32)) : sv('g', {}, bg, fracG(cx, y(i), f[0], f[1], 36));
      g.style.cursor = 'pointer'; svg.append(g); (isL ? left : right).push({ f, bg, done: false, i, g, isL, cx, bx, by: y(i) });
    };
    const attempt = (l, o) => {
      if (feq(l.f, o.f)) {
        const col = PAL[found % PAL.length]; found++; l.done = o.done = true; [l, o].forEach(z => { z.bg.setAttribute('stroke', col); z.bg.setAttribute('fill', '#fff'); z.bg.setAttribute('stroke-width', 8); });
        gL.append(sv('line', { class: 'fade', x1: CL + HW, y1: l.by, x2: CR - HW, y2: o.by, stroke: col, 'stroke-width': 10, 'stroke-linecap': 'round' })); sel = -1; ctx.earn(1); toast(pick(CHEERS));
        ctx.status(`Matched ${found} of 5.`); if (found === 5) ctx.win('All matched!');
      } else { ctx.miss(); shakeEl(svg); toast(pics ? 'Not the same amount. Lay one over the other and look.' : 'Not the same amount.', false); }
    };
    const paintSel = () => left.concat(right).forEach(z => { if (!z.done) { z.bg.setAttribute('fill', z.isL && z.i === sel ? '#ffec99' : '#fff'); z.bg.setAttribute('stroke', '#ced4da'); } });
    const tapOn = o => { if (o.isL) { sel = o.i; return paintSel(); } if (sel < 0) return toast('Drag it across, or tap one on the left first.', false); attempt(left[sel], o); paintSel(); };
    const at = (p, list) => list.find(o => !o.done && Math.abs(p.y - o.by) < 56 && Math.abs(p.x - o.cx) < HW);
    const endDrag = () => { if (drag && drag.ghost) drag.ghost.remove(); if (drag && drag.line) drag.line.remove(); drag = null; paintSel(); };
    // drag a fraction across and it lies exactly on top of the other one, so the two shaded lengths can be compared; letting go there is the answer
    svg.addEventListener('pointerdown', e => { const p = svgPt(svg, e), o = at(p, left.concat(right)); if (!o) return; e.preventDefault(); drag = { o, p0: p, moved: false, ghost: null }; try { svg.setPointerCapture(e.pointerId); } catch (x) { } });
    svg.addEventListener('pointermove', e => {
      if (!drag) return; const p = svgPt(svg, e); if (!drag.moved && Math.hypot(p.x - drag.p0.x, p.y - drag.p0.y) < 14) return; drag.moved = true;
      if (!drag.ghost) {
        if (pics) { const sh = shapeSVG('bar', drag.o.f[0], drag.o.f[1], 0, 0, BW, { h: 46, color: COL }); sh.parts.forEach(n => { n.setAttribute('stroke', '#5f3dc4'); n.setAttribute('stroke-width', 5); if (n.getAttribute('fill') === '#fff') n.setAttribute('fill', 'none'); else n.setAttribute('fill-opacity', .6); }); drag.ghost = sh.g; }
        else drag.ghost = sv('g', {}, sv('rect', { x: -52, y: -46, width: 104, height: 92, rx: 16, fill: '#f3f0ff', stroke: '#5f3dc4', 'stroke-width': 5 }), fracG(0, 0, drag.o.f[0], drag.o.f[1], 34, '#5f3dc4'));
        drag.ghost.setAttribute('pointer-events', 'none'); drag.line = sv('line', { id: 'dragLine', stroke: '#7048e8', 'stroke-width': 10, 'stroke-linecap': 'round', 'stroke-dasharray': '4 18', 'pointer-events': 'none' }); gL.append(drag.line); svg.append(drag.ghost);
      }
      // the piece follows the finger with a line back to where it came from; over a card on the other side it settles exactly on top
      const over = at(p, drag.o.isL ? right : left), gx = over ? (pics ? over.bx : over.cx) : p.x, gy = over ? over.by : p.y; paintSel(); drag.o.bg.setAttribute('fill', '#ffec99'); if (over) over.bg.setAttribute('stroke', '#7048e8');
      drag.ghost.setAttribute('transform', `translate(${gx},${gy})`); const x1 = drag.o.cx + (drag.o.isL ? HW : -HW); drag.line.setAttribute('x1', x1); drag.line.setAttribute('y1', drag.o.by); drag.line.setAttribute('x2', over ? over.cx + (over.isL ? HW : -HW) : gx); drag.line.setAttribute('y2', gy);
    });
    svg.addEventListener('pointerup', e => { if (!drag) return; const d = drag, p = svgPt(svg, e); endDrag(); if (!d.moved) return tapOn(d.o); const over = at(p, d.o.isL ? right : left); if (over) attempt(d.o.isL ? d.o : over, d.o.isL ? over : d.o); });
    svg.addEventListener('pointercancel', endDrag);
    Lf.forEach((f, i) => mk(f, i, true)); order.forEach((o, i) => mk(Rt[o], i, false)); window.__dbg = { left, right };
    ctx.status(pics ? 'Drag a fraction across and lay it on the one that is the same amount. Let go to match.' : 'Drag a fraction across to the one that is the same amount. Let go to match.');
  }
});
// Path is about telling which fraction is bigger when the bottom numbers differ, so it is for ages 8 and up.
// The first two levels shade each circle by its amount; after that the child has to reason it out.
const PATHL = [{ n: 'Different bottoms, shaded', d: [12], shade: 1 }, { n: 'More bottoms, shaded', d: [12, 18, 24], shade: 1 }, { n: 'No shading', d: [12] }, { n: 'No shading, more bottoms', d: [12, 18, 24] }, { n: 'Past one whole', d: [6, 12], past: 1 }];
register({
  id: 'f_path', name: 'Path', icon: 'f_path', group: 'Fractions', sub: 'fractions', minAge: 8, levels: PATHL.map(x => x.n),
  start(ctx) {
    const cols = PHONE ? 4 : 5, rows = PHONE ? 5 : 4, lv = ctx.level, P = PATHL[lv], d = pick(P.d), top = P.past ? 2 * d : d, mixed = true, K = (r, c) => r * cols + c, moves = shuffle(('R'.repeat(cols - 1) + 'D'.repeat(rows - 1)).split('')), path = [0]; let r = 0, c = 0;
    for (const m of moves) { if (m === 'R') c++; else r++; path.push(K(r, c)); }
    const nums = sample([...Array(top - 1).keys()].map(x => x + 1), path.length - 1).sort((a, b) => a - b).concat(top), v = new Array(cols * rows).fill(0);
    path.forEach((k, i) => v[k] = nums[i]);
    const fw = k => { const o = []; if (k % cols < cols - 1) o.push(k + 1); if (k + cols < cols * rows) o.push(k + cols); return o; };
    path.forEach(k => fw(k).forEach(z => { if (!v[z]) v[z] = RI(1, v[k]); })); for (let k = 0; k < v.length; k++) if (!v[k]) v[k] = RI(1, top - 1);
    const SX = 170, SY = 150, W = cols * SX + 40, Hh = rows * SY + 60, svg = board(ctx, W, Hh), xy = k => [20 + SX / 2 + (k % cols) * SX, 40 + SY / 2 + Math.floor(k / cols) * SY];
    const line = sv('polyline', { fill: 'none', stroke: '#f783ac', 'stroke-width': 26, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-opacity': .7 }); svg.append(line);
    const circ = []; let my = [0], won = false;
    const paint = () => { line.setAttribute('points', my.map(k => xy(k).join(',')).join(' ')); circ.forEach((cc, k) => { cc.setAttribute('fill', my.includes(k) ? '#ffdeeb' : '#fff'); cc.setAttribute('stroke', k === my[my.length - 1] ? '#d6336c' : '#ced4da'); }); };
    v.forEach((n, k) => {
      const [x, y] = xy(k), cc = sv('circle', { cx: x, cy: y, r: 56, fill: '#fff', stroke: '#ced4da', 'stroke-width': 4 }), sh = mixed && n % d ? reduce([n, d]) : [n, d], g = sv('g', { 'data-k': k }, cc); circ.push(cc);
      if (P.shade) { const fr = n / d, a1 = -Math.PI / 2 + 2 * Math.PI * fr, R = 52; g.append(fr >= 1 ? sv('circle', { cx: x, cy: y, r: R, fill: '#ffc078', 'fill-opacity': .6 }) : sv('path', { d: `M${x} ${y}L${x} ${y - R}A${R} ${R} 0 ${fr > 0.5 ? 1 : 0} 1 ${x + R * Math.cos(a1)} ${y + R * Math.sin(a1)}Z`, fill: '#ffc078', 'fill-opacity': .6 })); }
      g.append(fracG(x, y, sh[0], sh[1], 34)); svg.append(g);
      tap(g, () => {
        if (won) return; const last = my[my.length - 1];
        if (k === last && my.length > 1) my.pop();
        else if (fw(last).includes(k) && v[k] > v[last]) my.push(k);
        else { ctx.miss(); shakeEl(svg); return toast(fw(last).includes(k) ? 'That one is not bigger.' : 'Step right or down from where you are.', false); }
        paint(); if (k === cols * rows - 1 && my.includes(k)) { won = true; ctx.earn(3); ctx.win(P.past ? 'You reached two wholes!' : 'You reached the whole!'); }
      });
    });
    svg.append(sv('text', { x: xy(0)[0], y: 24, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 800, fill: '#2f9e44', text: 'START' }), sv('text', { x: xy(cols * rows - 1)[0], y: Hh - 6, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 800, fill: '#d6336c', text: 'FINISH' }));
    window.__dbg = { path }; paint(); ctx.status(`Start at the top left. Tap the next step: right or down, but only onto a bigger fraction. ` + (P.shade ? 'The shading shows how much each one is. ' : '') + `Reach ${top}/${d}, which is ${P.past ? 'two wholes' : 'one whole'}. Tap your last step to undo.`);
  }
});

// ---- two more fraction games: a fraction of a group, and the number line
function fracRounds(ctx, N, make) {
  const page = el('div', { class: 'page kid' }); ctx.stage.append(page); ctx.goal(N); let i = 0, tries = 0;
  function next() { page.innerHTML = ''; tries = 0; let fin = false; if (i === N) return ctx.win(); ctx.status(`Question ${i + 1} of ${N}`); freshRound(ctx, page, () => make(page, i, ok => { if (fin) return; if (ok) { fin = true; if (tries === 0) ctx.earn(1); else ctx.got++; i++; toast(pick(CHEERS)); ctx.after(next, 700); } else { tries++; ctx.miss(); toast('Not quite. Try again!', false); whyHint(ctx, page, tries); } })); }
  next();
}
register({
  id: 'f_of', name: 'Part of a group', icon: 'fractions', group: 'Fractions', sub: 'fractions', levels: { 1: ['One part, with pictures', 'Several parts, with pictures', 'Numbers only'], 2: ['Several parts, with pictures', 'Numbers only', 'Bigger numbers'] },
  start(ctx) {
    const lv = flv(ctx);
    fracRounds(ctx, 6, (page, i, done) => {
      const d = pick(lv >= 3 ? [3, 4, 5, 6, 8, 10] : [2, 3, 4, 5]), k = RI(2, lv >= 3 ? 9 : 5), n = lv === 0 ? 1 : RI(1, d - 1), N = d * k, ans = n * k;
      const q = el('div', { class: 'bigq', style: 'display:flex;justify-content:center;align-items:center;gap:14px' }); const fs = sv('svg', { viewBox: '0 0 70 100', width: 60, height: 86 }); fs.append(fracG(35, 50, n, d, 36, '#5f3dc4')); q.append(fs, 'of ' + N + ' is'); const box = el('span', { class: 'eq' }, el('span', { class: 'bx in', id: 'fofBox' }, '?')); q.append(box); page.append(q);
      if (lv < 2) { const w = Math.min(520, d * 130), svg = sv('svg', { viewBox: `0 0 ${d * 110} ${k * 44 + 20}`, style: `width:${w}px;max-width:100%` }); for (let g = 0; g < d; g++) { svg.append(sv('rect', { x: g * 110 + 6, y: 4, width: 98, height: k * 44 + 12, rx: 14, fill: g < n ? '#fff3bf' : '#f8f9fa', stroke: '#ced4da', 'stroke-width': 3 })); for (let j = 0; j < k; j++) svg.append(sv('circle', { cx: g * 110 + 55, cy: 32 + j * 44, r: 15, fill: g < n ? '#f59f00' : '#adb5bd' })); } page.append(svg, el('p', { class: 'sub' }, N + ' dots shared into ' + d + ' equal groups.')); }
      ctx.why = () => `Share ${N} into ${d} equal groups: that is ${k} in each group. ${n === 1 ? 'One group' : n + ' groups'} is ${ans}.`;
      window.__ans = ans; box.firstChild.onclick = async () => { const v = await askInput('num', '', 3); if (v == null || v === '') return; box.firstChild.textContent = v; done(+v === ans); };
    });
  }
});
register({
  id: 'f_line', name: 'Number line', icon: 'fractions', group: 'Fractions', sub: 'fractions', levels: { 1: ['Halves, thirds and quarters', 'Up to eighths', 'Up to twelfths', 'Past one whole'], 2: ['Up to eighths', 'Up to twelfths', 'Past one whole'] },
  start(ctx) {
    const lv = flv(ctx);
    fracRounds(ctx, 6, (page, i, done) => {
      const d = pick([[2, 3, 4], [3, 4, 5, 6, 8], [6, 8, 10, 12], [2, 3, 4, 5, 6]][Math.min(lv, 3)]), top = lv >= 3 ? 2 : 1, n = lv >= 3 ? RI(d + 1, 2 * d - 1) : RI(1, d - 1), W = 900, x = t => 60 + t * (W - 120) / (d * top);
      ctx.why = () => `Between 0 and 1 the line is cut into ${d} equal steps. Count ${n} steps along from 0` + (n > d ? ', going past 1.' : '.');
      const q = el('div', { class: 'bigq', style: 'display:flex;justify-content:center;align-items:center;gap:14px' }, 'Tap where'); const fs = sv('svg', { viewBox: '0 0 80 100', width: 66, height: 84 }); fs.append(fracG(40, 50, n, d, 36, '#5f3dc4')); q.append(fs, 'lives.'); page.append(q);
      const svg = sv('svg', { viewBox: `0 0 ${W} 200`, style: 'width:100%;max-width:900px' }); page.append(svg); svg.append(sv('line', { x1: x(0), x2: x(d * top), y1: 90, y2: 90, stroke: '#343a40', 'stroke-width': 6, 'stroke-linecap': 'round' }));
      window.__ans = n;
      for (let t = 0; t <= d * top; t++) {
        const whole = t % d === 0; svg.append(sv('line', { x1: x(t), x2: x(t), y1: whole ? 60 : 72, y2: whole ? 120 : 108, stroke: '#343a40', 'stroke-width': whole ? 6 : 4 })); if (whole) svg.append(sv('text', { x: x(t), y: 160, 'text-anchor': 'middle', 'font-size': 38, 'font-weight': 800, fill: '#343a40', text: t / d }));
        else { const hit = sv('circle', { cx: x(t), cy: 90, r: Math.min(26, (W - 120) / (d * top) / 2), fill: 'transparent', 'data-t': t }); svg.append(hit); tap(hit, () => { const dot = sv('circle', { cx: x(t), cy: 90, r: 14, fill: t === n ? '#37b24d' : '#f03e3e', class: 'pop' }); svg.append(dot); if (t !== n) setTimeout(() => dot.remove(), 1100); done(t === n); }); }
      }
    });
  }
});
