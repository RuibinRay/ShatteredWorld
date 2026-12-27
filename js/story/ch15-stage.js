'use strict';
// Shattered Worlds - the Crater of the film's last episode as a place to play in (chapter 15), on the film's own set
// (MV.ep15 in js/film/ep15.js), and the small jobs inside the film's own shots.
//   set: 'rim15' (the painting of the crown-ship over the Crater, the film's floor and banners: MV.ep15.ring)
//   The fights themselves are in js/story/boss-vael.js.
//   jobs: get up first (W), the old man's hand again (K), the Storm Pierce on the last note (W + U), an open hand (K)
(function () {
  const SW = window.SW, MV = window.MV, C = SW.ch2, X3 = SW.ch3, X4 = SW.ch4, X6 = SW.ch6, T = SW.tale, G = SW.game, art = SW.art, I = SW.input, Y = SW.yard;
  if (!MV || !MV.ep15 || !MV.ep15.ring || !C || !C.SETS || !X3 || !X4 || !X6 || !T.KINDS || !SW.film) return;
  const E15 = MV.ep15, W = Y.W, GOLD = '#ffe27a', R = art.rect, PX = 700, GR = 224;   // PX: where the painting stands on the Ash Road's floor
  const X15 = SW.ch15 = { PX, GR };

  // ---------- the painting stood on the area's floor (as chapters 4 and 11 to 14 do it) ----------
  const on = (S, st, x0, gr) => { const P = Object.create(S); P.set = { ground: gr, floor: () => gr }; P.gy = () => gr;
    P.addDraw = (fn, z) => S.addDraw((c, cx, cy, t, s) => fn(c, cx - x0, cy - (st.g - gr), t, s), z); return P; };
  const lock = (st, x0, gr) => {
    const z = st.zone; z._lock = { x: x0 + st.off, y: st.g - gr }; if (z._lockDraw) return; z._lockDraw = 1;
    z.draw = function (c, cam, g) { const L = this._lock; if (L) { cam.x = L.x + cam.x - Math.round(g.cam.x); cam.y = L.y + cam.y - Math.round(g.cam.y); g.cam.x = L.x; g.cam.y = L.y; } return Object.getPrototypeOf(this).draw.call(this, c, cam, g); };
  };
  const _strip = C.strip; C.strip = function () { const st = C.cur; if (st && st.c15) { const z = st.zone; if (st.decor) { z.decor = st.decor; st.decor = null; } z._lock = null; delete z.draw; z._lockDraw = 0; } return _strip.apply(this, arguments); };
  const ring = (lo, hi) => ({ zone: 'dunes', ref: 900, lo: PX + lo, hi: PX + hi, build(S, g, st) {
    st.c15 = 1; st.decor = st.zone.decor; st.zone.decor = []; const im = MV.img(MV.srcOf('crater_ship'));
    S.addDraw(c => { R(c, '#05060c', 0, 0, SW.W, SW.H); if (im.complete && im.naturalWidth) { const ky = im.naturalHeight / SW.H, x0 = (im.naturalWidth - SW.W * ky) / 2; c.imageSmoothingEnabled = true; c.drawImage(im, x0, 0, SW.W * ky, SW.H * ky, 0, 0, SW.W, SW.H); c.imageSmoothingEnabled = false; } }, -90);
    E15.ring(on(S, st, PX, GR)); lock(st, PX, GR); return {}; } });
  C.SETS.rim15 = ring(24, 456); C.SETS.rim15b = ring(124, 456);   // (in the second, the line of heroes stands at the left edge)
  Object.assign(C.AT, { legion: ['rim15', PX + 150], vael: ['rim15b', PX + 220], three: ['rim15b', PX + 220] });
  // the line of them, stood back at the left edge, a little into the dark
  X15.line = (st, ids) => { const out = {}; ids.forEach((id, i) => { const e = X4.behind(st, X4.stand(st, id, PX + 14 + i * (96 / Math.max(1, ids.length - 1)), { face: 1, pose: 'guard', dy: i % 2 ? -8 : -3 })); e.alpha = 0.8; e.x0 = e.x; out[id] = e; }); return out; };

  // ---------------------------------------------------------------- jobs inside the film's own shots
  const say2 = (c, t, y, col, size, x) => MV.txt(c, t, x || 960, y, size || 40, col || '#ffffff');
  const over = (S, f) => { S.overs.push(f); return () => { const i = S.overs.indexOf(f); if (i >= 0) S.overs.splice(i, 1); }; };
  const tap = a => { if (!I.hit(a)) return false; I.consume(a); return true; };
  const prompt = function* (S, en, zh, ok, lim) { const off2 = over(S, c => say2(c, W(en, zh), 190, GOLD)); let r = 0; for (let i = 0; i < (lim || 1500) && !(r = ok()); i++) yield 1; off2(); return r; };
  E15.up = function* (S, kael) { yield* prompt(S, 'W: get up. First', 'W：站起来。第一个', () => I.held('up') || tap('up')); };
  E15.hand = function* (S, kael) { yield* prompt(S, 'K: the old man\'s hand, again', 'K：又是老头子的手', () => tap('jump') || I.held('jump')); };
  E15.pierce = function* (S, kael) { yield* prompt(S, 'W + U: Storm Pierce. On the last note', 'W + U：雷穿。跟着最后一个音', () => I.held('up') && (tap('skill') || I.held('skill'))); };
  E15.offer = function* (S, kael) { yield* prompt(S, 'K: hold out your hand', 'K：把手伸出去', () => tap('jump') || I.held('jump')); };
})();
