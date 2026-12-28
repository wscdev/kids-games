'use strict';
// ================= pattern games: in each one the child works out a hidden rule
// rounds helper: make(page, levelIndex, done(ok)). First-try right answers are paid at the level they came from
function pRounds(ctx, N, make) {
  const page = el('div', { class: 'page kid' }); ctx.stage.append(page); ctx.goal(N); let i = 0;
  (function next() { page.innerHTML = ''; if (i === N) return ctx.win(); ctx.status(`Puzzle ${i + 1} of ${N}`); let tries = 0, fin = false; const P = ctx.pickLevel(); try { freshRound(ctx, page, () => make(page, P.l, ok => { if (fin) return; if (ok) { fin = true; if (!tries) ctx.earn(1, { l: P.l }); else ctx.got++; i++; toast(pick(CHEERS)); ctx.after(next, 1000); } else { tries++; ctx.miss(); whyHint(ctx, page, tries); } })); } catch (e) { console.warn(e); i++; ctx.after(next, 50); } })();
}
function pChoices(page, opts, isRight, done, cls) { const row = el('div', { class: 'choices' }); opts.forEach((o, k) => { const b = el('button', { class: 'choice ' + (cls || 't'), 'data-opt': k }, o.nodeType ? o : String(o)); if (isRight(o, k)) b.dataset.right = 1; b.onclick = () => { const ok = isRight(o, k); b.classList.add(ok ? 'good' : 'bad'); if (ok) row.querySelectorAll('button').forEach(x => x.disabled = true); else { b.disabled = true; shakeEl(row); } done(ok); }; row.append(b); }); page.append(row); return row; }
const pAsk = (page, label, ans, done) => { window.__ans = ans; const b = el('span', { class: 'bx in', id: 'ansBox' }, '?'); b.onclick = async () => { const v = await askInput('num', '', 4); if (v == null || v === '') return; b.textContent = v; const ok = +v === ans; b.className = 'bx in ' + (ok ? 'good' : 'bad'); if (!ok) { shakeEl(b); toast('Not that one. Try again!', false); } done(ok); }; page.append(el('div', { class: 'eq', style: 'margin:14px 0;justify-content:center;display:flex' }, el('span', {}, label), b)); };

// ---- Number patterns
function seqRule(lv) {
  if (lv === 0) { const t = pick(['+', '+', '−', '×']), k = t === '×' ? RI(2, 3) : RI(2, 9), a = t === '−' ? RI(Math.max(40, 5 * k + 1), 60) : t === '×' && k === 3 ? RI(1, 4) : RI(1, 9); return { s1: [t, k], start: a, text: (t === '+' ? 'add ' : t === '−' ? 'take away ' : 'times ') + k }; }
  if (lv === 1) { const d0 = RI(1, 3), inc = RI(1, 2), a = RI(1, 6); return { grow: [d0, inc], start: a, text: `add ${d0}, then ${d0 + inc}, then ${d0 + 2 * inc}: the step grows by ${inc}` }; }
  if (lv === 2) { const m = RI(2, 3), c = RI(1, 4), a = RI(1, 3); return { s1: ['×', m], s2: ['+', c], start: a, both: true, text: `times ${m}, then add ${c}, every time` }; }
  if (lv === 3) { const a1 = RI(1, 4), m = RI(2, 3), a = RI(1, 3); return { s1: ['+', a1], s2: ['×', m], start: a, text: `add ${a1}, then times ${m}, taking turns` }; }
  if (Math.random() < 0.5) { const a = RI(1, 3), b = RI(1, 4); return { fib: [a, b], text: 'each number is the two before it added together' }; }
  const a = RI(1, 4), d = RI(1, 3), m = pick([10, 5, 2]); return { weave: [a, d, m], text: `two patterns woven together: one counts up in ${d}s, the other is ${m} times as big` };
}
function seqMake(r, n) {
  const ap = (v, [t, k]) => t === '+' ? v + k : t === '−' ? v - k : v * k, out = [];
  if (r.fib) { out.push(r.fib[0], r.fib[1]); while (out.length < n) out.push(out[out.length - 1] + out[out.length - 2]); return out; }
  if (r.weave) { for (let i = 0; out.length < n; i++) { const v = r.weave[0] + i * r.weave[1]; out.push(v, v * r.weave[2]); } return out.slice(0, n); }
  let v = r.start; out.push(v);
  for (let i = 0; out.length < n; i++) { if (r.grow) v += r.grow[0] + i * r.grow[1]; else if (r.both) v = ap(ap(v, r.s1), r.s2); else v = ap(v, r.s2 && i % 2 ? r.s2 : r.s1); out.push(v); }
  return out;
}
register({
  id: 'numpattern', name: 'Number patterns', icon: 'numpattern', group: 'Patterns', levels: ['One step', 'A growing step', 'Two steps every time', 'Two steps taking turns', 'Woven patterns', 'Build the rule'],
  start(ctx) {
    const used = new Set();   // a board never uses the same rule twice
    pRounds(ctx, 5, (page, lv, done) => {
      const build = lv === 5; let r; for (let t = 0; t < 40; t++) { r = seqRule(build ? pick([0, 0, 2, 3]) : lv); if (!used.has(r.text)) break; } used.add(r.text);
      const len = r.weave ? 7 : r.s2 && !r.both ? 6 : 5, seq = seqMake(r, len + 1), gap = !build && Math.random() < 0.35 ? RI(2, len - 1) : len, shown = build ? seq.slice(0, len) : seq.slice(0, len + 1).map((v, i) => i === gap ? '?' : v).slice(0, gap === len ? len + 1 : len);
      page.append(el('h2', { class: 'bigq' }, build ? 'What is the rule?' : gap === len ? 'What comes next?' : 'Which number is missing?'), el('div', { class: 'seq nm col', style: '--n:' + shown.length }, shown.map(v => el('span', v === '?' ? { class: 'q', id: 'ansBox' } : {}, String(v)))));
      ctx.why = () => 'Look at the gap between each pair of neighbours. The rule: ' + r.text + '.'; window.__rtext = r.text; const explain = () => page.append(el('div', { class: 'explain' }, 'The rule: ' + r.text + '.'));
      if (!build) { const b = page.querySelector('#ansBox'), ans = seq[gap]; let fin = false; window.__ans = ans; page.append(el('p', { class: 'sub', style: 'text-align:center' }, 'Tap the ? to answer.')); b.onclick = async () => { if (fin) return; const v = await askInput('num', '', 4); if (v == null || v === '') return; const ok = +v === ans; b.textContent = v; b.className = 'q ' + (ok ? 'good' : 'bad'); if (ok) { fin = true; explain(); } else { shakeEl(b); toast('Not that one. Try again!', false); setTimeout(() => { if (!fin) { b.textContent = '?'; b.className = 'q'; } }, 1100); } done(ok); }; return; }
      const st = { o1: '+', n1: 1, o2: '', n2: 1, alt: false }, panel = el('div', { class: 'card', style: 'max-width:640px' }), draw = () => {
        panel.innerHTML = ''; const grp = (label, key, opts) => el('div', { class: 'row', style: 'margin:6px 0' }, el('b', { style: 'min-width:110px;text-align:left' }, label), opts.map(o => el('button', { class: 'key' + (st[key] === o[0] ? ' alt' : ''), 'data-k': key + o[0], style: 'width:auto;min-width:52px;height:48px;font-size:22px;padding:0 10px', onclick: () => { st[key] = o[0]; draw(); } }, o[1])));
        panel.append(grp('First', 'o1', [['+', '+'], ['−', '−'], ['×', '×']]), grp('by', 'n1', [1, 2, 3, 4, 5, 6, 7, 8, 9].map(v => [v, v])), grp('Then', 'o2', [['', 'nothing'], ['+', '+'], ['−', '−'], ['×', '×']]));
        if (st.o2) panel.append(grp('by', 'n2', [1, 2, 3, 4, 5, 6, 7, 8, 9].map(v => [v, v])), grp('How', 'alt', [[false, 'both every time'], [true, 'taking turns']]));
        panel.append(el('div', { class: 'row', style: 'justify-content:center;margin-top:10px' }, el('button', { class: 'pill g', id: 'ruleCheck', onclick: () => {
          const mine = { s1: [st.o1, st.n1], s2: st.o2 ? [st.o2, st.n2] : null, both: st.o2 && !st.alt, start: seq[0] }, ok = seqMake(mine, len).join() === seq.slice(0, len).join(); if (!ok) { shakeEl(panel); toast('That rule gives ' + seqMake(mine, 4).join(', ') + '… Try again.', false); } else explain(); done(ok);
        } }, '✓ Test my rule')));
      };
      window.__rule = r; page.append(panel); draw();
    });
  }
});

