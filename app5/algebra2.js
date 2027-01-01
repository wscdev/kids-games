'use strict';
// ================= Algebra: thirteen chapters. Passing a chapter's check opens more games.
const machScene = (rows, rule) => svg => rows.forEach(([a, b], i) => {
  const y = 62 + i * 100; SC.box(svg, 170, y, String(a), '#fff'); SC.txt(svg, 270, y + 16, '→');
  svg.append(sv('rect', { x: 320, y: y - 40, width: 170, height: 80, rx: 16, fill: '#e5dbff', stroke: '#343a40', 'stroke-width': 4 })); SC.txt(svg, 405, y + 14, rule || '?', 40, '#5f3dc4'); SC.txt(svg, 540, y + 16, '→'); SC.box(svg, 640, y, String(b), '#ffec99', true);
});
const gridScene = (px, py) => svg => {
  const X = v => 250 + v * 55, Y = v => 300 - v * 50;
  for (let v = 0; v <= 5; v++) { svg.append(sv('line', { x1: X(v), y1: Y(0), x2: X(v), y2: Y(5), stroke: '#ced4da', 'stroke-width': 3 }), sv('line', { x1: X(0), y1: Y(v), x2: X(5), y2: Y(v), stroke: '#ced4da', 'stroke-width': 3 })); SC.txt(svg, X(v), Y(0) + 34, v, 26, '#495057'); if (v) SC.txt(svg, X(0) - 26, Y(v) + 9, v, 26, '#495057'); }
  svg.append(sv('path', { class: 'fade', d: `M${X(0)} ${Y(0)}H${X(px)}V${Y(py)}`, fill: 'none', stroke: '#f59f00', 'stroke-width': 7, 'stroke-linecap': 'round' }), sv('circle', { class: 'pop', cx: X(px), cy: Y(py), r: 15, fill: '#e8590c' })); SC.txt(svg, X(px) + 70, Y(py) - 12, `(${px}, ${py})`, 34, '#e8590c');
};
const NAMES = ['Sam', 'Lia', 'Ben', 'Zoe', 'Max', 'Ava', 'Leo', 'Tom', 'Ana', 'Eli', 'Noa', 'Kai'], THINGS = ['cars', 'stickers', 'marbles', 'shells', 'cards', 'coins', 'blocks', 'pencils'];
const NEWCH = [
  {
    name: 'The secret rule', hint: 'Look at what happens to each number. Is it getting bigger by the same amount every time, or is it being doubled?', lesson: [
      { t: 'This machine has a <b>secret rule</b>. A number goes in. A different number comes out.', s: machScene([[2, 5]]) },
      { t: 'In goes 2, out comes 5. In goes 4, out comes 7. In goes 6, out comes 9.', s: machScene([[2, 5], [4, 7], [6, 9]]) },
      { t: 'What did the machine do each time? It <b>added 3</b>. That is the rule.', s: machScene([[2, 5], [4, 7], [6, 9]], '+ 3') },
      { t: 'We can write the rule with a letter. Whatever goes in is {n}. What comes out is {n} + 3.', s: machScene([['n', 'n + 3']], '+ 3'), e: 'n → n + 3' },
      { t: 'Some machines double. In goes {n}, out comes 2{n}. Find the rule first. Then you can use it on any number.', s: machScene([[3, 6], [5, 10]], '× 2'), e: 'n → 2n' }],
    gen(lv) {
      const t = lv === 1 ? pick(['+', '+', '−']) : lv === 2 ? pick(['×', '×', '+', '−']) : '×+', k = t === '×' || t === '×+' ? RI(2, lv === 2 ? 5 : 4) : RI(2, 9), c = RI(1, 5);
      const f = n => t === '+' ? n + k : t === '−' ? n - k : t === '×' ? n * k : n * k + c, rule = t === '+' ? 'add ' + k : t === '−' ? 'take away ' + k : t === '×' ? 'times ' + k : `times ${k}, then add ${c}`;
      const ins = sample([...Array(8).keys()].map(i => i + (t === '−' ? k + 1 : 1)), 3).sort((a, b) => a - b), back = lv > 1 && Math.random() < 0.3;
      return { parts: [`${ins[0]} → ${f(ins[0])}`, `${ins[1]} → ${f(ins[1])}`, back ? `[] → ${f(ins[2])}` : `${ins[2]} → []`], ans: back ? ins[2] : f(ins[2]), x: `The rule is: ${rule}.` };
    }
  },
  {
    name: 'Undo times', hint: 'Times is undone by sharing equally. Share the total into that many equal piles.', lesson: [
      { t: 'Three boxes weigh 12. Every box hides the same number.', s: s => SC.balance(s, [B_('x'), B_('x'), B_('x')], [W_(12)]), e: '3x = 12' },
      { t: 'Share the 12 into <b>three equal piles</b>, one pile for each box.', s: s => { [0, 1, 2].forEach(i => { SC.box(s, 200 + i * 200, 110, 'x', TINT.x); SC.dots(s, 140 + i * 200, 230, 4, { pop: true, delay: i * 0.5, fill: '#f59f00' }); }); }, e: 'x = 12 ÷ 3' },
      { t: 'Each box gets 4. So {x} = 4. Check: 3 × 4 = 12. Yes!', s: s => SC.balance(s, [B_('x')], [W_(4)]), e: 'x = 4' },
      { t: '<b>Times is undone by sharing.</b> And sharing is undone by times: if {x} ÷ 2 = 5, then {x} = 5 × 2.', s: s => { SC.txt(s, 400, 150, '× 3', 90, '#f03e3e'); SC.txt(s, 400, 260, '÷ 3', 90, '#37b24d').setAttribute('class', 'pop'); }, e: ['x ÷ 2 = 5', 'x = 10'] }],
    gen(lv) {
      const k = lv === 1 ? pick([2, 3, 5, 10]) : RI(2, lv === 2 ? 9 : 12), j = RI(2, lv === 1 ? 6 : 9);
      if (lv > 1 && Math.random() < 0.35) return { parts: [`x ÷ ${k} = ${j}`, 'x = []'], ans: k * j, x: `Sharing is undone by times. {x} = ${j} × ${k} = ${k * j}.` };
      return { parts: [`${k}x = ${k * j}`, 'x = []'], ans: j, x: `Share ${k * j} into ${k} equal piles. {x} = ${k * j} ÷ ${k} = ${j}.` };
    }
  },
  {
    name: 'Two steps', hint: 'First get rid of the loose number, by doing the same to both sides. Then share to find one x.', lesson: [
      { t: 'Two boxes and 3 more weigh 11. There are two things to undo.', s: s => SC.balance(s, [B_('x'), B_('x'), W_(3)], [W_(11)]), e: '2x + 3 = 11' },
      { t: '<b>Step 1.</b> Take 3 from both sides. Now two boxes weigh 8.', s: s => SC.balance(s, [B_('x'), B_('x')], [W_(8)]), e: ['2x + 3 ~−_3 = 11 ~−_3', '2x = 8'] },
      { t: '<b>Step 2.</b> Share the 8 into two equal piles. Each box weighs 4.', s: s => SC.balance(s, [B_('x')], [W_(4)]), e: ['2x = 8', 'x = 4'] },
      { t: 'Check it: 2 × 4 + 3 = 11. Yes! <b>Loose numbers first, then share.</b>', s: s => { SC.txt(s, 400, 140, '1.  − 3', 70, '#1c7ed6'); SC.txt(s, 400, 250, '2.  ÷ 2', 70, '#37b24d').setAttribute('class', 'pop'); } }],
    gen(lv) {
      const k = lv === 1 ? 2 : RI(2, lv === 2 ? 4 : 6), j = RI(2, lv === 3 ? 9 : 6), a = RI(1, 9), add = lv === 1 || Math.random() < 0.6, t = add ? k * j + a : k * j - a;
      if (!add && t < 1) return this.gen(lv);
      return { parts: [`${k}x ${add ? '+' : '−'} ${a} = ${t}`, 'x = []'], ans: j, x: `${add ? 'Take ' + a + ' from' : 'Add ' + a + ' to'} both sides: ${k}{x} = ${k * j}. Then share by ${k}: {x} = ${j}.` };
    }
  },
  {
    name: 'Letters on both sides', hint: 'There is an x on both sides. Take one x away from each side. The balance stays level.', lesson: [
      { t: 'This time there is an {x} on <b>both</b> sides.', s: s => SC.balance(s, [B_('x'), W_(6)], [B_('x'), B_('x')]), e: 'x + 6 = 2x' },
      { t: 'Take one {x} from <b>each</b> side. We took the same from both, so it stays level.', s: s => SC.balance(s, [W_(6)], [B_('x')]), e: ['x + 6 ~−_x = 2x ~−_x', '6 = x'] },
      { t: 'So {x} = 6. Check: 6 + 6 = 12, and 2 × 6 = 12. Both sides match!', s: s => SC.balance(s, [W_(6), W_(6)], [W_(12)]) },
      { t: 'Always collect the {x}s on one side first. Then solve it like before.', s: s => SC.balance(s, [B_('x'), B_('x'), W_(3)], [B_('x'), W_(7)]), e: ['2x + 3 = x + 7', 'x + 3 = 7', 'x = 4'] }],
    gen(lv) {
      const j = RI(2, lv === 1 ? 9 : 12), a = RI(1, 9), k = lv === 3 ? 3 : 2;
      if (lv === 1) return Math.random() < 0.5 ? { parts: [`x + ${j} = 2x`, 'x = []'], ans: j, x: `Take one {x} from each side: ${j} = {x}.` } : { parts: [`3x = x + ${2 * j}`, 'x = []'], ans: j, x: `Take one {x} from each side: 2{x} = ${2 * j}, so {x} = ${j}.` };
      return { parts: [`${k}x + ${a} = x + ${(k - 1) * j + a}`, 'x = []'], ans: j, x: `Take one {x} from each side, then take ${a} from each side: ${k - 1 > 1 ? (k - 1) + '{x}' : '{x}'} = ${(k - 1) * j}, so {x} = ${j}.` };
    }
  },
  {
    name: 'More than and less than', hint: 'Try a number. Does it make the sentence true? The small, pointed end always points at the smaller side.', lesson: [
      { t: 'The sign > means <b>more than</b>. The sign < means <b>less than</b>. The pointed end points at the smaller number.', s: s => { SC.txt(s, 250, 200, '7 > 4', 80); SC.txt(s, 560, 200, '3 < 9', 80, '#1c7ed6'); } },
      { t: '{x} > 4 means {x} is more than 4. It could be 5, or 6, or 7, or lots of other numbers.', s: s => { SC.line(s, 0, 10, [], 200); [5, 6, 7, 8, 9, 10].forEach((v, i) => s.append(sv('circle', { class: 'pop', style: `animation-delay:${i * 0.15}s`, cx: 70 + v * 66, cy: 200, r: 16, fill: '#37b24d' }))); }, e: 'x > 4' },
      { t: 'Now a harder one. Which numbers make {x} + 2 more than 7? Try 5: 5 + 2 = 7. That is not more than 7.', s: s => { SC.line(s, 0, 10, [[5, 7]], 220); }, e: 'x + 2 > 7' },
      { t: 'Try 6: 6 + 2 = 8. Yes, 8 is more than 7. So {x} can be 6, or anything bigger. The <b>smallest</b> it can be is 6.', s: s => { SC.line(s, 0, 10, [[6, 8]], 220); }, e: ['x + 2 > 7', 'x > 5'] }],
    gen(lv) {
      const a = RI(1, 9), t = RI(a + 2, a + 12), k = RI(0, lv === 1 ? 1 : lv === 2 ? 2 : 3);
      if (k === 0) return { story: 'What is the <b>smallest</b> whole number {x} can be?', eq: `x + ${a} > ${t}`, parts: ['x = []'], ans: t - a + 1, x: `{x} must be more than ${t - a}. The smallest is ${t - a + 1}, because ${t - a + 1} + ${a} = ${t + 1}.` };
      if (k === 1) return { story: 'What is the <b>biggest</b> whole number {x} can be?', eq: `x < ${t}`, parts: ['x = []'], ans: t - 1, x: `Less than ${t} means ${t - 1} or smaller.` };
      if (k === 2) return { story: 'What is the <b>biggest</b> whole number {x} can be?', eq: `x − ${a} < ${t}`, parts: ['x = []'], ans: t + a - 1, x: `{x} must be less than ${t + a}. The biggest is ${t + a - 1}.` };
      const m = RI(2, 4), q = RI(3, 9); return { story: 'What is the <b>smallest</b> whole number {x} can be?', eq: `${m}x > ${m * q}`, parts: ['x = []'], ans: q + 1, x: `${m} × ${q} is exactly ${m * q}, so {x} must be more than ${q}. The smallest is ${q + 1}.` };
    }
  },
  {
    name: 'Two letters', hint: 'Use one clue to find numbers that fit. Then check them with the other clue.', lesson: [
      { t: 'Two mystery numbers, {x} and {y}. Together they make 10. Lots of pairs work: 1 and 9, 5 and 5, 7 and 3.', s: s => { SC.box(s, 280, 180, 'x', TINT.x, true); SC.txt(s, 370, 196, '+'); SC.box(s, 460, 180, 'y', TINT.y, true); SC.txt(s, 590, 196, '= 10'); }, e: 'x + y = 10' },
      { t: 'Here is a <b>second clue</b>: {x} is 2 more than {y}. Only one pair fits both clues.', s: s => { SC.box(s, 280, 180, '6', TINT.x, true); SC.txt(s, 370, 196, '+'); SC.box(s, 460, 180, '4', TINT.y, true); SC.txt(s, 590, 196, '= 10'); }, e: ['x + y = 10', 'x − y = 2'] },
      { t: 'If we know one letter, we can find the other. When {x} is 3, {y} = {x} + 2 = 5.', s: machScene([[3, 5]], '+ 2'), e: ['y = x + 2', 'y = 5'] },
      { t: 'Two numbers can also be a <b>place</b>. (3, 2) means go 3 across, then 2 up. The first number is {x}. The second is {y}.', s: gridScene(3, 2), e: '( x , y ) = ( 3 , 2 )' }],
    gen(lv) {
      if (lv === 1) { const a = RI(1, 9), v = RI(1, 9), m = Math.random() < 0.3 ? RI(2, 3) : 0; return { story: `When {x} is ${v}, what is {y}?`, eq: m ? `y = ${m}x` : `y = x + ${a}`, parts: ['y = []'], ans: m ? m * v : v + a, x: m ? `{y} = ${m} × ${v} = ${m * v}.` : `{y} = ${v} + ${a} = ${v + a}.` }; }
      if (lv === 2 || Math.random() < 0.5) { const y = RI(1, 8), x = y + RI(1, 7); return { story: 'Find both numbers.', eq: `x + y = ${x + y}`, eq2: `x − y = ${x - y}`, parts: ['x = []', 'y = []'], ans: [x, y], x: `{x} = ${x} and {y} = ${y}. Check: ${x} + ${y} = ${x + y} and ${x} − ${y} = ${x - y}.` }; }
      const a = RI(1, 9), b = RI(1, 9); return { story: `Start at (0, 0). Go ${a} across and ${b} up. Where are you?`, parts: ['x = []', 'y = []'], ans: [a, b], x: `Across comes first, so {x} = ${a}. Up comes second, so {y} = ${b}. The point is (${a}, ${b}).` };
    }
  }
];
const CH = IDEAS.slice(0, 5).concat(NEWCH, [Object.assign({}, IDEAS[5], { name: 'Stories into equations' })]);
function chapGen(n, lv, scaffold) {
  if (n <= 5) return AG[n](lv, scaffold);
  if (n < 12) return NEWCH[n - 6].gen(lv);
  if (lv === 3 && Math.random() < 0.5) { const N = pick(NAMES), th = pick(THINGS), k = RI(2, 4), j = RI(2, 6), a = RI(1, 6); return { story: `A bag holds {x} ${th}. ${N} has ${k} bags and ${a} loose ${th}. That is ${k * j + a} ${th} in all.`, eq: `${k}x + ${a} = ${k * j + a}`, parts: ['x = []'], ans: j, kind: 'two' }; }
  return AG[6](lv);
}
const probKey = p => (p.story || '') + (p.eq || '') + p.parts.join('|');
function chapProblems(n, lv, count, scaffold) { const out = [], seen = new Set(); let guard = 0; while (out.length < count && guard++ < 600) { const p = chapGen(n, lv, scaffold), k = probKey(p); if (seen.has(k)) continue; seen.add(k); p.ch = n; p.lv = lv; out.push(p); } return out; }
function earlierProblems(upto, count) { const out = [], seen = new Set(); let guard = 0; while (out.length < count && guard++ < 600) { const n = RI(1, upto), p = chapGen(n, pick([1, 2])), k = probKey(p); if (seen.has(k)) continue; seen.add(k); p.ch = n; p.lv = 1; out.push(p); } return out; }
function chapTries(n) {
  if (n <= 5) return makeTries(n - 1); if (n === 12) return makeTries(5);
  return chapProblems(n, 1, 3).concat(chapProblems(n, 2, 2)).map(p => ({ p: { story: p.story, eq: [p.eq, p.eq2].filter(Boolean).concat(p.parts) }, h: CH[n - 1].hint, a: [].concat(p.ans), x: p.x || '' }));
}
// ---- the working-out chapter. On screen it is chapter 5, between "Undo it" and "Boxes that match", and it has its own pass mark
const WCH = {
  name: 'Show your working', w: true, hint: 'Do the same thing to both sides and write the whole line. Then tidy up: work out each side.', lesson: [
    { t: 'You know how to undo. Now you will learn to <b>write down</b> every step. This is called your <b>working</b>.', s: s => SC.balance(s, [B_('x'), W_(5)], [W_(12)]), e: 'x + 5 = 12' },
    { t: 'First line: do the <b>same thing to both sides</b>. To undo + 5, take away 5. Write the <b>whole</b> line, both sides.', s: s => SC.balance(s, [B_('x'), W_(5)], [W_(12)]), e: ['x + 5 = 12', 'x + 5 ~−_5 = 12 ~−_5'] },
    { t: 'Next line: <b>tidy up</b>. + 5 and − 5 undo each other, so only {x} is left. And 12 − 5 is 7.', s: s => SC.balance(s, [B_('x')], [W_(7)]), e: ['x + 5 − 5 = 12 − 5', 'x = 7'] },
    { t: 'Last line: <b>check</b>. Write the first line again with 7 where {x} was. 7 + 5 = 12. It works!', s: s => SC.balance(s, [B_('7'), W_(5)], [W_(12)]), e: ['x = 7', '7 + 5 = 12'] },
    { t: 'Working shows <b>how</b> you found the answer. If you slip, you can see where. Now it is your turn to write.', s: s => { SC.txt(s, 400, 150, 'x + 5 − 5 = 12 − 5', 54); SC.txt(s, 400, 240, 'x = 7', 70, '#2f9e44'); }, e: [] }]
};
// two pages at the end of "A letter is a box": a move on the balance, with the line that says the same thing beside it
IDEAS[2].lesson.push(
  { t: 'Remember the balance? Here it is with {x} in the box. The balance and the line say the <b>same thing</b>.', s: s => SC.balance(s, [B_('x'), W_(5)], [W_(12)]), e: 'x + 5 = 12' },
  { t: 'Take 5 from both sides. The line says just what happened on the balance. Soon you will write lines like this yourself.', s: s => SC.balance(s, [B_('x')], [W_(7)]), e: ['x + 5 ~−_5 = 12 ~−_5', 'x = 7'] });
