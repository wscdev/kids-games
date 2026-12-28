'use strict';
// ================= games for the youngest player: counting, adding, logic and three-letter words
const LITTLE = 'My games';
const NUMWORD = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
const YES = ['Yes!', 'Great!', 'You got it!', 'Super!', 'Well done!'];
function rounds(ctx, total, make) {
  if (ctx.star != null) { total = 10; ctx._sr = 0; } let i = 0; ctx.goal(total);
  const next = () => {
    if (ctx._sr != null && i > 0 && !ctx._qm) ctx._sr++; ctx._qm = false;
    ctx.stage.innerHTML = '';
    if (i >= total) { ctx.prompt = ''; ctx.stage.append(el('div', { class: 'card', style: 'text-align:center' }, el('img', { src: icon('trophy'), alt: '', style: 'width:120px' }), el('h3', {}, 'All done!'))); ctx.status('Great job!'); speak('Great job!'); ctx.win(); return; }
    i++; const page = el('div', { class: 'page kid' }); ctx.stage.append(page); freshRound(ctx, page, () => make(page, i, next)); ctx.status(`Question ${i} of ${total}`);
  };
  next();
}
function choices(ctx, page, opts, answer, next, o = {}) {
  let first = true; const row = el('div', { class: 'choices' }); window.__ans = answer;
  opts.forEach(v => {
    const b = el('button', { class: 'choice' + (o.small ? ' sm' : '') }, String(v)); if (v === answer) b.dataset.right = 1;
    b.onclick = () => {
      if (v === answer) { b.classList.add('good'); { const bx = page.querySelector('.pickBox'); if (bx) bx.remove(); } if (first) ctx.earn(1, { key: o.key, l: o.l }); else ctx.got++; row.querySelectorAll('button').forEach(x => x.disabled = true); speak(o.yes || pick(YES)); ctx.after(next, 1300); }
      else { if (first) ctx.miss(o.key); first = false; speak('Not that one'); wrongPick(page, row, b, { said: o.yes ? o.yes.replace(/^Yes! ?/, 'It is ') : 'It is ' + answer, next: () => { ctx.got++; next(); } }); }
    };
    row.append(b);
  });
  page.append(row); return row;
}
const near = (n, lo, hi, k) => { const s = new Set([n]); let g = 0; while (s.size < k && g++ < 99) { const v = n + RI(-2, 2); if (v >= lo && v <= hi) s.add(v); } return shuffle([...s]); };
// ten-frames: cells fill left to right, top row first, a second frame after ten
function framePos(i, x0 = 40) { const f = Math.floor(i / 10), k = i % 10; return [x0 + f * 480 + (k % 5) * 86 + 43, 60 + Math.floor(k / 5) * 86 + 43]; }
function drawFrames(svg, frames) { for (let f = 0; f < frames; f++) for (let k = 0; k < 10; k++) svg.append(sv('rect', { x: 40 + f * 480 + (k % 5) * 86, y: 60 + Math.floor(k / 5) * 86, width: 86, height: 86, fill: '#fff', stroke: '#adb5bd', 'stroke-width': 3 })); }