// ---- One line: trace every line once without lifting your finger
function olGraph(cols, rows, edgesWanted, oddWanted) {
  const N = cols * rows, pos = i => [i % cols, Math.floor(i / cols)];
  for (let t = 0; t < 3000; t++) {
    const all = []; for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { const [a, b] = pos(i), [c, d] = pos(j), dx = c - a, dy = d - b; if (Math.abs(dx) + Math.abs(dy) === 1) all.push([i, j]); else if (Math.abs(dx) === 1 && dy === 1 && ((Math.min(a, c) + b) % 2 === 0) === (dx === 1)) all.push([i, j]); }
    const E = sample(all, Math.min(all.length, edgesWanted));
    const deg = Array(N).fill(0); E.forEach(([a, b]) => { deg[a]++; deg[b]++; }); const used = deg.map((d, i) => d ? i : -1).filter(i => i >= 0); if (used.length < 4 || E.length < edgesWanted - 2) continue;
    const seen = new Set([used[0]]), q = [used[0]]; while (q.length) { const v = q.pop(); E.forEach(([a, b]) => { const o = a === v ? b : b === v ? a : -1; if (o >= 0 && !seen.has(o)) { seen.add(o); q.push(o); } }); } if (seen.size !== used.length) continue;
    const odd = used.filter(i => deg[i] % 2); if (oddWanted.includes(odd.length)) return { cols, rows, E, deg, odd, used };
  }
  return null;
}
function olDraw(G, o = {}) {
  const S = 170, P = 70, svg = sv('svg', { viewBox: `0 0 ${(G.cols - 1) * S + 2 * P} ${(G.rows - 1) * S + 2 * P}`, style: `width:100%;max-height:${o.h || 46}vh` }), xy = i => [P + (i % G.cols) * S, P + Math.floor(i / G.cols) * S], lines = [], nodes = {};
  G.E.forEach((e, k) => { const [x1, y1] = xy(e[0]), [x2, y2] = xy(e[1]), l = sv('line', { x1, y1, x2, y2, stroke: '#adb5bd', 'stroke-width': 12, 'stroke-linecap': 'round' }); svg.append(l); lines.push(l); });
  G.used.forEach(i => { const [x, y] = xy(i), c = sv('circle', { cx: x, cy: y, r: 26, fill: '#fff', stroke: '#343a40', 'stroke-width': 5 }), t = cellText(x, y, o.deg ? G.deg[i] : '', 26, G.deg[i] % 2 ? '#e8590c' : '#343a40'), g = sv('g', { 'data-node': i }, sv('circle', { cx: x, cy: y, r: 44, fill: 'transparent' }), c, t); svg.append(g); nodes[i] = { g, c, t }; });
  return { svg, lines, nodes, xy };
}
// Trace by tapping dot after dot, or by dragging a finger from dot to dot. Going back to the dot you just came from undoes that step.
function olTrace(page, G, done) {
  const D = olDraw(G), used = new Set(), path = [], via = []; let stuck = false, down = false; page.append(D.svg); D.svg.style.touchAction = 'none';
  const at = () => path.length ? path[path.length - 1] : -1, band = sv('line', { stroke: '#7048e8', 'stroke-width': 8, 'stroke-linecap': 'round', 'stroke-dasharray': '4 14', 'stroke-opacity': .7, visibility: 'hidden', 'pointer-events': 'none' }); D.svg.prepend(band);
  const paint = () => { D.lines.forEach((l, k) => l.setAttribute('stroke', used.has(k) ? '#7048e8' : '#adb5bd')); G.used.forEach(i => D.nodes[i].c.setAttribute('fill', i === at() ? '#ffd43b' : path.includes(i) ? '#e5dbff' : '#fff')); };
  const reset = () => { used.clear(); path.length = 0; via.length = 0; stuck = false; band.setAttribute('visibility', 'hidden'); paint(); };
  // one step onto dot i; quiet = came from a drag, so no messages for dots that cannot be reached
  const step = (i, quiet) => {
    if (used.size === G.E.length) return; const a = at();
    if (a < 0) { path.push(i); return paint(); }
    if (i === a) { if (path.length === 1 && !quiet) { path.pop(); paint(); } return; }
    if (path.length > 1 && i === path[path.length - 2]) { used.delete(via.pop()); path.pop(); stuck = false; return paint(); }
    const k = G.E.findIndex((e, k) => !used.has(k) && ((e[0] === a && e[1] === i) || (e[1] === a && e[0] === i))); if (k < 0) { if (!quiet) toast('No unused line goes there from here.', false); return; }
    used.add(k); via.push(k); path.push(i); paint();
    if (used.size === G.E.length) { band.setAttribute('visibility', 'hidden'); return done(true); }
    if (!G.E.some((e, k) => !used.has(k) && (e[0] === i || e[1] === i)) && !stuck) { stuck = true; toast('Stuck! Some lines are left. Go back a step, or start again.', false); done(false); }
  };
  const pt = e => { const p = D.svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(D.svg.getScreenCTM().inverse()); return [q.x, q.y]; }, near = ([x, y]) => G.used.find(i => { const [nx, ny] = D.xy(i); return Math.hypot(nx - x, ny - y) < 40; });
  D.svg.addEventListener('pointerdown', e => { e.preventDefault(); const i = near(pt(e)); if (i == null) return; down = true; try { D.svg.setPointerCapture(e.pointerId); } catch (_) {} step(i, false); });
  D.svg.addEventListener('pointermove', e => {
    if (!down || at() < 0 || used.size === G.E.length) return; const p = pt(e), i = near(p); if (i != null && i !== at()) step(i, true);
    if (used.size === G.E.length) return; const [ax, ay] = D.xy(at()); band.setAttribute('x1', ax); band.setAttribute('y1', ay); band.setAttribute('x2', p[0]); band.setAttribute('y2', p[1]); band.setAttribute('visibility', 'visible');
  });
  const up = () => { down = false; band.setAttribute('visibility', 'hidden'); }; D.svg.addEventListener('pointerup', up); D.svg.addEventListener('pointercancel', up);
  page.append(el('div', { class: 'row', style: 'justify-content:center' }, el('button', { class: 'pill s', id: 'olReset', onclick: reset }, 'Start again'))); window.__ol = { G, D };
}
register({
  id: 'oneline', name: 'One line', icon: 'oneline', group: 'Patterns', levels: ['Trace it', 'More lines', 'Can it be done?', 'Where must you start?', 'Add one line'],
  start(ctx) {
    pRounds(ctx, ctx.level < 2 ? 3 : 4, (page, lv, done) => {
      const big = lv >= 1 && !PHONE, cols = big ? 4 : 3, edges = lv === 0 ? RI(5, 7) : RI(8, big ? 12 : 10);
      if (lv < 2) { const G = olGraph(cols, 3, edges, [0, 2]); page.append(el('h2', { class: 'bigq' }, 'Draw over every line once. Do not lift your finger.'), el('p', { class: 'sub' }, 'Start on a dot. Drag your finger from dot to dot, or tap them one by one. Go back to the dot before to undo.')); return olTrace(page, G, done); }
      if (lv === 2) {
        const can = Math.random() < 0.5, G = olGraph(cols, 3, edges, can ? [0, 2] : [4, 6]); page.append(el('h2', { class: 'bigq' }, 'Can this be drawn in one go?'), olDraw(G, { h: 38 }).svg);
        return pChoices(page, ['Yes, it can', 'No, it cannot'], (o, k) => (k === 0) === can, ok => {
          if (!ok) return done(false); const note = store.get('ol_note', []); note.push([can ? 1 : 0, G.odd.length]); if (live()) store.set('ol_note', note.slice(-12));
          page.append(olDraw(G, { deg: true, h: 26 }).svg, el('div', { class: 'explain' }, `Each dot shows how many lines meet there. ${G.odd.length} dot${G.odd.length === 1 ? ' has' : 's have'} an odd number.`));
          const yes = note.filter(n => n[0]).map(n => n[1]), no = note.filter(n => !n[0]).map(n => n[1]);
          page.append(el('div', { class: 'card', style: 'max-width:640px' }, el('h3', {}, 'Your notebook'), el('p', { class: 'big' }, 'Can be done. Odd dots: ' + (yes.join(', ') || 'none yet')), el('p', { class: 'big' }, 'Cannot be done. Odd dots: ' + (no.join(', ') || 'none yet'))));
          if (note.length >= 5 && !store.get('ol_rule', 0)) { page.append(el('h2', { class: 'bigq' }, 'What do the ones that work have in common?')); pChoices(page, shuffle(['None or exactly two dots have an odd number of lines', 'They have fewer than ten lines', 'Every dot has an odd number of lines', 'They have exactly six dots']), o => o.startsWith('None or'), ok2 => { if (ok2) { keep('ol_rule', 1); toast('You discovered the rule! 5 bonus coins.'); addCoins(5); done(true); } }); }
          else page.append(el('div', { class: 'row', style: 'justify-content:center' }, el('button', { class: 'pill g', id: 'olNext', onclick: () => done(true) }, 'Next ▶')));
        });
      }
      if (lv === 3) { const G = olGraph(cols, 3, edges, [2]), D = olDraw(G); page.append(el('h2', { class: 'bigq' }, 'Tap a dot you could start from.'), el('p', { class: 'sub' }, 'Count the lines at each dot. Start where the number is odd.'), D.svg); window.__ol = { G }; return G.used.forEach(i => tap(D.nodes[i].g, () => { const ok = G.odd.includes(i); D.nodes[i].c.setAttribute('fill', ok ? '#8ce99a' : '#ffa8a8'); if (!ok) toast('From there you would get stuck. Try another dot.', false); else G.used.forEach(k => D.nodes[k].t.textContent = G.deg[k]); done(ok); })); }
      let G; for (let t = 0; t < 50; t++) { G = olGraph(cols, 3, edges, [4]); if (G.odd.some(a => G.odd.some(b => a < b && !G.E.some(e => (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a))))) break; }
      const D = olDraw(G, { deg: true }); let first = -1; window.__ol = { G }; page.append(el('h2', { class: 'bigq' }, 'Add one line so it can be drawn in one go.'), el('p', { class: 'sub' }, 'Tap two dots to join them. The numbers show how many lines meet at each dot.'), D.svg);
      G.used.forEach(i => tap(D.nodes[i].g, () => {
        if (first < 0) { first = i; D.nodes[i].c.setAttribute('fill', '#ffd43b'); return; } const a = first, b = i; first = -1; G.used.forEach(k => D.nodes[k].c.setAttribute('fill', '#fff')); if (a === b) return;
        if (G.E.some(e => (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a))) return toast('Those two are already joined.', false);
        const ok = G.odd.includes(a) && G.odd.includes(b); if (ok) { const [x1, y1] = D.xy(a), [x2, y2] = D.xy(b); D.svg.prepend(sv('line', { x1, y1, x2, y2, stroke: '#37b24d', 'stroke-width': 12, 'stroke-linecap': 'round' })); } else toast('That still leaves too many odd dots.', false); done(ok);
      }));
    });
  }
});