// the chapters in the order a child meets them
function algUnits() {
  const out = [];
  CH.forEach((C, i) => { out.push({ C, i, n: i + 1, no: chapNo(i + 1), id: String(i + 1), passed: () => chapN() >= i + 1 }); if (i === 3) out.push({ C: WCH, i: 'W', n: 4, no: 5, id: 'W', w: true, passed: () => !!store.get('algW', 0) }); });
  return out;
}
// the working a problem can be written out with: x + 5 = 12, x − 3 = 9, 3x = 12, 3x + 4 = 19
function specOf(p) { const m = /^(\d*)x(?: ([+−]) (\d+))? = (\d+)$/.exec(p.parts[0] || ''); if (!m || (!m[1] && !m[2]) || p.parts.length !== 2 || p.parts[1] !== 'x = []') return null; return { mul: +m[1] || 0, coef: true, terms: m[2] ? [[m[2], +m[3]]] : [], total: +m[4] }; }
const probShape = p => (p.story ? (p.kind || 's') + ':' : '') + (p.eq || p.parts[0]).replace(/\d+/g, 'N');
function unitGen(id, lv) { if (id === 'W') { const p = AG[4](lv); p.wr = true; p.ch = 'W'; p.lv = lv; return p; } const p = chapGen(+id, lv); p.ch = +id; p.lv = lv; return p; }
function unitProblems(id, lv, count, scaffold) { if (id !== 'W') return chapProblems(+id, lv, count, scaffold); const out = [], seen = new Set(); let guard = 0; while (out.length < count && guard++ < 400) { const p = unitGen('W', lv), k = probKey(p); if (!seen.has(k)) { seen.add(k); out.push(p); } } return out; }
// the working is written in a box over the page, and the sheet marks the question when the last line is in
function workBox(q, cb) {
  const g = el('div', { class: 'gate', id: 'workBox' }), card = el('div', { class: 'card', style: 'max-width:560px;width:94vw;max-height:96vh;overflow:auto;margin:0' }); let shown = false;
  card.append(el('div', { class: 'row', style: 'justify-content:space-between;margin-bottom:4px' }, el('h3', { style: 'margin:0' }, 'Write the working'), el('button', { class: 'pill s', id: 'workShut', style: 'padding:4px 14px', onclick: () => g.remove() }, '✕ Later')));
  g.append(card); document.body.append(g);
  workingOut(card, specOf(q), () => setTimeout(() => { g.remove(); cb(shown); }, 1300), { onShow: () => { shown = true; } });
}
// ---- Extension maths: six harder questions on the same idea. Two tries each, then the worked answer. Four right is a pass
function extGen(u) {
  const a = RI(2, 9);
  if (u.id === '1') { if (Math.random() < 0.5) { const t = RI(8, 20), b = RI(2, t - 2); return { parts: [`${t} = [] + ${b}`], ans: t - b, x: `Read it backwards: something and ${b} make ${t}. ${t} − ${b} = ${t - b}.` }; } const b = RI(3, 12); return { parts: [`[] − ${a} = ${b}`], ans: a + b, x: `Taking ${a} away left ${b}. Put the ${a} back: ${b} + ${a} = ${a + b}.` }; }
  if (u.id === '2') { const j = RI(2, 9); return { parts: [`[?:o] + [?:o] + ${a} = ${2 * j + a}`, '[?:o] = []'], ans: j, x: `Take ${a} from both sides: two boxes weigh ${2 * j}. The boxes match, so each one is ${j}.` }; }
  if (u.id === '3') { const L = pick(['x', 'n', 'y']), t = RI(9, 30), b = RI(2, t - 2); return { parts: [pick([`${t} = ${b} + ${L}`, `${t} = ${L} + ${b}`]), `${L} = []`], ans: t - b, x: `The letter can be on either side. ${b} and what make ${t}? ${t} − ${b} = ${t - b}.` }; }
  if (u.id === '4') { const t = RI(9, 30), b = RI(2, t - 2); return { parts: [`${t} − x = ${b}`, 'x = []'], ans: t - b, x: `Here {x} is the part taken away. ${t} take away what leaves ${b}? ${t} − ${b} = ${t - b}.` }; }
  if (u.id === 'W') return { slip: 1 };
  return chapGen(u.n, 3);
}
// what is new in an Extension, with one worked example, shown before the first question. Chapters not listed here only get harder numbers
const EXT_NEW = {
  1: { t: 'Two new things. The total can come <b>first</b>, and the box can be the number you <b>start</b> with.', ex: [['12 = [?] + 5', 'Read it as: something and 5 make 12. 12 − 5 = 7, so the box is 7.'], ['[?] − 4 = 9', 'Taking 4 away left 9. Put the 4 back: 9 + 4 = 13, so the box is 13.']] },
  2: { t: 'New here: <b>two boxes</b> on one side. Boxes that look the same hide the same number.', ex: [['[?:o] + [?:o] + 3 = 11', 'Take 3 from both sides: the two boxes weigh 8. Share 8 between two boxes: each one is 4.']] },
  3: { t: 'New here: the letter can be on the <b>right</b> of the equals sign. It means just the same.', ex: [['15 = 8 + x', '8 and what make 15? 15 − 8 = 7, so x = 7.']] },
  4: { t: 'New here: {x} is the part being <b>taken away</b>. You are not undoing a take away. You are finding what was taken.', ex: [['12 − x = 5', '12 take away something leaves 5. The something is 12 − 5 = 7. Check: 12 − 7 = 5.']] },
  10: { t: 'New here: a number in front of {x}. <b>3x</b> means three lots of {x}.', ex: [['3x > 18', '3 × 6 is exactly 18. So {x} must be more than 6. The smallest whole number it can be is 7.']] },
  11: { t: 'New here: points on a grid. A point has two numbers: <b>across first, then up</b>.', ex: [['', 'Start at (0, 0). Go 3 across and 2 up. Across comes first, so {x} = 3. Up comes second, so {y} = 2. The point is (3, 2).']] },
  W: { t: 'New here: <b>you are the teacher</b>. Somebody else wrote the working. Check it one line at a time. Press ✓ if the line is right, ✗ if it has a slip.', ex: [['x + 5 − 5 = 12 − 4', 'This line has a slip. The left side got − 5 but the right side got − 4. Both sides must get the same.'], ['x = 8', 'Work the sum out yourself too. If the line above says 12 − 5, the answer must be 7.']] }
};
function extProblems(u) { const out = [], seen = new Set(); let guard = 0; while (out.length < 6 && guard++ < 400) { const p = extGen(u), k = p.slip ? 's' + guard : probKey(p); if (seen.has(k)) continue; seen.add(k); out.push(p); } return out; }
// what passing a chapter's Extension opens: the gold levels that wait for it, and Spot the slip
const extOpens = u => App.games.filter(g => g.needX === u.id).map(g => g.name).concat(App.games.filter(g => g.caps && g.caps.flat().includes('X' + u.id) && fits(g, bandOf())).map(g => 'gold levels in ' + g.name));
register({
  id: 'alg', name: 'Algebra', icon: 'algebra', group: 'Algebra', chapter: 0, noNew: true, noResume: true, noClock: true, noDial: true, noQuitFee: true, noBonus: true,
  chapterName: n => CH[n - 1] ? CH[n - 1].name : '',
  current() { const u = algUnits().find(x => !x.passed()); return u ? { no: u.no, name: u.C.name } : null; },
  start(ctx) {
    const st = ctx.stage, key = (u, part) => `alg_${u.i}_${part}`, cheer = m => { ctx.won = false; ctx.win(m); }, U = algUnits();
    const nextOf = u => U[U.indexOf(u) + 1], curUnit = () => U.find(x => !x.passed()), needs = () => store.get('algn', {});
    const setNeed = (u, v, miss) => { if (!live()) return; const o = needs(); if (v) o[u.id] = 1; else delete o[u.id]; store.set('algn', o); if (miss) { const m = store.get('algm', {}); m[u.id] = miss; store.set('algm', m); } };
    function page(...kids) { clearInterval(lessonTimer); document.querySelectorAll('#workBox').forEach(n => n.remove()); document.body.classList.remove('ext'); st.innerHTML = ''; ctx.setCheck(null); const p = el('div', { class: 'page' }, kids); st.append(p); st.scrollTop = 0; return p; }
    const backPill = () => el('button', { class: 'pill s', onclick: menu }, '◀ All chapters');
    const big = (cls, id, label, fn) => el('button', { class: 'pill ' + cls, id, style: 'font-size:22px;padding:13px 26px', onclick: fn }, label);
    // where a child is in a chapter that is not passed yet
    const stepOf = u => !store.get(key(u, 'L'), 0) ? 'learn' : !store.get(key(u, 'T'), 0) ? 'tries' : needs()[u.id] ? 'practice' : 'check';
    const go = (u, s) => s === 'learn' ? lesson(u, 0) : s === 'tries' ? tries(u) : s === 'practice' ? practice(u) : ask(u);
    function menu() {
      const cu = curUnit(); ctx.status(cu ? `Chapter ${cu.no} of ${CHAPS}. Do each step in order. Pass the check to open the next chapter.` : `All ${CHAPS} chapters done!`);
      const p = page(); ctx.touched = false; const X = extDone(), sN = stars();
      { const ng = App.games.filter(g => g.stars && fits(g, ctx.band)).sort((a, b) => a.stars - b.stars).find(g => g.stars > sN);
        p.append(el('div', { class: 'card starbar', id: 'starBar' }, el('b', {}, '★ Extension stars: ' + sN), el('span', { class: 'sub' }, ng ? `  ${ng.stars - sN} more to open the arcade game "${ng.name}". Each Extension you pass is one star.` : '  Every arcade game is open!'))); }
      U.forEach(u => {
        const passed = u.passed(), cur = u === cu, open = passed || cur || App.parent, done = part => store.get(key(u, part), 0) ? ' ✓' : '';
        const opens = u.w ? [] : App.games.filter(g => g.chapter === u.n && g.id !== 'alg' && !g.sub && !g.stars && (g.fun || g.cat === 'cat_algebra') && fits(g, ctx.band)).map(g => g.name);
        const card = el('div', { class: 'card' + (passed ? ' good' : '') + (cur ? ' nowch' : ''), 'data-ch': u.id }, el('h3', {}, `${u.no}. ${u.C.name}` + (passed ? '  ✓' : '') + (X[u.id] ? '  ★' : '')));
        if (!open) card.append(el('p', { class: 'sub', style: 'margin:0' }, 'Opens when the chapter before it is passed.'));
        else if (passed || App.parent) {
          card.append(el('div', { class: 'row' },
            el('button', { class: 'pill b', onclick: () => lesson(u, 0) }, '▶ Learn' + done('L')), el('button', { class: 'pill o', onclick: () => tries(u) }, '💡 Your go' + done('T')), el('button', { class: 'pill g', onclick: () => practice(u) }, '✏️ Practice' + done('P')),
            el('button', { class: 'pill p', 'data-check': u.id, onclick: () => check(u) }, passed ? 'Check again' : '🔑 Take the check'),
            passed ? el('button', { class: 'pill', 'data-light': u.id, onclick: () => lightning(u) }, '⚡ Lightning round') : null,
            passed ? el('button', { class: 'pill gold', 'data-ext': u.id, onclick: () => extension(u) }, '★ Extension maths' + (X[u.id] ? ' ✓' : '')) : null));
          const eo = extOpens(u); if (passed && !X[u.id] && eo.length) card.append(el('p', { class: 'sub', style: 'margin:8px 0 0' }, 'Extension maths here opens: ' + eo.join(', ') + '.'));
        } else {
          const s = stepOf(u), names = [['learn', 'Learn'], ['tries', 'Your go'], ['check', 'Check']], at = s === 'practice' ? 2 : names.findIndex(x => x[0] === s);
          card.append(el('div', { class: 'steps' }, names.map(([k, nm], j) => el('span', { class: 'step' + (j < at ? ' done' : j === at ? ' now' : '') }, el('b', {}, j < at ? '✓' : String(j + 1)), nm))));
          card.append(el('div', { class: 'row', style: 'margin-top:10px' }, big(s === 'learn' ? 'b' : s === 'tries' ? 'o' : s === 'practice' ? 'g' : 'p', 'stepGo', s === 'learn' ? '▶ Start: learn it' : s === 'tries' ? '💡 Next: your go' : s === 'practice' ? '✏️ Next: practise, then the check' : '🔑 Next: the check', () => go(u, s)),
            s !== 'learn' ? el('button', { class: 'pill w', onclick: () => lesson(u, 0) }, '▶ See the lesson again') : null));
        }
        if (opens.length && !passed) card.append(el('p', { class: 'sub', style: 'margin:8px 0 0' }, 'Passing this opens: ' + (cur || App.parent ? opens.join(', ') : opens.length + ' mystery game' + (opens.length > 1 ? 's' : '')) + '.'));
        p.append(card);
      });
      const c = p.querySelector('.card.nowch'); if (c && U.indexOf(cu) > 0) setTimeout(() => c.scrollIntoView({ block: 'center' }), 50);
    }
    function lesson(u, k) {
      const I = u.C, s = I.lesson[k], svg = sv('svg', { viewBox: '0 0 800 350', style: 'width:100%;max-height:34vh;background:#f8f9fa;border-radius:18px' });
      ctx.status(`${I.name}: step ${k + 1} of ${I.lesson.length}`);
      const last = k === I.lesson.length - 1; if (last) keep(key(u, 'L'), 1);
      page(el('div', { class: 'card' }, el('div', { class: 'row', style: 'justify-content:space-between' }, backPill(), el('h3', {}, I.name)),
        svg, el('p', { class: 'big cap', html: rich(s.t) }),
        el('div', { style: 'text-align:center;min-height:60px' }, [].concat(s.e || []).map(e => el('div', { class: 'fade', style: 'margin:6px 0' }, eqNode(e)))),
        el('div', { class: 'row navrow', style: 'justify-content:space-between' },
          k > 0 ? el('button', { class: 'pill s', onclick: () => lesson(u, k - 1) }, '◀ Back') : el('span'),
          last ? el('button', { class: 'pill o', id: 'lessonNext', onclick: () => tries(u) }, '💡 Now you try!') : el('button', { class: 'pill b', id: 'lessonNext', style: 'font-size:22px;padding:12px 26px', onclick: () => lesson(u, k + 1) }, 'Next ▶'))));
      s.s(svg);
    }
    function promptNode(p, inputs) {
      const box = el('div', {});
      if (p.story) box.append(el('p', { class: 'big', html: rich(p.story) }));
      if (p.dots) { const s = sv('svg', { viewBox: '0 0 620 90', style: 'width:min(100%,560px)' }); SC.box(s, 50, 45, '?'); SC.txt(s, 125, 60, '+', 44); SC.dots(s, 170, 45, p.dots[0]); SC.txt(s, 170 + p.dots[0] * 40 + 10, 60, '=', 44); SC.dots(s, 170 + p.dots[0] * 40 + 55, 45, p.dots[1]); box.append(s); p = { eq: ['[?] = []'] }; }
      if (p.scale) { const s = sv('svg', { viewBox: '100 130 600 200', style: 'width:min(100%,460px)' }); SC.balance(s, p.scale[0], p.scale[1]); box.append(s); }
      box.append(el('div', { class: 'row', style: 'gap:34px' }, (p.eq || []).map(e => eqNode(e, inputs)))); return box;
    }
    // the step after "Your go": ask whether to practise first. A check that goes badly makes practice the next step instead
    const afterTries = u => u.passed() || App.parent ? menu() : needs()[u.id] ? practice(u) : ask(u);
    function tries(u) {
      if (u.w) return wTries(u, 0);
      const I = u.C; ctx.status(`${I.name}: have a go. Tap Hint if you get stuck.`); let solved = 0;
      const p = page(el('div', { class: 'row', style: 'max-width:860px;margin:8px auto' }, backPill(), el('button', { class: 'pill b', onclick: () => lesson(u, 0) }, '▶ Watch the lesson again')));
      const TR = chapTries(u.n); window.__tries = TR; const foot = el('div', { class: 'row', style: 'max-width:860px;margin:14px auto;justify-content:center' });
      const nextBtn = () => { if (!foot.firstChild) foot.append(big('g', 'triesNext', 'Next ▶', () => afterTries(u))); };
      TR.forEach((t, n) => {
        const inputs = []; t.inputs = inputs; const hint = el('div', { class: 'hint', hidden: true, html: '💡 ' + rich(t.h) }), exp = el('div', { class: 'explain', hidden: true, html: '✅ ' + rich(t.x) }); let wrong = 0, ok = false;
        const show = el('button', { class: 'pill s', hidden: true, onclick: () => { exp.hidden = false; } }, 'Show me');
        const card = el('div', { class: 'card' }, el('h3', {}, 'Try ' + (n + 1)), promptNode(t.p, inputs), hint, exp, el('div', { class: 'row', style: 'margin-top:12px' },
          el('button', { class: 'pill o', onclick: () => hint.hidden = !hint.hidden }, '💡 Hint'),
          el('button', { class: 'pill g', onclick: () => {
            const v = inputs.map(o => o.v === '' ? NaN : +o.v); if (v.some(isNaN)) return toast('Write your answer in the box first.', false);
            const good = typeof t.a === 'function' ? t.a(v) : v.every((x, j) => x === t.a[j]);
            inputs.forEach(o => { o.b.classList.toggle('good', good); o.b.classList.toggle('bad', !good); });
            if (good) { card.className = 'card good'; exp.hidden = false; toast(pick(CHEERS)); if (!ok) { ok = true; ctx.earn(1, { coins: 2 }); if (++solved === TR.length) { keep(key(u, 'T'), 1); nextBtn(); setTimeout(() => foot.scrollIntoView({ behavior: 'smooth', block: 'center' }), 300); } } }
            else { ctx.miss(); card.className = 'card bad'; shakeEl(card); hint.hidden = false; if (++wrong >= 2) show.hidden = false; toast('Not yet. Read the hint and try again.', false); }
          } }, '✓ Check'), show));
        p.append(card);
      });
      p.append(foot); if (store.get(key(u, 'T'), 0)) nextBtn();
    }
    // "Your go" in the working-out chapter: three equations, written out one after the other
    function wTries(u, k) {
      const N = 3; ctx.status(`${u.C.name}: your go, ${k + 1} of ${N}. Write every line.`);
      const q = unitGen('W', 1), card = el('div', { class: 'card' }, el('h3', {}, `Try ${k + 1} of ${N}`), el('div', { class: 'hint', html: '💡 ' + rich(u.C.hint) }));
      page(el('div', { class: 'row', style: 'max-width:860px;margin:8px auto' }, backPill(), el('button', { class: 'pill b', onclick: () => lesson(u, 0) }, '▶ Watch the lesson again')), card);
      workingOut(card, specOf(q), () => { ctx.earn(1, { coins: 2 }); if (k + 1 < N) card.append(el('div', { class: 'row', style: 'justify-content:center;margin-top:10px' }, big('g', 'triesNext', 'Next one ▶', () => wTries(u, k + 1)))); else { keep(key(u, 'T'), 1); card.append(el('div', { class: 'row', style: 'justify-content:center;margin-top:10px' }, big('g', 'triesNext', 'Next ▶', () => afterTries(u)))); } }, { miss: () => ctx.miss() });
    }
    function ask(u) {
      ctx.status(`${u.C.name}: ready for the check?`);
      page(el('div', { class: 'card', style: 'text-align:center', id: 'askCard' }, el('h3', {}, 'Do you want to practise first?'),
        el('p', { class: 'big' }, `The check is ${u.w ? 5 : 10} questions. Get ${u.w ? 4 : 8} right to pass the chapter. A wrong answer costs nothing.`),
        el('div', { class: 'row', style: 'justify-content:center;gap:16px' }, big('g', 'askYes', '✏️ Yes, practise first', () => practice(u)), big('p', 'askNo', '🔑 No, take the check', () => check(u))),
        el('div', { class: 'row', style: 'justify-content:center;margin-top:10px' }, backPill())));
    }
    // a sheet of problems with one Check. onDone(right, total, blanks, firstTime, rows). A question marked "wr" is written out line by line
    function sheet(title, probs, onDone, extra, o = {}) {
      const rows = [], grid = el('div', { class: probs.some(q => q.story || q.parts.length > 2 || q.wr) ? '' : 'grid2' }); let checked = false;
      probs.forEach((q, n) => {
        const inputs = [], mark = el('span', { class: 'mark' }), r = { q, inputs, mark }, eqs = [q.showEq === false ? null : q.eq, q.eq2].filter(Boolean).map(e => eqNode(e, null, 'sm')); let body;
        if (q.wr) {
          const res = el('span'), btn = el('button', { class: 'pill o', 'data-write': n, onclick: () => workBox(q, shown => { r.done = shown ? 'shown' : 'ok'; btn.remove(); res.append(eqNode('x = ' + [].concat(q.ans)[0], null, 'sm')); mark.textContent = '✍️'; }) }, '✏️ Write the working');
          body = el('div', { class: 'row', style: 'gap:22px;flex:1' }, eqNode(q.parts[0], null, 'sm'), btn, res);
        } else body = q.story ? el('div', { style: 'flex:1' }, el('div', { class: 'big', html: rich(q.story) }), el('div', { class: 'row', style: 'gap:30px;margin-top:6px' }, eqs, q.parts.map(s => eqNode(s, inputs, 'sm')))) : el('div', { class: 'row', style: 'gap:26px;flex:1' }, q.parts.map(s => eqNode(s, inputs, 'sm')));
        grid.append(el('div', { class: 'prob' }, el('span', { class: 'n' }, n + 1), body, mark)); rows.push(r);
      });
      const result = el('div', { class: 'big', style: 'text-align:center;font-weight:800;font-size:26px;margin-top:12px' });
      const run = () => {
        let ok = 0, blank = 0; const first = !checked;
        rows.forEach(r => {
          if (r.q.wr) { if (!r.done) { blank++; return; } const g = o.strict ? r.done === 'ok' : true; if (g) ok++; r.good = g; r.mark.textContent = g ? '✅' : '❌'; return; }
          if (r.inputs.some(o2 => o2.v === '')) { blank++; r.mark.textContent = ''; return; } const want = [].concat(r.q.ans), g = r.inputs.every((o2, j) => +o2.v === want[j]); if (g) ok++; r.good = g; r.inputs.forEach(o2 => { o2.b.classList.toggle('good', g); o2.b.classList.toggle('bad', !g); }); r.mark.textContent = g ? '✅' : '❌';
        });
        result.textContent = `${ok} out of ${rows.length}` + (blank ? `  (${blank} still to do)` : ''); if (!blank) checked = true; onDone(ok, rows.length, blank, first, rows);
      };
      ctx.setCheck(run); window.__sheet = rows;
      return el('div', { class: 'card' }, el('h3', {}, title), extra, grid, result, el('div', { class: 'row', style: 'margin-top:14px;justify-content:center' }, el('button', { class: 'pill g', id: 'sheetCheck', style: 'font-size:22px;padding:12px 30px', onclick: run }, '✓ Check my answers')));
    }
    // from the working-out chapter on, some questions on every sheet are written out in full. Times is only written once "Undo times" is reached
    function markWritten(u, probs, kind) {
      if (u.w) return probs.forEach(p => { p.wr = !!specOf(p); });
      if (u.n < 5 || !(store.get('algW', 0) || App.parent)) return;
      let left = ({ check: { 7: 2, 8: 4, 9: 2 }, practice: { 7: 3, 8: 6, 9: 2 } }[kind][u.n]) || 1;
      probs.forEach(p => { const s = specOf(p); if (left > 0 && s && (!s.mul || u.n >= 7)) { p.wr = true; left--; } });
    }
    // practice: a sheet of six, at one of two steps. All right moves up a step, under half moves down. Two of the six are from earlier chapters.
    // After a check that went badly, practice is the next step, and half the sheet is the kinds of question that went wrong
    function practice(u) {
      const I = u.C, lvs = store.get('algp', {}), fails = store.get('algf', {})[u.id] || 0, lv = Math.max(1, Math.min(2, fails >= 2 && !lvs[u.id] ? 1 : lvs[u.id] || 1)), must = !!needs()[u.id] && !u.passed();
      ctx.status(must ? `${I.name}: practise these, then take the check again.` : `${I.name}: practice, step ${lv} of 2.`);
      let probs = []; const seen = new Set(), add = p => { const k = probKey(p); if (p && !seen.has(k)) { seen.add(k); probs.push(p); } };
      if (must) (store.get('algm', {})[u.id] || []).slice(0, 3).forEach(m => { for (let t = 0; t < 150; t++) { const p = unitGen(m.ch, fails >= 2 ? 1 : m.lv || 1); if (probShape(p) === m.sh) { add(p); break; } } });
      unitProblems(u.id, lv, 8, u.n === 4 && !u.w && lv === 1).forEach(p => { if (probs.length < 4) add(p); });
      (u.n > 1 ? earlierProblems(u.w ? 4 : u.n - 1, 6) : unitProblems(u.id, lv, 6)).forEach(p => { if (probs.length < 6) add(p); });
      markWritten(u, probs, 'practice'); let paid = 0;
      const hint = el('div', { class: 'hint', hidden: true }, '💡 ' + I.hint), foot = el('div', { class: 'row', style: 'max-width:860px;margin:14px auto;justify-content:center' });
      const p = page(el('div', { class: 'row', style: 'max-width:860px;margin:8px auto' }, backPill(), el('button', { class: 'pill o', onclick: () => hint.hidden = !hint.hidden }, '💡 Hint'), el('button', { class: 'pill', onclick: () => practice(u) }, '🔄 New problems'), must || u.passed() || App.parent || stepOf(u) !== 'check' ? null : el('button', { class: 'pill p', onclick: () => check(u) }, '🔑 Take the check')));
      p.append(sheet(I.name, probs, (ok, tot, blank, first, rows) => {
        if (ok > paid) { ctx.earn(ok - paid, { coins: lv }); paid = ok; }
        if (first && !blank) { const bad = tot - ok; for (let k = 0; k < bad; k++) ctx.miss(); if (live()) { const o = store.get('algp', {}); o[u.id] = Math.max(1, Math.min(2, lv + (ok === tot ? 1 : ok < tot / 2 ? -1 : 0))); store.set('algp', o); } }
        if (ok === tot) { keep(key(u, 'P'), 1); setNeed(u, false); if (!u.passed() && !App.parent && stepOf(u) === 'check') { cheer('All right! Now the check.'); if (!foot.firstChild) foot.append(big('p', 'practiceNext', '🔑 Take the check', () => check(u))); setTimeout(() => foot.scrollIntoView({ behavior: 'smooth', block: 'center' }), 300); } else cheer(); }
        else if (!blank) toast(`${ok} right. Fix the red ones and check again.`, ok > tot / 2);
      }, hint), foot);
    }
    // the check: ten questions, one go (five written ones in the working-out chapter). Eight right first time passes the chapter
    function check(u) {
      const I = u.C, n = u.n, tot0 = u.w ? 5 : 10, need = u.w ? 4 : 8; ctx.status(`Chapter ${u.no} check: ${tot0} questions. Get ${need} right to pass.`);
      const probs = u.w ? unitProblems('W', 1, 3).concat(unitProblems('W', 2, 2)) : shuffle(chapProblems(n, 1, n > 1 ? 4 : 5).concat(chapProblems(n, 2, n > 1 ? 3 : 5), n > 1 ? earlierProblems(n - 1, 3) : [])); const msg = el('div', { class: 'card', hidden: true }); let done = false;
      markWritten(u, probs, 'check');
      const p = page(el('div', { class: 'row', style: 'max-width:860px;margin:8px auto' }, backPill()));
      p.append(sheet(`Chapter ${u.no} check: ${I.name}`, probs, (ok, tot, blank, first, rows) => {
        if (blank) return toast(`${blank} still to do. Have a go at them all!`, false); if (done) return; done = true;
        ctx.earn(ok, { coins: 2 }); for (let k = 0; k < tot - ok; k++) ctx.miss();
        const pass = ok >= need; msg.hidden = false; msg.innerHTML = ''; msg.className = 'card ' + (pass ? 'good' : ''); msg.id = 'checkResult';
        if (pass) {
          const was = u.passed(); let opened = [];
          if (u.w) { if (live() && !was) { store.set('algW', 1); funWorked(); } } else opened = passChapter(n);
          setNeed(u, false);
          msg.append(el('h3', {}, `${ok} out of ${tot}. Chapter ${u.no} passed!`), el('p', { class: 'big' }, 'Fancy a quick Lightning round? It is 10 fast questions for extra coins.'));
          msg.append(offerRow(u, big('', 'offerLight', '⚡ Lightning round', () => lightning(u))));
          if (opened.length) msg.append(el('p', { class: 'sub', style: 'margin:14px 0 4px' }, (opened.length === 1 ? 'This game is' : 'These games are') + ' switched on now. You can play ' + (opened.length === 1 ? 'it' : 'them') + ' any time:'), el('div', { class: 'tiles small' }, opened.map(g => tileFor(g))));
          if (live() && !was) setTimeout(() => addCoins(10), 900); cheer(opened.length ? 'New game unlocked!' : 'Chapter passed!');
        } else {
          const f = store.get('algf', {}); f[u.id] = (f[u.id] || 0) + 1; if (live()) store.set('algf', f);
          if (!u.passed()) setNeed(u, true, rows.filter(r => !r.good).map(r => ({ ch: r.q.ch || u.id, lv: r.q.lv || 1, sh: probShape(r.q) })));
          msg.append(el('h3', {}, `${ok} out of ${tot}`), el('p', { class: 'big' }, f[u.id] >= 2 ? 'Nearly there. Watch the lesson once more if you like, then practise. The practice will start with easier ones.' : `Good try. You need ${need} to pass. Let's practise the ones that went wrong, then have another go.`),
            el('div', { class: 'row', style: 'justify-content:center' }, f[u.id] >= 2 ? el('button', { class: 'pill b', onclick: () => lesson(u, 0) }, '▶ Watch the lesson') : null, big('g', 'failPractice', '✏️ Practise', () => practice(u))));
        }
        msg.scrollIntoView({ behavior: 'smooth' });
      }, null, { strict: true }), msg);
    }
    // one offer at a time after a pass: the thing on offer, or straight on to the next chapter
    function offerRow(u, btn) {
      const nx = nextOf(u);
      return el('div', { class: 'row', style: 'justify-content:center;gap:16px;margin-top:10px' }, btn, nx ? el('button', { class: 'pill b', id: 'offerNext', style: 'font-size:20px;padding:12px 22px', onclick: () => nx.passed() || curUnit() === nx ? go(nx, nx.passed() ? 'learn' : stepOf(nx)) : menu() }, `▶ Chapter ${nx.no}: ${nx.C.name}`) : el('b', {}, `You have finished all ${CHAPS} chapters!`), el('button', { class: 'pill s', onclick: menu }, 'All chapters'));
    }
    const extBtn = u => el('button', { class: 'pill gold', id: 'offerExt', style: 'font-size:22px;padding:13px 26px', onclick: () => extension(u) }, '★ Extension maths');
    function lightning(u) {
      const upto = u.w ? 4 : u.n; ctx.status(`Lightning round: 10 quick ones from chapters 1 to ${u.no}.`); const probs = earlierProblems(upto, 10); let paid = false; const msg = el('div', { class: 'card good', hidden: true, id: 'lightResult' });
      const p = page(el('div', { class: 'row', style: 'max-width:860px;margin:8px auto' }, backPill(), el('button', { class: 'pill', onclick: () => lightning(u) }, '🔄 New round')));
      p.append(sheet(`⚡ Lightning round, chapters 1 to ${u.no}`, probs, (ok, tot, blank) => {
        if (blank) return toast(`${blank} still empty. Have a go at them all!`, false); if (paid) return; paid = true; ctx.earn(ok, { coins: 2 });
        const best = Math.max(ok, store.get(key(u, 'Z'), 0)); keep(key(u, 'Z'), best); if (ok >= 8) cheer(ok === 10 ? 'Perfect score!' : 'Lightning fast!'); else toast(`${ok} out of 10. Try a new round to beat it.`, ok >= 5);
        msg.hidden = false; msg.innerHTML = ''; const eo = extOpens(u), had = extDone()[u.id];
        msg.append(el('h3', {}, `${ok} out of 10`), el('p', { class: 'big' }, had ? 'You have this chapter\'s Extension star already. You can do it again for more coins.' : 'Want to try Extension maths? Six harder questions. Pass it for a star and mega coins.' + (eo.length ? ' It also opens: ' + eo.join(', ') + '.' : '')), offerRow(u, extBtn(u)));
        msg.scrollIntoView({ behavior: 'smooth' });
      }, null), msg);
    }
    // ---- Extension maths. Leaving part-way costs nothing: the coins earned so far are kept and it stays on the chapter card
    function extension(u) {
      ctx.status(`Extension maths: ${u.C.name}`); const host = page(); document.body.classList.add('ext'); sfx('up'); speak('Extension maths!');
      const N = EXT_NEW[u.id];
      const intro = () => {
        if (!N) return run(0); ctx.status('Extension maths: what is new'); host.innerHTML = '';
        host.append(el('div', { class: 'card xcard', id: 'extIntro' }, el('div', { class: 'row', style: 'justify-content:space-between' }, el('button', { class: 'pill s', onclick: menu }, '◀ Leave Extension'), el('h3', { style: 'margin:0' }, '★ What is new')),
          el('p', { class: 'big xnew', html: rich(N.t) }), N.ex.map(([e, w]) => el('div', { style: 'margin:12px 0' }, e ? el('div', { style: 'text-align:center' }, eqNode(e)) : null, el('div', { class: 'explain', html: '💡 ' + rich(w) }))),
          el('div', { class: 'row', style: 'justify-content:center;margin-top:12px' }, big('g', 'extStart', 'I am ready ▶', () => run(0)))));
      };
      banner('★ Extension maths', N ? 'Unlocked! Something new first, then six questions.' : 'Unlocked! Same idea, six harder questions.', { cls: 'gold', ms: 1900, then: () => { if (document.body.classList.contains('ext')) intro(); } });
      const probs = extProblems(u); let right = 0; window.__ext = { probs, right: () => right };
      function run(k) {
        host.innerHTML = ''; st.scrollTop = 0; if (k === probs.length) return finish();
        ctx.status(`Extension maths: question ${k + 1} of ${probs.length}`);
        const q = probs[k], card = el('div', { class: 'card xcard', id: 'extCard' }, el('div', { class: 'row', style: 'justify-content:space-between' }, el('button', { class: 'pill s', id: 'extLeave', onclick: menu }, '◀ Leave Extension'), el('h3', { style: 'margin:0' }, `★ Question ${k + 1} of ${probs.length}`), el('span', { class: 'xscore' }, `${right} right`)));
        host.append(card);
        const next = ok => { if (ok) right++; card.append(el('div', { class: 'row', style: 'justify-content:center;margin-top:12px' }, big('g', 'extNext', k + 1 < probs.length ? 'Next question ▶' : 'Finish ▶', () => run(k + 1)))); };
        if (q.slip) return slipPuzzle(card, 0, ok => { if (ok) { ctx.earn(1, { coins: 4 }); sfx('coin'); } else ctx.miss(); next(ok); });
        const inputs = [], msg = el('div', {}), tryB = big('g', 'extCheck', '✓ Check', () => {
          if (inputs.some(o => o.v === '')) return toast('Write your answer in the box first.', false);
          const want = [].concat(q.ans), good = inputs.every((o, j) => +o.v === want[j]); inputs.forEach(o => { o.b.classList.toggle('good', good); o.b.classList.toggle('bad', !good); });
          if (good) { tryB.remove(); ctx.earn(1, { coins: 4 }); sfx('coin'); msg.innerHTML = ''; if (q.x) msg.append(el('div', { class: 'explain', html: '✅ ' + rich(q.x) })); return next(true); }
          ctx.miss(); shakeEl(card);
          if (++tries < 2) { msg.innerHTML = ''; msg.append(el('div', { class: 'hint' }, '🔁 Not yet. One more try.')); return; }
          tryB.remove(); inputs.forEach((o, j) => { o.b.textContent = want[j]; o.b.classList.remove('bad'); o.b.disabled = true; }); msg.innerHTML = ''; msg.append(el('div', { class: 'explain', html: '👀 ' + (q.x ? rich(q.x) : 'The answer is ' + want.join(' and ') + '.') })); next(false);
        }); let tries = 0;
        card.append(promptNode({ story: q.story, eq: [q.showEq === false ? null : q.eq, q.eq2].filter(Boolean).concat(q.parts) }, inputs), msg, el('div', { class: 'row', style: 'justify-content:center;margin-top:12px' }, tryB));
        window.__extQ = { inputs, ans: [].concat(q.ans) };
      }
      function finish() {
        const pass = right >= 4, had = !!extDone()[u.id], card = el('div', { class: 'card xcard', id: 'extResult', style: 'text-align:center' }); host.append(card);
        if (!pass) { card.append(el('h3', {}, `${right} out of ${probs.length}`), el('p', { class: 'big' }, 'You keep every coin you earned. Get 4 right for the star and the mega coins. Have another go whenever you like.'), el('div', { class: 'row', style: 'justify-content:center;gap:16px' }, big('gold', 'extAgain', '★ New questions', () => extension(u)), el('button', { class: 'pill s', onclick: menu }, 'All chapters'))); return; }
        let opened = [], game = null;
        if (live() && !had) { const before = stars(), o = extDone(); o[u.id] = dayKey(); store.set('algX', o); funWorked(); opened = extOpens(u); game = App.games.find(g => g.stars && g.stars > before && g.stars <= stars() && fits(g, ctx.band)); }
        sfx('fan'); speak(had ? 'Extension passed again!' : 'Mega coins unlocked!');
        banner(had ? '★ Passed again!' : 'MEGA COINS UNLOCKED!', had ? `${right} out of ${probs.length}` : `${right} out of ${probs.length}. One more star!`, { cls: 'gold', coins: true, ms: 2600 });
        if (live() && !had) setTimeout(() => addCoins(25), 1200);
        card.append(el('h3', {}, `★ Extension passed: ${right} out of ${probs.length}`), el('p', { class: 'big' }, had ? 'Great work. You had this star already, so no new star this time.' : `You now have ${stars()} star${stars() === 1 ? '' : 's'}, and 25 mega coins.`));
        if (opened.length) card.append(el('p', { class: 'big' }, 'Now open: ' + opened.join(', ') + '.'));
        if (game) card.append(el('p', { class: 'big', id: 'extGame' }, '🕹️ New arcade game unlocked: ' + game.name + '!'), el('div', { class: 'tiles small' }, tileFor(game)));
        else if (!had) { const ng = App.games.filter(g => g.stars && fits(g, ctx.band)).sort((a, b) => a.stars - b.stars).find(g => g.stars > stars()); if (ng) card.append(el('p', { class: 'sub' }, `${ng.stars - stars()} more star${ng.stars - stars() === 1 ? '' : 's'} to open the arcade game "${ng.name}".`)); }
        card.append(offerRow(u, null));
      }
    }
    menu();
  }
});

