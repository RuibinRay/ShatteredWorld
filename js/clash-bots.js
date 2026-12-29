'use strict';
// Shattered Worlds — the bots know the four kinds of skill (js/clash.js), 2026-12-26. Each of the other fighter's skills is
// read once: GRAB is answered with POWER (or a jump out of the way), COUNTER with a GRAB, LONG RANGE with a COUNTER as the shot
// arrives, POWER with LONG RANGE while it winds up; and whoever sits in a guard within reach of a grab gets grabbed. How soon
// and how often is the bot's level (Easy, Normal, Hard, Nightmare). It is the same for every hero: only the skills count.
// The three ordinary levels used to throw nothing but U and I from a distance; now they save up for any of the five
// and let go when it reaches, so a grappler grabs and a shooter shoots (Nightmare's own routes already do).
// Loaded after js/clash.js. SW.clashBots.on = false: the bots play as before.
(function () {
  const SW = window.SW, CL = SW.clash, V = SW.versus, HC = SW.hardcore, D = SW.data, MD = SW.hardcoreMoves || {};
  if (!CL || !V || !HC || !HC.hitT) return;
  const abs = Math.abs, TK = ['U', 'u', 'I', 'i', 'O'], SLOT = ['u', 'su', 'i', 'si', 'wo'], KEY = [['skill'], ['skill', 'down'], ['special'], ['special', 'down'], ['awaken', 'up']], COST = [25, 50, 50, 100, 75];
  const BT = SW.clashBots = { on: true, WAIT: [20, 14, 9, 6], GO: [0.2, 0.36, 0.58, 0.75], GUARD: [0.25, 0.4, 0.55, 0.6], MIX: [0.45, 0.7, 0.9, 0], ANSWER: { G: 'P', C: 'G', R: 'C', P: 'R' }, seen: {} };
  const lvOf = f => (f.lv !== undefined ? f.lv : V.diff), READY = { idle: 1, run: 1, guard: 1, charge: 1 };
  // a grab cannot be guarded: the strongest bot's own tables should know (js/hardcore-skill.js)
  for (const id in CL.KIND) for (let n = 0; n < 5; n++) { const m = MD[id] && MD[id][TK[n]]; if (m && (CL.KIND[id][n] === 'G' || CL.throwOf(id, n))) { m.ub = true; m.blk = false; } }

  const idOf = (h, n) => { const H = D.heroes[h]; return n < 3 ? H.kit[n] : n === 3 ? ((SW.moves && SW.moves.BURST || {})[h] || {}).id : ((SW.signature && SW.signature.SIG || {})[h] || {}).id; };
  const costOf = (h, n) => { if (n === 3) return 100; if (n === 4) return (SW.signature && SW.signature.COST) || 75; const a = D.abilities[idOf(h, n)]; return a && a.cost !== undefined ? a.cost : COST[n]; };
  const kindNow = (f, n, o) => { const k = CL.kindOf(f.hero, n); return k === 'X' ? (o.sk && o.sk.kind !== '*' ? o.sk.kind : 'R') : k; };
  const ready = (f, n) => f.state.energy >= costOf(f.hero, n) && !((f.p.cd || {})[SLOT[n]] > 0);
  const lands = (f, n, dx) => { const m = MD[f.hero] && MD[f.hero][TK[n]]; return m ? HC.hitT(m, dx) : -1; };
  // the skill of kind k that lands from here within `most` frames, soonest first (a counter needs no reach)
  function find(f, o, k, dx, most) { let b = null; for (let n = 0; n < 5; n++) { if (kindNow(f, n, o) !== k || !ready(f, n)) continue; const t = k === 'C' || k === 'P' ? 0 : lands(f, n, dx); if (t < 0 || t > most) continue; if (!b || t < b.t || (t === b.t && Math.random() < 0.5)) b = { n, t }; } return b; }

  // what to save up for: grabs and power a little more than shots, the dear ones a little less
  const LIKE = { G: 1.5, P: 1.1, R: 0.9, C: 0.5, '*': 1 }, DEAR = [0.9, 1, 0.9, 0.6, 0.8];
  function wish(f, o) { let sum = 0; const c = []; for (let n = 0; n < 5; n++) { const m = MD[f.hero] && MD[f.hero][TK[n]]; if (!m || !m.g || !m.g.some(t => t >= 0 && t <= 34)) continue; const w = (LIKE[kindNow(f, n, o)] || 0) * DEAR[n]; c.push([n, w]); sum += w; } let r = Math.random() * sum; for (const [n, w] of c) { r -= w; if (r <= 0) return n; } return -1; }

  // keys: down for a few frames until the skill has started, facing the other first
  function press(f, o) {
    const w = f.clPress, p = f.p, now = f.inp.now, prev = f.inp.prev || {}, last = f.inp.lastHit, right = o.p.x > p.x, K = KEY[w.n]; for (const a in now) delete now[a];
    if (w.t++ > 12 || p.state === 'hurt' || p.dead || (w.t > 2 && f.sk && (p.t || 0) - f.sk.t0 <= 4 && f.sk.n === w.n)) { f.clPress = null; return; }
    if ((p.face > 0) !== right && w.t < 4) { now[right ? 'right' : 'left'] = true; return; }
    for (let i = 1; i < K.length; i++) now[K[i]] = true; if (!prev[K[0]]) { now[K[0]] = true; last[K[0]] = SW.frame; }
  }
  const go = (f, o, n, why) => { f.clPress = { n, t: 0 }; if (f.hc) { f.hc.r = null; f.hc.tk = null; if (f.hc.used) f.hc.used[TK[n]] = V.t; } BT.seen[why] = (BT.seen[why] || 0) + 1; press(f, o); };

  CL.think = function (f, o) {
    if (!BT.on || HC.test || !o || !o.p || o.p.dead || f.p.dead || CL.HERO[f.hero]) return;   // (the ones above the wheel go on as they always have)
    if (V.mode === 'train' && V.dummy !== 3) return;   // a training partner told to stand, to guard or to throw combos does just that; only the one that fights back thinks
    const p = f.p, q = o.p; if (f.clPress) return press(f, o);
    const free = READY[p.state] && p.onGround; if (!(free || (p.state === 'attack' && p.onGround && q.state === 'guard')) || f.stunT > 0 || q.state === 'hurt' || q.state === 'ult' || q.state === 'awaken' || o.heldBy) return;
    const L = Math.max(0, Math.min(3, lvOf(f) || 0)), dx = abs(q.x - p.x), dy = abs(q.y - p.y), s = o.sk, R = Math.random;
    // someone sitting in a guard (out of a string they are blocking, too)
    if (q.state === 'guard') { f.clG = (f.clG || 0) + 1; } else { f.clG = 0; f.clGd = 0; }
    if (f.clG > BT.WAIT[L] && !f.clGd && dy < 26 && !CL.HERO[o.hero] && !(o.thrownT !== undefined && V.t - o.thrownT < CL.GAP)) { const b = find(f, o, 'G', dx, 26); if (b) { f.clGd = 1; if (R() < BT.GUARD[L]) return go(f, o, b.n, 'guard'); } }
    if (!free) return;
    // what it wants to throw next from a distance: any of its five skills, not only U and I. It saves up for it, and lets go
    // when it reaches from where they stand
    const S = f.state, now0 = f.inp.now, pv = f.inp.prev || {}, own = now0.skill && !pv.skill ? 0 : now0.special && !pv.special ? 2 : -1;
    if (BT.MIX[L] && !(S.energy >= SW.game.enMax() * 0.6 && S.energy < SW.game.enMax()) && !now0.up && !now0.down) {
      let w = f.clWant; if (!w || V.t > w.until || V.t < w.t0) w = f.clWant = { n: R() < BT.MIX[L] ? wish(f, o) : -1, t0: V.t, until: V.t + 260 + R() * 200 };
      if (w.n >= 0) {
        const t = lands(f, w.n, dx); if (t >= 0 && t <= 34 && dy < 30 && ready(f, w.n) && R() < 0.3) { f.clWant = null; return go(f, o, w.n, 'mix'); }
        if (own >= 0 && own !== w.n) { delete now0.skill; delete now0.special; delete f.inp.lastHit.skill; delete f.inp.lastHit.special; }
      }
    }
    if (!s || CL.HERO[o.hero] || !CL.live(o)) { f.clPend = null; return; }
    if (f.clSeen !== s) { if ((q.t || 0) - s.t0 < BT.WAIT[L] && s.kind !== 'G') return; f.clSeen = s; f.clPend = R() < BT.GO[L] * (s.kind === 'G' ? 0.7 : 1) ? s : null; }
    if (f.clPend !== s) return; const a = BT.ANSWER[s.kind]; if (!a) return;
    if (s.kind === 'R') {   // turned as it arrives, not before
      const th = HC.threat(f, o); if (th.src !== 'shot' || th.t > 8) return; const b = find(f, o, 'C', dx, 0); f.clPend = null; if (b) go(f, o, b.n, 'turn'); return;
    }
    if (s.kind === 'G') {   // too heavy to lift, or simply not there
      if (dx > 130 || dy > 40) { f.clPend = null; return; } f.clPend = null; const b = find(f, o, 'P', dx, 0); if (b && R() < 0.75) return go(f, o, b.n, 'heavy');
      const now = f.inp.now, away = q.x > p.x ? 'left' : 'right'; for (const k in now) delete now[k]; now.jump = true; now[away] = true; f.inp.lastHit.jump = SW.frame; BT.seen.jump = (BT.seen.jump || 0) + 1; return;
    }
    const b = dy < 30 && find(f, o, a, dx, s.kind === 'C' ? 24 : 20); if (b) { f.clPend = null; go(f, o, b.n, s.kind === 'C' ? 'through' : 'break'); }
  };
})();
