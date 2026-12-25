'use strict';
// ================= Fraction games
const DEN = [[2, 3, 4], [3, 4, 5, 6], [4, 5, 6, 8], [6, 8, 10, 12]];
const FLV = ['Easy', 'Medium', 'Hard'];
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
  return { g, count: () => on.filter(Boolean).length };
}
function pickShape(lv) { const d = pick(DEN[lv]), n = RI(1, d - 1), kinds = ['bar']; if (d <= 8) kinds.push('pie'); if (d % 2 === 0 && d >= 4) kinds.push('grid'); return { n, d, kind: pick(kinds) }; }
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
  const o = { v: '' }, g = sv('g', {}, r, t); svg.append(g);
  tap(g, async () => { const v = await askInput(kind, o.v, max); if (v == null) return; o.v = v; t.textContent = v; });
  return o;
}
const FR = 'Fractions';
register({
  id: 'f_name', name: 'Name the fraction', emoji: '🍕', color: '#f76707', group: FR, levels: FLV, ageLevel: age => age >= 8 ? 1 : 0,
  start(ctx) {
    const sh = sixShapes(ctx.level);
    const cs = cards(ctx, (svg, cx, cy, i) => {
      const s = sh[i]; svg.append(shapeSVG(s.kind, s.n, s.d, cx, cy - 55, 250).g, sv('text', { x: cx - 62, y: cy + 110, 'text-anchor': 'middle', 'font-size': 46, 'font-weight': 800, fill: '#495057', text: '=' }));
      const a = inputBox(svg, cx + 20, cy + 68, 76, 52, 'num', 2); svg.append(sv('line', { x1: cx - 24, x2: cx + 64, y1: cy + 99, y2: cy + 99, stroke: '#343a40', 'stroke-width': 4, 'stroke-linecap': 'round' }));
      const b = inputBox(svg, cx + 20, cy + 130, 76, 52, 'num', 2); return { s, a, b };
    });
    ctx.status('Count the parts. How many are coloured, out of how many? Tap a box to write. Then press Check.');
    ctx.setCheck(() => { let ok = 0; cs.forEach(c => { const g = +c.a.v === c.s.n && +c.b.v === c.s.d && c.a.v !== ''; if (g) ok++; if (c.a.v || c.b.v) mark(c.bg, g); }); ctx.grade(ok, 6 - ok); ok === 6 ? ctx.win() : toast(`${ok} of 6 right.`, ok > 0); });
  }
});
register({
  id: 'f_shade', name: 'Shade the fraction', emoji: '🎨', color: '#e64980', group: FR, levels: FLV, ageLevel: age => age >= 8 ? 1 : 0,
  start(ctx) {
    const sh = sixShapes(ctx.level);
    const cs = cards(ctx, (svg, cx, cy, i) => { const s = sh[i], shp = shapeSVG(s.kind, 0, s.d, cx, cy - 50, 250, { toggle: true, color: PAL[i] }); svg.append(shp.g, fracG(cx, cy + 92, s.n, s.d, 44)); return { s, shp }; });
    ctx.status('Tap the parts to colour them in. Tap again to rub out. Then press Check.');
    ctx.setCheck(() => { let ok = 0; cs.forEach(c => { const g = c.shp.count() === c.s.n; if (g) ok++; if (c.shp.count()) mark(c.bg, g); }); ctx.grade(ok, 6 - ok); ok === 6 ? ctx.win() : toast(`${ok} of 6 right.`, ok > 0); });
  }
});
register({
  id: 'f_cmp', name: 'Bigger or smaller', emoji: '⚖️', color: '#1098ad', group: FR, levels: FLV, ageLevel: age => age >= 8 ? 1 : 0,
  start(ctx) {
    const dens = [2, 3, 4, 5, 6, 8], prs = [], lv = ctx.level, NP = PHONE ? 4 : 6, cols = PHONE ? 1 : 2;
    while (prs.length < NP) {
      let a, b;
      if (lv === 0) { const d = pick(dens); if (Math.random() < 0.5) { a = [1, d]; b = [1, pick(dens.filter(x => x !== d))]; } else { a = [RI(1, d - 1), d]; b = [RI(1, d - 1), d]; } }
      else { const d1 = pick(dens), d2 = pick(dens); a = [RI(1, d1 - 1), d1]; b = [RI(1, d2 - 1), d2]; }
      if ((a[0] === b[0] && a[1] === b[1]) || prs.some(p => p[0] + '' === a + '' && p[1] + '' === b + '')) continue;
      if (feq(a, b) && prs.some(p => feq(p[0], p[1]))) continue;
      prs.push([a, b]);
    }
    const W = cols * 500, Hh = NP / cols * 210, svg = board(ctx, W, Hh), rows = [];
    prs.forEach(([a, b], i) => {
      const cx = 250 + (i % cols) * 500, cy = 105 + Math.floor(i / cols) * 210, bg = sv('rect', { x: cx - 238, y: cy - 92, width: 476, height: 184, rx: 22, fill: i % 2 ? '#e7f5ff' : '#fff9db', stroke: '#dee2e6', 'stroke-width': 4 });
      svg.append(bg, shapeSVG('bar', a[0], a[1], cx - 160, cy, 130, { h: 44, color: '#74c0fc' }).g, fracG(cx - 62, cy, a[0], a[1], 34), fracG(cx + 62, cy, b[0], b[1], 34), shapeSVG('bar', b[0], b[1], cx + 160, cy, 130, { h: 44, color: '#ffa94d' }).g);
      const c = sv('circle', { cx, cy, r: 30, fill: '#fff', stroke: '#7048e8', 'stroke-width': 4 }), t = sv('text', { x: cx, y: cy + 13, 'text-anchor': 'middle', 'font-size': 38, 'font-weight': 800, fill: '#5f3dc4' }), o = { v: '', a, b, bg }, g = sv('g', {}, c, t);
      svg.append(g); rows.push(o); tap(g, async () => { const v = await askInput('cmp', o.v); if (v == null) return; o.v = v; t.textContent = v; });
    });
    ctx.status('Look at the pictures. Tap each circle and write <, > or =. Then press Check.');
    ctx.setCheck(() => { let ok = 0; rows.forEach(o => { const d = fcmp(o.a, o.b), want = d > 0 ? '>' : d < 0 ? '<' : '=', g = o.v === want; if (g) ok++; if (o.v) mark(o.bg, g); }); ctx.grade(ok, NP - ok); ok === NP ? ctx.win() : toast(`${ok} of ${NP} right.`, ok > 0); });
  }
});
register({
  id: 'f_whole', name: 'Make a whole', emoji: '🧩', color: '#2f9e44', group: FR, levels: FLV, ageLevel: age => age >= 8 ? 1 : 0,
  start(ctx) {
    const cols = PHONE ? 4 : 6, rows = PHONE ? 6 : 4, dens = DEN[ctx.level + 1], np = 6, K = (r, c) => r * cols + c;
    const nb = k => { const r = Math.floor(k / cols), c = k % cols, o = []; if (c < cols - 1) o.push(k + 1); if (r < rows - 1) o.push(k + cols); if (c > 0) o.push(k - 1); if (r > 0) o.push(k - cols); return o; };
    let v, pairs;
    for (let at = 0; at < 500; at++) {
      v = new Array(cols * rows).fill(null); pairs = []; let t = 0;
      while (pairs.length < np && t++ < 400) {
        const a = RI(0, cols * rows - 1), b = pick(nb(a)); if (v[a] || v[b]) continue; const d = pick(dens), n = RI(1, d - 1); v[a] = [n, d]; v[b] = [d - n, d];
        if (nb(a).some(z => z !== b && v[z] && fsum1(v[a], v[z])) || nb(b).some(z => z !== a && v[z] && fsum1(v[b], v[z]))) { v[a] = v[b] = null; continue; }
        pairs.push([a, b]);
      }
      if (pairs.length < np) continue; let ok = true;
      for (let q = 0; q < v.length && ok; q++) { if (v[q]) continue; let done = false; for (let j = 0; j < 60 && !done; j++) { const d = pick(dens), x = [RI(1, d - 1), d]; if (nb(q).every(z => !v[z] || !fsum1(x, v[z]))) { v[q] = x; done = true; } } ok = done; }
      if (!ok) continue; let cnt = 0; for (let a = 0; a < v.length; a++) for (const b of nb(a)) if (a < b && fsum1(v[a], v[b])) cnt++;
      if (cnt === np) break;
    }
    const SX = 150, SY = 140, W = cols * SX + 40, Hh = rows * SY + 40, svg = board(ctx, W, Hh), gL = sv('g'), gC = sv('g'); svg.append(gL, gC);
    const xy = k => [20 + SX / 2 + (k % cols) * SX, 20 + SY / 2 + Math.floor(k / cols) * SY], circ = [], used = new Set(); let sel = [], found = 0, busy = false;
    const show = () => ctx.status(`Found ${found} of ${np} pairs.  Tap two neighbours that add up to a whole.`);
    const paint = () => circ.forEach((c, k) => c.setAttribute('fill', sel.includes(k) ? '#ffec99' : '#fff'));
    v.forEach((f, k) => {
      const [x, y] = xy(k), c = sv('circle', { cx: x, cy: y, r: 52, fill: '#fff', stroke: '#ced4da', 'stroke-width': 3 }), g = sv('g', {}, c, fracG(x, y, f[0], f[1], 32)); circ.push(c); gC.append(g);
      tap(g, () => {
        if (busy || used.has(k)) return; if (sel.includes(k)) sel = []; else sel.push(k); paint(); if (sel.length < 2) return;
        const [a, b] = sel;
        if (nb(a).includes(b) && fsum1(v[a], v[b])) {
          const col = PAL[found % PAL.length], [x1, y1] = xy(a), [x2, y2] = xy(b); used.add(a); used.add(b); found++;
          gL.append(sv('rect', { class: 'fade', x: Math.min(x1, x2) - 62, y: Math.min(y1, y2) - 62, width: Math.abs(x1 - x2) + 124, height: Math.abs(y1 - y2) + 124, rx: 62, fill: col, 'fill-opacity': .3, stroke: col, 'stroke-width': 7 }));
          ctx.earn(1); sel = []; paint(); show(); toast(pick(CHEERS)); if (found === np) ctx.win('All the wholes!');
        } else { ctx.miss('Make a whole'); busy = true; shakeEl(svg); toast(nb(a).includes(b) ? 'Those do not make a whole.' : 'They must be next to each other.', false); setTimeout(() => { sel = []; busy = false; paint(); }, 450); }
      });
    });
    show();
  }
});
register({
  id: 'f_tri', name: 'Fraction Triangles', emoji: '🔻', color: '#ae3ec9', group: FR, levels: FLV, ageLevel: age => age >= 8 ? 1 : 0,
  start(ctx) {
    const dens = DEN[ctx.level + 1].filter(d => d >= 3), ok3 = v => fadd(v[0], v[1], v[2]) || fadd(v[0], v[2], v[1]) || fadd(v[1], v[2], v[0]);
    const L = plantLattice(PHONE ? 4 : 6, PHONE ? 6 : 4, 4, () => { const d = pick(dens), s = RI(2, d - 1), a = RI(1, s - 1); return [[a, d], [s - a, d], [s, d]]; }, () => { const d = pick(dens); return [RI(1, d - 1), d]; }, ok3);
    if (!L) return ctx.restart();
    triangleUI(ctx, L, (x, y, v) => fracG(x, y, v[0], v[1], 28), 'fractions where two add up to the third');
  }
});
register({
  id: 'f_equal', name: 'Equal fractions', emoji: '🟰', color: '#3b5bdb', group: FR, levels: FLV, ageLevel: age => age >= 8 ? 1 : 0,
  start(ctx) {
    const base = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]].concat(ctx.level ? [[1, 5], [2, 5], [3, 5], [1, 6], [5, 6]] : []);
    let Lf, Rt, order;
    do { Lf = sample(base, 5); Rt = Lf.map(([n, d]) => { const m = pick([2, 3, 4].filter(m => d * m <= 12)); return [n * m, d * m]; }); order = shuffle([0, 1, 2, 3, 4]); } while (order.some((o, i) => o === i));
    const W = PHONE ? 640 : 1000, Hh = 640, svg = board(ctx, W, Hh), gL = sv('g'); svg.append(gL);
    const CL = PHONE ? 160 : 230, CR = PHONE ? 480 : 770, HW = PHONE ? 150 : 215, BW = PHONE ? 150 : 250, BO = PHONE ? 60 : 70, FO = PHONE ? 105 : 150;
    const y = i => 80 + i * 120, left = [], right = []; let sel = -1, found = 0;
    const mk = (f, i, isL) => {
      const cx = isL ? CL : CR, bg = sv('rect', { x: cx - HW, y: y(i) - 50, width: 2 * HW, height: 100, rx: 20, fill: '#fff', stroke: '#ced4da', 'stroke-width': 4 });
      const g = sv('g', {}, bg, shapeSVG('bar', f[0], f[1], isL ? cx - BO : cx + BO, y(i), BW, { h: 46, color: isL ? '#74c0fc' : '#ffa94d' }).g, fracG(isL ? cx + FO : cx - FO, y(i), f[0], f[1], 32));
      svg.append(g); const o = { f, bg, done: false, i }; (isL ? left : right).push(o);
      tap(g, () => {
        if (o.done) return;
        if (isL) { sel = i; left.forEach(l => l.bg.setAttribute('fill', l.i === sel && !l.done ? '#ffec99' : '#fff')); return; }
        if (sel < 0) return toast('Tap one on the left first.', false);
        const l = left[sel];
        if (feq(l.f, o.f)) {
          const col = PAL[found % PAL.length]; found++; l.done = o.done = true; [l, o].forEach(z => { z.bg.setAttribute('stroke', col); z.bg.setAttribute('fill', '#fff'); z.bg.setAttribute('stroke-width', 8); });
          gL.append(sv('line', { class: 'fade', x1: CL + HW, y1: y(l.i), x2: CR - HW, y2: y(o.i), stroke: col, 'stroke-width': 10, 'stroke-linecap': 'round' })); sel = -1; ctx.earn(1); toast(pick(CHEERS));
          ctx.status(`Matched ${found} of 5.`); if (found === 5) ctx.win('All matched!');
        } else { ctx.miss('Equal fractions'); shakeEl(svg); toast('Not the same amount. Look at the pictures.', false); }
      });
    };
    Lf.forEach((f, i) => mk(f, i, true)); order.forEach((o, i) => mk(Rt[o], i, false));
    ctx.status('Tap a fraction on the left, then the one on the right that is the same amount.');
  }
});
register({
  id: 'f_path', name: 'Fraction path', emoji: '🐾', color: '#d6336c', group: FR, levels: FLV, ageLevel: age => age >= 8 ? 1 : 0,
  start(ctx) {
    const cols = PHONE ? 4 : 5, rows = PHONE ? 5 : 4, d = [8, 10, 12][ctx.level], K = (r, c) => r * cols + c, moves = shuffle(('R'.repeat(cols - 1) + 'D'.repeat(rows - 1)).split('')), path = [0]; let r = 0, c = 0;
    for (const m of moves) { if (m === 'R') c++; else r++; path.push(K(r, c)); }
    const nums = sample([...Array(d - 1).keys()].map(x => x + 1), path.length - 1).sort((a, b) => a - b).concat(d), v = new Array(cols * rows).fill(0);
    path.forEach((k, i) => v[k] = nums[i]);
    const fw = k => { const o = []; if (k % cols < cols - 1) o.push(k + 1); if (k + cols < cols * rows) o.push(k + cols); return o; };
    path.forEach(k => fw(k).forEach(z => { if (!v[z]) v[z] = RI(1, v[k]); })); for (let k = 0; k < v.length; k++) if (!v[k]) v[k] = RI(1, d - 1);
    const SX = 170, SY = 150, W = cols * SX + 40, Hh = rows * SY + 60, svg = board(ctx, W, Hh), xy = k => [20 + SX / 2 + (k % cols) * SX, 40 + SY / 2 + Math.floor(k / cols) * SY];
    const line = sv('polyline', { fill: 'none', stroke: '#f783ac', 'stroke-width': 26, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-opacity': .7 }); svg.append(line);
    const circ = []; let my = [0], won = false;
    const paint = () => { line.setAttribute('points', my.map(k => xy(k).join(',')).join(' ')); circ.forEach((cc, k) => { cc.setAttribute('fill', my.includes(k) ? '#ffdeeb' : '#fff'); cc.setAttribute('stroke', k === my[my.length - 1] ? '#d6336c' : '#ced4da'); }); };
    v.forEach((n, k) => {
      const [x, y] = xy(k), cc = sv('circle', { cx: x, cy: y, r: 56, fill: '#fff', stroke: '#ced4da', 'stroke-width': 4 }), g = sv('g', {}, cc, fracG(x, y, n, d, 34)); circ.push(cc); svg.append(g);
      tap(g, () => {
        if (won) return; const last = my[my.length - 1];
        if (k === last && my.length > 1) my.pop();
        else if (fw(last).includes(k) && v[k] > v[last]) my.push(k);
        else { ctx.miss('Fraction path'); shakeEl(svg); return toast(fw(last).includes(k) ? 'That one is not bigger.' : 'Step right or down from where you are.', false); }
        paint(); if (k === cols * rows - 1 && my.includes(k)) { won = true; ctx.earn(3); ctx.win('You reached the whole!'); }
      });
    });
    svg.append(sv('text', { x: xy(0)[0], y: 24, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 800, fill: '#2f9e44', text: 'START' }), sv('text', { x: xy(cols * rows - 1)[0], y: Hh - 6, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 800, fill: '#d6336c', text: 'FINISH' }));
    paint(); ctx.status(`Start at the top left. Tap the next step: right or down, but only onto a bigger fraction. Reach ${d}/${d}. Tap your last step to undo.`);
  }
});