// ================= three algebra games
function algRounds(ctx, N, make) {
  const page = el('div', { class: 'page kid' }); ctx.stage.append(page); ctx.goal(N); let i = 0;
  (function next() { page.innerHTML = ''; if (i === N) return ctx.win(); ctx.status(`Puzzle ${i + 1} of ${N}`); let tries = 0, fin = false; const P = ctx.pickLevel(); freshRound(ctx, page, () => make(page, P.l, (ok, shown) => { if (fin) return; if (ok) { fin = true; if (!tries) ctx.earn(1, { l: P.l }); else ctx.got++; i++; toast(shown ? 'On to the next one.' : pick(CHEERS)); ctx.after(next, shown ? 400 : 900); } else { tries++; ctx.miss(); whyHint(ctx, page, tries); } })); })();
}
// ================= written working
// The child writes every line of the working themselves, with a keypad of x, digits, signs and =. For x + 7 − 2 = 20 that is:
//   x + 7 − 2 + 2 = 20 + 2      do the same thing to both sides (the whole line is written out)
//   x + 7 = 22                   tidy up
//   x + 7 − 7 = 22 − 7
//   x = 15
//   15 + 7 − 2 = 20              check: the first line again, with the answer in place of x
// A line is judged when Enter is pressed, and a wrong line is told why. Nothing is lost for a slip: the line stays to be corrected.
// spec = { mul: 3 or 0, terms: [['+', 7], ['−', 2]], total: 20 }; done() runs when the check line is written.
function workingOut(host, spec, done, o = {}) {
  const INV = { '+': '−', '−': '+', '×': '÷' }, x0 = (() => { let v = spec.total; spec.terms.forEach(([op, n]) => v = op === '+' ? v - n : v + n); return spec.mul ? v / spec.mul : v; })();
  let mul = spec.mul || 0, terms = spec.terms.map(t => t.slice()), right = spec.total, phase = 'do', pend = null, typed = [], misses = 0, over = false;
  const leftToks = (m, ts) => (m ? (spec.coef ? [m + 'x'] : ['x', '×', String(m)]) : ['x']).concat(...ts.map(([op, n]) => [op, String(n)])), first = leftToks(mul, terms).concat(['=', String(right)]);
  const show = toks => toks.join(' '), val = (v, [op, n]) => op === '+' ? v + n : op === '−' ? v - n : op === '×' ? v * n : v / n;
  // every line that would be right at this point (a child may undo the plus and minus terms in any order)
  const wanted = () => {
    if (phase === 'check') return [[].concat(...first.map(t => t === 'x' ? [String(x0)] : /^\d+x$/.test(t) ? [t.slice(0, -1), '×', String(x0)] : [t]))];
    if (phase === 'tidy') return [leftToks(pend.mul, pend.terms).concat(['=', String(pend.right)])];
    const L = leftToks(mul, terms), steps = terms.length ? terms.map(([op, n]) => [INV[op], n]) : mul ? [['÷', mul]] : [];
    return steps.map(([op, n]) => L.concat([op, String(n), '=', String(right), op, String(n)]));
  };
  const box = el('div', { class: 'work' }), lines = el('div', { class: 'wlines' }), cur = el('div', { class: 'wline cur' }), tip = el('div', { class: 'wtip' }), msg = el('div', { class: 'wmsg' }), keys = el('div', { class: 'wkeys', id: 'wkKeys' }); host.append(box); box.append(lines, tip, cur, msg, keys);
  const addLine = (toks, cls, note) => { const l = el('div', { class: 'wline ' + (cls || '') }, eqNode(show(toks), null, 'sm')); if (note) l.append(el('span', { class: 'wnote' }, note)); lines.append(l); };
  const draw = () => { cur.innerHTML = ''; cur.append(typed.length ? eqNode(show(typed), null, 'sm') : el('span', { class: 'wghost' }, 'write the line here'), el('i', { class: 'wcaret' }));
    tip.textContent = phase === 'do' ? 'Do the same thing to both sides. Write the whole line.' : phase === 'tidy' ? 'Now tidy up: work out each side and write what is left.' : `Check it. Write the first line again with ${x0} in place of x.`; };
  const press = k => { if (over) return; msg.textContent = '';
    if (k === '⌫') typed.pop(); else if (k === 'x' && spec.coef && typed.length && /^\d$/.test(typed[typed.length - 1])) typed[typed.length - 1] += 'x'; else if (/\d/.test(k) && typed.length && /^\d+$/.test(typed[typed.length - 1]) && typed[typed.length - 1].length < 3) typed[typed.length - 1] += k; else if (typed.length < 16) typed.push(k);
    draw(); };
  // why a wrong line is wrong, in the child's terms
  const explain = () => {
    const eq = typed.indexOf('='), T = typed, L = eq < 0 ? T : T.slice(0, eq), R = eq < 0 ? [] : T.slice(eq + 1), same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]), starts = (a, b) => b.every((v, i) => a[i] === v);
    if (eq < 0 || !L.length || !R.length || T.filter(t => t === '=').length > 1) return 'A line needs a left side, one = sign, and a right side.';
    if (phase === 'check') { const w = wanted()[0]; return `Write the first line again, but with ${x0} where the x was: ${w.slice(0, w.indexOf('=')).join(' ')} = …`; }
    const cl = leftToks(mul, terms), cr = [String(right)];
    if (phase === 'tidy') { const w = wanted()[0], wl = w.slice(0, w.indexOf('=')), st = pend.step;
      if (!same(L, wl)) return st[0] === '÷' ? `× ${st[1]} and ÷ ${st[1]} undo each other, so both go. Only x is left on this side.` : `${INV[st[0]]} ${st[1]} and ${st[0]} ${st[1]} undo each other, so both go. Write what is left on the left side.`;
      if (R.length !== 1) return `Work the right side out: ${right} ${st[0]} ${st[1]} is one number.`; return `${right} ${st[0]} ${st[1]} is not ${R[0]}. Work it out again.`; }
    if (same(L, cl) || (!starts(L, cl) && L[0] === cl[0] && L.length < cl.length)) return 'Write the step first. Copy the line, then put what you are doing at the end of both sides.';
    if (!starts(L, cl)) return `Copy the left side exactly as it is: ${show(cl)}. Then add your step at the end.`;
    if (!starts(R, cr)) return `Copy the right side as it is: ${right}. Then add the same step at the end.`;
    const el2 = L.slice(cl.length), er = R.slice(1);
    if (!er.length) return `You did ${show(el2)} on the left. Do the same on the right side too.`;
    if (!same(el2, er)) return `You wrote ${show(el2)} on the left and ${show(er)} on the right. Do the same to both sides.`;
    if (el2.length !== 2 || !/^[+−×÷]$/.test(el2[0]) || !/^\d+$/.test(el2[1])) return 'A step is one sign and one number, such as + 2.';
    if (terms.length && (el2[0] === '÷' || el2[0] === '×')) return 'Undo the plus and take away first. The times is undone last.';
    return `${show(el2)} keeps it balanced, but it does not undo anything here. Pick a number you want to get rid of, and do the opposite.`;
  };
  const enter = () => { if (over || !typed.length) return; const W = wanted(), hit = W.findIndex(w => w.length === typed.length && w.every((t, i) => t === typed[i]));
    if (hit < 0) { misses++; o.miss && o.miss(); shakeEl(cur); msg.textContent = explain(); if (misses >= 2 && !box.querySelector('#wkShow')) msg.after(el('button', { class: 'pill s', id: 'wkShow', style: 'margin:4px auto;display:block', onclick: () => { o.onShow && o.onShow(); typed = wanted()[0].slice(); draw(); msg.textContent = 'This is the line. Read it, then press Enter.'; } }, 'Show me this line')); return; }
    misses = 0; { const s = box.querySelector('#wkShow'); if (s) s.remove(); } msg.textContent = '';
    if (phase === 'do') { const st = [typed[typed.length - 2], +typed[typed.length - 1]]; addLine(typed, '', st[0] + ' ' + st[1] + ' on both sides');
      if (st[0] === '÷') pend = { mul: 0, terms: [], right: right / st[1], step: st }; else { const i = terms.findIndex(([op, n]) => INV[op] === st[0] && n === st[1]); pend = { mul, terms: terms.filter((_, j) => j !== i), right: val(right, st), step: st }; }
      phase = 'tidy'; }
    else if (phase === 'tidy') { addLine(typed, pend.terms.length || pend.mul ? '' : 'ans'); mul = pend.mul; terms = pend.terms; right = pend.right; pend = null; phase = terms.length || mul ? 'do' : 'check'; }
    else { addLine(typed.concat(['✓']), 'chk'); over = true; cur.remove(); tip.remove(); keys.remove(); msg.textContent = ''; box.append(el('div', { class: 'explain' }, `x = ${x0}, and the check works. That is how working is written.`)); return done(); }
    typed = []; draw(); lines.scrollTop = lines.scrollHeight; };
  // three rows of six, so the whole keypad and the line being written fit on a phone without scrolling
  const KS = ['x', '7', '8', '9', '+', '⌫', '=', '4', '5', '6', '−', spec.mul ? '×' : '', '0', '1', '2', '3', spec.mul ? '÷' : '', ''];
  KS.forEach(k => keys.append(!k ? el('span') : el('button', { class: 'key wk' + (k === '⌫' ? ' del' : /\d/.test(k) ? '' : ' op'), 'data-wk': k === '⌫' ? 'del' : k, onclick: () => press(k) }, k))); keys.append(el('button', { class: 'pill g', id: 'wkEnter', onclick: enter }, '✓ Enter line'));
  addLine(first, 'first'); draw();
  // for the automatic player and the tests: the next right line, typing a whole line, pressing one key
  window.__work = { next: () => wanted()[0].slice(), type: toks => { typed = toks.slice(); draw(); enter(); }, done: () => over, msg: () => msg.textContent };
}