// ---- Secret sorter
const digitSum = n => String(n).split('').reduce((s, d) => s + +d, 0), isPrime = n => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
// size rules are made fresh each time, so the same "smaller than 15" does not keep coming back
const sBig = () => { const N = pick([15, 20, 25, 30, 35, 40, 45]); return ['numbers bigger than ' + N, n => n > N]; }, sSmall = () => { const N = pick([10, 15, 20, 25, 30, 40]); return ['numbers smaller than ' + N, n => n < N]; },
  sBetween = w => () => { const a = pick([10, 20, 30]), b = a + w; return [`numbers between ${a} and ${b}`, n => n > a && n < b]; },
  sOddBig = () => { const N = pick([10, 20, 30]); return ['odd numbers bigger than ' + N, n => n % 2 === 1 && n > N]; }, sEvenSmall = () => { const N = pick([20, 30, 40]); return ['even numbers smaller than ' + N, n => n % 2 === 0 && n < N]; },
  sEvenBetween = () => { const a = pick([10, 20, 30]), b = a + 20; return [`even numbers between ${a} and ${b}`, n => n % 2 === 0 && n > a && n < b]; }, sEnds = () => { const d = pick([1, 2, 3, 4]); return [`numbers that end in ${d} or ${d + 5}`, n => n % 5 === d]; },
  sDigits = () => { const s = pick([6, 7, 8, 9, 10]); return ['numbers whose digits add up to ' + s, n => digitSum(n) === s]; };
