'use strict';
// tools/dmg-probe.js — how much each Versus hero's hits actually take off (not loaded by the game; needs tools/harness.js
// and tools/hardcore-train.js as HT). Every frame of a round it reads both fighters' health; a drop is damage dealt by
// the other fighter (hits, shots, burns, block chip and ultimate top-ups alike).
//   DP.run(pairs, early)   plays the pairs (Nightmare vs Nightmare); DP.rows: per hero the hits, the damage per hit, the
//                          share of the foe's bar taken in the first `early` frames (600 = 10 s), the share a combo's
//                          first hit takes, and the win rate. Used for js/dmg-floor.js:
//                          DP.run(NR.robin(BB.heroes())) with tools/nk-rank.js and tools/band-balance.js loaded
(function () {
  const SW = window.SW, G = SW.game, V = SW.versus, HT = window.HT;
  const later = fn => { const c = new MessageChannel(); c.port1.onmessage = () => fn(); c.port2.postMessage(0); };
  const DP = window.DP = { R: {}, busy: false, early: 600 };
  const rec = h => DP.R[h] || (DP.R[h] = { hero: h, n: 0, w: 0, hits: 0, dmg: 0, eHits: 0, eDmg: 0, eShare: 0, tiny: 0, sizes: [], pct: 0, oHits: 0, oPct: 0 });
  const _tick = G.tick;
  let on = false, prev = null, prevSt = null, fr = 0;
  G.tick = function () {
    const r = _tick.apply(this, arguments);
    if (on && V.f && V.f.length === 2) {
      fr++;
      const hp = V.f.map(f => f.state.hp);
      if (prev) for (let i = 0; i < 2; i++) {
        const d = prev[i] - hp[i];
        if (d > 0.5) {
          const f = V.f[i], a = V.f[1 - i], x = rec(a.hero);
          G.state = f.state; const mx = f.p.hpMax();
          x.hits++; x.dmg += d; x.pct += d / mx; if (x.sizes.length < 4000) x.sizes.push(d); if (d <= 2) x.tiny++;
          if (fr <= DP.early) { x.eHits++; x.eDmg += d; x.eShare += d / mx; }
          if (prevSt && prevSt[i] !== 'hurt' && prevSt[i] !== 'guard') { x.oHits++; x.oPct += d / mx; }   // an opening hit
        }
      }
      prev = hp; prevSt = V.f.map(f => f.p.state);
    }
    return r;
  };
  DP.round = function (a, b) {
    on = true; prev = null; prevSt = null; fr = 0;
    const x = HT.round(a, b, 3, 3, 5400); on = false;
    if (!x) return;
    const ra = rec(a), rb = rec(b); ra.n++; rb.n++;
    if (x.w === 0) ra.w++; else if (x.w === 1) rb.w++; else { ra.w += 0.5; rb.w += 0.5; }
  };
  DP.run = function (pairs, early) {
    DP.R = {}; DP.busy = true; DP.early = early || 600; DP.q = pairs.slice(); DP.t0 = performance.now();
    if (SW.hardcore && SW.hardcore.MIR) SW.hardcore.MIR.boss = {};
    const step = () => {
      const t = performance.now();
      while (DP.q.length && performance.now() - t < 1500) { const [a, b] = DP.q.shift(); DP.round(a, b); }
      if (DP.q.length) later(step); else { DP.busy = false; DP.ms = performance.now() - DP.t0; DP.rows = DP.table(); }
    };
    later(step);
  };
  const med = s => { const v = s.slice().sort((p, q) => p - q); return v.length ? v[v.length >> 1] : 0; };
  DP.table = () => Object.values(DP.R).map(x => ({
    hero: x.hero, n: x.n, win: Math.round(1000 * x.w / Math.max(1, x.n)) / 10,
    perHit: Math.round(10 * x.dmg / Math.max(1, x.hits)) / 10, med: med(x.sizes),
    pctHit: Math.round(1000 * x.pct / Math.max(1, x.hits)) / 10,          // % of the foe's full bar per hit
    tiny: Math.round(100 * x.tiny / Math.max(1, x.hits)),                  // % of hits that took 1-2 off
    early: Math.round(100 * x.eShare / Math.max(1, x.n)),                  // % of the foe's bar in the first 10 s
    eHit: Math.round(10 * x.eDmg / Math.max(1, x.eHits)) / 10,
    open: Math.round(1000 * x.oPct / Math.max(1, x.oHits)) / 10                 // % of the foe's bar for a combo's first hit
  })).sort((p, q) => p.pctHit - q.pctHit);
})();
