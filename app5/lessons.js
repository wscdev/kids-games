'use strict';
// ================= categories and lessons
// Two kinds of lesson. A CONCEPT lesson teaches an idea and, once its check is passed, switches on coins for the games that
// depend on it. A STRATEGY lesson teaches a method for one game; it is offered, never required, and switches nothing on.
// The lesson texts live in their own files (lessons_numbers.js ...). This file holds the categories and the engine that runs a lesson.

// ---- which game sits in which category, and which concept lesson it depends on (a lesson id that is not written yet gates nothing)
const CAT_OF = {
  cat_numbers: { addtri: 'N1', eq: 'N1', pyramids: 'N1', crosssums: 'N1', timestri: 'N2', target: 'N3', hex: 'N4' },
  fractions: { f_name: 'F1', f_shade: 'F1', f_cmp: 'F2', f_line: 'F2', f_whole: 'F3', f_tri: 'F3', f_equal: 'F4', f_path: 'F4', f_of: 'F5' },
  cat_algebra: { alg: '', balance: '', mystery: '', picsums: '', rule: '', growing: '', slip: '' },
  cat_logic: { sumsquare: 'L1', cages: 'L1', bigsmall: 'L1', picgrid: 'L2', code: 'L2', colourmap: 'L3', oneline: 'L3', matchsticks: 'L3' },
  cat_patterns: { numpattern: 'P1', missingtile: 'P1', sorter: 'P2', mirror: 'P3' },
  cat_words: { boggle_en: 'W1', crypto_en: 'W2', boggle_es: 'W1es', crypto_es: 'W2es' }
};
const CATS = [['cat_numbers', 'Numbers', 'timestri', 't1'], ['fractions', 'Fractions', 'fractions', 't2'], ['cat_algebra', 'Algebra', 'alg', 't4'], ['cat_logic', 'Logic puzzles', 'sumsquare', 't3'], ['cat_patterns', 'Patterns and shapes', 'numpattern', 't5'], ['cat_words', 'Words', 'boggle_en', 't2']];
const dayNow = () => dayKey();
// a concept lesson can be started when the one before it in its category is passed, and no other lesson in that category was passed today
function lessonOpen(id) {
  const L = LESSONS[id]; if (!L) return { ok: false, why: '' }; if (App.parent || L.kind !== 'concept' || lessonPassed(id)) return { ok: true };
  const order = LESSON_ORDER[L.cat] || [], k = order.indexOf(id), st = lesState();
  if (k > 0 && !lessonPassed(order[k - 1])) return { ok: false, why: 'After "' + LESSONS[order[k - 1]].title + '"' };
  if (order.some(o => o !== id && (st[o] || {}).p === dayNow())) return { ok: false, why: 'Opens tomorrow' };
  return { ok: true };
}
function lessonTile(L, from) {
  const st = lesState()[L.id] || {}, op = lessonOpen(L.id), g = L.game ? gameById(L.game) : App.games.find(x => x.needs === L.id) || gameById(L.cat), done = L.kind === 'concept' ? !!st.p : !!st.s;
  return el('button', { class: 'tile' + (op.ok ? '' : ' lock'), 'data-lesson': L.id, style: `background:var(--${L.kind === 'concept' ? 't4' : 't5'})`, onclick: () => op.ok ? openLesson(L.id, from) : toast(op.why === 'Opens tomorrow' ? 'One new idea a day in each category. This one opens tomorrow.' : 'Finish the lesson before this one first.', false) },
    el('img', { src: icon(g ? g.icon : 'algebra'), alt: '' }), el('div', {}, el('div', { class: 'nm' }, L.title), el('div', { class: 'st' }, done ? '✓ Done. Tap to see it again' : op.ok ? (L.kind === 'concept' ? 'Start: switches on coins' : 'Show me how') : op.why)));
}
// the page behind a category tile: the ideas to learn, the how-to-play lessons, then the games
function catPage(ctx) {
  const me2 = ctx.game, b = ctx.band, page = el('div', { class: 'page' }); ctx.stage.append(page);
  const games = App.games.filter(g => (g.cat === me2.id || g.sub === me2.id) && (App.parent || fits(g, b))), concepts = (LESSON_ORDER[me2.id] || []).map(id => LESSONS[id]), strat = games.map(g => LESSONS['S_' + g.id]).filter(Boolean);
  const sec = (title, sub, nodes, cls) => { if (nodes.length) page.append(el('h2', { style: 'margin:14px 14px 0' }, title), sub ? el('p', { class: 'sub', style: 'margin:2px 14px 0' }, sub) : null, el('div', { class: 'tiles', style: 'padding:10px 14px' }, nodes)); };
  sec('Learn the idea', 'Each idea you pass switches on coins in its games, for good. One new idea a day.', concepts.map(L => lessonTile(L, me2)));
  sec('Learn the game', 'Short lessons on how to crack each game. Watch them whenever you like.', strat.map(L => lessonTile(L, me2)));
  sec('Games', '', games.map(g => tileFor(g, g.id === 'alg' ? { from: me2, wide: true, sub: algSub() } : { from: me2 })));
  ctx.status('');
}
CATS.forEach(([id, name, ic, col]) => {
  const ids = Object.keys(CAT_OF[id]); ids.forEach(gid => { const g = gameById(gid); if (g) { g.cat = id; if (CAT_OF[id][gid]) g.needs = CAT_OF[id][gid]; } });
  let f = gameById(id); const icn = (gameById(ic) || {}).icon || ic;
  if (!f) { register({ id, name, icon: icn, group: 'Categories', bands: [1, 2], chapter: 0, folder: true, noNew: true, noResume: true, noClock: true, noDial: true, noQuitFee: true, start: catPage }); f = gameById(id); }
  f.group = 'Categories'; f.name = name; f.color = col; f.start = catPage; f.chapter = 0;
  f.catSub = () => { const b = bandOf(), n = App.games.filter(g => (g.cat === id || g.sub === id) && fits(g, b) && g.id !== 'alg').length, cs = LESSON_ORDER[id] || [], done = cs.filter(lessonPassed).length; return n + ' games' + (id === 'cat_algebra' ? (() => { const c = gameById('alg').current(); return c ? ' · chapter ' + c.no + ' of ' + CHAPS : ' · all chapters done'; })() + (stars() ? ' · ' + stars() + ' ★' : '') : cs.length ? ' · ' + done + ' of ' + cs.length + ' ideas learned' : ''); };
});
{ const g = gameById('growing'); if (g) g.chapter = 6; }
// categories first on the home screen
App.games.sort((x, y) => (x.group === 'Categories' ? CATS.findIndex(c => c[0] === x.id) : 99) - (y.group === 'Categories' ? CATS.findIndex(c => c[0] === y.id) : 99));

