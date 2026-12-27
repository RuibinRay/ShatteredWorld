'use strict';
// Shattered Worlds - the Crater's rim of the film's fourteenth episode as a place to play in (chapter 14), on the film's
// own set (MV.ep14 in js/film/ep14.js), and the small jobs inside the film's own shots.
// The ring is the film's: the painting of the crown-ship over the Crater, the floor and the banners the film's scenes
// stand on (MV.ep14.pre[scene]), and everybody where the film left them (MV.ep14.snap[key]).
//   sets: 'rim14a' (the two of them alone: everyone has stood back)   'rim14b' (the whole muster round the ring)
//   The fights themselves are in js/story/boss-itsuki14.js.
//   jobs: take the old man's hand (K), call it (O), Storm Pierce with every layer's light (W + U), try to stand (W)
(function () {
  const SW = window.SW, MV = window.MV, C = SW.ch2, X3 = SW.ch3, X4 = SW.ch4, X6 = SW.ch6, T = SW.tale, G = SW.game, art = SW.art, I = SW.input, Y = SW.yard;
  if (!MV || !MV.ep14 || !MV.ep14.pre || !MV.ep14.snap || !C || !C.SETS || !X3 || !X4 || !X6 || !T.KINDS || !SW.film) return;
  const E14 = MV.ep14, W = Y.W, GOLD = '#ffe27a', R = art.rect, PX = 700, GR = 224;   // PX: where the painting stands on the Ash Road's floor
  // where the two of them start, and where the one beside Kael stands (the film's places, opened out to fight in)
  const AT = { alone: { kael: 150, foe: 330 }, two: { kael: 150, foe: 250, hero: 336 } };
  const X14 = SW.ch14 = { PX, GR, AT, lo: PX + 24, hi: PX + 456 };

  // ---------- the painting stood on the area's floor (as chapters 4, 11, 12 and 13 do it) ----------
  const on = (S, st, x0, gr) => { const P = Object.create(S); P.set = { ground: gr, floor: () => gr }; P.gy = () => gr;
    P.addDraw = (fn, z) => S.addDraw((c, cx, cy, t, s) => fn(c, cx - x0, cy - (st.g - gr), t, s), z); return P; };
  const lock = (st, x0, gr) => {
    const z = st.zone; z._lock = { x: x0 + st.off, y: st.g - gr }; if (z._lockDraw) return; z._lockDraw = 1;
    z.draw = function (c, cam, g) { const L = this._lock; if (L) { cam.x = L.x + cam.x - Math.round(g.cam.x); cam.y = L.y + cam.y - Math.round(g.cam.y); g.cam.x = L.x; g.cam.y = L.y; } return Object.getPrototypeOf(this).draw.call(this, c, cam, g); };
  };
  const _strip = C.strip; C.strip = function () { const st = C.cur; if (st && st.c14) { const z = st.zone; if (st.decor) { z.decor = st.decor; st.decor = null; } z._lock = null; delete z.draw; z._lockDraw = 0; } return _strip.apply(this, arguments); };
  // the film's own opening line of a scene, run on a stage: what belongs to the film's camera and sound does nothing here
  const dress = (P, scene) => { ['bounds', 'music', 'tint', 'place', 'cut', 'camSet', 'camTo', 'frame', 'fork', 'fog', 'flash'].forEach(k => { P[k] = () => null; }); P.open = P.use = () => P.set; E14.pre[scene](P); };
  const ring = (scene, lo, hi) => ({ zone: 'dunes', ref: 900, lo: PX + lo, hi: PX + hi, build(S, g, st) {
    st.c14 = 1; st.decor = st.zone.decor; st.zone.decor = []; const im = MV.img(MV.srcOf('crater_ship'));
    S.addDraw(c => { R(c, '#05060c', 0, 0, SW.W, SW.H); if (im.complete && im.naturalWidth) { const ky = im.naturalHeight / SW.H, x0 = (im.naturalWidth - SW.W * ky) / 2; c.imageSmoothingEnabled = true; c.drawImage(im, x0, 0, SW.W * ky, SW.H * ky, 0, 0, SW.W, SW.H); c.imageSmoothingEnabled = false; } }, -90);
    dress(on(S, st, PX, GR), scene); lock(st, PX, GR); return {}; } });
  C.SETS.rim14a = ring('e14_e2_last', 24, 456); C.SETS.rim14b = ring('e14_h_answer', 104, 376);   // (the muster is the edge of the second ring)
  Object.assign(C.AT, { alone: ['rim14a', PX + AT.alone.kael], two: ['rim14b', PX + AT.two.kael] });
  // the muster round the ring: everybody but the three in the middle, in the film's order, stood back at its two edges
  // (a little into the dark, so the three in the middle read first)
  X14.muster = st => { const all = (E14.snap.sen || []).filter(a => !/^(kael|sen|itsuki)/.test(a.id)), L = all.filter(a => a.x < 250).sort((a, b) => a.x - b.x), Rr = all.filter(a => a.x >= 250).sort((a, b) => a.x - b.x);
    const put = (a, x) => { const e = X4.behind(st, X4.stand(st, a.id, PX + x, { sheet: a.sheet, face: x < 240 ? 1 : -1, pose: 'guard', dy: a.y < GR ? -9 : -3 })); e.alpha = 0.78; return e; };
    return L.map((a, i) => put(a, 14 + i * (84 / Math.max(1, L.length - 1)))).concat(Rr.map((a, i) => put(a, 382 + i * (84 / Math.max(1, Rr.length - 1))))); };

  // ---------------------------------------------------------------- jobs inside the film's own shots
  const say2 = (c, t, y, col, size, x) => MV.txt(c, t, x || 960, y, size || 40, col || '#ffffff');
  const over = (S, f) => { S.overs.push(f); return () => { const i = S.overs.indexOf(f); if (i >= 0) S.overs.splice(i, 1); }; };
  const tap = a => { if (!I.hit(a)) return false; I.consume(a); return true; };
  const prompt = function* (S, en, zh, ok, lim) { const off2 = over(S, c => say2(c, W(en, zh), 190, GOLD)); let r = 0; for (let i = 0; i < (lim || 1500) && !(r = ok()); i++) yield 1; off2(); return r; };
  E14.hand = function* (S, kael) { yield* prompt(S, 'K: take his hand', 'K：抓住他的手', () => tap('jump') || I.held('jump')); };
  E14.call = function* (S, kael) { yield* prompt(S, 'O: everybody. Now', 'O：所有人——一起', () => tap('awaken') || I.held('awaken')); };
  E14.pierce = function* (S, kael) { yield* prompt(S, 'W + U: Storm Pierce. Every layer\'s light', 'W + U：雷穿。每一层的光', () => I.held('up') && (tap('skill') || I.held('skill'))); };
  E14.stand = function* (S, kael) { yield* prompt(S, 'W: get up', 'W：站起来', () => I.held('up') || tap('up')); };
})();
