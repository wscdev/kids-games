'use strict';
// ================= lessons for the Numbers category: four ideas (N1 to N4) and how to crack each of its seven games
// Every page is a function of P, the page tools from lessons.js. A page that calls P.ask, P.pick or P.need has something to do,
// and Next opens when it is done. A page that only shows text counts down for about as long as it takes to read.

// ---- pictures
// rows of dots in coloured groups: groups = [[how many, colour], ...]; returns the dots with their group number
function lDots(svg, groups, y, o = {}) {
  const r = o.r || 20, step = o.step || 50, gap = o.gap || 26, out = []; let x = o.x || 34;
  groups.forEach(([n, col], gi) => { for (let i = 0; i < n; i++) { out.push({ c: ldot(svg, x, y, col, r), g: gi, x, y }); x += step; } x += gap; });
  return out;
}
// an array of dots, rows by cols; returns the rows
function lArray(svg, rows, cols, x0, y0, col, o = {}) {
  const st = o.step || 46, r = o.r || 17, out = [];
  for (let a = 0; a < rows; a++) { const row = []; for (let b = 0; b < cols; b++) row.push(ldot(svg, x0 + b * st, y0 + a * st, o.cols ? o.cols[a] : col, r)); out.push(row); }
  return out;
}
const lChips = (nums, hi) => el('div', { style: 'margin:6px 0' }, nums.map((n, i) => el('span', { class: 'lchip', style: hi != null && i === hi ? 'background:#ffec99' : '' }, String(n))));
// the board of the triangle games, small: rows of numbers, every other row shifted; cells touch along a row and down to the row below
function lTriBoard(svg, rows) {
  const cells = []; rows.forEach((row, r) => row.forEach((n, i) => { const x = 110 + i * 110 + (row.length < rows[0].length ? 55 : 0), y = 60 + r * 92; cells.push(Object.assign(lnum(svg, x, y, n, { id: n }), { n, r, i })); }));
  const touch = (a, b) => a !== b && Math.hypot(a.x - b.x, a.y - b.y) < 125;
  return { cells, at: n => cells.find(c => c.n === n), near: c => cells.filter(o => touch(c, o)), hl(ns, st) { ns.forEach(n => this.at(n).set(st[0], st[1])); },
    link(ns, col) { const pts = ns.map(n => this.at(n)); svg.prepend(sv('polygon', { points: pts.map(p => p.x + ',' + p.y).join(' '), fill: col || '#b2f2bb', 'fill-opacity': .7, stroke: col || '#37b24d', 'stroke-width': 10, 'stroke-linejoin': 'round' })); } };
}
// a number pyramid: rows from the bottom up; null draws a blank brick
function lPyramid(svg, rows, hi) {
  const BW = 120, BH = 90, out = {};
  rows.forEach((row, r) => row.forEach((v, i) => { const x = 30 + (i + 0.5 + r / 2) * BW, y = 20 + (rows.length - 1 - r + 0.5) * BH, key = r + ',' + i, on = hi && hi.includes(key); out[key] = lnum(svg, x, y, v == null ? '?' : v, { box: true, r: 54, fs: 34, fill: on ? L_HL[0] : v == null ? '#f3f0ff' : '#fff', stroke: on ? L_HL[1] : v == null ? '#7048e8' : '#343a40', col: v == null ? '#7048e8' : '#212529' }); }));
  return out;
}