// ---- lesson records
function lesson(def) { LESSONS[def.id] = def; if (def.kind === 'concept') (LESSON_ORDER[def.cat] = LESSON_ORDER[def.cat] || []).push(def.id); }
function openLesson(id, from) { App.lessonId = id; openGame(gameById('lesson'), from || null); }
// time and wrong tries on every lesson page, so the report can show which page is confusing: lp[lesson][page] = [visits, seconds, wrong tries]
function logLessonPage(id, k, secs, wrong) { if (!live()) return; const lp = store.get('lp', {}), a = lp[id] = lp[id] || {}, r = a[k] || [0, 0, 0]; r[0]++; r[1] += Math.round(Math.min(180, secs)); r[2] += wrong; a[k] = r; store.set('lp', lp); }

// ---- drawing helpers shared by the lesson files
const LSCOL = { red: '#fa5252', blue: '#339af0', green: '#40c057', amber: '#f59f00', purple: '#7048e8', grey: '#adb5bd', pink: '#f06595', teal: '#12b886' };
function lsvg(w, h, maxH) { return sv('svg', { viewBox: `0 0 ${w} ${h}`, style: `width:100%;max-width:${Math.round(w * (PHONE ? 1 : 1.35))}px;max-height:${maxH || 44}vh;display:block;margin:6px auto` }); }
function ldot(svg, x, y, col, r = 20) { const c = sv('circle', { cx: x, cy: y, r, fill: LSCOL[col] || col, stroke: '#343a40', 'stroke-width': 3 }); svg.append(c); return c; }
function lnum(svg, x, y, t, o = {}) {   // a number in a circle or a box, the same look as the game boards
  const r = o.r || 38, g = sv('g', { 'data-n': o.id != null ? o.id : t }), sh = o.box ? sv('rect', { x: x - r, y: y - r * 0.8, width: 2 * r, height: r * 1.6, rx: 12, fill: o.fill || '#fff', stroke: o.stroke || '#343a40', 'stroke-width': 4 }) : sv('circle', { cx: x, cy: y, r, fill: o.fill || '#fff', stroke: o.stroke || '#ced4da', 'stroke-width': 4 });
  const tx = sv('text', { x, y: y + (o.fs || r * 0.8) * 0.36, 'text-anchor': 'middle', 'font-size': o.fs || r * 0.8, 'font-weight': 800, fill: o.col || '#212529', text: String(t) }); g.append(sh, tx); svg.append(g);
  return { g, sh, tx, x, y, set(fill, stroke) { sh.setAttribute('fill', fill); if (stroke) sh.setAttribute('stroke', stroke); }, text(v) { tx.textContent = v; } };
}
const L_HL = ['#fff3bf', '#f59f00'], L_OK = ['#d3f9d8', '#37b24d'], L_DIM = ['#f1f3f5', '#dee2e6'];