register({
  id: 'count', name: 'Counting', icon: 'count', group: LITTLE, bands: [0], starCheck: true, levels: ['To 5', 'To 10', 'To 20', 'Counting on and back', 'In 2s and 10s'],
  start(ctx) {
    const EM0 = 0, EM = ['🍎', '⭐', '🐞', '🌸', '🐟', '🎈', '🍪', '🦋'];
    rounds(ctx, 5, (page, i, next) => {
      const P = ctx.pickLevel(), lvl = P.l, max = [5, 10, 20, 20, 100][lvl], type = lvl >= 3 ? 3 : [0, 2, 0, 1, 0][i - 1];
      if (type === 3) {
        const step = lvl === 3 ? pick([1, -1]) : pick([2, 10, 5]), a = step === -1 ? RI(4, 20) : step === 1 ? RI(6, 17) : step * RI(1, step === 2 ? 6 : 6), seq = [a, a + step, a + 2 * step, a + 3 * step], hole = lvl === 3 ? pick([2, 3]) : 3, ans = seq[hole];
        page.append(el('h2', { class: 'bigq' }, step === -1 ? 'Count back. What is missing?' : step === 1 ? 'Count on. What is missing?' : 'Count in ' + step + 's. What comes next?'), el('div', { class: 'seq nm' }, seq.map((v, k) => el('span', { class: k === hole ? 'q' : '' }, k === hole ? '?' : String(v)))));
        ctx.say(step === -1 ? 'Count back. What number is missing?' : step === 1 ? 'Count on. What number is missing?' : 'Count in ' + step + 's. What comes next?');
        const opts = shuffle([...new Set([ans, ans + Math.abs(step), ans - Math.abs(step), ans + (Math.abs(step) > 1 ? 1 : 2)])].filter(v => v >= 0)).slice(0, 4); if (!opts.includes(ans)) opts[0] = ans;
        return choices(ctx, page, shuffle(opts), ans, next, { yes: `Yes! ${ans}`, key: 'count:' + (step === -1 ? 'back' : step === 1 ? 'on' : 'in ' + step + 's'), l: lvl });
      }
      if (type === 0) {
        const n = RI(max <= 5 ? 2 : 3, max), e = pick(EM), frames = max > 10 ? 2 : 1, svg = sv('svg', { viewBox: `0 0 ${frames * 480 + 40} 280`, style: 'width:100%;max-height:46vh' });
        const q = el('h2', { class: 'bigq' }, 'Tap each one to count.'); page.append(q, svg); drawFrames(svg, frames); ctx.say('Tap each one to count.');
        let c = 0;
        shuffle([...Array(frames * 10).keys()]).slice(0, n).sort((a, b) => a - b).forEach(cell => {
          const [x, y] = framePos(cell), g = sv('g', {}, sv('circle', { cx: x, cy: y, r: 40, fill: 'transparent' }), sv('text', { x, y: y + 20, 'text-anchor': 'middle', 'font-size': 56, text: e })); svg.append(g);
          tap(g, () => {
            if (g.dataset.done) return; g.dataset.done = 1; c++; speak(c);
            g.append(sv('circle', { class: 'pop', cx: x + 26, cy: y - 26, r: 17, fill: '#7048e8' }), sv('text', { class: 'pop', x: x + 26, y: y - 19, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 800, fill: '#fff', text: c }));
            if (c === n) ctx.after(() => { q.textContent = 'How many?'; ctx.say('How many are there?'); ctx.status(`Question ${i} of 5`); choices(ctx, page, near(n, 1, max, 3), n, next, { yes: `Yes! ${n}`, key: 'count:to ' + max, l: lvl }); }, 700);
          });
        });
      } else if (type === 1) {
        const before = lvl > 0 && Math.random() < 0.4, n = RI(1, max - 2), seq = before ? ['?', n + 1, n + 2] : [n, n + 1, '?'], ans = before ? n : n + 2;
        page.append(el('h2', { class: 'bigq' }, before ? 'What comes before?' : 'What comes next?'), el('div', { class: 'seq' }, seq.map(v => el('span', { class: v === '?' ? 'q' : '' }, String(v)))));
        ctx.say(before ? 'What number comes before?' : 'What number comes next?'); choices(ctx, page, near(ans, 0, max, 3), ans, next, { yes: `Yes! ${ans}`, key: 'count:order to ' + max, l: lvl });
      } else {
        const n = RI(1, max); page.append(el('h2', { class: 'bigq' }, 'Tap the number'), el('div', { class: 'seq' }, el('span', { class: 'word' }, NUMWORD[n])));
        ctx.say('Tap the number ' + n); choices(ctx, page, near(n, 1, max, 4), n, next, { yes: `Yes! ${n}`, key: 'count:reading to ' + max, l: lvl });
      }
    });
  }
});

