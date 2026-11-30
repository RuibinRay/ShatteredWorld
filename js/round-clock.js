'use strict';
// Shattered Worlds — the bots start every Versus round with a clean clock (2026-11-29, after the round 2/3 zero-damage fix
// in js/ult-share.js). V.t, the round clock, starts again at 0 each round, and each round gives a fighter a new body (f.p),
// but the fighter record f itself carries on through the match. The bots kept round-clock timestamps on f, so in round 2
// or 3 "V.t - then" came out negative and "until" lay far ahead:
//   f.hc (js/hardcore.js, js/hardcore-skill.js, the Hardcore and Nightmare bots)
//     gdec   the guard decision (miss / plain / perfect) for a swing: a stale one held for most of the next round
//     plan   the current attack plan, qsDue the "it waited too long, attack" moment, blockedT, rv (reversal roll),
//     zn     the zoning wait: no zoning skills until the clock passed it, used: which skill went out when (repeats
//            looked fresh or stale wrongly), whyT (the training viewer's caption)
//   f.nk (js/nightmare-kit.js)  last: the gap between two kit skills, rawT: the raw-ultimate wait
//   f.its2 (js/itsuki-v2-ult.js, the Itsuki · Awakened bot)  next: when it next picks a skill itself, last: per skill
// The first frame a fighter has a new body, these are cleared, as if the match had just begun. What the bots carry on
// purpose (their parameters f.hc.prm, counters) stays. SW.roundClock.on = false turns it off.
(function () {
  const SW = window.SW, V = SW && SW.versus;
  if (!V || !V.update) return;
  const RC = SW.roundClock = { on: true, n: 0 };
  const HC_T = ['gdec', 'plan', 'qsDue', 'blockedT', 'rv', 'zn', 'used', 'whyT'], NK_T = ['last', 'rawT'];
  function fresh(f) {
    const h = f.hc, n = f.nk, a = f.its2;
    if (h) HC_T.forEach(k => { delete h[k]; });
    if (n) NK_T.forEach(k => { delete n[k]; });
    if (a) { a.last = {}; delete a.next; a.pend = null; }
    RC.n++;
  }
  const _vu = V.update;
  V.update = function () {
    const out = _vu.apply(this, arguments);
    if (RC.on && V.f) V.f.forEach(f => { if (f && f.p && f.rcP !== f.p) { if (f.rcP) fresh(f); f.rcP = f.p; } });
    return out;
  };
})();
