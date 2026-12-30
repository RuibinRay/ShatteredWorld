'use strict';
// Shattered Worlds - chapter 7, the training under the tree, played (the user, 2026-12-29: "Build chapter 7"; the plan:
// hit the post, hold the spark, walk the broken glass without a sound). Holding the spark is inside the film's own shots
// (E7.hold, E7.gather in js/story/ch07-stage.js); the other two days are here, on the film's own set, each with its own
// keys (T.ov) over the area. Between them the film goes on (js/story/ch07.js).
//   SW.ch7.post(done)    Day two: one target. The bolt looks for four things: the floor, the post, the lamp, the ceiling.
//                        U when it points at the post. Five in all; anything else takes one away. From the third on a
//                        lantern swings through the line. The longer it takes the slower it swings, and after two minutes
//                        Sen lets it be.
//   SW.ch7.glass(done)   Day six: from one end of the platform to Sen's back, over the broken glass. The old line rumbles
//                        now and then: only then is a step not heard. In the quiet he stands still. K: over the glass.
//                        Three sounds and he starts again (from the middle, once he has been there); the rumble lasts
//                        longer every time.
//   Esc pauses, and lets the day be skipped.
// Loaded after js/story/ch07-stage.js and js/story/hero-part.js, before js/story/ch07.js.
(function () {
  const SW = window.SW, MV = window.MV, C = SW.ch2, X3 = SW.ch3, X4 = SW.ch4, X7 = SW.ch7, T = SW.tale, G = SW.game, art = SW.art, fx = SW.fx, I = SW.input, Y = SW.yard;
  if (!X7 || !C || !X3 || !X4 || !T || !T.openOv || !T.OV || !MV) return;
  const W = 480, H = 270, L = Y.W, R = art.rect, GOLD = '#ffe27a', PHI = '#ffe6ee', clamp = SW.clamp, TREE = MV.ep7.TREE, POST = TREE + 150;
  const txt = (c, s, x, y, col, o) => SW.text(c, s, x, y, col, Object.assign({ raw: true }, o)), sfx = (n, a) => { try { SW.audio.sfx(n, a); } catch (e) { /* no sound */ } };

  // ================= both days =================
  function open(o, x, cam) {
    const z = G.zone, st = C.stage(z, 'grove'), p = G.player; X3.clear(z); C.place(st, x, 1); p.state = 'idle'; p.invuln = 0;
    T.openOv(Object.assign({ st, p, k: 0, stop: 0, say: null, white: 14, camX: cam }, o)); view(T.ov, 1); SW.audio.music('glow'); return T.ov;
  }
  // a place where the two days can be played: the old platform's area (a save may have been made elsewhere)
  const here = () => G.zone && G.zone.id === 'metro' && G.player && !G.player.dead;
  function view(o, now) { const x = clamp(o.st.X(o.camX) - W / 2, 0, G.zone.pw - W), y = clamp(o.st.g - 172, 0, Math.max(0, G.zone.ph - H)); G.cam.x = now ? x : G.cam.x + (x - G.cam.x) * 0.08; G.cam.y = y; }
  function common(o) {   // true: nothing else this frame
    I.keys.length = 0;
    if (o.t > 20 && I.hit('pause')) { o.stop = !o.stop; sfx(o.stop ? 'select' : 'back'); return true; }
    if (o.stop) { if (I.ok()) { o.stop = false; sfx('back'); } else if (I.hit('skill')) { sfx('back'); T.closeOv(); } return true; }
    o.k++; o.st.t++; o.st.S.t = o.st.t; if (o.white > 0) o.white--; if (o.say && --o.say.n <= 0) o.say = null;
    o.st.ents.forEach(e => { if (e.who) e.t++; }); const d = o.st.h.dummy; if (d && d.wob > 0) d.wob--; fx.update(); view(o); return false;
  }
  const say = (o, who, en, zh, n) => { o.say = { who, s: L(en, zh), n: n || 120 }; };
  function over(c, o) {   // the words, the white, the pause
    if (o.say) { const q = o.say, w = Math.max(SW.textW(q.s), 40) + 20, a = Math.min(1, q.n / 14), x = (W - w) >> 1; c.globalAlpha = a * 0.82; R(c, '#05060c', x, 232, w, 30); c.globalAlpha = a; txt(c, q.who === '?' ? L('???', '？？？') : q.who === '!' ? L('A VOICE', '有人') : MV.nameOf(q.who), x + 10, 236, q.who === '?' ? '#b48cff' : q.who === '!' ? '#ffd98a' : MV.colOf(q.who)); txt(c, q.s, x + 10, 248, '#ffffff'); c.globalAlpha = 1; }
    if (o.white > 0) { c.globalAlpha = Math.min(1, o.white / 14); R(c, '#05060c', 0, 0, W, H); c.globalAlpha = 1; }
    if (o.stop) { c.globalAlpha = 0.78; R(c, '#05060c', 0, 0, W, H); c.globalAlpha = 1; txt(c, L('PAUSED', '暂停'), W / 2, 104, GOLD, { align: 'center', scale: 3 }); txt(c, L('J or Esc: go on      U: skip this part', 'J 或 Esc：继续      U：跳过这一段'), W / 2, 144, '#ffffff', { align: 'center' }); }
  }
  const banner = (c, s) => { R(c, '#05060c', 0, 53, W, 20); txt(c, s, W / 2, 60, GOLD, { align: 'center' }); };
  const arrow = (c, x, y, k) => { const b = Math.round(Math.abs(Math.sin(k * 0.12)) * 3); y -= b; R(c, '#05060c', x - 6, y - 8, 13, 5); for (let i = 0; i < 6; i++) R(c, '#05060c', x - 6 + i, y - 4 + i, 13 - i * 2, 2); R(c, GOLD, x - 2, y - 8, 5, 4); for (let i = 0; i < 5; i++) R(c, GOLD, x - 4 + i, y - 4 + i, 9 - i * 2, 1); };
  function cue(c, o, x, y, key, s) { const q = key ? key + '  ' + s : s, w = SW.textW(q) + 10; x = Math.round(clamp(x, 6 + w / 2, W - 6 - w / 2)); y = Math.round(y); R(c, '#05060c', x - (w >> 1), y - 26, w, 13); txt(c, q, x, y - 23, GOLD, { align: 'center' }); arrow(c, x, y - 2, o.k); }
  const line = (c, col, x0, y0, x1, y1, on, off) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0))); for (let i = 0; i <= n; i++) if (i % (on + off) < on) R(c, col, Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, 1); };

  // ================= day two: the post =================
  const NEED = 5, KX = 588, TY = 28, HALF = 14, LX = 658, CORD = 58;   // hits; Kael; the circle on the post; the lantern's post line
  const LINES = { floor: ['The floor.', '地面。'], lamp: ['The lamp.', '灯。'], ceil: ['The ceiling.', '顶棚。'], lan: ['The lantern.', '灯笼。'] };
  const COUNT = [['One.', '一。'], ['Two.', '二。'], ['Three. Now one with a lantern in the way.', '三。现在，中间加一盏灯笼。'], ['Four.', '四。'], ['Five. One target, one thing.', '五。一个靶子，一样东西。']];
  const bob = o => { const a = Math.sin(o.k * 0.034) * 1.05; return { x: LX + Math.sin(a) * CORD, y: TY + CORD - Math.cos(a) * CORD }; };   // height over the floor
  const aimY = o => 58 + 56 * Math.sin(o.a);   // where the line meets the post's upright, over the floor
  const things = y => (Math.abs(y - TY) <= HALF ? 'post' : y < TY ? 'floor' : y < 88 ? 'lamp' : 'ceil');
  const blocks = o => { if (o.hits < 3) return false; const b = bob(o), u = (b.x - KX - 9) / (POST - KX - 9), y = 24 + (aimY(o) - 24) * u; return Math.abs(b.y - y) < 9; };
  X7.post = done => {
    if (!here()) { done(); return; }
    const o = open({ kind: 'post7', done, a: -1.2, hits: 0, bad: 0, wait: 40, cd: 0, cast: 0, end: 0, lan: 0 }, KX, 640); const sen = X4.behind(o.st, X4.stand(o.st, 'sen', 548, { face: 1, pose: 'cross' })); o.sen = sen;
    say(o, 'sen', 'Day two. One target.', '第二天。一个靶子。', 130);
  };
  T.OV.post7 = { update(o) {
    if (common(o)) return; const st = o.st, p = o.p, g = st.g; X4.pose(p, o.cast > 0 ? 'special' : 'cast', o.cast > 0 ? 1 : 0); p.face = 1; if (o.cast > 0) o.cast--; if (o.cd > 0) o.cd--; if (o.lan > 0) o.lan--;
    if (o.end) { if (++o.end > 120) T.closeOv(); return; }
    if (o.wait > 0) { o.wait--; return; }
    o.a += 6.283 / (o.bad > 10 ? 300 : o.bad > 5 ? 240 : o.hits > 2 ? 186 : 204);
    if (o.k > 7200) { o.end = 1; say(o, 'sen', 'Enough. Your hand is tired.', '够了。你的手累了。', 110); return; }
    if (!I.hit('skill') || o.cd > 0) return;
    const y = aimY(o), hx = st.X(KX) + 9, hy = g - 24, w = blocks(o) ? 'lan' : things(y); o.cd = 44; o.cast = 16; sfx('zap'); fx.shake(2, 6);
    if (w === 'post') {
      const px = st.X(POST); fx.bolt(hx, hy, px, g - TY, GOLD); fx.spark(px, g - TY, GOLD, 14, 2.8); fx.ring(px, g - TY, '#ffffff', 3, 22, 12); if (st.h.dummy) st.h.dummy.wob = 26; sfx('hit'); sfx('perfect'); o.good = 20; say(o, 'sen', COUNT[o.hits][0], COUNT[o.hits][1], 90); o.hits++; if (o.hits >= NEED) o.end = 1; return;
    }
    let tx = POST, ty = y; if (w === 'floor') { const u = 24 / (24 - Math.min(y, 20)); tx = KX + 9 + (POST - KX - 9) * Math.min(1, u * 0.8); ty = 1; } else if (w === 'lan') { const b = bob(o); tx = b.x; ty = b.y; o.lan = 50; } else if (w === 'lamp') { tx = TREE + 206; ty = 78; } else { tx = POST - 14; ty = 150; if (fx.debris) fx.debris(st.X(tx), g - 146, '#4a5a58', 7); }
    fx.bolt(hx, hy, st.X(tx), g - ty, GOLD); fx.spark(st.X(tx), g - ty, GOLD, 8, 2.2); o.bad++; o.red = 24; if (o.hits > 0 && o.bad < 9) o.hits--; sfx('back'); say(o, 'sen', LINES[w][0] + ' ' + (o.bad === 1 ? 'Again.' : ''), LINES[w][1] + (o.bad === 1 ? '再来。' : ''), 80);
  } };
  function drawPost(c, o) {
    const st = o.st, cx = Math.round(G.cam.x), g = Math.round(st.g - G.cam.y), X = x => Math.round(st.X(x) - cx), hx = X(KX) + 9, hy = g - 24, px = X(POST), now = !o.end && !(o.wait > 0);
    // the circle on the post; the cord with the lantern on it
    const on = now && !blocks(o) && things(aimY(o)) === 'post'; for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283; R(c, on ? '#ffffff' : i % 2 ? '#e8543a' : '#ffd0b0', Math.round(px + Math.cos(a) * 9), Math.round(g - TY + Math.sin(a) * 9), 1, 1); }
    if (o.hits > 2) { const b = bob(o), bx = X(b.x), by = Math.round(g - b.y); line(c, '#2a2228', X(LX), g - TY - CORD, bx, by - 5, 1, 0); R(c, '#4a3a30', X(LX) - 40, g - TY - CORD - 1, 80, 1); art.glow(c, bx, by, 14, o.lan > 0 ? '#ff6a4a' : '#ffb060', 0.35); R(c, '#5a1a1a', bx - 3, by - 6, 7, 1); R(c, '#b03028', bx - 4, by - 5, 9, 9); R(c, '#e05a40', bx - 3, by - 4, 3, 7); R(c, '#7a2018', bx - 4, by - 1, 9, 1); R(c, '#5a1a1a', bx - 3, by + 4, 7, 1); R(c, '#ffd24a', bx, by + 5, 1, 2); }
    if (now && o.cd <= 0) { const y = g - aimY(o); line(c, on ? '#ffffff' : GOLD, hx, hy, px, y, 3, 3); R(c, on ? '#ffffff' : GOLD, px - 2, Math.round(y) - 2, 5, 5); art.glow(c, hx, hy, 9, GOLD, 0.45); }
    if (o.good > 0) o.good--; if (o.red > 0) o.red--;
    // five marks
    R(c, '#05060c', 240 - 34, 78, 68, 12); for (let i = 0; i < NEED; i++) { const x = 240 - 28 + i * 12; R(c, i < o.hits ? GOLD : '#3a3444', x, 81, 8, 6); if (i < o.hits) R(c, '#ffffff', x, 81, 8, 1); } if (o.red > 0) { c.globalAlpha = o.red / 40; R(c, '#c02a2a', 240 - 34, 78, 68, 12); c.globalAlpha = 1; }
    if (o.k < 420) banner(c, L('U: throw it, when the line is on the post. Nothing else', 'U：线对准桩子的时候再打。别的都不要碰'));
    if (now && o.cd <= 0) { if (on) cue(c, o, px, g - 48, 'U', L('Now', '就是现在')); else if (o.hits < 3 || o.bad > 3) cue(c, o, px, g - 48, '', o.hits > 2 && blocks(o) ? L('The lantern is in the way', '灯笼挡着') : L('Wait for the line', '等线过来')); }
    over(c, o);
  }

  // ================= day six: the glass =================
  const X0 = 362, X1 = 650, MID = 520, BITS = [[404, 24], [458, 28], [546, 26], [600, 30]];   // the way; where he starts again; the glass (place, width)
  X7.glass = done => {
    if (!here()) { done(); return; }
    const o = open({ kind: 'glass7', done, x: X0, y: 0, vy: 0, face: 1, walk: 0, noise: 0, heard: 0, falls: 0, from: X0, rum: 1, rt: 150, roll: 1, back: 0, end: 0, crunch: 0 }, X0, 420); o.sen = X4.behind(o.st, X4.stand(o.st, 'sen', 678, { face: 1, pose: 'sit', dy: -6 })); X4.behind(o.st, X4.stand(o.st, 'ferra', 338, { face: 1, pose: 'cross' }));
    say(o, 'ferra', 'He has not moved since the lamp came on. Go.', '灯亮起来以后他就没动过。去吧。', 150);
  };
  const quiet = o => 96 - Math.min(3, o.falls) * 12, loud = o => 150 + Math.min(4, o.falls) * 36 + (o.falls ? 0 : 10);
  T.OV.glass7 = { update(o) {
    if (common(o)) return; const st = o.st, p = o.p; o.camX = clamp(o.x + 40, 440, 600);
    // the old line, somewhere under them
    if (--o.rt <= 0) { o.rum = o.rum ? 0 : 1; o.rt = o.rum ? loud(o) : quiet(o); if (o.rum) sfx('heavy'); }
    o.roll += ((o.rum && o.rt > 26 ? 1 : o.rum ? 0.45 : 0) - o.roll) * 0.12; if (o.rum && o.rt > 20) { if (o.k % 9 === 0) fx.shake(1, 5); if (o.k % 26 === 0) sfx('land'); if (o.k % 5 === 0) fx.dust(st.X(360 + Math.random() * 380), st.g - 150 * (Math.random() < 0.4 ? 1 : 0), 1, 0); }
    const heard = (n) => { o.heard++; o.noise = 0; o.crunch = 40; sfx('land'); fx.ring(st.X(o.x), st.g - 3, '#cfe8ff', 2, 26, 16); if (o.heard < 3) say(o, 'sen', o.heard === 1 ? 'One.' : 'Two.', o.heard === 1 ? '一。' : '二。', 70); else { o.back = 1; say(o, 'sen', 'Three. Again.', '三。再来。', 110); } };
    if (o.end) { o.end++; X4.pose(p, o.end < 60 ? 'reach' : 'talk2', 0); if (o.end === 30) say(o, 'sen', 'The third piece did not sound.', '第三块玻璃，没有响。', 150); if (o.end > 185) T.closeOv(); return; }
    if (o.back) { if (++o.back === 40) { o.falls++; o.heard = 0; o.noise = 0; o.x = o.from; o.y = o.vy = 0; o.white = 14; o.rum = 1; o.rt = loud(o); o.back = 0; } X4.pose(p, 'shock', 0); place(o); return; }
    if (o.crunch > 0) o.crunch--;
    const air = o.y > 0 || o.vy > 0, dir = (I.held('right') ? 1 : 0) - (I.held('left') ? 1 : 0), help = o.k > 9000 || o.falls > 6;
    if (dir) o.face = dir; const x0 = o.x; o.x = clamp(o.x + dir * (air ? 1.2 : 0.78), X0 - 8, X1 + 2); const moved = o.x !== x0;
    if (!air && I.hit('jump')) { o.vy = 3.5; sfx('jump'); }
    if (o.y > 0 || o.vy > 0) { o.y += o.vy; o.vy -= 0.19; if (o.y <= 0) { o.y = 0; o.vy = 0; fx.dust(st.X(o.x), st.g, 1, 0); if (!o.rum && !help && o.rt < quiet(o) - 8) { heard(); if (o.back) { place(o); return; } } } }
    if (o.y <= 0) {
      if (moved && !o.rum && o.rt < quiet(o) - 8 && !help) o.noise += 4; else o.noise = Math.max(0, o.noise - 0.5);   // (a few frames to stop in)
      if (moved) o.walk++; const bit = BITS.find(q => Math.abs(q[0] - o.x) < q[1] / 2); if (bit && !help) { if (o.crunch <= 0) { fx.spark(st.X(o.x), st.g - 2, '#cfe8ff', 8, 1.5); heard(); } o.x = bit[0] + (x0 < bit[0] ? -1 : 1) * (bit[1] / 2 + 3); } else if (o.noise >= 60) heard();
      if (o.x >= MID && o.from < MID && !o.back) { o.from = MID; sfx('blip', 900); }
      if (o.x >= X1 && !o.back) { o.end = 1; sfx('perfect'); }
    }
    X4.pose(p, o.y > 0 ? (o.vy > 0 ? 'jump' : 'fall') : moved ? 'walk' : 'idle', moved ? o.walk >> 3 : (o.k >> 5) % 2); p.face = o.face; place(o);
  } };
  function place(o) { const p = o.p; p.x = o.st.X(o.x); p.y = o.st.g - Math.round(o.y); p.vx = p.vy = 0; }
  function drawGlass(c, o) {
    const st = o.st, cx = Math.round(G.cam.x), g = Math.round(st.g - G.cam.y), X = x => Math.round(st.X(x) - cx), t = o.k;
    BITS.forEach((q, n) => { const m = Math.floor(q[1] / 8); for (let i = 0; i < m; i++) { const x = X(q[0] - q[1] / 2 + 4 + i * 8), h = 3 + ((i * 5 + n * 3) % 3); R(c, '#1c2a34', x - 4, g - 1, 9, 1); R(c, '#5f96a8', x - 4, g - 2, 8, 1); R(c, '#8fc6d8', x - 3, g - 4, 5, 2); R(c, '#8fc6d8', x - 1 + (i % 2), g - h - 3, 2, h); R(c, '#e8faff', x + (i % 2), g - h - 3, 1, 2); if (i === m >> 1) art.glow(c, x, g - 4, 14, '#8fd0e8', 0.28); if (((t >> 2) + i * 5 + n * 11) % 31 === 0) { R(c, '#ffffff', x, g - h - 3, 1, 3); R(c, '#ffffff', x - 1, g - h - 2, 3, 1); } } });
    // the old line's rumble as a wave, how long it goes on, and how much he has been heard
    const w = 150, x0 = 240 - w / 2; R(c, '#05060c', x0 - 6, 76, w + 12, 24); for (let i = 0; i < w; i += 2) { const h = 1 + Math.round(Math.abs(Math.sin(i * 0.31 + t * 0.4) * Math.sin(i * 0.083 - t * 0.17)) * 6 * o.roll); R(c, o.rum ? (o.rt < 30 ? '#ffb04a' : '#8fe0a0') : '#5a6078', x0 + i, 84 - h, 1, h * 2); }
    R(c, '#26304a', x0, 94, w, 2); R(c, o.rum ? (o.rt < 30 ? '#ffb04a' : '#8fe0a0') : '#d85a5a', x0, 94, Math.round(w * clamp(o.rt / (o.rum ? loud(o) : quiet(o)), 0, 1)), 2);
    for (let i = 0; i < 3; i++) { R(c, '#05060c', x0 + w + 12 + i * 11, 80, 9, 9); R(c, i < o.heard ? '#d85a5a' : '#3a3444', x0 + w + 13 + i * 11, 81, 7, 7); }
    if (o.noise > 4 && !o.end) { const x = X(o.x) - 12, y = g - Math.round(o.y) - 42; R(c, '#05060c', x - 1, y - 1, 26, 4); R(c, o.noise > 40 ? '#d85a5a' : '#ffb04a', x, y, Math.round(24 * Math.min(1, o.noise / 60)), 2); }
    if (o.k < 480 && !o.falls) banner(c, L('Walk only while the old line rumbles. In the quiet, stand still. K: over the glass', '旧线轰隆响的时候才走。安静了就站住。K：跳过玻璃'));
    if (!o.end && !o.back) {
      const q = BITS.find(b => b[0] - b[1] / 2 - o.x > -2 && b[0] - b[1] / 2 - o.x < 13), y = g - Math.round(o.y) - 46, need = 48;
      if (!o.rum || o.rt < 14) cue(c, o, X(o.x), y, '', L('Stand still', '站住')); else if (o.y <= 0) { if (q) { if (o.rt > need) cue(c, o, X(o.x), y, 'D + K', L('Jump the glass', '跳过玻璃')); else cue(c, o, X(o.x), y, '', L('Wait for the next rumble', '等下一次轰隆')); } else cue(c, o, X(o.x), y, 'D', L('Now walk', '现在走')); }
    }
    over(c, o);
  }
  const _td = T.draw; T.draw = function (ctx, o) { if (o.kind === 'post7') return drawPost(ctx, o); if (o.kind === 'glass7') return drawGlass(ctx, o); return _td.apply(this, arguments); };
  SW.partKit = { txt, sfx, common, say, over, banner, arrow, cue, view };   // (the played parts of chapter 10 use them too)
  X7.train = { BITS, X0, X1, bob, aimY, blocks, things };   // (for the tests)
})();