const numAsk = (page, label, ans, done) => { window.__ans = ans; const b = el('span', { class: 'bx in', id: 'ansBox' }, '?'); b.onclick = async () => { const v = await askInput('num', '', 3); if (v == null || v === '') return; b.textContent = v; const ok = +v === ans; b.className = 'bx in ' + (ok ? 'good' : 'bad'); if (!ok) { shakeEl(b); toast('Not that one. Try again!', false); } done(ok); }; page.append(el('div', { class: 'eq', style: 'margin:14px 0' }, el('span', { html: rich(label) }), b)); };
register({
  id: 'balance', name: 'Balance', icon: 'balance', group: 'Algebra', chapter: 2, caps: [2, 2, ['X2', 5], 9, 'X9'], levels: ['A box and a few', 'Bigger numbers', 'Two boxes', 'Boxes on both sides', 'Lots of boxes'],
  start(ctx) {
    algRounds(ctx, 4, (page, lv, done) => {
      const x = RI(2, lv === 0 ? 6 : 12), kL = lv >= 2 ? (lv === 4 ? 3 : 2) : 1, kR = lv >= 3 ? 1 : 0, a = RI(1, lv === 0 ? 5 : 9); let L = { x: kL, n: a }, R = { x: kR, n: (kL - kR) * x + a };
      const svg = sv('svg', { viewBox: '0 60 800 280', style: 'width:100%;max-height:36vh' }), eq = el('div', { class: 'eq', style: 'justify-content:center;display:flex' }), row = el('div', { class: 'row', style: 'justify-content:center;margin-top:12px' });
      const side = s => (s.x ? (s.x > 1 ? s.x : '') + 'x' : '') + (s.x && s.n ? ' + ' : '') + (s.n || !s.x ? s.n : '');
      const items = s => Array(Math.min(3, s.x)).fill(B_('x')).concat(s.n ? [W_(s.n)] : []);
      // A move that changes the numbers is worked out by the child: the picture only moves on once they say what is left.
      // So the last thing they type is the weight of the box, and nothing is asked twice.
      const ask = (label, ans, then) => { row.innerHTML = ''; window.__ans = ans; const b = el('span', { class: 'bx in', id: 'ansBox' }, '?'); b.onclick = async () => { const v = await askInput('num', '', 3); if (v == null || v === '') return; if (+v === ans) { then(); draw(); } else { b.textContent = v; b.className = 'bx in bad'; shakeEl(b); toast('Not that one. Try again!', false); done(false); setTimeout(() => { if (b.isConnected) { b.textContent = '?'; b.className = 'bx in'; } }, 1100); } }; row.append(el('div', { class: 'eq', style: 'margin:0;justify-content:center;display:flex' }, el('span', {}, label), b)); };
      const act = (label, id, f) => el('button', { class: 'pill b', 'data-act': id, onclick: f }, label);
      function draw() {
        svg.innerHTML = ''; SC.balance(svg, items(L), items(R)); eq.innerHTML = ''; eq.append(eqNode(side(L).replace(/(\d*)x/, '$1x') + ' = ' + side(R))); row.innerHTML = '';
        if (L.x === 1 && !L.n && !R.x) { row.append(el('b', { class: 'big', style: 'color:#2b8a3e' }, `The box is alone. It weighs ${x}!`)); return done(true); }
        if (L.n && R.n >= L.n) row.append(act(`Take ${L.n} from both sides`, 'n', () => ask(`Take ${L.n} from both sides. On the right, ${R.n} − ${L.n} =`, R.n - L.n, () => { R.n -= L.n; L.n = 0; })));
        if (L.x && R.x) row.append(act('Take one x from both sides', 'x', () => { L.x--; R.x--; draw(); }));
        if (L.x > 1 && !L.n && !R.x) row.append(act(`Share both sides into ${L.x} equal piles`, 'd', () => ask(`${L.x} boxes weigh ${R.n}. One box weighs`, R.n / L.x, () => { R.n /= L.x; L.x = 1; })));
        row.append(act('Take 1 from the left only', 'bad', () => { shakeEl(svg); ctx.miss(); toast('That would not keep it level. Try another move.', false); }));
      }
      page.append(el('h2', { class: 'bigq' }, 'Get the box alone. Keep the balance level.'), svg, eq, row); window.__ans = x; draw();
    });
  }
});
register({
  id: 'rule', name: 'Secret rule', icon: 'rule', group: 'Algebra', chapter: 6, caps: [6, 6, 6, 'X6', 'X6'], levels: ['Add or take away', 'Times', 'Two steps', 'What went in?', 'Name the rule'],
  start(ctx) {
    algRounds(ctx, 5, (page, lv, done) => {
      const t = lv === 0 ? pick(['+', '−']) : lv === 1 ? '×' : lv === 2 ? '×+' : pick(['+', '−', '×', '×+']), k = t === '+' || t === '−' ? RI(2, 12) : RI(2, 6), c = RI(1, 6), f = n => t === '+' ? n + k : t === '−' ? n - k : t === '×' ? n * k : n * k + c;
      const ins = sample([...Array(9).keys()].map(i => i + (t === '−' ? k + 1 : 1)), 4).sort((a, b) => a - b), svg = sv('svg', { viewBox: lv === 4 ? '0 0 800 330' : '0 0 800 520', style: `width:100%;max-height:${lv === 4 ? 38 : 56}vh` });
      machScene(ins.slice(0, 3).map(n => [n, f(n)]))(svg); page.append(el('h2', { class: 'bigq' }, lv === 4 ? 'What is the rule?' : 'Find the rule. Then use it.'), svg);
      if (lv === 4) {
        const opts = shuffle([[t, k, c]].concat(sample([['+', k + 1, 0], ['+', k, 0], ['−', k, 0], ['×', k, 0], ['×', k + 1, 0], ['×+', k, c + 1], ['×+', k, c]].filter(o => !(o[0] === t && o[1] === k && (t !== '×+' || o[2] === c))), 3))), txt = o => o[0] === '+' ? 'add ' + o[1] : o[0] === '−' ? 'take away ' + o[1] : o[0] === '×' ? 'times ' + o[1] : `times ${o[1]}, then add ${o[2]}`;
        const row = el('div', { class: 'choices' }); window.__ans = txt([t, k, c]); opts.forEach(o => { const ok = o[0] === t && o[1] === k && (t !== '×+' || o[2] === c), b = el('button', { class: 'choice t' }, txt(o)); if (ok) b.dataset.right = 1; b.onclick = () => { if (ok) { b.classList.add('good'); row.querySelectorAll('button').forEach(x => x.disabled = true); const bx = page.querySelector('.pickBox'); if (bx) bx.remove(); return done(true); } done(false); wrongPick(page, row, b, { next: () => done(true, true) }); }; row.append(b); }); return page.append(row);
      }
      // the question is a fourth row laid out exactly like the examples, with the unknown box as the place to answer
      const back = lv === 3, ans = back ? ins[3] : f(ins[3]), y = 450, bx = back ? 170 : 640; let fin = false; window.__ans = ans;
      SC.txt(svg, 400, 372, back ? 'What went in?' : 'What comes out?', 40, '#5f3dc4');
      if (back) SC.box(svg, 640, y, String(f(ins[3])), '#ffec99'); else SC.box(svg, 170, y, String(ins[3]), '#fff');
      SC.txt(svg, 270, y + 16, '→'); svg.append(sv('rect', { x: 320, y: y - 40, width: 170, height: 80, rx: 16, fill: '#e5dbff', stroke: '#343a40', 'stroke-width': 4 })); SC.txt(svg, 405, y + 14, '?', 40, '#5f3dc4'); SC.txt(svg, 540, y + 16, '→');
      const rc = sv('rect', { x: bx - 46, y: y - 46, width: 92, height: 92, rx: 16, fill: '#f3f0ff', stroke: '#7048e8', 'stroke-width': 5, 'stroke-dasharray': '10 8' }), tx = sv('text', { x: bx, y: y + 17, 'text-anchor': 'middle', 'font-size': 50, 'font-weight': 800, fill: '#7048e8', text: '?' }), g = sv('g', { id: 'ansBox' }, rc, tx); svg.append(g);
      const look = (fill, stroke, col, dash) => { rc.setAttribute('fill', fill); rc.setAttribute('stroke', stroke); tx.setAttribute('fill', col); dash ? rc.setAttribute('stroke-dasharray', '10 8') : rc.removeAttribute('stroke-dasharray'); };
      tap(g, async () => { if (fin) return; const v = await askInput('num', '', 3); if (v == null || v === '') return; tx.textContent = v; tx.setAttribute('font-size', String(v).length > 2 ? 36 : 50);
        if (+v === ans) { fin = true; look('#d3f9d8', '#37b24d', '#2b8a3e', false); } else { look('#ffe3e3', '#f03e3e', '#c92a2a', true); shakeEl(svg); toast('Not that one. Try again!', false); setTimeout(() => { if (!fin) { tx.textContent = '?'; tx.setAttribute('font-size', 50); look('#f3f0ff', '#7048e8', '#7048e8', true); } }, 1100); }
        done(+v === ans); });
      page.append(el('p', { class: 'sub', style: 'text-align:center' }, 'Tap the ? box to answer.'));
    });
  }
});
register({
  id: 'mystery', name: 'Mystery number', icon: 'mystery', group: 'Algebra', chapter: 4, caps: [4, 4, 8, 8, 'X8'], levels: ['One step', 'One step, bigger', 'Two steps', 'Two steps with times', 'Three steps'],
  start(ctx) {
    algRounds(ctx, 5, (page, lv, done) => {
      const x = RI(2, lv < 1 ? 10 : 12), steps = [], back = [], n = lv < 2 ? 1 : lv < 4 ? 2 : 3; let v = x; const spec = { mul: 0, terms: [], total: 0 };
      for (let s = 0; s < n; s++) {
        const canMul = lv >= 3 && s === 0, op = canMul ? '×' : pick(v > 4 ? ['+', '−'] : ['+']), k = op === '×' ? RI(2, 4) : RI(1, op === '−' ? Math.min(9, v - 1) : 9);
        { const was = v, now = op === '+' ? v + k : op === '−' ? v - k : v * k; back.unshift(op === '+' ? `Undo "add ${k}": ${now} − ${k} = ${was}.` : op === '−' ? `Undo "take away ${k}": ${now} + ${k} = ${was}.` : `Undo "times ${k}": ${now} shared into ${k} is ${was}.`); }
        if (op === '×') spec.mul = k; else spec.terms.push([op, k]);
        v = op === '+' ? v + k : op === '−' ? v - k : v * k; steps.push(op === '+' ? `I add ${k}.` : op === '−' ? `I take away ${k}.` : k === 2 ? 'I double it.' : `I times it by ${k}.`);
      }
      page.append(el('img', { src: icon('mystery'), alt: '', style: 'width:120px' }), el('h2', { class: 'bigq' }, 'I am thinking of a number.'), el('p', { class: 'big', style: 'font-size:28px' }, steps.join(' ') + ` Now I have ${v}.`), el('p', { class: 'sub' }, 'Work backwards: undo the last thing first.'));
      spec.total = v; ctx.why = () => `Start from ${v} and go backwards. ` + back.join(' ');
      if (n < 2) return numAsk(page, 'My number was', x, done);
      // more than one step: the child writes the working, line by line. Slips are corrected as they go and do not cost the puzzle its coins.
      page.querySelector('.sub').textContent = 'Call my number x. Here is what I did, written as one line. Undo it step by step, writing every line.';
      workingOut(page, spec, () => done(true), { miss: () => ctx.miss() }); window.__ans = x;
    });
  }
});

