'use strict';
// ================= Dots and Boxes (two players, one iPad)
register({
  id: 'dots', name: 'Dots and Boxes', emoji: '🟦', color: '#1c7ed6', group: 'Fun games', fun: true, levels: ['4 × 4', '6 × 6', '8 × 8', '9 × 12', 'Chaos 8 × 8', 'Chaos 9 × 12'],
  start(ctx) {
    const big = ctx.level === 3 || ctx.level === 5, chaos = ctx.level >= 4, land = window.innerWidth > window.innerHeight, n0 = [4, 6, 8, 0, 8, 0][ctx.level];
    const C = big ? (land ? 12 : 9) : n0, Rr = big ? (land ? 9 : 12) : n0, S = 90, P = 50, W = C * S + 2 * P, Hh = Rr * S + 2 * P;
    const svg = board(ctx, W, Hh), COL = ['#1c7ed6', '#f76707'], NAME = ['Blue', 'Orange'];
    const H = [], V = [], own = [], score = [0, 0]; let turn = 0, left = Rr * C;
    for (let r = 0; r <= Rr; r++) { H.push(new Array(C).fill(0)); V.push(new Array(C + 1).fill(0)); own.push(new Array(C).fill(-1)); }
    const sides = (r, c) => (H[r][c] ? 1 : 0) + (H[r + 1][c] ? 1 : 0) + (V[r][c] ? 1 : 0) + (V[r][c + 1] ? 1 : 0);
    const gBox = sv('g'), gLine = sv('g'), gHit = sv('g'), gDot = sv('g'); svg.append(gBox, gLine, gHit, gDot);
    const boxEl = [];
    for (let r = 0; r < Rr; r++) { boxEl.push([]); for (let c = 0; c < C; c++) { const b = sv('rect', { x: P + c * S + 5, y: P + r * S + 5, width: S - 10, height: S - 10, rx: 12, fill: 'transparent' }); gBox.append(b); boxEl[r].push(b); } }
    const edges = [];
    function addEdge(type, r, c) {
      const x1 = P + c * S, y1 = P + r * S, x2 = type === 'h' ? x1 + S : x1, y2 = type === 'h' ? y1 : y1 + S;
      const line = sv('line', { x1, y1, x2, y2, stroke: '#dee2e6', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-dasharray': '2 10' });
      const hit = sv('line', { x1, y1, x2, y2, stroke: 'transparent', 'stroke-width': 34, 'stroke-linecap': 'round' });
      const e = { type, r, c, line }; edges.push(e); gLine.append(line); gHit.append(hit);
      tap(hit, () => play(e, turn));
    }
    for (let r = 0; r <= Rr; r++) for (let c = 0; c < C; c++) addEdge('h', r, c);
    for (let r = 0; r < Rr; r++) for (let c = 0; c <= C; c++) addEdge('v', r, c);
    for (let r = 0; r <= Rr; r++) for (let c = 0; c <= C; c++) gDot.append(sv('circle', { cx: P + c * S, cy: P + r * S, r: 8, fill: '#343a40' }));
    const taken = e => e.type === 'h' ? H[e.r][e.c] : V[e.r][e.c];
    const boxesOf = e => (e.type === 'h' ? [[e.r - 1, e.c], [e.r, e.c]] : [[e.r, e.c - 1], [e.r, e.c]]).filter(([r, c]) => r >= 0 && c >= 0 && r < Rr && c < C);
    function setEdge(e, color) { if (e.type === 'h') H[e.r][e.c] = 1; else V[e.r][e.c] = 1; e.line.setAttribute('stroke', color); e.line.setAttribute('stroke-width', 9); e.line.removeAttribute('stroke-dasharray'); }
    function play(e, who) {
      if (taken(e) || left === 0) return;
      setEdge(e, COL[who]); let got = 0;
      for (const [r, c] of boxesOf(e)) if (own[r][c] < 0 && sides(r, c) === 4) { own[r][c] = who; score[who]++; left--; got++; boxEl[r][c].setAttribute('fill', COL[who]); boxEl[r][c].setAttribute('fill-opacity', .45); boxEl[r][c].classList.add('pop'); }
      if (!got) turn = 1 - turn;
      show();
      if (left === 0) ctx.win(score[0] === score[1] ? 'A draw!' : NAME[score[0] > score[1] ? 0 : 1] + ' wins!');
    }
    function show() {
      const chip = i => el('span', { style: `background:${COL[i]};color:#fff;border-radius:999px;padding:4px 14px;${turn === i && left ? 'outline:4px solid #ffd43b' : 'opacity:.75'}` }, `${NAME[i]}: ${score[i]}`);
      ctx.status([chip(0), chip(1), left ? `${NAME[turn]}'s turn` : 'Game over!']);
    }
    if (chaos) {
      const target = Math.round(edges.length * 0.3); let k = 0;
      for (const e of shuffle(edges.slice())) { if (k >= target) break; if (boxesOf(e).every(([r, c]) => sides(r, c) < 3)) { setEdge(e, '#868e96'); k++; } }
    }
    show();
  }
});

// ================= Labyrinth
register({
  id: 'maze', name: 'Labyrinth', emoji: '🌀', color: '#0ca678', group: 'Fun games', fun: true, levels: ['Small', 'Medium', 'Big', 'Huge'],
  start(ctx) {
    const n = [8, 12, 17, 24][ctx.level], S = 760 / n, P = 60, W = 760 + 2 * P;
    const svg = board(ctx, W, W), K = (r, c) => r * n + c, open = new Map(), seen = new Set();
    for (let i = 0; i < n * n; i++) open.set(i, new Set());
    const nbs = k => { const r = Math.floor(k / n), c = k % n, o = []; if (c < n - 1) o.push(k + 1); if (r < n - 1) o.push(k + n); if (c > 0) o.push(k - 1); if (r > 0) o.push(k - n); return o; };
    const act = [RI(0, n * n - 1)]; seen.add(act[0]);
    while (act.length) {
      const i = Math.random() < 0.55 ? act.length - 1 : RI(0, act.length - 1), k = act[i], f = nbs(k).filter(x => !seen.has(x));
      if (!f.length) { act[i] = act[act.length - 1]; act.pop(); continue; }
      const m = pick(f); open.get(k).add(m); open.get(m).add(k); seen.add(m); act.push(m);
    }
    const ein = RI(0, n - 1), eout = RI(0, n - 1), start = K(0, ein), goal = K(n - 1, eout);
    let d = '';
    const X = c => P + c * S, Y = r => P + r * S;
    for (let c = 0; c < n; c++) { if (c !== ein) d += `M${X(c)} ${Y(0)}H${X(c + 1)}`; if (c !== eout) d += `M${X(c)} ${Y(n)}H${X(c + 1)}`; }
    for (let r = 0; r < n; r++) {
      d += `M${X(0)} ${Y(r)}V${Y(r + 1)}M${X(n)} ${Y(r)}V${Y(r + 1)}`;
      for (let c = 0; c < n; c++) {
        if (c < n - 1 && !open.get(K(r, c)).has(K(r, c + 1))) d += `M${X(c + 1)} ${Y(r)}V${Y(r + 1)}`;
        if (r < n - 1 && !open.get(K(r, c)).has(K(r + 1, c))) d += `M${X(c)} ${Y(r + 1)}H${X(c + 1)}`;
      }
    }
    const trail = sv('polyline', { fill: 'none', stroke: '#fd7e14', 'stroke-width': Math.max(6, S * 0.36), 'stroke-linecap': 'round', 'stroke-linejoin': 'round', points: '' });
    const head = sv('circle', { r: Math.max(7, S * 0.3), fill: '#e8590c' });
    svg.append(sv('text', { x: X(ein) + S / 2, y: P - 14, 'text-anchor': 'middle', 'font-size': 34, text: '🟢' }), sv('text', { x: X(eout) + S / 2, y: Y(n) + 44, 'text-anchor': 'middle', 'font-size': 38, text: '⭐' }),
      trail, head, sv('path', { d, stroke: '#343a40', 'stroke-width': Math.max(3, S * 0.09), 'stroke-linecap': 'round', fill: 'none' }));
    let path = [start], down = false, won = false;
    const ctr = k => [X(k % n) + S / 2, Y(Math.floor(k / n)) + S / 2];
    function draw() { trail.setAttribute('points', [[X(ein) + S / 2, P - 6], ...path.map(ctr)].map(p => p.join(',')).join(' ')); const [x, y] = ctr(path[path.length - 1]); head.setAttribute('cx', x); head.setAttribute('cy', y); }
    function step(k) {
      const last = path[path.length - 1]; if (k === last || won) return;
      if (path.length > 1 && k === path[path.length - 2]) path.pop();
      else if (open.get(last).has(k) && !path.includes(k)) path.push(k);
      else return;
      draw();
      if (k === goal) { won = true; ctx.win('You escaped!'); ctx.status('🎉 You found the way out!'); }
    }
    function at(e) { const p = svgPt(svg, e), c = Math.floor((p.x - P) / S), r = Math.floor((p.y - P) / S); if (r < 0 || c < 0 || r >= n || c >= n) return; step(K(r, c)); }
    svg.addEventListener('pointerdown', e => { e.preventDefault(); down = true; at(e); });
    svg.addEventListener('pointermove', e => { if (!down) return; (e.getCoalescedEvents ? e.getCoalescedEvents() : [e]).forEach(at); });
    window.addEventListener('pointerup', () => down = false);
    draw(); ctx.status('Drag your finger from the green dot to the star. Go back along your path to undo.');
  }
});

// ================= Boggle (English / Spanish)
const stripAcc = s => s.toLowerCase().replace(/ñ/g, '\u0001').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u0001/g, 'ñ');
const BOG = {};
function bogData(lang) {
  if (BOG[lang]) return BOG[lang];
  const kid = [...new Set(WORDS[lang].kid.map(stripAcc))].filter(w => w.length >= 3 && w.length <= 7);
  const all = new Set(WORDS[lang].all.map(stripAcc)); kid.forEach(w => all.add(w));
  const pre = new Set(); kid.forEach(w => { for (let i = 1; i <= w.length; i++) pre.add(w.slice(0, i)); });
  return BOG[lang] = { kid, kidSet: new Set(kid), all, pre };
}
const FILL = { en: 'eeeeeeaaaaaiiiioooottttnnnnsssrrrrhhlllddccuummppgbfyw', es: 'aaaaaaeeeeeeoooosssrrrrnnniiillddtttuuccmmppbgv' };
function boggleGame(lang) {
  const T = lang === 'en' ? { name: 'Boggle', min: '3 letters or more!', dup: 'Already found!', no: 'Not in my word list', found: 'Words found', hide: 'easy words are hiding here', tip: 'Drag across letters that touch. Or tap them one by one, then press Check.' }
    : { name: 'Boggle Español', min: '¡3 letras o más!', dup: '¡Ya la tienes!', no: 'No está en mi lista', found: 'Palabras', hide: 'palabras fáciles se esconden aquí', tip: 'Arrastra el dedo por letras que se tocan. O tócalas una a una y pulsa Check.' };
  return {
    id: 'boggle_' + lang, name: T.name, emoji: lang === 'en' ? '🔤' : '🇪🇸', color: lang === 'en' ? '#e64980' : '#e8590c', group: 'Words', rates: [1],
    start(ctx) {
      const D = bogData(lang), N = 5, g = new Array(25).fill(null), DIRS = [[0, 1], [1, 0], [1, 1], [-1, 1]];
      let placed = 0, guard = 0;
      while (placed < 5 && guard++ < 4000) {
        const w = pick(D.kid); if (w.length < 3 || w.length > 6) continue;
        let r = RI(0, 4), c = RI(0, 4); const d1 = pick(DIRS), d2 = pick(DIRS.filter(x => x !== d1)), bend = w.length >= 4 && Math.random() < 0.5 ? RI(2, w.length - 1) : 99, cells = [r * N + c]; let ok = true;
        for (let k = 1; k < w.length; k++) { const d = k >= bend ? d2 : d1; r += d[0]; c += d[1]; if (r < 0 || c < 0 || r >= N || c >= N || cells.includes(r * N + c)) { ok = false; break; } cells.push(r * N + c); }
        if (!ok || cells.some((q, k) => g[q] && g[q] !== w[k])) continue;
        cells.forEach((q, k) => g[q] = w[k]); placed++;
      }
      for (let i = 0; i < 25; i++) if (!g[i]) g[i] = pick(FILL[lang]);
      const adj = (a, b) => a !== b && Math.abs(Math.floor(a / N) - Math.floor(b / N)) <= 1 && Math.abs(a % N - b % N) <= 1;
      const hidden = new Set();
      (function solve() { const dfs = (i, s, used) => { if (!D.pre.has(s)) return; if (D.kidSet.has(s)) hidden.add(s); for (let j = 0; j < 25; j++) if (!used.includes(j) && adj(i, j)) dfs(j, s + g[j], used.concat(j)); }; for (let i = 0; i < 25; i++) dfs(i, g[i], [i]); })();
      const S = 130, P = 20, W = N * S + 2 * P, wrap = el('div', { class: 'split' }), left = el('div', { class: 'left' }), right = el('div', { class: 'right' });
      ctx.stage.append(wrap); wrap.append(left, right);
      const svg = sv('svg', { class: 'board', viewBox: `0 0 ${W} ${W}` }); left.append(svg);
      const line = sv('polyline', { fill: 'none', stroke: '#7048e8', 'stroke-width': 18, 'stroke-opacity': .35, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      const tiles = [], ctr = i => [P + (i % N) * S + S / 2, P + Math.floor(i / N) * S + S / 2];
      for (let i = 0; i < 25; i++) {
        const [x, y] = ctr(i), rect = sv('rect', { x: x - S / 2 + 7, y: y - S / 2 + 7, width: S - 14, height: S - 14, rx: 22, fill: '#fff3bf', stroke: '#fab005', 'stroke-width': 4 });
        svg.append(rect, sv('text', { x, y: y + 24, 'text-anchor': 'middle', 'font-size': 68, 'font-weight': 800, fill: '#343a40', text: g[i].toUpperCase() })); tiles.push(rect);
      }
      svg.append(line);
      const cur = el('div', { class: 'cur' }), list = el('div', { class: 'words' }), info = el('div', { class: 'big', style: 'margin:6px 0;color:#555;font-size:18px' });
      right.append(cur, el('div', { class: 'big', style: 'font-size:17px;color:#777;text-align:center;margin-bottom:8px' }, T.tip), info, list);
      let sel = [], down = false, moved = false, score = 0; const found = new Set();
      function draw() {
        tiles.forEach((t, i) => { const on = sel.includes(i); t.setAttribute('fill', on ? '#d0bfff' : '#fff3bf'); t.setAttribute('stroke', on ? '#7048e8' : '#fab005'); });
        line.setAttribute('points', sel.map(i => ctr(i).join(',')).join(' ')); cur.textContent = sel.map(i => g[i]).join('').toUpperCase();
        const kidFound = [...found].filter(w => hidden.has(w)).length;
        info.textContent = `⭐ ${score}   ·   ${T.found}: ${found.size}   ·   ${hidden.size} ${T.hide} (${kidFound} ✓)`;
      }
      function submit() {
        const w = sel.map(i => g[i]).join('');
        if (!w) return;
        if (w.length < 3) toast(T.min, false);
        else if (found.has(w)) toast(T.dup, false);
        else if (D.all.has(w)) { found.add(w); score += w.length >= 5 ? 2 : 1; ctx.earn(w.length >= 5 ? 2 : 1, { guard: false }); list.prepend(el('span', { class: 'pop' }, w.toUpperCase())); toast(pick(CHEERS)); if (found.size % 5 === 0) confetti(); }
        else { toast(T.no, false); shakeEl(svg); }
        sel = []; draw();
      }
      function tileAt(e, strict) { const p = svgPt(svg, e), c = Math.floor((p.x - P) / S), r = Math.floor((p.y - P) / S); if (r < 0 || c < 0 || r >= N || c >= N) return -1; const i = r * N + c, [x, y] = ctr(i); return !strict || Math.hypot(p.x - x, p.y - y) < S * 0.4 ? i : -1; }
      svg.addEventListener('pointerdown', e => {
        e.preventDefault(); const i = tileAt(e, false); if (i < 0) return; down = true; moved = false; const last = sel[sel.length - 1];
        if (sel.length && i === last) sel.pop(); else if (sel.length && adj(i, last) && !sel.includes(i)) sel.push(i); else sel = [i];
        draw();
      });
      svg.addEventListener('pointermove', e => {
        if (!down) return; const i = tileAt(e, true), last = sel[sel.length - 1]; if (i < 0 || i === last) return;
        if (sel.length > 1 && i === sel[sel.length - 2]) { sel.pop(); moved = true; } else if (adj(i, last) && !sel.includes(i)) { sel.push(i); moved = true; }
        draw();
      });
      window.addEventListener('pointerup', () => { if (down && moved && sel.length >= 2 && App.cur && App.cur.id === 'boggle_' + lang) submit(); down = false; });
      ctx.setCheck(submit); draw(); ctx.status('');
    }
  };
}
register(boggleGame('en')); register(boggleGame('es'));

// ================= triangle lattice (shared by number and fraction triangles)
function plantLattice(n, rows, k, makeTriple, fill, valid) {
  const cells = [], tris = [], by = {};
  for (let r = 0; r < rows; r++) for (let i = 0; i < n - (r % 2); i++) cells.push(r + ',' + i);
  for (let r = 0; r < rows - 1; r++) {
    if (r % 2 === 0) { for (let i = 0; i < n - 1; i++) tris.push([`${r},${i}`, `${r},${i + 1}`, `${r + 1},${i}`]); for (let i = 0; i < n - 2; i++) tris.push([`${r},${i + 1}`, `${r + 1},${i}`, `${r + 1},${i + 1}`]); }
    else { for (let i = 0; i < n - 1; i++) tris.push([`${r},${i}`, `${r + 1},${i}`, `${r + 1},${i + 1}`]); for (let i = 0; i < n - 2; i++) tris.push([`${r},${i}`, `${r},${i + 1}`, `${r + 1},${i + 1}`]); }
  }
  cells.forEach(c => by[c] = tris.filter(t => t.includes(c)));
  for (let attempt = 0; attempt < 600; attempt++) {
    const val = {}, planted = [];
    for (const t of shuffle(tris.slice())) { if (planted.length === k) break; if (t.some(q => q in val)) continue; const v = shuffle(makeTriple(planted.length)); t.forEach((q, j) => val[q] = v[j]); planted.push(t); }
    if (planted.length < k) continue;
    let ok = true;
    for (const q of shuffle(cells.filter(c => !(c in val)))) {
      let done = false;
      for (let j = 0; j < 60 && !done; j++) { val[q] = fill(); done = !by[q].some(t => t.every(z => z in val) && valid(t.map(z => val[z]))); }
      if (!done) { ok = false; break; }
    }
    if (!ok) continue;
    const sol = tris.filter(t => valid(t.map(z => val[z])));
    if (sol.length === k && sol.every(t => planted.includes(t))) return { n, rows, cells, tris, val, planted };
  }
  return null;
}
function triangleUI(ctx, L, drawVal, what) {
  const s = 118, M = 80, W = (L.n - 1) * s + 2 * M, Hh = (L.rows - 1) * s * 0.9 + 2 * M, svg = board(ctx, W, Hh);
  const pos = q => { const [r, i] = q.split(',').map(Number); return [M + (i + 0.5 * (r % 2)) * s, M + r * s * 0.9]; };
  const gT = sv('g'), gC = sv('g'); svg.append(gT, gC);
  const circ = {}, done = new Set(); let sel = [], found = 0, busy = false;
  const show = () => ctx.status(`Found ${found} of ${L.planted.length}.  Tap three touching ${what}.`);
  window.__dbg = { L, cells: () => [...gC.children] };
  for (const q of L.cells) {
    const [x, y] = pos(q), cc = sv('circle', { cx: x, cy: y, r: 44, fill: '#fff', stroke: '#ced4da', 'stroke-width': 3 }), g = sv('g', {}, cc, drawVal(x, y, L.val[q]));
    circ[q] = cc; gC.append(g);
    tap(g, () => {
      if (busy) return;
      if (sel.includes(q)) sel = sel.filter(z => z !== q); else if (sel.length < 3) sel.push(q);
      paint();
      if (sel.length === 3) {
        const t = L.tris.find(t => sel.every(z => t.includes(z)));
        if (t && L.planted.includes(t) && !done.has(t)) {
          done.add(t); const col = PAL[found % PAL.length], pts = t.map(pos), cx = (pts[0][0] + pts[1][0] + pts[2][0]) / 3, cy = (pts[0][1] + pts[1][1] + pts[2][1]) / 3;
          gT.append(sv('polygon', { class: 'fade', points: pts.map(p => [cx + (p[0] - cx) * 1.55, cy + (p[1] - cy) * 1.55].join(',')).join(' '), fill: col, 'fill-opacity': .28, stroke: col, 'stroke-width': 9, 'stroke-linejoin': 'round' }));
          t.forEach(z => circ[z].setAttribute('stroke', col)); found++; ctx.earn(1); sel = []; paint(); show(); toast(pick(CHEERS));
          if (found === L.planted.length) ctx.win('You found them all!');
        } else { ctx.miss(ctx.game.name + ': ' + ctx.game.levels[ctx.level]); busy = true; shakeEl(svg); toast(t ? 'Those do not work. Try again!' : 'They must all touch each other.', false); setTimeout(() => { sel = []; busy = false; paint(); }, 450); }
      }
    });
  }
  function paint() { for (const q of L.cells) circ[q].setAttribute('fill', sel.includes(q) ? '#ffec99' : '#fff'); }
  show();
}
const numText = (x, y, v) => sv('text', { x, y: y + 12, 'text-anchor': 'middle', 'font-size': 34, 'font-weight': 800, fill: '#343a40', text: v });
function sumTriple(lo, hi) { for (; ;) { const s = RI(lo, hi), a = RI(5, s - 5); if (a % 10 && (s - a) % 10) return [a, s - a, s]; } }
register({
  id: 'tri', name: 'Number Triangles', emoji: '🔺', color: '#f59f00', group: 'Puzzles', levels: ['+ to 20', '+ to 99', '× 2 to 6', '× 2 to 9', '× 3 to 12', '× 2 to 20'], rates: [1, 2, 1, 2, 3, 4],
  ageLevel: age => age <= 7 ? 0 : age <= 8 ? 2 : 3,
  start(ctx) {
    const lv = ctx.level, k = PHONE ? 6 : 8, times = lv >= 2, add = v => v[0] + v[1] === v[2] || v[0] + v[2] === v[1] || v[1] + v[2] === v[0], mul = v => v[0] * v[1] === v[2] || v[0] * v[2] === v[1] || v[1] * v[2] === v[0];
    const [lo, hi] = [[0, 0], [0, 0], [2, 6], [2, 9], [3, 12], [2, 20]][lv], used = new Set();
    const prod = () => { for (let t = 0; t < 40; t++) { const a = RI(lo, hi), b = RI(lo, hi), key = Math.min(a, b) + 'x' + Math.max(a, b); if (!used.has(key)) { used.add(key); return [a, b, a * b]; } } const a = RI(lo, hi), b = RI(lo, hi); return [a, b, a * b]; };
    const mk = lv === 0 ? () => { const s = RI(5, 20), a = RI(1, s - 1); return [a, s - a, s]; } : lv === 1 ? i => { const l = 11 + Math.floor(89 * i / k); return sumTriple(l, Math.min(99, l + 10)); } : () => { used.size > 30 && used.clear(); return prod(); };
    const fill = lv === 0 ? () => RI(1, 20) : lv === 1 ? () => pick(sumTriple(11, 99)) : () => Math.random() < 0.25 ? RI(hi + 1, hi * hi) : pick([RI(lo, hi), RI(lo, hi), RI(lo, hi) * RI(lo, hi)]);
    const L = plantLattice(PHONE ? 5 : 7, PHONE ? 8 : 6, k, i => { if (i === 0) used.clear(); return mk(i); }, fill, times ? mul : add);
    if (!L) return ctx.restart();
    triangleUI(ctx, L, numText, times ? 'numbers where two multiply to make the third' : 'numbers where two add up to the third');
  }
});

// ================= Equation Search
function genEquations(n, big, per) {
  const nb = k => { const r = Math.floor(k / n), c = k % n, o = []; if (c < n - 1) o.push(k + 1); if (r < n - 1) o.push(k + n); if (c > 0) o.push(k - 1); if (r > 0) o.push(k - n); return o; };
  const PATHS = [], BY = [], KEY = {}, DP = [];
  for (let m = 0; m < n * n; m++) { BY.push([]); }
  for (let m = 0; m < n * n; m++) { const ns = nb(m); for (let i = 0; i < ns.length; i++) for (let j = i + 1; j < ns.length; j++) { const p = [ns[i], m, ns[j]]; PATHS.push(p); p.forEach(q => BY[q].push(p)); KEY[m + '|' + Math.min(ns[i], ns[j]) + '|' + Math.max(ns[i], ns[j])] = p; } }
  for (let s = 0; s < n * n; s++) for (const d1 of [1, n]) for (const d2 of [1, n]) { const m = s + d1, e = m + d2; if ((d1 === 1 && s % n === n - 1) || (d2 === 1 && m % n === n - 1) || e >= n * n || m >= n * n) continue; DP.push([s, m, e]); }
  const solv = (a, m, b) => a + m === b || b + m === a || a + b === m || a * m === b || b * m === a;
  const sum = () => big ? sumTriple(11, 99) : (() => { const s = RI(6, 20), a = RI(2, s - 2); return [a, s - a, s]; })();
  const mulp = () => big ? [RI(2, 11), RI(2, 10)] : [RI(2, 5), RI(2, 5)];
  const fillv = () => { const u = Math.random(); if (u < 0.5) return pick(sum()); if (u < 0.85) { const [a, b] = mulp(); return pick([a, b, a * b]); } return big ? RI(5, 110) : RI(2, 25); };
  for (let attempt = 0; attempt < 400; attempt++) {
    const val = new Array(n * n).fill(null), planted = [], mine = new Set(); let ok = true;
    const bad = q => BY[q].some(p => !mine.has(p) && p.every(z => val[z] != null) && solv(val[p[0]], val[p[1]], val[p[2]]));
    for (const kind of shuffle([].concat(...['+', '−', '×'].map(s => Array(per).fill(s))))) {
      let done = false;
      for (let t = 0; t < 300 && !done; t++) {
        const p = pick(DP); if (p.some(q => val[q] != null)) continue;
        let v; if (kind === '×') { const [a, b] = mulp(); v = [a, b, a * b]; } else { const [a, b, s] = sum(); v = kind === '+' ? [a, b, s] : [s, a, b]; }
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
register({
  id: 'eq', name: 'Equation Search', emoji: '🔎', color: '#7048e8', group: 'Puzzles', levels: ['Small numbers', 'Big numbers'], rates: [2, 3],
  start(ctx) {
    const n = PHONE ? 6 : 7, G = genEquations(n, ctx.level === 1, PHONE ? 2 : 3); if (!G) return ctx.restart();
    const S = 104, P = 62, W = (n - 1) * S + 2 * P, svg = board(ctx, W, W), xy = k => [P + (k % n) * S, P + Math.floor(k / n) * S];
    const gHi = sv('g'), gN = sv('g'), gC = sv('g'); svg.append(gHi, gN, gC);
    const circ = {}, ck = (a, b) => Math.min(a, b) + '|' + Math.max(a, b);
    for (let k = 0; k < n * n; k++) { const [x, y] = xy(k); gN.append(sv('text', { x, y: y + 12, 'text-anchor': 'middle', 'font-size': 34, 'font-weight': 800, fill: '#343a40', text: G.val[k] })); }
    function addCircle(a, b) {
      const [x1, y1] = xy(a), [x2, y2] = xy(b), x = (x1 + x2) / 2, y = (y1 + y2) / 2;
      const c = sv('circle', { cx: x, cy: y, r: 21, fill: '#fff', stroke: '#adb5bd', 'stroke-width': 2.5 }), t = sv('text', { x, y: y + 10, 'text-anchor': 'middle', 'font-size': 30, 'font-weight': 800, fill: '#5f3dc4' });
      const o = { v: '', c, t }; circ[ck(a, b)] = o; const g = sv('g', {}, sv('circle', { cx: x, cy: y, r: 30, fill: 'transparent' }), c, t); gC.append(g);
      tap(g, async () => { const v = await askInput('sign', o.v); if (v == null) return; o.v = v; t.textContent = v; c.setAttribute('fill', v ? '#f3f0ff' : '#fff'); c.setAttribute('stroke', v ? '#7048e8' : '#adb5bd'); });
    }
    for (let k = 0; k < n * n; k++) { if (k % n < n - 1) addCircle(k, k + 1); if (k + n < n * n) addCircle(k, k + n); }
    const total = G.planted.length, show = f => ctx.status(`Found ${f} of ${total}.  Tap a circle and write +, −, × or =.  Read across or down.  Then press Check.`);
    ctx.setCheck(() => {
      gHi.innerHTML = ''; const good = new Set(); let found = 0;
      for (const [s, m, e] of G.DP) {
        const c1 = circ[ck(s, m)], c2 = circ[ck(m, e)]; if (!'+−×'.includes(c1.v) || !c1.v || c2.v !== '=') continue;
        const a = G.val[s], b = G.val[m], r = c1.v === '+' ? a + b : c1.v === '−' ? a - b : a * b;
        if (r === G.val[e]) { good.add(c1); good.add(c2); found++; gHi.append(sv('polyline', { class: 'fade', points: [s, m, e].map(k => xy(k).join(',')).join(' '), fill: 'none', stroke: PAL[found % PAL.length], 'stroke-width': 58, 'stroke-opacity': .32, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })); }
      }
      let wrong = 0;
      for (const k in circ) { const o = circ[k]; if (!o.v) continue; const ok = good.has(o); if (!ok) wrong++; o.c.setAttribute('fill', ok ? '#d3f9d8' : '#ffe3e3'); o.c.setAttribute('stroke', ok ? '#37b24d' : '#f03e3e'); o.t.setAttribute('fill', ok ? '#2b8a3e' : '#c92a2a'); }
      ctx.grade(found, wrong); show(found);
      if (found === total && !wrong) ctx.win('Every equation found!'); else if (found && !wrong) toast(`${found} right! Keep going.`); else if (wrong) toast(`${found} right. Red ones need another look.`, false); else toast('Fill in some circles first.', false);
    });
    window.__dbg = { G, circ, ck, sig: G.val.join() };
    show(0);
  }
});
