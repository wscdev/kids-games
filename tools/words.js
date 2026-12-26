// Rebuilds the Boggle word lists in app5/words.js.
// English: every 3 to 7 letter word in the ENABLE-based list from npm "an-array-of-english-words", minus rude words.
//   That list has no abbreviations, initialisms or capitalised names, which the old web-frequency list was full of.
// Spanish: the old frequency list kept only where npm "an-array-of-spanish-words" also has the word.
// Run: npm i an-array-of-english-words an-array-of-spanish-words && node tools/words.js <folder holding node_modules>
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), nm = path.join(process.argv[2] || '.', 'node_modules');
const en = require(path.join(nm, 'an-array-of-english-words')), es = require(path.join(nm, 'an-array-of-spanish-words'));
global.window = {}; new Function('window', fs.readFileSync(path.join(root, 'app5/words.js'), 'utf8'))(global.window); const W = window.WORDS;
const strip = s => s.toLowerCase().replace(/ñ/g, '\u0001').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u0001/g, 'ñ');
// not accepted in a children's game. Mild playground words (poo, bum, wee, fart, butt) are deliberately left in
const RUDE = new Set(('arse arsed arses ass asses bastard bitch bitched bitches bitchy bollock bollox boner boners boob boobs booby bugger buggers buggery cock cocks cocky coon coons crap craps crappy cum cums cunt cunts damn damned damns dago dagos dick dicked dicks dickey dickie dicky dike dikes dildo dildos dyke dykes fag fags faggot faggy fagot fagots fuck fucked fucker fuckers fucks fucking fuckup gook gooks hell homo homos hooker hookers horny jism jizz kike kikes knob knobs lesbo lesbos mick micks nazi nazis negro nigga niggas nigger niggers nooky nookie orgasm orgies orgy paki pakis penis penises piss pissed pisser pisses pissing poof poofs poofy porn porno porns prick pricks pube pubes pussy pussies queer queers randy rape raped raper rapers rapes raping rapist retard retards screw screwed scrotum semen sex sexed sexes sexier sexily sexing sexism sexist sexpot sexts sexual sexy shag shagged shags shit shits shitty shat skank skanks slag slags slut sluts slutty smut smutty sod sods spaz spic spick spics spunk spunky tit tits titty titties tittie turd turds twat twats vagina vaginal vaginas vulva vulvas wank wanked wanker wankers wanks wetback whore whored whores whoring wog wogs wop wops').split(' '));
// words left out for other reasons
const SKIP = new Set(['ya' + 'mal' + 'ka', 'ya' + 'mal' + 'kas']);   // written in pieces so the word itself is not in this file
const enAll = en.filter(w => w.length >= 3 && w.length <= 7 && /^[a-z]+$/.test(w) && !RUDE.has(w) && !SKIP.has(w));
const esDict = new Set(es.map(strip)), RUDE_ES = new Set('puta puto putas putos mierda joder coño polla pollas culo culos cabron cabrona maricon marica pene penes sexo teta tetas follar cojon cojones verga pendejo pendeja'.split(' '));
const esOld = typeof W.es.all === 'string' ? W.es.all.split(' ') : W.es.all, esAll = [...new Set(esOld.map(strip))].filter(w => w.length >= 3 && w.length <= 7 && esDict.has(w) && !RUDE_ES.has(w));
const out = { en: { kid: W.en.kid.filter(w => !RUDE.has(w)), all: enAll.join(' ') }, es: { kid: W.es.kid, all: esAll.join(' ') } };
const missing = out.en.kid.filter(w => w.length >= 3 && w.length <= 7 && !enAll.includes(w)); 
fs.writeFileSync(path.join(root, 'app5/words.js'), 'window.WORDS=' + JSON.stringify(out) + ';');
console.log('English accepted words:', enAll.length, '| Spanish:', esAll.length, '(was', esOld.length + ')', '| easy English words not in the dictionary (still accepted):', missing.join(' ') || 'none');