register({
  id: 'add', name: 'Adding', icon: 'add', group: LITTLE, bands: [0], starCheck: true, levels: ['To 5', 'To 10', 'To 18', 'Missing number', 'Taking away'],
  start(ctx) {
    const seen = new Set();
    const gen = lv => {
      const fits = (a, b) => lv === 0 ? a + b <= 5 : lv === 1 || lv === 3 ? a + b <= 10 : true;
      const old = Object.keys(store.get('miss', {})).filter(k => /^\d\+\d$/.test(k)).map(k => k.split('+').map(Number)).filter(([a, b]) => fits(a, b));
      for (let t = 0; t < 50; t++) {
        let a, b;
        if (old.length && Math.random() < 0.35) [a, b] = pick(old); else if (lv === 0) { a = RI(0, 5); b = RI(0, 5 - a); } else if (lv === 1) { a = RI(0, 9); b = RI(0, Math.min(9, 10 - a)); } else if (lv === 3) { a = RI(1, 8); b = RI(1, Math.min(9, 10 - a)); } else { a = RI(2, 9); b = RI(2, 9); }
        if (!seen.has(a + '+' + b)) { seen.add(a + '+' + b); return [a, b]; }
      }
      return [RI(0, 5), 0];
    };
    rounds(ctx, 5, (page, i, next) => {
      const P = ctx.pickLevel(), lvl = P.l, [a, b] = gen(lvl), key = a + '+' + b, ans = lvl === 3 ? b : lvl === 4 ? b : a + b, svg = sv('svg', { viewBox: '0 0 1000 280', style: 'width:100%;max-height:40vh' }), dots = []; let first = true, busy = false;
      drawFrames(svg, 2); window.__ans = ans;
      for (let k = 0; k < a + b; k++) { const [x, y] = framePos(k), d = sv('g', {}, sv('circle', { cx: x, cy: y, r: 32, fill: k < a ? '#fa5252' : '#339af0' })); svg.append(d); dots.push([d, x, y]); }
      const inputs = [], eq = eqNode(lvl === 3 ? `${a} + [] = ${a + b}` : lvl === 4 ? `${a + b} − ${a} = []` : `${a} + ${b} = []`, inputs), o = inputs[0]; eq.style.fontSize = PHONE ? '44px' : '64px';
      const countAll = () => { if (busy) return; busy = true; svg.querySelectorAll('.cnt').forEach(n => n.remove()); dots.forEach(([d, x, y], k) => ctx.after(() => { d.append(sv('text', { class: 'cnt pop', x, y: y + 12, 'text-anchor': 'middle', 'font-size': 34, 'font-weight': 800, fill: '#fff', text: k + 1 })); speak(k + 1); if (k === dots.length - 1) busy = false; }, 650 * k)); if (!dots.length) { busy = false; speak('zero'); } };
      o.b.onclick = async () => {
        const v = await askInput('num', '', 2); if (v == null || v === '') return; o.v = v; o.b.textContent = v;
        if (+v === ans) { o.b.className = 'bx in good'; if (first) ctx.earn(1, { key, l: lvl }); else ctx.got++; speak(lvl === 4 ? `${a + b} take away ${a} is ${b}` : `${a} plus ${b} is ${a + b}`); ctx.after(next, 1900); }
        else { o.b.className = 'bx in bad'; if (first) ctx.miss(key); first = false; shakeEl(eq); speak('Let us count them.'); ctx.after(() => { countAll(); o.b.textContent = ''; o.v = ''; o.b.className = 'bx in'; }, 900); }
      };
      page.append(el('h2', { class: 'bigq' }, lvl === 3 ? 'How many more make ' + (a + b) + '?' : lvl === 4 ? 'Take away the red ones. How many are left?' : 'How many altogether?'), svg, el('div', { style: 'text-align:center;margin:10px 0' }, eq), el('div', { style: 'text-align:center' }, el('button', { class: 'pill o', onclick: countAll }, '👆 Count the dots for me')));
      ctx.say(lvl === 3 ? `${a} and how many more make ${a + b}?` : lvl === 4 ? `What is ${a + b} take away ${a}?` : `What is ${a} plus ${b}? Tap the box to write your answer.`);
    });
  }
});

