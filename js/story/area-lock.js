'use strict';
// Shattered Worlds - story mode: nobody leaves a chapter's area before its mission is done.
// tale-core.js holds the edges of an area (z.exits). This file holds the rest:
//   - every way out that is used with E (lifts, doors, hatches, skiffs, ziplines) is shut while a chapter runs. Only the
//     story itself takes Kael to another area, and only to the one its next step is played in
//   - chapter 1's yard ends where the film's yard ends, on both sides (the later chapters' sets have their own edges)
//   - a game saved outside the area (it could happen in chapter 1) is taken back to the step it was at
// After the last chapter the world is open again. Versus and the other modes are not touched.
// Loaded after the chapters.
(function () {
  const SW = window.SW, G = SW.game, T = SW.tale, Y = SW.yard;
  if (!T || !T.beat || !T.chapters || !G.gotoZone) return;
  const led = () => !!(T.on() && T.chap() && T.beat());
  const goes = e => e.use && /gotoZone/.test(String(e.use));

  // ---------- the ways out ----------
  const _can = SW.Thing.prototype.canInteract;
  SW.Thing.prototype.canInteract = function () { return led() && goes(this) ? false : _can.apply(this, arguments); };
  // (and whatever else asks for another area: only the step's own is given)
  const _goto = G.gotoZone;
  G.gotoZone = function (id) {
    if (led() && G.zone && (id === G.zone.id || id !== T.beat().zone)) return;
    return _goto.apply(this, arguments);
  };

  // ---------- chapter 1 ----------
  // its played steps belong to the yard, wherever the save was made
  const c1 = T.chapters[1], LO = 300, HI = 1690;
  if (c1 && Y) c1.beats.forEach(b => { if (!b.zone && b.kind !== 'card' && b.kind !== 'film' && b.kind !== 'end') b.zone = 'yard'; });
  function hold(z) {
    const p = G.player; if (!p || !z._film || !z._film.y || T.ov) return;
    const lo = Y.X(LO), hi = Y.X(HI);
    if (p.x < lo - 60 || p.x > hi + 60) Y.place(p.x < lo ? LO + 60 : HI - 60);
    else if (p.x < lo) { p.x = lo; p.vx = Math.max(0, p.vx); } else if (p.x > hi) { p.x = hi; p.vx = Math.min(0, p.vx); }
    for (const e of z.ents) if (e.def && !e.dead && e.team === 'enemy') { if (e.x < lo) e.x = lo; else if (e.x > hi) e.x = hi; }   // (the rats stay in reach)
  }
  const _zu = SW.Zone.prototype.update;
  SW.Zone.prototype.update = function () {
    const out = _zu.apply(this, arguments);
    if (Y && this === G.zone && this.id === 'yard' && G.scene === 'play' && led() && G.state.tale.ch === 1) hold(this);
    return out;
  };
  T.led = led;
})();
