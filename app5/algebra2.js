'use strict';
// ================= Algebra: twelve chapters. Passing a chapter's check opens more games.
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
register({
  id: 'alg', name: 'Algebra', icon: 'algebra', group: 'Algebra', chapter: 0, noNew: true, noResume: true, noClock: true, noDial: true, noQuitFee: true, noBonus: true,
  chapterName: n => CH[n - 1] ? CH[n - 1].name : '',
  start(ctx) {
    const st = ctx.stage, key = (i, part) => `alg_${i}_${part}`, cheer = m => { ctx.won = false; ctx.win(m); };
    function page(...kids) { clearInterval(lessonTimer); st.innerHTML = ''; ctx.setCheck(null); const p = el('div', { class: 'page' }, kids); st.append(p); st.scrollTop = 0; return p; }
    const backPill = () => el('button', { class: 'pill s', onclick: menu }, '◀ All chapters');
    function menu() {
      const N = chapN(); ctx.status(N >= 12 ? 'All twelve chapters done!' : `Chapter ${N + 1} of 12. Pass its check to open more games.`);
      const p = page(); ctx.touched = false;
      if (N < 12) p.append(el('p', { class: 'note' }, 'Too easy? Take the check of any chapter further down. Pass it and every chapter before it counts as done.'));
      CH.forEach((C, i) => {
        const n = i + 1, passed = n <= N, cur = n === N + 1, open = passed || cur || App.parent, done = part => store.get(key(i, part), 0) ? ' ✓' : '';
        const opens = App.games.filter(g => g.chapter === n && g.id !== 'alg' && !g.sub && (g.fun || g.cat === 'cat_algebra') && fits(g, ctx.band)).map(g => g.name);
        const card = el('div', { class: 'card' + (passed ? ' good' : ''), 'data-ch': n, style: '' }, el('h3', {}, `${n}. ${C.name}` + (passed ? '  ✓' : '')));
        // a child who already knows it can skip straight to any chapter by passing its check
        if (!open) card.append(el('div', { class: 'row' }, el('span', { class: 'sub' }, 'Know this already?'), el('button', { class: 'pill p', 'data-check': n, onclick: () => check(i) }, '🔑 Skip to here: take the check')));
        else card.append(el('div', { class: 'row' },
          el('button', { class: 'pill b', onclick: () => lesson(i, 0) }, '▶ Learn' + done('L')), el('button', { class: 'pill o', onclick: () => tries(i) }, '💡 Your go' + done('T')), el('button', { class: 'pill g', onclick: () => practice(i) }, '✏️ Practice' + done('P')),
          el('button', { class: 'pill p', 'data-check': n, onclick: () => check(i) }, passed ? 'Check again' : '🔑 Take the check'), passed && n % 3 === 0 ? el('button', { class: 'pill', onclick: () => lightning(i) }, '⚡ Lightning round') : null));
        if (opens.length && !passed) card.append(el('p', { class: 'sub', style: 'margin:8px 0 0' }, 'Passing this opens: ' + (cur || App.parent ? opens.join(', ') : opens.length + ' mystery game' + (opens.length > 1 ? 's' : '')) + '.'));
        p.append(card);
      });
      const cur = p.querySelector(`[data-ch="${Math.min(12, N + 1)}"]`); if (cur && N > 0) setTimeout(() => cur.scrollIntoView({ block: 'center' }), 50);
    }
    function lesson(i, k) {
      const I = CH[i], s = I.lesson[k], svg = sv('svg', { viewBox: '0 0 800 350', style: 'width:100%;max-height:34vh;background:#f8f9fa;border-radius:18px' });
      ctx.status(`${I.name}: step ${k + 1} of ${I.lesson.length}`);
      const last = k === I.lesson.length - 1; if (last) keep(key(i, 'L'), 1);
      page(el('div', { class: 'card' }, el('div', { class: 'row', style: 'justify-content:space-between' }, backPill(), el('h3', {}, I.name)),
        svg, el('p', { class: 'big cap', html: rich(s.t) }),
        el('div', { style: 'text-align:center;min-height:60px' }, [].concat(s.e || []).map(e => el('div', { class: 'fade', style: 'margin:6px 0' }, eqNode(e)))),
        el('div', { class: 'row navrow', style: 'justify-content:space-between' },
          k > 0 ? el('button', { class: 'pill s', onclick: () => lesson(i, k - 1) }, '◀ Back') : el('span'),
          last ? el('button', { class: 'pill o', id: 'lessonNext', onclick: () => tries(i) }, '💡 Now you try!') : el('button', { class: 'pill b', id: 'lessonNext', style: 'font-size:22px;padding:12px 26px', onclick: () => lesson(i, k + 1) }, 'Next ▶'))));
      s.s(svg);
    }
    function promptNode(p, inputs) {
      const box = el('div', {});
      if (p.story) box.append(el('p', { class: 'big', html: rich(p.story) }));
      if (p.dots) { const s = sv('svg', { viewBox: '0 0 620 90', style: 'width:min(100%,560px)' }); SC.box(s, 50, 45, '?'); SC.txt(s, 125, 60, '+', 44); SC.dots(s, 170, 45, p.dots[0]); SC.txt(s, 170 + p.dots[0] * 40 + 10, 60, '=', 44); SC.dots(s, 170 + p.dots[0] * 40 + 55, 45, p.dots[1]); box.append(s); p = { eq: ['[?] = []'] }; }
      if (p.scale) { const s = sv('svg', { viewBox: '100 130 600 200', style: 'width:min(100%,460px)' }); SC.balance(s, p.scale[0], p.scale[1]); box.append(s); }
      box.append(el('div', { class: 'row', style: 'gap:34px' }, (p.eq || []).map(e => eqNode(e, inputs)))); return box;
    }
    function tries(i) {
      const I = CH[i]; ctx.status(`${I.name}: have a go. Tap Hint if you get stuck.`); let solved = 0;
      const p = page(el('div', { class: 'row', style: 'max-width:860px;margin:8px auto' }, backPill(), el('button', { class: 'pill b', onclick: () => lesson(i, 0) }, '▶ Watch the lesson again')));
      const TR = chapTries(i + 1); window.__tries = TR;
      TR.forEach((t, n) => {
        const inputs = [], hint = el('div', { class: 'hint', hidden: true, html: '💡 ' + rich(t.h) }), exp = el('div', { class: 'explain', hidden: true, html: '✅ ' + rich(t.x) }); let wrong = 0, ok = false;
        const show = el('button', { class: 'pill s', hidden: true, onclick: () => { exp.hidden = false; } }, 'Show me');
        const card = el('div', { class: 'card' }, el('h3', {}, 'Try ' + (n + 1)), promptNode(t.p, inputs), hint, exp, el('div', { class: 'row', style: 'margin-top:12px' },
          el('button', { class: 'pill o', onclick: () => hint.hidden = !hint.hidden }, '💡 Hint'),
          el('button', { class: 'pill g', onclick: () => {
            const v = inputs.map(o => o.v === '' ? NaN : +o.v); if (v.some(isNaN)) return toast('Write your answer in the box first.', false);
            const good = typeof t.a === 'function' ? t.a(v) : v.every((x, j) => x === t.a[j]);
            inputs.forEach(o => { o.b.classList.toggle('good', good); o.b.classList.toggle('bad', !good); });
            if (good) { card.className = 'card good'; exp.hidden = false; toast(pick(CHEERS)); if (!ok) { ok = true; ctx.earn(1, { coins: 2 }); if (++solved === TR.length) { keep(key(i, 'T'), 1); cheer('All done! Now try the practice.'); } } }
            else { ctx.miss(); card.className = 'card bad'; shakeEl(card); hint.hidden = false; if (++wrong >= 2) show.hidden = false; toast('Not yet. Read the hint and try again.', false); }
          } }, '✓ Check'), show));
        p.append(card);
      });
      p.append(el('div', { class: 'row', style: 'max-width:860px;margin:14px auto' }, el('button', { class: 'pill g', onclick: () => practice(i) }, '✏️ Go to practice'), el('button', { class: 'pill p', onclick: () => check(i) }, '🔑 Take the check')));
    }
    // a sheet of problems with one Check. onDone(right, total, blanks, firstTime)
    function sheet(title, probs, onDone, extra) {
      const rows = [], grid = el('div', { class: probs.some(q => q.story || q.parts.length > 2) ? '' : 'grid2' }); let checked = false;
      probs.forEach((q, n) => {
        const inputs = [], mark = el('span', { class: 'mark' }), eqs = [q.showEq === false ? null : q.eq, q.eq2].filter(Boolean).map(e => eqNode(e, null, 'sm'));
        const body = q.story ? el('div', { style: 'flex:1' }, el('div', { class: 'big', html: rich(q.story) }), el('div', { class: 'row', style: 'gap:30px;margin-top:6px' }, eqs, q.parts.map(s => eqNode(s, inputs, 'sm')))) : el('div', { class: 'row', style: 'gap:26px;flex:1' }, q.parts.map(s => eqNode(s, inputs, 'sm')));
        grid.append(el('div', { class: 'prob' }, el('span', { class: 'n' }, n + 1), body, mark)); rows.push({ q, inputs, mark });
      });
      const result = el('div', { class: 'big', style: 'text-align:center;font-weight:800;font-size:26px;margin-top:12px' });
      const run = () => {
        let ok = 0, blank = 0; const first = !checked;
        rows.forEach(r => { if (r.inputs.some(o => o.v === '')) { blank++; r.mark.textContent = ''; return; } const want = [].concat(r.q.ans), g = r.inputs.every((o, j) => +o.v === want[j]); if (g) ok++; r.good = g; r.inputs.forEach(o => { o.b.classList.toggle('good', g); o.b.classList.toggle('bad', !g); }); r.mark.textContent = g ? '✅' : '❌'; });
        result.textContent = `${ok} out of ${rows.length}` + (blank ? `  (${blank} still empty)` : ''); if (!blank) checked = true; onDone(ok, rows.length, blank, first, rows);
      };
      ctx.setCheck(run); window.__sheet = rows;
      return el('div', { class: 'card' }, el('h3', {}, title), extra, grid, result, el('div', { class: 'row', style: 'margin-top:14px;justify-content:center' }, el('button', { class: 'pill g', style: 'font-size:22px;padding:12px 30px', onclick: run }, '✓ Check my answers')));
    }
    // practice follows its own small dial per chapter: all right moves up, under half moves down. One question in four is from an earlier chapter
    function practice(i) {
      const I = CH[i], n = i + 1, lvs = store.get('algp', {}), fails = store.get('algf', {})[n] || 0, lv = Math.max(1, Math.min(3, fails >= 2 && !lvs[n] ? 1 : lvs[n] || 1));
      ctx.status(`${I.name}: practice, step ${lv} of 3.`);
      const story = n === 10 || n === 11 || n === 12, cnt = story ? 4 : 6, probs = chapProblems(n, lv, cnt, n === 4 && lv === 1).concat(n > 1 ? earlierProblems(n - 1, 2) : chapProblems(n, lv, 2)); let paid = 0;
      const hint = el('div', { class: 'hint', hidden: true }, '💡 ' + I.hint);
      const p = page(el('div', { class: 'row', style: 'max-width:860px;margin:8px auto' }, backPill(), el('button', { class: 'pill o', onclick: () => hint.hidden = !hint.hidden }, '💡 Hint'), el('button', { class: 'pill', onclick: () => practice(i) }, '🔄 New problems'), el('button', { class: 'pill p', onclick: () => check(i) }, '🔑 Take the check')));
      p.append(sheet(I.name, probs, (ok, tot, blank, first, rows) => {
        if (ok > paid) { ctx.earn(ok - paid, { coins: lv }); paid = ok; }
        if (first && !blank) { const bad = tot - ok; for (let k = 0; k < bad; k++) ctx.miss(); if (live()) { const o = store.get('algp', {}); o[n] = Math.max(1, Math.min(3, lv + (ok === tot ? 1 : ok < tot / 2 ? -1 : 0))); store.set('algp', o); } }
        if (ok === tot) { keep(key(i, 'P'), 1); cheer(); } else if (!blank) toast(`${ok} right. Fix the red ones and check again.`, ok > tot / 2);
      }, hint));
    }
    // the check: ten questions, one go. Eight right first time passes the chapter
    function check(i) {
      const I = CH[i], n = i + 1; ctx.status(`Chapter ${n} check: ten questions. Get 8 right to pass.`);
      const probs = shuffle(chapProblems(n, 1, n > 1 ? 4 : 5).concat(chapProblems(n, 2, n > 1 ? 3 : 5), n > 1 ? earlierProblems(n - 1, 3) : [])); const msg = el('div', { class: 'card', hidden: true }); let done = false;
      const p = page(el('div', { class: 'row', style: 'max-width:860px;margin:8px auto' }, backPill()));
      p.append(sheet(`Chapter ${n} check: ${I.name}`, probs, (ok, tot, blank) => {
        if (blank) return toast(`${blank} still empty. Have a go at them all!`, false); if (done) return; done = true;
        ctx.earn(ok, { coins: 2 }); for (let k = 0; k < tot - ok; k++) ctx.miss();
        const pass = ok >= 8; msg.hidden = false; msg.innerHTML = ''; msg.className = 'card ' + (pass ? 'good' : ''); msg.id = 'checkResult';
        if (pass) {
          const opened = passChapter(n); msg.append(el('h3', {}, `${ok} out of ${tot}. Chapter ${n} passed!`));
          if (opened.length) msg.append(el('p', { class: 'big' }, (opened.length === 1 ? 'This game is' : 'These games are') + ' switched on now:'), el('div', { class: 'tiles' }, opened.map(g => tileFor(g))));
          msg.append(el('div', { class: 'row', style: 'margin-top:12px' }, n < 12 ? el('button', { class: 'pill b', onclick: () => lesson(i + 1, 0) }, `▶ Chapter ${n + 1}: ${CH[i + 1].name}`) : el('b', {}, 'You have finished all twelve chapters!'), el('button', { class: 'pill s', onclick: menu }, 'All chapters')));
          if (live()) setTimeout(() => addCoins(10), 900); cheer(opened.length ? 'New game unlocked!' : 'Chapter passed!');
        } else {
          const f = store.get('algf', {}); f[n] = (f[n] || 0) + 1; if (live()) store.set('algf', f);
          msg.append(el('h3', {}, `${ok} out of ${tot}`), el('p', { class: 'big' }, f[n] >= 2 ? 'Nearly there. Watch the lesson once more, then do the practice. It will start with easier ones.' : 'Good try. You need 8 to pass. Do some practice, then come back for a new check.'),
            el('div', { class: 'row' }, el('button', { class: 'pill b', onclick: () => lesson(i, 0) }, '▶ Watch the lesson'), el('button', { class: 'pill g', onclick: () => practice(i) }, '✏️ Practice'), el('button', { class: 'pill p', onclick: () => check(i) }, '🔑 New check')));
        }
        msg.scrollIntoView({ behavior: 'smooth' });
      }, null), msg);
    }
    function lightning(i) {
      const n = i + 1; ctx.status(`Lightning round: 10 quick ones from chapters 1 to ${n}.`); const probs = earlierProblems(n, 10); let paid = false;
      const p = page(el('div', { class: 'row', style: 'max-width:860px;margin:8px auto' }, backPill(), el('button', { class: 'pill', onclick: () => lightning(i) }, '🔄 New round')));
      p.append(sheet(`⚡ Lightning round, chapters 1 to ${n}`, probs, (ok, tot, blank) => {
        if (blank) return toast(`${blank} still empty. Have a go at them all!`, false); if (paid) return; paid = true; ctx.earn(ok, { coins: 2 });
        const best = Math.max(ok, store.get(key(i, 'Z'), 0)); keep(key(i, 'Z'), best); if (ok >= 8) cheer(ok === 10 ? 'Perfect score!' : 'Lightning fast!'); else toast(`${ok} out of 10. Try a new round to beat it.`, ok >= 5);
      }, null));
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
  const leftToks = (m, ts) => ['x'].concat(m ? ['×', String(m)] : [], ...ts.map(([op, n]) => [op, String(n)])), first = leftToks(mul, terms).concat(['=', String(right)]);
  const show = toks => toks.join(' '), val = (v, [op, n]) => op === '+' ? v + n : op === '−' ? v - n : op === '×' ? v * n : v / n;
  // every line that would be right at this point (a child may undo the plus and minus terms in any order)
  const wanted = () => {
    if (phase === 'check') return [first.map(t => t === 'x' ? String(x0) : t)];
    if (phase === 'tidy') return [leftToks(pend.mul, pend.terms).concat(['=', String(pend.right)])];
    const L = leftToks(mul, terms), steps = terms.length ? terms.map(([op, n]) => [INV[op], n]) : mul ? [['÷', mul]] : [];
    return steps.map(([op, n]) => L.concat([op, String(n), '=', String(right), op, String(n)]));
  };
  const box = el('div', { class: 'work' }), lines = el('div', { class: 'wlines' }), cur = el('div', { class: 'wline cur' }), tip = el('div', { class: 'wtip' }), msg = el('div', { class: 'wmsg' }), keys = el('div', { class: 'wkeys', id: 'wkKeys' }); host.append(box); box.append(lines, tip, cur, msg, keys);
  const addLine = (toks, cls, note) => { const l = el('div', { class: 'wline ' + (cls || '') }, eqNode(show(toks), null, 'sm')); if (note) l.append(el('span', { class: 'wnote' }, note)); lines.append(l); };
  const draw = () => { cur.innerHTML = ''; cur.append(typed.length ? eqNode(show(typed), null, 'sm') : el('span', { class: 'wghost' }, 'write the line here'), el('i', { class: 'wcaret' }));
    tip.textContent = phase === 'do' ? 'Do the same thing to both sides. Write the whole line.' : phase === 'tidy' ? 'Now tidy up: work out each side and write what is left.' : `Check it. Write the first line again with ${x0} in place of x.`; };
  const press = k => { if (over) return; msg.textContent = '';
    if (k === '⌫') typed.pop(); else if (/\d/.test(k) && typed.length && /^\d+$/.test(typed[typed.length - 1]) && typed[typed.length - 1].length < 3) typed[typed.length - 1] += k; else if (typed.length < 16) typed.push(k);
    draw(); };
  // why a wrong line is wrong, in the child's terms
  const explain = () => {
    const eq = typed.indexOf('='), T = typed, L = eq < 0 ? T : T.slice(0, eq), R = eq < 0 ? [] : T.slice(eq + 1), same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]), starts = (a, b) => b.every((v, i) => a[i] === v);
    if (eq < 0 || !L.length || !R.length || T.filter(t => t === '=').length > 1) return 'A line needs a left side, one = sign, and a right side.';
    if (phase === 'check') return `Write the first line again, but with ${x0} where the x was: ${x0} ${first.slice(1, first.indexOf('=')).join(' ')} = …`;
    const cl = leftToks(mul, terms), cr = [String(right)];
    if (phase === 'tidy') { const w = wanted()[0], wl = w.slice(0, w.indexOf('=')), st = pend.step;
      if (!same(L, wl)) return st[0] === '÷' ? `× ${st[1]} and ÷ ${st[1]} undo each other, so both go. Only x is left on this side.` : `${INV[st[0]]} ${st[1]} and ${st[0]} ${st[1]} undo each other, so both go. Write what is left on the left side.`;
      if (R.length !== 1) return `Work the right side out: ${right} ${st[0]} ${st[1]} is one number.`; return `${right} ${st[0]} ${st[1]} is not ${R[0]}. Work it out again.`; }
    if (same(L, cl) || (!starts(L, cl) && L[0] === 'x' && L.length < cl.length)) return 'Write the step first. Copy the line, then put what you are doing at the end of both sides.';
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
    if (hit < 0) { misses++; o.miss && o.miss(); shakeEl(cur); msg.textContent = explain(); if (misses >= 2 && !box.querySelector('#wkShow')) msg.after(el('button', { class: 'pill s', id: 'wkShow', style: 'margin:4px auto;display:block', onclick: () => { typed = wanted()[0].slice(); draw(); msg.textContent = 'This is the line. Read it, then press Enter.'; } }, 'Show me this line')); return; }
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
  id: 'balance', name: 'Balance', icon: 'balance', group: 'Algebra', chapter: 2, levels: ['A box and a few', 'Bigger numbers', 'Two boxes', 'Boxes on both sides', 'Lots of boxes'],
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
  id: 'rule', name: 'Secret rule', icon: 'rule', group: 'Algebra', chapter: 6, levels: ['Add or take away', 'Times', 'Two steps', 'What went in?', 'Name the rule'],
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
  id: 'mystery', name: 'Mystery number', icon: 'mystery', group: 'Algebra', chapter: 4, levels: ['One step', 'One step, bigger', 'Two steps', 'Two steps with times', 'Three steps'],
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