// =====================================================================================================================
lesson({
  id: 'N1', cat: 'cat_numbers', kind: 'concept', title: 'Adding and taking away undo each other',
  pages: [
    P => { P.h('Count them all'); P.p('Here are <b style="color:#e03131">5 red</b> dots and <b style="color:#1c7ed6">7 blue</b> dots. Tap every dot to count them.'); const s = P.svg(700, 90), out = P.p('&nbsp;'); let c = 0; P.need();
      lDots(s, [[5, 'red'], [7, 'blue']], 45).forEach(d => tap(d.c, () => { if (d.done) return; d.done = 1; c++; d.c.setAttribute('stroke-width', 7); s.append(sv('text', { x: d.x, y: d.y + 7, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 800, fill: '#fff', 'pointer-events': 'none', text: c })); out.innerHTML = c < 12 ? 'You have counted <b>' + c + '</b>.' : '5 + 7 = <b>12</b>'; if (c === 12) P.ok(); })); },
    P => { P.h('Swap them round'); P.p('Now the blue dots come first. It is the same dots, so the total cannot change.'); const s = P.svg(700, 90); lDots(s, [[7, 'blue'], [5, 'red']], 45); P.ask('7 + 5 =', 12, () => P.good('The order does not matter when you <b>add</b>. 5 + 7 and 7 + 5 are both 12.')); },
    P => { P.h('Now take some away'); P.p('There are 12 dots. <b>Tap the 7 blue dots</b> to take them away.'); const s = P.svg(700, 90), out = P.p('12 dots'); let gone = 0; P.need();
      lDots(s, [[5, 'red'], [7, 'blue']], 45).forEach(d => tap(d.c, () => { if (d.done) return; if (d.g !== 1) return P.wrong(s, 'Leave the red ones. Take the blue ones away.'); d.done = 1; gone++; d.c.setAttribute('fill', '#fff'); d.c.setAttribute('stroke', '#ced4da'); d.c.setAttribute('stroke-dasharray', '5 5'); out.innerHTML = gone < 7 ? (12 - gone) + ' dots left' : '12 − 7 = <b>5</b>. Taking away the blue dots leaves the red ones.'; if (gone === 7) P.ok(); })); },
    P => { P.h('Take the other group away'); P.p('Start again with all 12. This time the <b>5 red</b> dots go.'); const s = P.svg(700, 90); lDots(s, [[5, 'red'], [7, 'blue']], 45).forEach(d => { if (d.g === 0) { d.c.setAttribute('fill', '#fff'); d.c.setAttribute('stroke', '#ced4da'); d.c.setAttribute('stroke-dasharray', '5 5'); } }); P.ask('12 − 5 =', 7, () => P.good('Taking away <b>undoes</b> adding. Put 5 and 7 together and you get 12. Take one of them away and you get the other back.')); },
    P => { P.h('A family of three'); P.p('5, 7 and 12 belong together. <b>Tap the one that is the total.</b>'); const s = P.svg(440, 250), B = lTriBoard(s, [[5, 7], [12]]); P.need(); let fin = false;
      B.cells.forEach(c => tap(c.g, () => { if (fin) return; if (c.n !== 12) return P.wrong(c.g, c.n + ' is one of the two parts. The total is what they make together.'); fin = true; B.link([5, 7, 12]); c.set(L_OK[0], L_OK[1]); P.good('The total is always the <b>biggest</b> of the three. In Add Triangles you hunt for families like this one.'); P.ok(); })); },
    P => { P.h('One fact gives you four'); P.p('If you know <b>8 + 6 = 14</b>, you get three more for free:'); P.add(el('div', { class: 'big', style: 'line-height:1.7' }, el('div', {}, '6 + 8 = 14'), el('div', {}, '14 − 6 = 8'))); P.ask('and 14 − 8 =', 6, () => P.good('Four facts from one: 8 + 6, 6 + 8, 14 − 6 and 14 − 8.')); },
    P => { P.h('Which one must be true?'); P.p('You know that <b>9 + 4 = 13</b>.'); P.pick(['13 − 4 = 9', '13 + 4 = 9', '9 − 13 = 4'], 0, () => P.good('Start from the total, take one part away, and the other part is left.'), { no: [null, '13 + 4 is bigger than 13, so it cannot be 9.', '9 − 13 would go below zero. Start from the total, 13.'] }); },
    P => { P.h('What to remember'); P.p('Adding puts two parts together to make a <b>total</b>.'); P.p('Taking a part away from the total gives the other part back.'); P.p('So one adding fact is really four facts.'); P.note('Next is the check: 10 questions. Get 8 right and four games start paying coins.'); }
  ],
  q(i) { const a = RI(3, 9); let b = RI(3, 9); if (b === a) b = a === 9 ? 4 : a + 1; const t = a + b, k = i % 5;
    if (k === 0) return { text: `${a} + ${b} = ?`, ans: t }; if (k === 1) return { text: `${t} − ${a} = ?`, ans: b }; if (k === 2) return { text: `? + ${a} = ${t}`, ans: b };
    if (k === 3) { const o = shuffle([[`${t} − ${b} = ${a}`, 1], [`${t} + ${b} = ${a}`, 0], [`${a} − ${t} = ${b}`, 0]]); return { text: `You know ${a} + ${b} = ${t}. Which is true too?`, opts: o.map(x => x[0]), right: o.findIndex(x => x[1]) }; }
    const o = shuffle([a, b, t]); return { text: `${o.join(', ')} are a family. Which is the total?`, opts: o.map(String), right: o.indexOf(t) }; }
});

