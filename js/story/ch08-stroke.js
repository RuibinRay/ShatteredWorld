'use strict';
// Shattered Worlds - chapter 8, the third bout: Sen against Brakk, the blossom and the mountain, played (the user,
// 2026-12-27: "Play the other heroes"). It is the one bout that is not a fight: his sword stays down. He lets the stones come
// down where he was and the broken floor go by under him, and when the stone dragon comes he stands still, and there is
// one stroke. When it lands the film goes on from the silence after it (e8_i_bout3_end).
//   SW.ch8.stroke(done)   A D walk, K jump, L dash (nothing touches him in it), J the stroke: only when the ring closes.
//     Four petals (one more after every fall); when the last one falls the stretch he was on starts again. A stroke too soon or too late: the dragon
//     comes again, and the ring stays open longer each time. Esc pauses (and lets the bout be skipped).
//     It has its own small screen (T.ov), so no area is needed under it.
// Loaded after js/story/ch08-stage.js and js/story/hero-part.js, before js/story/ch08.js.
(function () {
  const SW = window.SW, MV = window.MV, G = SW.game, T = SW.tale, D = SW.data, art = SW.art, I = SW.input, Y = SW.yard, X8 = SW.ch8, BD = SW.brakkDragon, SI = SW.senInk;
  if (!X8 || !T || !T.openOv || !T.OV || !MV || !Y) return;
  const W = 480, H = 270, Z = 1.5, VW = W / Z, GY = 150, L = Y.W, R = art.rect, PINK = '#ffa0c0', GOLD = '#ffe27a', STONE = '#8a7756', AMBER = '#ff9a3c', clamp = SW.clamp, rnd = (a, b) => a + Math.random() * (b - a);
  const txt = (c, s, x, y, col, o) => SW.text(c, s, x, y, col, Object.assign({ raw: true }, o)), sfx = n => { try { SW.audio.sfx(n); } catch (e) { /* no sound */ } };
  const PETALS = 4, BX = 262, FLY = 46, TELL = 26, LEGS = [0, 520, 960], DRAGON = 1480, RUN = 104;   // where a stretch begins; the dragon's run (frames)
  // what the mountain does, and when: a stone lands FLY frames later, a wave leaves his feet TELL frames later
  const PLAN = [[70, 'stone'], [150, 'stone'], [225, 'stone'], [300, 'stone'], [322, 'stone'], [395, 'stone'], [417, 'stone'],
    [560, 'wave'], [650, 'wave'], [730, 'wave'], [768, 'wave'], [850, 'wave'], [888, 'wave'],
    [1000, 'stone'], [1030, 'wave'], [1110, 'stone'], [1132, 'stone'], [1190, 'wave'], [1228, 'wave'], [1300, 'stone'], [1322, 'wave'], [1390, 'stone']];
  const SAY = [[20, 'nami', 'He has not even lifted his sword.', '他连刀都没抬。'], [290, 'kael', 'Hit him back! What are you waiting for?', '还手啊！你等什么呢？'], [530, 'nami', 'Here comes the floor.', '整片地都过来了。'],
    [975, 'nami', 'He is not running. He is choosing where to stand.', '他不是在躲。他在挑站的地方。'], [DRAGON + 6, 'nami', 'Watch his hand.', '看他的手。']];

  X8.stroke = function (done) {
    const o = { kind: 'stroke8', done, k: 0, x: 96, y: 0, vy: 0, face: 1, walk: 0, dash: 0, cd: 0, inv: 0, lost: 0, st: [], wv: [], pt: [], pose: 0, bz: 0, ban: 'guard', say: null, shake: 0, white: 14, falls: 0, miss: 0, dr: null, cut: 0, early: 0, stop: false };
    T.openOv(o); try { SW.audio.music('battle'); } catch (e) { /* no sound */ }
  };
  // how long the ring stands open for him (frames): longer after every miss
  const full = o => PETALS + Math.min(4, o.falls - o.miss);   // a petal more after every fall
  const open = o => 15 + Math.min(24, o.miss * 6);

  const chip = (o, x, y, n, cols, sp) => { for (let i = 0; i < n; i++) o.pt.push({ x: x + rnd(-6, 6), y: y - rnd(0, 6), vx: rnd(-sp, sp), vy: -rnd(0.4, sp * 1.3), g: 0.16, n: 26 + (i % 3) * 6, col: cols[i % cols.length], s: 1 + (i % 3 === 0 ? 1 : 0) }); };
  const petals = (o, x, y, n, sp) => { for (let i = 0; i < n; i++) o.pt.push({ petal: 1, a: rnd(0, 6), x: x + rnd(-10, 10), y: y + rnd(-16, 6), vx: rnd(-sp, sp), vy: rnd(-sp, sp * 0.3), g: 0.02, n: 60 + (i % 4) * 12, col: PINK, s: 3 }); };
  function hit(o, from) {
    if (o.inv > 0 || o.dash > 0) return;
    o.lost++; o.inv = 70; o.shake = 12; sfx('hit'); petals(o, o.x, GY - 24 - o.y, 7, 2); o.vx = from < o.x ? 2.6 : -2.6; o.knock = 12;
    if (o.lost >= full(o)) again(o, LEGS.filter(l => l <= o.k).pop() || 0, ['nami', 'On your feet. Again.', '站起来。再来。']);
  }
  function again(o, k, l) { o.falls++; o.lost = 0; o.st = []; o.wv = []; o.dr = null; o.inv = 90; o.white = 18; o.k = k; o.x = 96; o.y = 0; o.vy = 0; o.knock = 0; o.dash = 0; o.pose = 0; o.ban = 'guard'; o.say = { who: l[0], s: L(l[1], l[2]), n: 130 }; }

  function update(o) {
    I.keys.length = 0;
    if (o.t > 20 && I.hit('pause') && !o.cut) { o.stop = !o.stop; sfx(o.stop ? 'select' : 'back'); return; }
    if (o.stop) { if (I.ok()) { o.stop = false; sfx('back'); } else if (I.hit('skill')) { sfx('back'); T.closeOv(); } return; }
    ['inv', 'cd', 'shake', 'white', 'early'].forEach(q => { if (o[q] > 0) o[q]--; });
    if (o.say && --o.say.n <= 0) o.say = null;
    o.pt.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += p.g; if (p.petal) { p.a += 0.08; p.vx += Math.sin(p.a) * 0.04; p.vy = Math.min(p.vy, 0.7); } else if (p.y > GY) { p.y = GY; p.vx *= 0.5; p.vy *= -0.3; } p.n--; }); o.pt = o.pt.filter(p => p.n > 0);
    if (o.cut) { cutting(o); return; }
    o.k++; const k = o.k; SAY.forEach(l => { if (l[0] === k) o.say = { who: l[1], s: L(l[2], l[3]), n: 150 }; });
    const still = k >= DRAGON;   // he has chosen his place: from here on he does not move
    // ---- Sen
    const dir = still ? 0 : (I.held('right') ? 1 : 0) - (I.held('left') ? 1 : 0); let vx = dir * 1.9;
    if (still && !o.dr && Math.abs(o.x - 96) > 1) vx = clamp(96 - o.x, -1.6, 1.6);
    if (o.knock > 0) { o.knock--; vx = o.vx; }
    else if (o.dash > 0) { o.dash--; vx = o.dd * 4.4; if (o.dash % 3 === 0) petals(o, o.x, GY - 20 - o.y, 1, 0.6); }
    else if (!still && o.cd <= 0 && I.hit('dash')) { o.dash = 13; o.cd = 46; o.dd = dir || -1; sfx('dash'); }
    if (!still && o.y <= 0 && o.vy === 0 && I.hit('jump')) { o.vy = 4.5; sfx('jump'); }
    if (o.y > 0 || o.vy > 0) { o.y += o.vy; o.vy -= 0.26; if (o.y <= 0) { o.y = 0; o.vy = 0; sfx('land'); } }
    o.x = clamp(o.x + vx, 16, 206); o.walk = dir && !o.y ? o.walk + 1 : 0; o.mv = Math.abs(vx) > 0.2 && !o.knock ? Math.sign(vx) : 0;
    if (!still && I.hit('attack')) o.early = 46;
    // ---- the mountain
    if (o.pose > 0 && --o.pose === 0) o.ban = 'guard';
    PLAN.forEach(p => { if (p[0] !== k) return;
      if (p[1] === 'stone') { o.ban = 'a4'; o.pose = 24; sfx('charge'); o.st.push({ x0: BX - 14, x1: clamp(o.x + (o.mv || 0) * 24, 22, 200), t: 0 }); }
      else { o.ban = 'special'; o.pose = TELL + 16; o.stamp = TELL; sfx('charge'); } });
    if (o.stamp > 0 && --o.stamp === 0) { o.wv.push({ x: BX - 22, t: 0, f: [] }); o.shake = 9; sfx('heavy'); chip(o, BX - 18, GY, 8, [STONE, AMBER], 2); }
    o.st.forEach(s => { if (++s.t === FLY) { sfx('explode'); o.shake = 8; chip(o, s.x1, GY, 14, [STONE, '#d6c49c', AMBER], 2.6); if (Math.abs(o.x - s.x1) < 19 && o.y < 26) hit(o, s.x1); } }); o.st = o.st.filter(s => s.t < FLY + 50);
    o.wv.forEach(w => { w.t++; w.x -= 2.9; if (w.t % 3 === 0) w.f.push({ x: w.x, t: 0, h: 18 + (w.t % 9) }); w.f.forEach(q => q.t++); w.f = w.f.filter(q => q.t < 17); if (Math.abs(o.x - w.x) < 9 && o.y < 17) hit(o, w.x); }); o.wv = o.wv.filter(w => w.x > -30);
    // ---- the dragon: it breaks out of the floor behind the mountain's fist and comes
    if (k === DRAGON + 40) { o.ban = 'special'; o.pose = 9999; o.shake = 60; sfx('roar'); }
    if (k > DRAGON + 40 && k < DRAGON + 100 && k % 8 === 0) { chip(o, BX - 26, GY, 5, [STONE, AMBER], 2.4); if (k % 16 === 0) sfx('heavy'); }
    if (k === DRAGON + 100) { o.dr = { t: 0 }; sfx('explode'); o.shake = 16; chip(o, BX - 26, GY, 24, [STONE, '#d6c49c', AMBER], 3.4); }
    if (o.dr) {
      const d = o.dr, left = RUN - ++d.t; if (d.t % 5 === 0) chip(o, head(d).x + 24, GY, 3, [STONE, '#5e4e36'], 1.8); if (d.t % 14 === 0) { sfx('move'); o.shake = Math.max(o.shake, 4); }
      if (I.hit('attack')) {
        if (left <= open(o) && !d.soon) { o.cut = 1; o.pt = []; o.st = []; o.wv = []; o.say = null; o.shake = 0; sfx('swing'); sfx('perfect'); return; }
        if (left < 66 && !d.soon && o.miss < 4) { d.soon = 1; sfx('back'); }   // he has started it: he cannot take it back
        else if (left >= 66) o.early = 30;
      }
      if (left <= -4) { const soon = d.soon; o.miss++; sfx('hit'); sfx('explode'); petals(o, o.x, GY - 24, 16, 2.6); again(o, DRAGON + 30, ['nami', soon ? 'Too soon. Let it come.' : 'Too late. When the ring closes.', soon ? '早了。让它过来。' : '晚了。圈合上的那一下。']); }
    }
  }
  // where the head is: up out of the floor first, then low and faster and faster
  const head = d => { const u = clamp(d.t / RUN, 0, 1.06), up = clamp(d.t / 26, 0, 1); return { x: BX - 20 - (BX - 20 - 128) * Math.pow(u, 1.7), y: GY + 26 - 66 * Math.sin(up * Math.PI / 2) + 16 * clamp((d.t - 30) / 40, 0, 1) + Math.sin(d.t * 0.16) * 3 }; };

  // ---- the stroke: the world goes dark, one line, and then the two halves find out
  function cutting(o) {
    o.cut++; const n = o.cut;
    if (n === 12) o.x = BX + 34;
    if (n === 62) { sfx('swing'); o.white = 10; petals(o, 150, 90, 30, 2.4); }
    if (n > 62 && n < 150 && n % 5 === 0) o.pt.push({ petal: 1, a: rnd(0, 6), x: rnd(0, VW), y: rnd(-4, 30), vx: rnd(-0.6, 0.2), vy: 0.4, g: 0.01, n: 110, col: PINK, s: 3 });
    if (n === 96) { sfx('heavy'); sfx('explode'); o.shake = 18; for (let x = 120; x < BX; x += 14) chip(o, x, GY, 4, [STONE, '#d6c49c', AMBER], 2.2); }
    if (n >= 170) T.closeOv();
  }
  T.OV.stroke8 = { update };

  // ================= the picture =================
  // (the figures are the fighters' own sheets, drawn as they are)
  const who = (c, id, poses, x, y, left, f) => { const sh = D.heroes[id].sheet; let an = null, sid = null; for (const p of poses) { sid = SW.mvSheet(sh, p); if (sid) { an = p; break; } } if (!sid) { sid = sh; an = 'idle'; } const l = (art.sheets[sid] && art.sheets[sid].anims[an]) || [0]; art.draw(c, sid, an, (f || 0) % l.length, Math.round(x), Math.round(y), !!left, {}); };
  const petal = (c, x, y, s, a, k) => { if (SI && SI.blossom) SI.blossom(c, x, y, s, a, 0, 1, Math.cos(k)); else R(c, PINK, Math.round(x) - 1, Math.round(y) - 1, 3, 2); };
  const fang = (c, x, w, h) => { if (h < 3) return; const im = SW.beasts && SW.beasts.spire && SW.sculpt ? SW.beasts.spire(w, h, -2, Math.round(w + h), { root: true }) : null; if (im) SW.sculpt.blit(c, im, Math.round(x), GY, 1); else for (let r = 0; r < h; r++) { const q = Math.max(1, Math.round(w * (1 - r / h))); R(c, r > h - 3 ? '#d6c49c' : STONE, Math.round(x) - q, GY - r, q * 2, 1); } };
  function dragon(c, d) {
    const h = head(d), hole = BX - 14, n = 18; if (!BD || !BD.head) { R(c, STONE, Math.round(h.x), Math.round(h.y) - 14, 60, 28); return; }
    for (let i = n; i >= 1; i--) { const x = h.x + 20 + i * 9; if (x > hole + 6) continue; const u = clamp((hole + 6 - x) / 34, 0, 1), y = h.y + Math.sin(i * 0.55 + d.t * 0.12) * 7 * Math.min(1, i / 4) + (1 - u) * 34; BD.chunk(c, x, y, Math.max(5, 14 - i * 0.35), i + 3, i % 2 === 0, -1); }
    art.glow(c, Math.round(h.x - 18), Math.round(h.y + 4), 26, AMBER, 0.25);
    BD.head(c, h.x + 14, h.y, 54, -1, { rot: -0.05, jaw: 0.7 + 0.3 * Math.sin(d.t * 0.2), t: d.t });
  }
  const arrow = (c, x, y, k) => { const b = Math.round(Math.abs(Math.sin(k * 0.12)) * 3); y -= b; R(c, '#05060c', x - 6, y - 8, 13, 5); for (let i = 0; i < 6; i++) { R(c, '#05060c', x - 6 + i, y - 4 + i, 13 - i * 2, 2); } R(c, GOLD, x - 2, y - 8, 5, 4); for (let i = 0; i < 5; i++) R(c, GOLD, x - 4 + i, y - 4 + i, 9 - i * 2, 1); };
  function floorAndBack(c, o) {
    const im = MV.img(MV.srcOf('bowl')); R(c, '#0c0a18', -10, -10, VW + 20, 200);
    if (im.complete && im.naturalWidth) { c.imageSmoothingEnabled = false; c.drawImage(im, -96, GY - 224, 480, 270); }
    c.globalAlpha = 0.22; R(c, '#05060c', -10, -10, VW + 20, GY + 10); c.globalAlpha = 1;
  }
  function draw(c, o) {
    const k = o.k; c.save(); if (o.shake > 0) c.translate(Math.round(rnd(-3, 3) * Math.min(1, o.shake / 10)), Math.round(rnd(-2, 2) * Math.min(1, o.shake / 10))); c.scale(Z, Z);
    const dark = o.cut > 0 && o.cut < 62;
    if (!dark) {
      floorAndBack(c, o);
      o.st.forEach(s => { if (s.t < FLY) { const q = s.t / FLY, w = Math.round(6 + 16 * q); c.globalAlpha = 0.35 + 0.4 * q; R(c, '#05060c', Math.round(s.x1) - w, GY - 1, w * 2, 3); c.globalAlpha = 1; R(c, s.t % 8 < 4 ? AMBER : '#ffcf6a', Math.round(s.x1) - w, GY + 2, 5, 1); R(c, s.t % 8 < 4 ? AMBER : '#ffcf6a', Math.round(s.x1) + w - 5, GY + 2, 5, 1); } else { c.globalAlpha = Math.max(0, 1 - (s.t - FLY) / 50); fang(c, s.x1 - 9, 5, 12); fang(c, s.x1 + 8, 6, 16); c.globalAlpha = 1; } });
      if (o.stamp > 0) art.glow(c, BX - 6, GY - 2, 22, AMBER, 0.3 + 0.3 * (1 - o.stamp / TELL));
      const fall = o.cut >= 62;
      who(c, 'brakk', o.ban === 'guard' || fall ? ['guard', 'idle'] : [o.ban, 'a1'], BX, GY, true, o.ban === 'guard' || fall ? k >> 4 : o.ban === 'special' ? (o.stamp > 0 || (k > DRAGON && !o.dr) ? 0 : 1) : (o.pose > 12 ? 0 : 1));
      if (o.dr && !fall) dragon(c, o.dr);
      if (fall && o.dr) {   // two halves: the upper one slides off the lower along the line, then both go down
        const n = o.cut, s = clamp((n - 66) / 34, 0, 1), dn = clamp((n - 92) / 26, 0, 1), y = LINE, a = 1 - clamp((n - 116) / 24, 0, 1);
        if (a > 0) { c.globalAlpha = a; [[-20, y, -s * 26, -s * 7 + dn * dn * 30], [y, GY + 20, s * 5, dn * dn * 30]].forEach(q => { c.save(); c.beginPath(); c.rect(-20, q[0] + q[3], VW + 40, q[1] - q[0]); c.clip(); c.translate(q[2], q[3]); dragon(c, o.dr); c.restore(); }); c.globalAlpha = 1; }
      }
      o.wv.forEach(w => w.f.forEach((q, i) => fang(c, q.x, 5 + (i % 2) * 2, Math.round(q.h * Math.sin(Math.min(1, q.t / 16) * Math.PI)))));
      o.st.forEach(s => { if (s.t >= FLY) return; const q = s.t / FLY, x = s.x0 + (s.x1 - s.x0) * q, y = GY - 40 - Math.sin(q * Math.PI) * 74 + 28 * q; if (BD && BD.stone) BD.stone(c, x, y, 14, s.t * -0.16, s.t); else R(c, STONE, Math.round(x) - 10, Math.round(y) - 10, 20, 20); });
      sen(c, o);
      o.pt.forEach(p => { if (p.petal) petal(c, p.x, p.y, p.s, p.a, p.a * 1.4); else { c.globalAlpha = Math.min(1, p.n / 10); R(c, p.col, Math.round(p.x), Math.round(p.y), p.s, p.s); c.globalAlpha = 1; } });
    } else {   // one clean note
      const n = o.cut, q = clamp((n - 4) / 8, 0, 1), a = clamp((58 - n) / 26, 0, 1); R(c, '#07060e', -10, -10, VW + 20, 200);
      if (n < 12) { c.globalAlpha = 1; who(c, 'sen', ['dash', 'run'], 96 + (n / 12) * 60, GY, false, 0); }
      const w = Math.round((VW + 20) * q); c.globalAlpha = a; R(c, PINK, -10, LINE - 2, w, 5); R(c, '#ffffff', -10, LINE - 1, w, 3); c.globalAlpha = 1; R(c, '#ffe6ee', -10, LINE, w, 1);
      if (n > 14) for (let i = 0; i < 9; i++) petal(c, 24 + i * 34 + Math.sin(n * 0.05 + i) * 8, LINE - 30 + ((i * 37) % 64) + (n - 14) * 0.5, 4, i + n * 0.03, i + n * 0.05);
    }
    c.restore();
    if (!o.cut) hud(c, o);
    if (o.say) { const lines = SW.wrap(o.say.s, 330), w = Math.max.apply(null, lines.map(l => SW.textW(l)).concat(40)) + 20, y0 = 258 - lines.length * 11, al = Math.min(1, o.say.n / 14); c.globalAlpha = al * 0.82; R(c, '#05060c', (W - w) >> 1, y0 - 15, w, lines.length * 11 + 20); c.globalAlpha = al; txt(c, MV.nameOf(o.say.who), ((W - w) >> 1) + 10, y0 - 11, MV.colOf(o.say.who)); lines.forEach((l, i) => txt(c, l, ((W - w) >> 1) + 10, y0 + i * 11, '#ffffff')); c.globalAlpha = 1; }
    if (o.white > 0) { c.globalAlpha = Math.min(1, o.white / 16); R(c, '#ffffff', 0, 0, W, H); c.globalAlpha = 1; }
    if (o.cut > 156) { c.globalAlpha = Math.min(1, (o.cut - 156) / 12); R(c, '#ffffff', 0, 0, W, H); c.globalAlpha = 1; }
    if (o.stop) { c.globalAlpha = 0.78; R(c, '#05060c', 0, 0, W, H); c.globalAlpha = 1; txt(c, L('PAUSED', '暂停'), W / 2, 104, GOLD, { align: 'center', scale: 3 }); txt(c, L('J or Esc: go on      U: skip the bout', 'J 或 Esc：继续      U：跳过这一战'), W / 2, 144, '#ffffff', { align: 'center' }); }
  }
  const LINE = GY - 25;
  function sen(c, o) {
    if (o.cut >= 62) { who(c, 'sen', ['a2', 'guard'], o.x, GY, false, 2); return; }
    if (o.inv > 0 && o.inv % 6 < 2 && !o.dash) return;
    const y = GY - o.y, left = o.dash > 0 ? o.dd < 0 : o.mv < 0; c.globalAlpha = 0.35; R(c, '#05060c', Math.round(o.x) - 9, GY - 1, 18, 2); c.globalAlpha = 1;
    if (o.knock > 0) who(c, 'sen', ['hurt', 'guard'], o.x, y, false, 0); else if (o.dash > 0) who(c, 'sen', ['run', 'dash'], o.x, y, left, 1);
    else if (o.y > 0) who(c, 'sen', ['run', 'hover'], o.x, y, left, 2); else if (o.mv) who(c, 'sen', ['walk', 'run'], o.x, y, left, o.k >> 3); else who(c, 'sen', ['hover', 'guard'], o.x, y, false, o.k >> 4);
    const x = Math.round(o.x), top = Math.round(y) - 52;
    if (o.dr) {   // the ring closes on the hand; it turns white while the stroke is there
      const left2 = Math.max(0, RUN - o.dr.t), on = left2 <= open(o), r = 13 + Math.max(0, left2 - open(o)) * 0.75, hx = x + 5, hy = GY - 20;
      const ring = (rr, col, w) => { const n = Math.max(16, Math.round(rr * 3)); for (let i = 0; i < n; i++) { const a = i / n * 6.283; R(c, col, Math.round(hx + Math.cos(a) * rr), Math.round(hy + Math.sin(a) * rr), w, w); } };
      ring(12, on ? '#ffffff' : PINK, on ? 2 : 1); if (!on) ring(r, o.dr.soon ? '#6a4a5a' : '#ffe6ee', 1); else art.glow(c, hx, hy, 24, PINK, 0.4);
    }
  }
  // the key over him when one is wanted: a gold arrow, as everywhere else in the story
  function cue(o) {
    if (o.dr) return o.dr.soon ? null : RUN - o.dr.t <= open(o) ? ['J', L('Now', '就是现在')] : ['', L('Let it come', '让它过来')];
    if (o.k >= DRAGON) return ['', L('Stand still', '别动')];
    const w = o.wv.find(q => q.x > o.x && q.x - o.x < 50); if (w && o.y <= 0) return ['K', L('Jump it', '跳过去')];
    const s = o.st.find(q => q.t < FLY && Math.abs(q.x1 - o.x) < 26); if (s) { const go = s.x1 > 170 ? 'A' : s.x1 < 50 ? 'D' : o.x < s.x1 ? 'A' : 'D'; return [go, L('Not there', '别站那儿')]; }
    return null;
  }
  function hud(c, o) {
    const n = full(o), dx = n * 14 + 8; R(c, '#05060c', 6, 6, dx + 14, 18); for (let i = 0; i < n; i++) { if (i < n - o.lost) petal(c, 16 + i * 14, 15, 6, 0.3, 0); else R(c, '#3a2430', 14 + i * 14, 14, 4, 3); } R(c, '#26304a', dx, 14, 16, 3); R(c, o.cd > 0 ? '#5a7a98' : '#ffe6ee', dx, 14, Math.round(16 * (1 - o.cd / 46)), 3);
    [0, 1, 2, 3].forEach(i => { const at = [0].concat(LEGS.slice(1), DRAGON), on = o.k >= at[i], now = on && (i === 3 || o.k < at[i + 1]); R(c, '#05060c', W / 2 - 34 + i * 18, 8, 14, 6); R(c, now ? GOLD : on ? PINK : '#2a2440', W / 2 - 33 + i * 18, 9, 12, 4); });
    if (o.k < 330 && !o.falls) { R(c, '#05060c', 0, 30, W, 15); txt(c, L('A D: walk     K: jump     L: dash     the sword stays down', 'A D：走     K：跳     L：冲刺     刀，先不抬'), W / 2, 34, GOLD, { align: 'center' }); }
    const q = cue(o), x = Math.round(clamp(o.x * Z, 50, W - 50)), y = Math.round((GY - o.y - 50) * Z);
    if (o.early > 0) { txt(c, L('Not yet.', '还不到时候。'), x, y - 26, PINK, { align: 'center' }); }
    else if (q && !(o.white > 6)) { const s = q[0] ? q[0] + '  ' + q[1] : q[1], w = SW.textW(s) + 10; R(c, '#05060c', x - (w >> 1), y - 26, w, 13); txt(c, s, x, y - 23, GOLD, { align: 'center' }); arrow(c, x, y - 2, o.k); }
  }
  const _td = T.draw; T.draw = function (ctx, o) { if (o.kind === 'stroke8') return draw(ctx, o); return _td.apply(this, arguments); };
})();