const sortRes = a => a.map(e => typeof e === 'function' ? e() : e), sortFam = t => /times table/.test(t) ? t : t.replace(/\d+/g, '#');
const SORT_OLDER = [
  [['even numbers', n => n % 2 === 0], ['odd numbers', n => n % 2 === 1], sBig, sSmall, sBetween(20)],
  [['numbers in the 5 times table', n => n % 5 === 0], ['numbers in the 3 times table', n => n % 3 === 0], ['numbers in the 10 times table', n => n % 10 === 0], ['numbers that end in 5', n => n % 10 === 5], ['numbers with two digits', n => n >= 10]],
  [['numbers in the 4 times table', n => n % 4 === 0], ['numbers in the 6 times table', n => n % 6 === 0], ['numbers in the 9 times table', n => n % 9 === 0], sDigits, ['numbers with two digits the same', n => n > 10 && n % 11 === 0]],
  [['numbers in the 8 times table', n => n % 8 === 0], ['even numbers in the 3 times table', n => n % 6 === 0], sBetween(10), ['numbers whose digits add up to an even number', n => digitSum(n) % 2 === 0], ['numbers in the 7 times table', n => n % 7 === 0]],
  [sOddBig, ['one more than a number in the 4 times table', n => n % 4 === 1], ['numbers whose first digit is bigger than the last', n => n >= 10 && Math.floor(n / 10) > n % 10], ['numbers in the 3 times table but not the 2 times table', n => n % 3 === 0 && n % 2 === 1], sEnds]
];
// ages 7 to 8: only ideas met by the end of second grade. No primes, no square numbers
const SORT_YOUNGER = [
  [['even numbers', n => n % 2 === 0], ['odd numbers', n => n % 2 === 1], sBig, sSmall, sBetween(20)],
  [['numbers that end in 5', n => n % 10 === 5], ['numbers that end in 0', n => n % 10 === 0], ['numbers with two digits', n => n >= 10], ['numbers in the 5 times table', n => n % 5 === 0], sBetween(20)],
  [['numbers in the 3 times table', n => n % 3 === 0], ['numbers in the 4 times table', n => n % 4 === 0], ['numbers with two digits the same', n => n > 10 && n % 11 === 0], sBetween(10), ['numbers with just one digit', n => n < 10]],
  [sDigits, ['numbers in the 6 times table', n => n % 6 === 0], sOddBig, sEvenSmall, ['numbers whose first digit is bigger than the last', n => n >= 10 && Math.floor(n / 10) > n % 10]],
  [['numbers in the 7 times table', n => n % 7 === 0], ['odd numbers in the 3 times table', n => n % 3 === 0 && n % 2 === 1], sDigits, sEvenBetween, sEnds]
];
const isSquare = n => Number.isInteger(Math.sqrt(n));
// the last level, for ages 8 and up who have worked through the rest: two new words, each with its own explanation
const SORT_SPECIAL = [['prime numbers', isPrime, 'prime'], ['square numbers', isSquare, 'square'], ['odd square numbers', n => isSquare(n) && n % 2 === 1, 'square'], ['prime numbers bigger than 20', n => isPrime(n) && n > 20, 'prime'], ['numbers that are not prime', n => !isPrime(n), 'prime']];
const SORT_RULES = (band, special) => (band === 2 ? SORT_OLDER : SORT_YOUNGER).concat(special ? [SORT_SPECIAL] : []);
const sortSpecial = (band, p) => band === 2 || (p && +p.age >= 8);
function dotGrid(rows, cols, col) { const u = 26, svg = sv('svg', { viewBox: `0 0 ${cols * u + 8} ${rows * u + 8}`, width: cols * u + 8, height: rows * u + 8 }); for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) svg.append(sv('circle', { cx: 4 + c * u + u / 2, cy: 4 + r * u + u / 2, r: 10, fill: col })); return svg; }
// the ways to make n by multiplying two whole numbers, smallest first: 12 -> 1 x 12, 2 x 6, 3 x 4
const waysToMake = n => { const w = []; for (let a = 1; a * a <= n; a++) if (n % a === 0) w.push([a, n / a]); return w; };
function sortExplain(kind, nums) {
  const g = el('div', { class: 'gate' }), card = el('div', { class: 'card', style: 'max-width:640px;max-height:86vh;overflow:auto' }), fig = (svg, cap) => el('div', { style: 'text-align:center' }, svg, el('div', { class: 'sub' }, cap));
  if (kind === 'square') card.append(el('h3', {}, 'What is a square number?'), el('p', { class: 'big' }, 'A square number is a number times itself.'), el('p', { class: 'big' }, '1 × 1 = 1,   2 × 2 = 4,   3 × 3 = 9,   4 × 4 = 16,   5 × 5 = 25,   6 × 6 = 36,   7 × 7 = 49'),
    el('p', { class: 'big' }, 'That many dots fit into a perfect square:'), el('div', { class: 'row', style: 'justify-content:center;align-items:flex-end;gap:26px' }, fig(dotGrid(2, 2, '#7048e8'), '4 is 2 × 2'), fig(dotGrid(3, 3, '#7048e8'), '9 is 3 × 3'), fig(dotGrid(4, 4, '#7048e8'), '16 is 4 × 4')),
    el('p', { class: 'big' }, '10 is not a square number: no number times itself makes 10.'));
  else card.append(el('h3', {}, 'What is a prime number?'), el('p', { class: 'big' }, 'Think of the ways to make a number by multiplying two whole numbers.'), el('p', { class: 'big' }, '12 can be made as 1 × 12, 2 × 6 or 3 × 4. That is more than one way, so 12 is not prime.'), el('p', { class: 'big' }, '7 can only be made as 1 × 7. A number bigger than 1 with only that one way is a prime number.'),
    el('p', { class: 'big' }, 'With dots: 12 dots make a neat block. 7 dots only make one long line.'), el('div', { class: 'row', style: 'justify-content:center;align-items:flex-end;gap:26px' }, fig(dotGrid(3, 4, '#37b24d'), '12 is 3 × 4: not prime'), fig(dotGrid(1, 7, '#f59f00'), '7 is only 1 × 7: prime')),
    el('p', { class: 'big' }, 'The first prime numbers: 2, 3, 5, 7, 11, 13, 17, 19, 23, 29. The number 1 is not counted as prime.'));
  if (nums && nums.length) { card.append(el('h3', { style: 'margin-top:10px' }, 'The numbers in this puzzle')); nums.forEach(n => { const w = waysToMake(n), sq = w.find(x => x[0] === x[1]); card.append(el('p', { class: 'big', style: 'margin:4px 0' }, kind === 'square' ? (sq ? `${n} = ${sq[0]} × ${sq[0]}. A square number.` : `${n}: no number times itself makes ${n}. Not a square number.`) : n === 1 ? '1 is not counted as prime.' : w.length === 1 ? `${n} = 1 × ${n} and nothing else. Prime.` : `${n} = ` + w.slice(1).map(x => x[0] + ' × ' + x[1]).join(' = ') + '. Not prime.')); }); }
  card.append(el('div', { class: 'row', style: 'justify-content:center;margin-top:12px' }, el('button', { class: 'pill g', id: 'explainOk', onclick: () => g.remove() }, 'Got it')));
  g.append(card); g.onpointerdown = e => { if (e.target === g) g.remove(); }; document.body.append(g);
}
register({
  id: 'sorter', name: 'Secret sorter', icon: 'sorter', group: 'Patterns',
  levels: (b, pl) => (b === 2 ? ['Simple rules', 'Times tables', 'Trickier rules', 'Hard rules', 'Two things at once'] : ['Simple rules', 'Endings and sizes', 'Times tables', 'Trickier rules', 'Two things at once']).concat(sortSpecial(b, pl) ? ['Prime and square numbers'] : []),
  start(ctx) {
    const RULES = SORT_RULES(ctx.band, ctx.nl > 5), usedFam = new Set();   // a board never asks for the same kind of rule twice
    pRounds(ctx, 3, (page, lv, done) => {
      let rule; for (let t = 0; t < 40; t++) { rule = pick(sortRes(RULES[lv])); if (!usedFam.has(sortFam(rule[0]))) break; } usedFam.add(sortFam(rule[0]));
      const seenT = new Set([rule[0]]), pool = sortRes(RULES[lv]).concat(sortRes(RULES[Math.max(0, lv - 1)])).filter(r => !seenT.has(r[0]) && seenT.add(r[0])), all60 = [...Array(60).keys()].map(i => i + 1); let others, yes, no, clear = false;
      // the ten numbers shown must rule out every wrong answer; if a set of wrong answers cannot be told apart, draw another set
      const need = Math.min(5, all60.filter(rule[1]).length);
      for (let o = 0; o < 30 && !clear; o++) { others = sample(pool, 3); for (let t = 0; t < 300 && !clear; t++) { const nums = sample(all60, 30); yes = nums.filter(rule[1]).slice(0, 5); no = nums.filter(n => !rule[1](n)).slice(0, 5); clear = yes.length === need && no.length === 5 && others.every(q => yes.some(n => !q[1](n)) || no.some(n => q[1](n))); } }
      window.__sortClear = clear;
      const bins = el('div', { class: 'row', style: 'justify-content:center;align-items:stretch;gap:20px' }), mk = (title, col) => { const list = el('div', { class: 'words', style: 'justify-content:center;align-items:flex-start;align-content:flex-start;min-height:90px' }); bins.append(el('div', { class: 'card', style: `flex:1;max-width:340px;margin:0;border-color:${col}` }, el('h3', {}, title), list)); return list; }, Y = mk('✓ Fits the rule', '#37b24d'), Nn = mk('✗ Does not fit', '#f03e3e');
      const put = n => (rule[1](n) ? Y : Nn).append(el('span', { style: rule[1](n) ? '' : 'background:#ffe3e3;color:#c92a2a' }, String(n))); yes.forEach(put); no.forEach(put); window.__ans = rule[0];
      const all = yes.concat(no).sort((x, y) => x - y), opts = shuffle([rule].concat(others)), kinds = [...new Set(opts.map(o => o[2]).filter(Boolean))];
      page.append(el('h2', { class: 'bigq' }, 'The sorter has a secret rule.'), el('p', { class: 'sub' }, 'Look at which numbers it keeps and which it throws out.'), bins);
      // any special word among the choices can be looked up before answering, worked through with this puzzle's own numbers
      if (kinds.length) page.append(el('div', { class: 'row', style: 'justify-content:center;margin:10px 0 0' }, kinds.map(k => el('button', { class: 'pill b', 'data-explain': k, style: 'padding:6px 14px', onclick: () => sortExplain(k, all) }, k === 'prime' ? '❓ What is a prime number?' : '❓ What is a square number?'))));
      page.append(el('h3', { style: 'margin:10px 0 6px' }, 'What is the rule? It keeps the…'));
      // Two tries at most, so the four answers cannot simply be tapped through. A wrong pick is answered with the number that breaks it.
      // The second try costs coins; after a second miss, or if the child asks, the answer is shown and the puzzle pays nothing.
      const COST = 5, chRow = el('div', { class: 'choices g2' }), btns = [], under = el('div'); let picks = 0, over = false; page.append(chRow, under);
      const finish = () => { if (!rule[2]) return done(true);   // a special rule ends with the reason, number by number, and waits for the child
        page.append(el('div', { class: 'card good', style: 'max-width:640px;margin-top:12px' }, el('h3', {}, 'Yes: ' + rule[0] + '.'), yes.slice().sort((x, y) => x - y).map(n => { const w = waysToMake(n), sq = w.find(x => x[0] === x[1]); return el('p', { class: 'big', style: 'margin:3px 0' }, rule[2] === 'square' ? `${n} = ${sq ? sq[0] + ' × ' + sq[0] : '?'}` : w.length === 1 && n > 1 ? `${n} = 1 × ${n} only` : `${n} = ` + (w.slice(1).map(x => x[0] + ' × ' + x[1]).join(' = ') || '1 × 1')); }),
          el('div', { class: 'row', style: 'justify-content:center;margin-top:8px' }, el('button', { class: 'pill g', id: 'sortNext', onclick: () => done(true) }, 'Next ▶'))));
        page.parentNode.scrollTop = page.parentNode.scrollHeight; };
      const lock = on => btns.forEach(b => { if (!b.classList.contains('bad')) b.disabled = on; });
      const breaks = r => { const k = yes.find(n => !r[1](n)); if (k != null) return `${k} is kept, but ${k} is not one of the ${r[0]}.`; const s = no.find(n => r[1](n)); return s != null ? `${s} is sent away, but ${s} is one of the ${r[0]}.` : ''; };
      const reveal = () => { over = true; under.innerHTML = ''; lock(true); btns.forEach((b, k) => { if (opts[k] === rule) b.classList.add('good'); });
        under.append(el('div', { class: 'explain' }, el('b', {}, 'The rule keeps the ' + rule[0] + '. '), 'Check it: every number that is kept fits, and every number sent away does not.'), el('div', { class: 'row', style: 'justify-content:center;margin-top:8px' }, el('button', { class: 'pill g', id: 'sortNext', onclick: () => done(true) }, 'Next ▶'))); page.parentNode.scrollTop = page.parentNode.scrollHeight; };
      opts.forEach((r, k) => { const b = el('button', { class: 'choice t', 'data-opt': k }, r[0]); if (r === rule) b.dataset.right = 1; btns.push(b); chRow.append(b);
        b.onclick = () => { if (over || b.disabled) return; picks++;
          if (r === rule) { over = true; b.classList.add('good'); lock(true); under.innerHTML = ''; return finish(); }
          b.classList.add('bad'); b.disabled = true; shakeEl(chRow); done(false); lock(true); under.innerHTML = '';
          const why = el('div', { class: 'explain', style: 'background:#ffe3e3;border-color:#f03e3e;color:#a51111' }, el('b', {}, 'Not the ' + r[0] + '. '), breaks(r));
          if (picks >= 2) { under.append(why); return ctx.after(reveal, 1800); }
          const charge = live() && ctx.pays, can = !charge || coins() >= COST;
          under.append(why, el('div', { class: 'row', style: 'justify-content:center;margin-top:8px' },
            can ? el('button', { class: 'pill b', id: 'sortAgain', onclick: () => { if (charge && !spendCoins(COST)) return; under.innerHTML = ''; under.append(why); lock(false); } }, charge ? `One more try (costs ${COST} coins)` : 'One more try') : el('span', { class: 'sub' }, `A second try costs ${COST} coins and you have ${coins()}.`),
            el('button', { class: 'pill s', id: 'sortShow', onclick: reveal }, 'Show me the answer')));
          page.parentNode.scrollTop = page.parentNode.scrollHeight; }; });
    });
  }
});