lesson({
  id: 'N2', cat: 'cat_numbers', kind: 'concept', title: 'Times means equal groups',
  pages: [
    P => { P.h('Rows of dots'); P.p('Here are 3 rows with 4 dots in each. <b>Tap each row</b> to count it.'); const s = P.svg(420, 170), out = P.p('&nbsp;'), rows = lArray(s, 3, 4, 60, 34, 'grey'), CL = ['red', 'blue', 'green']; let n = 0; P.need();
      rows.forEach((row, a) => { const hit = sv('rect', { x: 30, y: 12 + a * 46, width: 220, height: 44, fill: 'transparent' }); s.append(hit); tap(hit, () => { if (row.done) return; row.done = 1; row.forEach(c => c.setAttribute('fill', LSCOL[CL[n]])); n++; s.append(sv('text', { x: 300, y: 42 + a * 46, 'font-size': 30, 'font-weight': 800, fill: '#343a40', text: n * 4 })); out.innerHTML = n < 3 ? `${n} row${n > 1 ? 's' : ''} of 4 makes <b>${n * 4}</b>` : '3 rows of 4 makes 12. We write <b>3 × 4 = 12</b>.'; if (n === 3) P.ok(); }); }); },
    P => { P.h('Turn it on its side'); P.p('The same 12 dots, turned. Now there are 4 rows with 3 in each.'); const s = P.svg(300, 210); lArray(s, 4, 3, 100, 30, 'purple', { cols: ['red', 'blue', 'green', 'amber'] }); P.ask('4 × 3 =', 12, () => P.good('Same dots, same answer. <b>3 × 4</b> and <b>4 × 3</b> are both 12, so you only need to learn half of the tables.')); },
    P => { P.h('Counting in steps'); P.p('Times is quick counting. Four groups of 5: count <b>5, 10, 15 …</b>'); const s = P.svg(640, 110); for (let g = 0; g < 4; g++) for (let i = 0; i < 5; i++) ldot(s, 50 + g * 155 + (i % 3) * 38 + (i > 2 ? 19 : 0), 34 + (i > 2 ? 40 : 0), ['red', 'blue', 'green', 'amber'][g], 15); P.add(lChips([5, 10, 15, '?'], 3)); P.ask('The next number is', 20, () => P.good('4 groups of 5 is 20, so <b>4 × 5 = 20</b>.')); },
    P => { P.h('Use one you know'); P.p('Not sure of <b>6 × 4</b>? Start from one you know. 5 rows of 4 is 20. Then add <b>one more row</b>.'); const s = P.svg(340, 300); lArray(s, 5, 4, 80, 30, 'purple'); lArray(s, 1, 4, 80, 30 + 5 * 46 + 10, 'amber'); P.ask('20 + 4 =', 24, () => P.good('So <b>6 × 4 = 24</b>. You can always build a table from the one before it.')); },
    P => { P.h('Which picture shows 2 × 6?'); P.p('2 × 6 means 2 rows with 6 in each.'); const o = shuffle([[2, 6], [3, 5], [2, 5]]), pics = o.map(([r, c]) => { const s = sv('svg', { viewBox: `0 0 ${c * 30 + 20} ${r * 30 + 20}`, width: (c * 30 + 20) * (PHONE ? 0.9 : 1.2), height: (r * 30 + 20) * (PHONE ? 0.9 : 1.2) }); lArray(s, r, c, 25, 25, 'teal', { step: 30, r: 11 }); return s; }); P.pick(pics, o.findIndex(x => x[0] === 2 && x[1] === 6), () => P.good('Two rows, six in each: 12 dots.'), { no: o.map(([r, c]) => `That one is ${r} rows of ${c}.`) }); },
    P => { P.h('What to remember'); P.p('<b>3 × 4</b> means 3 equal groups of 4.'); P.p('You can count it in steps: 4, 8, 12.'); P.p('Turning it round gives the same answer, and you can build a new fact from one you know.'); P.note('Next is the check: 10 questions, 8 right to pass. Then Times Triangles pays coins.'); }
  ],
  q(i) { const a = RI(2, 5), b = RI(2, 9), k = i % 5;
    if (k === 0) return { text: `${a} × ${b} = ?`, ans: a * b };
    if (k === 1) { const r = RI(2, 4), c = RI(3, 6), s = lsvg(c * 46 + 60, r * 46 + 30, 26); lArray(s, r, c, 50, 30, 'purple'); return { text: `${r} rows of ${c}. How many dots?`, node: s, ans: r * c }; }
    if (k === 2) { const st = pick([2, 3, 4, 5, 10]); return { text: `Count in ${st}s: ${st}, ${2 * st}, ${3 * st}, ?`, ans: 4 * st }; }
    if (k === 3) { let a2 = a === b ? a + 1 : a; const o = shuffle([[`${b} × ${a2}`, 1], [`${a2} + ${b}`, 0], [`${a2} × ${a2}`, 0]]); return { text: `${a2} × ${b} is the same as …`, opts: o.map(x => x[0]), right: o.findIndex(x => x[1]) }; }
    return { text: `You know 5 × ${b} = ${5 * b}. What is 6 × ${b}?`, ans: 6 * b }; }
});