const SHAPES = ['🔴', '🟦', '🟡', '🟢', '⭐', '🔺', '🟣', '🟧'];
const KINDS = { fruit: ['🍎', '🍌', '🍇', '🍓', '🍊', '🍐'], animals: ['🐶', '🐱', '🐭', '🐰', '🦊', '🐻'], 'things that go': ['🚗', '🚌', '🚲', '✈️', '🚂', '🚀'], clothes: ['👕', '👖', '🧦', '🧢', '👗', '🧤'], weather: ['☀️', '🌧️', '⛄', '🌈', '☁️', '⚡'] };
register({
  id: 'logic', name: 'Thinking', icon: 'think', group: LITTLE, bands: [0], levels: ['Patterns', 'Odd one out', 'Picture sudoku', 'Sudoku 4 × 4'],
  start(ctx) {
    const lv = ctx.level; if (lv >= 2) ctx.goal(1);
    if (lv === 0) return rounds(ctx, 5, (page, i, next) => {
      const s = sample(SHAPES, 3), unit = ['AB', 'AAB', 'ABB', 'ABC', 'AABB'][i - 1].split('').map(c => s['ABC'.indexOf(c)]), len = unit.length * 2 + RI(1, unit.length), seq = Array.from({ length: len }, (_, k) => unit[k % unit.length]), ans = seq[len - 1];
      page.append(el('h2', { class: 'bigq' }, 'What comes next?'), el('div', { class: 'seq em' }, seq.slice(0, -1).map(v => el('span', {}, v)), el('span', { class: 'q' }, '?')));
      ctx.say('Look at the pattern. What comes next?'); choices(ctx, page, shuffle([...new Set(unit.concat(s))]), ans, next, { key: 'patterns' });
    });
    if (lv === 1) return rounds(ctx, 5, (page, i, next) => {
      const [A, B] = sample(Object.keys(KINDS), 2), odd = pick(KINDS[B]), items = shuffle(sample(KINDS[A], 3).concat(odd));
      page.append(el('h2', { class: 'bigq' }, 'Which one does not belong?')); ctx.say('Which one does not belong?');
      choices(ctx, page, items, odd, next, { key: 'odd one out', yes: 'Yes! The others are all ' + A });
    });
    // picture sudoku: every row and column (and box, for 4 × 4) holds each picture once
    const n = lv === 2 ? 3 : 4, sym = sample(SHAPES, n), base = n === 3 ? [[0, 1, 2], [1, 2, 0], [2, 0, 1]] : [[0, 1, 2, 3], [2, 3, 0, 1], [1, 0, 3, 2], [3, 2, 1, 0]];
    const perm = n === 3 ? shuffle([0, 1, 2]) : [...shuffle([0, 1]), ...shuffle([2, 3])], rows = (n === 4 && Math.random() < 0.5 ? [perm[2], perm[3], perm[0], perm[1]] : perm), cols = n === 3 ? shuffle([0, 1, 2]) : [...shuffle([0, 1]), ...shuffle([2, 3])];
    const sol = rows.map(r => cols.map(c => base[r][c])), blanks = new Set(sample([...Array(n * n).keys()], n === 3 ? 4 : 7)), cur = sol.map((r, ri) => r.map((v, ci) => blanks.has(ri * n + ci) ? -1 : v));
    const S = 150, P = 20, svg = board(ctx, n * S + 2 * P, n * S + 2 * P), texts = {}, rects = {}; window.__sol = { sol, n };
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const blank = cur[r][c] < 0, x = P + c * S, y = P + r * S, rc = sv('rect', { x: x + 5, y: y + 5, width: S - 10, height: S - 10, rx: 18, fill: blank ? '#fff' : '#e9ecef', stroke: blank ? '#7048e8' : '#adb5bd', 'stroke-width': blank ? 5 : 3, 'stroke-dasharray': blank ? '10 8' : null });
      const t = sv('text', { x: x + S / 2, y: y + S / 2 + 30, 'text-anchor': 'middle', 'font-size': 84, text: blank ? '' : sym[cur[r][c]] }), g = sv('g', {}, rc, t); svg.append(g); texts[r + ',' + c] = t; rects[r + ',' + c] = rc;
      if (blank) tap(g, () => { cur[r][c] = cur[r][c] + 1 >= n ? -1 : cur[r][c] + 1; t.textContent = cur[r][c] < 0 ? '' : sym[cur[r][c]]; rc.setAttribute('stroke', '#7048e8'); });
    }
    if (n === 4) svg.append(sv('path', { d: `M${P + 2 * S} ${P}V${P + 4 * S}M${P} ${P + 2 * S}H${P + 4 * S}`, stroke: '#343a40', 'stroke-width': 6 }));
    ctx.say('Tap an empty square to change its picture. Every row and every column needs one of each.'); ctx.status('Tap an empty square to change its picture. Every row and column needs one of each. Then press Check.');
    ctx.setCheck(() => {
      const bad = new Set(), line = cells => { const seen = {}; cells.forEach(([r, c]) => { const v = cur[r][c]; if (v < 0) return; if (seen[v]) { bad.add(r + ',' + c); bad.add(seen[v]); } else seen[v] = r + ',' + c; }); };
      for (let k = 0; k < n; k++) { line([...Array(n).keys()].map(c => [k, c])); line([...Array(n).keys()].map(r => [r, k])); }
      if (n === 4) for (const br of [0, 2]) for (const bc of [0, 2]) line([[br, bc], [br, bc + 1], [br + 1, bc], [br + 1, bc + 1]]);
      const empty = cur.flat().filter(v => v < 0).length; blanks.forEach(k => { const key = Math.floor(k / n) + ',' + (k % n); rects[key].setAttribute('stroke', bad.has(key) ? '#f03e3e' : '#7048e8'); });
      if (!bad.size && !empty) { ctx.grade(1, 0); speak('You solved it!'); ctx.win('Solved!'); }
      else { ctx.grade(0, 1); toast(bad.size ? 'Some pictures are in the same row or column twice.' : 'Fill in every empty square.', false); speak('Not yet. Have another look.'); }
    });
  }
});

