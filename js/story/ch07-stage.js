'use strict';
// Shattered Worlds - the places of the film's seventh episode as places to play in (chapter 7), on the film's own set
// (MV.ep7 in js/film/ep07.js), and the small jobs of the chapter.
//   set: 'grove' (the old platform under the one tree; js/story/boss-sen.js)
//   inside the film's own shots: a quiet step over the glass (D), hit the post (U), hold the storm in while Sen counts
//   (A / D: keep it in the middle), all of it into one hand (hold U; twice: it will not stay, and then it does), go and
//   help (A), and then Nami, who needs none: J when he swings, U when he is close, J and S blow for blow; look up (W)
//   Storm Pierce (W + U) is born under this tree: until the story has taught it, W + U is the old up-angled dart.
(function () {
  const SW = window.SW, MV = window.MV, C = SW.ch2, X3 = SW.ch3, X4 = SW.ch4, X6 = SW.ch6, T = SW.tale, G = SW.game, art = SW.art, fx = SW.fx, I = SW.input, Y = SW.yard;
  if (!MV || !MV.ep7 || !C || !C.SETS || !X3 || !X4 || !X6 || !T.KINDS || !SW.film) return;
  const E7 = MV.ep7, W = Y.W, GOLD = '#ffe27a', clamp = SW.clamp, TREE = E7.TREE;
  const X7 = SW.ch7 = {};

  // ---------- the set ----------
  C.SETS.grove = { zone: 'metro', ref: TREE, lo: 344, hi: 806, tint: ['#1a0a2a', 0.1], build(S, g, st) {
    const z = st.zone; st.decor = z.decor; z.decor = z.decor.filter(d => !(d.kind === 'bones' && d.x - st.off > 260 && d.x - st.off < 900));   // (the station's old bones are not in these pictures)
    const h = E7.grove(S, { noLamp: true }); h.sh = E7.shaft(S); return h; } };
  Object.assign(C.AT, { sen: ['grove', 470], spar: ['grove', 458], spar2: ['grove', 520] });

  // ---------- Storm Pierce waits for chapter 7 ----------
  const locked = X7.locked = () => { const s = G.state; return !!(s && s.tale && s.hero === 'kael' && G.scene === 'play' && s.abilities && !s.abilities.storm_pierce && (s.tale.ch || 1) <= 7 && !(s.tale.done && s.tale.done[7])); };
  window.addEventListener('load', () => {
    const P = SW.Player && SW.Player.prototype, KP = SW.kaelPierce; if (!P || !KP || P._sp7) return; P._sp7 = 1;
    const us = P.useSkill; P.useSkill = function () { if (!KP.on || !locked()) return us.apply(this, arguments); KP.on = false; try { return us.apply(this, arguments); } finally { KP.on = true; } };
    const has = G.has; G.has = id => (id === 'storm_pierce' && locked() ? false : has(id));
  });

  // ---------------------------------------------------------------- jobs inside the film's own shots
  const say2 = (c, t, y, col, size, x) => MV.txt(c, t, x || 960, y, size || 40, col || '#ffffff');
  const over = (S, f) => { S.overs.push(f); return () => { const i = S.overs.indexOf(f); if (i >= 0) S.overs.splice(i, 1); }; };
  const tap = a => { if (!I.hit(a)) return false; I.consume(a); return true; };
  const bar = (c, k, col, lo, hi) => { const x = 960, y = 880, w = 520, h = 24; c.fillStyle = '#05080e'; c.fillRect(x - w / 2 - 8, y - h / 2 - 6, w + 16, h + 12); c.fillStyle = '#2a2430'; c.fillRect(x - w / 2, y - h / 2, w, h); if (lo != null) { c.fillStyle = '#3f5a3a'; c.fillRect(x - w / 2 + w * lo, y - h / 2, w * (hi - lo), h); } c.fillStyle = col || GOLD; c.fillRect(x - w / 2, y - h / 2, Math.round(w * clamp(k, 0, 1)), h); if (lo != null) { c.fillStyle = '#ffffff'; c.fillRect(x - w / 2 - 1 + w * lo, y - h / 2 - 5, 3, h + 10); c.fillRect(x - w / 2 - 1 + w * hi, y - h / 2 - 5, 3, h + 10); } };
  const prompt = function* (S, en, zh, ok, lim) { const off = over(S, c => say2(c, W(en, zh), 190, GOLD)); for (let i = 0; i < (lim || 1500) && !ok(); i++) yield 1; off(); };
  E7.creep = function* (S, kael, i) { yield* prompt(S, 'D: one step. Quietly', 'D：迈一步。轻一点', () => tap('right') || I.held('right')); };
  E7.aim = function* (S, kael) { yield* prompt(S, 'U: hit the post', 'U：打那根桩子', () => tap('skill')); };
  E7.help = function* (S, kael) { yield* prompt(S, 'A: go and help her', 'A：过去帮她', () => I.held('left')); S.pose(kael, 'walk'); for (let i = 0; i < 8; i++) { kael.x -= 0.8; yield 1; } S.pose(kael, 'idle'); };
  E7.look = function* (S, kael) { yield* prompt(S, 'W: look up', 'W：往上看', () => I.held('up')); };
  // hold it in while he counts; it does not want to be held: it pushes to one side, then the other, harder all the time
  E7.hold = function* (S, kael, sen) {
    const q = S.q7 = { n: 1, x: 0, v: 0, t: 0, slip: 0, push: 1, hold: 1 };
    const off = over(S, c => { say2(c, W('A / D: keep the storm in the middle', 'A / D：把雷稳在中间'), 190, GOLD); say2(c, '... ' + q.n, 300, '#ffffff', 72);
      const x = 960, y = 880, w = 620, h = 26, m = Math.abs(q.x); c.fillStyle = '#05080e'; c.fillRect(x - w / 2 - 8, y - h / 2 - 8, w + 16, h + 16); c.fillStyle = '#7a2a24'; c.fillRect(x - w / 2, y - h / 2, w, h); c.fillStyle = '#2a2430'; c.fillRect(x - w * 0.4, y - h / 2, w * 0.8, h); c.fillStyle = '#3f5a3a'; c.fillRect(x - w * 0.16, y - h / 2, w * 0.32, h);
      const X = x + q.x * w / 2, r = 20 + 4 * Math.sin(q.t * 0.6); c.fillStyle = m > 0.75 ? '#ff8a5a' : GOLD; c.fillRect(X - r / 2, y - r, r, r * 2); c.fillStyle = '#ffffff'; c.fillRect(X - 5, y - 10, 10, 20); });
    while (q.n < 13 && q.t < 3600) {
      q.t++; if (q.t % 58 === 1) q.push = -q.push * (0.75 + Math.random() * 0.5) / Math.max(0.5, Math.abs(q.push));
      const d = (I.held('right') ? 1 : 0) - (I.held('left') ? 1 : 0), auto = q.slip >= 3 || q.t > 2400, k = auto ? -Math.sign(q.x) : d;
      q.v += q.push * (0.0004 + q.n * 0.00004) + q.x * 0.0005 + k * 0.0016; q.v *= 0.965; q.x += q.v;
      if (q.t % 30 === 0) { q.n++; S.sfx('blip', 480 + q.n * 34); } kael.tremble = Math.abs(q.x) > 0.5 || q.n > 8 ? 1 : 0; if (q.t % 11 === 0) fx.spark(kael.x + ((q.t * 7) % 17) - 8 + q.x * 8, kael.y - 10 - (q.t * 5) % 24, GOLD, 2 + Math.round(Math.abs(q.x) * 5), 1.4);
      if (Math.abs(q.x) >= 1) { q.slip++; q.n = Math.max(1, q.n - 4); q.x = q.v = 0; S.sfx('zap'); fx.spark(kael.x, kael.y - 22, GOLD, 12, 2.4); S.shake(2, 6); S.emote(kael, 'sweat', 30); yield 24; }
      yield 1;
    } kael.tremble = 0; off(); S.q7 = null;
  };
  // ---- Nami at the head of the queue. The arrow stands over her (S.job7: js/story/guide-arrow.js)
  // a marker runs to the bright part of the bar; the key there. Too soon counts as a miss (so hammering the key does not do it)
  const timed = function* (S, en, zh, key, n, lo, hi, each) {
    const q = S.q7 = { t: 0, got: 0, bad: 0, n, lo, hi, key }, off = over(S, c => { const k = q.t / n; say2(c, W(en, zh), 190, GOLD); bar(c, k, q.bad ? '#ff8a5a' : k >= lo && k <= hi ? '#ffffff' : '#8fd8e8', lo, hi); });
    for (; q.t < n && !q.got; q.t++) { const k = q.t / n; if (each) each(k); if (tap(key)) { if (k < lo) q.bad = 1; else if (!q.bad && k <= hi) q.got = 1; } yield 1; } off(); S.q7 = null; return q.got;
  };
  const shove = function* (S, a, by, d) { S.pose(a, 'hurt'); S.sfx('hit'); S.shake(3, 8); fx.spark(a.x, a.y - 22, '#ffffff', 8, 2.4); S.emote(a, 'anger', 30); for (let i = 0; i < 10; i++) { a.x += d * 1.2; yield 1; } S.pose(a, 'idle'); yield 12; for (let i = 0; i < 10; i++) { a.x -= d * 1.2; yield 1; } };
  E7.parry = function* (S, nami, t2) {
    S.job7 = nami; nami.face = t2.x >= nami.x ? 1 : -1; S.frame([nami, t2], { frames: 18, zmax: 2.7 });
    for (let i = 0; i < 3; i++) { S.pose(t2, 'a1', 0); S.pose(nami, 'guard'); const ok = yield* timed(S, 'J when he swings: in the green', 'J：他挥拳时按，绿色那一段', 'attack', 84, 0.62 - i * 0.06, 0.9, k => { t2.tremble = k > 0.45 ? 1 : 0; }); t2.tremble = 0; if (ok) { S.sfx('perfect'); break; } if (i < 2) { S.pose(t2, 'a1', 1); S.sfx('swing'); yield* shove(S, nami, t2, -nami.face); S.pose(t2, 'guard'); yield 14; } } S.job7 = null;
  };
  E7.wave = function* (S, nami, t1) {
    S.job7 = nami; const x0 = t1.x, x1 = 234;
    for (let i = 0; i < 3; i++) {
      S.pose(t1, 'run'); t1.face = 1; S.pose(nami, 'cast', 0); const n = 78 + i * 16, ok = yield* timed(S, 'U when he is close: the water', 'U：等他跑近，放水', 'skill', n, 0.6 - i * 0.06, 0.96, k => { t1.x = x0 + (x1 - x0) * k; if (S.t % 6 === 0) S.pose(t1, 'run', (S.t / 6 | 0) % 8); });
      if (ok) { S.sfx('perfect'); break; } if (i < 2) { S.pose(t1, 'a1', 1); S.sfx('swing'); yield* shove(S, nami, t1, 1); S.pose(t1, 'walk'); for (let j = 0; j < 24; j++) { t1.x += (x0 - t1.x) * 0.16; yield 1; } t1.x = x0; }
    } t1.x = Math.min(t1.x, x1); S.job7 = null;
  };
  // blow for blow: hers with J, his with S
  E7.blows = function* (S, nami, enf) {
    S.job7 = nami; const mid = 211, gap = 22; S.pose(nami, 'dash'); S.pose(enf, 'dash'); S.sfx('dash'); const a0 = nami.x, b0 = enf.x; for (let i = 1; i <= 10; i++) { nami.x = a0 + (mid + gap - a0) * i / 10; enf.x = b0 + (mid - gap - b0) * i / 10; yield 1; } nami.face = -1; enf.face = 1; const AN = ['a1', 'a3', 'a2', 'a4']; let miss = 0;
    for (let i = 0; i < 6; i++) {
      const hers = i % 2 === 0, at = hers ? nami : enf, df = hers ? enf : nami, an = AN[i % 4]; S.pose(at, an, 0); S.pose(df, 'guard'); const ok = miss > 2 || (yield* timed(S, hers ? 'J: her blow' : 'S: block his', hers ? 'J：她出刀' : 'S：挡住他的', hers ? 'attack' : 'down', 50 - i * 2, 0.5, 0.92));
      S.pose(at, an, 1); S.sfx('swing'); fx.slash(df.x - at.face * 8, nami.y - 22, at.face, 1 + (i % 3), hers ? '#4fd0e0' : '#ffb070', 26); yield 2;
      if (ok) { fx.spark(df.x - at.face * 8, nami.y - 22, '#ffffff', 9, 2.8); S.sfx(hers ? 'heavy' : 'block'); S.shake(2, 6); S.freeze = 3; if (hers) { S.pose(enf, 'hurt'); enf.x -= 3; nami.x -= 3; } } else { miss++; if (!hers) { S.pose(nami, 'hurt'); S.sfx('hit'); nami.x += 3; enf.x += 3; } else S.sfx('block'); }
      yield 10; S.pose(at, an, 2); yield 5;
    }
    S.job7 = null; S.blast((nami.x + enf.x) / 2, nami.y - 22, '#ffffff', 34); S.pose(nami, 'guard'); S.pose(enf, 'guard'); const ax = nami.x, bx = enf.x; for (let i = 1; i <= 16; i++) { const t = 1 - Math.pow(1 - i / 16, 2); nami.x = ax + 22 * t; enf.x = bx - 22 * t; if (i % 4 === 0) { fx.dust(nami.x, nami.y, 1, -1); fx.dust(enf.x, enf.y, 1, 1); } yield 1; }
  };
  // all of it into one hand: the first time it will not stay; the second time it is the size of an apple, and it stays
  E7.gather = function* (S, kael, h, n) {
    if (n === 1) {
      const off = over(S, c => { say2(c, W('Hold U: all of it, into one hand', '按住 U：全部，放进一只手里'), 190, GOLD); bar(c, (h.k - 0.4) / 1.4, h.k > 1.2 ? '#ff8a5a' : GOLD); });
      for (let t = 0; t < 1400 && h.k < 1.8; t++) { if (I.held('skill') || t > 600) h.k = Math.min(1.8, h.k + 0.018); else h.k = Math.max(0.4, h.k - 0.005); kael.tremble = h.k > 1 ? 1 : 0; if (t % 14 === 0) S.sfx('blip', 300 + h.k * 500); yield 1; } off(); return;
    }
    const q = { ok: 0, pops: 0, t: 0 }, LO = 0.9, HI = 1.3, f = k => (k - 0.2) / 1.6;
    const off = over(S, c => { say2(c, W('U: feed it.  Let go: ease it.  Keep it the size of an apple', 'U：喂它。松开：让它缓一缓。保持苹果那么大'), 190, GOLD, 36); bar(c, f(h.k), h.k > HI ? '#ff8a5a' : h.k < LO ? '#9a9aa8' : '#fff0a8', f(LO), f(HI)); say2(c, q.ok > 20 ? W('...', '……') + ' ' + Math.round(q.ok / 150 * 100) + '%' : ' ', 950, '#ffffff', 30); });
    for (; q.t < 2600 && q.ok < 150; q.t++) {
      const auto = q.t > 1500 || q.pops >= 3, held = auto ? h.k < 1.08 : I.held('skill');
      h.k += held ? 0.011 : -0.0075; h.k += Math.sin(q.t * 0.13) * 0.002; if (h.k < 0.25) h.k = 0.25;
      if (h.k >= LO && h.k <= HI) q.ok++; else q.ok = Math.max(0, q.ok - 2);
      kael.tremble = h.k > HI ? 1 : 0; if (q.t % 16 === 0) S.sfx('blip', 260 + h.k * 300);
      if (h.k > 1.75) { q.pops++; h.k = 0.3; q.ok = 0; S.sfx('zap'); S.shake(3, 8); fx.spark(kael.x + kael.face * 6, kael.y - 20, GOLD, 16, 2.6); fx.ring(kael.x + kael.face * 6, kael.y - 20, GOLD, 3, 22, 12); S.emote(kael, 'sweat', 30); yield 26; }
      yield 1;
    } kael.tremble = 0; off(); S.tween(h, { k: 1.1 }, 20, 'out'); S.sfx('perfect'); yield 24;
  };
})();
