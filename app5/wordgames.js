'use strict';
// ================= Cryptogram: every letter is hidden behind a number. Original sentences, written for this app
const CRYPT = {
  en: [
    'A cat can nap all day', 'The sun is a star', 'Frogs can jump far', 'Ants are very strong', 'Bees make sweet honey', 'A bat sleeps upside down', 'Owls hunt at night', 'Fish sleep with open eyes',
    'A snail has one foot', 'Ice is frozen water', 'The moon has no air', 'Rain falls from clouds', 'Seeds grow into plants', 'A week has seven days', 'Spiders have eight legs', 'Whales are not fish',
    'A year has twelve months', 'Trees give us clean air', 'Sharks never stop growing teeth', 'A baby kangaroo is called a joey', 'The heart is a strong muscle', 'Camels store fat in their humps',
    'An octopus has three hearts', 'Butterflies taste with their feet', 'Sound cannot travel in space', 'A group of lions is a pride', 'Honey never goes bad', 'Light is faster than sound',
    'Penguins are birds that cannot fly', 'The biggest planet is Jupiter', 'Your bones are stronger than steel', 'A square has four equal sides', 'Half of ten is five', 'Zero is neither odd nor even',
    'Elephants are the largest animals on land', 'A triangle always has three corners', 'Water boils when it gets very hot', 'The Earth goes around the sun once a year', 'Dolphins breathe air just like we do',
    'A spider is not an insect because it has eight legs', 'Plants make their own food from sunlight', 'Every even number can be shared into two equal groups',
    'What gets wetter as it dries? A towel', 'What has hands but cannot clap? A clock', 'What has a neck but no head? A bottle', 'What has teeth but cannot bite? A comb', 'What goes up but never comes down? Your age',
    'What has one eye but cannot see? A needle', 'What can you catch but not throw? A cold', 'What is full of holes but holds water? A sponge', 'What runs but never walks? A river', 'What has many keys but opens no doors? A piano',
    'I am an odd number. Take away a letter and I am even. I am seven', 'The more you take, the more you leave behind. They are footsteps',
    'A bee has five eyes. Two are big and three are tiny', 'Lightning is hotter than the sun. Thunder is the sound it makes', 'Some turtles live for a hundred years. They are never in a hurry'],
  es: [
    'El sol es una estrella', 'Las ranas saltan lejos', 'El gato duerme mucho', 'Las abejas hacen miel', 'La luna no tiene aire', 'El hielo es agua fria', 'Los peces viven en el agua', 'Una semana tiene siete dias',
    'Las hormigas son muy fuertes', 'La lluvia cae de las nubes', 'Las arañas tienen ocho patas', 'El año tiene doce meses', 'Los arboles nos dan aire limpio', 'La ballena no es un pez', 'El buho caza de noche',
    'Un pulpo tiene tres corazones', 'La miel nunca se pone mala', 'La luz viaja muy rapido', 'El corazon es un musculo fuerte', 'Los pinguinos no pueden volar', 'La mitad de diez es cinco',
    'Un cuadrado tiene cuatro lados iguales', 'El planeta mas grande es Jupiter', 'Los delfines respiran aire como nosotros', 'Las plantas hacen su comida con la luz del sol', 'La Tierra da una vuelta al sol cada año',
    'El elefante es el animal mas grande de la tierra', 'Un triangulo siempre tiene tres esquinas', 'El agua hierve cuando esta muy caliente', 'Las mariposas prueban la comida con las patas',
    'Que tiene manos pero no puede aplaudir? Un reloj', 'Que se moja mientras seca? Una toalla', 'Que tiene dientes pero no muerde? Un peine', 'Que corre pero nunca camina? Un rio', 'Que tiene cuello pero no cabeza? Una botella',
    'Una abeja tiene cinco ojos. Dos son grandes y tres son pequeños', 'Algunas tortugas viven cien años. Nunca tienen prisa']
};
function letterPick(letters, cb) {
  const g = el('div', { class: 'gate' }), close = v => { g.remove(); cb(v); };
  g.append(el('div', { class: 'card', style: 'max-width:640px;text-align:center' }, el('h3', {}, 'Which letter?'), el('div', { class: 'slots' }, letters.map(L => el('button', { class: 'key', 'data-letter': L, style: 'width:58px', onclick: () => close(L) }, L))), el('div', { class: 'row', style: 'justify-content:center' }, el('button', { class: 'pill s', onclick: () => close('') }, 'Rub out'), el('button', { class: 'pill s', onclick: () => close(null) }, 'Cancel'))));
  g.onpointerdown = e => { if (e.target === g) close(null); }; document.body.append(g);
}
function cryptoGame(lang) {
  const en = lang === 'en', ABC = (en ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' : 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ').split('');
  return {
    id: 'crypto_' + lang, name: en ? 'Cryptogram' : 'Criptograma', icon: 'crypto_' + lang, group: 'Words', levels: ['A few short words', 'Only the vowels given', 'A whole sentence', 'One letter given', 'No letters given'],
    start(ctx) {
      const lv = ctx.level, words = s => s.split(' ').length, pool = CRYPT[lang].filter(s => { const w = words(s), two = /[.?] /.test(s); return lv === 0 ? w <= 5 && s.length <= 24 : lv === 1 ? w >= 4 && w <= 7 && !two : lv === 4 ? w >= 8 : w >= 5 && w <= 11; });
      const text = pick(pool.length ? pool : CRYPT[lang]).toUpperCase(), used = [...new Set(text.split('').filter(ch => ABC.includes(ch)))], code = {}, nums = shuffle([...Array(ABC.length).keys()].map(i => i + 1)); used.forEach((L, i) => code[L] = nums[i]);
      const vowels = 'AEIOU'.split('').filter(v => used.includes(v)), common = (en ? 'ETAOINS' : 'EAOSNRL').split('').filter(v => used.includes(v)), given = new Set(lv === 0 ? vowels.concat(sample(used.filter(L => !vowels.includes(L)), Math.floor(used.length / 4))) : lv === 1 ? vowels : lv === 2 ? common.slice(0, 3) : lv === 3 ? common.slice(0, 1) : []);
      const guess = {}, page = el('div', { class: 'page', style: 'text-align:center' }), box = el('div', { style: 'display:flex;flex-wrap:wrap;justify-content:center;gap:6px 22px;margin:14px auto;max-width:980px' }), hidden = used.filter(L => !given.has(L)); let done = false, wrongSeen = false; ctx.stage.append(page); ctx.goal(4); window.__dbg = { text, code, hidden };
      const sz = PHONE ? 38 : 46;
      function draw(mark) {
        box.innerHTML = '';
        text.split(' ').forEach(w => box.append(el('div', { style: 'display:flex;gap:3px' }, w.split('').map(ch => {
          if (!ABC.includes(ch)) return el('div', { style: `width:${sz * 0.5}px;font-size:${sz * 0.7}px;font-weight:800;align-self:center` }, ch);
          const open = given.has(ch), v = open ? ch : guess[ch] || '', bad = mark && !open && v && v !== ch;
          return el('button', { 'data-ch': ch, style: `width:${sz}px;display:flex;flex-direction:column;align-items:center;gap:2px`, onclick: () => { if (open || done) return; letterPick(ABC, L => { if (L == null) return; Object.keys(guess).forEach(k => { if (L && guess[k] === L) delete guess[k]; }); if (L) guess[ch] = L; else delete guess[ch]; draw(); check(); }); } },
            el('span', { style: `width:${sz}px;height:${sz * 1.15}px;border-radius:9px;border:3px solid ${open ? '#adb5bd' : bad ? '#f03e3e' : '#7048e8'};background:${open ? '#f1f3f5' : bad ? '#ffe3e3' : v ? '#f3f0ff' : '#fff'};font-size:${sz * 0.62}px;font-weight:800;display:grid;place-items:center;color:${open ? '#343a40' : '#5f3dc4'}` }, v), el('span', { style: `font-size:${sz * (PHONE ? 0.42 : 0.34)}px;font-weight:800;color:#868e96` }, String(code[ch])));
        }))));
      }
      function check() {
        if (hidden.some(L => !guess[L])) return; if (hidden.every(L => guess[L] === L)) { done = true; draw(); ctx.earn(4); return ctx.win(en ? 'Code cracked!' : '¡Código resuelto!'); }
        if (!wrongSeen) { wrongSeen = true; } ctx.miss(); draw(true); toast(en ? 'Some letters are not right yet. The red ones need another look.' : 'Algunas letras no están bien. Mira las rojas.', false);
      }
      page.append(box); draw();
      ctx.status(en ? `Each number always stands for the same letter. Tap a box and choose its letter. ${hidden.length} different letters to find.` : `Cada número es siempre la misma letra. Toca una casilla y elige su letra. Hay ${hidden.length} letras distintas por descubrir.`);
    }
  };
}
// Cryptograms are switched off for now: too confusing in play. Set to true to bring them back.
const CRYPTO_ON = false;
if (CRYPTO_ON) { register(cryptoGame('en')); register(cryptoGame('es')); }