lesson({
  id: 'N3', cat: 'cat_numbers', kind: 'concept', title: 'Building a number',
  pages: [
    P => { P.h('Hit the target'); P.p('The target is <b>17</b>. You have these numbers. Start by adding the two biggest.'); P.add(lChips([5, 7, 5])); P.ask('7 + 5 =', 12, () => P.good('12 so far. One number is left.')); },
    P => { P.h('Finish it'); P.p('You have <b>12</b> and a <b>5</b> left. The target is 17.'); P.add(lChips([12, 5])); P.ask('12 + 5 =', 17, () => P.good('Target hit! You built 17 in two steps.')); },
    P => { P.h('Too big? Take away'); P.p('The target is <b>6</b>. Adding everything would go far past it, so one step must take away.'); P.add(lChips([9, 4, 1])); P.ask('9 + 1 =', 10, () => { P.p('Now you have 10 and the 4 is left.'); P.ask('10 − 4 =', 6, () => P.good('Target hit: add first, then take away.')); }); },
    P => { P.h('Order matters when you take away'); P.p('Which of these can you do without going below zero?'); P.pick(['9 − 4', '4 − 9'], 0, () => P.good('Put the <b>bigger number first</b> when you take away. With adding, either order works.'), { no: [null, '4 − 9 would go below zero.'] }); },
    P => { P.h('Look before you start'); P.p('Target <b>20</b>. Numbers 8, 7 and 5. The target is bigger than every number.'); P.add(lChips([8, 7, 5])); P.pick(['Add', 'Take away'], 0, () => P.good('A target bigger than every number can only be reached by adding (or times, on harder levels).'), { no: [null, 'Taking away only makes things smaller, and 20 is bigger than all of them.'] }); },
    P => { P.h('And the other way'); P.p('Target <b>3</b>. Numbers 9, 4 and 2. The target is smaller than the biggest number.'); P.add(lChips([9, 4, 2])); P.pick(['Only adding', 'Some taking away'], 1, () => P.good('9 − 4 = 5, then 5 − 2 = 3.'), { no: ['Adding from 9 only goes up, away from 3.', null] }); },
    P => { P.h('What to remember'); P.p('Compare the target with your biggest number <b>before</b> you start.'); P.p('Bigger target: add. Smaller target: something has to be taken away.'); P.p('When you take away, the bigger number goes first.'); P.note('Next is the check: 10 questions, 8 right to pass. Then Make the target pays coins.'); }
  ],
  q(i) { const k = i % 5, a = RI(5, 9), b = RI(2, 6), c = RI(1, 4);
    if (k === 0) return { text: `${a} + ${b} − ${c} = ?`, ans: a + b - c }; if (k === 1) return { text: `${a + 4} − ${b} + ${c} = ?`, ans: a + 4 - b + c }; if (k === 2) return { text: `${a} + ${b} + ${c} = ?`, ans: a + b + c };
    if (k === 3) { const T = a + b, o = shuffle([[`${a} + ${b}`, 1], [`${a} − ${b}`, 0], [`${a} + ${b + 1}`, 0]]); return { text: `The target is ${T}. Which one makes it?`, opts: o.map(x => x[0]), right: o.findIndex(x => x[1]) }; }
    const big = a + 3, o = shuffle([[`${big} − ${b}`, 1], [`${b} − ${big}`, 0]]); return { text: 'Which can you do without going below zero?', opts: o.map(x => x[0]), right: o.findIndex(x => x[1]) }; }
});

lesson({
  id: 'N4', cat: 'cat_numbers', kind: 'concept', title: 'What links two numbers',
  pages: [
    P => { P.h('From 4 to 12'); P.p('How do you get from <b>4</b> to <b>12</b>? One way is to <b>add</b> something.'); const s = P.svg(420, 110); lnum(s, 90, 55, 4, { fill: '#d0ebff', stroke: '#1c7ed6' }); lnum(s, 330, 55, 12, { fill: '#d3f9d8', stroke: '#37b24d' }); s.append(sv('text', { x: 210, y: 68, 'text-anchor': 'middle', 'font-size': 44, 'font-weight': 800, fill: '#868e96', text: '→' })); P.ask('4 + <b>?</b> = 12. The missing number is', 8, () => P.good('<b>+ 8</b> links 4 to 12.')); },
    P => { P.h('A second way'); P.p('You can also get from 4 to 12 by <b>times</b>.'); const s = P.svg(420, 110); lnum(s, 90, 55, 4, { fill: '#d0ebff', stroke: '#1c7ed6' }); lnum(s, 330, 55, 12, { fill: '#d3f9d8', stroke: '#37b24d' }); s.append(sv('text', { x: 210, y: 68, 'text-anchor': 'middle', 'font-size': 44, 'font-weight': 800, fill: '#868e96', text: '→' })); P.ask('4 × <b>?</b> = 12. The missing number is', 3, () => P.good('So two links join 4 and 12: <b>+ 8</b> and <b>× 3</b>.')); },
    P => { P.h('Test it on another pair'); P.p('Here is a second pair: <b>5</b> goes to <b>15</b>. Which of the two links works here as well?'); P.pick(['+ 8', '× 3'], 1, () => P.good('5 × 3 = 15. A link is only right if it fits <b>every</b> pair.'), { no: ['5 + 8 is 13, not 15.', null] }); },
    P => { P.h('Going back the other way'); P.p('A link can be undone. If + 8 takes 4 up to 12, what takes 12 back down to 4?'); P.ask('12 − <b>?</b> = 4. The missing number is', 8, () => P.good('Taking away 8 undoes adding 8.')); },
    P => { P.h('One link for three pairs'); P.p('Each row is a pair. One link fits all three. Which is it?'); const s = P.svg(420, 250); [[2, 10], [3, 11], [6, 14]].forEach(([a, b], r) => { lnum(s, 110, 45 + r * 80, a, { r: 34, fill: '#d0ebff', stroke: '#1c7ed6' }); lnum(s, 310, 45 + r * 80, b, { r: 34, fill: '#d3f9d8', stroke: '#37b24d' }); s.append(sv('text', { x: 210, y: 57 + r * 80, 'text-anchor': 'middle', 'font-size': 36, 'font-weight': 800, fill: '#868e96', text: '→' })); });
      P.pick(['× 5', '+ 8', '+ 4'], 1, () => P.good('2 + 8 = 10, 3 + 8 = 11 and 6 + 8 = 14. That is exactly how Hexagons works: the middle number links every pair.'), { no: ['2 × 5 is 10, but 3 × 5 is 15, not 11.', null, '2 + 4 is 6, not 10.'] }); },
    P => { P.h('What to remember'); P.p('Two numbers can be linked by adding, taking away or times.'); P.p('Find the links for one pair, then <b>test them on the next pair</b>. Only one survives.'); P.note('Next is the check: 10 questions, 8 right to pass. Then Hexagons pays coins.'); }
  ],
  q(i) { const k = i % 5, a = RI(2, 6), m = RI(2, 4), d = RI(3, 9);
    if (k === 0) return { text: `${a} + ? = ${a + d}`, ans: d }; if (k === 1) return { text: `${a} × ? = ${a * m}`, ans: m }; if (k === 2) return { text: `${a + d} − ? = ${a}`, ans: d };
    if (k === 3) { const a2 = a + 1, o = shuffle([[`+ ${d}`, 1], [`× ${m + 1}`, 0], [`+ ${d + 2}`, 0]]); return { text: `Which link takes ${a} to ${a + d} and also ${a2} to ${a2 + d}?`, opts: o.map(x => x[0]), right: o.findIndex(x => x[1]) }; }
    const o = shuffle([[`× ${m}`, 1], [`+ ${m}`, 0], [`× ${m + 1}`, 0]]); return { text: `Which link takes ${a} to ${a * m}?`, opts: o.map(x => x[0]), right: o.findIndex(x => x[1]) }; }
});

