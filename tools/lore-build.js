// Builds the Hero Stories data from the two books:
//   js/lore/heroes.js  the 64 heroes and Vael      from game2 world/book/heroes/{sky,land,deep,beyond}.md
//   js/lore/thorn.js   the 18 of The Thorn King    from game2 world/book2/heroes/HEROES.md
// Run: node tools/lore-build.js   (from the shattered-worlds folder; another folder that holds book/ and book2/ can be
// given as an argument). Re-run whenever a book's hero stories change.
// Each hero in a book: "## NAME", a header line "title | realm (world) | element | side", the origin paragraph, the
// story, the quote (the last paragraph, in quotes), then "### Ties" with "- Name (relation): line" entries. The second
// book also notes everybody's age, look and kit there: those stay in the book.
'use strict';
const fs = require('fs'), path = require('path');
const BOOKS = path.resolve(process.argv[2] || path.join(__dirname, '..', '..')), LORE = path.join(__dirname, '..', 'js', 'lore');
const BOOK = path.join(BOOKS, 'book', 'heroes'), BOOK2 = path.join(BOOKS, 'book2', 'heroes', 'HEROES.md'), OUT = path.join(LORE, 'heroes.js'), OUT2 = path.join(LORE, 'thorn.js');
const REALMS = {
  sky: { name: 'AURELIA', sub: 'The Sky', col: '#d9b45a', hi: '#fff0c0' },
  land: { name: 'THE SURFACE', sub: 'The Land', col: '#c8874a', hi: '#ffe0b8' },
  deep: { name: 'DEEPLINE', sub: 'The Underground', col: '#3fc6d8', hi: '#c8f6ff' },
  beyond: { name: 'THE BEYOND', sub: 'Not of This World', col: '#b48cff', hi: '#ecdcff' }
};
const ORDINAL = { first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8, ninth: 9, tenth: 10 };
const idOf = name => {
  const n = name.trim().toLowerCase().replace(/^the /, '');
  return n === 'director' ? 'convergence' : n.replace(/[^a-z]/g, '');
};
const bad = [];
const ascii = (s, where) => { if (/[^\x20-\x7e]/.test(s)) bad.push(where + ': ' + s.match(/[^\x20-\x7e]/)[0]); return s; };
const out = { realms: {}, order: ['sky', 'land', 'deep', 'beyond'], heroes: {}, ties: {}, worlds: [] };
// one hero of a book -> to.heroes[id], to.ties[id]
function hero(part, r, to) {
  const [tieSplit0, tiePart = ''] = part.split(/^### Ties\s*$/m);
  const lines = tieSplit0.split('\n'), name = lines.shift().trim(), id = idOf(name);
  const paras = lines.join('\n').replace(/\*\*(?!Quote:)([^*\n]+?)\*\*/g, '$1').replace(/(^|[\s(])\*([^*\n]+?)\*/g, '$1$2').split(/\n\s*\n/).map(p => p.trim().replace(/\n/g, ' ')).filter(p => p && !/^(Age|Look|Kit):/.test(p));
  const header = paras.shift().split('|').map(s => s.trim());
  const origin = paras.shift().replace(/^Origin[.:]\s*/, '');
  for (let k = paras.length - 1; k >= 0; k--) if (/^Story[.:]?$/.test(paras[k])) paras.splice(k, 1);   // (the Sky's stories head their parts)
  let quote = '';
  const last = paras.length ? paras[paras.length - 1].replace(/^\*\*Quote:\*\*\s*/, '') : '';
  if (/^".*"$/.test(last)) { paras.pop(); quote = last.replace(/^"|"$/g, ''); }
  else if (/^\(.*\)$/.test(last)) { paras.pop(); quote = last; }   // (Oda does not speak: his "quote" is what he does)
  const h = { realm: r, name: name.replace(/^THE /, 'The ').replace(/\b([A-Z])([A-Z]+)\b/g, (m, a, b) => a + b.toLowerCase()),
    title: header[0] || '', place: header[1] || '', element: header[2] || '', side: header[3] || '', origin, story: paras, quote };
  const w = /\(([A-Za-z]+), the (\w+) world\)/.exec(h.place);
  if (w && ORDINAL[w[2]]) { h.world = { n: ORDINAL[w[2]], name: w[1] }; h.place = h.place.replace(/\s*\(.*\)/, ''); }
  else { const p = /^(.*?)\s*\((.*)\)$/.exec(h.place); if (p) { h.place = p[1]; h.placeNote = p[2]; } }
  Object.keys(h).forEach(k => { if (typeof h[k] === 'string') ascii(h[k], id + '.' + k); });
  h.story.forEach((s, i) => ascii(s, id + '.story' + i));
  to.heroes[id] = h;
  to.ties[id] = tiePart.split('\n').map(l => /^- ([^(:]+?) \(([^)]*)\): (.*)$/.exec(l.trim())).filter(Boolean)
    .map(m => ({ to: idOf(m[1]), name: m[1].trim(), rel: ascii(m[2], id + ' tie'), line: ascii(m[3], id + ' tie') }));
  if (!to.ties[id].length) bad.push(id + ': no ties');
  return id;
}
for (const r of out.order) {
  const src = fs.readFileSync(path.join(BOOK, r + '.md'), 'utf8').replace(/\r/g, '');
  const parts = src.split(/^## /m), head = parts.shift();
  const headParas = head.split(/\n\s*\n/).map(p => p.trim()).filter(p => p && !p.startsWith('# '));
  const desc = [], worlds = [];
  headParas.forEach(p => {
    const lines = p.split('\n');
    if (lines.every(l => /^\d+\. /.test(l))) lines.forEach(l => { const m = /^(\d+)\. ([A-Z]+), (.*)$/.exec(l); if (m) worlds.push({ n: +m[1], name: m[2][0] + m[2].slice(1).toLowerCase(), text: ascii(m[3], r + ' worlds') }); });
    else desc.push(ascii(p.replace(/\n/g, ' '), r + ' desc'));
  });
  out.realms[r] = Object.assign({ id: r, desc }, REALMS[r]);
  if (worlds.length) out.worlds = worlds;
  for (const part of parts) hero(part, r, out);
}

// ================= the second book =================
const THORN = { realms: { thorn: { id: 'thorn', desc: ['Five years after the war the world lives under a sky of glass. A water-bearer called Jun takes a fourth team to the Tournament: win it all once, split it even. Others want the golden city to fall. And Itsuki comes back, in a ship grown from a thorn tree, with eight who knelt to him.'],
  name: 'THE THORN KING', sub: 'Book Two', col: '#ff8a7a', hi: '#ffdcd4', from: 'From the book: The Thorn King' } }, heroes: {}, ties: {} };
// What the words of this book mean for the colour of a tie on the map, where they do not name a kind themselves ("the needle"),
// or would be read wrongly ("friend, betrayed" is no enemy). The kinds are those of js/lore/screen.js.
const KIND = {
  friend: ['counted', 'one share', 'bickering', 'the repeat', 'the rerun', 'lamps', 'not a lamp', 'audience', 'passenger', 'sky kids', 'the seal', 'the frame', 'the hand', 'the second hand', 'my engine',
    'the strip', 'good night', 'counted me', 'said that', 'number nought', 'the towel', 'the cup', 'friend, betrayed', 'friend, betrayed, mourned'],
  respect: ['mirror', 'favourite star', 'the waiting', 'idol', 'the carrier', 'the ledger', 'pumps', 'the masked one', 'letters', 'the old man', 'hero', 'the whole song', 'the wall', 'the joke', 'Aster > Coda'],
  rival: ['rematch', 'opponent', 'my own light', 'Snip', 'locked me out', 'distrust', 'offended'], enemy: ['the audience'], mentor: ['patience', 'former lord'],
  debt: ['the needle', 'unpaid tab', 'used', 'counted, guilt'], saved: ['carried me', 'took me in', 'dock', 'held on'], guard: ['stitches', 'took him in', 'the rat']
};
// Where the face is in each portrait (assets/bg/hero_<id>.png, 96 x 128): the middle of the little pictures in the grid and on the map.
const FACE = { jun: [43, 38], ying: [38, 54], mu: [47, 24], ten: [42, 35], shizu: [33, 48], aster: [57, 38], vector: [47, 28], sala: [53, 36], wick: [52, 35], glitch: [35, 27],
  hither: [50, 29], yon: [49, 64], audra: [47, 40], rowan: [52, 34], gilda: [54, 23], somni: [44, 27], hugo: [33, 25], motley: [56, 72] };
{
  const NOPAGE = ['itsuki', 'basalt'];   // Itsuki keeps his page of the first book; Basalt is in the story only
  fs.readFileSync(BOOK2, 'utf8').replace(/\r/g, '').split(/^## /m).slice(1).filter(p => NOPAGE.indexOf(idOf(p.split('\n')[0])) < 0).forEach(p => hero(p, 'thorn', THORN));
  const left = [];
  Object.keys(THORN.ties).forEach(id => {
    const h = THORN.heroes[id]; h.place = h.place[0].toUpperCase() + h.place.slice(1); h.face = FACE[id];
    THORN.ties[id] = THORN.ties[id].filter(t => out.heroes[t.to] || THORN.heroes[t.to] || !left.push(h.name + ' > ' + t.name));
    THORN.ties[id].forEach(t => { const k = Object.keys(KIND).find(q => KIND[q].indexOf(t.rel) >= 0 || KIND[q].indexOf(h.name + ' > ' + t.name) >= 0); if (k) t.kind = k; });
  });
  if (left.length) console.log('left out, no page to lead to: ' + left.join(', '));
}

if (bad.length) { console.error('PROBLEMS:\n' + bad.join('\n')); }
const js = "'use strict';\n// Shattered Worlds - Hero Stories data: the 64 heroes and Vael from the book (game2 world/book/heroes/*.md).\n" +
  '// GENERATED by tools/lore-build.js: do not edit here, edit the book and run `node tools/lore-build.js`.\n' +
  '// L.heroes[id] = { realm, name, title, place, element, side, origin, story: [paragraphs], quote, world?: { n, name } }\n' +
  '// L.ties[id] = [{ to (hero id, or a name that is not a hero), name, rel, line (from this hero\'s side) }]\n' +
  '(function () {\n  const SW = window.SW, L = SW.lore = SW.lore || {};\n' +
  '  const D = ' + JSON.stringify(out) + ';\n' +
  '  Object.assign(L, { realms: D.realms, order: D.order, heroes: D.heroes, ties: D.ties, worlds: D.worlds });\n})();\n';
fs.writeFileSync(OUT, js);
const js2 = "'use strict';\n// Shattered Worlds - Hero Stories data: the 18 heroes of the second book, The Thorn King (game2 world/book2/heroes/HEROES.md).\n" +
  '// GENERATED by tools/lore-build.js: do not edit here, edit the book and run `node tools/lore-build.js`.\n' +
  '// Adds a realm, its heroes and their ties to what js/lore/heroes.js holds, in the same form. A tie may bring its kind along (kind),\n' +
  '// a hero says where the face is in the portrait (face: [x, y]).\n' +
  '(function () {\n  const L = window.SW.lore; if (!L || !L.order || !L.heroes) return;\n' +
  '  const D = ' + JSON.stringify(THORN) + ';\n' +
  "  L.order.push('thorn'); Object.assign(L.realms, D.realms); Object.assign(L.heroes, D.heroes); Object.assign(L.ties, D.ties);\n})();\n";
fs.writeFileSync(OUT2, js2);
[[OUT, out, js], [OUT2, THORN, js2]].forEach(([file, d, s]) => console.log('wrote ' + path.relative(process.cwd(), file) + ': ' + Object.keys(d.heroes).length + ' heroes, ' + Object.values(d.ties).reduce((a, x) => a + x.length, 0) + ' ties, ' + (s.length / 1024).toFixed(0) + ' KB'));