// ================= Spot the slip: a finished piece of working with (usually) one wrong line. The child judges each line in turn, ✓ or ✗,
// and a line cannot be judged until the one before it has been. Finding the slip ends the puzzle and shows the line as it should be.
function slipPuzzle(host, lv, done) {
  const x = RI(2, 12), spec = { mul: 0, terms: [], total: 0 }; let v = x; const nT = lv < 1 ? 1 : lv < 2 ? 2 : 1;
  if (lv >= 2) { spec.mul = RI(2, 4); v *= spec.mul; }
  for (let i = 0; i < nT; i++) { const op = v > 5 && Math.random() < 0.5 ? '−' : '+', k = RI(2, op === '−' ? Math.min(9, v - 1) : 9); spec.terms.push([op, k]); v = op === '+' ? v + k : v - k; }
  spec.total = v;
  const INV = { '+': '−', '−': '+' }, left = (m, ts) => (m ? [m + 'x'] : ['x']).concat(...ts.map(([op, n]) => [op, String(n)])), ap = (r, op, n) => op === '+' ? r + n : op === '−' ? r - n : r / n;
  // the right working, as [tokens, kind, why]
  const L = []; { let m = spec.mul, ts = spec.terms.slice(), r = v;
    while (ts.length || m) { const st = ts.length ? [INV[ts[ts.length - 1][0]], ts[ts.length - 1][1]] : ['÷', m], before = left(m, ts), r2 = ap(r, st[0], st[1]);
      L.push({ t: before.concat([st[0], String(st[1]), '=', String(r), st[0], String(st[1])]), k: 'do', st, r, why: `${st[0]} ${st[1]} is done to both sides, so it stays fair.` });
      if (ts.length) ts = ts.slice(0, -1); else m = 0;
      L.push({ t: left(m, ts).concat(['=', String(r2)]), k: 'tidy', st, r, r2, why: st[0] === '÷' ? `${st[1]}x shared by ${st[1]} is x, and ${r} ÷ ${st[1]} is ${r2}.` : `${INV[st[0]]} ${st[1]} and ${st[0]} ${st[1]} undo each other, and ${r} ${st[0]} ${st[1]} is ${r2}.` }); r = r2; } }
  // put one slip in (four puzzles in five)
  const bad = Math.random() < 0.8 ? RI(0, L.length - 1) : -1; let fix = null, whyBad = '';
  if (bad >= 0) { const ln = L[bad]; fix = ln.t.slice();
    if (ln.k === 'do') { const wrong = ln.st[1] + pick([1, -1, 2].filter(d => ln.st[1] + d > 0)); ln.t = ln.t.slice(0, -1).concat([String(wrong)]); whyBad = `The left side has ${ln.st[0]} ${ln.st[1]} but the right side has ${ln.st[0]} ${wrong}. Both sides must get the same.`; }
    else if (Math.random() < 0.5) { ln.t = ln.t.slice(0, -1).concat([String(ln.r)]); whyBad = `The right side was not worked out. ${ln.r} ${ln.st[0]} ${ln.st[1]} is ${ln.r2}, not ${ln.r}.`; }
    else { const wrong = ln.r2 + pick([1, -1, 2, 10].filter(d => ln.r2 + d > 0)); ln.t = ln.t.slice(0, -1).concat([String(wrong)]); whyBad = `${ln.r} ${ln.st[0]} ${ln.st[1]} is ${ln.r2}, not ${wrong}.`; } }
  const box = el('div', { class: 'work slip' }), lines = el('div', { class: 'wlines', style: 'max-height:none' }), msg = el('div', { class: 'wmsg' }); host.append(el('p', { class: 'big', style: 'text-align:center;margin:6px 0' }, 'Somebody wrote this working. Check each line. Is it right?'), box); box.append(lines, msg);
  lines.append(el('div', { class: 'wline first' }, eqNode(left(spec.mul, spec.terms).concat(['=', String(v)]).join(' '), null, 'sm'), el('span', { class: 'wnote' }, 'the question')));
  let at = 0, clean = true, over = false; const rows = [];
  const end = found => { over = true; rows.forEach(r => r.btns.remove());
    if (bad < 0) msg.append(el('div', { class: 'explain' }, '✅ No slip this time. Every line was right.'));
    else { msg.append(el('div', { class: found ? 'explain' : 'hint' }, (found ? '✅ You found the slip. ' : '👀 The slip was in the red line. ') + whyBad + ' It should be:'), el('div', { class: 'wline ans', style: 'justify-content:center' }, eqNode(fix.join(' '), null, 'sm'))); }
    done(clean); };
  L.forEach((ln, i) => {
    const row = el('div', { class: 'wline pend', 'data-slip': i }, eqNode(ln.t.join(' '), null, 'sm')), btns = el('span', { class: 'sbtns' }); row.append(btns); rows.push({ row, btns }); lines.append(row);
    const judge = says => { if (over || i !== at) return; const isBad = i === bad; msg.innerHTML = '';
      if (says === !isBad) { row.classList.remove('pend'); btns.remove(); row.classList.add(isBad ? 'badl' : 'okl'); row.append(el('span', { class: 'wnote' }, isBad ? '✗ slip' : '✓')); sfx('pop'); if (isBad) return end(true); at++; if (at === L.length) return end(false); rows[at].row.classList.replace('pend', 'nowl'); return; }
      clean = false; shakeEl(row);
      if (isBad) { row.classList.remove('pend'); row.classList.add('badl'); return end(false); }
      msg.append(el('div', { class: 'hint' }, '🔁 Look again. This line is right: ' + ln.why)); row.classList.remove('pend'); btns.remove(); row.classList.add('okl'); row.append(el('span', { class: 'wnote' }, '✓')); at++; if (at === L.length) return end(false); rows[at].row.classList.replace('pend', 'nowl'); };
    btns.append(el('button', { class: 'key sk ok', 'data-say': 'ok', onclick: () => judge(true) }, '✓'), el('button', { class: 'key sk no', 'data-say': 'no', onclick: () => judge(false) }, '✗'));
  });
  rows[0].row.classList.replace('pend', 'nowl');
  window.__slip = { bad, n: L.length, at: () => at, over: () => over };
}
register({
  id: 'slip', name: 'Spot the slip', icon: 'slip', group: 'Algebra', chapter: 4, needX: 'W', bands: [1, 2], levels: ['One step', 'Two steps', 'With times'], caps: [0, 0, 8],
  start(ctx) { algRounds(ctx, 5, (page, lv, done) => { ctx.why = null; slipPuzzle(page, lv, ok => { if (!ok) done(false); const b = el('button', { class: 'pill g', id: 'pickNext', style: 'font-size:22px;padding:12px 26px;display:block;margin:12px auto' }, 'Next ▶'); b.onclick = () => done(true, !ok); page.append(b); }); }); }
});