// ---- Missing tile
const MT_SHAPES = ['circle', 'square', 'triangle', 'diamond'], MT_COLS = ['#f03e3e', '#1c7ed6', '#37b24d', '#f59f00'];
// What can differ between tiles: shape or number of sides, colour, how many, filled or not, size, and which way a shape is turned or flipped.
// A turned or flipped tile uses a lopsided triangle, because turning a circle or a square shows nothing.
const MT_RANGE = { shape: [0, 1, 2, 3], sides: [3, 4, 5, 6], colour: [0, 1, 2, 3], count: [1, 2, 3], fill: [0, 1], size: [0, 1, 2], rot: [0, 90, 180, 270], mirror: [0, 1] };
function mtDraw(a, size = 110) {
  const svg = sv('svg', { viewBox: '0 0 100 100', width: size, height: size }), n = a.count, pos = n === 1 ? [[50, 50]] : n === 2 ? [[30, 50], [70, 50]] : [[50, 28], [28, 70], [72, 70]], r = (n === 1 ? 30 : 19) * [0.5, 0.75, 1][a.size == null ? 2 : a.size];
  pos.forEach(([x, y]) => {
    const at = { fill: a.fill ? MT_COLS[a.colour] : '#fff', stroke: MT_COLS[a.colour], 'stroke-width': r < 12 ? 5 : 7, 'stroke-linejoin': 'round' }, poly = pts => sv('polygon', { points: pts.map(p => p.map(v => +v.toFixed(1)).join(',')).join(' '), ...at });
    if ('rot' in a || 'mirror' in a) { const q = r * 0.8, t = poly([[x - q, y + q], [x + q, y + q], [x - q, y - q]]); t.setAttribute('transform', `rotate(${a.rot || 0} ${x} ${y})` + (a.mirror ? ` translate(${2 * x} 0) scale(-1 1)` : '')); return svg.append(t); }
    if ('sides' in a) { const R = r * 1.12; return svg.append(poly([...Array(a.sides).keys()].map(i => { const an = -Math.PI / 2 + i * 2 * Math.PI / a.sides; return [x + R * Math.cos(an), y + R * Math.sin(an) + (a.sides === 3 ? R * 0.2 : 0)]; }))); }
    svg.append(a.shape === 0 ? sv('circle', { cx: x, cy: y, r, ...at }) : a.shape === 1 ? sv('rect', { x: x - r, y: y - r, width: 2 * r, height: 2 * r, ...at }) : a.shape === 2 ? poly([[x, y - r], [x + r, y + r], [x - r, y + r]]) : poly([[x, y - r], [x + r, y], [x, y + r], [x - r, y]]));
  });
  return svg;
}
register({
  id: 'missingtile', name: 'Missing tile', icon: 'missingtile', group: 'Patterns', levels: ['One thing changes along a row', 'Two things change along a row', 'Along, down and slanted', 'Slanted patterns', 'Everything changes'],
  start(ctx) {
    pRounds(ctx, 5, (page, lv, done) => {
      // Every row is different from the other two (one thing is set by the row), and the pattern runs along each row:
      // [things that change along a row, things set by the row, things that change on the slant]
      const plan = [[1, 1, 0], [2, 1, 0], [1, 1, 1], [0, 1, 2], [1, 1, 2]][lv], modes = {}, vals = {};
      // turning and flipping come in from level 3; counting sides from level 2
      const orient = lv >= 2 && Math.random() < 0.5 ? pick(['rot', 'rot', 'mirror']) : null, keys = [orient || (lv >= 1 && Math.random() < 0.4 ? 'sides' : 'shape'), 'colour', 'count', 'fill', 'size'];
      const three = keys.filter(k => MT_RANGE[k].length > 2), rowKey = orient === 'rot' && Math.random() < 0.4 ? 'rot' : pick(three.filter(k => k !== 'rot'));   // the row thing needs three different values
      let rest = shuffle(keys.filter(k => k !== rowKey)); if (orient && orient !== rowKey) rest = [orient].concat(rest.filter(k => k !== orient));   // a turn or flip is always part of the pattern
      keys.forEach(k => {
        const R = MT_RANGE[k];
        if (k === 'sides') vals[k] = Math.random() < 0.5 ? [3, 4, 5, 6] : [6, 5, 4, 3]; else if (k === 'size') vals[k] = Math.random() < 0.5 ? [0, 1, 2] : [2, 1, 0];              // grows or shrinks in order
        else if (k === 'rot') { const s = pick(R), d = pick([90, -90]); vals[k] = [0, 1, 2, 3].map(i => (s + i * d + 720) % 360); }                                              // a quarter turn each step
        else { vals[k] = sample(R, Math.min(3, R.length)); if (vals[k].length < 3) vals[k].push(vals[k][0]); }
        modes[k] = 'const';
      });
      modes[rowKey] = 'row'; rest.slice(0, plan[0]).forEach(k => modes[k] = 'col'); rest.slice(plan[0], plan[0] + plan[2]).forEach(k => modes[k] = 'diag');
      if (modes.size === 'const') vals.size = [2, 2, 2]; const vary = keys.filter(k => modes[k] !== 'const');
      // four tiles in a row when a full turn or a run of sides goes along it, so the whole run can be seen
      const C = lv >= 2 && (modes.rot === 'col' || modes.sides === 'col') ? 4 : 3; window.__mt = { modes, vals, C };
      { const NM = { shape: 'shape', sides: 'number of sides', colour: 'colour', count: 'number of shapes', fill: 'filling', size: 'size', rot: 'turn', mirror: 'flip' }, of = m => keys.filter(k => modes[k] === m).map(k => NM[k]), lst = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0];
        ctx.why = () => [of('col').length ? `Along a row, the ${lst(of('col'))} change${of('col').length > 1 ? '' : 's'}.` : '', `Each row has its own ${lst(of('row'))}.`, of('diag').length ? `The ${lst(of('diag'))} move${of('diag').length > 1 ? '' : 's'} one place along in each new row.` : '', 'Work out each of those for the empty square.'].filter(Boolean).join(' '); }
      const at = (r, c) => { const o = {}; keys.forEach(k => o[k] = vals[k][modes[k] === 'const' ? 0 : modes[k] === 'col' ? c % vals[k].length : modes[k] === 'row' ? r : (r + c) % 3]); return o; }, ans = at(2, C - 1), same = (a, b) => keys.every(k => a[k] === b[k]);
      const grid = el('div', { style: `display:grid;grid-template-columns:repeat(${C},auto);gap:8px;justify-content:center;margin:10px auto` }); for (let r = 0; r < 3; r++) for (let c = 0; c < C; c++) grid.append(el('div', { style: 'border:3px solid #ced4da;border-radius:14px;background:#fff;width:' + (PHONE ? 84 : 118) + 'px;height:' + (PHONE ? 84 : 118) + 'px;display:grid;place-items:center' }, r === 2 && c === C - 1 ? el('b', { style: 'font-size:54px;color:#7048e8' }, '?') : mtDraw(at(r, c), PHONE ? 74 : 104)));
      const opts = [ans]; let guard = 0; while (opts.length < 4 && guard++ < 200) { const o = { ...ans }, k = pick(vary.concat(keys)); o[k] = pick(MT_RANGE[k]); if (!opts.some(x => same(x, o))) opts.push(o); }
      page.append(el('h2', { class: 'bigq' }, 'Which tile finishes the pattern?'), grid); window.__ans = 1; pChoices(page, shuffle(opts).map(o => { const n = mtDraw(o, PHONE ? 64 : 90); n.__o = o; return n; }), n => same(n.__o, ans), done, '');
    });
  }
});