// ---- the engine
register({
  id: 'lesson', name: 'Lesson', icon: 'algebra', group: 'Lessons', bands: [0, 1, 2], chapter: 0, sub: 'lessons', folder: true, noNew: true, noResume: true, noClock: true, noDial: true, noQuitFee: true,
  start(ctx) { runLesson(ctx, App.lessonId); }
});
function runLesson(ctx, id) {
  const L = LESSONS[id]; if (!L) return ctx.status('That lesson is not here.');
  $('#title').textContent = L.title; { const gi = $('#gicon'); const g = L.game ? gameById(L.game) : gameById(L.cat); if (gi && g) gi.src = icon(g.icon); }
  const seenBefore = !!(lesState()[id] || {}).s || lessonPassed(id), free = App.parent || seenBefore;   // no waiting on a second visit or for a parent
  const wrap = el('div', { class: 'lwrap' }), body = el('div', { class: 'lbody' }), foot = el('div', { class: 'lfoot' }); ctx.stage.append(wrap); wrap.append(body, foot);
  let k = 0, timer = 0, t0 = 0, wrong = 0, shown = false;
  const leavePage = () => { if (shown) logLessonPage(id, k, (Date.now() - t0) / 1000, wrong); shown = false; clearInterval(timer); stopSpeak(); };
  const mark = () => { const s = lesState(); s[id] = s[id] || {}; s[id].s = (s[id].s || 0) + 1; keep('les', s); };
  function show() {
    leavePage(); body.innerHTML = ''; body.scrollTop = 0; foot.innerHTML = ''; t0 = Date.now(); wrong = 0; shown = true; let need = 0, done = 0;
    const next = el('button', { class: 'pill g', id: 'lesNext', disabled: true }, 'Next ▶'), last = k === L.pages.length - 1;
    const unlock = () => { clearInterval(timer); next.disabled = false; next.classList.add('pop'); next.textContent = last ? (L.kind === 'concept' ? 'Take the check ▶' : 'Play it now ▶') : 'Next ▶'; };
    const P = {
      band: ctx.band, body, lesson: L,
      h(t) { const n = el('h2', { class: 'bigq' }); n.innerHTML = t; body.append(n); return n; },
      p(t) { const n = el('p', { class: 'big ltext' }); n.innerHTML = t; body.append(n); return n; },
      note(t) { const n = el('p', { class: 'sub', style: 'text-align:center' }, t); body.append(n); return n; },
      add(...n) { body.append(...n); return n[0]; },
      svg(w, h, maxH) { const s = lsvg(w, h, maxH); body.append(s); return s; },
      say(t) { if (ctx.band === 0) speak(t); },
      need(n = 1) { need += n; },                       // this page has n things to do before Next opens
      ok() { done++; if (done >= need) { unlock(); if (!free) toast(pick(['Yes!', 'That is it!', 'Good!', 'Right!'])); } },
      wrong(node, msg) { wrong++; if (node) shakeEl(node); if (node || msg) toast(msg || 'Not that one. Have another look.', false); },
      good(t) { const n = el('div', { class: 'explain' }); n.innerHTML = t; body.append(n); body.scrollTop = body.scrollHeight; return n; },
      // a number to type: label, the right answer, then what to show once it is right
      ask(label, ans, then) { P.need(); const b = el('span', { class: 'bx in', 'data-ask': ans }, '?'), row = el('div', { class: 'eq', style: 'justify-content:center;display:flex;align-items:center;gap:10px;flex-wrap:wrap' }); const lb = el('span', {}); lb.innerHTML = label; row.append(lb, b); body.append(row); let fin = false;
        b.onclick = async () => { if (fin) return; const v = await askInput('num', '', 3); if (v == null || v === '') return; b.textContent = v; if (+v === ans) { fin = true; b.className = 'bx in good'; if (then) then(); P.ok(); } else { b.className = 'bx in bad'; P.wrong(b); setTimeout(() => { if (!fin) { b.textContent = '?'; b.className = 'bx in'; } }, 1000); } }; return b; },
      // a choice: options (text or nodes), the index of the right one
      pick(opts, right, then, o = {}) { P.need(); const row = el('div', { class: 'choices' + (o.grid ? ' g2' : '') }); let fin = false;
        opts.forEach((t, i) => { const b = el('button', { class: 'choice t', 'data-pick': i === right ? 1 : 0 }); if (typeof t === 'string') b.innerHTML = t; else b.append(t); b.onclick = () => { if (fin) return; if (i === right) { fin = true; b.classList.add('good'); row.querySelectorAll('button').forEach(x => { if (x !== b) x.disabled = true; }); if (then) then(); P.ok(); } else { b.classList.add('bad'); b.disabled = true; P.wrong(row, o.no && o.no[i]); } }; row.append(b); }); body.append(row); return row; }
    };
    L.pages[k](P);
    foot.append(el('button', { class: 'pill s', id: 'lesPrev', style: k ? '' : 'visibility:hidden', onclick: () => { k--; show(); } }, '◀'), el('span', { class: 'ldots' }, L.pages.map((_, i) => el('i', { class: i === k ? 'on' : i < k ? 'was' : '' }))), next);
    next.onclick = () => { if (next.disabled) return; leavePage(); if (!last) { k++; return show(); } mark(); L.kind === 'concept' ? check() : (L.game ? openGame(gameById(L.game), gameById(L.cat)) : showHome()); };
    if (free) return unlock();
    if (need > 0) { next.textContent = 'Next ▶'; return; }          // something to do on this page: Next opens when it is done
    // only reading on this page: count down for roughly as long as it takes to read
    const words = body.textContent.trim().split(/\s+/).length; let left = Math.max(3, Math.min(12, Math.ceil(words / (ctx.band === 0 ? 1.5 : 2.8))));
    const g0 = App.gen; next.textContent = 'Next in ' + left; timer = setInterval(() => { if (App.gen !== g0) return clearInterval(timer); left--; if (left <= 0) unlock(); else next.textContent = 'Next in ' + left; }, 1000);
  }
  // the check at the end of a concept lesson: ten questions, one go at each, eight to pass
  function check() {
    const N = 10, PASS = 8; let i = 0, right = 0; const used = new Set();
    (function q() {
      body.innerHTML = ''; foot.innerHTML = ''; body.scrollTop = 0;
      if (i === N) return result();
      let Q; for (let t = 0; t < 30; t++) { Q = L.q(i); if (!used.has(Q.text)) break; } used.add(Q.text); window.__lq = Q;
      body.append(el('p', { class: 'sub', style: 'text-align:center;margin:6px 0 0' }, `Check: question ${i + 1} of ${N}. You need ${PASS} right.`)); const h = el('h2', { class: 'bigq' }); h.innerHTML = Q.text; body.append(h); if (Q.node) body.append(Q.node);
      const after = (ok, shownAns) => { if (ok) right++; body.append(el('div', { class: 'explain', style: ok ? '' : 'background:#ffe3e3;border-color:#f03e3e' }, ok ? 'Right!' : 'The answer was ' + shownAns + '.')); i++; ctx.after(q, ok ? 700 : 1700); };
      if (Q.opts) { const row = el('div', { class: 'choices' }); let fin = false; Q.opts.forEach((t, j) => { const b = el('button', { class: 'choice t', 'data-pick': j === Q.right ? 1 : 0 }); b.innerHTML = t; b.onclick = () => { if (fin) return; fin = true; b.classList.add(j === Q.right ? 'good' : 'bad'); after(j === Q.right, Q.opts[Q.right].replace(/<[^>]+>/g, '')); }; row.append(b); }); body.append(row); }
      else { const b = el('span', { class: 'bx in', 'data-ask': Q.ans }, '?'), row = el('div', { class: 'eq', style: 'justify-content:center;display:flex' }, b); body.append(row); let fin = false; b.onclick = async () => { if (fin) return; const v = await askInput('num', '', 3); if (v == null || v === '') return; fin = true; b.textContent = v; b.className = 'bx in ' + (+v === Q.ans ? 'good' : 'bad'); after(+v === Q.ans, Q.ans); }; }
    })();
    function result() {
      const pass = right >= PASS, first = pass && !lessonPassed(id), card = el('div', { class: 'card', id: 'lesResult', style: 'text-align:center' }); body.append(card);
      if (pass) {
        if (first && live()) { const s = lesState(); s[id] = s[id] || {}; s[id].p = dayNow(); store.set('les', s); funWorked(); setTimeout(() => addCoins(10), 700); }
        const on = App.games.filter(g => g.needs === id && fits(g, ctx.band)); confetti();
        card.append(el('h3', {}, `${right} out of ${N}. You have learned it!`), on.length ? el('p', { class: 'big' }, (on.length === 1 ? 'This game pays' : 'These games pay') + ' coins now, for good:') : null, el('div', { class: 'tiles' }, on.map(g => tileFor(g, { from: gameById(L.cat) }))));
      } else card.append(el('h3', {}, `${right} out of ${N}.`), el('p', { class: 'big' }, `You need ${PASS}. Have another go: you can read it again first.`));
      card.append(el('div', { class: 'row', style: 'justify-content:center;margin-top:10px' }, pass ? null : el('button', { class: 'pill g', id: 'lesRetry', onclick: () => check() }, 'Try the check again'), el('button', { class: 'pill s', id: 'lesAgain', onclick: () => { k = 0; show(); } }, 'Read the lesson again'), el('button', { class: 'pill b', id: 'lesDone', onclick: () => openGame(gameById(L.cat)) }, 'Back to ' + gameById(L.cat).name)));
    }
  }
  ctx.status(''); show();
}
// the first time a child opens a game that has a strategy lesson, offer it once
function offerStrategy(g, from) {
  const L = LESSONS['S_' + g.id]; if (!L || !live() || bandOf() === 0) return false; const st = lesState(); if ((st[L.id] || {}).s || (st[L.id] || {}).o) return false;
  st[L.id] = st[L.id] || {}; st[L.id].o = 1; store.set('les', st);
  confirmBox('New to ' + g.name + '?', 'There is a short lesson on how to crack this game.', 'Show me how', 'Just play', yes => { if (yes) openLesson(L.id, from || gameById(g.cat)); });
  return true;
}
