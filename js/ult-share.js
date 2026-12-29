'use strict';
// Shattered Worlds — every ultimate is worth the same in Versus: 47% of the target's full health (the user, 2026-11-20:
// "all hero ult is 55% max health damage for all heros to be same in versus", then "change ult damage to 47% for all").
// Before this, the finishing blows of js/ult-grand.js and js/ult-cinema.js topped an ultimate up to 50%, Sen's Single
// Stroke (js/sen-stroke.js) took 77%, and a few ultimates dealt more than 50% on their own. Now, per ultimate:
//   cap      while a fighter's ultimate runs, the damage it does to the other fighter adds up, and no hit takes the total
//            past 47% of the target's full health (the hits after that still land, for 0)
//   top-up   when the ultimate ends, if it landed at all and the total is short of 47%, the rest is dealt at once
// A fully guarded ultimate (nothing landed) is not topped up. Story mode is not touched. Itsuki's included: the user
// asked for every hero. SW.ultShare.on = false gives back the old totals; SW.ultShare.SHARE is the share.
(function () {
  const SW = window.SW, G = SW.game, V = SW.versus, P = SW.Player && SW.Player.prototype, fx = SW.fx;
  if (!V || !P || !P.takeHit) return;
  const U = SW.ultShare = { on: true, SHARE: 0.47, log: [] };
  const live = () => U.on && G.scene === 'vs' && V.f && V.f.length === 2 && V.phase === 'fight';
  const other = f => V.f.find(x => x && x !== f);
  function maxHp(f) { const keep = G.state; G.state = f.state; try { return f.p.hpMax(); } finally { G.state = keep; } }
  // the ultimate a fighter is in now: a new one starts each time it enters 'ult' (Sen's re-enters it: same ultimate)
  function ultOf(a) {
    const p = a.p;
    if (p.state !== 'ult') return null;
    if (!a.u55 || a.u55.done || a.u55.p !== p) a.u55 = { dealt: 0, landed: false, done: false, t0: V.t, p };
    return a.u55;
  }
  // What an ultimate leaves behind (Fenn's wolf, Gale's twister, Apis's bees, the last blow of Hex) still counts toward its 47%
  // for a moment after it ends; what the fighter does after it is a new blow and counts in full. Until 2026-12-29 this went by the
  // clock alone: every hit of the second after an ultimate was taken for a leftover, so blows, skills and throws all did 0. Now
  // everything a fighter's ultimate makes carries its mark (fromUlt), and while such a thing moves, `now` says whose hits these are
  const LATE = 90;
  let now = null;
  function mark(a, o, u) {   // u: the ultimate that made it, 0: something else
    if (!o || o.fromUlt !== undefined) return;
    o.fromUlt = u;
    if (!u || typeof o.update !== 'function') return;
    const up = o.update;
    o.update = function () {
      const was = now, E = a.ents, S = a.shots, e = E.length, s = S.length;
      now = u;
      try { return up.apply(this, arguments); } finally {
        now = was;
        for (let i = e; i < E.length; i++) mark(a, E[i], u);   // what it makes in its turn is the ultimate's too
        for (let i = s; i < S.length; i++) mark(a, S[i], u);
      }
    };
  }
  // the ultimate this blow of fighter a's belongs to, or null. (It ends some moments before V.update below closes its record.)
  // Only in the round it was cast in (u.p): each round gives the fighter a new body, and V.t starts again at 0
  function partOf(a) {
    const u = ultOf(a) || a.u55;
    return u && u.p === a.p && (!u.done || (now === u && V.t - u.end < LATE)) ? u : null;
  }
  // Versus asks before it fills the bars of the one who is hit (js/versus.js)
  U.of = a => a.p.state === 'ult' || !!partOf(a);
  const _th = P.takeHit;
  P.takeHit = function (atk, g) {
    if (!live()) return _th.apply(this, arguments);
    const f = V.cur, a = f && other(f);
    if (!f || f.p !== this || !a) return _th.apply(this, arguments);
    const u = partOf(a);
    if (!u) return _th.apply(this, arguments);
    const cap = Math.round(maxHp(f) * U.SHARE), room = Math.max(0, cap - u.dealt), hp0 = f.state.hp;
    const a2 = atk && atk.dmg > room ? Object.assign({}, atk, { dmg: room }) : atk;
    const r = _th.call(this, a2, g);
    if (r === 'hit') { u.landed = true; u.dealt += Math.max(0, hp0 - f.state.hp); if (atk && atk.status && atk.status.burn) u.lit = true; }
    return r;
  };
  // when the ultimate is over: the rest of the 47%, if it landed
  const _vu = V.update;
  V.update = function () {
    const out = _vu.apply(this, arguments);
    if (!live()) return out;
    V.f.forEach(a => {
      if (a.u55 && a.u55.p !== a.p) a.u55 = null;   // left over from an earlier round (an ultimate cut off by the KO included): no cap, no burn cut, no top-up now
      if (a.p.state === 'ult') ultOf(a);
      const u = a.u55, f0 = other(a), made = u && !u.done ? u : 0;
      for (const o of a.ents) mark(a, o, made);
      for (const o of a.shots) mark(a, o, made);
      // a burn the ultimate set would go on taking health past its 47%: none while it runs, none from what it left behind
      if (u && f0 && (!u.done || u.lit) && f0.burnT > 0) f0.burnT = 0;
      if (u) u.lit = false;
      if (!u || u.done || a.p.state === 'ult') return;
      u.done = true; u.end = V.t;
      const f = other(a); if (!f || !u.landed || f.p.dead || f.state.hp <= 0) return;
      const cap = Math.round(maxHp(f) * U.SHARE), rest = cap - u.dealt;
      U.log.push({ hero: a.hero, dealt: Math.round(u.dealt), rest: Math.max(0, Math.round(rest)), cap });
      if (U.log.length > 60) U.log.shift();
      if (rest < 1) { u.dealt = Math.max(u.dealt, cap); return; }
      const keep = G.state; G.state = f.state;
      try {
        f.state.hp -= rest; u.dealt = cap; fx.text(f.p.x, f.p.y - 48, '-' + Math.round(rest), '#ffd24a'); fx.shake(4, 10);
        if (f.state.hp <= 0) { f.state.hp = 0; f.p.die(); }
      } finally { G.state = keep; }
    });
    return out;
  };
})();
