'use strict';
// Shattered Worlds - the places of the film's tenth episode as places to play in (chapter 10), on the film's own sets
// (MV.ep10 in js/film/ep10.js), and the small jobs inside the film's own shots.
//   sets: 'square' (the Deepline square by the water station, with the old iron pipes over it), 'station' (the Skylift's
//   bottom station and the night cage)
//   jobs: the bottle (J), get up (W), Storm Pierce for Nyra to hear (W + U), the kid who did not blink (js/story/ch10-rue.js), a hand for Isolde (J),
//   out from behind the cage (J), shout up the shaft (J)
// The duel with Isolde and the run for the cage are in js/story/boss-isolde.js.
(function () {
  const SW = window.SW, MV = window.MV, C = SW.ch2, X3 = SW.ch3, X4 = SW.ch4, X6 = SW.ch6, T = SW.tale, G = SW.game, art = SW.art, fx = SW.fx, I = SW.input, Y = SW.yard;
  if (!MV || !MV.ep10 || !C || !C.SETS || !X3 || !X4 || !X6 || !T.KINDS || !SW.film) return;
  const E10 = MV.ep10, W = Y.W, GOLD = '#ffe27a', R = art.rect, sfx = (n, a) => SW.audio.sfx(n, a);
  const X10 = SW.ch10 = { PIPE: 92, P0: 262, P1: 612 };   // the pipe: how high over the floor, and from where to where (map x)

  // ---------- the sets ----------
  // the film opens the slums at the map's own origin; a stage has its own: off() is the difference
  const off = () => MV.zoneSet('slums').off;
  C.SETS.square = { zone: 'slums', get ref() { return 300 - off(); }, get lo() { return 268 - off(); }, get hi() { return 602 - off(); }, build(S, g, st) {
    const o = st.off; E10.lift(S, 0.14, [300 - o, 520 - o], g); E10.square(S, 'day', -o);
    // the old pipes of the water station, iron, big as tree trunks, across the roof of the square
    S.addDraw((c, cx, cy, t) => { const y = Math.round(g - X10.PIPE - cy), x0 = Math.round(X10.P0 - o - cx), w = X10.P1 - X10.P0; R(c, '#1a1210', x0, y - 5, w, 11); R(c, '#6a4a34', x0, y - 4, w, 9); R(c, '#9a7250', x0, y - 4, w, 2); R(c, '#3a281c', x0, y + 3, w, 2);
      for (let x = 10; x < w; x += 58) { R(c, '#1a1210', x0 + x, y - 6, 7, 13); R(c, '#7a5a40', x0 + x + 1, y - 5, 5, 11); R(c, '#2a1c14', x0 + x + 3, y - 30, 1, 24); } if ((t >> 4) % 5 === 0) R(c, '#7fd4ff', x0 + 96 + ((t >> 6) % 3) * 110, y + 6 + (t % 16), 1, 2); }, -1.9);
    return {}; } };
  C.SETS.station = { zone: 'enginecore', ref: 480, lo: 300, hi: 610, tint: ['#1a0804', 0.22], build(S, g, st) { const cage = { y: g, off: 0, lamp: 1 }; E10.stationSet(S, g, cage);
    // the film's station has no Engine wheel turning behind it: the area's own is not drawn while the set stands
    st.hid = st.zone.ents.filter(e => e && e.constructor && e.constructor.name === 'EngineWheel' && !e._d10); st.hid.forEach(e => { e._d10 = e.draw; e.draw = function () { }; });
    return { cage }; } };
  const _strip = C.strip; C.strip = function () { const st = C.cur; if (st && st.hid) { st.hid.forEach(e => { e.draw = e._d10; delete e._d10; }); st.hid = null; } return _strip.apply(this, arguments); };
  Object.assign(C.AT, { isolde: { 0: 'square', get 1() { return 418 - off(); } }, runs: ['station', 500] });

  // ---------------------------------------------------------------- jobs inside the film's own shots
  const say2 = (c, t, y, col, size, x) => MV.txt(c, t, x || 960, y, size || 40, col || '#ffffff');
  const over = (S, f) => { S.overs.push(f); return () => { const i = S.overs.indexOf(f); if (i >= 0) S.overs.splice(i, 1); }; };
  const tap = a => { if (!I.hit(a)) return false; I.consume(a); return true; };
  const prompt = function* (S, en, zh, ok, lim, strip) { const off2 = over(S, c => { if (strip) { c.fillStyle = 'rgba(5,6,12,0.92)'; c.fillRect(0, 172, 1920, 84); } say2(c, W(en, zh), 190, GOLD); }); for (let i = 0; i < (lim || 1500) && !ok(); i++) yield 1; off2(); };
  E10.cup = function* (S, kael) { yield* prompt(S, 'J: lift your bottle to it', 'J：举起瓶子', () => tap('attack')); };
  E10.wake = function* (S, kael) { yield* prompt(S, 'W: get up. Slowly', 'W：起来。慢一点', () => I.held('up') || tap('up')); };
  E10.pierce = function* (S, kael) { yield* prompt(S, 'W + U: Storm Pierce. Once', 'W + U：雷穿。就一次', () => (I.held('up') && (tap('skill') || I.held('skill')))); };
  E10.hand = function* (S, kael) { yield* prompt(S, 'J: give her a hand up', 'J：伸手拉她起来', () => tap('attack')); };
  E10.step = function* (S, kael) { yield* prompt(S, 'J: step out from behind the cage', 'J：从笼子后面走出来', () => tap('attack'), 0, true); };   // (the strip: the station's sign is right behind the words)
  E10.shout = function* (S, kael) { yield* prompt(S, 'J: shout up the shaft', 'J：冲着井道喊', () => tap('attack')); };
})();
