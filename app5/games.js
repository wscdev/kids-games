'use strict';
// ================= Dots and Boxes (two players, one iPad)
register({
  id: 'dots', name: 'Dots and Boxes', icon: 'dots', group: 'Fun games', fun: true, chapter: 0, bands: [0, 1, 2], levels: ['4 × 4', '6 × 6', '8 × 8', '9 × 12', 'Chaos 8 × 8', 'Chaos 9 × 12'],
  start(ctx) {
    const big = ctx.level === 3 || ctx.level === 5, chaos = ctx.level >= 4, land = window.innerWidth > window.innerHeight, n0 = [4, 6, 8, 0, 8, 0][ctx.level];
    const C = big ? (land ? 12 : 9) : n0, Rr = big ? (land ? 9 : 12) : n0, S = 90, P = 50, W = C * S + 2 * P, Hh = Rr * S + 2 * P;
    const svg = board(ctx, W, Hh), COL = ['#1c7ed6', '#f76707'], NAME = [me() && !App.parent ? me().name : 'Blue', me() && !App.parent ? 'Guest' : 'Orange'];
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
      hit.setAttribute('data-edge', edges.length - 1); tap(hit, () => play(e, turn));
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
  id: 'maze', name: 'Labyrinth', icon: 'maze', group: 'Fun games', fun: true, chapter: 0, bands: [0, 1, 2], levels: ['Small', 'Medium', 'Big', 'Huge'],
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
    let path = [start], down = false, won = false; window.__dbg = { open, n, start, goal, ctr: k => ctr(k) };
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
    svg.addEventListener('pointermove', e => { if (!down) return; const list = e.getCoalescedEvents ? e.getCoalescedEvents() : []; (list.length ? list : [e]).forEach(at); });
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
  const raw = WORDS[lang].all, all = new Set((typeof raw === 'string' ? raw.split(' ') : raw).map(stripAcc)); kid.forEach(w => all.add(w));
  const pre = new Set(); kid.forEach(w => { for (let i = 1; i <= w.length; i++) pre.add(w.slice(0, i)); });
  return BOG[lang] = { kid, kidSet: new Set(kid), all, pre };
}
const FILL = { en: 'eeeeeeaaaaaiiiioooottttnnnnsssrrrrhhlllddccuummppgbfyw', es: 'aaaaaaeeeeeeoooosssrrrrnnniiillddtttuuccmmppbgv' };
function boggleGame(lang) {
  const T = lang === 'en' ? { name: 'Boggle', min: '3 letters or more!', dup: 'Already found!', no: 'Not in my word list', found: 'Words found', goal: n => `Find ${n} words to finish`, done: n => `Finished! ${n} words found. Keep hunting if you like`, hide: 'easy words are hiding here', tip: 'Drag across letters that touch. Or tap them one by one, then press Check.' }
    : { name: 'Boggle Español', min: '¡3 letras o más!', dup: '¡Ya la tienes!', no: 'No está en mi lista', found: 'Palabras', goal: n => `Encuentra ${n} palabras para terminar`, done: n => `¡Terminado! ${n} palabras. Sigue buscando si quieres`, hide: 'palabras fáciles se esconden aquí', tip: 'Arrastra el dedo por letras que se tocan. O tócalas una a una y pulsa Check.' };
  return {
    id: 'boggle_' + lang, name: T.name, icon: 'boggle_' + lang, group: 'Words', winMore: lang === 'en' ? 'Keep hunting' : 'Seguir buscando',
    levels: { 1: ['4 × 4', '4 × 4, more words', '5 × 5', '5 × 5, more words', '5 × 5, lots of words'], 2: ['5 × 5, 4 letters', '5 × 5, more words', '5 × 5, lots of words', '5 × 5, longer words'] },
    start(ctx) {
      const D = bogData(lang), old = ctx.band === 2, N = old || ctx.level >= 2 ? 5 : 4, MIN = old ? 4 : 3, NN = N * N, target = old ? [4, 6, 9, 7][ctx.level] : [4, 6, 6, 9, 12][ctx.level], LONG = old && ctx.level === 3 ? 5 : MIN, g = new Array(NN).fill(null), DIRS = [[0, 1], [1, 0], [1, 1], [-1, 1]];
      let placed = 0, guard = 0;
      while (placed < (N === 4 ? 4 : 6) && guard++ < 6000) {
        const w = pick(D.kid); if (w.length < LONG || w.length > (N === 4 ? 5 : 6)) continue;
        let r = RI(0, N - 1), c = RI(0, N - 1); const d1 = pick(DIRS), d2 = pick(DIRS.filter(x => x !== d1)), bend = w.length >= 4 && Math.random() < 0.5 ? RI(2, w.length - 1) : 99, cells = [r * N + c]; let ok = true;
        for (let k = 1; k < w.length; k++) { const d = k >= bend ? d2 : d1; r += d[0]; c += d[1]; if (r < 0 || c < 0 || r >= N || c >= N || cells.includes(r * N + c)) { ok = false; break; } cells.push(r * N + c); }
        if (!ok || cells.some((q, k) => g[q] && g[q] !== w[k])) continue;
        cells.forEach((q, k) => g[q] = w[k]); placed++;
      }
      for (let i = 0; i < NN; i++) if (!g[i]) g[i] = pick(FILL[lang]);
      const adj = (a, b) => a !== b && Math.abs(Math.floor(a / N) - Math.floor(b / N)) <= 1 && Math.abs(a % N - b % N) <= 1;
      const hidden = new Set();
      (function solve() { const dfs = (i, s, used) => { if (!D.pre.has(s)) return; if (s.length >= MIN && D.kidSet.has(s)) hidden.add(s); for (let j = 0; j < NN; j++) if (!used.includes(j) && adj(i, j)) dfs(j, s + g[j], used.concat(j)); }; for (let i = 0; i < NN; i++) dfs(i, g[i], [i]); })();
      // never ask for more words than there are easy ones hiding on this board
      const tgt = Math.max(2, Math.min(target, hidden.size)); ctx.goal(tgt); window.__dbg = { hidden, g, N, adj };
      const S = 130, P = 20, W = N * S + 2 * P, wrap = el('div', { class: 'split' }), left = el('div', { class: 'left' }), right = el('div', { class: 'right' });
      ctx.stage.append(wrap); wrap.append(left, right);
      const svg = sv('svg', { class: 'board', viewBox: `0 0 ${W} ${W}` }); left.append(svg);
      const line = sv('polyline', { fill: 'none', stroke: '#7048e8', 'stroke-width': 18, 'stroke-opacity': .35, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      const tiles = [], ctr = i => [P + (i % N) * S + S / 2, P + Math.floor(i / N) * S + S / 2];
      for (let i = 0; i < NN; i++) {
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
        info.textContent = found.size < tgt ? `${T.goal(tgt)}: ${found.size} / ${tgt}` : `${T.done(found.size)}   ·   ${hidden.size} ${T.hide} (${kidFound} ✓)`;
      }
      function submit() {
        const w = sel.map(i => g[i]).join('');
        if (!w) return;
        if (w.length < MIN) toast(T.min.replace('3', MIN), false);
        else if (found.has(w)) toast(T.dup, false);
        else if (D.all.has(w)) { found.add(w); if (found.size <= tgt + 6) ctx.earn(1, { coins: Math.min(4, Math.max(1, w.length - 2)) }); list.prepend(el('span', { class: 'pop' }, w.toUpperCase())); toast(pick(CHEERS)); if (found.size === tgt) ctx.win(); }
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

