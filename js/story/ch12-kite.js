'use strict';
// Shattered Worlds - chapter 12: the flight down to the Ash Dunes, under a kite of the Paper Post. The film cuts from the
// rail of the Ark to the sand; the user asked for the way between to be played (2026-12-27).
//   SW.ch12.flight(done)   W A S D steer, K: Gale's gust (a short throw the way you steer; nothing touches you in it).
//     The torn sky is coming down in violet sparks: each one shows its line first. A hit tears the kite, Kiri's cranes
//     mend it. Four tears and Gale catches you: the stretch you were on starts again, so nobody gets stuck here.
//     Esc pauses (and lets the flight be skipped). It has its own small screen (T.ov), so no area is needed under it.
// Loaded after js/story/ch12-stage.js, before js/story/ch12.js.
(function () {
  const SW = window.SW, MV = window.MV, G = SW.game, T = SW.tale, D = SW.data, art = SW.art, I = SW.input, Y = SW.yard, X12 = SW.ch12;
  if (!X12 || !T || !T.openOv || !T.OV || !MV || !Y) return;
  const W = 480, H = 270, L = Y.W, R = art.rect, VIO = '#b48cff', PALE = '#efe2ff', GOLD = '#ffe27a', clamp = SW.clamp, rnd = (a, b) => a + Math.random() * (b - a);
  const txt = (c, s, x, y, col, o) => SW.text(c, s, x, y, col, Object.assign({ raw: true }, o)), sfx = n => { try { SW.audio.sfx(n); } catch (e) { /* no sound */ } };
  const CLOTH = 4, LAND = 2420, END = 2700, LEGS = [100, 780, 1500, 2120];   // where a stretch begins (frames)
  const SAY = [[50, 'kiri', 'Hold on to the frame! The sky is coming down!', '抓紧架子！天塌下来了！'], [400, 'gale', 'K, and I throw you. That is what the wind is for.', '按 K，我就推你一把。风就是干这个用的。'],
    [790, 'kiri', 'Three at a time. Go between them.', '一次三颗。从中间穿过去。'], [1150, 'kael', 'They are not falling. They are aiming.', '它们不是在往下掉。是在瞄。'], [1510, 'gale', 'Straight down now! Find the gap!', '这回是直着下来的！找空当！'],
    [2130, 'gale', 'Big one! Be somewhere else!', '大的来了！别待在那儿！'], [LAND + 10, 'kiri', 'Sand. Let him down easy, Gale.', '是沙子。盖尔，轻点放他下去。']];

  X12.flight = function (done) {
    const o = { kind: 'kite12', done, k: 0, x: 130, y: 150, vx: 0, vy: 0, tears: 0, inv: 0, gust: 0, cd: 0, gx: 1, gy: 0, sp: [], cr: [], pt: [], cranes: 0, falls: 0, say: null, shake: 0, white: 14, gale: { x: 60, y: 160 }, kiri: { x: 40, y: 110 }, stop: false, caught: 0 };
    T.openOv(o); T.ov.kite = true; try { SW.audio.music('dunes'); } catch (e) { /* no sound */ }
  };

  // ================= the flight =================
  const spark = (o, x, y, dx, dy, v, big) => { const n = Math.hypot(dx, dy); o.sp.push({ x, y, dx: dx / n, dy: dy / n, v, big: !!big, w: big ? 58 : 38, r: big ? 13 : 4, t: 0 }); };
  // down and to the left, through the point asked for
  const through = (o, tx, ty, v, slope, big) => { const dy = 1, dx = -slope, k = (ty + 14) / dy; spark(o, tx - dx * k, -14, dx, dy, v, big); };
  function rain(o) {
    const k = o.k, px = o.x + o.vx * 14, py = o.y + o.vy * 10;
    if (k < LEGS[0]) return;
    if (k < LEGS[1]) { if (k % 50 === 0) through(o, clamp(px + rnd(-26, 26), 30, 450), clamp(py, 40, 220), 4.4, rnd(0.5, 1.1)); }
    else if (k < LEGS[2]) { if (k % 74 === 0 && k < LEGS[2] - 30) { const s = rnd(0.5, 1), at = clamp(px, 90, 390) + rnd(-20, 20); [-104, 0, 104].forEach(d => through(o, at + d, py, 4.5, s)); } }
    else if (k < LEGS[3]) {   // a curtain with one opening, a short way from where you are
      if (k % 104 === 0 && k < LEGS[3] - 50) { const g = clamp(o.x + (Math.random() < 0.5 ? -1 : 1) * rnd(50, 120), 60, 420); for (let x = 12; x < W; x += 38) if (Math.abs(x - g) > 42) spark(o, x, -14, -0.02, 1, 4.6); }
      if (k % 104 === 60) through(o, clamp(px, 30, 450), py, 4.8, rnd(0.5, 1));
    } else if (k < LAND - 80) { if ((k - LEGS[3]) % 72 === 20) through(o, clamp(px, 50, 430), py, 5.4, rnd(0.6, 1), true); }
  }
  function hit(o) {
    if (o.inv > 0 || o.gust > 0 || o.k >= LAND) return;
    o.tears++; o.inv = 80; o.shake = 14; o.white = 6; sfx('hit'); sfx('swing'); for (let i = 0; i < 14; i++) o.pt.push({ x: o.x + rnd(-14, 14), y: o.y + rnd(-46, -20), vx: rnd(-3, 0.5), vy: rnd(-1.5, 1.5), n: 40, col: i % 3 ? '#f4f8ff' : VIO });
    if (o.tears >= CLOTH) {   // Gale catches him; the stretch again
      o.falls++; o.tears = 0; o.sp = []; o.cr = []; o.inv = 120; o.white = 20; o.k = LEGS.filter(l => l <= o.k).pop() || 0; o.x = 130; o.y = 150; o.vx = o.vy = 0; sfx('dash');
      o.say = { who: 'gale', s: L('Got you. Once more.', '接住了。再来一次。'), n: 150 };
    }
  }
  function update(o) {
    I.keys.length = 0;
    if (o.t > 20 && I.hit('pause')) { o.stop = !o.stop; sfx(o.stop ? 'select' : 'back'); return; }
    if (o.stop) { if (I.ok()) { o.stop = false; sfx('back'); } else if (I.hit('skill')) { sfx('back'); T.closeOv(); } return; }
    o.k++; const land = o.k >= LAND, k = o.k;
    SAY.forEach(l => { if (l[0] === k) o.say = { who: l[1], s: L(l[2], l[3]), n: 170 }; }); if (o.say && --o.say.n <= 0) o.say = null;
    ['inv', 'gust', 'cd', 'shake', 'white'].forEach(q => { if (o[q] > 0) o[q]--; });
    // steering: the kite leans into it and swings back
    let ax = (I.held('right') ? 1 : 0) - (I.held('left') ? 1 : 0), ay = (I.held('down') ? 1 : 0) - (I.held('up') ? 1 : 0); if (land) { ax = clamp((235 - o.x) / 40, -1, 1); ay = clamp(((k < LAND + 90 ? 150 : 208) - o.y) / 40, -0.7, 0.7); }
    if (!land && o.cd <= 0 && I.hit('jump')) { o.gust = 15; o.cd = 75; o.gx = ax || (ay ? 0 : 1); o.gy = ay; sfx('dash'); for (let i = 0; i < 12; i++) o.pt.push({ x: o.x + rnd(-20, 20), y: o.y + rnd(-40, 20), vx: -o.gx * rnd(1, 4), vy: -o.gy * rnd(1, 4), n: 22, col: '#dff6ff' }); }
    if (o.gust > 0) { const n = Math.hypot(o.gx, o.gy) || 1; o.vx = o.gx / n * 7; o.vy = o.gy / n * 7; } else { o.vx += (ax * 2.7 - o.vx) * 0.16; o.vy += (ay * 2.4 - o.vy) * 0.16; }
    o.x = clamp(o.x + o.vx, 24, W - 24); o.y = clamp(o.y + o.vy, 66, 222);
    [[o.gale, -48, 22, 0.09], [o.kiri, -66, -26, 0.06]].forEach(q => { q[0].x += (o.x + q[1] - q[0].x) * q[3]; q[0].y += (o.y + q[2] + Math.sin(k * 0.06 + q[1]) * 5 - q[0].y) * q[3]; });
    rain(o);
    for (const s of o.sp) {
      s.t++; if (s.w > 0) { if (--s.w === 0) sfx(s.big ? 'heavy' : 'zap'); continue; }
      s.x += s.dx * s.v; s.y += s.dy * s.v; if (s.y > H + 60) s.gone = 1;
      // what can be hit: Kael and the middle of the cloth, less than is drawn
      const qx = clamp(s.x, o.x - 6, o.x + 6), qy = clamp(s.y, o.y - 42, o.y + 12); if (!s.done && Math.hypot(s.x - qx, s.y - qy) < s.r + 2) { if (o.inv > 0 || o.gust > 0) continue; s.done = 1; hit(o); if (!o.sp.length) break; }
    }
    o.sp = o.sp.filter(s => !s.gone);
    if (k % 150 === 90 && k > 150 && k < LAND - 160) o.cr.push({ x: W + 14, y: rnd(80, 190), t: rnd(0, 6) });
    o.cr.forEach(c => { c.x -= 1.7; c.t += 0.06; c.y += Math.sin(c.t) * 0.7; if (Math.abs(c.x - o.x) < 22 && c.y > o.y - 58 && c.y < o.y + 24) { c.got = 1; o.cranes++; if (o.tears > 0) o.tears--; sfx('pickup'); for (let i = 0; i < 8; i++) o.pt.push({ x: c.x, y: c.y, vx: rnd(-1.5, 1.5), vy: rnd(-1.5, 1.5), n: 24, col: GOLD }); } }); o.cr = o.cr.filter(c => !c.got && c.x > -20);
    o.pt.forEach(p => { p.x += p.vx - 0.6; p.y += p.vy; p.n--; }); o.pt = o.pt.filter(p => p.n > 0);
    if (k >= END) T.closeOv();
  }
  T.OV.kite12 = { update };

  // ================= the picture =================
  const who = (c, id, pose, x, y, k, left) => { const sh = D.heroes[id].sheet; let an = pose, sid = SW.mvSheet(sh, an); if (!sid) { sid = sh; an = 'jump'; } const n = ((art.sheets[sid] && art.sheets[sid].anims[an]) || [0]).length; art.draw(c, sid, an, Math.floor(k / 26) % n, Math.round(x), Math.round(y), !!left, {}); };
  // a bank of cloud: flat steps, lit from above by the tear
  const bank = (c, x, y, w, seed, a, hi, lo) => { c.globalAlpha = a; for (let i = 0; i < 5; i++) { const q = Math.sin(seed + i * 2.1), ww = Math.round(w * (0.45 + 0.13 * i + 0.08 * q)), xx = Math.round(x + (w - ww) / 2 + q * w * 0.07); R(c, i === 0 ? hi : lo, xx, y + i * 4, ww, 4); if (i) R(c, hi, xx + 4, y + i * 4, Math.round(ww * 0.12), 1); } c.globalAlpha = 1; };
  const crane = (c, x, y, k) => { x = Math.round(x); y = Math.round(y); const f = (k >> 3) % 2; art.glow(c, x, y, 9, GOLD, 0.45); R(c, '#ffffff', x - 7, y - (f ? 5 : 1), 6, 2); R(c, '#ffffff', x + 2, y - (f ? 5 : 1), 6, 2); R(c, '#dce8f8', x - 3, y - 2, 6, 3); R(c, '#ffffff', x + 3, y - 4, 2, 3); R(c, '#ff7a9a', x + 5, y - 4, 2, 1); R(c, '#c8d4e8', x - 1, y + 1, 2, 3); };
  function kite(c, o, x, y) {
    const lean = Math.round(clamp(o.vx, -4, 4) * 1.2), k = o.k;
    for (let r = 0; r < 28; r++) { const w = Math.round((r < 11 ? r / 11 : (28 - r) / 17) * 20), q = Math.round(lean * (1 - r / 28)); R(c, '#0a0a14', x - w - 1 + q, y - 56 + r, w * 2 + 2, 1); }
    for (let r = 1; r < 27; r++) { const w = Math.round((r < 11 ? r / 11 : (28 - r) / 17) * 20) - 1, q = Math.round(lean * (1 - r / 28)); if (w > 0) { R(c, r < 11 ? '#f4f8ff' : '#dce8f8', x - w + q, y - 56 + r, w * 2, 1); R(c, '#b9cbe6', x + q, y - 56 + r, w, 1); } }
    R(c, '#5a9ad8', x - 18 + Math.round(lean * 0.6), y - 45, 36, 1); for (let r = 1; r < 27; r += 1) R(c, '#5a9ad8', x + Math.round(lean * (1 - r / 28)), y - 56 + r, 1, 1);
    [[-10, -48, 7], [5, -42, 8], [-6, -38, 6]].slice(0, o.tears).forEach(q => { for (let i = 0; i < q[2]; i++) R(c, '#1c1030', x + q[0] + (i >> 1), y + q[1] + i, 3 - (i % 3 === 2 ? 1 : 0), 1); });
    for (let i = 0; i < 16; i++) R(c, i % 4 < 2 ? '#ff7a9a' : '#5a9ad8', x - i * 2 - 4 + Math.round(lean * -0.3 * i / 4), y - 28 + Math.round(Math.sin(k * 0.22 - i * 0.5) * 3) + (i >> 2), 2, 1);   // its tail, on the wind
  }
  const ridge = (x, a, b) => Math.sin(x * 0.011 + a) * 16 + Math.sin(x * 0.027 + b) * 7;
  function draw(c, o) {
    const k = o.k, p = clamp(k / END, 0, 1), im = MV.img(MV.srcOf('crater_ship'));
    c.save(); if (o.shake > 0) c.translate(Math.round(rnd(-3, 3) * o.shake / 14), Math.round(rnd(-3, 3) * o.shake / 14));
    R(c, '#1a1030', -8, -8, W + 16, H + 16);
    if (im.complete && im.naturalWidth) { const w = 640, h = Math.round(w * im.naturalHeight / im.naturalWidth), q = p * p * (3 - 2 * p); c.imageSmoothingEnabled = true; c.drawImage(im, -(w - W) * (0.15 + 0.7 * p), -(h - H) * q, w, h); c.imageSmoothingEnabled = false; }
    // cloud going by underneath, thinner as the ground comes up
    const thin = 1 - clamp((k - LEGS[3]) / 260, 0, 1);
    for (let l = 0; l < 3; l++) for (let i = 0; i < 4; i++) { const sp = [0.7, 1.5, 2.9][l], span = W + 260, x = span - ((k * sp + i * span / 4 + l * 70) % span) - 200; bank(c, x, [206, 222, 240][l] + ((i * 37) % 13), [150, 190, 240][l], i * 1.7 + l, [0.35, 0.45, 0.6][l] * thin, ['#7a5ab8', '#6a4aa6', '#4a3280'][l], ['#4a3480', '#38266a', '#241848'][l]); }
    const up = clamp((k - LEGS[3]) / (END - LEGS[3] - 60), 0, 1), e = 1 - Math.pow(1 - up, 2);   // the dunes: three ridges, the fire under the horizon on their edges
    const sand = l => { if (up > 0) l.forEach(q => { for (let x = 0; x < W; x += 2) { const y = Math.round(H + 34 - q[1] * e + ridge(x + k * q[0], q[4], q[4] * 2)); R(c, q[2], x, y, 2, H + 10 - y); R(c, q[3], x, y, 2, 1); } }); };
    sand([[0.9, 112, '#3a1a2a', '#c8603a', 0.3], [1.9, 92, '#2a1220', '#8a4038', 1.7]]);
    for (let i = 0; i < 9; i++) { const x = W + 40 - ((k * (7 + i % 3 * 2) + i * 83) % (W + 120)); c.globalAlpha = 0.22; R(c, '#dfe8ff', Math.round(x), (i * 53 + 20) % 200, 26 + (i % 4) * 8, 1); } c.globalAlpha = 1;
    // where the next ones will pass
    for (const s of o.sp) if (s.w > 0) { const on = s.w % 8 < 5; c.globalAlpha = on ? 0.75 : 0.35; for (let d = 0; d < 460; d += 12) { const x = s.x + s.dx * d, y = s.y + s.dy * d; if (y > -4 && y < H && x > -4 && x < W + 4) R(c, s.big ? '#ffb0e0' : VIO, Math.round(x) - (s.big ? 1 : 0), Math.round(y), s.big ? 3 : 1, s.big ? 5 : 4); } c.globalAlpha = 1; const ex = clamp(s.x + s.dx * 22, 5, W - 5); art.glow(c, ex, 6, s.big ? 16 : 9, VIO, 0.8); R(c, '#ffffff', Math.round(ex) - 1, 4, 2, 4); }
    o.cr.forEach(q => crane(c, q.x, q.y, k));
    who(c, 'kiri', 'hoverarm', o.kiri.x, o.kiri.y + 22, k, false); who(c, 'gale', 'hover', o.gale.x, o.gale.y + 22, k, false);
    const x = Math.round(o.x), y = Math.round(o.y);
    if (o.gust > 0) for (let i = 1; i < 4; i++) { c.globalAlpha = 0.28 - i * 0.06; const kx = x - Math.round(o.vx * i * 2), ky = y - Math.round(o.vy * i * 2); R(c, '#dff6ff', kx - 14, ky - 50, 28, 16); R(c, '#dff6ff', kx - 5, ky - 24, 10, 40); c.globalAlpha = 1; }
    if (!(o.inv > 0 && k % 6 < 2)) { art.glow(c, x, y - 14, 34, GOLD, 0.16); kite(c, o, x, y); who(c, 'kael', 'armsup', x, y + 22, k, false); }
    for (const s of o.sp) if (s.w <= 0) { const n = s.big ? 26 : 15; for (let i = n; i > 0; i--) { const q = 1 - i / n, w = Math.max(1, Math.round((s.big ? 15 : 4) * q)); c.globalAlpha = 0.15 + 0.6 * q; R(c, i < n * 0.35 ? PALE : VIO, Math.round(s.x - s.dx * i * 4) - (w >> 1), Math.round(s.y - s.dy * i * 4) - (w >> 1), w, w + 1); } c.globalAlpha = 1; art.glow(c, s.x, s.y, s.big ? 30 : 11, VIO, 0.9); const w = s.big ? 14 : 4; R(c, '#ffffff', Math.round(s.x) - (w >> 1), Math.round(s.y) - (w >> 1), w, w); if (s.big) { R(c, PALE, Math.round(s.x) - 10, Math.round(s.y) - 1, 20, 3); R(c, PALE, Math.round(s.x) - 1, Math.round(s.y) - 10, 3, 20); } }
    sand([[3.4, 70, '#170a16', '#5a2c34', 3.1]]);   // (in front: they come down behind the last ridge)
    o.pt.forEach(q => { c.globalAlpha = Math.min(1, q.n / 16); R(c, q.col, Math.round(q.x), Math.round(q.y), 2, 2); }); c.globalAlpha = 1;
    c.restore();
    // the cloth that is left, how far it is, the cranes
    if (k < LAND) {
      R(c, '#05060c', 6, 6, 78, 16); for (let i = 0; i < CLOTH; i++) { const on = i < CLOTH - o.tears; R(c, on ? '#f4f8ff' : '#2a2440', 11 + i * 12, 9, 9, 9); if (on) R(c, '#5a9ad8', 15 + i * 12, 9, 1, 9); else R(c, '#ff5a6a', 11 + i * 12, 13, 9, 1); } R(c, '#26304a', 62, 12, 18, 3); R(c, o.cd > 0 ? '#5a7a98' : '#dff6ff', 62, 12, Math.round(18 * (1 - o.cd / 75)), 3);
      R(c, '#05060c', 160, 8, 160, 8); R(c, '#3a2a5a', 162, 11, 156, 2); R(c, GOLD, 162, 11, Math.round(156 * k / LAND), 2); LEGS.slice(1).forEach(l => R(c, '#8a7ab8', 162 + Math.round(156 * l / LAND), 10, 1, 4)); R(c, '#ffffff', 161 + Math.round(156 * k / LAND), 9, 3, 6);
      txt(c, L('Ash Dunes', '灰烬沙丘'), 326, 8, '#ff9a5a'); crane(c, W - 34, 13, 0); txt(c, String(o.cranes), W - 22, 9, GOLD);
      if (k < 330) { R(c, '#05060c', 0, 38, W, 15); txt(c, L('W A S D: steer     K: a throw on Gale\'s wind     cranes mend the kite', 'W A S D：操纵     K：借盖尔的风冲一下     纸鹤能补纸鸢'), W / 2, 42, GOLD, { align: 'center' }); }
    }
    if (o.say) { const lines = SW.wrap(o.say.s, 330), w = Math.max.apply(null, lines.map(l => SW.textW(l))) + 20, y0 = 256 - lines.length * 11; c.globalAlpha = Math.min(1, o.say.n / 14) * 0.78; R(c, '#05060c', (W - w) >> 1, y0 - 15, w, lines.length * 11 + 20); c.globalAlpha = Math.min(1, o.say.n / 14); txt(c, MV.nameOf(o.say.who), ((W - w) >> 1) + 10, y0 - 11, MV.colOf(o.say.who)); lines.forEach((l, i) => txt(c, l, ((W - w) >> 1) + 10, y0 + i * 11, '#ffffff')); c.globalAlpha = 1; }
    if (o.white > 0) { c.globalAlpha = o.white / 24; R(c, '#ffffff', 0, 0, W, H); c.globalAlpha = 1; }
    const f = Math.max(k < 24 ? 1 - k / 24 : 0, k > END - 50 ? (k - END + 50) / 50 : 0); if (f > 0) { c.globalAlpha = Math.min(1, f); R(c, '#000000', 0, 0, W, H); c.globalAlpha = 1; }
    if (o.stop) { c.globalAlpha = 0.75; R(c, '#05060c', 0, 0, W, H); c.globalAlpha = 1; txt(c, L('PAUSED', '暂停'), W / 2, 104, GOLD, { align: 'center', scale: 3 }); txt(c, L('J or Esc: fly on      U: skip the flight', 'J 或 Esc：继续飞      U：跳过这段'), W / 2, 144, '#ffffff', { align: 'center' }); }
  }
  const _td = T.draw; T.draw = function (ctx, o) { if (o.kind === 'kite12') return draw(ctx, o); return _td.apply(this, arguments); };
})();
