'use strict';
// Shattered Worlds — no Versus hero hits for next to nothing (the user, 2026-11-29: in tournaments some heroes "start
// out dealing almost no damage"; balance should not come from near-zero damage). The band pass of 2026-11-23
// (js/versus-balance.js, AP.TUNE in js/apex/apex-core.js) evened out heroes with a strong kit by cutting their damage
// AND their health: Itsuki's hits came out at 1-3 damage (1.1% of a foe's bar a hit, 41% of his hits 1 or 2), Rook,
// Corvin and Apis about the same, against a roster median of 3.4% a hit. Measured with tools/dmg-probe.js on a full
// Nightmare round robin. Solved with full round robins (Nightmare vs Nightmare, all 64 but itsuki2, both sides) and
// passes of the twelve against everyone: before, 1.1-1.8% a hit for the six lowest (Itsuki, Rook, Corvin, Apis, Fenn,
// Tessa) and win rates 36.5-63.5%; after, at least 2.1% a hit for every hero (1-2 damage hits: Itsuki 41% -> 9%,
// Corvin 46% -> 23%, Rook 37% -> 3%) and win rates 36.5-61.1%, the twelve at 45-60%.
//   LIFT[hero]  their Versus damage is multiplied by this (on top of SW.versusBalance.DMG), so every hit, the first
//               included, takes a clearly visible piece off (target: at least about 2.4% of the foe's bar a hit)
//   PRO[hero]   [from, k]: what keeps them in the band instead. Once the foe has taken `from` hits in the combo, each
//               further hit deals k of its damage: the opening hits are full, long strings and juggles less
//   HP[hero]    their Versus health is multiplied by this (on top of SW.versusBalance.HP)
//   SKILL[hero] their Versus skill hits (the energy hits outside the J string and the ultimate, as js/itsuki-tune.js
//               counts them) deal this much more (the user, 2026-11-29: "itsuki increase skill damage by 10%")
//   ALL_HP      every hero's Versus health is multiplied by this, the same for all of them, on top of HP (the user,
//               2026-11-29: "increase all hero health by 20%"); ultimates and heals scale with it, single hits do not
// Versus only: story duels (V.mode 'duel') keep their own tables. Itsuki · Awakened (itsuki2) only gets ALL_HP.
// SW.dmgFloor.on = false and then SW.dmgFloor.apply() turns it off.
(function () {
  const SW = window.SW, G = SW.game, V = SW.versus, P = SW.Player && SW.Player.prototype;
  if (!V || !P || !P.takeHit) return;
  const F = SW.dmgFloor = {
    on: true,
    LIFT: { itsuki: 3.5, rook: 2.75, corvin: 2.67, apis: 2, fenn: 1.5, tessa: 1.5, pell: 1.3, ashka: 1.3, elixa: 1.4, hex: 1.15, ume: 1.25, lux: 1.1 },
    PRO: { itsuki: [4, 0.6], rook: [4, 0.6], corvin: [4, 0.6], apis: [4, 0.6], tessa: [4, 0.6], fenn: [4, 0.61], pell: [4, 0.92], ashka: [4, 0.97] },
    HP: { itsuki: 0.68, rook: 0.77, corvin: 0.64, apis: 0.66, tessa: 0.83, elixa: 1.06, ume: 1.06 },
    SKILL: { itsuki: 1.1 },
    ALL_HP: 1.2
  };
  const isSkill = (atk, p) => !!(atk && atk.energy && p && p.state !== 'ult' && p.state !== 'attack' && p.state !== 'airatk');
  const inVs = g => F.on && (g || G).scene === 'vs' && V.mode !== 'duel' && V.f && V.f.length === 2;
  // the lift goes into the Versus damage table, which js/versus.js applies to the raw damage first: put on the final
  // number instead, a 1 would round back to 1 after the per-hero cuts. Itsuki's Versus cut (SW.itsukiTune.all) is folded
  // into the same table for that reason: the same 0.7, rounded once instead of twice
  F.apply = function () {
    const B = SW.versusBalance, IT = SW.itsukiTune; if (!B) return;
    if (!F.base) F.base = Object.assign({}, B.DMG);
    if (IT && F.itAll === undefined) F.itAll = IT.all;
    Object.keys(F.LIFT).forEach(h => {
      const fold = h === 'itsuki' && F.itAll !== undefined ? F.itAll : 1;
      B.DMG[h] = (F.base[h] || 1) * (F.on ? F.LIFT[h] * fold : 1);
    });
    if (IT && F.itAll !== undefined) IT.all = F.on && F.LIFT.itsuki ? 1 : F.itAll;
    if (B.apply) B.apply();
  };
  // after AP.TUNE has written the apex numbers into the table (js/apex/apex-core.js, on load)
  const go = () => setTimeout(F.apply, 0);
  if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
  // the combo scaling and the skill boost go on the final damage, outermost. Itsuki's skill hits still pass his 0.7 skill
  // cut further in (js/itsuki-tune.js), which rounds, so his boosted number is handed on unrounded: rounded once
  const _th = P.takeHit;
  P.takeHit = function (atk, g) {
    if (atk && atk.dmg > 0 && inVs(g || this.G)) {
      const a = V.f.find(f => f.p !== this), pr = a && F.PRO[a.hero], sk = a && F.SKILL[a.hero] && isSkill(atk, a.p) ? F.SKILL[a.hero] : 1;
      const k = (pr && this.state === 'hurt' && (this.juggle || 0) >= pr[0] && a.p.state !== 'ult' ? pr[1] : 1) * sk;
      if (k !== 1) {
        const d = atk.dmg * k, raw = sk !== 1 && a.hero === 'itsuki' && SW.itsukiTune && SW.itsukiTune.skill !== 1;
        return _th.apply(this, [Object.assign({}, atk, { dmg: raw ? d : Math.max(1, Math.round(d)) })].concat([].slice.call(arguments, 1)));
      }
    }
    return _th.apply(this, arguments);
  };
  // health
  const _hm = P.hpMax;
  P.hpMax = function () {
    const v = _hm.apply(this, arguments), h = G.state && G.state.hero;
    if (!(F.on && G.scene === 'vs' && V.mode !== 'duel' && h)) return v;
    const k = (F.HP[h] || 1) * (F.ALL_HP || 1);
    return k !== 1 ? Math.round(v * k) : v;
  };
})();
