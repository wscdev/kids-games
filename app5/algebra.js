'use strict';
// ================= Algebra book
const LCOL = { x: '#d26f00', a: '#c62828', b: '#1565c0', c: '#2e7d32', n: '#6a1b9a', y: '#00838f' };
const TINT = { x: '#f8c56e', a: '#f5a3a3', b: '#a3c7f5', c: '#a6e0a6', n: '#d9bdeb', y: '#a8dde2', r: '#f5a3a3', g: '#a6e0a6', o: '#f8c56e' };
function letters(node, txt) { for (const ch of txt) { if (/[a-z]/.test(ch)) node.append(el('span', { class: 'var', style: 'color:' + (LCOL[ch] || '#222') }, ch)); else node.append(ch); } }
const rich = t => t.replace(/\{(\w)\}/g, (m, c) => `<span style="font-family:Georgia,serif;font-style:italic;font-weight:800;color:${LCOL[c] || '#222'}">${c}</span>`);
function eqNode(str, inputs, cls) {
  const e = el('span', { class: 'eq ' + (cls || '') });
  for (const tok of str.split(' ')) {
    if (tok === '[]') {
      const o = { v: '' }, b = el('button', { class: 'bx in' }); o.b = b;
      b.onclick = async () => { const v = await askInput('num', o.v, 3); if (v == null) return; o.v = v; b.textContent = v; b.classList.remove('good', 'bad'); };
      if (inputs) inputs.push(o); e.append(b);
    } else if (tok[0] === '[') {
      let inner = tok.slice(1, -1), col = null; if (inner.includes(':')) [inner, col] = inner.split(':');
      const b = el('span', { class: 'bx' }); letters(b, inner); const t = col ? TINT[col] : TINT[inner]; if (t) b.style.background = t; else if (inner && inner !== '?') b.style.background = '#e9ecef'; e.append(b);
    } else if (tok[0] === '~') { const h = el('span', { class: 'hl' }); letters(h, tok.slice(1).replace(/_/g, ' ')); e.append(h); }
    else { const s = el('span'); letters(s, tok); e.append(s); }
  }
  return e;
}
// ---------- problem generators (level 1..3)
const AG = {
  1(lv) { const t = RI(4, [10, 15, 20][lv - 1]), a = RI(1, t - 1); return { parts: [pick([`[] + ${a} = ${t}`, `${a} + [] = ${t}`])], ans: t - a }; },
  2(lv) {
    if (lv === 1) { const t = RI(5, 12), a = RI(1, t - 1); return { parts: [`[] + ${a} = ${t}`], ans: t - a }; }
    const a = RI(2, 9), b = RI(2, 9), k = RI(0, lv === 3 ? 3 : 2);
    if (k === 0) return { parts: [`${a} + [] = ${a} + ${b}`], ans: b };
    if (k === 1) return { parts: [`${a} + ${b} = [] + ${a}`], ans: b };
    if (k === 2) { const t = RI(8, 18), c = RI(2, t - 2); return { parts: [`${c} + [] = ${t}`], ans: t - c }; }
    const c = pick([a + 1, a - 1, 10].filter(x => x > 0 && x < a + b && x !== a)); return { parts: [`${a} + ${b} = ${c} + []`], ans: a + b - c };
  },
  3(lv) { const L = pick(['x', 'x', 'n', 'a', 'y']); let t = RI(4, [10, 16, 30][lv - 1]), a = RI(1, t - 1); if (lv === 3 && Math.random() < 0.5) { a = pick([5, 10, 15, 20]); t = a + RI(2, 15); } return { parts: [pick([`${L} + ${a} = ${t}`, `${a} + ${L} = ${t}`]), `${L} = []`], ans: t - a }; },
  4(lv, scaffold) {
    const hi = [12, 20, 50][lv - 1], add = Math.random() < 0.5; let big = RI(5, hi), a = RI(1, Math.min(big - 1, lv < 3 ? 9 : 25));
    if (lv === 3) { a = pick([a, 5, 10, 15, 20]); big = Math.max(big, a + 2); }
    const e = add ? `x + ${a} = ${big}` : `x − ${a} = ${big - a}`, st = add ? `x + ${a} ~−_${a} = ${big} ~−_${a}` : `x − ${a} ~+_${a} = ${big - a} ~+_${a}`;
    return { parts: scaffold ? [e, st, 'x = []'] : [e, 'x = []'], ans: add ? big - a : big };
  },
  5(lv) {
    const k = pick([[2, 3, 5], [2, 3, 4, 5], [2, 3, 4, 5, 10]][lv - 1]), j = RI(2, [4, 5, 6][lv - 1]);
    if (lv === 1 && k === 2 && Math.random() < 0.4) return { parts: [`[x:o] + [x:o] = ${k * j}`, 'x = []'], ans: j };
    return { parts: [lv === 1 ? `${k} × x = ${k * j}` : `${k}x = ${k * j}`, 'x = []'], ans: j };
  },
  6(lv) {
    const N = pick(['Sam', 'Lia', 'Ben', 'Zoe', 'Max', 'Ava', 'Leo', 'Tom', 'Ana', 'Eli', 'Noa', 'Kai']), th = pick(['cars', 'stickers', 'marbles', 'shells', 'cards', 'coins', 'blocks', 'pencils']), k = RI(0, 2);
    if (k === 0) { const t = RI(6, [10, 15, 20][lv - 1]), a = RI(2, t - 2); return { story: `${N} has {x} ${th}. ${N} gets ${a} more. Now ${N} has ${t}.`, eq: `x + ${a} = ${t}`, parts: ['x = []'], ans: t - a, kind: 'add' }; }
    if (k === 1) { const left = RI(3, [7, 10, 14][lv - 1]), a = RI(2, 6); return { story: `${N} had {x} ${th}. ${N} gave away ${a}. ${N} has ${left} left.`, eq: `x − ${a} = ${left}`, parts: ['x = []'], ans: left + a, kind: 'sub' }; }
    const kk = pick([2, 3, 5]), j = RI(2, lv < 3 ? 4 : 5); return { story: `A bag holds {x} ${th}. ${kk} bags hold ${kk * j} ${th}.`, eq: `${kk}x = ${kk * j}`, parts: ['x = []'], ans: j, kind: 'mul' };
  }
};
function drawProblems(idea, lv, count, scaffold) { const out = [], seen = new Set(); let guard = 0; while (out.length < count && guard++ < 500) { const p = AG[idea](lv, scaffold); const k = (p.story || '') + p.parts[0]; if (seen.has(k)) continue; seen.add(k); out.push(p); } return out; }
function mixedProblems(upto, count) { const out = [], seen = new Set(); let guard = 0; while (out.length < count && guard++ < 500) { const r = Math.random(), top = Math.min(upto, 5), n = r < 0.4 ? top : r < 0.7 ? Math.max(1, top - 1) : RI(1, top), p = AG[n](pick([1, 2])); if (seen.has(p.parts[0])) continue; seen.add(p.parts[0]); out.push(p); } return out; }
// ---------- lesson scenes
let lessonTimer = 0;
const SC = {
  box(svg, x, y, label, fill, pop) {
    const g = sv('g', { class: pop ? 'pop' : '' }, sv('rect', { x: x - 42, y: y - 42, width: 84, height: 84, rx: 14, fill: fill || '#fff', stroke: '#343a40', 'stroke-width': 4 }),
      sv('text', { x, y: y + 17, 'text-anchor': 'middle', 'font-size': 50, 'font-weight': 800, fill: LCOL[label] || '#343a40', 'font-style': /[a-z]/.test(label) ? 'italic' : 'normal', 'font-family': /[a-z]/.test(label) ? 'Georgia,serif' : 'inherit', text: label }));
    svg.append(g); return g;
  },
  wt(svg, x, y, n) { svg.append(sv('g', {}, sv('circle', { cx: x, cy: y, r: 38, fill: '#ced4da', stroke: '#343a40', 'stroke-width': 4 }), sv('text', { x, y: y + 15, 'text-anchor': 'middle', 'font-size': 42, 'font-weight': 800, fill: '#343a40', text: n }))); },
  txt(svg, x, y, s, size = 48, fill = '#343a40') { const t = sv('text', { x, y, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 800, fill, text: s }); svg.append(t); return t; },
  dots(svg, x, y, n, o = {}) { for (let i = 0; i < n; i++) { svg.append(sv('circle', { class: o.pop ? 'pop' : '', style: `animation-delay:${(o.delay || 0) + i * 0.13}s`, cx: x + i * 40, cy: y, r: 15, fill: o.fill || '#343a40' })); if (o.nums) svg.append(sv('text', { class: 'pop', style: `animation-delay:${0.2 + i * 0.5}s`, x: x + i * 40, y: y - 28, 'text-anchor': 'middle', 'font-size': 34, 'font-weight': 800, fill: '#e8590c', text: i + 1 })); } },
  balance(svg, L, R, tilt) {
    const g = sv('g'); svg.append(sv('polygon', { points: '400,252 368,320 432,320', fill: '#495057' }), g);
    g.append(sv('line', { x1: 120, y1: 250, x2: 680, y2: 250, stroke: '#343a40', 'stroke-width': 9, 'stroke-linecap': 'round' }));
    const put = (items, cx) => { let x = cx - (items.length - 1) * 48; for (const [k, v] of items) { k === 'b' ? SC.box(g, x, 202, v, TINT[v]) : SC.wt(g, x, 208, v); x += 96; } };
    put(L, 250); put(R, 550);
    if (tilt) { g.style.transformBox = 'view-box'; g.style.transformOrigin = '400px 250px'; g.style.transform = `rotate(${tilt}deg)`; try { g.animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${tilt * 1.3}deg)`, offset: .6 }, { transform: `rotate(${tilt}deg)` }], { duration: 1100, easing: 'ease-out' }); } catch (e) { } }
  },
  line(svg, lo, hi, hops, y = 250) {
    const X = v => 70 + (v - lo) * 660 / (hi - lo); svg.append(sv('line', { x1: 50, y1: y, x2: 750, y2: y, stroke: '#343a40', 'stroke-width': 5, 'stroke-linecap': 'round' }));
    for (let v = lo; v <= hi; v++) svg.append(sv('line', { x1: X(v), y1: y - 10, x2: X(v), y2: y + 10, stroke: '#343a40', 'stroke-width': 4 }), sv('text', { x: X(v), y: y + 44, 'text-anchor': 'middle', 'font-size': 28, 'font-weight': 700, fill: '#495057', text: v }));
    hops.forEach(([a, b], i) => { const h = Math.min(120, Math.abs(X(b) - X(a)) * 0.9 + 30); svg.append(sv('path', { class: 'fade', style: `animation-delay:${i * 0.55}s`, d: `M${X(a)} ${y - 14}Q${(X(a) + X(b)) / 2} ${y - 14 - h} ${X(b)} ${y - 14}`, fill: 'none', stroke: PAL[i % PAL.length], 'stroke-width': 7, 'stroke-linecap': 'round' }), sv('text', { class: 'pop', style: `animation-delay:${0.25 + i * 0.55}s`, x: (X(a) + X(b)) / 2, y: y - 22 - h / 2, 'text-anchor': 'middle', 'font-size': 32, 'font-weight': 800, fill: PAL[i % PAL.length], text: i + 1 })); });
  },
  bar(svg, parts, total) {
    const tw = parts.reduce((s, p) => s + p[1], 0); let x = 150;
    for (const [lab, w] of parts) { const pw = 500 * w / tw; svg.append(sv('rect', { class: 'fade', x, y: 130, width: pw, height: 90, fill: TINT[lab] || '#dee2e6', stroke: '#343a40', 'stroke-width': 4 })); SC.txt(svg, x + pw / 2, 192, lab, 50, LCOL[lab] || '#343a40'); x += pw; }
    svg.append(sv('path', { d: 'M150 245V265H650V245', fill: 'none', stroke: '#343a40', 'stroke-width': 4 })); SC.txt(svg, 400, 312, total, 40);
  }
};
const B_ = v => ['b', v], W_ = v => ['w', v];
const dotsScene = stage => svg => {
  SC.box(svg, 110, 180, stage >= 3 ? '4' : '?', stage >= 3 ? '#ffec99' : '#fff', stage === 3); SC.txt(svg, 190, 196, '+');
  SC.dots(svg, 235, 180, 3, { pop: stage === 0, fill: stage >= 1 ? '#adb5bd' : '#343a40' }); SC.txt(svg, 370, 196, '=');
  if (stage === 0) SC.dots(svg, 420, 180, 7, { pop: true, delay: 0.4 });
  else { SC.dots(svg, 420, 180, 3, { fill: '#adb5bd' }); SC.dots(svg, 570, 180, 4, { nums: stage >= 2, pop: stage === 1 }); }
};
const IDEAS = [
  {
    name: 'The mystery box', emoji: '📦', hint: 'Count on from the number you know, up to the total.', lesson: [
      { t: 'Some dots are hiding in the box.', s: dotsScene(0), e: '[?] + 3 = 7' },
      { t: 'The box and 3 dots make 7 dots. Match 3 dots on each side. They turn grey.', s: dotsScene(1), e: '[?] + 3 = 7' },
      { t: 'Count the dots that are left over: 1, 2, 3, 4.', s: dotsScene(2), e: '[?] + 3 = 7' },
      { t: 'So the box hides 4. Check it: 4 + 3 = 7. Yes!', s: dotsScene(3), e: '[4] + 3 = 7' },
      { t: 'A mystery box is a number we do not know <b>yet</b>. Finding it is called <b>algebra</b>.', s: dotsScene(3), e: '[4] + 3 = 7' }]
  },
  {
    name: 'The balance', emoji: '⚖️', hint: 'Take the same from both sides, so the box is alone.', lesson: [
      { t: 'A balance stays flat when both sides weigh the same.', s: s => SC.balance(s, [B_('?'), W_(3)], [W_(7)]), e: '[?] + 3 = 7' },
      { t: 'What if we take 3 from one side only? It tips!', s: s => SC.balance(s, [B_('?')], [W_(7)], 9), e: '[?] + 3 = 7' },
      { t: 'Take the <b>same</b> from <b>both</b> sides and it stays flat. 7 take away 3 is 4.', s: s => SC.balance(s, [B_('?')], [W_(4)]), e: '[?] = 4' },
      { t: 'The box is alone. It weighs 4. The = sign means "the same as".', s: s => SC.balance(s, [B_('4')], [W_(4)]), e: '[4] + 3 = 7' }]
  },
  {
    name: 'A letter is a box', emoji: '🔤', hint: 'The letter is just a box with a name. Count on to find it.', lesson: [
      { t: 'Drawing boxes takes a long time.', s: s => { SC.box(s, 400, 180, '?', '#fff', true); }, e: '[?] + 5 = 12' },
      { t: 'Mathematicians write a <b>letter</b> instead. {x} is just a name for the mystery number.', s: s => { SC.box(s, 260, 180, '?'); SC.txt(s, 400, 200, '→', 70, '#868e96'); const t = SC.txt(s, 540, 215, 'x', 120, LCOL.x); t.setAttribute('font-style', 'italic'); t.setAttribute('font-family', 'Georgia,serif'); t.setAttribute('class', 'pop'); }, e: 'x + 5 = 12' },
      { t: '5 and what make 12? Count on from 5.', s: s => SC.line(s, 5, 12, [[5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12]]), e: 'x + 5 = 12' },
      { t: 'That is 7 hops. So {x} = 7. Check: 7 + 5 = 12. Yes!', s: s => SC.line(s, 5, 12, []), e: 'x = 7' },
      { t: 'Any letter will do: {n}, {a}, {y}. A number sentence like this is called an <b>equation</b>.', s: s => { ['n', 'a', 'y'].forEach((L, i) => { const g = SC.box(s, 250 + i * 150, 180, L, TINT[L], true); g.style.animationDelay = i * 0.25 + 's'; }); }, e: 'n + 2 = 9' }]
  },
  {
    name: 'Undo it', emoji: '↩️', hint: 'Whatever you do to one side, do the same to the other side.', lesson: [
      { t: 'We want {x} all alone.', s: s => SC.balance(s, [B_('x'), W_(5)], [W_(12)]), e: 'x + 5 = 12' },
      { t: 'Take 5 from the left side <b>only</b>... it tips! The sides are not the same any more.', s: s => SC.balance(s, [B_('x')], [W_(12)], 9), e: 'x + 5 = 12' },
      { t: '<b>The golden rule:</b> whatever you do to one side, do the <b>same</b> to the other side.', s: s => SC.balance(s, [B_('x')], [W_(7)]), e: 'x + 5 ~−_5 = 12 ~−_5' },
      { t: '+ 5 and − 5 undo each other. Only {x} is left.', s: s => SC.balance(s, [B_('x')], [W_(7)]), e: 'x = 7' },
      { t: 'To undo a take away, <b>add</b> to both sides.', s: s => { SC.txt(s, 400, 150, '− 4', 90, '#f03e3e'); SC.txt(s, 400, 260, '+ 4', 90, '#37b24d').setAttribute('class', 'pop'); }, e: ['x − 4 ~+_4 = 9 ~+_4', 'x = 13'] }]
  },
  {
    name: 'Boxes that match', emoji: '🟧', hint: 'Count up in jumps. How many jumps to reach the total?', lesson: [
      {
        t: 'Three boxes, three <b>different</b> colours. Together they make 12. Different colours can hide different numbers.', e: 'a + b + c = 12', s: s => {
          const sets = [['a', 'b', 'c'], ['3', '4', '5'], ['2', '2', '8'], ['4', '4', '4']]; let k = 0;
          const draw = () => { s.innerHTML = ''; ['a', 'b', 'c'].forEach((L, i) => { SC.box(s, 180 + i * 150, 180, sets[k][i], TINT[L], k > 0); if (i < 2) SC.txt(s, 255 + i * 150, 196, '+'); }); SC.txt(s, 610, 196, '= 12'); if (k === 3) SC.txt(s, 400, 310, 'They can even be the same!', 30, '#868e96'); k = (k + 1) % 4; };
          draw(); lessonTimer = setInterval(draw, 1700);
        }
      },
      { t: 'Now three boxes of the <b>same</b> colour. Same colour means <b>same number</b>. Every time.', s: s => { [0, 1, 2].forEach(i => { SC.box(s, 180 + i * 150, 180, 'x', TINT.x, true); if (i < 2) SC.txt(s, 255 + i * 150, 196, '+'); }); SC.txt(s, 610, 196, '= 12'); }, e: 'x + x + x = 12' },
      { t: 'Only one answer now. Count up in 3s to find it.', s: s => SC.line(s, 0, 12, [[0, 3], [3, 6], [6, 9], [9, 12]]), e: 'x + x + x = 12' },
      { t: '3, 6, 9, 12. That is 4 jumps. So each box hides 4.', s: s => { [0, 1, 2].forEach(i => { SC.box(s, 180 + i * 150, 180, '4', TINT.x, true); if (i < 2) SC.txt(s, 255 + i * 150, 196, '+'); }); SC.txt(s, 610, 196, '= 12'); }, e: 'x = 4' },
      { t: 'A letter works just like a colour. The same letter is always the same number. <b>3{x}</b> means 3 times {x}.', s: s => { [0, 1, 2].forEach(i => SC.box(s, 250 + i * 150, 180, 'x', TINT.x, true)); }, e: ['3 × x = 12', '3x = 12'] }]
  },
  {
    name: 'Story problems', emoji: '📖', hint: 'Give the mystery number a letter. "Gets more" means add. "Gave away" means take away.', lesson: [
      { t: 'Mia has some marbles. We do not know how many, so we call it {x}.', s: s => { SC.box(s, 300, 180, 'x', TINT.x, true); SC.txt(s, 300, 290, 'Mia\'s marbles', 30, '#868e96'); } },
      { t: 'Dad gives her 5 more. Now she has 12.', s: s => { SC.box(s, 200, 180, 'x', TINT.x); SC.txt(s, 285, 196, '+'); SC.dots(s, 335, 180, 5, { pop: true, fill: '#339af0' }); SC.txt(s, 590, 196, '= 12'); } },
      { t: 'Draw it as a bar. {x} and 5 make 12.', s: s => SC.bar(s, [['x', 7], ['5', 5]], '12 in all'), e: 'x + 5 = 12' },
      { t: 'Take 5 from both sides.', s: s => SC.bar(s, [['x', 7], ['5', 5]], '12 in all'), e: ['x + 5 ~−_5 = 12 ~−_5', 'x = 7'] },
      { t: 'Mia had 7 marbles. Check: 7 + 5 = 12. Yes! <b>Name it, write it, solve it, check it.</b>', s: s => { SC.dots(s, 150, 180, 7, { pop: true, fill: '#f59f00' }); SC.txt(s, 440, 196, '+'); SC.dots(s, 480, 180, 5, { fill: '#339af0' }); } }]
  }
];
// ---------- "Your go" puzzles, generated fresh every time: p = prompt, h = hint, a = answers, x = explanation
const E = (...parts) => ({ eq: parts });
function makeTries(i) {
  const T = [], used = new Set();
  const gens = [
    () => {
      const k = T.length, t = RI(5, k < 2 ? 9 : 12), a = RI(1, t - 2), ans = t - a;
      if (k === 1) { const b = RI(1, 3), tt = RI(b + 2, 7); return { p: { dots: [b, tt] }, h: `Cover up ${b} of the ${tt} dots with your finger. How many can you still see?`, a: [tt - b], x: `The box hides ${tt - b}. Take ${b} away from ${tt} and ${tt - b} are left.` }; }
      if (k === 3) return { p: E(`${a} + [] = ${t}`), h: `The box can come second. It is still a mystery number. Count on from ${a}.`, a: [ans], x: `The box hides ${ans}, because ${a} + ${ans} = ${t}.` };
      if (k === 4) { const t2 = RI(8, 15); return { p: E(`[] + 1 = ${t2}`), h: `Which number comes just before ${t2}?`, a: [t2 - 1], x: `The box hides ${t2 - 1}, because ${t2 - 1} + 1 = ${t2}.` }; }
      return { p: E(`[] + ${a} = ${t}`), h: k ? `Count on from ${a} until you reach ${t}.` : `Start at ${a}. How many more do you need to get to ${t}? Use your fingers.`, a: [ans], x: `The box hides ${ans}, because ${ans} + ${a} = ${t}.` };
    },
    () => {
      const k = T.length;
      if (k < 2) { const t = RI(5, 10), a = RI(1, t - 2); return { p: { scale: [[B_('?'), W_(a)], [W_(t)]], eq: ['[?] = []'] }, h: k ? 'What must you take from both sides, so that the box is alone?' : `Take ${a} from both sides. What is left on the right?`, a: [t - a], x: `The box weighs ${t - a}. Take ${a} from both sides. ${t} take away ${a} is ${t - a}.` }; }
      if (k === 2) { const h = RI(2, 6); return { p: { scale: [[B_('?'), B_('?')], [W_(2 * h)]], eq: ['[?] = []'] }, h: `Both boxes weigh the same. Two of what make ${2 * h}?`, a: [h], x: `Each box weighs ${h}, because ${h} + ${h} = ${2 * h}.` }; }
      if (k === 3) { const t = RI(8, 14), a = RI(2, t - 3); return { p: E(`[] + ${a} = ${t}`), h: 'Picture it on a balance. What would you take from both sides?', a: [t - a], x: `The box hides ${t - a}. Take ${a} from both sides. ${t} take away ${a} is ${t - a}.` }; }
      const a = RI(3, 9), b = RI(2, 9); return { p: E(`${a} + [] = ${a} + ${b}`), h: 'Look closely before you add anything. What is the same on both sides?', a: [b], x: `The box hides ${b}. Both sides have a ${a}, so the rest must match too. No adding needed!` };
    },
    () => {
      const k = T.length, L = ['n', 'a', 'x', 'y', 'x'][k];
      if (k === 4) { const h = RI(3, 9); return { p: E(`x + x = ${2 * h}`, 'x = []'), h: `Both {x}s are the same number. Which number plus itself makes ${2 * h}?`, a: [h], x: `{x} = ${h}, because ${h} + ${h} = ${2 * h}.` }; }
      const t = RI(6, 14), a = RI(2, t - 2), second = k === 3;
      return { p: E(second ? `${a} + ${L} = ${t}` : `${L} + ${a} = ${t}`, `${L} = []`), h: [`{${L}} is just a box with a different name. Count on from ${a}.`, `What do you add to ${a} to make ${t}?`, `Cover the {${L}} with your finger. Which number is hiding under it?`, `The letter can come second. Count on from ${a}.`][k], a: [t - a], x: `{${L}} = ${t - a}, because ${second ? `${a} + ${t - a}` : `${t - a} + ${a}`} = ${t}.` };
    },
    () => {
      const k = T.length, L = k === 4 ? 'n' : 'x';
      if (k === 1 || k === 3) { const a = RI(2, 6), r = RI(4, 12); return { p: E(`x − ${a} = ${r}`, 'x = []'), h: k === 1 ? `Someone took ${a} away. What would put it back? Do it to both sides.` : `Will {x} be bigger than ${r} or smaller than ${r}? Think about what was taken away.`, a: [r + a], x: `{x} = ${r + a}. Add ${a} to both sides: ${r} + ${a} = ${r + a}. Check: ${r + a} − ${a} = ${r}.` }; }
      const a = k === 4 ? pick([10, 20]) : RI(2, 8), t = a + RI(3, 15);
      return { p: E(`${L} + ${a} = ${t}`, `${L} = []`), h: k === 0 ? `What undoes + ${a}? Do it to both sides.` : k === 2 ? 'Take the same number from both sides, so that {x} is all alone.' : 'What has to go, so that {n} is alone?', a: [t - a], x: `{${L}} = ${t - a}. Take ${a} from both sides: ${t} − ${a} = ${t - a}.` };
    },
    () => {
      const k = T.length;
      if (k === 0) { const h = RI(2, 6); return { p: E(`[x:o] + [x:o] = ${2 * h}`, 'x = []'), h: `Same colour, same number. Two of what make ${2 * h}?`, a: [h], x: `{x} = ${h}, because ${h} + ${h} = ${2 * h}.` }; }
      if (k === 3) { const s = RI(4, 7); return { p: E(`[a:r] + [b:b] = ${s}`, `[] + [] = ${s}`), h: 'Different colours can hide different numbers. So there is more than one right answer!', a: v => v.length === 2 && v[0] + v[1] === s, x: `Lots of answers work. Any two numbers that make ${s} are right, like 1 and ${s - 1}.` }; }
      const m = k === 1 ? 2 : k === 2 ? pick([3, 4]) : pick([5, 10]), j = RI(2, k === 4 ? 4 : 5), seq = Array.from({ length: j }, (_, q) => m * (q + 1)).join(', ');
      return { p: E(k === 1 ? `${m} × x = ${m * j}` : `${m}x = ${m * j}`, 'x = []'), h: k === 1 ? `Count up in ${m}s until you get to ${m * j}. How many jumps did you make?` : k === 2 ? `${m}{x} means ${m} times {x}. Count up in ${m}s.` : `Count up in ${m}s on your fingers. Each finger is one jump.`, a: [j], x: `{x} = ${j}. Count up in ${m}s: ${seq}. That is ${j} jumps.` };
    },
    () => {
      const q = AG[6](1), h = { add: '"Gets more" means add. So it starts {x} + ...', sub: '"Gave away" means they are gone. Which sign will you use?', mul: 'Each bag holds {x}. How do we write that many lots of {x}?' }[q.kind];
      return { p: { story: q.story, eq: ['x = []'] }, h, a: [q.ans], x: `${q.eq.replace(/x/g, '{x}')}, so {x} = ${q.ans}.` };
    }];
  let guard = 0;
  while (T.length < 5 && guard++ < 300) { const t = gens[i](), key = JSON.stringify(t.p); if (used.has(key)) continue; used.add(key); T.push(t); }
  return T;
}