// ================= Secret code, for ages 5 to 6: the key is on the screen, so this is reading practice
const SC_SYM = ['🍎', '⭐', '🐟', '🌙', '🎈', '🦋', '🍪', '🔔', '🌸', '🚗', '🐞', '☂️'];
register({
  id: 'secretcode', name: 'Secret code', icon: 'secretcode', group: 'My games', bands: [0], levels: ['Three letters', 'A bigger key', 'Four letters'],
  start(ctx) {
    const page = el('div', { class: 'page kid' }); ctx.stage.append(page); const N = 5; ctx.goal(N); let round = 0; const seen = new Set();
    (function next() {
      page.innerHTML = ''; if (round === N) return ctx.win(); ctx.status(`Word ${round + 1} of ${N}`); const P = ctx.pickLevel(), lv = P.l, list = lv === 2 ? CVC4 : CVC; let w, e; do { [w, e] = pick(list); } while (seen.has(w)); seen.add(w);
      const letters = [...new Set(w.split(''))], extra = sample('abcdefghiklmnoprstuw'.split('').filter(c => !letters.includes(c)), lv === 0 ? 2 : 5), keyL = shuffle(letters.concat(extra)), syms = sample(SC_SYM, keyL.length), symOf = {}; keyL.forEach((L, i) => symOf[L] = syms[i]);
      const slots = el('div', { class: 'seq em' }), key = el('div', { class: 'row', style: 'justify-content:center;gap:8px;margin:10px 0' }), btns = el('div', { class: 'choices' }); let at = 0, clean = true; window.__ans = w;
      const drawSlots = () => { slots.innerHTML = ''; w.split('').forEach((L, i) => slots.append(el('span', { class: i < at ? '' : 'q', style: i < at ? 'background:#d3f9d8;border-color:#37b24d' : '' }, i < at ? L : symOf[L]))); };
      keyL.forEach(L => key.append(el('span', { style: 'background:#fff9db;border:3px solid #fab005;border-radius:14px;padding:4px 10px;font-size:30px;font-weight:800' }, symOf[L] + ' = ' + L)));
      shuffle(keyL.slice()).forEach(L => btns.append(el('button', { class: 'choice', 'data-letter': L, style: 'min-width:84px;height:84px;font-size:48px', onclick: () => {
        if (at >= w.length) return; if (L === w[at]) { at++; drawSlots(); if (at === w.length) { speak(w); page.append(el('div', { style: 'font-size:90px' }, e)); if (clean) ctx.earn(1, { l: lv }); else ctx.got++; round++; ctx.after(next, 1700); } }
        else { clean = false; ctx.miss(); shakeEl(btns); speak('Look at the key again.'); }
      } }, L)));
      page.append(el('h2', { class: 'bigq' }, 'Crack the code. What is the word?'), slots, el('p', { class: 'sub' }, 'Use the key to find each letter.'), key, btns); drawSlots(); ctx.say('Use the key to find each letter. What is the word?');
    })();
  }
});