// =====================================================================================================================
// how to crack each game
lesson({
  id: 'S_addtri', cat: 'cat_numbers', kind: 'strategy', game: 'addtri', title: 'How to crack Add Triangles',
  pages: [
    P => { P.h('What you are looking for'); P.p('Three numbers that <b>touch</b>, where two of them add up to the third. Here 4 + 5 = 9.'); const s = P.svg(440, 300), B = lTriBoard(s, [[9, 4, 11], [5, 7], [6, 3, 8]]); B.link([9, 4, 5]); B.hl([9, 4, 5], L_OK); },
    P => { P.h('Start with the biggest'); P.p('A big number can only be a <b>total</b>, never one of the two parts. <b>Tap the biggest number.</b>'); const s = P.svg(440, 300), B = lTriBoard(s, [[9, 4, 11], [5, 7], [6, 3, 8]]); let fin = false; P.need(); B.cells.forEach(c => tap(c.g, () => { if (fin) return; if (c.n !== 11) return P.wrong(c.g, 'Look for one that is bigger than ' + c.n + '.'); fin = true; c.set(L_HL[0], L_HL[1]); P.good('11 is the biggest, so if it is in a triangle it must be the total.'); P.ok(); })); },
    P => { P.h('Look only at what touches it'); P.p('Only <b>4</b> and <b>7</b> touch the 11. Nothing further away counts. Do they add up to 11?'); const s = P.svg(440, 300), B = lTriBoard(s, [[9, 4, 11], [5, 7], [6, 3, 8]]); B.hl([11], L_HL); B.hl([9, 5, 6, 3, 8], L_DIM); P.pick(['Yes: 4 + 7 = 11', 'No'], 0, () => { B.link([4, 7, 11]); B.hl([4, 7, 11], L_OK); P.good('Found one. In the game you tap all three.'); }, { no: [null, 'Add them: 4 + 7.'] }); },
    P => { P.h('Sweep along, row by row'); P.p('Now go along each row so that no number is skipped. Next is the <b>9</b>. Tap the <b>two numbers touching it</b> that add up to 9.'); const s = P.svg(440, 300), B = lTriBoard(s, [[9, 4, 11], [5, 7], [6, 3, 8]]); B.hl([9], L_HL); let got = 0; P.need(); B.cells.forEach(c => tap(c.g, () => { if (c.done || got === 2 || c.n === 9) return; if (c.n !== 4 && c.n !== 5) return P.wrong(c.g, B.near(B.at(9)).includes(c) ? c.n + ' touches the 9, but it is not part of the sum.' : c.n + ' does not touch the 9.'); c.done = 1; got++; c.set(L_OK[0], L_OK[1]); if (got === 2) { B.link([9, 4, 5]); P.good('4 + 5 = 9. The 4 is in two triangles here, which the harder levels allow.'); P.ok(); } })); },
    P => { P.h('When nothing fits, move on'); P.p('The <b>8</b> touches only 3 and 7. But 3 + 7 is 10.'); const s = P.svg(440, 300), B = lTriBoard(s, [[9, 4, 11], [5, 7], [6, 3, 8]]); B.hl([8], L_HL); B.hl([9, 4, 11, 5, 6], L_DIM); P.pick(['Move on to the next number', 'Keep trying the 8'], 0, () => P.good('Not every number is in a triangle. Checking it once and moving on is the method.'), { no: [null, 'Its only neighbours are 3 and 7, and they make 10. There is nothing else to try.'] }); },
    P => { P.h('The method'); P.add(el('div', { class: 'big ltext', style: 'text-align:left;display:inline-block' }, el('div', {}, '1. Go along the board row by row.'), el('div', {}, '2. At each number, look only at the numbers touching it.'), el('div', {}, '3. Do two of them add up to it? Big numbers are the totals.'), el('div', {}, '4. Nothing fits: move on.'))); }
  ]
});
lesson({
  id: 'S_timestri', cat: 'cat_numbers', kind: 'strategy', game: 'timestri', title: 'How to crack Times Triangles',
  pages: [
    P => { P.h('What you are looking for'); P.p('Three numbers that touch, where two of them <b>multiply</b> to make the third. Here 3 × 4 = 12.'); const s = P.svg(440, 300), B = lTriBoard(s, [[12, 3, 15], [4, 5], [6, 2, 10]]); B.link([12, 3, 4]); B.hl([12, 3, 4], L_OK); },
    P => { P.h('Start with the biggest'); P.p('The answer to a times sum is the biggest of the three. <b>Tap the biggest number.</b>'); const s = P.svg(440, 300), B = lTriBoard(s, [[12, 3, 15], [4, 5], [6, 2, 10]]); let fin = false; P.need(); B.cells.forEach(c => tap(c.g, () => { if (fin) return; if (c.n !== 15) return P.wrong(c.g, 'Look for one that is bigger than ' + c.n + '.'); fin = true; c.set(L_HL[0], L_HL[1]); P.good('15 it is. Now look at what touches it.'); P.ok(); })); },
    P => { P.h('Say the table'); P.p('<b>3</b> and <b>5</b> touch the 15. Count in 3s: 3, 6, 9, 12, 15. That is five steps.'); const s = P.svg(440, 300), B = lTriBoard(s, [[12, 3, 15], [4, 5], [6, 2, 10]]); B.hl([15], L_HL); B.hl([12, 4, 6, 2, 10], L_DIM); P.ask('3 × 5 =', 15, () => { B.link([3, 5, 15]); B.hl([3, 5, 15], L_OK); P.good('Found one. Saying the table out loud is the check.'); }); },
    P => { P.h('Small numbers are clues'); P.p('A <b>2</b> or a <b>3</b> next to a bigger number is worth a look. The 10 has a 2 beside it. Tap the <b>two numbers</b> that multiply to make 10.'); const s = P.svg(440, 300), B = lTriBoard(s, [[12, 3, 15], [4, 5], [6, 2, 10]]); B.hl([10], L_HL); let got = 0; P.need(); B.cells.forEach(c => tap(c.g, () => { if (c.done || got === 2 || c.n === 10) return; if (c.n !== 2 && c.n !== 5) return P.wrong(c.g, B.near(B.at(10)).includes(c) ? c.n + ' touches the 10, but it is not in the sum.' : c.n + ' does not touch the 10.'); c.done = 1; got++; c.set(L_OK[0], L_OK[1]); if (got === 2) { B.link([2, 5, 10]); P.good('2 × 5 = 10.'); P.ok(); } })); },
    P => { P.h('The method'); P.add(el('div', { class: 'big ltext', style: 'text-align:left;display:inline-block' }, el('div', {}, '1. Go along the board row by row.'), el('div', {}, '2. Start from the big numbers: they are the answers.'), el('div', {}, '3. Which two neighbours multiply to make it? Say the table.'), el('div', {}, '4. Nothing fits: move on.'))); }
  ]
});
// a strip of numbers with a circle between each pair, as in Equation Search
function lEqStrip(svg, nums, signs, y, hi) { nums.forEach((n, i) => { lnum(svg, 50 + i * 130, y, n, { r: 30, fs: 34, stroke: 'transparent', fill: hi && hi.includes(i) ? '#fff3bf' : 'transparent' }); if (i < nums.length - 1) { const c = sv('circle', { cx: 115 + i * 130, cy: y, r: 22, fill: '#fff', stroke: '#adb5bd', 'stroke-width': 3 }); svg.append(c, sv('text', { x: 115 + i * 130, y: y + 11, 'text-anchor': 'middle', 'font-size': 30, 'font-weight': 800, fill: '#e67700', text: (signs && signs[i]) || '' })); } }); }
lesson({
  id: 'S_eq', cat: 'cat_numbers', kind: 'strategy', game: 'eq', title: 'How to crack Equation Search',
  pages: [
    P => { P.h('Three numbers at a time'); P.p('Read along a row and look at <b>three numbers in a row</b>. Do the first two make the third?'); const s = P.svg(630, 90); lEqStrip(s, [3, 5, 8, 2, 6], null, 45, [0, 1, 2]); P.pick(['3 + 5 = 8', '3 − 5 = 8'], 0, () => P.good('Yes. So the first circle gets a + and the second gets an =.'), { no: [null, '3 − 5 would go below zero.'] }); },
    P => { P.h('Slide one along'); P.p('Now move one step along: <b>5, 8, 2</b>. Adding gives 13 and taking away gives 3. Neither is 2.'); const s = P.svg(630, 90); lEqStrip(s, [3, 5, 8, 2, 6], ['+', '='], 45, [1, 2, 3]); P.pick(['Slide along again', 'Write a sign anyway'], 0, () => P.good('Most groups of three are not sums. Check and move on.'), { no: [null, 'Only write signs when the sum is true, or it will be marked wrong.'] }); },
    P => { P.h('The next three'); P.p('<b>8, 2, 6</b>. Which sign goes in the first circle?'); const s = P.svg(630, 90); lEqStrip(s, [3, 5, 8, 2, 6], ['+', '='], 45, [2, 3, 4]); P.pick(['+', '−'], 1, () => P.good('8 − 2 = 6. A number can be the end of one sum and the start of the next.'), { no: ['8 + 2 is 10, not 6.', null] }); },
    P => { P.h('Then the columns'); P.p('Sums also read <b>downwards</b>. When the rows are done, do the same down each column.'); const s = P.svg(200, 300); [9, 4, 5].forEach((n, i) => { lnum(s, 100, 40 + i * 110, n, { r: 30, fs: 34, stroke: 'transparent', fill: '#fff3bf' }); if (i < 2) { s.append(sv('circle', { cx: 100, cy: 95 + i * 110, r: 22, fill: '#fff', stroke: '#adb5bd', 'stroke-width': 3 })); } }); P.pick(['9 − 4 = 5', '9 + 4 = 5'], 0, () => P.good('Top to bottom: 9 − 4 = 5.')); },
    P => { P.h('The method'); P.add(el('div', { class: 'big ltext', style: 'text-align:left;display:inline-block' }, el('div', {}, '1. Along each row, three numbers at a time.'), el('div', {}, '2. Do the first two make the third, by + or −?'), el('div', {}, '3. Then down each column.'), el('div', {}, '4. Write the = last: that is when the sum is checked.'))); }
  ]
});
lesson({
  id: 'S_target', cat: 'cat_numbers', kind: 'strategy', game: 'target', title: 'How to crack Make the target',
  pages: [
    P => { P.h('Look first'); P.p('Target <b>15</b>. Is it bigger than your biggest number?'); P.add(lChips([9, 6, 2])); P.pick(['Yes, so add', 'No, so take away'], 0, () => P.good('15 is bigger than 9, so start by adding the two biggest.'), { no: [null, '15 is bigger than 9. Taking away would only go down.'] }); },
    P => { P.h('Two biggest first'); P.p('Add the 9 and the 6.'); P.add(lChips([9, 6, 2])); P.ask('9 + 6 =', 15, () => P.good('That is the target already. On the early levels you do not have to use every number.')); },
    P => { P.h('See how far off you are'); P.p('New target: <b>5</b>. It is smaller than 9, so take away: 9 − 6 = 3. You are 2 short, and a 2 is left.'); P.add(lChips([3, 2])); P.ask('3 + 2 =', 5, () => P.good('Work out the gap, then look for a number that closes it.')); },
    P => { P.h('The method'); P.add(el('div', { class: 'big ltext', style: 'text-align:left;display:inline-block' }, el('div', {}, '1. Target bigger than your biggest number? Add. Smaller? Take away.'), el('div', {}, '2. Try the two biggest numbers first.'), el('div', {}, '3. See how far off you are and fix it with what is left.'), el('div', {}, '4. Went wrong? Tap Undo and change one step.'))); }
  ]
});
lesson({
  id: 'S_pyramids', cat: 'cat_numbers', kind: 'strategy', game: 'pyramids', title: 'How to crack Number pyramids',
  pages: [
    P => { P.h('Up: add the two below'); P.p('Each brick is the sum of the two bricks under it. Find a brick with <b>both bricks under it filled in</b>.'); const s = P.svg(420, 300); lPyramid(s, [[4, 5, null], [null, 8], [null]], ['0,0', '0,1', '1,0']); P.ask('4 + 5 =', 9, () => P.good('That brick is 9. Every brick you fill opens another.')); },
    P => { P.h('Down: take away'); P.p('Now look at the <b>8</b>. One brick under it is 5. The other is missing.'); const s = P.svg(420, 300); lPyramid(s, [[4, 5, null], [9, 8], [null]], ['0,1', '0,2', '1,1']); P.ask('8 − 5 =', 3, () => P.good('Going down, you take away. 5 + 3 = 8.')); },
    P => { P.h('And the top'); P.p('Both bricks under the top are known now.'); const s = P.svg(420, 300); lPyramid(s, [[4, 5, 3], [9, 8], [null]], ['1,0', '1,1', '2,0']); P.ask('9 + 8 =', 17, () => P.good('Pyramid finished.')); },
    P => { P.h('The method'); P.add(el('div', { class: 'big ltext', style: 'text-align:left;display:inline-block' }, el('div', {}, '1. Find a brick with both bricks under it filled in: add.'), el('div', {}, '2. Or a brick with the one above and the one beside it filled in: take away.'), el('div', {}, '3. Fill it, then look again. Each fill opens the next.'))); }
  ]
});
lesson({
  id: 'S_hex', cat: 'cat_numbers', kind: 'strategy', game: 'hex', title: 'How to crack Hexagons',
  pages: [
    P => { P.h('Pick the easiest pair'); P.p('The middle number links every pair of opposite sides. Start with the pair of <b>smallest</b> numbers: 2 and 8.'); const s = P.svg(420, 250); [[2, 8], [3, 12], [5, 20]].forEach(([a, b], r) => { lnum(s, 110, 45 + r * 80, a, { r: 34, fill: r ? '#fff' : '#fff3bf', stroke: r ? '#ced4da' : '#f59f00' }); lnum(s, 310, 45 + r * 80, b, { r: 34, fill: r ? '#fff' : '#fff3bf', stroke: r ? '#ced4da' : '#f59f00' }); lnum(s, 210, 45 + r * 80, '?', { r: 24, fs: 26, fill: '#f3f0ff', stroke: '#7048e8', col: '#7048e8' }); }); P.pick(['+ 6 or × 4', 'Only + 6'], 0, () => P.good('2 + 6 = 8 and 2 × 4 = 8. Two links to test.'), { no: [null, 'There is a times link as well: 2 × 4.'] }); },
    P => { P.h('Test on the next pair'); P.p('Try both links on <b>3 and 12</b>.'); P.pick(['+ 6: 3 + 6 = 9', '× 4: 3 × 4 = 12'], 1, () => P.good('Only <b>× 4</b> survives, so the middle number is 4.'), { no: ['That gives 9, but the other side is 12.', null] }); },
    P => { P.h('Use it on a blank'); P.p('The middle is <b>4</b>. One side shows 5 and the opposite side is blank.'); P.ask('5 × 4 =', 20, () => P.good('Each line reads left to right as a sum: 5 × 4 = 20.')); },
    P => { P.h('The method'); P.add(el('div', { class: 'big ltext', style: 'text-align:left;display:inline-block' }, el('div', {}, '1. Take the easiest pair of opposite numbers.'), el('div', {}, '2. List what links them: + something, or × something.'), el('div', {}, '3. Test each link on a second pair. Only one fits.'), el('div', {}, '4. Use it to fill the blanks, then press Check.'))); }
  ]
});
lesson({
  id: 'S_crosssums', cat: 'cat_numbers', kind: 'strategy', game: 'crosssums', title: 'How to crack Cross sums',
  pages: [
    P => { P.h('Few ways to make it'); P.p('A run cannot use the same number twice. So how can <b>two squares make 4</b>?'); P.pick(['1 and 3', '2 and 2', '1 and 2'], 0, () => P.good('Only 1 and 3. Small clues and big clues have the fewest ways, so start with them.'), { no: [null, '2 and 2 uses the same number twice.', '1 and 2 makes 3, not 4.'] }); },
    P => { P.h('Another small clue'); P.p('Two squares that make <b>3</b> can only be 1 and 2.'); P.ask('1 + <b>?</b> = 3. The missing number is', 2, () => P.good('So that run holds a 1 and a 2, in some order.')); },
    P => { P.h('Where two runs cross'); P.p('The top-left square is in the run of <b>4 across</b> (1 or 3) and the run of <b>3 down</b> (1 or 2). Which number is in both lists?'); const s = P.svg(300, 230); [[150, 40, '3'], [240, 40, '4'], [60, 110, '4'], [60, 190, '3']].forEach(([x, y, t]) => lnum(s, x, y, t, { box: true, r: 40, fs: 30, fill: '#343a40', stroke: '#343a40', col: '#fff' })); [[150, 110, 1], [240, 110, 0], [150, 190, 0], [240, 190, 0]].forEach(([x, y, h]) => lnum(s, x, y, h ? '?' : '', { box: true, r: 40, fs: 30, fill: h ? '#fff3bf' : '#fff', stroke: h ? '#f59f00' : '#adb5bd' })); P.pick(['1', '2', '3'], 0, () => P.good('It must be 1. The crossing decides which way round each run goes.'), { no: [null, '2 is not in the list for 4 across (1 or 3).', '3 is not in the list for 3 down (1 or 2).'] }); },
    P => { P.h('The method'); P.add(el('div', { class: 'big ltext', style: 'text-align:left;display:inline-block' }, el('div', {}, '1. Start with the shortest runs and the smallest or biggest clues.'), el('div', {}, '2. Write down the ways to make each one.'), el('div', {}, '3. Where two runs cross, the square must be in both lists.'), el('div', {}, '4. Fill what is certain, then press Check.'))); }
  ]
});