// ---- Growing shapes
const GROW = [
  { f: (n, a, b) => a * n + b, text: (a, b) => `${a} × n` + (b ? ` + ${b}` : ''), pts: (n, a, b) => { const p = []; for (let i = 0; i < n; i++) for (let j = 0; j < a; j++) p.push([i, j, 0]); for (let k = 0; k < b; k++) p.push([k, a, 1]); return p; } },
  { f: n => n * n, text: () => 'n × n', pts: n => { const p = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) p.push([i, j, 0]); return p; } },
  { f: n => n * (n + 1) / 2, text: () => 'n × (n + 1) ÷ 2', pts: n => { const p = []; for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) p.push([i, j, 0]); return p; } },
  { f: n => n * (n + 1), text: () => 'n × (n + 1)', pts: n => { const p = []; for (let i = 0; i <= n; i++) for (let j = 0; j < n; j++) p.push([i, j, 0]); return p; } }
];
register({
  id: 'growing', name: 'Growing shapes', icon: 'growing', group: 'Patterns', levels: ['The next one', 'Two steps ahead', 'Stage 10', 'Stage 20 and beyond', 'Write the rule'],
  start(ctx) {
    pRounds(ctx, 4, (page, lv, done) => {
      const young = ctx.band < 2, kind = lv === 3 || Math.random() < 0.55 ? 0 : young && lv === 4 ? pick([1, 3]) : RI(1, 3), G = GROW[kind], a = RI(2, 4), b = RI(0, 3), val = n => G.f(n, a, b), stage = [4, RI(5, 6), 10, pick([20, 50, 100]), 0][lv], row = el('div', { class: 'row', style: 'justify-content:center;align-items:flex-end;gap:26px' });
      [1, 2, 3].forEach(n => { const pts = G.pts(n, a, b), w = Math.max(...pts.map(p => p[0])) + 1, h = Math.max(...pts.map(p => p[1])) + 1, u = 26, svg = sv('svg', { viewBox: `0 0 ${w * u + 8} ${h * u + 8}`, width: (w * u + 8) * (PHONE ? 0.8 : 1.2), height: (h * u + 8) * (PHONE ? 0.8 : 1.2) }); pts.forEach(p => svg.append(sv('circle', { cx: 4 + p[0] * u + u / 2, cy: 4 + (h - 1 - p[1]) * u + u / 2, r: 10, fill: p[2] ? '#f59f00' : '#7048e8' }))); row.append(el('div', { style: 'text-align:center' }, svg, el('div', { class: 'big' }, 'Stage ' + n), el('div', { class: 'sub' }, val(n) + ' dots'))); });
      page.append(el('h2', { class: 'bigq' }, lv === 4 ? 'Which rule gives the number of dots at stage n?' : `How many dots at stage ${stage}?`), row);
      ctx.why = () => `Count the dots at each stage: ${val(1)}, ${val(2)}, ${val(3)}. The rule is ${G.text(a, b)}, where n is the stage number` + (lv < 4 ? `. For stage ${stage}, put ${stage} in place of n.` : '.');
      if (lv < 4) return pAsk(page, `Stage ${stage} has`, val(stage), ok => { if (ok) page.append(el('div', { class: 'explain' }, 'The rule: ' + G.text(a, b) + ', where n is the stage number.')); done(ok); });
      const right = G.text(a, b), opts = [right]; [GROW[0].text(a + 1, b), GROW[0].text(a, b + 1), GROW[1].text(), GROW[2].text(), GROW[3].text(), GROW[0].text(a, 0)].filter(s => !young || !s.includes('÷')).forEach(t => { if (!opts.includes(t) && opts.length < 4) opts.push(t); }); window.__ans = right; pChoices(page, shuffle(opts), o => o === right, done);
    });
  }
});

