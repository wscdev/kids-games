'use strict';
// ================= lessons for the Algebra category
// How to write working out, line by line. Offered the first time Mystery number is opened, and always in the Algebra category.
const lStatic = rows => el('div', { class: 'work' }, el('div', { class: 'wlines' }, rows.map(([t, cls, note]) => el('div', { class: 'wline ' + (cls || '') }, eqNode(t, null, 'sm'), note ? el('span', { class: 'wnote' }, note) : null))));
lesson({
  id: 'S_mystery', cat: 'cat_algebra', kind: 'strategy', game: 'mystery', title: 'How to write your working',
  pages: [
    P => { P.h('Why write it down?'); P.p('When there is more than one thing to undo, it is easy to lose your place. So we <b>write every line</b>. Each line is still a balance: the left side equals the right side.'); P.add(lStatic([['x + 7 − 2 = 20', 'first'], ['x + 7 − 2 + 2 = 20 + 2', '', '+ 2 on both sides'], ['x + 7 = 22'], ['x + 7 − 7 = 22 − 7', '', '− 7 on both sides'], ['x = 15', 'ans'], ['15 + 7 − 2 = 20 ✓', 'chk']])); P.note('Two kinds of line take turns: do the same thing to both sides, then tidy up.'); },
    P => { P.h('One thing to undo'); P.p('To get x alone, the <b>+ 5</b> has to go. Take 5 from <b>both</b> sides, and write the whole line: copy it, then put − 5 at the end of each side.'); P.need(); workingOut(P.body, { mul: 0, terms: [['+', 5]], total: 12 }, () => P.ok(), { miss: () => P.wrong() }); },
    P => { P.h('Two things to undo'); P.p('Now there are two. Undo <b>one at a time</b>. Each time: write the step on both sides, then tidy up.'); P.need(); workingOut(P.body, { mul: 0, terms: [['+', 7], ['−', 2]], total: 20 }, () => P.ok(), { miss: () => P.wrong() }); },
    P => { P.h('The method'); P.add(el('div', { class: 'big ltext', style: 'text-align:left;display:inline-block' }, el('div', {}, '1. Pick a number you want to get rid of, and do the opposite.'), el('div', {}, '2. Write the whole line, with that step on both sides.'), el('div', {}, '3. Tidy up: write what is left.'), el('div', {}, '4. Keep going until the line says x = a number.'), el('div', {}, '5. Check it: put your number back in the first line.'))); }
  ]
});