const CVC4 = [['frog', '🐸'], ['ship', '🚢'], ['fish', '🐟'], ['duck', '🦆'], ['bell', '🔔'], ['drum', '🥁'], ['star', '⭐'], ['crab', '🦀'], ['milk', '🥛'], ['nest', '🪺'], ['sock', '🧦'], ['ring', '💍'], ['lamp', '💡'], ['tent', '⛺'], ['hand', '✋'], ['flag', '🚩'], ['moon', '🌙'], ['cake', '🎂'], ['bird', '🐦'], ['boat', '⛵'], ['book', '📖'], ['door', '🚪'], ['kite', '🪁'], ['leaf', '🍃'], ['rain', '🌧️'], ['tree', '🌳'], ['bear', '🐻'], ['lion', '🦁'], ['shoe', '👟'], ['corn', '🌽']];
const CVC = [['cat', '🐱'], ['dog', '🐶'], ['pig', '🐷'], ['hen', '🐔'], ['fox', '🦊'], ['bat', '🦇'], ['bug', '🐛'], ['rat', '🐀'], ['ram', '🐏'], ['sun', '☀️'], ['hat', '🎩'], ['cap', '🧢'], ['bed', '🛏️'], ['bus', '🚌'], ['van', '🚐'], ['jet', '✈️'], ['cup', '🥤'], ['mug', '☕'], ['pot', '🍲'], ['pan', '🍳'], ['ham', '🍖'], ['nut', '🥜'], ['map', '🗺️'], ['pen', '🖊️'], ['net', '🥅'], ['web', '🕸️'], ['box', '📦'], ['log', '🪵'], ['mop', '🧹'], ['leg', '🦵'], ['lip', '👄'], ['tub', '🛁'], ['pin', '📌'], ['bin', '🗑️'], ['bag', '👜'], ['can', '🥫'], ['gem', '💎'], ['six', '6️⃣'], ['ten', '🔟'], ['red', '🔴'], ['hot', '🔥'], ['wet', '💧'], ['sad', '😢'], ['mad', '😠'], ['run', '🏃'], ['hug', '🤗'], ['kid', '🧒'], ['man', '👨']];
register({
  id: 'cvc', name: 'Word hunt', icon: 'cvc', group: LITTLE, bands: [0], levels: ['With words', 'Pictures only', 'Four-letter words'],
  start(ctx) {
    const four = ctx.level === 2, N = four ? 5 : 4, LEN = four ? 4 : 3, NN = N * N, g = new Array(NN).fill(null), words = []; ctx.goal(4);
    for (const [w, e] of shuffle((four ? CVC4 : CVC).slice())) {
      if (words.length === 4) break;
      for (let t = 0; t < 30; t++) {
        const down = Math.random() < 0.5, r = RI(0, down ? N - LEN : N - 1), c = RI(0, down ? N - 1 : N - LEN), cells = [...Array(LEN).keys()].map(k => (r + (down ? k : 0)) * N + c + (down ? 0 : k));
        if (cells.some((q, k) => g[q] && g[q] !== w[k])) continue;
        cells.forEach((q, k) => g[q] = w[k]); words.push({ w, e, found: false }); break;
      }
    }
    for (let i = 0; i < NN; i++) if (!g[i]) g[i] = pick('bcdfghjklmnprstvwz');
    const S = 150, P = 16, W = N * S + 2 * P, wrap = el('div', { class: 'split' }), left = el('div', { class: 'left' }), right = el('div', { class: 'right' }); ctx.stage.append(wrap); wrap.append(left, right);
    const svg = sv('svg', { class: 'board', viewBox: `0 0 ${W} ${W}` }); left.append(svg);
    const tiles = [], ctr = i => [P + (i % N) * S + S / 2, P + Math.floor(i / N) * S + S / 2], doneTiles = new Set();
    for (let i = 0; i < NN; i++) { const [x, y] = ctr(i), rc = sv('rect', { x: x - S / 2 + 7, y: y - S / 2 + 7, width: S - 14, height: S - 14, rx: 24, fill: '#fff3bf', stroke: '#fab005', 'stroke-width': 4 }); svg.append(rc, sv('text', { x, y: y + 28, 'text-anchor': 'middle', 'font-size': 84, 'font-weight': 800, fill: '#343a40', text: g[i] })); tiles.push(rc); }
    const clues = el('div', { class: 'clues' }); right.append(el('div', { class: 'big', style: 'text-align:center;color:#666;margin-bottom:8px' }, 'Tap a picture to hear the word. Then find its letters.'), clues);
    let sel = [], down = false; window.__cvc = { words, g };
    const inLine = s => s.length < 2 || (s.every((v, k) => k === 0 || v - s[k - 1] === 1) && Math.floor(s[0] / N) === Math.floor(s[s.length - 1] / N)) || s.every((v, k) => k === 0 || v - s[k - 1] === N);
    function draw() {
      tiles.forEach((t, i) => { const on = sel.includes(i); t.setAttribute('fill', on ? '#d0bfff' : doneTiles.has(i) ? '#d3f9d8' : '#fff3bf'); t.setAttribute('stroke', on ? '#7048e8' : doneTiles.has(i) ? '#37b24d' : '#fab005'); });
      clues.innerHTML = ''; words.forEach(o => clues.append(el('button', { class: 'clue' + (o.found ? ' found' : ''), onclick: () => speak(o.w) }, el('span', { class: 'e' }, o.e), el('span', { class: 'w' }, o.found || ctx.level === 0 ? o.w : '• '.repeat(LEN).trim()), o.found ? ' ✅' : '')));
      ctx.status(`Found ${words.filter(o => o.found).length} of ${words.length}.`);
    }
    function check() {
      const w = sel.map(i => g[i]).join(''), o = words.find(o => !o.found && o.w === w);
      if (o) { o.found = true; sel.forEach(i => doneTiles.add(i)); ctx.earn(1); speak(o.w + '. ' + pick(YES)); sel = []; draw(); if (words.every(o => o.found)) ctx.win('All the words!'); }
      else { ctx.miss(); shakeEl(svg); speak('Try again'); ctx.after(() => { sel = []; draw(); }, 350); }
    }
    function add(i) { if (sel.includes(i)) return false; const s = sel.concat(i); if (!inLine(s)) return false; sel = s; draw(); if (sel.length === LEN) check(); return true; }
    const at = (e, strict) => { const p = svgPt(svg, e), c = Math.floor((p.x - P) / S), r = Math.floor((p.y - P) / S); if (r < 0 || c < 0 || r >= N || c >= N) return -1; const i = r * N + c, [x, y] = ctr(i); return !strict || Math.hypot(p.x - x, p.y - y) < S * 0.4 ? i : -1; };
    svg.addEventListener('pointerdown', e => { e.preventDefault(); const i = at(e, false); if (i < 0) return; down = true; if (!add(i)) { sel = [i]; draw(); } });
    svg.addEventListener('pointermove', e => { if (!down || sel.length === 0) return; const i = at(e, true); if (i >= 0 && i !== sel[sel.length - 1]) add(i); });
    window.addEventListener('pointerup', () => down = false);
    ctx.say('Find the words. Tap a picture to hear its word.'); draw();
  }
});