// ---- Colour the map: irregular shapes cut from a plane, some joined into bent and many-sided ones
function mapMake(want, W, H) {
  for (let attempt = 0; attempt < 60; attempt++) {
    const m = want + Math.round(want * 0.7), S = [], minD = Math.sqrt(W * H / m) * 0.62; let guard = 0;
    while (S.length < m && guard++ < 4000) { const q = [RI(20, W - 20), RI(20, H - 20)]; if (S.every(s => Math.hypot(s[0] - q[0], s[1] - q[1]) > minD)) S.push(q); }
    if (S.length < m) continue;
    // each cell: the part of the board nearer to its point than to any other. Every edge remembers which neighbour made it (-1 = the outside)
    const cells = S.map((s, i) => {
      let poly = [[0, 0, -1], [W, 0, -1], [W, H, -1], [0, H, -1]];
      S.forEach((t, j) => {
        if (j === i || !poly.length) return; const mx = (s[0] + t[0]) / 2, my = (s[1] + t[1]) / 2, nx = t[0] - s[0], ny = t[1] - s[1], side = q => (q[0] - mx) * nx + (q[1] - my) * ny, out = [];
        for (let k = 0; k < poly.length; k++) { const A = poly[k], B = poly[(k + 1) % poly.length], da = side(A), db = side(B); if (da <= 0) out.push(A.slice()); if ((da < 0 && db > 0) || (da > 0 && db < 0)) { const u = da / (da - db); out.push([A[0] + u * (B[0] - A[0]), A[1] + u * (B[1] - A[1]), da < 0 ? j : A[2]]); } }
        poly = out;
      });
      return poly;
    });
    if (cells.some(c => c.length < 3)) continue;
    const area = c => Math.abs(c.reduce((s, q, k) => { const r = c[(k + 1) % c.length]; return s + q[0] * r[1] - r[0] * q[1]; }, 0)) / 2, len = (c, k) => { const r = c[(k + 1) % c.length]; return Math.hypot(c[k][0] - r[0], c[k][1] - r[1]); };
    // join the smallest shape to a neighbour until the wanted number is left
    const reg = S.map((_, i) => i), regs = () => [...new Set(reg)]; let fail = false;
    while (regs().length > want) {
      const sizes = {}; reg.forEach((r, i) => sizes[r] = (sizes[r] || 0) + area(cells[i])); const small = regs().sort((x, y) => sizes[x] - sizes[y])[0], nb = new Set();
      cells.forEach((c, i) => { if (reg[i] === small) c.forEach((q, k) => { if (q[2] >= 0 && reg[q[2]] !== small && len(c, k) > 30) nb.add(reg[q[2]]); }); });
      if (!nb.size) { fail = true; break; } const to = pick([...nb].sort((x, y) => sizes[x] - sizes[y]).slice(0, 2)); reg.forEach((r, i) => { if (r === small) reg[i] = to; });
    }
    if (fail) continue;
    const ids = regs(), R = reg.map(r => ids.indexOf(r)), share = {};
    cells.forEach((c, i) => c.forEach((q, k) => { const j = q[2]; if (j >= 0 && R[j] !== R[i]) { const key = Math.min(R[i], R[j]) + '-' + Math.max(R[i], R[j]); share[key] = (share[key] || 0) + len(c, k) / 2; } }));
    // two shapes must clearly share a border or clearly not: no hair-thin contacts
    if (Object.values(share).some(v => v < 34)) continue;
    const adj = Array.from({ length: want }, () => new Set()); Object.keys(share).forEach(k => { const [x, y] = k.split('-').map(Number); adj[x].add(y); adj[y].add(x); });
    if (adj.some(s => !s.size)) continue;
    return { cells, reg: R, adj };
  }
  return null;
}
register({
  id: 'colourmap', name: 'Colour the map', icon: 'colourmap', group: 'Patterns', levels: ['5 shapes', '7 shapes', '9 shapes', '12 shapes', '15 shapes'],
  start(ctx) {
    const want = [5, 7, 9, 12, 15][ctx.level], tall = innerHeight > innerWidth, W = tall ? 700 : 1050, H = tall ? 840 : 600, M = mapMake(want, W, H); if (!M) return ctx.restart();
    const { cells, reg, adj } = M; let K = 1; const can = k => { const col = Array(want).fill(-1); return (function go(i) { if (i === want) return true; for (let c = 0; c < k; c++) { if ([...adj[i]].some(j => col[j] === c)) continue; col[i] = c; if (go(i + 1)) return true; col[i] = -1; } return false; })(0); }; while (!can(K)) K++;
    const P = 14, PALc = ['#ff8787', '#74c0fc', '#8ce99a', '#ffd43b'], { svg, bar } = pframe(ctx, W + 2 * P, H + 2 * P), col = Array(want).fill(-1), polys = []; let brush = 0, done = false; ctx.goal(3); window.__dbg = { adj, K, col, reg };
    const paint = () => polys.forEach((pg, i) => { const f = col[reg[i]] < 0 ? '#fff' : PALc[col[reg[i]]]; pg.setAttribute('fill', f); pg.setAttribute('stroke', f); });
    cells.forEach((c, i) => { const pg = sv('polygon', { points: c.map(q => (q[0] + P).toFixed(1) + ',' + (q[1] + P).toFixed(1)).join(' '), fill: '#fff', stroke: '#fff', 'stroke-width': 2, 'data-reg': reg[i] }); svg.append(pg); polys.push(pg); tap(pg, () => { if (done) return; const a = reg[i]; col[a] = col[a] === brush ? -1 : brush; paint(); if (col.every(v => v >= 0)) { const bad = col.some((v, x) => [...adj[x]].some(j => col[j] === v)); if (!bad) { done = true; ctx.earn(3); ctx.win('No neighbours match!'); } else { ctx.miss(); toast('Two shapes that touch are the same colour. Find them and change one.', false); } } }); });
    let d = ''; cells.forEach((c, i) => c.forEach((q, k) => { const r = c[(k + 1) % c.length], j = q[2]; if (j < 0 || (reg[j] !== reg[i] && j > i)) d += `M${(q[0] + P).toFixed(1)} ${(q[1] + P).toFixed(1)}L${(r[0] + P).toFixed(1)} ${(r[1] + P).toFixed(1)}`; })); svg.append(sv('path', { d, stroke: '#343a40', 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none', 'pointer-events': 'none' }));
    const drawBar = () => { bar.innerHTML = ''; for (let c = 0; c < K; c++) bar.append(el('button', { 'data-brush': c, style: `width:64px;height:64px;border-radius:50%;background:${PALc[c]};border:${c === brush ? 6 : 3}px solid #343a40`, onclick: () => { brush = c; drawBar(); } })); bar.append(el('button', { class: 'pill s', id: 'mapReset', style: 'margin-left:18px', onclick: () => { if (done) return; col.fill(-1); paint(); } }, '↺ Reset the map')); }; drawBar();
    ctx.status(`Colour every shape so that no two shapes that touch are the same colour. You only get ${K} colours. Pick a colour, then tap a shape.`);
  }
});

// ---- Matchsticks: move one stick to make the sum true
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' }, SEGREV = {}; Object.keys(SEG).forEach(d => SEGREV[SEG[d].split('').sort().join('')] = +d);
function msEval(tok) { const v = tok.map(t => t.op ? (t.s.has('h') ? (t.s.has('v') ? '+' : '−') : null) : SEGREV[[...t.s].sort().join('')]); if (v.some(x => x == null)) return null; const num = part => part.reduce((s, x) => s * 10 + x, 0), opI = tok.findIndex(t => t.op), a = v[0], b = v[opI + 1], c = num(v.slice(opI + 2)); return (v[opI] === '+' ? a + b : a - b) === c; }
function msMake(lv) {
  for (let t = 0; t < 600; t++) {
    const plus = Math.random() < 0.6, a = RI(0, 9), b = RI(0, 9), c = plus ? a + b : a - b; if (c < 0 || (lv < 3 ? c > 9 : c < 10)) continue;
    const tok = [{ s: new Set(SEG[a]) }, { op: true, s: new Set(plus ? 'hv' : 'h') }].concat([{ s: new Set(SEG[b]) }], String(c).split('').map(d => ({ s: new Set(SEG[d]) }))), moves = [];
    tok.forEach((p, i) => [...p.s].forEach(x => tok.forEach((q, j) => { (q.op ? ['h', 'v'] : 'abcdefg'.split('')).forEach(y => { if (q.s.has(y) || (i === j && x === y)) return; const inOne = i === j, sign = p.op || q.op; if ((lv === 0 && !inOne) || (lv === 1 && (inOne || sign)) || (lv === 2 && !sign)) return; p.s.delete(x); q.s.add(y); if (msEval(tok) === false) moves.push([i, x, j, y]); q.s.delete(y); p.s.add(x); }); })));
    if (!moves.length) continue; const [i, x, j, y] = pick(moves); tok[i].s.delete(x); tok[j].s.add(y); return { tok, fix: [j, y, i, x] };
  }
  return null;
}
register({
  id: 'matchsticks', name: 'Matchsticks', icon: 'matchsticks', group: 'Patterns', levels: ['Inside one number', 'Between numbers', 'The sign can change', 'Bigger sums'],
  start(ctx) {
    pRounds(ctx, 3, (page, lv, done) => {
      const M = msMake(lv); if (!M) return done(true); const start = M.tok.map(t => new Set(t.s)), tok = M.tok, U = 60, GAP = 34, widths = tok.map(t => t.op ? U : U), eqAt = tok.length - (lv >= 3 ? 2 : 1); let held = null, moved = false; window.__ms = M;
      const W = tok.length * (U + GAP) + U + GAP + 40, svg = sv('svg', { viewBox: `0 0 ${W} 190`, style: 'width:100%;max-height:36vh' });
      const SEGXY = { a: [0, 0, 1, 0], b: [1, 0, 1, 1], c: [1, 1, 1, 2], d: [0, 2, 1, 2], e: [0, 1, 0, 2], f: [0, 0, 0, 1], g: [0, 1, 1, 1], h: [0.1, 1, 0.9, 1], v: [0.5, 0.6, 0.5, 1.4] };
      function draw() {
        svg.innerHTML = ''; let x = 20;
        tok.forEach((t, i) => {
          if (i === eqAt) { [0.8, 1.2].forEach(yy => svg.append(sv('line', { x1: x + 6, y1: 35 + yy * U, x2: x + U - 6, y2: 35 + yy * U, stroke: '#c98a00', 'stroke-width': 11, 'stroke-linecap': 'round' }))); x += U + GAP; }
          (t.op ? ['h', 'v'] : 'abcdefg'.split('')).forEach(sg => {
            const [x1, y1, x2, y2] = SEGXY[sg], on = t.s.has(sg), pad = 7, dx = x2 - x1, dy = y2 - y1, ln = sv('line', { x1: x + x1 * U + dx * pad / 1, y1: 35 + y1 * U + dy * pad, x2: x + x2 * U - dx * pad, y2: 35 + y2 * U - dy * pad, stroke: on ? '#e8a33d' : '#dee2e6', 'stroke-width': on ? 12 : 8, 'stroke-linecap': 'round', 'stroke-dasharray': on ? null : '4 10', 'data-seg': i + sg });
            const hit = sv('line', { x1: x + x1 * U, y1: 35 + y1 * U, x2: x + x2 * U, y2: 35 + y2 * U, stroke: 'transparent', 'stroke-width': 34, 'data-hit': i + sg }); svg.append(ln, hit); if (on) svg.append(sv('circle', { cx: x + x2 * U - dx * pad, cy: 35 + y2 * U - dy * pad, r: 8, fill: '#e03131', 'pointer-events': 'none' }));
            tap(hit, () => {
              if (moved) return; if (!held) { if (!on) return; t.s.delete(sg); held = [i, sg]; ctx.status('You are holding a stick. Tap a dotted place to put it down.'); return draw(); }
              if (on) return; t.s.add(sg); if (held[0] === i && held[1] === sg) { held = null; return draw(); } held = null; moved = true; draw();
              const ok = msEval(tok) === true; if (ok) return done(true); toast(msEval(tok) == null ? 'That does not make a number. Try again.' : 'The sum is still not true. Try again.', false); done(false); ctx.after(() => { tok.forEach((q, k) => q.s = new Set(start[k])); moved = false; draw(); }, 1100);
            });
          });
          x += U + GAP;
        });
      }
      page.append(el('h2', { class: 'bigq' }, 'Move one stick to make it true.'), el('p', { class: 'sub' }, 'Tap a stick to pick it up. Then tap a dotted place to put it down.'), svg); draw();
    });
  }
});

// ---- Mirror
function symOf(g, n) { const eq = f => g.every((row, r) => row.every((v, c) => { const [a, b] = f(r, c); return g[a][b] === v; })); return { v: eq((r, c) => [r, n - 1 - c]), h: eq((r, c) => [n - 1 - r, c]), d: eq((r, c) => [c, r]), a: eq((r, c) => [n - 1 - c, n - 1 - r]) }; }
function symShape(n, want) {
  for (let t = 0; t < 2000; t++) {
    const g = Array.from({ length: n }, () => Array.from({ length: n }, () => Math.random() < 0.5 ? 1 : 0));
    const force = f => { for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { const [a, b] = f(r, c); g[a][b] = g[r][c]; } };
    if (want.includes('v')) force((r, c) => [r, n - 1 - c]); if (want.includes('h')) force((r, c) => [n - 1 - r, c]); if (want.includes('d')) force((r, c) => [c, r]); if (want.includes('a')) force((r, c) => [n - 1 - c, n - 1 - r]); if (want.includes('v')) force((r, c) => [r, n - 1 - c]); if (want.includes('h')) force((r, c) => [n - 1 - r, c]);
    const s = symOf(g, n), filled = g.flat().filter(Boolean).length; if (filled < n * n * 0.3 || filled > n * n * 0.75) continue; if ('vhda'.split('').every(k => s[k] === want.includes(k))) return g;
  }
  return null;
}
function symDraw(g, n, o = {}) {
  const S = 60, P = 34, svg = sv('svg', { viewBox: `0 0 ${n * S + 2 * P} ${n * S + 2 * P}`, style: `width:100%;max-height:${o.h || 40}vh` }), rects = [];
  g.forEach((row, r) => row.forEach((v, c) => { const rc = sv('rect', { x: P + c * S, y: P + r * S, width: S, height: S, fill: v ? (o.col || '#7048e8') : '#fff', stroke: '#dee2e6', 'stroke-width': 2, 'data-rc': r + '-' + c }); svg.append(rc); rects.push(rc); }));
  const L = n * S, mid = P + L / 2, lines = { v: [mid, P - 24, mid, P + L + 24], h: [P - 24, mid, P + L + 24, mid], d: [P - 20, P - 20, P + L + 20, P + L + 20], a: [P + L + 20, P - 20, P - 20, P + L + 20] };
  return { svg, rects, lines, S, P };
}
register({
  id: 'mirror', name: 'Mirror', icon: 'mirror', group: 'Patterns', levels: ['Find the mirror line', 'How many mirror lines?', 'Finish the other half', 'A flat or slanted line', 'Two mirror lines'],
  start(ctx) {
    pRounds(ctx, ctx.level < 2 ? 5 : 3, (page, lv, done) => {
      const n = 6;
      if (lv === 0) {
        const axis = pick(['v', 'v', 'h', 'd', 'a']), g = symShape(n, [axis]), D = symDraw(g, n); page.append(el('h2', { class: 'bigq' }, 'Tap the mirror line.'), el('p', { class: 'sub' }, 'Fold along it and both halves would match.'), D.svg); window.__ans = axis;
        return 'vhda'.split('').forEach(k => { const [x1, y1, x2, y2] = D.lines[k], ln = sv('line', { x1, y1, x2, y2, stroke: '#f59f00', 'stroke-width': 7, 'stroke-dasharray': '14 10', 'stroke-linecap': 'round' }), hit = sv('line', { x1, y1, x2, y2, stroke: 'transparent', 'stroke-width': 40, 'data-axis': k }); D.svg.append(ln, hit); tap(hit, () => { const ok = k === axis; ln.setAttribute('stroke', ok ? '#37b24d' : '#f03e3e'); if (ok) ln.removeAttribute('stroke-dasharray'); else toast('Fold there and the halves do not match.', false); done(ok); }); });
      }
      if (lv === 1) { const want = pick([[], ['v'], ['h'], ['v', 'h'], ['v', 'h', 'd', 'a'], ['d'], ['d', 'a']]), g = symShape(n, want); if (!g) return done(true); const D = symDraw(g, n, { h: 36 }), drawn = {}; page.append(el('h2', { class: 'bigq' }, 'How many mirror lines does it have?'), el('p', { class: 'sub' }, 'Drag across the shape to draw a line you want to try. Draw it again to rub it out.'), D.svg); window.__ans = want.length; window.__mir = { D, drawn };
        // a thinking aid only: the child's line snaps to the nearest of the four lines through the middle. It is not marked right or wrong
        const pt = e => { const p = D.svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(D.svg.getScreenCTM().inverse()); return [q.x, q.y]; }, rub = sv('line', { stroke: '#f59f00', 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-opacity': .6, visibility: 'hidden', 'pointer-events': 'none' }); let from = null; D.svg.append(rub); D.svg.style.touchAction = 'none';
        D.svg.addEventListener('pointerdown', e => { e.preventDefault(); from = pt(e); try { D.svg.setPointerCapture(e.pointerId); } catch (_) {} });
        D.svg.addEventListener('pointermove', e => { if (!from) return; const p = pt(e); rub.setAttribute('x1', from[0]); rub.setAttribute('y1', from[1]); rub.setAttribute('x2', p[0]); rub.setAttribute('y2', p[1]); rub.setAttribute('visibility', 'visible'); });
        const end = e => { if (!from) return; const p = pt(e), dx = p[0] - from[0], dy = p[1] - from[1], len = Math.hypot(dx, dy); from = null; rub.setAttribute('visibility', 'hidden'); if (len < 40) return;
          const k = 'vhda'.split('').map(k => { const [x1, y1, x2, y2] = D.lines[k], L = Math.hypot(x2 - x1, y2 - y1); return [Math.abs((dx * (x2 - x1) + dy * (y2 - y1)) / (len * L)), k]; }).sort((x, y) => y[0] - x[0])[0][1];
          if (drawn[k]) { drawn[k].remove(); delete drawn[k]; } else { const [x1, y1, x2, y2] = D.lines[k]; drawn[k] = sv('line', { x1, y1, x2, y2, stroke: '#f59f00', 'stroke-width': 7, 'stroke-dasharray': '14 10', 'stroke-linecap': 'round', 'pointer-events': 'none', 'data-drawn': k }); D.svg.append(drawn[k]); } };
        D.svg.addEventListener('pointerup', end); D.svg.addEventListener('pointercancel', () => { from = null; rub.setAttribute('visibility', 'hidden'); });
        return pChoices(page, [0, 1, 2, 4], o => o === want.length, done, ''); }
      const axes = lv === 2 ? ['v'] : lv === 3 ? [pick(['h', 'd'])] : ['v', 'h'], sol = symShape(n, axes.length === 2 ? ['v', 'h'] : axes) || symShape(n, axes.concat(axes[0] === 'd' ? ['a'] : [])), given = (r, c) => axes.every(k => k === 'v' ? c < n / 2 : k === 'h' ? r < n / 2 : c <= r);
      if (!sol) return done(true); const cur = sol.map((row, r) => row.map((v, c) => given(r, c) ? v : 0)), D = symDraw(cur, n); let fin = false; window.__dbg = { sol, cur };
      axes.forEach(k => { const [x1, y1, x2, y2] = D.lines[k]; D.svg.append(sv('line', { x1, y1, x2, y2, stroke: '#f59f00', 'stroke-width': 7, 'stroke-dasharray': '14 10', 'stroke-linecap': 'round', 'pointer-events': 'none' })); });
      D.rects.forEach((rc, i) => { const r = Math.floor(i / n), c = i % n; if (given(r, c)) return rc.setAttribute('fill', sol[r][c] ? '#7048e8' : '#f1f3f5'); tap(rc, () => { if (fin) return; cur[r][c] = cur[r][c] ? 0 : 1; rc.setAttribute('fill', cur[r][c] ? '#f59f00' : '#fff'); if (cur.every((row, a) => row.every((v, b) => v === sol[a][b]))) { fin = true; done(true); } }); });
      page.append(el('h2', { class: 'bigq' }, axes.length === 2 ? 'Finish it across both mirror lines.' : 'Finish the other half in the mirror.'), el('p', { class: 'sub' }, 'Tap squares to fill them. Tap again to clear.'), D.svg);
    });
  }
});
