'use strict';
// Shattered Worlds — Itsuki · Awakened's skills hit a third softer (the user, 2026-11-29: "reduce the damage of awakening
// itsuki skill by 33% he is too strong"). Every hit of his five combined-element skills (steam, fire tornado, thunder
// phoenix, swamp, gale: the hits js/itsuki-v2.js marks with `its2`) deals 0.67 of what it did, wherever he fights on the
// Versus engine. His J combo, throw and ultimate are not skills and are unchanged. Loaded after js/itsuki-v2-ult.js.
// SW.itsuki2Tune.skill = 1 gives the old damage back.
(function () {
  const SW = window.SW, V = SW.versus, P = SW.Player && SW.Player.prototype;
  if (!P || !P.takeHit || !V) return;
  const T = SW.itsuki2Tune = { skill: 0.67, hits: 0 };
  // by the time takeHit runs, js/versus.js has made the fighter being hit the current one: the attacker is the other
  const _th = P.takeHit;
  P.takeHit = function (atk, g) {
    const gg = g || this.G;
    if (T.skill !== 1 && atk && atk.its2 && atk.dmg > 0 && gg && gg.scene === 'vs' && V.f && V.f.length === 2) {
      const a = V.f.find(f => f.p !== this);
      if (a && a.hero === 'itsuki2') { T.hits++; return _th.apply(this, [Object.assign({}, atk, { dmg: Math.max(1, Math.round(atk.dmg * T.skill)) })].concat([].slice.call(arguments, 1))); }
    }
    return _th.apply(this, arguments);
  };
})();
