'use strict';
// Shattered Worlds - The Hollow Crown, episode 13: THE RESCUE, as scenes for story mode (chapter 13). The film's own scene
// scripts. Each captor is fought by Kael and the hero he has just freed (js/story/boss-door.js): the film's scene is cut
// just before the hero's finishing move, and its second half is rebuilt from where everybody stood. The film's four live
// duels are gone: Orin and Mira are fought, and Ryo and Lux are staged by hand until their fights are built.
// The words are the film's Chinese; the English is in js/film/ep13-lines.js.
(function () {
  const MV = window.MV, SW = window.SW, fx = SW.fx, art = SW.art, VIO = '#b48cff', GOLD = '#ffe27a';
  // shared: other episodes call MV.crownBreak (copied from the second series' episode 5)
  const crownBreak = (S, a) => { a = S.who(a); S.impact(3); S.flash('#b48cff', 14); S.shake(8, 24); S.sfx('perfect'); S.sfx('explode'); fx.spark(a.x, a.y - 46, '#b48cff', 26, 4); fx.ring(a.x, a.y - 46, '#efe2ff', 4, 70, 26); a.crown = false; };
  MV.crownBreak = crownBreak;

  // ---- staging helpers
  // a slow push on whatever the camera holds, so that no shot stands still for a whole line
  const push = (S, frames, k) => S.fork(function* () { yield 40; S.camTo(S.cam.x, S.cam.y, S.cam.z * (k || 1.06), frames || 420, 'lin'); });
  // every line gets the slow push unless o.push === 0; long lines hold a little less after they are fully typed
  const say = function* (S, who, text, o) { o = Object.assign({ shot: false }, o); const n = MV.tr(text).length; if (o.hold == null && n > 16) o.hold = -Math.round((n - 16) * 7); if (o.push !== 0) push(S, 440, o.push); yield* S.say(who, text, o); };
  // a dash that reads as a dash: a puff of dust, afterimages on the way, dust where the feet bite again
  const dashTo = function* (S, a, x1, n) {
    const x0 = a.x, side = x1 > x0 ? 1 : -1; n = n || 10; a.face = side; S.pose(a, 'dash'); S.sfx('dash'); fx.dust(a.x, a.y, 3, -side);
    for (let i = 1; i <= n; i++) { const k = i / n; a.x = x0 + (x1 - x0) * (1 - (1 - k) * (1 - k)); if (i % 2 === 1) fx.ghost(SW.mvSheet(a.sheet, 'dash') || a.sheet, 'dash', 0, a.x, a.y, a.face < 0); yield 1; }
    fx.dust(a.x, a.y, 3, side);
  };
  // beaten, a warrior gets up and runs for the Crown
  const flee = (S, a, x, d, sp) => S.fork(function* () { yield d || 0; a.tremble = 0; S.pose(a, 'rise', 1); yield 12; a.face = x > a.x ? 1 : -1; S.sfx('dash'); yield* S.walk(a, x, sp || 3.2, 'run'); a.hidden = true; a.team = 'h'; });
  const up = function* (S, list) { list.forEach(a => S.pose(a, 'rise', 1)); yield 12; list.forEach(a => S.pose(a, 'idle')); };
  // the charge in Kael's hand: a knot of light with small arcs jumping out of it
  const crackle = (S, a, frames) => { const st = { n: frames || 60 }; S.addDraw((c, cx, cy, t) => {
    if (st.n <= 0 || a.hidden) return; st.n--; const hx = a.x + a.face * 11 - cx, hy = a.y - 25 * a.scale - cy; art.glow(c, hx, hy, 9 + (t % 5), GOLD, 0.6);
    for (let i = 0; i < 5; i++) { let x = hx, y = hy; const ang = (t * 0.7 + i * 1.3); c.fillStyle = i % 2 ? '#fff6c0' : GOLD; for (let s = 0; s < 5; s++) { x += Math.cos(ang + s * 0.9) * 2.2; y += Math.sin(ang * 1.3 - s) * 2.2; c.fillRect(Math.round(x), Math.round(y), 1, 1); } }
  }, 6); return st; };
  // 雷穿, Storm Pierce: the charge in the hand, the dash, the piercing thrust. o.onHit runs on the strike
  const stormPierce = function* (S, k, tgt, o) {
    o = o || {}; const side = tgt.x > k.x ? 1 : -1; k.face = side;
    S.frame([k, tgt], { frames: 16, zmax: 2.1 }); S.pose(k, 'charge'); S.sfx('charge'); S.aura(k, GOLD, 70); crackle(S, k, 96);
    S.cutin('kael', 70, { side: side > 0 ? 'l' : 'r', col: GOLD });
    S.fork(function* () { yield 8; yield* S.card([{ text: '雷 穿', size: 96, col: GOLD, ls: 30 }], 62, { fin: 6, fout: 14 }); });
    yield 72; S.shot(k, 'close', 0, side * 14); S.camTo(S.cam.x + side * 6, S.cam.y, S.cam.z * 1.08, 24, 'lin'); yield 24;
    S.speed = 0.45; S.speedLines(true, GOLD); S.frame([k, tgt], { frames: 6, zmax: 2.2, ease: 'out' });
    yield* dashTo(S, k, tgt.x - side * (o.gap || 20), 8);
    S.pose(k, 'a2', 1); S.impact(3); S.sfx('zap'); S.sfx('heavy'); S.bolt(k.x - side * 30, k.y - 24, tgt.x + side * 24, tgt.y - (o.h || 40), GOLD); fx.slash(tgt.x, tgt.y - (o.h || 40), side, 3, GOLD, 40);
    fx.ring(k.x + side * 12, k.y - 24, '#fff6c0', 3, 30, 14); S.shake(7, 18); if (o.onHit) o.onHit();
    yield 26; S.speed = 1; S.speedLines(false); yield 10;
    // the recoil carries him back out of the target's space
    S.knock(k, -side * (o.recoil == null ? 26 : o.recoil), 4, 14, 'guard'); fx.dust(k.x, k.y, 3, -side); yield 18; k.face = side;
  };
  // a curse mark of Hex's: a ring of teal sigils turning round the victim
  const curse = (S, a, frames) => { const st = { n: frames || 90 }; S.addDraw((c, cx, cy, t) => {
    if (st.n <= 0) return; st.n--; const X = a.x - cx, Y = a.y - 22 * a.scale - cy; c.fillStyle = '#80ffdb';
    for (let i = 0; i < 8; i++) { const an = t * 0.08 + i * Math.PI / 4, x = X + Math.cos(an) * 15, y = Y + Math.sin(an) * 6; c.globalAlpha = 0.5 + 0.5 * Math.sin(t * 0.3 + i); c.fillRect(Math.round(x), Math.round(y), 2, 2); c.fillRect(Math.round(x) - 1, Math.round(y) + 1, 1, 1); }
    c.globalAlpha = 1; art.glow(c, X, Y, 16, '#80ffdb', 0.18);
  }, 5); return st; };
  // one of Orin's doors: a violet frame standing on the floor, its inside turning
  const door = (S, x, o) => { o = o || {}; const st = { a: 0, x }; S.addDraw((c, cx, cy, t) => {
    if (st.a <= 0.01) return; const X = Math.round(st.x - cx), Y = Math.round(S.gy(st.x) - cy), w = 20, h = 40; c.globalAlpha = st.a;
    art.glow(c, X, Y - h / 2, 30, '#e04dff', 0.3); c.fillStyle = '#12061f'; c.fillRect(X - w / 2, Y - h, w, h);
    for (let i = 0; i < 14; i++) { const an = t * 0.06 + i * 0.9, r = (i * 3 + t * 0.3) % 9; c.fillStyle = i % 2 ? '#e04dff' : '#7a2aa8'; c.fillRect(Math.round(X + Math.cos(an) * r), Math.round(Y - h / 2 + Math.sin(an) * r * 1.8), 1, 1); }
    c.fillStyle = '#e04dff'; c.fillRect(X - w / 2 - 2, Y - h - 2, w + 4, 2); c.fillRect(X - w / 2 - 2, Y - h, 2, h); c.fillRect(X + w / 2, Y - h, 2, h);
    c.fillStyle = '#ffd0ff'; c.fillRect(X - w / 2 - 2, Y - h - 2, w + 4, 1); c.globalAlpha = 1;
  }, o.z == null ? -0.5 : o.z); S.tween(st, { a: 1 }, o.fin || 20, 'lin'); return st; };
  const shut = (S, d, col) => { fx.spark(d.x, S.gy(d.x) - 20, col || '#e04dff', 18, 3); fx.ring(d.x, S.gy(d.x) - 20, col || '#e04dff', 4, 34, 16); S.tween(d, { a: 0 }, 12, 'lin'); };
  // Mira's mirrors: oval silver frames on stands; in the dark glass Kael kneels (the lie she sells); they shatter
  const mirrors = (S, xs) => { const st = { broken: [], refl: [] }, RA = 9, RB = 17;
    const oval = (c, X, Yc, a, b, col) => { c.fillStyle = col; for (let dy = -b; dy <= b; dy++) { const hw = Math.round(a * Math.sqrt(1 - (dy * dy) / (b * b))); c.fillRect(X - hw, Yc + dy, hw * 2 + 1, 1); } };
    S.addDraw((c, cx, cy, t) => { xs.forEach((x, i) => { if (st.broken[i]) return; const X = Math.round(x - cx), Y = Math.round(S.gy(x) - cy), Yc = Y - 26;
      c.fillStyle = '#2a3048'; c.fillRect(X - 1, Y - 8, 3, 8); c.fillRect(X - 6, Y - 1, 13, 1);
      oval(c, X, Yc, RA + 2, RB + 2, '#1a1e30'); oval(c, X, Yc, RA + 1, RB + 1, '#c8d2ee'); oval(c, X, Yc, RA, RB, '#7a86a8'); oval(c, X, Yc, RA - 1, RB - 1, '#2c3450');
      c.fillStyle = '#e8eeff'; c.fillRect(X - 2, Yc - RB - 4, 5, 2); c.fillRect(X, Yc - RB - 6, 1, 2); }); }, -0.6);
    S.addDraw((c, cx, cy, t) => { xs.forEach((x, i) => { if (st.broken[i]) return; const X = Math.round(x - cx), Yc = Math.round(S.gy(x) - cy) - 26, sh = ((t * 0.35 + i * 13) % 36) - 18;
      c.globalAlpha = 0.32; c.fillStyle = '#e8f0ff'; for (let k = -(RB - 2); k <= RB - 2; k++) { const xx = Math.round(X + sh + k * 0.45), lim = (RA - 2) * Math.sqrt(Math.max(0, 1 - (k * k) / ((RB - 2) * (RB - 2)))); if (Math.abs(xx - X) < lim) c.fillRect(xx, Yc + k, 2, 1); } c.globalAlpha = 1; }); }, -0.5);
    xs.forEach((x, i) => { const r = S.add('mref' + i, { sheet: 'kael', x, y: S.gy(x) - 12, flat: true, pose: 'kneeldown', scale: 0.5, alpha: 0.8, z: -0.55, face: i % 2 ? -1 : 1 }); r.team = 'h'; r.noAim = true; st.refl[i] = r; });
    st.smash = i => { st.broken[i] = 1; if (st.refl[i]) st.refl[i].hidden = true; const x = xs[i], y = S.gy(x) - 26; fx.spark(x, y, '#e8f0ff', 20, 3); fx.debris(x, y, '#c8d4f0', 10); S.sfx('perfect'); }; return st; };
  // drifting ash in the Dunes
  const ash = S => S.addDraw((c, cx, cy, t) => { for (let i = 0; i < 46; i++) { const x = ((i * 97 + t * (0.5 + (i % 5) * 0.15)) % 520) - 20, y = ((i * 53 + t * (0.12 + (i % 3) * 0.05)) % 280) - 10; c.fillStyle = i % 4 ? 'rgba(210,200,190,0.55)' : 'rgba(120,110,120,0.6)'; c.fillRect(Math.round(x), Math.round(y), 1 + (i % 2), 1); } }, 30);
  // the Call far away: violet beams falling into the ground at the horizon (world space)
  const beams = (S, xs, gy) => { const st = { a: 0 }; S.addDraw((c, cx, cy, t) => { if (st.a <= 0) return; xs.forEach((x, i) => { const w = 3 + Math.sin(t * 0.2 + i) * 1.2, X = x - cx, Y = gy - cy; c.globalAlpha = st.a * (0.55 + 0.25 * Math.sin(t * 0.13 + i * 2)); c.fillStyle = VIO; c.fillRect(X - w / 2, Y - 300, w, 300); c.fillStyle = '#efe2ff'; c.fillRect(X - 0.5, Y - 300, 1, 300); art.glow(c, X, Y, 9, VIO, st.a * 0.35); }); c.globalAlpha = 1; }, -50); return st; };

  // the start of a hand-staged ultimate: the hero's ult art, a charge in close-up, a beat of slow motion
  // o.noBanner: no portrait panel (so not every pair ends on the same banner)
  const ultStart = function* (S, h, f, col, o) {
    const side = f.x > h.x ? 1 : -1; h.face = side; f.face = -side; if (!(o && o.noBanner)) S.cutin(h.id, 54, { art: 'ult_' + h.id, side: side > 0 ? 'l' : 'r', col });
    S.pose(h, 'charge'); S.aura(h, col, 50); S.sfx('charge'); S.shot(h, 'close', 16, side * 12); S.speed = 0.4; S.speedLines(true, col); yield 18; S.speed = 1; S.speedLines(false); return side;
  };
  // a name over a head on a side hero's first appearance (so the dock men, the smith and the rest can be told apart)
  const tag = (S, a, frames) => { const img = MV.pixText(MV.nameOf(a.id), 11, '#ffffff'), st = { n: frames || 150 }; S.addDraw((c, cx, cy) => {
    if (st.n <= 0 || a.hidden) return; st.n--; c.globalAlpha = Math.min(1, st.n / 20); const X = Math.round(a.x - cx - img.width / 2), Y = Math.round(a.y - 54 * (a.scale || 1) - cy - img.height);
    c.fillStyle = 'rgba(8,6,18,0.7)'; c.fillRect(X - 2, Y - 1, img.width + 4, img.height + 2); c.fillStyle = MV.colOf(a.id) || '#ffffff'; c.fillRect(X - 2, Y + img.height + 1, img.width + 4, 1); c.drawImage(img, X, Y); c.globalAlpha = 1; }, 8); };
  ['sen', 'brakk', 'aldric', 'sora', 'hollis'].forEach(id => MV.img('/assets/source/ult_' + id + '.png'));
  MV.e13h = { ultStart, tag, dashTo, ledger: null, vaelFace: null };
  // Hollis's ledger, open in his off hand; st.w = writing (a nib moving along the line)
  const ledger = (S, a) => { const st = { on: 1, w: 0 }; S.addDraw((c, cx, cy, t) => { if (!st.on || a.hidden) return; const X = Math.round(a.x - a.face * 2 - cx), Y = Math.round(a.y - 26 * (a.scale || 1) - cy);
    c.fillStyle = '#3a2414'; c.fillRect(X - 7, Y - 1, 14, 9); c.fillStyle = '#efe4c8'; c.fillRect(X - 6, Y, 6, 7); c.fillRect(X + 1, Y, 6, 7); c.fillStyle = '#8a7a60'; for (let r = 0; r < 3; r++) { c.fillRect(X - 5, Y + 2 + r * 2, 4, 1); c.fillRect(X + 2, Y + 2 + r * 2, r === 2 && st.w ? ((t >> 2) % 5) : 4, 1); }
    if (st.w) { const nx = X + 2 + ((t >> 2) % 5); c.fillStyle = '#1a1008'; c.fillRect(nx, Y + 3, 1, 3); c.fillRect(nx + 1, Y + 1, 1, 2); } }, 2); return st; };
  // Vael's face: candle light from below on the cheeks and two lit eyes, so the king reads as a face and not a mass
  const vaelFace = (S, v, st) => S.addDraw((c, cx, cy, t) => { if (!st.a || v.hidden) return; const k = v.scale || 1, X = v.x + v.face * 3 * k - cx, Y = v.y - 98 * k - cy;
    c.globalCompositeOperation = 'lighter'; art.glow(c, X, Y + 6 * k, 15 * k, '#ffb060', 0.32 * st.a); c.globalCompositeOperation = 'source-over';
    const e = Math.max(1, Math.round(k)); [-1, 1].forEach(s2 => { const ex = Math.round(X + s2 * 4 * k), ey = Math.round(Y); c.fillStyle = '#f4ecff'; c.fillRect(ex - e, ey, e * 2, e); art.glow(c, ex, ey, 5 * k, VIO, 0.55 * st.a); }); }, 5);
  const capFx = () => { if (fx.flashT > fx.flashMax * 0.35) fx.flashT = fx.flashMax * 0.35; };
  MV.e13h.ledger = ledger; MV.e13h.vaelFace = vaelFace;
  // Nami's ultimate: the tide she waited three days for rises out of the puddles and carries the foe away
  const tide = function* (S, h, f, line) {
    const col = '#6ac8ff', side = yield* ultStart(S, h, f, col), g = S.gy(h.x), x0 = h.x + side * 10, st = { x: x0, h: 0 }, end = f.x + side * 70;
    S.frame([h, f, { x: end + side * 20, y: g, scale: 1 }], { frames: 10, zmax: 1.7 }); S.pose(h, 'cast', 1); S.sfx('explode'); S.impact(2);
    S.addDraw((c, cx, cy, t) => { if (st.h < 0.5) return; const a = Math.min(x0, st.x), b = Math.max(x0, st.x), L = Math.max(1, b - a), Y = Math.round(g - cy);
      for (let x = a; x <= b; x += 2) { const k = side > 0 ? (x - a) / L : (b - x) / L, hh = Math.max(0, Math.round(st.h * (0.3 + 0.7 * Math.sin(k * Math.PI * 0.5)) + Math.sin(x * 0.3 + t * 0.4) * 2)), X = Math.round(x - cx);
        c.fillStyle = '#1d5f96'; c.fillRect(X, Y - hh, 2, hh); c.fillStyle = '#3f9ad8'; c.fillRect(X, Y - hh, 2, Math.min(hh, 5)); c.fillStyle = '#d8f4ff'; c.fillRect(X, Y - hh, 2, 1); }
      const fx0 = Math.round(st.x - cx), fy = Math.round(g - st.h - cy); c.fillStyle = '#d8f4ff'; c.fillRect(fx0 - side * 3, fy - 3, 6, 3); c.fillRect(fx0 + side * 2, fy, 3, 5); }, 1);
    S.tween(st, { h: 36 }, 14, 'lin'); let hit = false;
    for (let i = 1; i <= 30; i++) { st.x = x0 + (end - x0) * (i / 30); if (i % 3 === 0) fx.spark(st.x, g - st.h, '#d8f4ff', 3, 2);
      if (!hit && (st.x - f.x) * side >= -4) { hit = true; S.speed = 0.45; S.sfx('heavy'); S.hit(f, { col, heavy: true, shake: 9, stop: 10 }); S.blast(f.x, f.y - 20, col, 60, true); S.knock(f, side * 76, 30, 40, 'fallen'); } yield 1; }
    yield 20; S.speed = 1; S.tween(st, { h: 0 }, 40, 'lin'); yield 30; S.pose(h, 'idle');
    yield* S.say(h, line, { shot: 'mid', cps: 15, hold: -10 });
  };
  // Brann's ultimate: an uppercut that throws the foe up, a leap after them, and a slam that cracks the street
  const slam = function* (S, h, f, line) {
    const col = '#c1121f', side = yield* ultStart(S, h, f, col), fy = f.y;
    S.frame([h, f, { x: f.x, y: fy - 70, scale: 1 }], { frames: 10, zmax: 1.6 }); yield* dashTo(S, h, f.x - side * 20, 8);
    S.pose(h, 'launcher', 0); yield 5; S.pose(h, 'launcher', 1); S.sfx('heavy'); fx.slash(f.x, f.y - 30, side, 3, col, 36); S.hit(f, { col, shake: 6, stop: 8 });
    f.fly = true; S.pose(f, 'hurt'); S.tween(f, { y: fy - 70 }, 22, 'lin'); yield 10;
    S.jumpTo(h, f.x - side * 8, fy - 70, 8, 14, 'air'); yield 16; S.pose(h, 'air'); S.sfx('swing'); fx.slash(f.x, fy - 90, side, 2, col, 34); S.hit(f, { col, heavy: true, shake: 6, stop: 8 });
    S.speed = 0.45; S.speedLines(true, col); S.tween(f, { y: fy }, 12, 'lin'); S.tween(h, { y: fy }, 14, 'lin'); yield 13;
    // the contact, held: the fist on her, both in colour, a red ring, before the street breaks (no white wash over the blow)
    f.flash = 0; h.flash = 0; S.pose(f, 'hurt'); S.pose(h, 'a4', 1); fx.ring(f.x, fy - 14, col, 4, 30, 14); fx.spark(f.x, fy - 14, '#ffd0c0', 16, 3); S.sfx('heavy'); S.freeze = 12; yield 1;
    f.y = fy; h.y = fy; f.fly = false; S.pose(f, 'fallen');
    S.sfx('explode'); S.blast(f.x, fy - 8, col, 80, true); fx.ring(f.x, fy, col, 6, 60, 20); fx.debris(f.x, fy - 4, '#8a5a3a', 14); S.shake(10, 24);
    yield 30; S.speed = 1; S.speedLines(false); yield 10; S.pose(h, 'idle');
    yield* S.say(h, line, { shot: 'mid', cps: 15, hold: -10 });
  };
  // Ferra's ultimate: the wrench comes down on the yard floor; a crack runs to the foe and the floor throws them
  const quake = function* (S, h, f, line) {
    const col = '#ff9a4a', side = yield* ultStart(S, h, f, col), g = S.gy(h.x);
    S.frame([h, f], { frames: 10, zmax: 2.3 }); yield* dashTo(S, h, f.x - side * 46, 8);
    S.pose(h, 'a4', 0); yield 10; S.speed = 0.4; S.speedLines(true, col); S.pose(h, 'a4', 1); S.sfx('heavy'); S.impact(3);
    const wx = h.x + side * 16, cr = { x: wx, on: true }; fx.ring(wx, g - 2, col, 6, 50, 18); fx.debris(wx, g - 4, '#8a6a4a', 12); fx.dust(wx, g, 5, side); S.shake(9, 20);
    S.addDraw((c, cx, cy, t) => { if (!cr.on) return; const a = Math.min(wx, cr.x), b = Math.max(wx, cr.x); for (let x = a; x <= b; x += 2) { const j = ((x * 13) % 5) - 2; c.fillStyle = '#ffd9a0'; c.fillRect(Math.round(x - cx), Math.round(g - 1 + j * 0.5 - cy), 2, 1); c.fillStyle = col; c.fillRect(Math.round(x - cx), Math.round(g - 2 + j * 0.5 - cy), 1, 1); } art.glow(c, cr.x - cx, g - 3 - cy, 12, col, 0.6); }, -0.4);
    for (let i = 0; i < 12; i++) { cr.x += side * ((f.x - wx) * side) / 12; if (i % 3 === 0) fx.spark(cr.x, g - 2, col, 3, 2); yield 1; }
    S.hit(f, { col, heavy: true, shake: 10, stop: 10 }); S.blast(f.x, f.y - 14, col, 72, true); fx.slash(f.x, f.y - 30, side, 3, col, 40); fx.debris(f.x, g - 4, '#8a6a4a', 14); S.knock(f, side * 34, 18, 32, 'fallen');
    yield 34; S.speed = 1; S.speedLines(false); cr.on = false; yield 14; S.pose(h, 'idle'); S.frame([h, f], { frames: 16, zmax: 2.5 }); yield 12;
    yield* S.say(h, line, { shot: false, cps: 15, hold: -10 });
  };
  // Rook's ultimate, the film's way: three of him come out of the smoke, one after another, and the real one ends it
  const crowd = function* (S, h, f, line) {
    const col = '#2ec4b6', side = yield* ultStart(S, h, f, col), g = S.gy(f.x), cl = [];
    S.frame([h, f, { x: f.x + side * 40, y: g, scale: 1 }], { frames: 10, zmax: 2.2 });
    const plan = [[f.x + side * 34, 'a1', 1, 0], [f.x - side * 20, 'air', 2, 46], [f.x + side * 30, 'sweep', 3, 0]];
    for (let i = 0; i < 3; i++) {
      const [px, ps, k, up] = plan[i]; fx.spark(px, g - 20 - up, '#aab4b8', 16, 2); fx.ring(px, g - 20 - up, '#cfd8dc', 4, 22, 12); S.sfx('tele');
      const c = S.add('rclone' + i, { sheet: 'rook', x: px, y: g - up, flat: true, fly: up > 0, face: f.x > px ? 1 : f.x < px ? -1 : -side, alpha: 0.72, pose: 'guard' }); c.team = 'h'; cl.push(c); yield 8;
      if (up) { S.pose(c, 'air'); S.tween(c, { y: g - 8 }, 10, 'in'); yield 8; } else { S.pose(c, ps, 0); yield 6; }
      S.pose(c, ps, 1); S.sfx('swing'); fx.slash(f.x, f.y - 18 - i * 6, i === 1 ? side : c.face, k, col, 28); S.hit(f, { col, shake: 4, stop: 5 }); S.pose(f, 'hurt'); yield 16;
      fx.spark(c.x, c.y - 20, '#aab4b8', 12, 2); S.tween(c, { alpha: 0 }, 10, 'lin'); yield 4;
    }
    S.speed = 0.4; S.speedLines(true, col); yield* dashTo(S, h, f.x - side * 22, 8); S.pose(h, 'special', 1); S.impact(3); S.sfx('heavy');
    S.hit(f, { col, heavy: true, shake: 10, stop: 10 }); S.blast(f.x, f.y - 20, col, 70, true); fx.slash(f.x, f.y - 24, side, 3, col, 40); S.knock(f, side * 44, 30, 36, 'fallen');
    yield 34; S.speed = 1; S.speedLines(false); cl.forEach(c => { c.hidden = true; }); yield 12; S.pose(h, 'idle'); S.frame([h, f], { frames: 16, zmax: 2.5 }); yield 12;
    yield* S.say(h, line, { shot: false, cps: 15, hold: -10 });
  };
  // the Surface town around Brann: clay houses with tiled pitched roofs and flat roofs with parapets and water tanks, shutters,
  // a hanging shop board on each, lit windows, broken planks and rubble at their feet, and roofs on fire (behind everything)
  const houses = (S, g) => {
    const H = [[-6, 58, 50, 'p', 1, '铁'], [90, 46, 40, 'f', 0, '面'], [176, 62, 56, 'p', 1, '药'], [262, 50, 44, 'f', 1, '茶'], [330, 56, 52, 'p', 0, '布'], [414, 70, 46, 'p', 1, '酒']];
    const boards = H.map(h => MV.pixText(h[5], 9, '#ffe2b0'));
    S.addDraw((c, cx, cy, t) => { H.forEach(([x, w, h, kind, burn], k) => {
      const X = Math.round(x - cx), Y = Math.round(g - 8 - cy), wall = k % 2 ? '#6a4a36' : '#7a5640', dark = '#3a2618', hi = k % 2 ? '#8a6448' : '#946a4c';
      c.fillStyle = dark; c.fillRect(X - 1, Y - h - 1, w + 2, h + 1); c.fillStyle = wall; c.fillRect(X, Y - h, w, h);
      // plaster courses, a lit edge on the left, a stone plinth, cracks and soot
      c.fillStyle = k % 2 ? '#5a3c2c' : '#684834'; for (let yy = Y - h + 6; yy < Y; yy += 7) c.fillRect(X, yy, w, 1);
      c.fillStyle = hi; c.fillRect(X, Y - h, 1, h); c.fillStyle = '#4a4440'; c.fillRect(X - 1, Y - 5, w + 2, 5); c.fillStyle = '#5e5852'; for (let xx = X; xx < X + w; xx += 7) c.fillRect(xx, Y - 5, 5, 2);
      c.fillStyle = dark; for (let i = 0; i < 6; i++) c.fillRect(X + 6 + ((k * 17 + i * 9) % (w - 10)), Y - h + 22 + i * 2 + (i % 2), 1 + (i % 2), 2);
      if (burn) { c.globalAlpha = 0.45; c.fillStyle = '#1a1210'; c.fillRect(X + 2, Y - h, w - 4, 7); c.fillRect(X + 6, Y - h + 7, w - 14, 4); c.globalAlpha = 1; }
      // windows with shutters (one hanging loose), lit or dark
      for (let wx = X + 6, j = 0; wx < X + w - 8; wx += 14, j++) { const lit = ((wx + k * 7) % 3) !== 0, wy = Y - h + 10;
        c.fillStyle = dark; c.fillRect(wx - 1, wy - 1, 8, 9); c.fillStyle = lit ? (burn ? '#ff9a3a' : '#ffcf6a') : '#24160e'; c.fillRect(wx, wy, 6, 7); c.fillStyle = dark; c.fillRect(wx + 3, wy, 1, 7); c.fillRect(wx, wy + 3, 6, 1); if (lit) art.glow(c, wx + 3, wy + 3, 6, '#ff8a2a', 0.25);
        c.fillStyle = '#4a2e1e'; if ((j + k) % 3 === 1) { c.fillRect(wx - 3, wy + 2, 2, 7); c.fillRect(wx - 4, wy + 8, 2, 2); } else { c.fillRect(wx - 3, wy - 1, 2, 9); c.fillRect(wx + 7, wy - 1, 2, 9); }
        c.fillStyle = '#5a3a26'; c.fillRect(wx - 2, wy + 8, 10, 1); }
      // the door: a frame, planks, a step
      const dxp = X + Math.round(w / 2) - 5; c.fillStyle = '#2a1a10'; c.fillRect(dxp - 1, Y - 16, 12, 16); c.fillStyle = '#4a2e1c'; c.fillRect(dxp, Y - 15, 10, 15); c.fillStyle = '#2a1a10'; c.fillRect(dxp + 3, Y - 15, 1, 15); c.fillRect(dxp + 6, Y - 15, 1, 15); c.fillStyle = '#c89a4a'; c.fillRect(dxp + 8, Y - 8, 1, 1); c.fillStyle = '#5e5852'; c.fillRect(dxp - 2, Y - 1, 14, 1);
      if (kind === 'p') {
        // a tiled roof: rows of half-round tiles, offset each row, a ridge cap, eaves that overhang
        const top = Y - h - 18; for (let i = 0; i <= 18; i++) { const hw = Math.round((w / 2 + 5) * (i / 18)), ry = top + i, l = X + Math.round(w / 2) - hw;
          c.fillStyle = i < 2 ? dark : '#5a2a20'; c.fillRect(l, ry, hw * 2, 1);
          if (i >= 2) { c.fillStyle = i % 3 === 0 ? '#3a1610' : '#7a3a28'; const off = (Math.floor(i / 3) % 2) * 2; for (let tx = l + off; tx < l + hw * 2; tx += 4) c.fillRect(tx, ry, 1, 1); if (i % 3 === 1) { c.fillStyle = '#8a4a32'; for (let tx = l + off + 1; tx < l + hw * 2 - 1; tx += 4) c.fillRect(tx, ry, 2, 1); } } }
        c.fillStyle = '#2a120c'; c.fillRect(X - 6, Y - h, w + 12, 2); c.fillStyle = '#6a3424'; c.fillRect(X - 6, Y - h, w + 12, 1); c.fillStyle = '#3a1a12'; c.fillRect(X + Math.round(w / 2) - 2, top - 1, 4, 2);
      } else {
        // a flat roof: parapet with a coping, a water tank on legs, a chimney
        c.fillStyle = '#4a2a1e'; c.fillRect(X - 3, Y - h - 5, w + 6, 5); c.fillStyle = '#6a4a36'; c.fillRect(X - 3, Y - h - 5, w + 6, 1); c.fillStyle = dark; c.fillRect(X - 3, Y - h - 1, w + 6, 1);
        const tx = X + w - 18; c.fillStyle = '#2a2420'; c.fillRect(tx + 1, Y - h - 9, 1, 4); c.fillRect(tx + 10, Y - h - 9, 1, 4); c.fillStyle = '#4a5058'; c.fillRect(tx - 1, Y - h - 19, 14, 10); c.fillStyle = '#6a727a'; c.fillRect(tx - 1, Y - h - 19, 14, 1); c.fillRect(tx - 1, Y - h - 14, 14, 1);
        c.fillStyle = '#3a2a22'; c.fillRect(X + 6, Y - h - 13, 6, 8); c.fillStyle = '#2a1e18'; c.fillRect(X + 5, Y - h - 14, 8, 2);
      }
      // the shop board on its bracket, swinging a little in the heat
      { const bx = X + (k % 2 ? w - 4 : 4), by = Y - h + 24, sw = Math.round(Math.sin(t * 0.05 + k) * 1), b = boards[k], bw = b.width + 4, bh = b.height + 3, bl = bx - Math.round(bw / 2) + sw;
        c.fillStyle = '#2a1a10'; c.fillRect(bx - 5, by - 3, 10, 1); c.fillRect(bl + 2, by - 3, 1, 3); c.fillRect(bl + bw - 3, by - 3, 1, 3);
        c.fillStyle = '#1a0e08'; c.fillRect(bl - 1, by - 1, bw + 2, bh + 2); c.fillStyle = k % 2 ? '#7a2a1c' : '#5a3a20'; c.fillRect(bl, by, bw, bh); c.fillStyle = '#c89a4a'; c.fillRect(bl, by, bw, 1); c.drawImage(b, bl + 2, by + 1); }
      // at its feet: broken planks leaning on the wall and a heap of fallen roof tiles
      const fx0 = X + (k % 2 ? 4 : w - 14); c.fillStyle = '#5a3a24'; for (let i = 0; i < 3; i++) { const lx = fx0 + i * 3; for (let yy = 0; yy < 14 - i * 3; yy++) c.fillRect(lx + Math.round(yy * 0.35), Y - yy, 2, 1); }
      c.fillStyle = '#3a2418'; c.fillRect(fx0 - 1, Y - 1, 12, 1);
      const rx = X + (k % 2 ? w - 16 : 8); for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? '#7a3a28' : '#4a4440'; c.fillRect(rx + ((i * 5) % 12), Y - 1 - Math.floor(i / 3) * 2 - (i % 2), 3, 2); }
      if (burn) { const top = Y - h - (kind === 'p' ? 18 : 5), n = Math.round(w / 6);
        art.glow(c, X + w / 2, top - 2, w * 0.45, '#ff6a1a', 0.2 + 0.05 * Math.sin(t * 0.3 + k));
        for (let i = 0; i < n; i++) { const fxp = X + 3 + i * (w - 6) / Math.max(1, n - 1), base = kind === 'p' ? top + Math.round(Math.abs(i - (n - 1) / 2) / ((n - 1) / 2 || 1) * 16) : top, ph = t * 0.23 + i * 1.9 + k, hh = Math.round((4 + 13 * (0.5 + 0.5 * Math.sin(ph))) * (0.45 + 0.55 * (((i * 37 + k * 11) % 7) / 6)));
          for (let yy = 0; yy < hh; yy++) { const q = yy / hh, half = Math.max(0, Math.round((1 - q) * 2.4)); c.fillStyle = q < 0.3 ? '#fff0a0' : q < 0.6 ? '#ffb02a' : q < 0.85 ? '#ff6a1a' : '#b8301a'; c.fillRect(Math.round(fxp - half + Math.sin(ph * 1.4 + yy * 0.5) * q * 1.5), base - yy, half * 2 + 1, 1); } }
        for (let i = 0; i < 5; i++) { const sy = ((t * 0.4 + i * 23 + k * 11) % 60), sx = X + w / 2 + Math.sin(t * 0.03 + i) * 6 + sy * 0.3; c.globalAlpha = 0.35 * (1 - sy / 60); c.fillStyle = '#2a2024'; c.fillRect(Math.round(sx) - 3, top - 14 - Math.round(sy), 7, 5); } c.globalAlpha = 1; }
    }); }, -2.8);
  };
  // a chunk of scrap thrown in an arc from a hand to a target; onHit runs on contact
  const toss = (S, a, tgt, frames, onHit) => { const x0 = a.x + a.face * 10, y0 = a.y - 28, st = { k: 0, on: true }; S.addDraw((c, cx, cy, t) => { if (!st.on) return; const k = st.k, x = x0 + (tgt.x - x0) * k - cx, y = y0 + (tgt.y - 22 - y0) * k - Math.sin(k * Math.PI) * 24 - cy, r = t * 0.5;
      c.save(); c.translate(Math.round(x), Math.round(y)); c.rotate(r); c.fillStyle = '#3a2a22'; c.fillRect(-4, -3, 8, 6); c.fillStyle = '#8a6a4a'; c.fillRect(-3, -2, 6, 4); c.fillStyle = '#c89a6a'; c.fillRect(-3, -2, 3, 1); c.restore(); }, 2);
    return S.fork(function* () { for (let i = 1; i <= frames; i++) { st.k = i / frames; yield 1; } st.on = false; fx.debris(tgt.x, tgt.y - 22, '#8a6a4a', 8); if (onHit) onHit(); }); };

  // ======================================================================== cold open: the Ash Dunes
  MV.scene('e13_a_dunes', function* (S) {
    S.open('dunes', { fade: 70 }); S.bounds(20, 620); S.music('silence'); S.tint('#3a2a40', 0.18, 1); ash(S);
    const kx = 170, g = S.gy(kx), B = beams(S, [kx + 250, kx + 282, kx + 318], g - 46);
    S.props([['rock', 84, { w: 22, h: 12, v: 2 }], ['rubble', 124, { w: 30 }], ['car', 236, { col: 'rust', w: 46, dy: 6 }], ['rock', 300, { w: 14, h: 8, v: 5 }], ['flag', 330, { col: 'canvas', h: 30, fh: 10, w: 14 }], ['scrap', 52, { w: 30, h: 12, z: 1 }]]);
    const kael = S.add('kael', { x: kx - 92, face: 1, pose: 'walk' });
    // the man in the wind: he is still walking from the first frame, slow and bent, the camera beside him; the legs give out
    S.camSet(kx - 60, g - 44, 1.9); S.place('灰烬沙丘', '一招之后'); S.go(kael, kx, 0.62, 'walk', 'stagger');
    const trk = S.fork(function* () { for (; ;) { S.cam.x += (kael.x + 26 - S.cam.x) * 0.08; S.cam.y += (g - 40 - S.cam.y) * 0.05; S.cam.z += (2.3 - S.cam.z) * 0.012; yield 1; } });
    S.fork(function* () { for (let i = 0; i < 5; i++) { yield 26; fx.dust(kael.x, g, 2, -1); } });
    yield 3; while (kael.pose === 'walk') yield 1; S.kill(trk);
    S.pose(kael, 'stagger'); kael.tremble = 1; yield 18; S.pose(kael, 'kneeldown'); S.sfx('land'); fx.dust(kael.x, g, 4, 1); S.shake(1, 8); S.shot(kael, 2.6, 0, 6); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.08, 100, 'lin'); yield 40; S.music('lore');
    S.shot(kael, 'xclose', 0, 6); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 200, 'lin'); yield 30;
    yield* say(S, 'kael', '……一招。', { pose: 'kneeldown', keep: true, cps: 6, push: 0, hold: 20 });
    // the hand: a spark, and it dies
    kael.tremble = 0; S.pose(kael, 'kneelup'); S.shot(kael, 'close', 20, 10); yield 26; crackle(S, kael, 30); S.sfx('zap'); yield 34; fx.spark(kael.x + 11, kael.y - 25, '#8a7a60', 6, 1); yield 30;
    yield* say(S, 'kael', '一招就趴下。在粉碎场，这叫废品。', { pose: 'kneelup', keep: true, cps: 11 });
    S.pose(kael, 'rise', 1); yield 14; S.pose(kael, 'idle'); S.frame([kael, { x: kx + 90, y: g, scale: 1 }], { frames: 30, zmax: 2.1 }); yield 20;
    yield* say(S, 'kael', '废品我熟。拆开，还能用。', { pose: 'cross', keep: true });
    // out of the crown's shadow: the dawn stopped at its edge like water at a wall
    S.music('resolve'); kael.face = 1; S.frame([kael, { x: kx + 200, y: g, scale: 1 }], { frames: 30, zmax: 1.6 }); S.go(kael, 700, 2.8, 'run'); yield 70;
    yield* S.close(30);
    yield* S.title(13, '营救', 'EPISODE 13 · THE RESCUE');
  });

  // ======================================================================== door one: Ferra, and Hex
  MV.scene('e13_b_yard', function* (S) {
    S.open('yard'); MV.img('/assets/source/ult_ferra.png'); S.bounds(10, 520); S.music('tension'); S.tint(VIO, 0.05, 1); const g = S.gy(240);
    S.props([['scrap', 60, { w: 50, h: 22, v: 1 }], ['car', 120, { col: 'rust', w: 44, dy: 3 }], ['crate', 450, { n: 2, mark: 'X' }], ['barrel', 410, { col: 'rust', fire: true }], ['scrap', 548, { w: 60, h: 26, v: 3 }],
      ['hanglight', 196, { top: 120, h: 70, flicker: true }], ['sign', 166, { text: '粉碎场', col: '#3a2a1a', tc: '#ffcf6a', h: 50, z: -2 }], ['pipe', 300, { w: 80, h: 6, r: 4, z: -2, valve: 20, steam: true }], ['rubble', 236, { w: 22, z: 1 }], ['barrel', 24, { col: 'steel', z: 1 }], ['scrap', 360, { w: 30, h: 10, v: 6, z: -2 }]]);
    const ferra = S.add('ferra', { x: 262, face: -1, crown: true, pose: 'guard' }), hex = S.add('hex', { x: 336, face: -1, pose: 'cross' });
    const kael = S.add('kael', { x: -20, y: g, flat: true, face: 1 });
    S.cut([ferra, hex], { zmax: 2 }); S.place('粉碎场', '深线 · 第一扇门'); yield 40;
    yield* say(S, 'hex', '分好了吗？铜归铜，骨头归骨头。', { pose: 'talk2', to: 'ferra' });
    S.frame([{ x: 150, y: g, scale: 1 }, ferra], { frames: 30, zmax: 1.8 }); yield* S.walk(kael, 190, 2.8, 'run'); S.pose(kael, 'idle');
    // the crowned Ferra swings at him; he catches the wrench in his hand
    S.frame([kael, ferra], { frames: 14, zmax: 2.3 }); yield 10; S.pose(ferra, 'a3', 0); yield 6; yield* MV.ep13.wrench(S, kael); S.pose(ferra, 'a3', 1); S.sfx('swing'); S.pose(kael, 'guard'); yield 3;
    fx.spark(kael.x + 12, kael.y - 26, '#ffd9a0', 16, 3); fx.ring(kael.x + 12, kael.y - 26, '#ffd9a0', 3, 22, 12); S.sfx('perfect'); S.shake(4, 12); S.freeze = 6; yield 24;
    S.shot(kael, 'close', 0, 14); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 200, 'lin');
    yield* say(S, 'kael', '费拉。是我。你从废铁堆里捡回来的那个。', { pose: 'guard', keep: true, push: 0 });
    S.shot(ferra, 'close', 0, -12);
    yield* say(S, 'ferra', '……废品。', { pose: 'guard', keep: true, cps: 6, push: 0 });
    S.pose(kael, 'reach');
    // hand one: he takes the crown off her head with his bare hand
    S.shot(ferra, 'close', 10, -6); yield 12; crownBreak(S, ferra); S.tint(VIO, 0, 50); S.pose(ferra, 'stagger'); yield 30; S.pose(ferra, 'kneel'); S.pose(kael, 'idle'); S.music('calm'); yield 30;
    S.frame([kael, ferra], { frames: 30, zmax: 2.3 });
    yield* up(S, [ferra]); S.shot(ferra, 'close', 24, -10);
    yield* say(S, 'ferra', '行。这笔记我账上。', { pose: 'cross', keep: true });
    // Hex is not done: the curse goes for Ferra, Kael steps into it
    S.music('battle'); S.frame([kael, ferra, hex], { frames: 24, zmax: 2 });
    S.pose(hex, 'cast', 1); S.sfx('tele'); yield 6; S.go(kael, ferra.x + 26, 3, 'run'); yield 14; kael.face = 1; S.pose(kael, 'hurt'); S.hit(kael, { col: '#80ffdb', shake: 5, stop: 8 }); fx.ring(kael.x, kael.y - 22, '#80ffdb', 4, 30, 16); const ck = curse(S, kael, 220);
    // the curse throws him back behind her, out of the fight's way
    S.knock(kael, -58, 8, 18, 'kneel'); yield 22; kael.tremble = 1; S.frame([kael, ferra, hex], { frames: 20, zmax: 2.3 }); yield 20;
    yield* say(S, 'ferra', '在我的场子里，动我捡的人？', { pose: 'angry', keep: true, cps: 12, push: 0 });
    // Ferra's fight: parry, counter, a curse; Kael's hand on her back burns it off; a sweep, an air attack met by a launcher, the finisher
    S.pose(ferra, 'guard'); S.frame([ferra, hex], { frames: 20, zmax: 2.3 }); yield 24;
    yield* dashTo(S, hex, ferra.x + 40, 10); hex.face = -1; S.pose(hex, 'a1', 0); yield 8; S.pose(hex, 'a1', 1); S.sfx('swing'); yield 3; fx.spark(ferra.x + 10, ferra.y - 24, '#ffffff', 12, 3); S.sfx('perfect'); S.freeze = 5; yield 14;
    S.pose(ferra, 'a2', 0); yield 7; S.pose(ferra, 'a2', 1); S.sfx('swing'); fx.slash(hex.x - 6, hex.y - 24, 1, 2, '#ff9a4a', 30); S.hit(hex, { col: '#ff9a4a', shake: 4, stop: 6 }); S.knock(hex, 14, 6, 16, 'guard'); yield 34; S.pose(ferra, 'guard'); yield 10;
    S.pose(hex, 'cast', 0); yield 10; S.pose(hex, 'cast', 1); S.sfx('tele'); const cf = curse(S, ferra, 300); S.pose(ferra, 'stagger'); fx.ring(ferra.x, ferra.y - 22, '#80ffdb', 4, 26, 14); yield 30;
    // hand one, again: he gets up under his own curse and lays his charged hand on her back
    S.frame([kael, ferra], { frames: 16, zmax: 2.3 }); yield 10; kael.tremble = 0; S.pose(kael, 'rise', 1); yield 10; yield* S.walk(kael, ferra.x - 16, 1, 'walk'); kael.face = 1; S.pose(kael, 'reach'); crackle(S, kael, 40); S.sfx('charge'); yield 22;
    S.sfx('zap'); S.aura(ferra, GOLD, 30); cf.n = 0; ck.n = 0; fx.spark(ferra.x - 4, ferra.y - 26, GOLD, 18, 2); fx.ring(ferra.x, ferra.y - 22, GOLD, 4, 30, 14); fx.spark(ferra.x, ferra.y - 22, '#80ffdb', 16, 3); fx.spark(kael.x, kael.y - 22, '#80ffdb', 10, 2); S.pose(ferra, 'guard'); yield 20; S.go(kael, kael.x - 44, 0.9, 'walk', 'idle'); yield 10;
    S.frame([ferra, hex], { frames: 12, zmax: 2.3 }); S.pose(kael, 'idle'); yield 8;
    S.pose(ferra, 'launcher', 0); yield 7; S.pose(ferra, 'launcher', 1); S.sfx('swing'); fx.slash(hex.x - 4, hex.y - 30, 1, 2, '#ff9a4a', 32); S.hit(hex, { col: '#ff9a4a', shake: 5, stop: 7 }); S.knock(hex, 14, 46, 34, 'fallen'); yield 40; S.pose(hex, 'rise', 1); yield 10; S.pose(hex, 'stagger'); S.pose(ferra, 'guard');
    // Thorne comes up the Bone Garden stair, kneels and lays his hands on the yard: the dead under it sing, and her ghosts falter
    const thorne = S.add('thorne', { x: 560, y: g, flat: true, face: -1 }); S.frame([hex, { x: hex.x + 90, y: g, scale: 1 }], { frames: 16, zmax: 1.9 }); MV.e13h.tag(S, thorne, 170); yield* S.walk(thorne, hex.x + 76, 2.6, 'run'); thorne.flat = false; thorne.face = -1; S.pose(thorne, 'kneel'); S.sfx('awaken');
    const song = { n: 150 }; S.addDraw((c, cx, cy, t) => { if (song.n <= 0) return; song.n--; for (let i = 0; i < 14; i++) { const x = hex.x - 34 + ((i * 23 + t) % 110), y = g - ((t * 0.8 + i * 17) % 56); c.globalAlpha = 0.65; c.fillStyle = i % 2 ? '#d8f0e8' : '#80ffdb'; c.fillRect(Math.round(x - cx), Math.round(y - cy), 1, 2); } c.globalAlpha = 1; }, 5);
    hex.face = 1; S.pose(hex, 'hurt'); hex.tremble = 1; S.emote(hex, '!', 40); fx.ring(hex.x, g - 4, '#80ffdb', 4, 40, 18); yield 40; hex.tremble = 0; hex.face = -1; S.pose(hex, 'stagger'); yield 6;
    yield 6;
  });
  // (played: the fight with hex, js/story/boss-door.js)
  MV.scene('e13_b2_hex', function* (S) {
    S.open('yard'); MV.img('/assets/source/ult_ferra.png'); S.bounds(10, 520); S.music('tension'); S.tint(VIO, 0.05, 1); const g = S.gy(240);
    S.props([['scrap', 60, { w: 50, h: 22, v: 1 }], ['car', 120, { col: 'rust', w: 44, dy: 3 }], ['crate', 450, { n: 2, mark: 'X' }], ['barrel', 410, { col: 'rust', fire: true }], ['scrap', 548, { w: 60, h: 26, v: 3 }],
      ['hanglight', 196, { top: 120, h: 70, flicker: true }], ['sign', 166, { text: '粉碎场', col: '#3a2a1a', tc: '#ffcf6a', h: 50, z: -2 }], ['pipe', 300, { w: 80, h: 6, r: 4, z: -2, valve: 20, steam: true }], ['rubble', 236, { w: 22, z: 1 }], ['barrel', 24, { col: 'steel', z: 1 }], ['scrap', 360, { w: 30, h: 10, v: 6, z: -2 }]]);
    const ferra = S.add('ferra', {"x": 262, "y": 320, "face": 1, "pose": "guard"});
    const hex = S.add('hex', {"x": 330, "y": 320, "face": -1, "pose": "stagger"});
    const kael = S.add('kael', {"x": 202, "y": 320, "face": -1, "pose": "idle", "flat": true});
    const thorne = S.add('thorne', {"x": 406, "y": 320, "face": -1, "pose": "kneel"});
    const ck = { n: 0 }, cf = { n: 0 };
    S.bars = 1; S.fadeA = 1; S.fade(0, 8);
    yield* quake(S, ferra, hex, '废料场的规矩：砸烂的，归我。');
    // the curse-witch takes a fistful of the grave earth before she goes
    S.frame([hex, thorne], { frames: 20, zmax: 2.2 }); hex.tremble = 1; yield 20; hex.tremble = 0; S.pose(thorne, 'idle'); hex.face = 1; S.pose(hex, 'kneel'); fx.debris(hex.x + 6, g - 2, '#5a4a3a', 6); yield 16;
    yield* say(S, 'hex', '你们的死人会唱歌。我们的……只会烧。', { pose: 'kneel', keep: true, cps: 11, push: 0 });
    flee(S, hex, 640, 0, 3.4); yield 30;
    S.music('calm'); S.go(kael, ferra.x - 50, 1.4, 'walk', 'idle'); ferra.face = -1; S.frame([{ x: ferra.x - 50, y: g, scale: 1 }, ferra], { frames: 30, zmax: 2.3 }); yield 30;
    yield* say(S, 'ferra', '鲁克在贫民窟，被一个开门的家伙关着。', { pose: 'talk2' });
    S.shot(ferra, 'close', 30, -8);
    yield* say(S, 'ferra', '芬恩上沙丘找你，到现在没回来。', { pose: 'headdown', keep: true, cps: 11 });
    S.shot(kael, 'close', 20, 8);
    yield* say(S, 'kael', '一个一个来。先近的。', { pose: 'fist', keep: true });
    S.frame([kael, ferra, { x: -30, y: g, scale: 1 }], { frames: 30, zmax: 1.7 }); S.pose(kael, 'idle'); S.go(kael, -60, 2.8, 'run'); yield 14; S.go(ferra, -60, 2.8, 'run'); yield 40;
    yield* S.close();
  });

  // ======================================================================== door two: Rook, and Orin's doors
  const slumsDress = S => { const x0 = 520; return S.props([['lights', x0 - 200, { w: 180, h: 60, h2: 52, z: -2 }], ['stall', x0 - 220, { w: 44, col: 'teal', goods: 'scrap', text: '修' }], ['sign', x0 + 200, { text: '夜', neon: true, col: '#1a1030', tc: '#ff7af0', h: 64 }], ['crate', x0 + 160, { n: 3 }], ['barrel', x0 + 140, { col: 'blue' }], ['puddle', x0 - 40, { w: 40 }], ['cable', x0 - 60, { w: 200, h: 90, h2: 80, z: -2 }], ['crate', x0 - 254, { n: 1, z: 1 }]]); };
  MV.scene('e13_c_slums', function* (S) {
    S.open('slums'); MV.img('/assets/source/ult_rook.png'); S.music('tension'); const x0 = 520; S.bounds(x0 - 260, x0 + 300); const g = S.gy(x0); slumsDress(S);
    const dA = door(S, x0 - 30), dB = door(S, x0 + 90);
    const rook = S.add('rook', { x: x0 + 90, face: -1, crown: true, pose: 'run', alpha: 0 }), orin = S.add('orin', { x: x0 + 130, face: -1, pose: 'cross' });
    const kael = S.add('kael', { x: x0 - 330, y: g, flat: true, face: 1 }), ferra = S.add('ferra', { x: x0 - 300, y: g, flat: true, face: 1 });
    // Rook runs into one door and comes out of the other, again and again: the Call keeps him looking for one more of himself
    const loop = { on: true }; S.fork(function* () { while (loop.on) { rook.x = dB.x; rook.alpha = 1; rook.face = -1; fx.spark(rook.x, rook.y - 20, '#e04dff', 6, 2); yield* S.walk(rook, dA.x + 6, 2.2, 'run'); if (!loop.on) break; S.tween(rook, { alpha: 0 }, 8, 'lin'); yield 30; } });
    S.cut([{ x: dA.x, y: g, scale: 1 }, orin], { zmax: 1.9 }); S.place('贫民窟', '深线 · 第二扇门'); yield 96;
    S.frame([{ x: x0 - 120, y: g, scale: 1 }, orin], { frames: 40, zmax: 1.6 }); S.go(ferra, x0 - 76, 2.6, 'run'); yield* S.walk(kael, x0 - 112, 2.6, 'run'); S.pose(kael, 'idle'); yield 6; S.pose(ferra, 'idle');
    S.frame([kael, ferra, orin], { frames: 24, zmax: 2 }); yield 6;
    S.emote(orin, '...', 30); yield* say(S, 'orin', '两位，走错门了。', { pose: 'bow', to: 'kael' });
    S.frame([kael, ferra, { x: dA.x, y: g, scale: 1 }], { frames: 24, zmax: 2 });
    yield* say(S, 'kael', '鲁克！停下！', { pose: 'shout', cps: 16, hold: -20 });
    // he passes them, crowned, and does not stop
    for (let w = 0; w < 200 && (Math.abs(rook.x - (dA.x + 40)) > 6 || rook.alpha < 0.9); w++) yield 1; S.shot(rook, 'close', 0, -10);
    yield* say(S, 'rook', '门后面……还有一个我。总还有一个。', { cps: 13, push: 0, hold: -10 });
    S.frame([kael, ferra, { x: dA.x, y: g, scale: 1 }], { frames: 20, zmax: 2.1 });
    // Ferra takes the door off its hinges with the Rook still in it
    for (let w = 0; w < 200 && rook.alpha > 0.05; w++) yield 1; loop.on = false; yield* S.walk(ferra, dA.x - 26, 2.4, 'run'); S.pose(ferra, 'a4', 0); yield 12; S.pose(ferra, 'a4', 1); S.sfx('heavy'); fx.slash(dA.x, g - 22, 1, 3, '#ff9a4a', 34); shut(S, dA); S.shake(6, 16);
    rook.x = dA.x; rook.alpha = 1; S.knock(rook, 36, 18, 26, 'prone'); yield 30; S.pose(ferra, 'idle');
    S.frame([kael, rook], { frames: 30, zmax: 2.3 }); S.go(ferra, x0 - 112, 1, 'walk', 'idle'); yield* S.walk(kael, rook.x - 36, 1.4, 'run'); ferra.face = 1; S.pose(kael, 'kneel'); S.pose(rook, 'kneelup'); rook.face = -1; yield 16;
    yield* say(S, 'kael', '数数。这儿有几个人？', { pose: 'kneel', keep: true, cps: 11 });
    S.shot(rook, 'close', 20, -6);
    yield* say(S, 'rook', '……一个我。一个你。一个拿扳手的。', { pose: 'kneelup', keep: true, cps: 11 });
    S.shot(rook, 'xclose', 0, -4); yield 10;
    yield* say(S, 'rook', '三个。', { pose: 'kneelup', keep: true, cps: 6, push: 0, hold: -20 });
    crownBreak(S, rook); S.music('calm'); S.pose(rook, 'shock'); yield 30;
    yield* up(S, [kael, rook]); S.frame([kael, rook, ferra], { frames: 20, zmax: 2.3 });
    yield* say(S, 'rook', '三个就够吵了。', { pose: 'cheer' });
    // the doorman bows them through: the fight is the only door left open
    S.music('battle'); rook.face = 1; S.frame([kael, rook, { x: x0 + 90, y: g, scale: 1 }], { frames: 30, zmax: 2 }); yield* S.walk(orin, x0 + 76, 1.2, 'walk'); S.pose(orin, 'idle'); orin.face = -1;
    yield* say(S, 'orin', '既然认得路了，那就请吧。', { pose: 'command', keep: true });
    S.pose(rook, 'guard'); S.pose(orin, 'guard'); S.cutin('rook', 50, { side: 'l' }); yield 48; S.impact(2); yield 4;
  });
  // once the ending starts, the loser (b) is held within 62 px of the winner, so the knockout and the finishing line play on a close two-shot
  // two fighters standing in one spot read as one sprite: when both are on the ground and nearly overlapping, ease them apart
  // (never against a guard: a guard up close is there to be thrown, and pushing them apart would leave it standing forever)
  const sepAB = (S, A, B, w) => { w = w || 24; const d = B.p.x - A.p.x; if (Math.abs(d) < w && Math.abs(A.p.y - B.p.y) < 24 && A.p.state !== 'ult' && B.p.state !== 'ult' && (Math.abs(d) < 12 || (A.p.state !== 'guard' && B.p.state !== 'guard'))) { const s = d >= 0 ? 1 : -1, k = Math.abs(d) < w * 0.6 ? 2.4 : 1.4; A.p.x -= s * k; B.p.x += s * k; } };
  // the loser is held near the winner the whole fight (wider while they trade, 62 px once the ending starts)
  const leash = (S, A, B, far) => { const L = S.live && S.live.lv; if (!L) return; const m = L.end ? 62 : (far || 84), d = B.p.x - A.p.x; if (Math.abs(d) > m) B.p.x = A.p.x + Math.sign(d) * m; };
  // close on the pair, and nobody leaves the top of the frame on a launch or a jump: the zoom gives way to height, the camera climbs
  const duelCam = (S, A, B, zmax) => { const lv = S.live && S.live.lv, Gm = SW.game; if (!lv) return;
    // the finishing line: in close on the winner and the fallen, feet clear of the bottom bar
    if (lv.endShot) { lv.z += (2.4 - lv.z) * 0.08; const ch = 270 / lv.z; lv.cy += (Math.max(A.p.y, B.p.y) - Gm.cam.y - ch * 0.3 - lv.cy) * 0.15; return; }
    if (A.p.state === 'ult' || B.p.state === 'ult') return;
    // the letterbox hides about 11% of the picture at the top and at the bottom: the feet sit at 80% of the height, the highest head stays under the top bar
    const cy0 = Gm.cam.y, feet = Math.max(A.p.y, B.p.y) - cy0, head = Math.min(A.p.y, B.p.y) - cy0 - 46, d = Math.abs(A.p.x - B.p.x);
    const zAir = 270 * 0.66 / Math.max(40, feet - head), zMin = Math.min(zmax, Math.max(1.1, 480 / (d + 100)));
    if (lv.z < zMin) lv.z += (zMin - lv.z) * 0.06; if (lv.z > zAir) lv.z = Math.max(1, lv.z + (zAir - lv.z) * 0.4);
    const ch = 270 / lv.z; lv.cy += (feet - ch * 0.3 - lv.cy) * 0.3; };
  // with casts limited, a bot that picks a skill it may not cast just stands there: between casts (and once they are spent)
  // its energy is kept under the price of a skill, so it fights hand to hand instead of waiting
  const castGate = (S, A, B) => { const lv = S.live && S.live.lv; if (!lv || lv.end) return; [A, B].forEach(f => { const L = f._lim; if (L && (L.n >= L.max || S.t - L.last < 150) && f.p.state !== 'ult') f.state.energy = Math.min(f.state.energy, 20); }); };
  // the Rook duel has no engine ending: it stops on a clean hit that staggers Orin (on the side away from Kael and Ferra),
  // and the next scene picks the stagger up at the same spacing
  const rookEnd = { gap: 44, side: 1 };
  // (played: Rook and Kael against Orin, js/story/boss-door.js)
  MV.scene('e13_c3_after', function* (S) {
    S.use('slums'); S.bars = 1; MV.img('/assets/source/ult_rook.png'); S.music('battle'); const x0 = 520; S.bounds(x0 - 260, x0 + 300); const g = S.gy(x0); slumsDress(S);
    // the duel's last blow carries straight on: Orin still reeling at the same spacing, Rook on him
    // (sd: the side Orin ended on; Kael and Ferra stand on the other)
    const sd = rookEnd.side, orin = S.add('orin', { x: x0 - 16 + sd * rookEnd.gap, face: -sd, pose: 'stagger' }), rook = S.add('rook', { x: x0 - 16, face: sd, pose: 'a2' });
    const kael = S.add('kael', { x: x0 - 16 - sd * 80, face: sd, pose: 'guard' }), ferra = S.add('ferra', { x: x0 - 16 - sd * 118, face: sd, pose: 'guard' });
    // the duel's end, staged: three Rooks out of the smoke, and the real one
    S.cut([rook, orin], { zmax: 2.6 }); S.knock(orin, sd * 8, 3, 12, 'stagger'); fx.spark(orin.x, orin.y - 22, '#2ec4b6', 10, 3); S.sfx('hit'); yield 14; S.pose(rook, 'guard'); yield 4;
    yield* crowd(S, rook, orin, '数清楚了？我永远不止一个。');
    S.music('calm'); S.pose(kael, 'idle'); S.pose(ferra, 'idle'); S.pose(orin, 'kneeldown'); S.cut([rook, orin], { zmax: 2.2 }); orin.tremble = 1; yield 26; S.pose(rook, 'idle');
    // a last door, opened behind Rook's back; Kael shuts it with a bolt
    S.pose(orin, 'kneelup'); orin.tremble = 0; const dC = door(S, rook.x - sd * 24, { fin: 14 }); S.sfx('tele'); S.frame([ferra, kael, rook, orin], { frames: 16, zmax: 2 }); yield 22;
    yield* dashTo(S, kael, dC.x - sd * 14, 8); S.pose(kael, 'a2', 0); yield 5; S.pose(kael, 'a2', 1); S.sfx('heavy'); fx.slash(dC.x - sd * 6, g - 22, sd, 3, GOLD, 20); shut(S, dC, GOLD); S.shake(5, 12); rook.face = -sd; S.pose(rook, 'shock'); yield 20; S.pose(kael, 'a2', 2); yield 14; S.pose(kael, 'idle'); rook.face = sd; S.pose(rook, 'guard');
    S.shot(orin, 'close', 16, -sd * 8); yield 20;
    // he leaves by the only door still his
    const dD = door(S, orin.x + sd * 70, { fin: 14 }); yield 16; flee(S, orin, dD.x + sd * 4, 0, 2.6); yield 40; shut(S, dD); yield 20;
    S.frame([kael, ferra, rook], { frames: 30, zmax: 2.1 }); rook.face = -sd; rook.noAim = true; S.pose(rook, 'idle');
    yield* say(S, 'rook', '锈道场的灯全灭了。森恩在里面。', { pose: 'point' });
    S.shot(kael, 'close', 20, sd * 8);
    yield* say(S, 'kael', '灯灭了，就去点。', { pose: 'fist', keep: true });
    S.frame([kael, { x: x0 + 260, y: g, scale: 1 }], { frames: 24, zmax: 1.6 }); kael.face = 1; S.pose(kael, 'idle'); S.go(kael, x0 + 400, 2.8, 'run'); yield 10; S.go(rook, x0 + 400, 3, 'run'); yield 6; S.go(ferra, x0 + 400, 2.6, 'run'); yield 36;
    yield* S.close();
  });

  // ======================================================================== door three: Sen, under the only sakura in Deepline, and Noct
  const pitDress = S => S.props([['sakura', 330, { h: 70, w: 60, petals: 18, wind: 0.4 }], ['torch', 70, { h: 34 }], ['torch', 214, { h: 34 }], ['torch', 444, { h: 34 }], ['rack', 120, { w: 30, weapons: ['sword', 'spear', 'staff'] }], ['dummy', 24, { h: 30, z: -2 }], ['barrier', 20, { w: 440, h: 10, z: -3 }], ['rock', 260, { w: 12, h: 6, z: 1 }]]);
  // the pit's dark falls on the walls and the floor behind the actors; the torches and the faces keep their light
  const pitDark = (S, a) => { const st = { a }; S.addDraw((c, cx, cy, t) => { if (st.a <= 0.01) return; c.globalAlpha = st.a; c.fillStyle = '#04030a'; c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.globalAlpha = 1;
    [70, 214, 444].forEach((x, i) => art.glow(c, x - cx, S.gy(x) - 40 - cy, 24 + Math.sin(t * 0.2 + i) * 2, '#ff9a3a', 0.26 * st.a / 0.55)); }, -0.95);
    // the stands are empty tonight: the crowd painted into the pit's wall stays in the dark
    S.addDraw((c, cx, cy) => { const top = Math.round(S.gy(240) - 56 - cy); c.fillStyle = '#04030a'; c.globalAlpha = 0.95; c.fillRect(0, 0, c.canvas.width, Math.max(0, top - 14)); for (let i = 0; i < 14; i++) { c.globalAlpha = 0.95 * (1 - i / 14); c.fillRect(0, top - 14 + i, c.canvas.width, 1); } c.globalAlpha = 1; }, -2); return st; };
  // the sakura's pale light on the swordsman under it: a cool halo behind him and a lit edge on the side away from the torches
  const rim = (S, a, k, col) => { const st = { a: k }; S.addDraw((c, cx, cy, t) => { if (st.a <= 0.01 || a.hidden || a.alpha < 0.5) return; const X = a.x - cx, Y = a.y - cy, sc = a.scale || 1;
    art.glow(c, X, Y - 20 * sc, 26, col || '#ffc8de', 0.17 * st.a); art.glow(c, X, Y - 2, 18, col || '#ffe0ec', 0.1 * st.a); c.globalAlpha = 0.5 * st.a; c.fillStyle = col || '#ffd6e6'; c.fillRect(Math.round(X - 16), Math.round(Y), 32, 1); c.globalAlpha = 1; }, -0.9); return st; };
  MV.scene('e13_d_pit', function* (S) {
    S.open('pit'); S.bounds(0, 448); S.music('dread'); S.tint('#04030a', 0.2, 1); pitDress(S); const g = S.gy(240); const dk = pitDark(S, 0.3);
    const sen = S.add('sen', { x: 300, face: -1, crown: true, pose: 'sit' }), noct = S.add('noct', { x: 386, face: -1, pose: 'cross' }); const rl = rim(S, sen, 1), rn = rim(S, noct, 0.8, '#bfd0ff');
    const kael = S.add('kael', { x: -20, y: g, flat: true, face: 1 }), rook = S.add('rook', { x: -50, y: g, flat: true, face: 1 }), ferra = S.add('ferra', { x: -80, y: g, flat: true, face: 1 });
    S.cut([sen, noct], { zmax: 2.2 }); S.place('锈道场', '深线 · 第三扇门'); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.06, 300, 'lin');
    S.go(rook, 150, 2.6, 'run'); S.go(ferra, 116, 2.6, 'run'); S.go(kael, 186, 2.6, 'run', 'idle'); yield 70;
    yield* say(S, 'noct', '嘘。他在听。听他自己的刀声。没有你们。', { pose: 'talk2', to: 'kael' });
    S.shot(sen, 'close', 16, -6);
    yield* say(S, 'sen', '……吵。', { pose: 'sit', keep: true, cps: 6, push: 0 });
    S.frame([kael, rook], { frames: 20, zmax: 2.4 });
    yield* say(S, 'rook', '他嫌我们吵。', { pose: 'talk', cps: 12 });
    S.shot(kael, 'close', 16, 10);
    yield* say(S, 'kael', '那就再吵一点。', { pose: 'fist', keep: true });
    // 雷穿: one thrust past the swordsman's head; the crown breaks, and the light finds the one hiding in the dark
    yield* MV.ep13.pierce(S, kael); S.music('hit'); yield* stormPierce(S, kael, sen, { gap: 22, h: 44, onHit() { crownBreak(S, sen); S.tint('#04030a', 0.08, 30); S.tween(dk, { a: 0.18 }, 30, 'lin'); } });
    S.music('calm'); S.pose(kael, 'idle'); S.emote(noct, '!', 50); S.pose(noct, 'shock'); S.frame([kael, sen, noct], { frames: 24, zmax: 2 }); yield 30;
    S.pose(sen, 'rise', 1); yield 14; S.pose(sen, 'idle'); sen.face = -1; S.shot(sen, 'close', 16, -6); yield 6;
    yield* say(S, 'sen', '你的雷，准了。', { cps: 9, push: 0 });
    sen.face = 1; S.music('tension'); S.frame([sen, noct], { frames: 24, zmax: 2.4 });
    yield* say(S, 'noct', '灯亮了。可惜，亮不久。', { pose: 'guard', keep: true });
    yield 6;
  });
  // (played: the fight with noct, js/story/boss-door.js)
  MV.scene('e13_d2_noct', function* (S) {
    S.open('pit'); S.bounds(0, 448); S.music('dread'); S.tint('#04030a', 0.2, 1); pitDress(S); const g = S.gy(240); const dk = pitDark(S, 0.3);
    const sen = S.add('sen', {"x": 300, "y": 224, "face": 1, "pose": "idle"});
    const noct = S.add('noct', {"x": 386, "y": 224, "face": -1, "pose": "guard"});
    const kael = S.add('kael', {"x": 252, "y": 224, "face": 1, "pose": "idle", "flat": true});
    const rook = S.add('rook', {"x": 150, "y": 224, "face": 1, "pose": "idle", "flat": true});
    const ferra = S.add('ferra', {"x": 116, "y": 224, "face": 1, "pose": "idle", "flat": true});
    const rl = rim(S, sen, 1), rn = rim(S, noct, 0.8, '#bfd0ff');
    S.bars = 1; S.fadeA = 1; S.fade(0, 8);
    // the one stroke: the night comes back down and Noct goes into it; three glints in the dark; he comes out at Sen's back
    S.music('boss'); S.tween(dk, { a: 0.5 }, 24, 'lin'); S.tint('#04030a', 0.22, 24); S.sfx('tele'); S.tween(noct, { alpha: 0 }, 18, 'lin'); rn.a = 0;
    S.pose(sen, 'guard'); S.shot(sen, 'close', 24, 0); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.1, 140, 'lin'); yield 26;
    yield* say(S, 'sen', '那就趁它亮着。', { pose: 'guard', keep: true, cps: 10, push: 0, hold: -20 });
    for (const dx of [-70, 64, -36]) { fx.spark(sen.x + dx, g - 42, '#b48cff', 8, 1); fx.spark(sen.x + dx + 3, g - 42, '#e4d4ff', 4, 1); S.sfx('dash'); yield 20; }
    noct.x = sen.x + 34; noct.face = -1; S.pose(noct, 'a1', 0); noct.alpha = 1; sen.face = 1; S.emote(kael, '!', 30); S.frame([noct, sen], { frames: 4, zmax: 2.8 }); yield 6;
    S.cutin('sen', 54, { art: 'ult_sen', side: 'r', col: '#ffa0c0' }); S.speed = 0.3; S.speedLines(true, '#ffa0c0'); yield 20;
    // he is past Noct before the blade comes down; one white line across the pit, and then the light comes back
    const ln = { n: 70, x0: sen.x - 24, x1: noct.x + 80, y: g - 26 }; S.addDraw((c, cx, cy) => { if (ln.n <= 0) return; ln.n--; const k = Math.min(1, ln.n / 30), X = Math.round(ln.x0 - cx), Y = Math.round(ln.y - cy), W = ln.x1 - ln.x0;
      c.globalAlpha = k * 0.5; c.fillStyle = '#ffa0c0'; c.fillRect(X, Y - 2, W, 5); c.globalAlpha = k; c.fillStyle = '#ffffff'; c.fillRect(X, Y, W, 1); c.globalAlpha = 1; }, 7);
    S.pose(sen, 'a3', 1); sen.x = noct.x + 56; sen.face = 1; S.impact(3); S.sfx('perfect'); S.sfx('heavy'); fx.spark(noct.x, g - 26, '#ffb0cc', 34, 4); fx.ring(noct.x, g - 26, '#ffffff', 3, 40, 18);
    S.tween(dk, { a: 0.1 }, 40, 'lin'); S.tint('#04030a', 0.04, 40); rl.a = 1.4; S.frame([sen, noct], { frames: 30, zmax: 2.5 }); yield 50;
    S.hit(noct, { col: '#ffa0c0', heavy: true, shake: 8, stop: 12 }); S.blast(noct.x, noct.y - 22, '#ffa0c0', 70, true); S.knock(noct, -10, 18, 30, 'fallen'); yield 36; S.speed = 1; S.speedLines(false); yield 10; S.pose(sen, 'idle');
    yield* say(S, 'sen', '一笔，足矣。', { shot: 'mid', cps: 9, hold: 6, push: 0 });
    // Noct on his knees in the light
    S.music('calm'); S.pose(noct, 'kneeldown'); noct.tremble = 1; S.shot(noct, 'close', 20, -6); yield 24; noct.tremble = 0;
    fx.spark(noct.x + 8, noct.y - 22, '#ffb0cc', 6, 1);
    yield* say(S, 'noct', '夜和昼之间……原来有一条线。', { pose: 'kneelup', keep: true, cps: 9, push: 0 });
    // the dark comes back for a breath; when it lifts, he is gone
    S.tint('#04030a', 0.75, 16); S.sfx('tele'); yield 20; noct.hidden = true; noct.team = 'h'; S.tint('#04030a', 0.04, 30); S.frame([ferra, rook, kael, sen], { frames: 0, zmax: 2.1 }); yield 30;
    sen.face = -1; S.shot(sen, 'close', 16, -8);
    yield* say(S, 'sen', '奈美。旧地铁那边，水涨了一夜。', { pose: 'talk2' });
    S.frame([ferra, rook, kael, sen], { frames: 24, zmax: 1.8 }); [sen, kael, rook, ferra].forEach((a, i) => S.fork(function* () { yield i * 8; S.go(a, 520, 2.8, 'run'); })); yield 56;
    yield* S.close();
  });

  // ======================================================================== door four: Nami, and Slick, in the drowned metro
  MV.scene('e13_e_metro', function* (S) {
    S.open('metro'); MV.img('/assets/source/ult_nami.png'); const x0 = 560; S.bounds(x0 - 300, x0 + 260); S.music('call'); S.tint('#0a3040', 0.04, 1); const g = S.gy(x0);
    S.props([['pipe', x0 - 120, { w: 120, h: 60, leak: true, z: -2 }], ['puddle', x0 + 60, { w: 54, col: 'blue' }], ['puddle', x0 - 70, { w: 30, col: 'blue' }], ['vent', x0 - 200, { w: 16, burst: true }], ['hanglight', x0 - 20, { top: 130, h: 80 }], ['hanglight', x0 + 120, { top: 130, h: 84 }], ['hanglight', x0 - 160, { top: 130, h: 84, flicker: true }],
      ['sign', x0 + 252, { text: '深线站', col: '#203a30', tc: '#9dffc8', h: 60 }], ['rubble', x0 + 120, { w: 30, z: 1 }], ['crate', x0 - 240, { n: 2 }], ['barrel', x0 + 200, { col: 'green' }], ['lantern', x0 - 100, { col: 'teal', h: 30, z: -1 }]]);
    // a cool pool of light under the lamps, so the fight reads against the tunnel
    S.addDraw((c, cx, cy) => { [x0 - 20, x0 + 120, x0 - 160].forEach(x => art.glow(c, x - cx, g - 30 - cy, 64, '#9fe8ff', 0.07)); }, -1.5);
    const nami = S.add('nami', { x: x0 + 40, face: 1, crown: true, pose: 'lookup' }), slick = S.add('slick', { x: x0 + 86, face: -1, pose: 'idle', z: 0.5 });
    const kael = S.add('kael', { x: x0 - 290, y: g, flat: true, face: 1 }), sen = S.add('sen', { x: x0 - 320, y: g, flat: true, face: 1 }), rook = S.add('rook', { x: x0 - 350, y: g, flat: true, face: 1 }), ferra = S.add('ferra', { x: x0 - 380, y: g, flat: true, face: 1 });
    S.cut([nami, slick], { zmax: 2.3 }); S.place('旧地铁', '深线 · 第四扇门'); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 300, 'lin'); yield 36;
    yield* say(S, 'slick', '噗叽。她在等潮水。等啊等，就化在水里啦。', { pose: 'talk2', to: 'nami' });
    S.frame([{ x: x0 - 140, y: g, scale: 1 }, nami], { frames: 30, zmax: 1.6 }); S.go(ferra, x0 - 176, 3, 'run'); S.go(rook, x0 - 140, 3, 'run'); S.go(sen, x0 - 100, 3, 'run'); yield* S.walk(kael, x0 - 56, 3, 'run'); S.pose(kael, 'idle');
    S.frame([kael, nami], { frames: 20, zmax: 2.2 });
    yield* say(S, 'kael', '奈美！深线没有海！', { pose: 'shout', cps: 14 });
    S.shot(nami, 'close', 16, -4);
    yield* say(S, 'nami', '有的。我听见了。潮快来了，再等一会儿。', { pose: 'lookup', keep: true, cps: 11 });
    // the newly freed free the next: one stroke from Sen, and the crown falls in two
    S.frame([sen, nami], { frames: 10, zmax: 2.1 }); yield 8; yield* dashTo(S, sen, nami.x - 20, 10); S.pose(sen, 'a1', 0); yield 6; S.pose(sen, 'a1', 1); S.sfx('swing'); fx.slash(nami.x, nami.y - 44, 1, 1, '#ffa0c0', 30);
    S.fork(function* () { yield 2; crownBreak(S, nami); }); yield 20; S.pose(nami, 'kneel'); S.music('calm'); S.knock(sen, -24, 3, 14, 'idle'); yield 16; sen.face = 1;
    yield* up(S, [nami]); nami.face = 1;
    // the funny one: Slick shows off how slippery he is, and slides clean past everyone into Rook's boots
    S.music('battle'); S.frame([nami, slick], { frames: 16, zmax: 2.4 }); S.pose(nami, 'guard'); S.pose(slick, 'cheer'); S.emote(slick, 'spark', 40);
    yield* S.say('slick', '噗叽！看好了，水里我最滑——', { shot: false, cps: 16, hold: -20 });
    S.pose(slick, 'dash'); S.sfx('dash'); fx.spark(slick.x, g - 3, '#52b788', 8, 2); S.jumpTo(nami, nami.x + 4, g, 26, 22); S.pose(nami, 'jump');
    S.frame([kael, rook, slick], { frames: 30, zmax: 1.7 });
    { const xs = slick.x, xe = rook.x + 16; for (let i = 1; i <= 50; i++) { const k = 1 - (1 - i / 50) * (1 - i / 50); slick.x = xs + (xe - xs) * k; if (i % 3 === 0) fx.spark(slick.x + 6, g - 2, '#52b788', 3, 1); if (i === 18) S.pose(nami, 'guard'); yield 1; } }
    S.sfx('hit'); S.knock(slick, 4, 4, 10, 'fallen'); rook.face = 1; S.pose(rook, 'think'); S.emote(slick, 'sweat', 70); S.frame([rook, slick], { frames: 12, zmax: 2.6 }); yield 18;
    yield* S.say('rook', '……要我们扶你吗？', { shot: false, cps: 11, hold: -10 });
    S.pose(slick, 'jump'); S.frame([nami, slick], { frames: 20, zmax: 2.1 }); S.jumpTo(slick, x0 + 100, g, 40, 28); yield 30; slick.face = -1; S.pose(slick, 'guard');
    // the dock's two crate men come down the tunnel, ten years fighting over one crate
    const bando = S.add('bando', { x: x0 + 300, y: g, flat: true, face: -1 }), mako = S.add('mako', { x: x0 + 330, y: g, flat: true, face: -1 }); 
    S.frame([slick, { x: x0 + 220, y: g, scale: 1 }], { frames: 20, zmax: 1.9 }); S.go(bando, x0 + 150, 3, 'run', 'idle'); yield* S.walk(mako, x0 + 184, 3, 'run'); mako.flat = bando.flat = false; mako.face = bando.face = -1;
    S.frame([bando, mako], { frames: 12, zmax: 2.5, margin: 24 });
    yield* say(S, 'bando', '我来扔！', { pose: 'point', keep: true, cps: 12, push: 0, hold: -30 });
    yield* say(S, 'mako', '箱子是我的！', { pose: 'angry', keep: true, cps: 12, push: 0, hold: -30 });
    // they throw it together
    S.frame([mako, bando, slick], { frames: 10, zmax: 1.9 }); S.pose(bando, 'a2', 0); S.pose(mako, 'a2', 0); yield 8; S.pose(bando, 'a2', 1); S.pose(mako, 'a2', 1); S.sfx('swing');
    toss(S, bando, slick, 20, () => { S.sfx('heavy'); S.hit(slick, { col: '#ffb703', shake: 6, stop: 8 }); S.pose(slick, 'hurt'); slick.tremble = 1; fx.spark(slick.x, slick.y - 16, '#52b788', 16, 3); }); yield 36; S.pose(mako, 'idle'); S.pose(bando, 'idle');
    S.frame([bando, mako], { frames: 0, zmax: 2.5, margin: 24 });
    yield* say(S, 'bando', '这是我们的码头。……我们俩的。', { pose: 'cross', keep: true, cps: 11, push: 0 });
    S.go(bando, x0 + 214, 1.2, 'walk', 'idle'); S.go(mako, x0 + 244, 1.2, 'walk', 'idle');
    slick.tremble = 0; nami.face = 1;
    yield 6;
  });
  // (played: the fight with slick, js/story/boss-door.js)
  MV.scene('e13_e2_slick', function* (S) {
    S.open('metro'); MV.img('/assets/source/ult_nami.png'); const x0 = 560; S.bounds(x0 - 300, x0 + 260); S.music('call'); S.tint('#0a3040', 0.04, 1); const g = S.gy(x0);
    S.props([['pipe', x0 - 120, { w: 120, h: 60, leak: true, z: -2 }], ['puddle', x0 + 60, { w: 54, col: 'blue' }], ['puddle', x0 - 70, { w: 30, col: 'blue' }], ['vent', x0 - 200, { w: 16, burst: true }], ['hanglight', x0 - 20, { top: 130, h: 80 }], ['hanglight', x0 + 120, { top: 130, h: 84 }], ['hanglight', x0 - 160, { top: 130, h: 84, flicker: true }],
      ['sign', x0 + 252, { text: '深线站', col: '#203a30', tc: '#9dffc8', h: 60 }], ['rubble', x0 + 120, { w: 30, z: 1 }], ['crate', x0 - 240, { n: 2 }], ['barrel', x0 + 200, { col: 'green' }], ['lantern', x0 - 100, { col: 'teal', h: 30, z: -1 }]]);
    // a cool pool of light under the lamps, so the fight reads against the tunnel
    S.addDraw((c, cx, cy) => { [x0 - 20, x0 + 120, x0 - 160].forEach(x => art.glow(c, x - cx, g - 30 - cy, 64, '#9fe8ff', 0.07)); }, -1.5);
    const nami = S.add('nami', {"x": 604, "y": 224, "face": 1, "pose": "idle"});
    const slick = S.add('slick', {"x": 660, "y": 224, "face": -1, "pose": "hurt", "z": 0.5});
    const kael = S.add('kael', {"x": 504, "y": 224, "face": 1, "pose": "idle", "flat": true});
    const sen = S.add('sen', {"x": 556, "y": 224, "face": 1, "pose": "idle", "flat": true});
    const rook = S.add('rook', {"x": 420, "y": 224, "face": 1, "pose": "think", "flat": true});
    const ferra = S.add('ferra', {"x": 384, "y": 224, "face": 1, "pose": "idle", "flat": true});
    const bando = S.add('bando', {"x": 710, "y": 224, "face": -1, "pose": "cross"});
    const mako = S.add('mako', {"x": 744, "y": 224, "face": -1, "pose": "idle"});
    S.bars = 1; S.fadeA = 1; S.fade(0, 8);
    yield* tide(S, nami, slick, '潮水自会讨回所欠。');
    S.frame([nami, slick], { frames: 20, zmax: 1.8 }); slick.tremble = 1; yield 20;
    // he slithers off down the tunnel, still polite
    flee(S, slick, x0 + 420, 0, 2.2); yield 24;
    yield* S.say('slick', '你是片好海！除了我老家，数你最好！还能回来游泳吗？', { shot: false, cps: 15, hold: -10 });
    S.shot(nami, 'close', 0, 6); yield* say(S, 'nami', '进门擦脚。', { pose: 'cross', keep: true, cps: 8, push: 0, hold: 0 });
    S.music('home'); nami.face = -1; S.go(kael, nami.x - 46, 1.4, 'walk', 'idle'); S.frame([{ x: nami.x - 46, y: g, scale: 1 }, nami], { frames: 24, zmax: 2.3 }); yield 20;
    yield* say(S, 'nami', '等来的不是潮，是你们一群。……也行。', { pose: 'think', keep: true });
    S.shot(kael, 'close', 16, 8);
    yield* say(S, 'kael', '芬恩还在沙丘。往上走。', { pose: 'point', keep: true });
    S.frame([kael, { x: x0 - 260, y: g, scale: 1 }], { frames: 30, zmax: 1.6 });
    [ferra, rook, sen, kael, nami].forEach((a, i) => S.fork(function* () { yield i * 10; a.face = -1; S.go(a, x0 - 420 - i * 6, 3, 'run'); })); yield 56;
    yield* S.close();
  });

  // ======================================================================== door five: Fenn, and Mira's mirrors, back in the Dunes
  const DX = 1000;
  const dunesDress = S => S.props([['rock', DX - 160, { w: 24, h: 12, v: 3, z: -2 }], ['car', DX + 180, { col: 'rust', w: 50, dy: 5, z: -2 }], ['flag', DX + 236, { col: 'canvas', h: 32, fh: 10, w: 14 }], ['rubble', DX - 236, { w: 26, z: 1 }], ['rock', DX + 268, { w: 18, h: 10, v: 7 }], ['scrap', DX - 210, { w: 34, h: 12, z: 1 }]]);
  MV.scene('e13_f_mirror', function* (S) {
    S.open('dunes'); S.bounds(DX - 280, DX + 280); S.music('call'); S.tint('#3a2a40', 0.12, 1); ash(S); dunesDress(S); const g = S.gy(DX);
    const MX = [DX + 6, DX + 66, DX + 94], M = mirrors(S, MX);
    const fenn = S.add('fenn', { x: DX + 80, y: g, flat: true, face: -1, crown: true, pose: 'jump', alpha: 0 }), mira = S.add('mira', { x: DX + 136, face: -1, pose: 'cross', alpha: 0 });
    // this time nobody is waiting in plain sight: the five walk into the ash one by one, and the hunter is in it
    const stops = [DX - 40, DX - 80, DX - 118, DX - 158, DX - 196], party = ['kael', 'nami', 'sen', 'rook', 'ferra'].map((id, i) => S.add(id, { x: DX - 290 - i * 40, y: g, flat: true, face: 1 })), kael = party[0];
    party.forEach((a, i) => { a.x += 90; S.fork(function* () { yield i * 12; S.go(a, stops[i], [1, 1, 1.05, 1.1, 1.15][i], 'walk', 'idle'); }); });
    S.cut([{ x: DX - 270, y: g, scale: 1 }, { x: DX - 150, y: g, scale: 1 }], { zmax: 2.2 }); S.place('灰烬沙丘', '第五扇门'); S.camTo(S.cam.x + 120, S.cam.y, S.cam.z, 160, 'io'); yield 120;
    S.frame([party[2], party[1], kael], { frames: 24, zmax: 2.3 }); yield 14; S.pose(kael, 'lookup'); S.emote(kael, '...', 40); yield 28; S.pose(kael, 'idle');
    // the ambush: the crowned hunter drops out of the ash onto his brother
    S.frame([kael, { x: DX + 40, y: g, scale: 1 }], { frames: 6, zmax: 2.3 }); fenn.alpha = 1; fx.dust(fenn.x, g, 5, -1); S.sfx('dash'); S.jumpTo(fenn, DX - 18, g, 34, 18); yield 12; S.pose(fenn, 'a3', 0); yield 4;
    S.pose(fenn, 'a3', 1); S.sfx('swing'); S.pose(kael, 'guard'); yield 3; fx.spark(kael.x + 10, kael.y - 26, '#ffffff', 16, 3); fx.ring(kael.x + 10, kael.y - 26, '#ffd9a0', 3, 24, 12); S.sfx('perfect'); S.shake(5, 12); S.freeze = 6; yield 12;
    S.knock(fenn, 54, 12, 20, 'guard'); S.knock(kael, -8, 2, 10, 'guard'); party.slice(1).forEach((a, i) => { S.pose(a, 'guard'); S.emote(a, '!', 40); }); yield 30;
    // and the one who keeps him steps out from behind her glass
    S.tween(mira, { alpha: 1 }, 24, 'lin'); fx.spark(mira.x, mira.y - 24, '#e8f0ff', 16, 2); S.sfx('tele'); S.frame([fenn, mira], { frames: 24, zmax: 2.1 }); yield 30;
    yield* say(S, 'mira', '天上收完了，下来照照你，猎人。你找的雷，跪在沙里。', { pose: 'point', to: 'fenn' });
    S.shot(fenn, 'close', 20, -6);
    yield* say(S, 'fenn', '……我看见他跪着。', { pose: 'headdown', keep: true, cps: 9 });
    party.slice(1).forEach(a => S.pose(a, 'idle')); S.pose(kael, 'idle');
    // the mirrors turn on Kael; he breaks them, one bolt each
    S.music('tension'); S.frame([kael, mira], { frames: 20, zmax: 1.8 });
    yield* say(S, 'mira', '镜子里，你永远跪着。', { pose: 'cast', keep: true, cps: 12, push: 0 });
    // his palm on the sand: the charge runs along the ground and up into each glass
    kael.face = 1; S.pose(kael, 'charge'); crackle(S, kael, 30); S.sfx('charge'); yield 26; S.pose(kael, 'kneel'); S.sfx('zap'); S.shake(3, 10); fx.ring(kael.x + 10, g - 1, GOLD, 3, 24, 12);
    const run = { x0: kael.x + 10, x: kael.x + 10, on: true }; S.addDraw((c, cx, cy, t) => { if (!run.on) return; c.fillStyle = GOLD; for (let x = run.x0; x < run.x; x += 2) { const j = ((x * 7 + t * 3) % 5) - 2; c.fillRect(Math.round(x - cx), Math.round(S.gy(x) - 1 + j * 0.6 - cy), 2, 1); } art.glow(c, run.x - cx, S.gy(run.x) - 2 - cy, 10, GOLD, 0.6); }, -0.5);
    let nx = 0; for (let i = 0; i < 90 && nx < 2; i++) { run.x += 3; if (i % 2 === 0) fx.spark(run.x, g - 2, GOLD, 2, 1); if (run.x >= MX[nx]) { S.bolt(MX[nx], g, MX[nx], g - 46, GOLD); M.smash(nx); S.shake(3, 8); nx++; } yield 1; }
    yield 6; run.on = false; S.pose(kael, 'idle'); S.pose(mira, 'shock'); yield 20;
    // he puts his hand on his brother's shoulder; the crown cannot hold against a hand that is really there
    S.frame([kael, fenn], { frames: 30, zmax: 2.8 }); yield* S.walk(kael, fenn.x - 30, 1.2, 'walk'); S.pose(kael, 'reach'); yield 18;
    S.shot(fenn, 'close', 10, -4); yield 14; crownBreak(S, fenn); S.tint('#3a2a40', 0.05, 40); S.pose(fenn, 'stagger'); yield 24; S.pose(fenn, 'idle'); S.music('calm');
    // the last glass still standing: in it now, not the kneeling lie but the hunter himself, head down
    { const rf = M.refl[2]; rf.sheet = 'fenn'; rf.face = -1; rf.alpha = 0.9; S.pose(rf, 'headdown'); }
    const mg = { a: 0 }; S.addDraw((c, cx, cy, t) => { if (mg.a <= 0.01) return; art.glow(c, MX[2] - cx, g - 34 - cy, 14, '#cfe0ff', 0.35 * mg.a); }, -0.52); S.tween(mg, { a: 1 }, 30, 'lin');
    S.camSet(MX[2], g - 28, 5.0); S.camTo(MX[2] - 2, g - 30, 5.6, 220, 'lin'); S.sfx('tele'); yield 20;
    yield* say(S, 'fenn', '我去找你。找到一面镜子。', { pose: 'headdown', keep: true, cps: 11, push: 0 });
    S.frame([kael, fenn], { frames: 0, zmax: 2.8 });
    yield* say(S, 'kael', '镜子里那个，不算。', { pose: 'talk2' });
    // one flick of thunder over his brother's shoulder, and the last glass goes
    kael.face = 1; S.pose(kael, 'cast', 1); S.sfx('zap'); S.bolt(kael.x + 10, kael.y - 26, MX[2], g - 30, GOLD); M.smash(2); mg.a = 0; S.shake(3, 8); yield 24; S.pose(kael, 'idle');
    // and the fist lands in one cut: knuckles to knuckles, a small spark
    S.frame([kael, fenn], { frames: 0, zmax: 3.4 }); fenn.face = -1; kael.face = 1; yield 10; S.pose(kael, 'offer'); yield 8; S.pose(fenn, 'offer'); S.sfx('land'); fx.spark((kael.x + fenn.x) / 2, kael.y - 24, GOLD, 10, 1.5); yield 16;
    yield* say(S, 'fenn', '嗯。这个算。', { cps: 9, keep: true, pose: 'offer', push: 1.05 });
    S.pose(kael, 'idle');
    fenn.face = 1; S.music('battle'); S.go(kael, kael.x - 30, 1.2, 'walk', 'idle'); S.frame([fenn, mira], { frames: 24, zmax: 2.2 }); S.pose(fenn, 'guard'); S.pose(mira, 'guard'); S.cutin('fenn', 56, { side: 'l' }); yield 54; S.impact(2); yield 4;
  });
  MV.scene('e13_f2_fennduel', function* (S) {
    S.open('dunes'); S.bounds(DX - 280, DX + 280); S.music('call'); S.tint('#3a2a40', 0.12, 1); ash(S); dunesDress(S); const g = S.gy(DX);
    const MX = [DX + 6, DX + 66, DX + 94], M = mirrors(S, MX);
    S.add('mref0', {"x": 1006, "y": 308, "face": 1, "pose": "kneeldown", "scale": 0.5, "z": -0.55, "alpha": 0.8, "hidden": true, "flat": true, "noAim": true, "team": "h", "sheet": "kael"});
    S.add('mref1', {"x": 1066, "y": 308, "face": -1, "pose": "kneeldown", "scale": 0.5, "z": -0.55, "alpha": 0.8, "hidden": true, "flat": true, "noAim": true, "team": "h", "sheet": "kael"});
    S.add('mref2', {"x": 1094, "y": 308, "face": -1, "pose": "headdown", "scale": 0.5, "z": -0.55, "alpha": 0.9, "hidden": true, "flat": true, "noAim": true, "team": "h", "sheet": "fenn"});
    const fenn = S.add('fenn', {"x": 1036, "y": 320, "face": 1, "pose": "guard", "flat": true});
    const mira = S.add('mira', {"x": 1136, "y": 320, "face": -1, "pose": "guard"});
    S.add('kael', {"x": 976, "y": 320, "face": -1, "pose": "idle", "flat": true});
    S.add('nami', {"x": 920, "y": 320, "face": 1, "pose": "idle", "flat": true});
    S.add('sen', {"x": 882, "y": 320, "face": 1, "pose": "idle", "flat": true});
    S.add('rook', {"x": 842, "y": 320, "face": 1, "pose": "idle", "flat": true});
    S.add('ferra', {"x": 804, "y": 320, "face": 1, "pose": "idle", "flat": true});
    S.bars = 1; S.fadeA = 1; S.fade(0, 8); S.music('battle'); fenn.face = mira.x >= fenn.x ? 1 : -1; mira.face = -fenn.face; S.pose(mira, 'stagger'); S.frame([fenn, mira], { frames: 0, zmax: 2.4 }); yield 16;
    const side = yield* ultStart(S, fenn, mira, '#b07cff'); S.frame([fenn, mira], { frames: 8, zmax: 2.0 }); yield* dashTo(S, fenn, mira.x - side * 22, 7); S.pose(fenn, 'a4', 1); S.sfx('heavy'); S.impact(3);
    S.bolt(fenn.x, fenn.y - 40, mira.x, mira.y - 20, '#b07cff'); S.bolt(fenn.x + side * 6, fenn.y - 48, mira.x, mira.y - 26, '#e8d8ff'); S.hit(mira, { col: '#b07cff', heavy: true, shake: 9, stop: 12 }); S.speed = 0.45; S.knock(mira, side * 30, 30, 36, 'fallen'); yield 30; S.speed = 1; S.speedLines(false); yield 24;
    S.pose(fenn, 'idle'); S.frame([fenn, mira], { frames: 0, zmax: 2.5 });
    yield* say(S, 'fenn', '狩猎结束了。', { pose: 'cross', keep: true, cps: 10 });
    yield 10;
  });
  MV.scene('e13_f3_after', function* (S) {
    S.use('dunes'); S.bars = 1; S.bounds(DX - 280, DX + 280); S.music('calm'); S.tint('#3a2a40', 0.06, 1); ash(S); dunesDress(S); const g = S.gy(DX);
    const mira = S.add('mira', { x: DX + 100, face: -1, pose: 'kneeldown' }), fenn = S.add('fenn', { x: DX + 30, face: 1 });
    const kael = S.add('kael', { x: DX - 40, face: 1 }), nami = S.add('nami', { x: DX - 80, face: 1 }), sen = S.add('sen', { x: DX - 116, face: 1 }), rook = S.add('rook', { x: DX - 150, face: 1 }), ferra = S.add('ferra', { x: DX - 184, face: 1 });
    S.cut([fenn, mira], { zmax: 2.2 }); mira.tremble = 1; yield 24;
    S.shot(mira, 'close', 20, -6);
    yield* say(S, 'mira', '倒影……不肯跟着我走了。', { pose: 'kneelup', keep: true, cps: 10 });
    flee(S, mira, DX + 420, 10, 3.4); S.frame([fenn, { x: DX + 220, y: g, scale: 1 }], { frames: 30, zmax: 1.7 }); yield 44;
    S.frame([kael, fenn], { frames: 30, zmax: 2.3 }); fenn.face = -1; fenn.noAim = true;
    yield* say(S, 'fenn', '布兰在地表镇子里，一个人顶着。不让人帮。', { pose: 'point' });
    S.shot(kael, 'close', 20, 8);
    yield* say(S, 'kael', '那就不帮。陪着。', { pose: 'cross', keep: true });
    // the camp goes ahead: Ferra takes Rook and Sen to the Crater's rim to light the fire
    kael.face = -1; S.frame([ferra, rook, sen, nami], { frames: 30, zmax: 2.3 }); yield 10;
    yield* say(S, 'ferra', '熊怕吵。我带这俩先去陨坑，把火生上，汤煮上。', { pose: 'talk2', to: 'kael' });
    [ferra, rook, sen].forEach((a, i) => S.fork(function* () { yield i * 6; a.face = -1; S.go(a, DX - 420, 2.8, 'run'); })); yield 20;
    S.frame([nami, kael, fenn], { frames: 24, zmax: 2 }); kael.face = 1; fenn.face = 1; S.go(fenn, DX + 420, 2.8, 'run'); yield 8;
    [kael, nami].forEach((a, i) => S.fork(function* () { yield i * 7; S.go(a, DX + 420, 2.8, 'run'); })); yield 44;
    yield* S.close();
  });

  // ======================================================================== door six: Brann, and Mika, in the burning Surface town
  MV.scene('e13_g_brann', function* (S) {
    const set = MV.P('surface_fire'); S.open(set); MV.img('/assets/source/ult_brann.png'); S.music('war'); const g = set.ground;
    houses(S, g); S.props([['tent', 34, { col: 'canvas', w: 40, h: 24, patch: 'rust' }], ['barrel', 78, { col: 'rust', fire: true, z: -2 }], ['banner', 66, { col: 'earth', h: 62, sym: 'surface', z: -3 }], ['stall', 404, { w: 40, col: 'rust', goods: 'pots', text: '陶', z: -2 }], ['crate', 462, { n: 2, z: -1 }], ['rubble', 420, { w: 26, z: 1 }], ['rubble', 150, { w: 14, z: -0.5 }], ['flag', 440, { col: 'earth', h: 34, fh: 10, w: 14, sym: 'surface', z: -2 }], ['barrel', 474, { col: 'steel', z: 1 }]]); S.fire(436, 20, -2);
    const brann = S.add('brann', { x: 232, face: 1, crown: true, pose: 'kneel' }), mika = S.add('mika', { x: 300, face: -1, pose: 'cross' }); brann.tremble = 1;
    // hits flash for a blink only in this fight, so no blow reads as a white wash
    { const h0 = S.hit; S.hit = function (v, o) { const r = h0.call(this, v, o); if (v) v.flash = Math.min(v.flash, 2); if (o && o.heavy) this.flashA = Math.min(this.flashA, 0.3); return r; }; }
    const kael = S.add('kael', { x: -20, y: g, flat: true, face: 1 }), fenn = S.add('fenn', { x: -50, y: g, flat: true, face: 1 }), nami = S.add('nami', { x: -80, y: g, flat: true, face: 1 });
    // in the middle of it: a moon blade on the kneeling bear, and he does not go down
    S.cut([brann, mika], { zmax: 2.2 }); S.place('地表', '镇口 · 第六扇门'); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 300, 'lin'); yield 28;
    S.pose(mika, 'cast', 0); yield 8; S.pose(mika, 'cast', 1); S.sfx('swing'); fx.slash(brann.x + 4, brann.y - 22, -1, 1, '#e8ecff', 26); yield 3; S.hit(brann, { col: '#b8c0ff', shake: 4, stop: 6 }); yield 24; S.pose(mika, 'cross'); yield 10;
    yield* say(S, 'mika', '睡吧，大熊。月亮升了，该冬眠了。', { pose: 'talk2', to: 'brann' });
    S.shot(brann, 'close', 20, -4);
    yield* say(S, 'brann', '……不睡。', { pose: 'kneel', keep: true, cps: 6, push: 0 });
    // cross-cut: the burning street, the three of them running
    S.cut([{ x: 10, y: g, scale: 1 }, { x: 110, y: g, scale: 1 }], { zmax: 2.4 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.04, 120, 'lin'); S.go(kael, 168, 2.2, 'run'); yield 8; S.go(fenn, 134, 2.1, 'run'); yield 8; S.go(nami, 100, 2, 'run'); yield 20;
    yield* S.say('kael', '布兰！你还欠我一场摔跤！', { shot: false, cps: 14, hold: -10 });
    // back to the bear: he hears it
    S.shot(brann, 'close', 0, -4); S.pose(kael, 'idle');
    yield* say(S, 'brann', '……谁欠谁。别帮忙。', { pose: 'kneelup', keep: true, cps: 10 });
    // the bear gets up under the crown by himself; it cannot take the weight and cracks
    S.music('hit'); brann.tremble = 1; S.pose(brann, 'rise', 1); S.shake(3, 60); S.sfx('charge'); S.aura(brann, '#c1121f', 60); yield 60; brann.tremble = 0; crownBreak(S, brann); S.pose(brann, 'shout'); S.sfx('roar'); yield 40; S.pose(brann, 'guard'); S.music('battle');
    S.frame([brann, mika], { frames: 20, zmax: 2.2 });
    // the moon blades: Brann takes the first one on his chest and does not move
    S.pose(mika, 'cast', 1); S.sfx('swing'); fx.ring(mika.x - 10, mika.y - 26, '#b8c0ff', 4, 20, 14); yield 8; fx.slash(brann.x + 6, brann.y - 26, -1, 2, '#e8ecff', 30); S.hit(brann, { col: '#b8c0ff', shake: 4, stop: 6 }); S.pose(brann, 'brace'); yield 30;
    S.pose(brann, 'a4', 0); yield 10; S.pose(brann, 'a4', 1); S.sfx('heavy'); fx.slash(mika.x - 6, mika.y - 24, 1, 3, '#c1121f', 34); S.hit(mika, { col: '#c1121f', shake: 6, stop: 8 }); S.knock(mika, 22, 18, 22, 'guard'); yield 36;
    // he walks into her, step by step, and puts his shoulder through her guard
    S.frame([brann, mika, { x: mika.x + 40, y: g, scale: 1 }], { frames: 16, zmax: 2.1 });
    yield* dashTo(S, brann, mika.x - 20, 7); S.pose(brann, 'a3', 1); S.sfx('heavy'); S.impact(2); fx.slash(mika.x - 4, mika.y - 22, 1, 2, '#c1121f', 30); S.hit(mika, { col: '#c1121f', shake: 7, stop: 8 }); S.knock(mika, 20, 10, 18, 'guard'); fx.dust(brann.x, brann.y, 4, -1); yield 34; S.pose(brann, 'guard'); yield 12;
    // the bear stamps, and the street throws her off her feet
    S.pose(brann, 'sweep', 0); yield 9; S.pose(brann, 'sweep', 1); S.sfx('heavy'); S.shake(6, 18); fx.dust(brann.x, brann.y, 5, 1); fx.dust(brann.x, brann.y, 5, -1); fx.ring(brann.x + 10, g - 2, '#c1121f', 4, 50, 18); yield 12; fx.dust(mika.x, mika.y, 4, 1); S.pose(mika, 'stagger'); S.knock(mika, 6, 6, 14, 'guard'); yield 26; S.pose(brann, 'guard');
    // she answers with the moon itself: one blade glances off his arm, the next he catches in his fist, held, and crushes
    S.frame([brann, mika], { frames: 0, zmax: 2.4 }); brann.face = mika.x > brann.x ? 1 : -1; S.pose(mika, 'cast', 0); yield 10; S.pose(mika, 'cast', 1); S.sfx('swing');
    fx.slash(brann.x + brann.face * 8, brann.y - 30, -brann.face, 2, '#e8ecff', 28); S.hit(brann, { col: '#b8c0ff', shake: 3, stop: 4 }); S.pose(brann, 'brace'); yield 24;
    { const mb = { x: mika.x - brann.face * 12, on: 1 }, my = g - 24; S.addDraw((c, cx, cy, t) => { if (!mb.on) return; const X = Math.round(mb.x - cx), Y = Math.round(my - cy); art.glow(c, X, Y, 6, '#b8c0ff', 0.35);
        for (let a = -1.4; a <= 1.4; a += 0.2) { c.fillStyle = Math.abs(a) < 0.8 ? '#ffffff' : '#c8d0ff'; c.fillRect(Math.round(X - brann.face * Math.cos(a) * 6), Math.round(Y + Math.sin(a) * 7), 2, 1); } }, 6);
      S.pose(mika, 'cast', 0); yield 8; S.pose(mika, 'cast', 1); S.sfx('swing'); const x1 = brann.x + brann.face * 17;
      for (let i = 1; i <= 12; i++) { mb.x += (x1 - mb.x) * 0.35; yield 1; }
      S.pose(brann, 'reach'); S.cut([brann], { zmax: 3.4, margin: 12 }); S.speed = 0.4; S.speedLines(true, '#b8c0ff'); fx.ring(x1, my, '#ffffff', 3, 26, 12); S.sfx('perfect'); S.freeze = 12; yield 40;
      mb.on = 0; fx.spark(x1, my, '#ffffff', 18, 2); fx.spark(x1, my, '#b8c0ff', 12, 3); S.sfx('heavy'); S.shake(3, 10); S.speed = 1; S.speedLines(false); yield 10; }
    yield* say(S, 'brann', '……凉的。', { pose: 'reach', keep: true, cps: 7, hold: 0, push: 0 }); S.pose(brann, 'guard');
    S.shot(mika, 3.0, 0, 0); S.pose(mika, 'shock'); S.emote(mika, '!', 40); yield 40; S.pose(mika, 'guard');
    // she goes up out of reach; Kael brings her down with a lump of the street
    S.pose(mika, 'jump'); S.jumpTo(mika, mika.x - 4, g - 56, 30, 26); yield 28; S.pose(mika, 'air'); mika.fly = true; yield 10;
    S.frame([kael, mika], { frames: 16, zmax: 1.7 }); kael.face = 1; S.pose(kael, 'kneel'); yield 14; S.pose(kael, 'a1', 0); yield 6; S.pose(kael, 'a1', 1); S.sfx('swing');
    toss(S, kael, mika, 18, () => { S.sfx('heavy'); S.hit(mika, { col: '#ffd9a0', shake: 4, stop: 6 }); S.pose(mika, 'hurt'); S.tween(mika, { y: g }, 20, 'in'); }); yield 40; mika.y = g; mika.fly = false; S.pose(mika, 'guard'); S.pose(kael, 'idle'); yield 6;
    S.frame([kael, brann, mika], { frames: 0, zmax: 2.3 });
    yield* say(S, 'kael', '没帮你。帮她下来。', { pose: 'talk2', to: 'brann', cps: 12, push: 0 });
    brann.face = 1;
    yield 6;
  });
  // (played: the fight with mika, js/story/boss-door.js)
  MV.scene('e13_g2_mika', function* (S) {
    const set = MV.P('surface_fire'); S.open(set); MV.img('/assets/source/ult_brann.png'); S.music('war'); const g = set.ground;
    houses(S, g); S.props([['tent', 34, { col: 'canvas', w: 40, h: 24, patch: 'rust' }], ['barrel', 78, { col: 'rust', fire: true, z: -2 }], ['banner', 66, { col: 'earth', h: 62, sym: 'surface', z: -3 }], ['stall', 404, { w: 40, col: 'rust', goods: 'pots', text: '陶', z: -2 }], ['crate', 462, { n: 2, z: -1 }], ['rubble', 420, { w: 26, z: 1 }], ['rubble', 150, { w: 14, z: -0.5 }], ['flag', 440, { col: 'earth', h: 34, fh: 10, w: 14, sym: 'surface', z: -2 }], ['barrel', 474, { col: 'steel', z: 1 }]]); S.fire(436, 20, -2);
    const brann = S.add('brann', {"x": 302, "y": 224, "face": 1, "pose": "guard"});
    const mika = S.add('mika', {"x": 344, "y": 224, "face": -1, "pose": "guard"});
    const kael = S.add('kael', {"x": 168, "y": 224, "face": 1, "pose": "idle", "flat": true});
    const fenn = S.add('fenn', {"x": 134, "y": 224, "face": 1, "pose": "idle", "flat": true});
    const nami = S.add('nami', {"x": 100, "y": 224, "face": 1, "pose": "idle", "flat": true});
    S.bars = 1; S.fadeA = 1; S.fade(0, 8);
    yield* slam(S, brann, mika, '熊醒来了，你睡去吧。');
    S.frame([brann, mika], { frames: 20, zmax: 1.8 }); mika.tremble = 1; yield 30;
    fx.spark(mika.x, mika.y - 20, '#b8b4b0', 10, 1); yield 10;
    // she gets her head up off the street and looks at the ash coming down
    mika.tremble = 0; S.pose(mika, 'kneelup'); S.shot(mika, 3.2, 0, 0); S.camTo(S.cam.x, S.cam.y - 4, S.cam.z * 1.06, 200, 'lin'); S.fork(function* () { for (let i = 0; i < 12; i++) { fx.spark(mika.x - 20 + i * 4, mika.y - 70, '#b8b4b0', 1, 0.4); yield 8; } });
    yield* S.say('mika', '这儿的雪，是灰的……那样的天，我没见过。', { shot: false, cps: 11, hold: -10, pose: 'lookup', keep: true });
    flee(S, mika, 600, 0, 3.4); yield 34;
    S.music('home'); brann.face = -1; S.pose(brann, 'idle'); S.frame([kael, brann], { frames: 40, zmax: 2.3 }); yield* S.walk(kael, brann.x - 48, 1, 'walk'); kael.face = 1;
    S.shot(brann, 'close', 20, -6);
    yield* say(S, 'brann', '……一起走。', { cps: 9 });
    yield* S.close(36);
  });

  // what the played parts use (js/story/ch13-stage.js, boss-door.js)
  MV.ep13 = Object.assign(MV.ep13 || {}, { wrench: function* () { yield 10; }, pierce: function* () { yield 10; }, snap: {"hex": [{"id": "ferra", "sheet": "ferra", "x": 262, "y": 320, "face": 1, "pose": "guard", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0}, {"id": "hex", "sheet": "hex", "x": 330, "y": 320, "face": -1, "pose": "stagger", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0}, {"id": "kael", "sheet": "kael", "x": 202, "y": 320, "face": -1, "pose": "idle", "crown": false, "hidden": false, "flat": true, "scale": 1, "z": 0}, {"id": "thorne", "sheet": "thorne", "x": 406, "y": 320, "face": -1, "pose": "kneel", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0}], "orin": [{"id": "rook", "sheet": "rook", "x": 526, "y": 320, "face": 1, "pose": "guard", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0}, {"id": "orin", "sheet": "orin", "x": 596, "y": 320, "face": -1, "pose": "guard", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0}, {"id": "kael", "sheet": "kael", "x": 490, "y": 320, "face": 1, "pose": "idle", "crown": false, "hidden": false, "flat": true, "scale": 1, "z": 0}, {"id": "ferra", "sheet": "ferra", "x": 408, "y": 320, "face": 1, "pose": "idle", "crown": false, "hidden": false, "flat": true, "scale": 1, "z": 0}], "noct": [{"id": "sen", "sheet": "sen", "x": 300, "y": 224, "face": 1, "pose": "idle", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0}, {"id": "noct", "sheet": "noct", "x": 386, "y": 224, "face": -1, "pose": "guard", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0}, {"id": "kael", "sheet": "kael", "x": 252, "y": 224, "face": 1, "pose": "idle", "crown": false, "hidden": false, "flat": true, "scale": 1, "z": 0}, {"id": "rook", "sheet": "rook", "x": 150, "y": 224, "face": 1, "pose": "idle", "crown": false, "hidden": false, "flat": true, "scale": 1, "z": 0}, {"id": "ferra", "sheet": "ferra", "x": 116, "y": 224, "face": 1, "pose": "idle", "crown": false, "hidden": false, "flat": true, "scale": 1, "z": 0}], "slick": [{"id": "nami", "sheet": "nami", "x": 604, "y": 224, "face": 1, "pose": "idle", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0}, {"id": "slick", "sheet": "slick", "x": 660, "y": 224, "face": -1, "pose": "hurt", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0.5}, {"id": "kael", "sheet": "kael", "x": 504, "y": 224, "face": 1, "pose": "idle", "crown": false, "hidden": false, "flat": true, "scale": 1, "z": 0}, {"id": "sen", "sheet": "sen", "x": 556, "y": 224, "face": 1, "pose": "idle", "crown": false, "hidden": false, "flat": true, "scale": 1, "z": 0}, {"id": "rook", "sheet": "rook", "x": 420, "y": 224, "face": 1, "pose": "think", "crown": false, "hidden": false, "flat": true, "scale": 1, "z": 0}, {"id": "ferra", "sheet": "ferra", "x": 384, "y": 224, "face": 1, "pose": "idle", "crown": false, "hidden": false, "flat": true, "scale": 1, "z": 0}, {"id": "bando", "sheet": "bando", "x": 710, "y": 224, "face": -1, "pose": "cross", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0}, {"id": "mako", "sheet": "mako", "x": 744, "y": 224, "face": -1, "pose": "idle", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0}], "mira": [{"id": "mref0", "sheet": "kael", "x": 1006, "y": 308, "face": 1, "pose": "kneeldown", "crown": false, "hidden": true, "flat": true, "scale": 0.5, "z": -0.55}, {"id": "mref1", "sheet": "kael", "x": 1066, "y": 308, "face": -1, "pose": "kneeldown", "crown": false, "hidden": true, "flat": true, "scale": 0.5, "z": -0.55}, {"id": "mref2", "sheet": "fenn", "x": 1094, "y": 308, "face": -1, "pose": "headdown", "crown": false, "hidden": true, "flat": true, "scale": 0.5, "z": -0.55}, {"id": "fenn", "sheet": "fenn", "x": 1036, "y": 320, "face": 1, "pose": "guard", "crown": false, "hidden": false, "flat": true, "scale": 1, "z": 0}, {"id": "mira", "sheet": "mira", "x": 1136, "y": 320, "face": -1, "pose": "guard", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0}, {"id": "kael", "sheet": "kael", "x": 976, "y": 320, "face": -1, "pose": "idle", "crown": false, "hidden": false, "flat": true, "scale": 1, "z": 0}, {"id": "nami", "sheet": "nami", "x": 920, "y": 320, "face": 1, "pose": "idle", "crown": false, "hidden": false, "flat": true, "scale": 1, "z": 0}, {"id": "sen", "sheet": "sen", "x": 882, "y": 320, "face": 1, "pose": "idle", "crown": false, "hidden": false, "flat": true, "scale": 1, "z": 0}, {"id": "rook", "sheet": "rook", "x": 842, "y": 320, "face": 1, "pose": "idle", "crown": false, "hidden": false, "flat": true, "scale": 1, "z": 0}, {"id": "ferra", "sheet": "ferra", "x": 804, "y": 320, "face": 1, "pose": "idle", "crown": false, "hidden": false, "flat": true, "scale": 1, "z": 0}], "mika": [{"id": "brann", "sheet": "brann", "x": 302, "y": 224, "face": 1, "pose": "guard", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0}, {"id": "mika", "sheet": "mika", "x": 344, "y": 224, "face": -1, "pose": "guard", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0}, {"id": "kael", "sheet": "kael", "x": 168, "y": 224, "face": 1, "pose": "idle", "crown": false, "hidden": false, "flat": true, "scale": 1, "z": 0}, {"id": "fenn", "sheet": "fenn", "x": 134, "y": 224, "face": 1, "pose": "idle", "crown": false, "hidden": false, "flat": true, "scale": 1, "z": 0}, {"id": "nami", "sheet": "nami", "x": 100, "y": 224, "face": 1, "pose": "idle", "crown": false, "hidden": false, "flat": true, "scale": 1, "z": 0}], "apis": [{"id": "hollis", "sheet": "hollis", "x": 536, "y": 320, "face": 1, "pose": "guard", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0}, {"id": "tarn", "sheet": "tarn", "x": 716, "y": 320, "face": 1, "pose": "headdown", "crown": true, "hidden": false, "flat": false, "scale": 0.92, "z": -0.5}, {"id": "dune", "sheet": "dune", "x": 742, "y": 320, "face": 1, "pose": "headdown", "crown": true, "hidden": false, "flat": false, "scale": 0.92, "z": -0.5}, {"id": "oda", "sheet": "oda", "x": 768, "y": 320, "face": 1, "pose": "headdown", "crown": true, "hidden": false, "flat": false, "scale": 0.92, "z": -0.5}, {"id": "apis", "sheet": "apis", "x": 600, "y": 320, "face": -1, "pose": "guard", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0}, {"id": "kael", "sheet": "kael", "x": 440, "y": 320, "face": -1, "pose": "idle", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0}, {"id": "brann", "sheet": "brann", "x": 408, "y": 320, "face": 1, "pose": "idle", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0}, {"id": "ume", "sheet": "ume", "x": 420, "y": 320, "face": 1, "pose": "cast", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0}, {"id": "kova", "sheet": "kova", "x": 690, "y": 320, "face": -1, "pose": "guard", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0.4}], "opal": [{"id": "brakk", "sheet": "brakk", "x": 1488, "y": 320, "face": 1, "pose": "idle", "crown": false, "hidden": false, "flat": false, "scale": 1.08, "z": 0}, {"id": "pyra", "sheet": "pyra", "x": 1444, "y": 320, "face": -1, "pose": "kneel", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": -0.5}, {"id": "opal", "sheet": "opal", "x": 1530, "y": 320, "face": -1, "pose": "shock", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0}, {"id": "kael", "sheet": "kael", "x": 1370, "y": 320, "face": 1, "pose": "cross", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0}, {"id": "hollis", "sheet": "hollis", "x": 1232, "y": 320, "face": 1, "pose": "cast", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0}, {"id": "garo", "sheet": "garo", "x": 1300, "y": 320, "face": 1, "pose": "a2", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0}, {"id": "taro", "sheet": "taro", "x": 1272, "y": 320, "face": 1, "pose": "guard", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0}, {"id": "tor", "sheet": "tor", "x": 1396, "y": 320, "face": 1, "pose": "guard", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0}], "tessa": [{"id": "pyra", "sheet": "pyra", "x": 330, "y": 320, "face": 1, "pose": "cast", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0}, {"id": "tessa", "sheet": "tessa", "x": 400, "y": 320, "face": -1, "pose": "stagger", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0}, {"id": "kael", "sheet": "kael", "x": 236, "y": 320, "face": 1, "pose": "guard", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": -0.5}, {"id": "isolde", "sheet": "isolde", "x": 176, "y": 320, "face": 1, "pose": "headdown", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": -1}, {"id": "sora", "sheet": "sora", "x": 146, "y": 320, "face": 1, "pose": "headdown", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": -1}, {"id": "brakk", "sheet": "brakk", "x": 106, "y": 320, "face": 1, "pose": "cross", "crown": false, "hidden": false, "flat": false, "scale": 1.08, "z": -1.5}, {"id": "hollis", "sheet": "hollis", "x": 72, "y": 320, "face": 1, "pose": "think", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": -1.5}], "corvin": [{"id": "sora", "sheet": "sora", "x": 350, "y": 320, "face": 1, "pose": "idle", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0}, {"id": "corvin", "sheet": "corvin", "x": 370, "y": 320, "face": -1, "pose": "stagger", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0}, {"id": "kael", "sheet": "kael", "x": 304, "y": 320, "face": 1, "pose": "fallen", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0}, {"id": "pyra", "sheet": "pyra", "x": 160, "y": 320, "face": 1, "pose": "idle", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": -1}, {"id": "isolde", "sheet": "isolde", "x": 128, "y": 320, "face": 1, "pose": "idle", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": -1}, {"id": "brakk", "sheet": "brakk", "x": 88, "y": 320, "face": 1, "pose": "cross", "crown": false, "hidden": false, "flat": false, "scale": 1.08, "z": -1.5}, {"id": "hollis", "sheet": "hollis", "x": 56, "y": 320, "face": 1, "pose": "idle", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": -1.5}, {"id": "kiri", "sheet": "kiri", "x": 196, "y": 320, "face": 1, "pose": "cast", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": -0.5}, {"id": "gale", "sheet": "gale", "x": 214, "y": 320, "face": 1, "pose": "cast", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": -0.8}], "ryo": [{"id": "pyra", "sheet": "pyra", "x": 300, "y": 320, "face": 1, "pose": "idle", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0}, {"id": "kael", "sheet": "kael", "x": 344, "y": 320, "face": -1, "pose": "idle", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0}, {"id": "isolde", "sheet": "isolde", "x": 258, "y": 320, "face": 1, "pose": "guard", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0.5}, {"id": "sora", "sheet": "sora", "x": 456, "y": 320, "face": -1, "pose": "idle", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": -0.5}, {"id": "brakk", "sheet": "brakk", "x": 500, "y": 320, "face": -1, "pose": "cross", "crown": false, "hidden": false, "flat": false, "scale": 1.08, "z": -1.5}, {"id": "hollis", "sheet": "hollis", "x": 532, "y": 320, "face": -1, "pose": "think", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": -1.5}, {"id": "ryo", "sheet": "ryo", "x": 198, "y": 320, "face": 1, "pose": "guard", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0}], "vega": [{"id": "aldric", "sheet": "aldric", "x": 680, "y": 320, "face": 1, "pose": "guard", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0}, {"id": "vega", "sheet": "vega", "x": 792, "y": 320, "face": -1, "pose": "stagger", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0}, {"id": "kael", "sheet": "kael", "x": 1310, "y": 320, "face": 1, "pose": "walk", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": -0.5}, {"id": "isolde", "sheet": "isolde", "x": 552, "y": 320, "face": 1, "pose": "guard", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0}, {"id": "kestra", "sheet": "kestra", "x": 658, "y": 320, "face": 1, "pose": "point", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0}, {"id": "lin", "sheet": "lin", "x": 636, "y": 320, "face": 1, "pose": "cast", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0}], "lux": [{"id": "nyra", "sheet": "nyra", "x": 1536, "y": 320, "face": 1, "pose": "guard", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0}, {"id": "lux", "sheet": "lux", "x": 1600, "y": 320, "face": -1, "pose": "cast", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0}, {"id": "kael", "sheet": "kael", "x": 1500, "y": 320, "face": 1, "pose": "idle", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0}, {"id": "aldric", "sheet": "aldric", "x": 1322, "y": 320, "face": 1, "pose": "idle", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0}, {"id": "isolde", "sheet": "isolde", "x": 1124, "y": 320, "face": 1, "pose": "idle", "crown": false, "hidden": false, "flat": false, "scale": 1, "z": 0}, {"id": "vega", "sheet": "vega", "x": 1800, "y": 320, "face": 1, "pose": "idle", "crown": false, "hidden": true, "flat": false, "scale": 1, "z": 0.5}]} });
  MV.ep13.pre = Object.assign(MV.ep13.pre || {}, {
    e13_b_yard: function (S) {
    S.open('yard'); MV.img('/assets/source/ult_ferra.png'); S.bounds(10, 520); S.music('tension'); S.tint(VIO, 0.05, 1); const g = S.gy(240);
    S.props([['scrap', 60, { w: 50, h: 22, v: 1 }], ['car', 120, { col: 'rust', w: 44, dy: 3 }], ['crate', 450, { n: 2, mark: 'X' }], ['barrel', 410, { col: 'rust', fire: true }], ['scrap', 548, { w: 60, h: 26, v: 3 }],
      ['hanglight', 196, { top: 120, h: 70, flicker: true }], ['sign', 166, { text: '粉碎场', col: '#3a2a1a', tc: '#ffcf6a', h: 50, z: -2 }], ['pipe', 300, { w: 80, h: 6, r: 4, z: -2, valve: 20, steam: true }], ['rubble', 236, { w: 22, z: 1 }], ['barrel', 24, { col: 'steel', z: 1 }], ['scrap', 360, { w: 30, h: 10, v: 6, z: -2 }]]);
      return typeof g === 'undefined' ? null : g; },
    e13_c_slums: function (S) {
    S.open('slums'); MV.img('/assets/source/ult_rook.png'); S.music('tension'); const x0 = 520; S.bounds(x0 - 260, x0 + 300); const g = S.gy(x0); slumsDress(S);
    const dA = door(S, x0 - 30), dB = door(S, x0 + 90);
      return typeof g === 'undefined' ? null : g; },
    e13_d_pit: function (S) {
    S.open('pit'); S.bounds(0, 448); S.music('dread'); S.tint('#04030a', 0.2, 1); pitDress(S); const g = S.gy(240); const dk = pitDark(S, 0.3);
      return typeof g === 'undefined' ? null : g; },
    e13_e_metro: function (S) {
    S.open('metro'); MV.img('/assets/source/ult_nami.png'); const x0 = 560; S.bounds(x0 - 300, x0 + 260); S.music('call'); S.tint('#0a3040', 0.04, 1); const g = S.gy(x0);
    S.props([['pipe', x0 - 120, { w: 120, h: 60, leak: true, z: -2 }], ['puddle', x0 + 60, { w: 54, col: 'blue' }], ['puddle', x0 - 70, { w: 30, col: 'blue' }], ['vent', x0 - 200, { w: 16, burst: true }], ['hanglight', x0 - 20, { top: 130, h: 80 }], ['hanglight', x0 + 120, { top: 130, h: 84 }], ['hanglight', x0 - 160, { top: 130, h: 84, flicker: true }],
      ['sign', x0 + 252, { text: '深线站', col: '#203a30', tc: '#9dffc8', h: 60 }], ['rubble', x0 + 120, { w: 30, z: 1 }], ['crate', x0 - 240, { n: 2 }], ['barrel', x0 + 200, { col: 'green' }], ['lantern', x0 - 100, { col: 'teal', h: 30, z: -1 }]]);
    // a cool pool of light under the lamps, so the fight reads against the tunnel
    S.addDraw((c, cx, cy) => { [x0 - 20, x0 + 120, x0 - 160].forEach(x => art.glow(c, x - cx, g - 30 - cy, 64, '#9fe8ff', 0.07)); }, -1.5);
      return typeof g === 'undefined' ? null : g; },
    e13_f_mirror: function (S) {
    S.open('dunes'); S.bounds(DX - 280, DX + 280); S.music('call'); S.tint('#3a2a40', 0.12, 1); ash(S); dunesDress(S); const g = S.gy(DX);
    const MX = [DX + 6, DX + 66, DX + 94], M = mirrors(S, MX);
      return typeof g === 'undefined' ? null : g; },
    e13_g_brann: function (S) {
    const set = MV.P('surface_fire'); S.open(set); MV.img('/assets/source/ult_brann.png'); S.music('war'); const g = set.ground;
    houses(S, g); S.props([['tent', 34, { col: 'canvas', w: 40, h: 24, patch: 'rust' }], ['barrel', 78, { col: 'rust', fire: true, z: -2 }], ['banner', 66, { col: 'earth', h: 62, sym: 'surface', z: -3 }], ['stall', 404, { w: 40, col: 'rust', goods: 'pots', text: '陶', z: -2 }], ['crate', 462, { n: 2, z: -1 }], ['rubble', 420, { w: 26, z: 1 }], ['rubble', 150, { w: 14, z: -0.5 }], ['flag', 440, { col: 'earth', h: 34, fh: 10, w: 14, sym: 'surface', z: -2 }], ['barrel', 474, { col: 'steel', z: 1 }]]); S.fire(436, 20, -2);
      return typeof g === 'undefined' ? null : g; }
  });
})();

// ---- second half (was episode 10 in version 3) ----
// The same afternoon: a short bridge on the crown-ship (six came back beaten; Vael is sure the rest will hold, because three
// layers never knock on each other's doors). Then the doors: the Surface (Hollis at his toll,
// Brakk and Pyra at the north pass), the Sky (the skyport: Sora, Isolde; the noble quarter: Aldric at the gate, Nyra singing
// off-key inside). Every warrior is beaten by someone other than Kael (Kael helps) and runs back to the Crown. The layers free
// each other: Deepline frees the Surface, the Surface's fire frees the Sky, the Sky pays back the Surface. The muster on the
// Crater's rim at dusk, where the crown-ship slides over the Glass Sea; on the ship Itsuki counts thirteen. Helpers from the
// book: Ume and Kova (Hollis), Garo, Taro and Tor (Brakk), Yara from a tower (Pyra), Gale and Kiri (Sora), Kestra and Lin (Aldric).
(function () {
  const MV = window.MV, SW = window.SW, fx = SW.fx, art = SW.art;
  const VIO = '#b48cff', GOLD = '#ffe27a';
  const { ultStart, ledger, vaelFace } = MV.e13h;
  ['ship_hall', 'crater_ship', 'aurelia'].forEach(n => MV.img(MV.srcOf ? MV.srcOf(n) : '/art/' + n + '.png'));
  ['pyra', 'sora'].forEach(id => MV.img('/assets/source/ult_' + id + '.png'));

  // ---- small tools
  // a slow push on whatever the camera holds, so that no shot stands still for a whole line
  const push = (S, frames, k) => S.fork(function* () { yield 40; S.camTo(S.cam.x, S.cam.y, S.cam.z * (k || 1.04), frames || 420, 'lin'); });
  const say = function* (S, who, text, o) { o = Object.assign({ shot: false }, o || {}); if (o.hold == null) o.hold = -22 - (text.length > 18 ? Math.round((text.length - 18) * 4) : 0); if (o.push !== 0) push(S, 420, o.push); yield* S.say(who, text, o); };
  // a crown snaps off a head
  const breakCrown = (S, a, soft) => { a = S.who(a); a.crown = false; a.flash = 6; S.sfx('tele');
    if (soft) { fx.spark(a.x, a.y - 44 * a.scale, '#efe2ff', 10, 2); fx.ring(a.x, a.y - 44 * a.scale, VIO, 3, 26, 14); return; }
    S.impact(3); S.flash(VIO, 14); S.shake(7, 20); S.sfx('perfect'); S.sfx('explode'); fx.spark(a.x, a.y - 46 * a.scale, VIO, 26, 4); fx.ring(a.x, a.y - 46 * a.scale, '#efe2ff', 4, 70, 26); };
  // beaten, a warrior gets up and runs for the Crown
  const flee = (S, a, x, d) => S.fork(function* () { yield d || 0; a.tremble = 0; S.pose(a, 'rise', 1); yield 12; a.face = x > a.x ? 1 : -1; S.sfx('dash'); yield* S.walk(a, x, 3.2, 'run'); a.hidden = true; });
  // a dash that reads as a dash: crouch, dust, afterimages, dust where the feet bite again
  const dashTo = function* (S, a, x1, n) {
    const x0 = a.x, side = x1 > x0 ? 1 : -1; n = n || 10; a.face = side; S.pose(a, 'dash'); S.sfx('dash'); fx.dust(a.x, a.y, 3, -side);
    for (let i = 1; i <= n; i++) { const k = i / n; a.x = x0 + (x1 - x0) * (1 - (1 - k) * (1 - k)); if (i % 2 === 1) fx.ghost(SW.mvSheet(a.sheet, 'dash') || a.sheet, 'dash', 0, a.x, a.y, a.face < 0); yield 1; }
    fx.dust(a.x, a.y, 3, side);
  };
  // a stream of something (bees, light, ice) from one hand to a target, over n frames
  const stream = (S, from, to, col, n, hy) => S.fork(function* () { for (let i = 0; i < n; i++) { const k = (i % 8) / 8, x = from.x + (to.x - from.x) * k + from.face * 6, y = from.y - 22 * from.scale + ((to.y - (hy || 22)) - (from.y - 22 * from.scale)) * k + Math.sin(i * 1.7) * 4; fx.spark(x, y, col, 2, 1); yield 1; } });
  // the body strikes, the target blocks it: sparks, a ring, a short stop
  const blockAt = (S, a, col) => { const x = a.x + a.face * 10, y = a.y - 22 * a.scale; fx.spark(x, y, '#ffffff', 12, 3); fx.ring(x, y, col || GOLD, 3, 24, 12); S.sfx('perfect'); S.freeze = 6; S.shake(3, 10); };
  // Kael's lightning-hand thrust, 雷穿: a crackling charge in the hand, the portrait, a dash, the piercing strike
  const stormPierce = function* (S, k, t, o) {
    o = o || {}; const side = t.x > k.x ? 1 : -1, hy = o.hy || 40; k.face = side; k.noAim = true;
    const hand = { on: 1 };
    S.addDraw((c, cx, cy, tt) => { if (!hand.on || k.hidden) return; const hx = Math.round(k.x + k.face * 9 * k.scale - cx), hy2 = Math.round(k.y - 21 * k.scale - cy);
      art.glow(c, hx, hy2, 8 + (tt % 5), GOLD, 0.6);
      for (let i = 0; i < 7; i++) { const a = tt * 0.45 + i * 0.9, r = 3 + ((tt * 3 + i * 7) % 8); c.fillStyle = i % 2 ? '#ffffff' : GOLD; c.fillRect(hx + Math.round(Math.cos(a) * r), hy2 + Math.round(Math.sin(a) * r), 1, 2); } }, 6);
    S.pose(k, 'charge'); S.sfx('charge'); S.aura(k, GOLD, 80); S.cutin('kael', 70, { side: side > 0 ? 'l' : 'r', col: GOLD });
    S.shot(k, 'close', 0, side * 8); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.08, 70, 'lin'); yield 34; S.sfx('zap'); fx.spark(k.x + side * 9, k.y - 21, GOLD, 10, 2); yield 30;
    if (o.say) yield* S.say('kael', o.say, { shot: false, cps: 16, hold: -40, gap: 0, keep: true, pose: 'charge' });
    S.frame([k, t], { frames: 6, zmax: 2.1 });
    yield* dashTo(S, k, t.x - side * (o.gap || 30), 7);
    S.speed = 0.4; S.speedLines(true, GOLD); S.pose(k, 'a4', 1); k.face = side; S.impact(3); S.sfx('zap'); hand.on = 0;
    S.bolt(k.x + side * 8, k.y - 21, t.x + side * 34, t.y - hy, GOLD); fx.ring(t.x, t.y - hy, '#ffffff', 3, 44, 18); fx.spark(t.x, t.y - hy, GOLD, 26, 4); S.shake(8, 20);
    S.frame([k, t], { frames: 14, zmax: 2.9, ease: 'out' });
    yield 12; k.noAim = false;
  };
  // the next door is a run away: the camera lets them go
  const leave = function* (S, list, x, sp) { list.forEach((a, i) => S.fork(function* () { yield i * 10; a.face = x > a.x ? 1 : -1; yield* S.walk(a, x, sp || 2.6, 'run'); a.hidden = true; })); };
  // a real duel; the story decides the winner, the engine ends it on the winner's ultimate and the line written here
  // two fighters who clinch are eased apart, so they never merge into one silhouette
  // and once the winner is fed the ultimate (the ending), the loser is kept within its reach so the first ultimate lands
  // the same move started three times running pushes the pair apart, so the bot has to come back in with something else
  const apart = (S, A, B) => { if (!A.p || !B.p) return; const d = B.p.x - A.p.x;
    [A, B].forEach(f => { const r = f._rep || (f._rep = { def: null, n: 0, last: null }), at = f.p.atk; if (at && at !== r.last) { r.n = at === r.def ? r.n + 1 : 1; r.def = at; } r.last = at; });
    if ((A.state.energy > 150 || A.p.state === 'ult') && B.state.hp > 0 && !B.p.dead) { if (Math.abs(d) > 44) B.p.x -= (d >= 0 ? 1 : -1) * 2.5; else if (Math.abs(d) < 28 && Math.abs(A.p.y - B.p.y) < 30 && A.p.state !== 'ult') { const s = d >= 0 ? 1 : -1, k = Math.abs(d) < 18 ? 2.4 : 1.2; A.p.x -= s * k; B.p.x += s * k; } return; }
    if (A.p.state === 'ult' || B.p.state === 'ult' || Math.abs(A.p.y - B.p.y) > 30) return; const s = d >= 0 ? 1 : -1, ad = Math.abs(d);
    if (A._rep.n >= 3 || B._rep.n >= 3) { if (ad < 80) { A.p.x -= s * 2.2; B.p.x += s * 2.2; } else { A._rep.n = 0; B._rep.n = 0; } return; }
    if (ad >= 36) return; const k = ad < 22 ? 2.4 : 1.1; A.p.x -= s * k; B.p.x += s * k; };
  // ---- cold open: the crown-ship. Six came back.
  const RETURNED = ['noct', 'slick', 'mika', 'hex', 'mira', 'orin'];
  const HX = 18, HY = 130; // Vael's horn tips (offsets at scale 1)
  const shipHall = (S, o) => {
    const set = MV.P('ship_hall'); S.open(set, { fade: (o && o.fade) || 50 }); const g = set.ground;
    S.props([['banner', 40, { sym: 'crown', col: 'violet', h: 92, z: -4 }], ['banner', 170, { sym: 'crown', col: 'violet', h: 92, z: -4 }], ['banner', 300, { sym: 'crown', col: 'violet', h: 92, z: -4 }],
      ['lantern', 110, { col: 'violet', h: 40, z: -3 }], ['lantern', 236, { col: 'violet', h: 40, z: -3 }], ['torch', 470, { h: 36, z: 2 }], ['torch', 8, { h: 36, z: 2 }]]);
    const vael = MV.vaelActor(S, 418, { y: g - 38, shadow: false, scale: 1.25, noAim: true });
    S.addDraw((c, cx, cy, t) => { const p = 0.5 + 0.5 * Math.sin(t * 0.05); art.glow(c, vael.x - cx, vael.y - 58 - cy, 44, VIO, 0.26 + 0.08 * p); art.glow(c, vael.x - cx, vael.y - 84 - cy, 20, '#e4d4ff', 0.16 + 0.06 * p); }, -0.5);
    // while he speaks: the horn tips burn brighter
    vael.fl = 0; S.addDraw((c, cx, cy, t) => { const f = vael.fl; if (f <= 0.02) return; const q = f * (0.75 + 0.25 * Math.sin(t * 0.3)), x = vael.x - cx, y = vael.y - cy, k = vael.scale;
      [-1, 1].forEach(s => { art.glow(c, x + s * HX * k, y - HY * k, 9 + 6 * q, VIO, 0.7 * q); art.glow(c, x + s * HX * k, y - HY * k, 4, '#f4ecff', 0.8 * q); });
    }, 4);
    // the camera on the throne: the whole horned figure, a little air above the horns
    const VC = (z, dx) => { z = z || 1.45; S.camSet(vael.x - 30 + (dx || 0), 64 + 135 / z, z); };
    // Vael with his horns in, and the floor (and whoever stands on it) above the subtitles; W = the whole hall
    const VS = (z, dx) => { z = z || 1.3; const cy = 224 - 80 / z; S.camSet(vael.x - 40 + (dx || 0), cy, z); S.camTo(S.cam.x + 4, S.cam.y - 1, z * 1.02, 320, 'lin'); };
    const W = () => { S.camSet(300, 150, 1.12); S.camTo(306, 150, 1.15, 320, 'lin'); };
    // a Vael line: from where the camera is (or the throne at z0), a slow push in on the throne (horns in, the floor and
    // whoever stands on it still above the subtitles); the horn tips burn brighter with the voice
    const VL = function* (text, o) { o = o || {}; if (o.z0) { const z = o.z0; S.camSet(vael.x - 60 + (o.dx || 0), 219 - 80 / z, z); }
      const z1 = o.z1 || 1.32; S.camTo(vael.x - 24 + (o.dx1 || 0), 219 - 80 / z1, z1, o.frames || 300, 'io');
      S.fork(function* () { for (let i = 0; i <= 20; i++) { vael.fl = i / 20; yield 1; } });
      yield* say(S, 'vael', text, { cps: o.cps || 9, push: 0 });
      S.fork(function* () { for (let i = 20; i >= 0; i--) { vael.fl = i / 20; yield 1; } }); };
    return { g, vael, VC, VS, W, VL };
  };
  MV.scene('e13_ra_ship', function* (S) {
    const { g, vael, VC, VS, W, VL } = shipHall(S, { fade: 30 }); S.music('vael');
    const row = RETURNED.map((id, i) => S.add(id, { x: 60 + i * 30, face: 1, pose: 'kneeldown', scale: 0.9, z: -1 - (i % 2), t: i * 11 }));
    const it = S.add('itsuki', { x: 262, face: 1, z: 2, pose: 'cross' }); it.noAim = true;
    // the same afternoon, on the ship: the six who came back, on their knees
    S.camSet(150, 186, 1.9); S.camTo(222, 186, 2.1, 160, 'io'); S.place('王冠之舰', '同一个下午'); yield 66;
    yield* say(S, 'itsuki', '去了十三个。跑回来六个。', { pose: 'cross', keep: true, cps: 9, push: 0 });
    yield* VL('三层人，三扇门。门里各点各的蜡烛，从不借火。', { z0: 1.1, frames: 360 });
    S.shot(it, 'close', 0, 10); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.04, 200, 'lin');
    yield* say(S, 'itsuki', '那小子会去敲门。', { pose: 'think', keep: true, cps: 9, push: 0, hold: 10 });
    yield* S.close(30);
  });

  // ---- the Surface, door one: Hollis's toll (the dunes, x 320-800)
  const dressToll = S => S.props([
    ['banner', 334, { sym: 'surface', col: 'rust', h: 72, z: -3 }], ['stall', 368, { w: 50, h: 40, col: 'rust', col2: 'cream', goods: 'pots', z: -1 }],
    ['lights', 360, { w: 190, h: 60, h2: 54, z: -2, posts: true }], ['lantern', 318, { h: 40, z: -1 }], ['crate', 740, { n: 2, z: -2, mark: '地' }],
    ['sign', 352, { text: '过路三钱', h: 46, z: -1 }], ['scrap', 720, { w: 44, h: 14, z: -1 }], ['barrel', 748, { col: 'rust', z: -1 }], ['car', 784, { col: 'rust', w: 56, z: -2 }],
    ['banner', 758, { sym: 'surface', col: 'rust', h: 64, z: -3 }], ['rock', 338, { w: 18, h: 9, z: 1 }], ['rubble', 672, { w: 26, z: 1 }]]);
  const FOLK = [['tarn', 566], ['dune', 628], ['oda', 656]];
  // Hollis's ultimate, the film's way: the ledger closes on the debtor. A great seal, 讫 (paid in full), comes down on her
  const stamp = function* (S, h, f, line) {
    const col = '#6a994e', side = yield* ultStart(S, h, f, col, { noBanner: true }), img = MV.pixText('讫', 18, '#fff2d0'), st = { y: -140, a: 1, on: true };
    S.frame([h, f, { x: f.x, y: f.y - 90, scale: 1 }], { frames: 10, zmax: 1.9 }); yield* dashTo(S, h, f.x - side * 26, 7); S.pose(h, 'special', 1); S.sfx('swing');
    S.addDraw((c, cx, cy) => { if (!st.on) return; const X = Math.round(f.x - cx - 16), Y = Math.round(f.y - 44 + st.y - cy); c.globalAlpha = st.a;
      c.fillStyle = '#3a1208'; c.fillRect(X - 1, Y - 1, 34, 34); c.fillStyle = '#c8402a'; c.fillRect(X, Y, 32, 32); c.fillStyle = '#e8684a'; c.fillRect(X + 2, Y + 2, 28, 2); c.fillStyle = '#7a1a10'; c.fillRect(X + 3, Y + 3, 26, 26); c.fillStyle = '#c8402a'; c.fillRect(X + 4, Y + 4, 24, 24);
      c.drawImage(img, X + 16 - Math.round(img.width / 2), Y + 16 - Math.round(img.height / 2)); c.globalAlpha = 1; }, 6);
    for (let i = 1; i <= 10; i++) { st.y = -140 + 140 * (i / 10) * (i / 10); yield 1; }
    S.speed = 0.4; S.speedLines(true, col); S.impact(3); S.sfx('explode'); S.sfx('heavy'); S.hit(f, { col: '#c8402a', heavy: true, shake: 10, stop: 12 }); S.blast(f.x, f.y - 20, '#c8402a', 70, true); fx.ring(f.x, f.y - 4, '#ffd9a0', 6, 64, 22); fx.debris(f.x, f.y - 4, '#c8a05a', 12);
    S.knock(f, side * 40, 14, 30, 'fallen'); S.knock(h, -side * 20, 4, 14, 'idle'); yield 30; S.tween(st, { a: 0 }, 24, 'lin'); yield 14; S.speed = 1; S.speedLines(false); yield 12; st.on = false; h.face = side;
    yield* say(S, h.id, line, { shot: 'mid', cps: 15, hold: -10, push: 0 });
  };
  MV.scene('e13_rb_toll', function* (S) {
    S.open('dunes', { fade: 30 }); S.bounds(320, 800); S.music('tension'); S.tint(VIO, 0.05, 1); dressToll(S);
    const hollis = S.add('hollis', { x: 500, face: 1, crown: true, pose: 'think' });
    const folk = FOLK.map(([id, x], i) => S.add(id, { x, face: -1, crown: true, pose: 'headdown', scale: 0.92, z: -0.5, t: i * 17 }));
    const apis = S.add('apis', { x: 724, face: -1, pose: 'idle' });
    const kael = S.add('kael', { x: 300, face: 1 }), brann = S.add('brann', { x: 270, face: 1 });
    S.frame([hollis, folk[0]], { frames: 0, zmax: 2.4 }); S.place('地表', '霍利斯的关卡'); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 200, 'lin'); yield 30;
    // the boy from the trash comes to the gate, with a bear of the Surface beside him
    S.frame([brann, { x: 470, y: S.gy(470), scale: 1 }], { frames: 30, zmax: 1.7 }); S.go(brann, 408, 1.7, 'walk'); yield* S.walk(kael, 440, 1.7, 'walk');
    hollis.face = -1; S.pose(hollis, 'idle'); S.frame([kael, hollis], { frames: 20, zmax: 2.3 });
    S.shot(hollis, 'close', 0, -6);
    yield* say(S, 'hollis', '账平了。二十年，头一回，每一笔都平了。', { pose: 'lookup', keep: true, cps: 10 });
    S.frame([kael, hollis], { frames: 20, zmax: 2.4 }); yield* S.walk(kael, 462, 0.8, 'walk');
    // he swings; Kael takes it on the forearm and answers at the crown
    S.pose(hollis, 'a2', 0); yield 12; S.pose(hollis, 'a2', 1); S.sfx('swing'); fx.slash(kael.x + 10, kael.y - 22, -1, 2, '#6a994e', 24); S.pose(kael, 'guard'); yield 3; blockAt(S, kael); yield 14;
    S.go(kael, hollis.x - 22, 2, 'run'); yield 8; S.pose(kael, 'launcher', 0); yield 7; S.pose(kael, 'launcher', 1); S.sfx('zap'); fx.spark(hollis.x - 4, hollis.y - 40, GOLD, 14, 3); fx.ring(hollis.x - 4, hollis.y - 40, '#ffffff', 2, 18, 10); breakCrown(S, hollis); S.knock(hollis, 4, 10, 20, 'kneel'); yield 30; S.pose(kael, 'idle'); S.go(kael, 456, 1, 'walk', 'idle');
    // the warrior who owns the gate does not like that
    S.frame([kael, hollis, apis], { frames: 24, zmax: 1.8 }); S.go(apis, 688, 1, 'walk', 'command'); yield 40;
    yield* say(S, 'apis', '关卡归王冠。闹事的，一律收。', { pose: 'command', to: 'kael' });
    S.pose(apis, 'cast', 0); yield 12; S.pose(apis, 'cast', 1); S.sfx('swing'); kael.face = 1; S.pose(kael, 'guard'); stream(S, apis, kael, '#fca311', 30); yield 22; blockAt(S, kael, '#fca311'); yield 14; S.pose(apis, 'guard');
    S.shot(kael, 'close', 12, 8);
    yield* say(S, 'kael', '霍利斯！你的账，自己收！', { pose: 'point', keep: true, cps: 14 });
    S.pose(hollis, 'rise', 1); yield 12; S.pose(hollis, 'idle'); hollis.face = 1; S.shot(hollis, 'close', 16, 8); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.1, 200, 'lin');
    yield* say(S, 'hollis', '拿蜂针收我的账……这一笔，记你头上。', { pose: 'point', keep: true, push: 0 });
    // the Hidden village's two come down the road: Kova stands in front of the people, Ume's spores pull the swarm away
    const ume = S.add('ume', { x: 330, y: S.gy(330), flat: true, face: 1 }), kova = S.add('kova', { x: 830, y: S.gy(800), flat: true, face: -1 }); MV.e13h.tag(S, kova, 200);
    S.frame([ume, kael, hollis], { frames: 20, zmax: 1.8 }); S.go(kael, 440, 1.4, 'run', 'idle'); S.go(ume, 420, 2.6, 'run', 'idle');
    folk.forEach((f, i) => S.go(f, 716 + i * 26, 1.1, 'walk', 'headdown')); kova.z = 0.4; yield* S.walk(kova, 690, 3, 'run'); kova.face = -1; S.pose(kova, 'guard'); ume.flat = kova.flat = false; ume.face = 1;
    S.pose(ume, 'cast', 0); yield 6; S.pose(ume, 'cast', 1); S.sfx('swing'); stream(S, ume, apis, '#8ac926', 20); yield 16; fx.ring(apis.x, apis.y - 22, '#8ac926', 4, 36, 16); fx.spark(apis.x, apis.y - 30, '#fca311', 16, 3); S.pose(apis, 'stagger'); S.emote(apis, '!', 30); yield 20;
    // the talky one: Hollis fights the way he keeps a book, one entry at a time
    S.music('battle'); S.go(apis, 604, 1.2, 'walk', 'guard'); yield* S.walk(hollis, 548, 1, 'walk'); S.pose(hollis, 'guard'); S.frame([hollis, apis], { frames: 20, zmax: 2.4 }); yield 10;
    yield* dashTo(S, apis, hollis.x + 30, 7); apis.face = -1; S.pose(apis, 'a1', 0); yield 6; S.pose(apis, 'a1', 1); S.sfx('swing'); yield 2; blockAt(S, hollis, '#fca311'); yield 12; S.pose(apis, 'guard');
    // between blows he writes it down: the book in his off hand, in close-up
    const book = ledger(S, hollis); book.w = 1; S.shot(hollis, 4.2, 0, 0); S.camTo(S.cam.x, S.cam.y + 4, S.cam.z * 1.08, 120, 'io');
    yield* say(S, 'hollis', '第一笔：蜂针，一根。', { pose: 'think', keep: true, cps: 11, push: 0, hold: -10 }); book.w = 0; S.pose(hollis, 'guard');
    S.frame([hollis, apis], { frames: 0, zmax: 2.4 }); yield 8;
    S.pose(hollis, 'a3', 0); yield 7; S.pose(hollis, 'a3', 1); S.sfx('heavy'); fx.slash(apis.x - 6, apis.y - 24, 1, 3, '#6a994e', 32); S.hit(apis, { col: '#6a994e', shake: 5, stop: 7 }); S.knock(apis, 22, 8, 18, 'guard'); yield 30; S.pose(hollis, 'guard');
    S.shot(apis, 'close', 12, -6);
    yield* say(S, 'apis', '你……打着架还记账？', { pose: 'angry', keep: true, cps: 12, push: 0, hold: -20 });
    S.shot(hollis, 'close', 12, 6);
    yield* say(S, 'hollis', '二十年了。手停不下来。', { pose: 'talk', keep: true, cps: 11, push: 0, hold: -20 });
    // the whole swarm at once; it knocks him back a step, and he writes that down too
    S.frame([hollis, apis], { frames: 14, zmax: 2.2 }); S.pose(hollis, 'guard'); S.pose(apis, 'cast', 0); yield 10; S.pose(apis, 'cast', 1); S.sfx('charge'); stream(S, apis, hollis, '#fca311', 36); stream(S, apis, hollis, '#ffd24a', 36, 30); yield 24;
    S.hit(hollis, { col: '#fca311', shake: 5, stop: 6 }); S.pose(hollis, 'hurt'); S.knock(hollis, -12, 4, 14, 'stagger'); fx.ring(hollis.x, hollis.y - 22, '#fca311', 4, 30, 14); yield 30; S.pose(apis, 'guard');
    S.shot(hollis, 4.6, 0, 0); S.pose(hollis, 'think'); book.w = 1; S.camTo(S.cam.x, S.cam.y + 4, S.cam.z * 1.1, 160, 'io');
    yield* say(S, 'hollis', '第二笔：一整群。利息……另算。', { pose: 'think', keep: true, cps: 11, hold: -10, push: 0 });
    book.w = 0; S.shot(apis, 'close', 0, -6); S.pose(apis, 'shock'); S.emote(apis, 'anger', 40); yield 40; S.pose(apis, 'guard');
    S.frame([hollis, apis], { frames: 0, zmax: 2.2 }); S.pose(hollis, 'guard');
    yield 6;
  });
  // (played: the fight with apis, js/story/boss-door.js)
  MV.scene('e13_rb2_apis', function* (S) {
    S.open('dunes', { fade: 30 }); S.bounds(320, 800); S.music('tension'); S.tint(VIO, 0.05, 1); dressToll(S);
    const hollis = S.add('hollis', {"x": 536, "y": 320, "face": 1, "pose": "guard"});
    S.add('tarn', {"x": 716, "y": 320, "face": 1, "pose": "headdown", "scale": 0.92, "z": -0.5, "crown": true});
    S.add('dune', {"x": 742, "y": 320, "face": 1, "pose": "headdown", "scale": 0.92, "z": -0.5, "crown": true});
    S.add('oda', {"x": 768, "y": 320, "face": 1, "pose": "headdown", "scale": 0.92, "z": -0.5, "crown": true});
    const apis = S.add('apis', {"x": 600, "y": 320, "face": -1, "pose": "guard"});
    const kael = S.add('kael', {"x": 440, "y": 320, "face": -1, "pose": "idle"});
    const brann = S.add('brann', {"x": 408, "y": 320, "face": 1, "pose": "idle"});
    const ume = S.add('ume', {"x": 420, "y": 320, "face": 1, "pose": "cast", "pf": 1});
    const kova = S.add('kova', {"x": 690, "y": 320, "face": -1, "pose": "guard", "z": 0.4});
    const book = { on: 1, w: 0 }, folk = ['tarn', 'dune', 'oda'].map(id => S.who(id));
    S.bars = 1; S.fadeA = 1; S.fade(0, 8);
    yield* stamp(S, hollis, apis, '这一笔，连本带利。');
    // paid: Hollis lets her keep the amber jar; Ume gives her a sprig of the Glowwild
    S.music('calm'); S.pose(apis, 'kneeldown'); apis.tremble = 1; S.frame([hollis, apis, kova], { frames: 0, zmax: 1.5 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 90, 'lin'); yield 30; apis.tremble = 0;
    // he closes the book on her: paid
    S.shot(hollis, 4.0, 0, 0); S.pose(hollis, 'cross'); book.on = 0; S.sfx('land'); yield 30;
    S.frame([apis, ume], { frames: 24, zmax: 2.2 }); yield* S.walk(ume, apis.x - 34, 1.4, 'walk'); ume.face = 1; S.pose(ume, 'offer'); fx.spark(ume.x + 10, ume.y - 22, '#b5ff6a', 8, 1); yield 14;
    // close on the two of them: the sprig held out low, the beaten warrior lifting her head to it
    S.frame([ume, apis], { frames: 0, zmax: 3.6, margin: 10 }); S.pose(apis, 'kneelup'); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.06, 200, 'lin');
    yield* say(S, 'ume', '野林里长的。……只给人。', { pose: 'offer', keep: true, cps: 9, push: 0 });
    S.shot(apis, 4.4, 0, 0); S.pose(apis, 'reach'); fx.spark(apis.x - 8, apis.y - 20, '#b5ff6a', 6, 1); yield 40;
    S.pose(ume, 'idle');
    // she runs; the crowns she kept on the line go out one by one
    flee(S, apis, 880); S.frame([kova, folk[1]], { frames: 30, zmax: 2 }); yield 30;
    for (const f of folk) { breakCrown(S, f, true); S.pose(f, 'lookup'); yield 14; }
    folk.forEach((f, i) => { f.face = i ? -1 : 1; S.pose(f, i === 1 ? 'shock' : 'idle'); }); kova.face = 1; S.pose(kova, 'idle'); yield 20;
    hollis.face = -1; S.frame([kael, hollis], { frames: 0, zmax: 2.6 }); yield 16; S.shot(hollis, 3.6, 0, -8);
    // he turns and points up the road, north; the camera follows his arm out past the gate to where the pass is
    S.fork(function* () { yield 40; hollis.face = 1; S.pose(hollis, 'point'); S.sfx('swing'); yield 20; S.camTo(Math.min(780, hollis.x + 150), S.cam.y - 10, 1.7, 150, 'io'); yield 170; S.frame([kael, hollis], { frames: 30, zmax: 2.4 }); });
    yield* say(S, 'hollis', '布拉克在北边垭口。王冠戴在山上，比山还沉。', { pose: 'talk', keep: true, push: 0 }); S.pose(hollis, 'lookup');
    S.shot(kael, 3.2, 16, 8);
    yield* say(S, 'kael', '那就敲重一点。', { pose: 'fist', keep: true, cps: 11 });
    // the bear stays with the people: he takes the old man's arm, and the boy and the ledger-keeper go north
    S.pose(kael, 'idle'); S.frame([kael, { x: 760, y: S.gy(760), scale: 1 }], { frames: 30, zmax: 1.6 }); yield* leave(S, [kael, hollis], 880, 2.8); S.go(brann, 690, 1.6, 'walk', 'offer'); yield 54;
    yield* S.close();
  });

  // ---- the Surface, door two: the north pass (the dunes, x 1060-1560)
  // the pass sits 110 px further east than first staged, so nobody stands against the dark culvert in the backdrop
  const dressPass = S => S.props([
    ['barrel', 1234, { col: 'rust', fire: true, z: -1 }], ['banner', 1242, { sym: 'surface', col: 'rust', h: 62, z: -3 }],
    ['scrap', 1600, { w: 34, h: 14, z: -2 }], ['cable', 1372, { w: 160, h: 70, h2: 58, z: -3, n: 2 }],
    ['rubble', 1650, { w: 30, z: -1 }], ['car', 1640, { col: 'steel', w: 54, z: -2 }], ['rock', 1704, { w: 36, h: 22, z: -2, v: 5 }],
    ['crate', 1676, { n: 2, z: -1, mark: 'X' }], ['rubble', 1186, { w: 24, z: 1 }], ['rock', 1610, { w: 16, h: 8, z: 1, v: 7 }]]);
  MV.scene('e13_re_pass', function* (S) {
    S.open('dunes', { fade: 30 }); S.bounds(1170, 1670); S.music('tension'); S.tint(VIO, 0.05, 1); dressPass(S);
    const brakk = S.add('brakk', { x: 1462, face: -1, crown: true, pose: 'idle', scale: 1.08 }), pyra = S.add('pyra', { x: 1426, face: -1, crown: true, pose: 'idle', z: -0.5 });
    const opal = S.add('opal', { x: 1530, face: -1, pose: 'idle' });
    const kael = S.add('kael', { x: 1150, face: 1 }), hollis = S.add('hollis', { x: 1120, face: 1 });
    S.frame([pyra, brakk, opal], { frames: 0, zmax: 2 }); S.place('地表', '北边垭口'); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 200, 'lin'); yield 40;
    yield* say(S, 'opal', '山，和火。王冠挑的，都是好料子。', { pose: 'cross', to: 'brakk', cps: 10 });
    S.frame([kael, { x: 1410, y: S.gy(1410), scale: 1 }], { frames: 40, zmax: 1.5 }); S.go(hollis, 1232, 2.4, 'run', 'guard'); yield* S.walk(kael, 1346, 2.6, 'run'); S.pose(kael, 'guard');
    S.frame([kael, pyra, brakk], { frames: 24, zmax: 2 });
    yield* say(S, 'kael', '大个子！派拉！醒醒！', { pose: 'shout', to: 'brakk', cps: 14 });
    // Opal points; the mountain walks. One swing throws Kael across the pass
    S.pose(opal, 'point'); yield 20; S.go(brakk, 1400, 0.6, 'walk'); yield 60; S.pose(brakk, 'a4', 0); yield 16; S.pose(brakk, 'a4', 1); S.sfx('heavy'); fx.slash(kael.x + 10, kael.y - 24, -1, 3, '#c8a05a', 34); S.pose(kael, 'guard'); yield 3;
    S.hit(kael, { col: '#c8a05a', heavy: true, shake: 8, stop: 10 }); S.knock(kael, -30, 18, 30, 'fallen'); fx.debris(kael.x, kael.y - 10, '#c8a05a', 3); yield 40; S.pose(brakk, 'idle');
    S.frame([hollis, kael], { frames: 30, zmax: 2.2 }); S.pose(kael, 'kneelup'); yield 20;
    S.pose(kael, 'rise', 1); yield 12; S.pose(kael, 'idle');
    // the fire comes for him while he charges; Hollis answers it with a stone at her crown
    S.frame([hollis, kael, pyra], { frames: 20, zmax: 1.9 }); S.pose(pyra, 'cast', 0); yield 14; S.pose(pyra, 'cast', 1); S.sfx('swing'); stream(S, pyra, kael, '#ff7043', 16);
    S.pose(hollis, 'cast', 0); yield 6; S.pose(hollis, 'cast', 1); S.sfx('heavy'); hollis.face = 1;
    S.fork(function* () { const x0 = hollis.x + 10, y0 = hollis.y - 30, x1 = pyra.x, y1 = pyra.y - 44; for (let i = 1; i <= 12; i++) { const k = i / 12; fx.debris(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * 18, '#6a994e', 1); yield 1; } });
    yield 12; breakCrown(S, pyra); S.knock(pyra, 18, 10, 20, 'kneel'); yield 20;
    // and the thrust, for the mountain
    yield* stormPierce(S, kael, brakk, { say: '雷穿——！', hy: 48 });
    breakCrown(S, brakk); S.knock(brakk, 20, 8, 26, 'kneel'); S.speed = 1; S.speedLines(false); yield 50; S.pose(kael, 'idle');
    // close on the mountain's face as he comes to: a hand goes up to the top of his head
    brakk.face = -1; S.frame([brakk], { frames: 0, zmax: 3.0, margin: 8 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.04, 200, 'lin'); S.pose(brakk, 'kneelup'); S.emote(brakk, '?', 60); yield 20;
    yield* say(S, 'brakk', '……谁，在我头上，敲了一下？', { pose: 'think', keep: true, cps: 8, push: 0 });
    // the boy, a thumb at his own chest
    kael.face = 1; S.shot(kael, 3.2, 0, 8);
    yield* say(S, 'kael', '我。不用谢。', { pose: 'point', keep: true, cps: 11, push: 0 }); S.pose(kael, 'cross');
    S.frame([kael, brakk], { frames: 0, zmax: 2.3 }); S.pose(brakk, 'rise', 0); S.shake(2, 12); yield 12; S.pose(brakk, 'rise', 1); yield 14; S.pose(brakk, 'idle'); brakk.face = 1; S.sfx('land'); S.shot(brakk, 'close', 20, 8);
    yield* say(S, 'brakk', '站到山后面去，小子。', { pose: 'guard', keep: true, cps: 9 });
    // and the village's smith, his son and the shield come up the pass behind the mountain
    const garo = S.add('garo', { x: 1130, face: 1 }), taro = S.add('taro', { x: 1100, face: 1 }), tor = S.add('tor', { x: 1160, face: 1 }); MV.e13h.tag(S, taro, 220); MV.e13h.tag(S, tor, 220);
    S.frame([tor, kael], { frames: 0, zmax: 1.7 }); S.go(garo, 1300, 2.6, 'run', 'guard'); S.go(taro, 1272, 2.8, 'run', 'guard'); yield* S.walk(tor, 1372, 2.6, 'run'); S.pose(tor, 'guard'); tor.face = 1; S.sfx('land');
    S.frame([garo, taro, tor], { frames: 0, zmax: 2.3, margin: 20 });
    yield* say(S, 'garo', '山后面，还有我们。', { pose: 'guard', keep: true, cps: 10, push: 0 });
    // short and brutal: Opal raises a wall of crystal; the mountain walks through it and hits her once
    S.music('boss'); S.frame([brakk, opal], { frames: 16, zmax: 2.2 }); S.pose(opal, 'cast', 0); S.sfx('charge'); yield 10; S.pose(opal, 'cast', 1); S.sfx('perfect');
    const wall = { x: opal.x - 28, h: 0, on: true, crack: 0 }; S.addDraw((c, cx, cy, t) => { if (!wall.on || wall.h < 1) return; const X = Math.round(wall.x - cx), Y = Math.round(S.gy(wall.x) - cy), H = Math.round(wall.h);
      art.glow(c, X, Y - H / 2, 22, '#ff99c8', 0.3); c.fillStyle = '#5a1a3a'; c.fillRect(X - 7, Y - H, 14, H); c.fillStyle = '#ff99c8'; c.fillRect(X - 6, Y - H + 1, 12, H - 1); c.fillStyle = '#ffd0e8'; c.fillRect(X - 5, Y - H + 2, 3, H - 4); c.fillStyle = '#c85a8a'; c.fillRect(X + 2, Y - H + 4, 3, H - 6);
      c.fillStyle = '#ffffff'; c.fillRect(X - 4, Y - H + 3, 1, Math.max(1, H / 3)); if (wall.crack) { c.fillStyle = '#3a0a20'; for (let i = 0; i < wall.crack * 4; i++) c.fillRect(X - 5 + ((i * 7) % 11), Y - H + 6 + ((i * 13) % Math.max(1, H - 10)), 2, 1); } }, 0.6);
    S.tween(wall, { h: 52 }, 18, 'out'); fx.spark(wall.x, S.gy(wall.x) - 4, '#ff99c8', 16, 3); yield 24;
    // the shards come for the boy; the shield steps in front of him, and the smith puts a hammer in the glass
    S.frame([tor, kael, opal], { frames: 12, zmax: 1.6 }); S.pose(opal, 'a1', 1); S.sfx('swing'); stream(S, opal, kael, '#ff99c8', 18); S.go(tor, kael.x + 26, 3, 'run', 'guard'); yield 18; tor.face = 1; S.pose(tor, 'guard'); blockAt(S, tor, '#ff99c8'); yield 14;
    S.pose(garo, 'a2', 0); yield 6; S.pose(garo, 'a2', 1); S.sfx('swing'); { const hm = { k: 0, on: 1 }, x0 = garo.x, y0 = garo.y - 30; S.addDraw((c, cx, cy, t) => { if (!hm.on) return; const x = x0 + (wall.x - x0) * hm.k, y = y0 - Math.sin(hm.k * Math.PI) * 30; c.save(); c.translate(Math.round(x - cx), Math.round(y - cy)); c.rotate(t * 0.6); c.fillStyle = '#4a4440'; c.fillRect(-4, -3, 8, 6); c.fillStyle = '#8a5a3a'; c.fillRect(-1, 3, 2, 6); c.restore(); }, 6);
      for (let i = 1; i <= 16; i++) { hm.k = i / 16; yield 1; } hm.on = 0; } wall.crack = 2; S.sfx('heavy'); fx.spark(wall.x, S.gy(wall.x) - 30, '#ffffff', 14, 3); S.shake(3, 8); yield 10;
    // low and close on the mountain: he walks into the glass and it breaks on his chest
    brakk.face = 1; S.camSet(brakk.x + 20, S.gy(brakk.x) - 30, 2.6); S.camTo(brakk.x + 40, S.gy(brakk.x) - 34, 2.8, 120, 'lin'); yield* S.walk(brakk, wall.x - 14, 0.8, 'walk');
    wall.crack = 6; wall.on = false; S.sfx('explode'); fx.debris(wall.x, S.gy(wall.x) - 30, '#ff99c8', 18); fx.spark(wall.x, S.gy(wall.x) - 30, '#ffd0e8', 26, 4); S.shake(6, 16); S.pose(opal, 'shock'); yield 20;
    yield 6;
  });
  // (played: the fight with opal, js/story/boss-door.js)
  MV.scene('e13_re2_opal', function* (S) {
    S.open('dunes', { fade: 30 }); S.bounds(1170, 1670); S.music('tension'); S.tint(VIO, 0.05, 1); dressPass(S);
    const brakk = S.add('brakk', {"x": 1488, "y": 320, "face": 1, "pose": "idle", "scale": 1.08});
    const pyra = S.add('pyra', {"x": 1444, "y": 320, "face": -1, "pose": "kneel", "z": -0.5});
    const opal = S.add('opal', {"x": 1530, "y": 320, "face": -1, "pose": "shock"});
    const kael = S.add('kael', {"x": 1370, "y": 320, "face": 1, "pose": "cross"});
    const hollis = S.add('hollis', {"x": 1232, "y": 320, "face": 1, "pose": "cast", "pf": 1});
    const garo = S.add('garo', {"x": 1300, "y": 320, "face": 1, "pose": "a2", "pf": 1});
    const taro = S.add('taro', {"x": 1272, "y": 320, "face": 1, "pose": "guard"});
    const tor = S.add('tor', {"x": 1396, "y": 320, "face": 1, "pose": "guard"});
    S.bars = 1; S.fadeA = 1; S.fade(0, 8);
    // one blow
    const side = yield* ultStart(S, brakk, opal, '#c8a05a', { noBanner: true }); S.frame([brakk, opal], { frames: 6, zmax: 2.2 }); S.pose(brakk, 'a4', 0); yield 10; S.speed = 0.35; S.speedLines(true, '#c8a05a'); S.pose(brakk, 'a4', 1);
    S.impact(4); S.sfx('explode'); S.sfx('heavy'); S.hit(opal, { col: '#c8a05a', heavy: true, shake: 12, stop: 14 }); S.blast(opal.x, opal.y - 20, '#c8a05a', 90, true); fx.ring(brakk.x + side * 12, S.gy(brakk.x) - 2, '#ffd9a0', 6, 80, 26); fx.debris(opal.x, opal.y - 10, '#8a6a4a', 18); fx.dust(brakk.x, brakk.y, 6, side);
    S.knock(opal, side * 60, 26, 40, 'fallen'); yield 40; S.speed = 1; S.speedLines(false); yield 16; S.pose(brakk, 'idle');
    yield* say(S, 'brakk', '水晶会碎。山，不会。', { shot: 'mid', cps: 9, hold: 0, push: 0 });
    // she leaves a small pink crystal flower on the stones before she goes
    S.music('resolve'); S.pose(opal, 'kneeldown'); opal.tremble = 1; S.shot(opal, 2.4, 16, -8); yield 20; opal.tremble = 0;
    const fl = { x: opal.x - 14 }; S.addDraw((c, cx, cy) => { const x = Math.round(fl.x - cx), y = Math.round(S.gy(fl.x) - cy); c.fillStyle = '#3a7a4a'; c.fillRect(x, y - 6, 1, 6); [[0, -9], [-3, -7], [3, -7], [-2, -11], [2, -11]].forEach(q => { c.fillStyle = '#ff99c8'; c.fillRect(x + q[0] - 1, y + q[1], 3, 3); }); c.fillStyle = '#ffffff'; c.fillRect(x, y - 9, 1, 1); art.glow(c, x, y - 8, 6, '#ff99c8', 0.4); }, 0.5);
    S.pose(opal, 'kneelup'); fx.spark(fl.x, S.gy(fl.x) - 8, '#ff99c8', 10, 1); S.sfx('perfect'); S.camTo(opal.x - 10, S.gy(opal.x) - 34, 3.4, 260, 'io'); yield 16;
    yield* say(S, 'opal', '我做的东西，不是墙，就是坟。……这一个，留着吧。', { pose: 'kneelup', keep: true, cps: 10, push: 0 });
    flee(S, opal, 1760); yield 30;
    // the mountain turns round to the boy: a visible turn before he says it
    S.frame([kael, brakk], { frames: 24, zmax: 2.2 }); kael.z = 0.6; tor.z = -0.8; S.go(kael, brakk.x - 70, 1.2, 'walk', 'idle'); yield 30; S.pose(brakk, 'think'); yield 16; brakk.face = -1; S.pose(brakk, 'cross'); S.sfx('land'); fx.dust(brakk.x, brakk.y, 2, 1); yield 14;
    yield* say(S, 'brakk', '凯尔。山自己挑地方站。', { pose: 'cross', to: 'kael', cps: 9 });
    // and he walks over and plants himself at the boy's side, both of them facing up the pass
    S.go(brakk, kael.x + 36, 0.7, 'walk', 'cross'); const bw = S.fork(function* () { for (; ;) { S.frame([kael, brakk], { frames: 0, zmax: 2.6, margin: 14 }); yield 1; } });
    S.fork(function* () { yield* (function* () { yield 3; while (brakk.pose === 'walk') yield 1; })(); brakk.face = 1; kael.face = 1; S.sfx('land'); fx.dust(brakk.x, brakk.y, 3, 1); S.shake(2, 8); });
    yield* say(S, 'brakk', '……我挑你旁边。', { pose: 'walk', keep: true, cps: 8, hold: 30, push: 0 }); S.kill(bw); brakk.face = 1; kael.face = 1; S.pose(brakk, 'cross');
    // the girl who burned the lab looks up: Aurelia hangs over the pass
    S.pose(pyra, 'rise', 1); yield 12; S.pose(pyra, 'lookup'); pyra.face = 1; S.shot(pyra, 2.4, 24, 10); S.camTo(S.cam.x, S.cam.y - 30, S.cam.z, 90, 'io'); yield 50;
    S.shot(pyra, 'close', 0, 6); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.04, 200, 'lin');
    yield* say(S, 'pyra', '天上那几个……还戴着呢。', { pose: 'lookup', keep: true, cps: 10, push: 0 });
    S.frame([hollis, pyra, kael, brakk], { frames: 30, zmax: 2 }); kael.face = 1;
    yield* say(S, 'kael', '上去！', { pose: 'point', cps: 10, hold: -10 });
    yield* leave(S, [kael, pyra, hollis, brakk], 1760, 2.8); yield 60;
    yield* S.close(20);
  });

  // ---- the Sky, door three: the skyport
  const dressPort = S => S.props([
    ['flag', 90, { sym: 'sky', col: 'sky', h: 74, z: -3 }], ['awning', 120, { w: 60, h: 34, col: 'sky', col2: 'white', z: -2 }],
    ['lights', 150, { w: 260, h: 64, h2: 60, z: -2, cols: ['#bfe9ff', '#fff2c0'] }],
    ['crate', 612, { n: 1, z: -1, col: 'cream' }],
    ['banner', 452, { sym: 'sky', col: 'sky', h: 70, z: -3 }], ['flag', 560, { sym: 'sky', col: 'sky', h: 70, z: -3 }],
    ['crate', 588, { n: 3, z: -2, col: 'cream' }], ['rubble', 604, { w: 22, z: 1 }]]);
  MV.scene('e13_rh_port', function* (S) {
    yield* S.plate('aurelia', 120, { z0: 1.08, z1: 1.2, py: 0.2, fin: 24, fout: 22 });
    S.open('skyport', { fade: 20 }); S.bounds(40, 620); S.music('tension'); S.tint(VIO, 0.06, 1); dressPort(S);
    const sora = S.add('sora', { x: 330, face: -1, crown: true, pose: 'guard' }), isolde = S.add('isolde', { x: 368, face: -1, crown: true, pose: 'guard' });
    const tessa = S.add('tessa', { x: 432, face: -1, pose: 'cross' }), corvin = S.add('corvin', { x: 486, face: -1, pose: 'idle', z: -0.5 });
    const kael = S.add('kael', { x: 30, face: 1 }), pyra = S.add('pyra', { x: 4, face: 1 }), brakk = S.add('brakk', { x: -26, face: 1, scale: 1.08 }), hollis = S.add('hollis', { x: -54, face: 1 });
    S.frame([isolde, tessa, corvin], { frames: 0, zmax: 2 }); S.place('奥蕾莉亚', '天梯桥'); yield 50;
    yield* say(S, 'tessa', '你们迟了。四分十七秒。', { pose: 'cross', cps: 10 });
    S.frame([kael, pyra, { x: 280, y: S.gy(280), scale: 1 }], { frames: 40, zmax: 1.6 });
    S.go(brakk, 160, 1.6, 'run', 'guard'); S.go(hollis, 130, 1.6, 'run', 'guard'); S.go(pyra, 224, 1.8, 'run', 'guard'); yield* S.walk(kael, 258, 1.8, 'run'); S.pose(kael, 'guard'); yield 10;
    S.frame([pyra, kael, sora, isolde], { frames: 24, zmax: 2 });
    yield* say(S, 'pyra', '伊索德……', { pose: 'shock', to: 'isolde', cps: 8 });
    // Tessa ticks a finger; the two crowned flyers come at them
    S.pose(tessa, 'point'); S.sfx('tele'); fx.ring(tessa.x, tessa.y - 30, '#e8a090', 3, 26, 14); yield 20;
    S.frame([kael, sora], { frames: 16, zmax: 2.1 }); S.jumpTo(sora, kael.x + 30, sora.y, 40, 26); S.pose(sora, 'air', 0); yield 22;
    S.pose(kael, 'air', 0); S.jumpTo(kael, kael.x + 8, kael.y, 18, 16); yield 6; S.pose(kael, 'air', 1); kael.face = 1; S.sfx('zap'); fx.slash(sora.x, sora.y - 40, -1, 2, GOLD, 26); breakCrown(S, sora); S.knock(sora, 34, 14, 24, 'kneel'); yield 30; S.pose(kael, 'guard');
    S.frame([pyra, isolde], { frames: 16, zmax: 2.2 }); S.pose(isolde, 'cast', 0); yield 12; S.pose(isolde, 'cast', 1); S.sfx('swing'); stream(S, isolde, pyra, '#bfe9ff', 18); yield 14;
    S.pose(pyra, 'guard'); S.fork(function* () { for (let i = 0; i < 10; i++) { fx.spark(pyra.x + 12, pyra.y - 24 - i * 2, i % 2 ? '#ffffff' : '#cfd6e0', 3, 1); yield 3; } }); blockAt(S, pyra, '#ff7043'); yield 10;
    yield* dashTo(S, pyra, isolde.x - 26, 7); S.pose(pyra, 'a3', 0); yield 6; S.pose(pyra, 'a3', 1); S.sfx('heavy'); fx.slash(isolde.x, isolde.y - 40, 1, 3, '#ff7043', 26); fx.spark(isolde.x, isolde.y - 40, '#ff7043', 18, 3); breakCrown(S, isolde); S.knock(isolde, 20, 10, 22, 'kneel'); yield 40; S.pose(pyra, 'idle');
    // she walks up to the knight on her knee and holds a hand down to her while she says it
    pyra.face = isolde.x > pyra.x ? 1 : -1; S.go(pyra, isolde.x - pyra.face * 36, 0.7, 'walk', 'offer'); const pw = S.fork(function* () { for (; ;) { S.frame([pyra, isolde], { frames: 0, zmax: 2.7 }); yield 1; } });
    yield* say(S, 'pyra', '上次你输给我。别再输给一顶帽子。', { pose: 'walk', keep: true }); S.kill(pw); S.pose(pyra, 'offer');
    S.shot(isolde, 'close', 20, 4); S.pose(isolde, 'lookup');
    yield* say(S, 'isolde', '……派拉。是地表的火。', { pose: 'kneelup', keep: true, cps: 9 });
    // she takes the hand and comes up off her knee
    S.frame([pyra, isolde], { frames: 0, zmax: 2.6 }); S.pose(isolde, 'reach'); S.sfx('land'); yield 16; S.pose(isolde, 'rise', 0); yield 10; S.pose(isolde, 'rise', 1); yield 10; S.pose(isolde, 'idle'); S.pose(pyra, 'idle'); yield 16;
    // the warrior of the second hand does not like being late
    S.frame([pyra, tessa], { frames: 30, zmax: 2 }); S.pose(tessa, 'guard');
    S.pose(pyra, 'guard'); pyra.face = 1; S.shot(pyra, 'close', 0, 8); yield 20;
  });

  // ---- Pyra against Tessa (staged): the second hand stops time; the thunder does not wait for it
  MV.scene('e13_ri_tessa', function* (S) {
    S.open('skyport', { fade: 8 }); S.bounds(40, 620); S.music('battle'); dressPort(S); const g = S.gy(330);
    const pyra = S.add('pyra', { x: 300, face: 1, pose: 'guard' }), tessa = S.add('tessa', { x: 380, face: -1, pose: 'guard' });
    const kael = S.add('kael', { x: 236, face: 1, pose: 'guard', z: -0.5 }), isolde = S.add('isolde', { x: 176, face: 1, pose: 'headdown', z: -1 }), sora = S.add('sora', { x: 146, face: 1, pose: 'headdown', z: -1 }); isolde.noAim = sora.noAim = true;
    S.add('brakk', { x: 106, face: 1, scale: 1.08, z: -1.5, pose: 'cross' }); S.add('hollis', { x: 72, face: 1, z: -1.5, pose: 'think' });
    // Tessa's clock: a pale dial over her head; when she stops time its second hand stops, and the whole deck goes grey-blue
    const clk = { a: 0, ang: -1.57, run: 1, x: 0 }; S.addDraw((c, cx, cy, t) => { if (clk.a <= 0.01 || tessa.hidden) return; if (clk.run) clk.ang += 0.06;
      const X = Math.round(tessa.x - cx), Y = Math.round(tessa.y - 66 - cy), r = 15; c.globalAlpha = clk.a * 0.8; art.glow(c, X, Y, 30, '#e8a090', 0.25 * clk.a);
      c.strokeStyle = '#5a2a2a'; c.lineWidth = 3; c.beginPath(); c.arc(X, Y, r, 0, 6.283); c.stroke(); c.strokeStyle = '#f4d0c0'; c.lineWidth = 1; c.beginPath(); c.arc(X, Y, r, 0, 6.283); c.stroke();
      c.fillStyle = '#f4d0c0'; for (let k = 0; k < 12; k++) { const a = k * 0.5236; c.fillRect(Math.round(X + Math.cos(a) * (r - 3)), Math.round(Y + Math.sin(a) * (r - 3)), k % 3 ? 1 : 2, k % 3 ? 1 : 2); }
      c.strokeStyle = clk.run ? '#ffffff' : '#ff5a4a'; c.beginPath(); c.moveTo(X, Y); c.lineTo(Math.round(X + Math.cos(clk.ang) * (r - 4)), Math.round(Y + Math.sin(clk.ang) * (r - 4))); c.stroke(); c.fillStyle = '#ffffff'; c.fillRect(X - 1, Y - 1, 2, 2); c.globalAlpha = 1; }, 4);
    const stopT = (on) => { clk.run = on ? 0 : 1; S.tint('#9ab0d8', on ? 0.3 : 0, on ? 6 : 16); };
    S.cut([pyra, tessa], { zmax: 2.2 }); S.tween(clk, { a: 1 }, 20, 'lin'); yield 20;
    // 1. the fire is thrown; the clock stops it in the air; she is behind Pyra before it can start again
    S.pose(pyra, 'cast', 0); yield 10; S.pose(pyra, 'cast', 1); S.sfx('swing'); const ball = { x: pyra.x + 14, y: pyra.y - 24, on: 1 };
    S.addDraw((c, cx, cy, t) => { if (!ball.on) return; art.glow(c, ball.x - cx, ball.y - cy, 9, '#ff7043', 0.8); c.fillStyle = '#ffd24a'; c.fillRect(Math.round(ball.x - cx) - 2, Math.round(ball.y - cy) - 2, 4, 4); }, 5);
    for (let i = 0; i < 10; i++) { ball.x += 4; yield 1; }
    S.pose(tessa, 'cast', 1); S.sfx('tele'); stopT(1); fx.ring(tessa.x, tessa.y - 26, '#e8a090', 4, 90, 40); fx.ring(tessa.x, tessa.y - 26, '#ffffff', 4, 60, 30);
    S.speed = 0.3; S.speedLines(true, '#e8a090'); yield 14;
    tessa.x = pyra.x - 28; tessa.face = 1; fx.ring(tessa.x, tessa.y - 22, '#e8a090', 3, 22, 12); S.sfx('tele'); yield 8;
    S.pose(tessa, 'a2', 0); yield 4; S.pose(tessa, 'a2', 1); fx.slash(pyra.x - 6, pyra.y - 22, 1, 2, '#e8a090', 26); S.speed = 1; S.speedLines(false); stopT(0); ball.on = 0;
    S.hit(pyra, { col: '#e8a090', shake: 5, stop: 8 }); S.knock(pyra, 30, 14, 22, 'kneel'); yield 34;
    S.pose(tessa, 'cross');
    // 2. Pyra comes up angry and low: a sweep of flame along the deck; Tessa steps back out of it
    S.pose(pyra, 'rise', 1); yield 10; pyra.face = -1; S.pose(pyra, 'sweep', 0); yield 8; S.pose(pyra, 'sweep', 1); S.sfx('swing'); fx.slash(pyra.x - 16, pyra.y - 6, -1, 1, '#ff7043', 30); { const fl = S.fire(pyra.x - 64, 22, -0.5); S.fork(function* () { yield 80; fl.fn = () => { }; }); }
    S.pose(tessa, 'air', 0); S.jumpTo(tessa, pyra.x + 52, tessa.y, 34, 24); yield 26; tessa.face = -1; S.pose(tessa, 'guard'); pyra.face = 1; yield 10;
    // 3. the clock again, at both of them now: an arrow from a tower a mile off gets there first (Yara, who reported "no trace" for two years)
    S.frame([kael, tessa, pyra], { frames: 20, zmax: 1.8 }); S.pose(tessa, 'cast', 0); fx.ring(tessa.x, tessa.y - 26, '#e8a090', 3, 30, 30); S.sfx('charge'); yield 20;
    { const ar = { k: 0, on: true }, x0 = tessa.x - 260, y0 = tessa.y - 200, x1 = tessa.x + 6, y1 = tessa.y - 26;
      S.addDraw((c, cx, cy) => { if (!ar.on) return; const x = x0 + (x1 - x0) * ar.k, y = y0 + (y1 - y0) * ar.k; c.globalAlpha = 0.5; c.fillStyle = '#fff2c0'; for (let i = 1; i < 18; i++) c.fillRect(Math.round(x - (x1 - x0) * 0.012 * i - cx), Math.round(y - (y1 - y0) * 0.012 * i - cy), 1, 1); c.globalAlpha = 1; c.fillStyle = '#ffd24a'; c.fillRect(Math.round(x - cx) - 2, Math.round(y - cy) - 1, 4, 2); c.fillStyle = '#ffffff'; c.fillRect(Math.round(x - cx), Math.round(y - cy) - 1, 2, 1); }, 6);
      S.sfx('swing'); for (let i = 1; i <= 12; i++) { ar.k = i / 12; yield 1; } ar.on = false; }
    fx.spark(tessa.x + 6, tessa.y - 26, '#ffd24a', 22, 4); fx.ring(tessa.x + 6, tessa.y - 26, '#ffffff', 3, 30, 14);
    S.hit(tessa, { col: '#ffd24a', heavy: true, shake: 6, stop: 9 }); S.pose(tessa, 'stagger'); tessa.tremble = 1; yield 24;
    S.frame([pyra, tessa], { frames: 16, zmax: 2.1 }); S.pose(pyra, 'lookup');
    yield* say(S, 'yara', '报告：没有踪迹。', { shot: false, cps: 9, hold: 0 });
    tessa.tremble = 0; S.shot(pyra, 2.8, 0, 6);
    yield* say(S, 'pyra', '……雅拉。好，这一场是我的。', { pose: 'fist', shot: false, cps: 11 });
    pyra.face = tessa.x > pyra.x ? 1 : -1; S.pose(pyra, 'guard');
    // 4. her ultimate, and the line
    S.fork(function* () { while (pyra.pose !== 'special') yield 1; const side = tessa.x >= pyra.x ? 1 : -1, x0 = tessa.x;
      S.flash('#ff7043', 12); fx.ring(x0, tessa.y - 24, '#ffd24a', 6, 90, 30); fx.ring(x0, tessa.y - 24, '#ff7043', 4, 60, 24); fx.spark(x0, tessa.y - 30, '#ffd24a', 40, 5); fx.spark(x0, tessa.y - 30, '#ff7043', 30, 4);
      const fires = []; for (let i = 0; i < 3; i++) { yield 8; const fx0 = x0 + side * (6 + i * 22) - (side < 0 ? 16 : 0); fires.push(S.fire(fx0, 16, -0.5)); fx.spark(fx0 + 8, S.gy(fx0) - 10, '#ffd24a', 14, 3); S.sfx('heavy'); }
      yield 300; fires.forEach(f => { f.fn = () => { }; }); });
    // her eyes light up (close-up), she throws one fireball; Tessa stops the clock on it, and this time the fire does not stop
    const eye = { a: 0 }; S.addDraw((c, cx, cy, t) => { if (eye.a <= 0.01) return; const X = pyra.x + pyra.face * 3 - cx, Y = pyra.y - 36 - cy; c.globalCompositeOperation = 'lighter'; art.glow(c, X, Y, 4, '#ffb040', 0.45 * eye.a); art.glow(c, X, Y + 10, 12, '#ff7043', 0.16 * eye.a); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#fff2a0'; c.fillRect(Math.round(X - 2), Math.round(Y), 2, 1); c.fillRect(Math.round(X + 2), Math.round(Y), 2, 1); }, 7);
    S.shot(pyra, 3.4, 0, pyra.face * 4); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.1, 160, 'lin'); S.tween(eye, { a: 1 }, 20, 'lin'); S.sfx('charge'); yield 20;
    yield* say(S, 'pyra', '再停一次试试。', { pose: 'guard', keep: true, cps: 9, hold: 0, push: 0 });
    S.frame([pyra, tessa], { frames: 0, zmax: 2.0 }); S.pose(pyra, 'cast', 0); yield 8; S.pose(pyra, 'cast', 1); S.sfx('swing');
    { const fb = { x: pyra.x + pyra.face * 14, y: pyra.y - 26, on: 1 }, side = pyra.face; S.addDraw((c, cx, cy, t) => { if (!fb.on) return; art.glow(c, fb.x - cx, fb.y - cy, 14, '#ff7043', 0.85); c.fillStyle = '#ffd24a'; c.fillRect(Math.round(fb.x - cx) - 3, Math.round(fb.y - cy) - 3, 6, 6); c.fillStyle = '#fff6d0'; c.fillRect(Math.round(fb.x - cx) - 1, Math.round(fb.y - cy) - 1, 2, 2); }, 5);
      for (let i = 0; i < 8; i++) { fb.x += side * 4; fx.spark(fb.x - side * 4, fb.y, '#ff7043', 2, 1); yield 1; }
      S.pose(tessa, 'cast', 1); S.sfx('tele'); stopT(1); fx.ring(tessa.x, tessa.y - 26, '#e8a090', 4, 70, 30); S.speed = 0.3; yield 16;
      // the hand of her clock is stopped; the fireball still crawls on through the grey
      while ((tessa.x - fb.x) * side > 8) { fb.x += side * 1.4; if (S.t % 3 === 0) fx.spark(fb.x, fb.y, '#ffd24a', 2, 1); yield 1; }
      S.speed = 1; stopT(0); fb.on = 0; S.frame([pyra, tessa], { frames: 0, zmax: 2.6 }); S.sfx('explode'); S.hit(tessa, { col: '#ff7043', heavy: true, shake: 7, stop: 14 }); fx.ring(tessa.x, tessa.y - 24, '#ffffff', 3, 26, 12); S.blast(tessa.x, tessa.y - 24, '#ff7043', 50, false); fx.ring(tessa.x, tessa.y - 24, '#ffd24a', 4, 40, 18);
      S.pose(tessa, 'stagger'); S.knock(tessa, side * 18, 6, 16, 'stagger'); S.emote(tessa, '!', 40); yield 30; }
    yield 6;
  });
  // (played: the fight with tessa, js/story/boss-door.js)
  MV.scene('e13_ri2_tessa', function* (S) {
    S.open('skyport', { fade: 8 }); S.bounds(40, 620); S.music('battle'); dressPort(S); const g = S.gy(330);
    const pyra = S.add('pyra', {"x": 330, "y": 320, "face": 1, "pose": "cast", "pf": 1});
    const tessa = S.add('tessa', {"x": 400, "y": 320, "face": -1, "pose": "stagger"});
    const kael = S.add('kael', {"x": 236, "y": 320, "face": 1, "pose": "guard", "z": -0.5});
    const isolde = S.add('isolde', {"x": 176, "y": 320, "face": 1, "pose": "headdown", "z": -1, "noAim": true});
    const sora = S.add('sora', {"x": 146, "y": 320, "face": 1, "pose": "headdown", "z": -1, "noAim": true});
    S.add('brakk', {"x": 106, "y": 320, "face": 1, "pose": "cross", "scale": 1.08, "z": -1.5});
    S.add('hollis', {"x": 72, "y": 320, "face": 1, "pose": "think", "z": -1.5});
    const clk = { a: 0, ang: -1.57, run: 0, x: 0 }, eye = { a: 0 };
    S.bars = 1; S.fadeA = 1; S.fade(0, 8);
    // 5. her ultimate; the clock over Tessa's head cracks and goes dark
    yield* ultStart(S, pyra, tessa, '#ff7043'); S.frame([pyra, tessa], { frames: 8, zmax: 1.9 }); S.pose(pyra, 'special', 1); S.sfx('heavy'); yield 10;
    S.hit(tessa, { col: '#ff7043', heavy: true, shake: 10, stop: 12 }); S.knock(tessa, (tessa.x > pyra.x ? 1 : -1) * 40, 20, 34, 'fallen'); clk.run = 0; fx.spark(tessa.x, tessa.y - 66, '#f4d0c0', 20, 3); S.tween(clk, { a: 0 }, 30, 'lin');
    S.speed = 0.4; S.speedLines(true, '#ff7043'); yield 30; S.speed = 1; S.speedLines(false); S.tween(eye, { a: 0 }, 40, 'lin'); yield 20; S.pose(pyra, 'idle');
    pyra.face = tessa.x > pyra.x ? 1 : -1; S.frame([pyra, tessa], { frames: 24, zmax: 2.2 });
    yield* say(S, 'pyra', '时间停了。火还在烧。', { pose: 'cross', keep: true, cps: 11, push: 1.03 });
    S.shot(tessa, 'mid', 20); tessa.tremble = 1; S.pose(tessa, 'kneeldown'); yield 30; tessa.tremble = 0; S.pose(tessa, 'think');
    // her watch ticks again, plain seconds; she answers a question Kael has not asked yet
    tessa.face = tessa.x > kael.x ? -1 : 1; S.frame([kael, tessa], { frames: 0, zmax: 2.3, margin: 20 }); yield* say(S, 'tessa', '表又走了，托克倒下后头一回。……早上。他会在早上来。', { pose: 'talk', cps: 11, push: 0 });
    S.emote(kael, '?', 40); flee(S, tessa, 700); yield 50;
  });

  // ---- Sora against Corvin (staged): the crow-eye counters everything, so Kael gives him something to counter
  MV.scene('e13_rj_corvin', function* (S) {
    S.open('skyport', { fade: 14 }); S.bounds(40, 620); S.music('battle'); dressPort(S);
    // set to the left of the deck so the crow's knockdown lands in the open, inside the frame
    const sora = S.add('sora', { x: 280, face: 1, pose: 'guard' }), corvin = S.add('corvin', { x: 370, face: -1, pose: 'guard' }), kael = S.add('kael', { x: 230, face: 1, pose: 'guard' });
    const pyra = S.add('pyra', { x: 160, face: 1, pose: 'idle', z: -1 }), isolde = S.add('isolde', { x: 128, face: 1, pose: 'idle', z: -1 });
    S.add('brakk', { x: 88, face: 1, scale: 1.08, z: -1.5, pose: 'cross' }); S.add('hollis', { x: 56, face: 1, z: -1.5, pose: 'idle' });
    const kiri = S.add('kiri', { x: 196, face: 1, pose: 'idle', z: -0.5 }), gale = S.add('gale', { x: 214, face: 1, pose: 'idle', z: -0.8 });
    S.frame([sora, corvin], { frames: 0, zmax: 1.9 }); MV.e13h.tag(S, kiri, 200); MV.e13h.tag(S, gale, 200); yield 20;
    yield* say(S, 'corvin', '乌鸦早看见了：你会从天上掉下来。', { pose: 'point', to: 'sora' });
    // 1. the kite dives; the crow-eye was waiting for exactly that
    S.frame([sora, corvin], { frames: 16, zmax: 1.7 }); S.jumpTo(sora, corvin.x - 26, sora.y, 34, 30); S.pose(sora, 'air', 0); S.sfx('dash'); yield 24; S.pose(sora, 'air', 1); S.pose(corvin, 'guard'); yield 2;
    blockAt(S, { x: corvin.x - 14, y: corvin.y, face: 1, scale: 1 }, '#7209b7'); fx.spark(corvin.x, corvin.y - 30, '#2a1040', 24, 4); yield 8;
    S.pose(corvin, 'a3', 0); yield 4; S.pose(corvin, 'a3', 1); fx.slash(sora.x, sora.y - 22, -1, 3, '#7209b7', 30); S.hit(sora, { col: '#7209b7', heavy: true, shake: 6, stop: 8 }); S.knock(sora, -50, 16, 28, 'fallen'); yield 40;
    S.frame([kael, sora, corvin], { frames: 20, zmax: 1.9 }); S.pose(sora, 'kneelup'); yield 16;
    yield* say(S, 'sora', '他接一招，就得露一招。', { pose: 'kneelup', to: 'kael', cps: 10 });
    S.shot(kael, 'close', 16, 8);
    yield* say(S, 'kael', '那我先送一招。', { pose: 'cross', keep: true, cps: 11 });
    // 2. Kael throws himself at the crow on purpose; the counter takes him; the kite comes down into the opening
    S.frame([kael, corvin, sora], { frames: 14, zmax: 1.7 }); yield* dashTo(S, kael, corvin.x - 26, 9); S.pose(kael, 'a1', 0); yield 5; S.pose(kael, 'a1', 1); S.pose(corvin, 'guard'); blockAt(S, { x: corvin.x - 14, y: corvin.y, face: 1, scale: 1 }, '#7209b7'); yield 6;
    S.pose(corvin, 'a4', 0); yield 5; S.pose(corvin, 'a4', 1); fx.slash(kael.x, kael.y - 22, -1, 2, '#7209b7', 28); fx.spark(kael.x, kael.y - 30, '#2a1040', 16, 3); S.hit(kael, { col: '#7209b7', shake: 6, stop: 6 }); S.knock(kael, -40, 14, 24, 'fallen');
    // the Paper Post: a hundred paper cranes at once, and a crow-eye cannot read a hundred birds; Gale's gust lifts the kite
    S.frame([kiri, corvin], { frames: 0, zmax: 1.6 }); S.pose(kiri, 'cast', 1); S.sfx('tele'); stream(S, kiri, corvin, '#ffffff', 34, 30); S.fork(function* () { for (let i = 0; i < 16; i++) { fx.spark(corvin.x + (i % 5 - 2) * 6, corvin.y - 30 - (i % 3) * 8, '#ffffff', 2, 2); yield 2; } }); yield 14;
    S.pose(corvin, 'shock'); S.emote(corvin, '?', 40); S.pose(gale, 'cast', 1); fx.ring(sora.x, sora.y - 10, '#bfe8ff', 4, 40, 16); S.sfx('dash'); yield 16;
    S.pose(sora, 'rise', 1); yield 6; S.jumpTo(sora, corvin.x - 20, sora.y, 46, 26); S.pose(sora, 'air', 0); S.sfx('dash'); yield 22;
    S.speed = 0.45; S.speedLines(true, '#90e0ef'); S.pose(sora, 'air', 1); fx.slash(corvin.x, corvin.y - 30, 1, 3, '#90e0ef', 34); S.hit(corvin, { col: '#90e0ef', heavy: true, shake: 7, stop: 10 }); S.pose(corvin, 'stagger'); yield 14; S.speed = 1; S.speedLines(false); yield 14;
    yield 6;
  });
  // (played: the fight with corvin, js/story/boss-door.js)
  MV.scene('e13_rj2_corvin', function* (S) {
    S.open('skyport', { fade: 14 }); S.bounds(40, 620); S.music('battle'); dressPort(S);
    // set to the left of the deck so the crow's knockdown lands in the open, inside the frame
    const sora = S.add('sora', {"x": 350, "y": 320, "face": 1, "pose": "idle"});
    const corvin = S.add('corvin', {"x": 370, "y": 320, "face": -1, "pose": "stagger"});
    const kael = S.add('kael', {"x": 304, "y": 320, "face": 1, "pose": "fallen"});
    const pyra = S.add('pyra', {"x": 160, "y": 320, "face": 1, "pose": "idle", "z": -1});
    const isolde = S.add('isolde', {"x": 128, "y": 320, "face": 1, "pose": "idle", "z": -1});
    S.add('brakk', {"x": 88, "y": 320, "face": 1, "pose": "cross", "scale": 1.08, "z": -1.5});
    S.add('hollis', {"x": 56, "y": 320, "face": 1, "pose": "idle", "z": -1.5});
    const kiri = S.add('kiri', {"x": 196, "y": 320, "face": 1, "pose": "cast", "pf": 1, "z": -0.5});
    const gale = S.add('gale', {"x": 214, "y": 320, "face": 1, "pose": "cast", "pf": 1, "z": -0.8});
    S.bars = 1; S.fadeA = 1; S.fade(0, 8);
    // 3. the kite rider's ultimate
    { const col = '#90e0ef', side = yield* ultStart(S, sora, corvin, col), y0 = sora.y; sora.fly = true; S.pose(sora, 'jump'); S.sfx('dash');
      S.frame([sora, corvin, { x: corvin.x - side * 30, y: y0 - 110, scale: 1 }], { frames: 14, zmax: 1.5 }); S.tween(sora, { x: corvin.x - side * 46, y: y0 - 96 }, 24, 'out');
      for (let i = 0; i < 6; i++) { fx.ring(sora.x, sora.y - 20, i % 2 ? '#ffffff' : col, 4, 22 + i * 6, 14); fx.spark(sora.x, sora.y - 20, col, 4, 2); yield 5; }
      S.pose(sora, 'air', 0); S.speed = 0.4; S.speedLines(true, col); yield 6; S.pose(sora, 'air', 1); S.tween(sora, { x: corvin.x - side * 14, y: y0 }, 10, 'in'); yield 10;
      sora.y = y0; sora.fly = false; S.impact(3); S.sfx('explode'); S.sfx('heavy'); S.hit(corvin, { col, heavy: true, shake: 10, stop: 12 }); S.blast(corvin.x, corvin.y - 20, col, 76, true); fx.ring(corvin.x, y0 - 2, '#ffffff', 6, 70, 22); fx.dust(corvin.x, y0, 6, side);
      S.knock(corvin, side * 54, 24, 36, 'fallen'); yield 34; S.speed = 1; S.speedLines(false); yield 12; S.pose(sora, 'idle'); sora.face = side; }
    S.frame([kael, sora, corvin], { frames: 16, zmax: 2.2 });
    yield* say(S, 'sora', '风，站在我这边。', { pose: 'cross', keep: true, cps: 9, push: 1.03 });
    S.pose(kael, 'rise', 1); yield 10; S.pose(kael, 'idle'); S.frame([sora, corvin], { frames: 20, zmax: 2.2 }); corvin.tremble = 1; S.pose(corvin, 'kneeldown'); yield 20; corvin.tremble = 0; S.pose(corvin, 'kneelup'); fx.spark(corvin.x - 6, corvin.y - 24, '#ffffff', 6, 1);
    yield* say(S, 'corvin', '我哥哥……会喜欢你的风筝。', { pose: 'kneelup', keep: true, cps: 9, push: 0 });
    flee(S, corvin, 700); yield 50;
  });

  // ---- the lift brings one more warrior up after them: Ryo, the balance; the Sky answers for the Surface
  MV.scene('e13_rk_ryo', function* (S) {
    S.open('skyport', { fade: 14 }); S.bounds(40, 620); S.music('tension'); dressPort(S);
    const pyra = S.add('pyra', { x: 300, face: -1 }), kael = S.add('kael', { x: 344, face: -1 }), isolde = S.add('isolde', { x: 382, face: -1 }), sora = S.add('sora', { x: 456, face: -1, z: -0.5 });
    S.add('brakk', { x: 500, face: -1, scale: 1.08, z: -1.5, pose: 'cross' }); S.add('hollis', { x: 532, face: -1, z: -1.5, pose: 'think' });
    const box = S.prop('crate', 321, { n: 1, z: 0.3, col: 'cream' });
    const ryo = S.add('ryo', { x: 60, face: 1 });
    ryo.x = 130; S.frame([ryo, pyra], { frames: 0, zmax: 1.9 }); yield 6; yield* S.walk(ryo, 214, 1, 'walk'); S.pose(ryo, 'cross'); S.frame([ryo, pyra, kael, isolde], { frames: 30, zmax: 2 }); yield 8;
    yield* say(S, 'ryo', '一阴一阳才成一对。你们一上一下，凑不成。', { pose: 'talk2', to: 'pyra', shot: false });
    // the balance gathers both halves at the Surface's fire; the boy from the scrap heap throws the nearest junk at him
    S.frame([ryo, pyra, kael], { frames: 16, zmax: 1.9 }); S.pose(ryo, 'cast', 0); S.sfx('charge');
    S.fork(function* () { for (let i = 0; i < 26; i++) { fx.spark(ryo.x + 10, ryo.y - 26, i % 2 ? '#f0f0f0' : '#202028', 2, 1); yield 1; } });
    S.pose(kael, 'cast', 0); const y0 = box.y; for (let i = 1; i <= 8; i++) { box.x = 321 + (kael.x - 4 - 321) * i / 8; box.y = y0 - 44 * i / 8; yield 1; }
    S.pose(kael, 'a2', 0); yield 4; S.pose(kael, 'a2', 1); S.sfx('swing');
    { const x0 = box.x, yb = box.y, x1 = ryo.x + 6, y1 = ryo.y - 18; for (let i = 1; i <= 16; i++) { const k = i / 16; box.x = x0 + (x1 - x0) * k; box.y = yb + (y1 - yb) * k - Math.sin(k * Math.PI) * 26; yield 1; } }
    box.hidden = true; S.sfx('heavy'); fx.debris(ryo.x + 6, ryo.y - 18, '#c8a878', 4); fx.spark(ryo.x, ryo.y - 26, '#f0f0f0', 10, 3); fx.spark(ryo.x, ryo.y - 26, '#202028', 10, 3);
    S.hit(ryo, { col: '#c8a878', shake: 5, stop: 8 }); S.knock(ryo, -16, 8, 16, 'guard'); yield 26; S.pose(kael, 'idle');
    yield* say(S, 'pyra', '伊索德，他是冲地表来的。', { pose: 'talk', to: 'isolde', shot: false, cps: 12 });
    // the Sky's falconer steps past them both, between the Surface and him
    isolde.z = 0.5; S.frame([ryo, isolde], { frames: 50, zmax: 2 }); yield* S.walk(isolde, 258, 2.2, 'run'); S.pose(isolde, 'guard'); isolde.face = 1; yield 14;
    S.frame([ryo, isolde], { frames: 20, zmax: 2.4 });
    yield* say(S, 'isolde', '地表的火救了我。这一场，我来还。', { pose: 'guard', keep: true });
    S.cut([isolde, ryo], { zmax: 2.2 }); yield 24;
  });
  MV.scene('e13_rl_ryo', function* (S) {
    S.open('skyport', { fade: 14 }); S.bounds(40, 620); S.music('tension'); dressPort(S);
    const pyra = S.add('pyra', {"x": 300, "y": 320, "face": 1, "pose": "idle"});
    const kael = S.add('kael', {"x": 344, "y": 320, "face": -1, "pose": "idle"});
    const isolde = S.add('isolde', {"x": 258, "y": 320, "face": 1, "pose": "guard", "z": 0.5});
    const sora = S.add('sora', {"x": 456, "y": 320, "face": -1, "pose": "idle", "z": -0.5});
    S.add('brakk', {"x": 500, "y": 320, "face": -1, "pose": "cross", "scale": 1.08, "z": -1.5});
    S.add('hollis', {"x": 532, "y": 320, "face": -1, "pose": "think", "z": -1.5});
    const ryo = S.add('ryo', {"x": 198, "y": 320, "face": 1, "pose": "guard"});
    S.bars = 1; S.fadeA = 1; S.fade(0, 8); S.music('battle'); const A = isolde, B = ryo, CA = '#bfefff', CB = '#8a6adf', gy = A.y; A.hidden = B.hidden = false; A.alpha = B.alpha = 1; A.face = B.x >= A.x ? 1 : -1; B.face = -A.face; S.pose(A, 'guard'); S.pose(B, 'guard');
    S.frame([A, B], { frames: 0, zmax: 2.4, margin: 30 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.04, 120, 'lin'); yield 20;
    S.pose(B, 'stagger'); yield 10; const side = yield* ultStart(S, A, B, CA); S.frame([A, B], { frames: 8, zmax: 2.0 }); S.pose(A, 'special', 1); S.sfx('heavy'); S.impact(3); S.blast(B.x, B.y - 20, CA, 70, true);
    S.hit(B, { col: CA, heavy: true, shake: 9, stop: 12 }); S.speed = 0.45; S.knock(B, side * 34, 34, 40, 'fallen'); yield 30; S.speed = 1; S.speedLines(false); yield 22; S.pose(A, 'idle'); S.frame([A, B], { frames: 0, zmax: 2.5 });
    yield* say(S, 'isolde', '这一下，替地表还的。', { pose: 'cross', keep: true, cps: 10 });
    yield 10;
  });
  MV.scene('e13_rm_port', function* (S) {
    S.open('skyport', { fade: 14 }); S.bounds(40, 620); S.music('calm'); dressPort(S);
    const isolde = S.add('isolde', { x: 226, face: -1 }), ryo = S.add('ryo', { x: 174, face: 1, pose: 'kneeldown' });
    const pyra = S.add('pyra', { x: 324, face: -1 }), kael = S.add('kael', { x: 366, face: -1 }), sora = S.add('sora', { x: 432, face: -1 });
    S.add('brakk', { x: 532, face: -1, scale: 1.08, z: -1.5, pose: 'cross' }); S.add('hollis', { x: 568, face: -1, z: -1.5, pose: 'idle' });
    S.frame([ryo, isolde], { frames: 0, zmax: 2.3 }); ryo.tremble = 1; yield 30; ryo.tremble = 0; S.pose(ryo, 'kneelup');
    yield* say(S, 'ryo', '一树……会想知道那只鸟的事。', { pose: 'kneelup', keep: true, cps: 9, push: 0 });
    flee(S, ryo, -60); yield 26;
    kael.face = 1; isolde.face = 1; S.frame([kael, sora], { frames: 30, zmax: 2.3 });
    yield* say(S, 'sora', '奥德瑞守着歌剧院的门。妮拉在里面，一直在唱。', { pose: 'talk2', to: 'kael' });
    S.frame([kael, { x: 600, y: S.gy(600), scale: 1 }], { frames: 40, zmax: 1.6 }); kael.face = 1; isolde.face = 1;
    yield* leave(S, [kael, isolde], 700, 3); yield 36;
    yield* S.close();
  });

  // ---- the Sky, door four: the noble quarter, Aldric at the gate (x 420-900)
  // the noble quarter: the gate (x 420-900) and the temple steps inside (x 1200-1700), dressed around where people stand
  const NOBLE = {
    420: [['banner', 436, { sym: 'sky', col: 'sky', h: 80, z: -3 }], ['sakura', 470, { h: 70, w: 54, z: -3, petals: 12 }], ['rack', 516, { w: 30, weapons: ['sword', 'spear', 'sword'], z: -1 }],
      ['lantern', 588, { h: 46, col: 'gold', z: -1 }], ['flag', 646, { sym: 'sky', col: 'sky', h: 76, z: -3 }], ['banner', 752, { sym: 'sky', col: 'gold', h: 84, z: -3 }],
      ['lantern', 836, { h: 46, col: 'gold', z: -1 }], ['sakura', 872, { h: 64, w: 50, z: -3, petals: 10, v: 3 }], ['crate', 898, { n: 2, col: 'cream', z: -1 }], ['rubble', 606, { w: 18, z: 1 }]],
    1200: [['banner', 1208, { sym: 'sky', col: 'sky', h: 80, z: -3 }], ['flag', 1232, { sym: 'sky', col: 'sky', h: 80, z: -3 }], ['rack', 1262, { w: 30, weapons: ['spear', 'sword', 'staff'], z: -1 }],
      ['sakura', 1290, { h: 70, w: 54, z: -3, petals: 14 }], ['lantern', 1568, { h: 46, col: 'gold', z: -1 }],
      ['sign', 1626, { text: '歌剧院', h: 64, z: -2, col: 'gold' }], ['sakura', 1660, { h: 66, w: 52, z: -3, petals: 12, v: 3 }], ['banner', 1690, { sym: 'sky', col: 'gold', h: 84, z: -3 }],
      ['rubble', 1676, { w: 22, z: 1 }]] };
  const dressNoble = (S, x0) => S.props(NOBLE[x0]);
  MV.scene('e13_rn_gate', function* (S) {
    S.open('noble', { fade: 30 }); S.bounds(420, 900); S.music('tension'); S.tint(VIO, 0.06, 1); dressNoble(S, 420);
    const aldric = S.add('aldric', { x: 680, face: -1, crown: true, pose: 'guard' }), vega = S.add('vega', { x: 792, face: -1, pose: 'cross' });
    const kael = S.add('kael', { x: 400, face: 1 }), isolde = S.add('isolde', { x: 370, face: 1 });
    S.frame([aldric, vega], { frames: 0, zmax: 2.1 }); S.place('奥蕾莉亚', '贵族区 · 歌剧院门前'); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 200, 'lin'); yield 34;
    S.frame([kael, { x: 680, y: S.gy(680), scale: 1 }], { frames: 40, zmax: 1.6 }); S.go(isolde, 552, 1.6, 'run', 'guard'); yield* S.walk(kael, 610, 1.8, 'run'); S.pose(kael, 'idle'); yield 8;
    S.frame([kael, aldric], { frames: 24, zmax: 2.3 });
    yield* say(S, 'aldric', '我誓守此门，直至王冠归来。', { pose: 'guard', keep: true, cps: 9 });
    yield* say(S, 'kael', '守错门了，骑士。', { pose: 'cross', to: 'aldric', cps: 10 });
    // the greatsword comes down; Kael is under it and through, and the crown goes
    S.pose(aldric, 'a4', 0); yield 16; S.pose(aldric, 'a4', 1); S.sfx('heavy'); fx.slash(kael.x + 8, kael.y - 30, -1, 3, '#f0e0a0', 36); kael.z = 0.5; yield* dashTo(S, kael, aldric.x + 34, 6); fx.dust(aldric.x - 20, aldric.y, 4, -1); S.shake(5, 12); yield 6;
    kael.noAim = true; kael.face = -1; S.pose(kael, 'sweep', 0); yield 5; S.pose(kael, 'sweep', 1); kael.face = -1; S.sfx('swing'); fx.slash(aldric.x + 6, aldric.y - 6, -1, 1, GOLD, 26); S.pose(aldric, 'kneel'); yield 14;
    S.pose(kael, 'a3', 0); kael.face = -1; yield 6; S.pose(kael, 'a3', 1); kael.face = -1; kael.noAim = false; kael.z = 0; S.sfx('zap'); fx.spark(aldric.x, aldric.y - 40, GOLD, 12, 3); breakCrown(S, aldric); yield 36;
    // the weight of stars: everyone on the step goes down, the warrior walks in on them
    S.frame([kael, aldric, vega], { frames: 24, zmax: 1.9 }); S.pose(vega, 'cast', 0); yield 12; S.pose(vega, 'cast', 1); S.sfx('roar'); S.tint('#2a1050', 0.3, 20); S.shake(4, 80);
    const grav = { a: 1, clear: 0 }; S.addDraw((c, cx, cy, t) => { if (grav.a <= 0) return; c.globalAlpha = 0.6 * grav.a; for (let i = 0; i < 40; i++) { const x = 600 + i * 6, y = S.gy(x) - 120 + ((t * 5 + i * 37) % 120); if (grav.clear && Math.abs(x - vega.x) < 18) continue; c.fillStyle = i % 3 ? '#9d6cff' : '#e4d8ff'; c.fillRect(Math.round(x - cx), Math.round(y - cy), 1, 12); } c.globalAlpha = 1; }, 6);
    S.pose(kael, 'kneel'); kael.tremble = 1; aldric.tremble = 1; S.pose(aldric, 'kneeldown'); yield 30;
    // her face, lit from below by her own stars, as she leans the weight down on them
    // (a clean close-up: the streaks part round her head, the violet wash eases, and only a thin under-light catches the chin)
    const vl = { a: 0 }; S.addDraw((c, cx, cy, t) => { if (vl.a <= 0.01 || vega.hidden) return; const X = vega.x + vega.face * 3 - cx, Y = vega.y - 40 - cy; c.globalCompositeOperation = 'lighter'; art.glow(c, X, Y + 12, 10, '#9d6cff', 0.3 * vl.a); c.globalCompositeOperation = 'source-over'; }, 7);
    S.tween(vl, { a: 1 }, 20, 'lin'); grav.clear = 1; S.tint('#2a1050', 0.1, 12); S.shot(vega, 3.2, 0, -4); S.cam.y -= 8; S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.08, 220, 'lin');
    yield* say(S, 'vega', '跪着吧。星辰的重量，你们扛不动。', { pose: 'command', keep: true, cps: 10, push: 0 }); S.pose(vega, 'cross'); grav.clear = 0; S.tint('#2a1050', 0.3, 12);
    S.shot(kael, 'close', 10, 6);
    yield* say(S, 'kael', '压我？我在垃圾堆底下长大的。', { pose: 'kneel', keep: true, cps: 11 });
    // he puts his hand to the floor: the thunder goes up through the weight and breaks it
    S.frame([kael, vega], { frames: 0, zmax: 1.9 }); S.pose(kael, 'special', 1); S.sfx('zap'); S.bolt(kael.x + 8, kael.y - 20, kael.x + 30, kael.y - 120, GOLD); S.bolt(kael.x + 30, kael.y - 120, vega.x, vega.y - 30, GOLD); S.lightning(vega.x, GOLD); S.tween(grav, { a: 0 }, 20, 'lin'); S.tint('#2a1050', 0, 20); S.tween(vl, { a: 0 }, 20, 'lin');
    S.hit(vega, { col: GOLD, shake: 6, stop: 8 }); S.pose(vega, 'stagger'); kael.tremble = 0; aldric.tremble = 0; yield 30; S.pose(kael, 'idle'); S.pose(vega, 'guard');
    // Kael steps out of the knight's line
    kael.z = -0.5; kael.face = -1; S.go(kael, 632, 0.9, 'walk'); S.frame([aldric, vega], { frames: 30, zmax: 2.2 }); S.pose(aldric, 'kneelup'); yield 50; kael.face = 1;
    S.pose(aldric, 'rise', 1); yield 14; S.pose(aldric, 'guard'); aldric.face = 1; S.shot(aldric, 3.4, 20, 8);
    yield* say(S, 'aldric', '这一回，我自己来立。', { pose: 'guard', keep: true, cps: 9 });
    // his own two come through the gate behind him: the Sky's falconer-scout and the archive's girl
    const kestra = S.add('kestra', { x: 440, y: S.gy(440), flat: true, face: 1 }), lin = S.add('lin', { x: 410, y: S.gy(410), flat: true, face: 1 });
    S.frame([kestra, aldric], { frames: 20, zmax: 1.7 }); S.go(lin, 566, 2.6, 'run', 'guard'); MV.e13h.tag(S, lin, 200); yield* S.walk(kestra, 600, 2.6, 'run'); S.pose(kestra, 'guard'); kestra.flat = lin.flat = false;
    // they reach him first: a hand under each arm, and the last of the weight comes off his shoulders
    S.go(kestra, aldric.x - 22, 1.2, 'walk', 'reach'); S.go(lin, aldric.x - 44, 1.2, 'walk', 'reach'); S.frame([lin, kestra, aldric], { frames: 20, zmax: 2.3, margin: 16 }); yield 40; S.pose(kestra, 'reach'); S.pose(lin, 'cast', 1);
    fx.ring(aldric.x, aldric.y - 24, '#c8e0ff', 4, 40, 18); S.sfx('perfect'); aldric.tremble = 0;
    // the lift: the weight comes off, a column of light rises off his shoulders and he straightens between them
    S.fork(function* () { for (let i = 0; i < 18; i++) { fx.spark(aldric.x + ((i * 7) % 13) - 6, aldric.y - 30 - (i % 4) * 6, i % 2 ? '#c8e0ff' : '#ffffff', 2, 1.5); yield 2; } });
    S.shot(aldric, 3.4, 0, 0); S.pose(aldric, 'rise', 0); yield 10; S.pose(aldric, 'rise', 1); yield 10; S.pose(aldric, 'guard'); S.camTo(S.cam.x, S.cam.y - 4, S.cam.z, 30, 'out'); yield 20;
    S.shot(kestra, 4.2, 0, 0); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.06, 120, 'lin');
    yield* say(S, 'kestra', '队长。门，我们一起守。', { pose: 'talk', keep: true, cps: 10, push: 0 }); S.pose(kestra, 'guard'); S.pose(lin, 'guard');
    // short and brutal: the stars come down again; the archive girl reads the weight off him, the scout's falcon opens the guard,
    // and the oath falls once, straight down
    S.music('boss'); S.frame([aldric, vega], { frames: 16, zmax: 2.2 }); S.pose(vega, 'cast', 0); yield 8; S.pose(vega, 'cast', 1); S.sfx('roar'); S.tint('#2a1050', 0.22, 16); grav.a = 1; S.pose(aldric, 'brace'); aldric.tremble = 1; S.shake(3, 40); yield 30;
    S.frame([lin, aldric], { frames: 10, zmax: 2 }); S.pose(lin, 'cast', 1); S.sfx('tele'); fx.ring(aldric.x, aldric.y - 24, GOLD, 4, 40, 18); fx.ring(aldric.x, aldric.y - 24, '#ffffff', 3, 26, 14); S.tween(grav, { a: 0.3 }, 20, 'lin'); aldric.tremble = 0; S.pose(aldric, 'guard'); yield 18;
    S.pose(kestra, 'point'); S.sfx('swing'); S.frame([kestra, vega], { frames: 12, zmax: 1.6 });
    { const fb = { k: 0, on: 1 }, x0 = kestra.x - 20, y0 = kestra.y - 110; S.addDraw((c, cx, cy, t) => { if (!fb.on) return; const x = Math.round(x0 + (vega.x - x0) * fb.k - cx), y = Math.round(y0 + (vega.y - 34 - y0) * fb.k - cy), w = (t >> 2) % 2;
        c.fillStyle = '#5a4030'; c.fillRect(x - 2, y - 1, 5, 3); c.fillStyle = '#8a6a4a'; c.fillRect(x - 6, y - 2 - w * 2, 4, 2); c.fillRect(x + 3, y - 2 - w * 2, 4, 2); c.fillStyle = '#ffd24a'; c.fillRect(x + 3, y, 1, 1); }, 6);
      for (let i = 1; i <= 22; i++) { fb.k = i / 22; yield 1; } fb.on = 0; }
    S.sfx('hit'); fx.spark(vega.x, vega.y - 34, '#c8e0ff', 16, 3); fx.spark(vega.x, vega.y - 34, '#8a6a4a', 8, 2); S.hit(vega, { col: '#c8e0ff', shake: 4, stop: 6 }); S.pose(vega, 'stagger'); S.tween(grav, { a: 0 }, 16, 'lin'); S.tint('#2a1050', 0, 20); yield 14;
    yield 6;
  });
  // (played: the fight with vega, js/story/boss-door.js)
  MV.scene('e13_rn2_vega', function* (S) {
    S.open('noble', { fade: 30 }); S.bounds(420, 900); S.music('tension'); S.tint(VIO, 0.06, 1); dressNoble(S, 420);
    const aldric = S.add('aldric', {"x": 680, "y": 320, "face": 1, "pose": "guard"});
    const vega = S.add('vega', {"x": 792, "y": 320, "face": -1, "pose": "stagger"});
    const kael = S.add('kael', {"x": 1310, "y": 320, "face": 1, "pose": "walk", "pf": 6, "z": -0.5});
    const isolde = S.add('isolde', {"x": 552, "y": 320, "face": 1, "pose": "guard"});
    const kestra = S.add('kestra', {"x": 658, "y": 320, "face": 1, "pose": "point"});
    const lin = S.add('lin', {"x": 636, "y": 320, "face": 1, "pose": "cast", "pf": 1});
    S.bars = 1; S.fadeA = 1; S.fade(0, 8);
    { const col = '#f0e0a0', side = yield* ultStart(S, aldric, vega, col), bm = { n: 0 };
      S.frame([aldric, vega, { x: vega.x, y: vega.y - 120, scale: 1 }], { frames: 8, zmax: 1.7 }); yield* dashTo(S, aldric, vega.x - side * 30, 7); S.pose(aldric, 'a4', 0); yield 12;
      S.speed = 0.35; S.speedLines(true, col); S.pose(aldric, 'a4', 1); S.impact(3); S.sfx('explode'); S.sfx('heavy'); bm.n = 40;
      S.addDraw((c, cx, cy) => { if (bm.n <= 0) return; bm.n--; const k = bm.n / 40, X = Math.round(vega.x - cx), G = Math.round(S.gy(vega.x) - cy); c.globalAlpha = k * 0.45; c.fillStyle = col; c.fillRect(X - 9, -10, 18, G + 10); c.globalAlpha = k; c.fillStyle = '#ffffff'; c.fillRect(X - 2, -10, 4, G + 10); c.globalAlpha = 1; }, 7);
      S.hit(vega, { col, heavy: true, shake: 11, stop: 14 }); S.blast(vega.x, vega.y - 20, col, 80, true); fx.ring(vega.x, S.gy(vega.x) - 2, '#ffffff', 6, 70, 24); fx.debris(vega.x, S.gy(vega.x) - 4, '#c8c0a0', 14);
      S.knock(vega, side * 44, 14, 34, 'fallen'); yield 36; S.speed = 1; S.speedLines(false); yield 12; S.pose(aldric, 'guard'); aldric.face = side; }
    yield* say(S, 'aldric', '星辰再重，压不弯一句誓言。', { shot: 'mid', cps: 10, hold: 0, push: 0 });
    S.pose(vega, 'kneeldown'); vega.tremble = 1; yield 20; flee(S, vega, 980); yield 40;
    yield* S.close(20);
  });

  // ---- the last door: Nyra, singing the tournament's song wrong, with Lux beside her (the noble quarter, x 1200-1700)
  MV.scene('e13_rp_song', function* (S) {
    S.open('noble', { fade: 20 }); S.bounds(1200, 1700); S.music('call'); S.tint('#8fd8ff', 0.12, 1); dressNoble(S, 1200);
    const nyra = S.add('nyra', { x: 1536, face: -1, crown: true, pose: 'lookup' }), lux = S.add('lux', { x: 1600, face: -1, pose: 'cross' });
    const kael = S.add('kael', { x: 1180, face: 1 }), aldric = S.add('aldric', { x: 1150, face: 1 }), isolde = S.add('isolde', { x: 1124, face: 1 }); aldric.noAim = true;
    // the knight's beaten warrior runs past the temple for the Crown; Lux watches her go
    const vega = S.add('vega', { x: 1330, face: 1, pose: 'run', z: 0.5 });
    S.frame([{ x: 1420, y: S.gy(1420), scale: 1 }, lux], { frames: 0, zmax: 1.9 }); S.place('奥蕾莉亚', '歌剧院'); S.emote(vega, 'sweat', 60); S.sfx('dash');
    S.go(vega, 1800, 3.2, 'run'); S.fork(function* () { while (vega.x < lux.x) yield 1; lux.face = 1; yield 50; lux.face = -1; });
    // she drops a cracked white gem from her circlet as she passes
    S.fork(function* () { while (vega.x < 1400) yield 1; fx.spark(vega.x, vega.y - 40, '#ffffff', 10, 2); S.sfx('perfect'); }); yield 30;
    yield* S.say('vega', '你们的天上，灯太多了。', { shot: false, cps: 11, hold: -10 });
    S.frame([nyra, lux], { frames: 24, zmax: 2.3 }); yield 16; vega.hidden = true;
    yield* say(S, 'nyra', '♪ 三层之上，同一片天——', { pose: 'lookup', keep: true, cps: 7, push: 1.06 });
    aldric.x = 1236; kael.x = 1270; S.frame([aldric, kael], { frames: 0, zmax: 2.0 }); S.go(aldric, 1322, 1.1, 'walk');
    S.fork(function* () { while (kael.x < 1383) { S.frame([aldric, kael], { frames: 12, zmax: 2.0 }); yield 12; } }); yield* S.walk(kael, 1384, 1.1, 'walk');
    S.frame([aldric, kael], { frames: 20, zmax: 2.3 });
    yield* say(S, 'kael', '跑调了。妮拉从来不跑调。', { pose: 'think', to: 'aldric', cps: 11 });
    yield* say(S, 'aldric', '是王冠在替她唱。', { pose: 'talk2', to: 'kael', cps: 10 });
    // he walks up to her slowly, and takes the crown off with two fingers and a spark
    S.frame([kael, nyra], { frames: 40, zmax: 2.4 }); yield* S.walk(kael, 1500, 1, 'walk'); S.pose(kael, 'reach'); yield 18; S.sfx('zap'); fx.spark(nyra.x, nyra.y - 44, GOLD, 8, 2); breakCrown(S, nyra, true); S.tint('#8fd8ff', 0, 60); yield 30;
    S.pose(nyra, 'stagger'); yield 20; S.pose(nyra, 'idle'); nyra.face = -1; S.pose(kael, 'idle');
    S.frame([kael, nyra, lux], { frames: 20, zmax: 2.1 });
    yield* say(S, 'nyra', '……谁在唱？难听死了。', { pose: 'think', to: 'kael', shot: false, cps: 10 });
    S.shot(kael, 'close', 20, 6);
    yield* say(S, 'kael', '你。', { pose: 'cross', keep: true, cps: 6, hold: 16 });
    // the prism lance comes for her back; Kael's shout turns her, and one true note splits it into seven colours
    S.frame([kael, nyra, lux], { frames: 20, zmax: 1.9 }); S.pose(lux, 'cast', 0); S.sfx('charge'); yield 12; S.emote(kael, '!', 40); S.pose(kael, 'point'); yield 8;
    nyra.face = 1; S.pose(nyra, 'cast', 0); S.pose(lux, 'cast', 1); S.sfx('swing'); stream(S, lux, { x: nyra.x + 26, y: nyra.y }, '#4cc9f0', 10); yield 8;
    S.pose(nyra, 'cast', 1); S.sfx('perfect'); fx.ring(nyra.x + 14, nyra.y - 24, '#bdf4ff', 3, 30, 16); fx.ring(nyra.x + 14, nyra.y - 24, '#ffffff', 2, 18, 10); yield 4;
    ['#ff595e', '#ff924c', '#ffca3a', '#8ac926', '#4cc9f0', '#1982c4', '#b48cff'].forEach((c, i) => fx.spark(nyra.x + 24, nyra.y - 24 + (i - 3) * 3, c, 5, 3)); S.freeze = 6; S.shake(3, 10); yield 30; S.pose(kael, 'idle');
    yield* say(S, 'lux', '光总能找到路。', { pose: 'point', to: 'nyra', cps: 10 });
    nyra.face = 1; S.pose(nyra, 'guard'); S.shot(nyra, 'close', 10, 6);
    yield* say(S, 'nyra', '借过。', { pose: 'guard', keep: true, cps: 6, hold: 10 });
    S.cut([nyra, lux], { zmax: 2.2 }); yield 24;
  });
  MV.scene('e13_rq_lux', function* (S) {
    S.open('noble', { fade: 20 }); S.bounds(1200, 1700); S.music('call'); S.tint('#8fd8ff', 0.12, 1); dressNoble(S, 1200);
    const nyra = S.add('nyra', {"x": 1536, "y": 320, "face": 1, "pose": "guard"});
    const lux = S.add('lux', {"x": 1600, "y": 320, "face": -1, "pose": "cast", "pf": 1});
    const kael = S.add('kael', {"x": 1500, "y": 320, "face": 1, "pose": "idle"});
    const aldric = S.add('aldric', {"x": 1322, "y": 320, "face": 1, "pose": "idle", "noAim": true});
    const isolde = S.add('isolde', {"x": 1124, "y": 320, "face": 1, "pose": "idle"});
    const vega = S.add('vega', {"x": 1800, "y": 320, "face": 1, "pose": "idle", "z": 0.5, "hidden": true});
    S.bars = 1; S.fadeA = 1; S.fade(0, 8); S.music('battle'); const A = nyra, B = lux, CA = '#9ad8ff', CB = '#fff0b0', gy = A.y; A.hidden = B.hidden = false; A.alpha = B.alpha = 1; A.face = B.x >= A.x ? 1 : -1; B.face = -A.face; S.pose(A, 'guard'); S.pose(B, 'guard');
    S.frame([A, B], { frames: 0, zmax: 2.4, margin: 30 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.04, 120, 'lin'); yield 20;
    S.pose(B, 'stagger'); yield 10; const side = yield* ultStart(S, A, B, CA); S.frame([A, B], { frames: 8, zmax: 2.0 }); S.pose(A, 'special', 1); S.sfx('heavy'); S.impact(3); S.blast(B.x, B.y - 20, CA, 70, true);
    S.hit(B, { col: CA, heavy: true, shake: 9, stop: 12 }); S.speed = 0.45; S.knock(B, side * 34, 34, 40, 'fallen'); yield 30; S.speed = 1; S.speedLines(false); yield 22; S.pose(A, 'idle'); S.frame([A, B], { frames: 0, zmax: 2.5 });
    yield* say(S, 'nyra', '七种颜色，没有一个音是准的。', { pose: 'cross', keep: true, cps: 10 });
    yield 10;
  });
  MV.scene('e13_rr_oath', function* (S) {
    S.open('noble', { fade: 14 }); S.bounds(1200, 1700); S.music('home'); dressNoble(S, 1200);
    const nyra = S.add('nyra', { x: 1552, face: 1 }), lux = S.add('lux', { x: 1600, face: -1, pose: 'kneeldown' });
    const kael = S.add('kael', { x: 1462, face: 1 }), aldric = S.add('aldric', { x: 1398, face: 1 }), isolde = S.add('isolde', { x: 1356, face: 1, z: -0.5 }); aldric.noAim = true;
    S.frame([nyra, lux], { frames: 0, zmax: 2.3 }); lux.tremble = 1; yield 30; lux.tremble = 0; S.pose(lux, 'kneelup');
    S.shot(lux, 3.0, 0, -6); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.06, 200, 'lin');
    yield* say(S, 'lux', '那个做水晶的姑娘……她还好吗？', { pose: 'kneelup', keep: true, cps: 10, push: 0 });
    S.shot(kael, 2.8, 0, -6); yield* say(S, 'kael', '走了。留下一朵花。', { pose: 'talk', cps: 10, push: 0 });
    // he holds out his hand flat, as if there were a small flower in it; she looks at it a long moment
    S.frame([kael, nyra, lux], { frames: 0, zmax: 2.2 }); kael.face = 1; S.pose(kael, 'offer'); fx.spark(kael.x + 10, kael.y - 22, '#ff99c8', 6, 0.6); yield 20; S.pose(lux, 'headdown'); yield 40; S.pose(kael, 'idle'); S.pose(lux, 'kneelup');
    // she goes out humming the anthem she heard once, and the last note goes up
    // she gets up and turns to the opera dome, her face in its light, and hums the anthem she heard once; then she goes
    const ll = { a: 0 }; S.addDraw((c, cx, cy, t) => { if (ll.a <= 0.01 || lux.hidden) return; const X = lux.x + lux.face * 8 - cx, Y = lux.y - 34 - cy; c.globalCompositeOperation = 'lighter'; art.glow(c, X, Y, 12, '#4cc9f0', 0.16 * ll.a); c.globalCompositeOperation = 'source-over'; }, 7);
    // she gets up and turns her whole body to the opera dome before she sings; the light of it on the side of her face
    S.pose(lux, 'rise', 1); yield 12; S.pose(lux, 'idle'); yield 10; lux.face = 1; S.sfx('swing'); S.frame([lux, { x: lux.x + 60, y: lux.y - 40, scale: 1 }], { frames: 0, zmax: 2.4 }); yield 30; S.pose(lux, 'lookup'); S.tween(ll, { a: 1 }, 30, 'lin');
    S.shot(lux, 3.2, 0, 10); S.camTo(S.cam.x + 4, S.cam.y - 4, S.cam.z * 1.06, 260, 'lin'); yield 16;
    yield* S.say('lux', '♪ ……同一口钟，在夜里——', { shot: false, cps: 7, hold: 0, pose: 'lookup', keep: true });
    S.frame([nyra, lux], { frames: 0, zmax: 2.3 }); flee(S, lux, 1800); yield 30;
    S.shot(nyra, 'close', 0, 6); yield* say(S, 'nyra', '……往上走了。', { pose: 'think', keep: true, cps: 8, push: 0 });
    S.frame([aldric, kael, nyra], { frames: 40, zmax: 2.1 }); yield 40;
    yield* S.close(30);
  });

  // ---- the muster on the Crater's rim: three layers under one sky
  MV.scene('e13_rs_muster', function* (S) {
    const set = MV.P('crater_ship'); S.open(set, { fade: 40 }); S.music('muster'); const g = set.ground;
    S.props([['banner', 96, { sym: 'deep', col: 'deep', h: 84, z: -4, y: g - 16 }], ['banner', 232, { sym: 'surface', col: 'rust', h: 88, z: -4, y: g - 16 }], ['banner', 372, { sym: 'sky', col: 'sky', h: 84, z: -4, y: g - 16 }],
      ['campfire', 18, { w: 12, smoke: true, z: -3, y: g - 14 }], ['rock', 30, { w: 30, h: 16, z: 3, y: g + 2 }]]);
    // three mixed clusters (the layers no longer stand apart: freed people behind, fighters in front of them), and the ones
    // who speak step forward into the open ground between the clusters, so nobody stands behind a speaker
    [['sable', 18, 1], ['moro', 48, 1], ['tarn', 80, 1], ['dune', 192, 1], ['oda', 222, -1], ['yara', 252, -1], ['kiri', 358, -1], ['coda', 388, -1]].forEach(([id, x, f], i) => S.add(id, { x, y: g - 14, flat: true, face: f, scale: 0.7, z: -2, t: i * 13 }));
    const F = {};
    [['ferra', 32, 1], ['pyra', 64, 1], ['brann', 96, 1], ['isolde', 206, 1], ['nyra', 238, -1], ['nami', 350, -1], ['sora', 378, -1], ['aldric', 404, -1]].forEach(([id, x, f], i) => { F[id] = S.add(id, { x, y: g - 7, flat: true, face: f, scale: 0.85, z: -1, t: i * 11 }); });
    F.aldric.noAim = true;
    [['rook', 128, 1], ['fenn', 166, -1], ['hollis', 282, 1], ['brakk', 322, -1], ['sen', 428, 1]].forEach(([id, x, f]) => { F[id] = S.add(id, { x, y: g + 4, flat: true, face: f, scale: 1, z: 1 }); });
    const kael = S.add('kael', { x: 540, y: g + 8, flat: true, face: -1, z: 3 });
    [['garo', 142, 1], ['thorne', 300, -1], ['maren', 326, -1], ['vesper', 432, -1], ['bando', 458, -1]].forEach(([id, x, f], i) => S.add(id, { x, y: g - 18, flat: true, face: f, scale: 0.62, z: -2.5, t: i * 9 }));
    S.tint('#ff7a3a', 0.08, 1); S.camSet(110, 182, 2.0); S.camTo(240, 158, 1.3, 220, 'io'); S.place('陨坑边缘', '黄昏 · 玻璃海'); yield 110;
    // the boy who knocked on every door comes in last, down the open side of the front row
    S.frame([F.sen, { x: 470, y: g + 8, scale: 1 }], { frames: 40, zmax: 1.8 }); yield* S.walk(kael, 458, 1.8, 'run'); S.pose(kael, 'idle'); yield 10;
    F.rook.face = 1; F.fenn.face = -1; S.frame([F.rook, F.fenn], { frames: 24, zmax: 2.0 });
    yield* say(S, 'rook', '我们数了！十三个，全跑了！我们一个没少！', { pose: 'cheer', to: 'fenn', cps: 14 });
    F.fenn.face = -1; yield* say(S, 'fenn', '西边，还有一个。', { pose: 'lookup', to: 'rook', cps: 9 });
    // over the Dunes the crown-ship moves: it slides east without a sound, dragging its own night, and stops over the Glass Sea
    const nt = { e: -60, a: 0.32 }; S.addDraw((c, cx, cy) => { const ex = Math.round(nt.e - cx); if (ex <= -40 || nt.a <= 0.01) return; c.fillStyle = '#0a0418'; c.globalAlpha = nt.a; c.fillRect(-20, -20, Math.max(0, ex + 20), 400); for (let i = 0; i < 30; i++) { c.globalAlpha = nt.a * (1 - i / 30); c.fillRect(ex + i, -20, 1, 400); } c.globalAlpha = 1; }, 20);
    S.camSet(140, 100, 1.25); S.camTo(330, 92, 1.2, 200, 'io'); S.tween(nt, { e: 520 }, 200, 'io'); S.sfx('roar'); S.shake(1, 170); yield 206;
    // the ship's shadow passes on; the fire on the rim lights the faces again (warm light from below, kept on to the end)
    S.tween(nt, { a: 0.08 }, 90, 'lin');
    const fireLit = { a: 0 }; S.addDraw((c) => { if (fireLit.a <= 0.01) return; const gr = c.createLinearGradient(0, 120, 0, 270); gr.addColorStop(0, 'rgba(255,150,80,0)'); gr.addColorStop(1, 'rgba(255,150,80,' + (0.22 * fireLit.a) + ')'); c.globalCompositeOperation = 'lighter'; c.fillStyle = gr; c.fillRect(0, 0, 480, 270); c.globalCompositeOperation = 'source-over'; }, 21);
    S.tween(fireLit, { a: 1 }, 90, 'lin');
    // Hollis's ledger: he reads the old sums, and closes the book
    F.brakk.face = -1; S.frame([F.hollis, F.brakk], { frames: 30, zmax: 1.7 });
    yield* say(S, 'hollis', '天空层欠地表九十六年的水。地表欠深线……', { pose: 'think', keep: true, cps: 10 });
    S.frame([F.hollis, F.brakk, F.isolde], { frames: 20, zmax: 1.6 }); S.pose(F.brakk, 'cross');
    yield* say(S, 'hollis', '……今晚，合上。', { pose: 'headdown', keep: true, cps: 8, hold: 16 });
    S.frame([F.sen, kael], { frames: 30, zmax: 1.7 }); kael.face = -1;
    yield* say(S, 'sen', '一树在上面看着。', { pose: 'lookup', to: 'kael', cps: 9 });
    yield* say(S, 'kael', '让他看。让他数。', { pose: 'cross', to: 'sen', cps: 10 });
    // everyone looks up at the ship
    S.camTo(240, 136, 1.12, 120, 'io'); [kael].concat(Object.keys(F).map(k => F[k])).forEach((a, i) => S.fork(function* () { yield (i * 5) % 40; S.pose(a, 'lookup'); }));
    yield 40; S.camTo(240, 92, 1.18, 120, 'io'); yield 70;
    // a clean medium shot (the painting goes soft past about 2x): Kael and the front row he brought home, looking up
    S.frame([F.brakk, F.sen, kael], { frames: 0, zmax: 1.6, margin: 14 }); S.camTo(S.cam.x + 6, S.cam.y, Math.min(1.7, S.cam.z * 1.04), 260, 'lin');
    yield* say(S, 'kael', '数清楚点！我们，一个不少——这一下，算数！', { pose: 'shout', keep: true, cps: 11, hold: 20, push: 0 });
    // and the whole rim answers him: every fist up, in the firelight
    S.camTo(250, 150, 1.25, 60, 'io'); Object.keys(F).forEach((k, i) => S.fork(function* () { yield (i * 4) % 30; S.pose(F[k], 'cheer'); })); S.pose(kael, 'cheer'); S.music('hit'); yield 70;
    yield* S.close(30);
  });

  // ---- the crown-ship: thirteen came back
  MV.scene('e13_rt_count', function* (S) {
    const { g, vael, VC, VS, W, VL } = shipHall(S, { fade: 30 }); S.music('itsuki');
    const ALL = RETURNED.concat(['apis', 'opal', 'tessa', 'corvin', 'ryo', 'vega', 'lux']);
    const row = ALL.map((id, i) => S.add(id, { x: 16 + i * 18, face: 1, pose: 'kneeldown', scale: 0.86, z: -1 - (i % 2), t: i * 7 }));
    const it = S.add('itsuki', { x: 318, face: -1, z: 2, pose: 'cross' }); it.noAim = true;
    S.camSet(170, 186, 1.6); S.camTo(250, 186, 1.6, 160, 'io'); S.place('王冠之舰', '玻璃海上空'); yield 70;
    S.shot(it, 'close', 0, -10); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.04, 240, 'lin');
    yield* say(S, 'itsuki', '十三个。都回来了。', { pose: 'cross', keep: true, cps: 8, push: 0 });
    it.face = 1; W();
    yield* say(S, 'itsuki', '深线敲了地表的门。地表的火，上了天。', { pose: 'talk2', keep: true, cps: 9, push: 0 });
    // the candles at the foot of the throne, one for every warrior he sent; on his line his hand comes down over them and one goes out
    const CX = [-58, -44, -30, -16, 2, 16, 30], lit = CX.map(() => 1), base = g - 2;
    S.addDraw((c, cx, cy, t) => { CX.forEach((dx, i) => { const X = Math.round(vael.x + dx - cx), Y = Math.round(base - cy); c.fillStyle = '#2a1e30'; c.fillRect(X - 3, Y - 1, 7, 2); c.fillStyle = '#e8dcc8'; c.fillRect(X - 1, Y - 12, 3, 11); c.fillStyle = '#ffffff'; c.fillRect(X - 1, Y - 12, 1, 11);
      if (lit[i] > 0) { const f = (t * 0.3 + i) % 3 < 1.5 ? 0 : 1; art.glow(c, X, Y - 16, 7, '#ffb040', 0.5 * lit[i]); c.globalAlpha = lit[i]; c.fillStyle = '#ffb040'; c.fillRect(X - f, Y - 18, 2, 4); c.fillStyle = '#fff2c0'; c.fillRect(X, Y - 16, 1, 2); c.globalAlpha = 1; } }); }, 3);
    const hand = { y: -60, on: false }; S.addDraw((c, cx, cy) => { if (!hand.on) return; const X = Math.round(vael.x + 2 - cx), Y = Math.round(base - 40 + hand.y - cy); art.glow(c, X, Y + 4, 10, VIO, 0.4); c.fillStyle = '#1a0a24'; c.fillRect(X - 7, Y - 18, 10, 18); c.fillStyle = '#3a2048'; c.fillRect(X - 8, Y, 14, 5); c.fillStyle = '#d8c8e8'; for (let i = 0; i < 4; i++) c.fillRect(X - 7 + i * 3, Y + 5, 2, 4); }, 4);
    S.camSet(vael.x - 14, base - 20, 3); S.camTo(vael.x - 10, base - 22, 3.2, 200, 'lin');
    const vf = { a: 1 }; vaelFace(S, vael, vf);
    S.fork(function* () { yield 20; hand.on = true; S.tween(hand, { y: 0 }, 50, 'io'); yield 80; lit[4] = 0; S.sfx('tele'); fx.spark(vael.x + 2, base - 16, '#8a8090', 6, 1); });
    yield* say(S, 'vael', '那就去吹。一根，一根地吹。', { cps: 8, push: 0, hold: 40 });
    S.tween(hand, { y: -60 }, 40, 'io'); S.fork(function* () { yield 40; hand.on = false; });
    VC(2.2, 0); S.camTo(S.cam.x, S.cam.y, 2.3, 90, 'lin'); yield 70;
    it.face = -1; S.pose(it, 'idle');
    S.shot(it, 'xclose', 0, -4); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.04, 200, 'lin');
    yield* say(S, 'itsuki', '我数着。', { pose: 'idle', keep: true, cps: 6, hold: 30, push: 0 });
    yield* S.close(40);
    yield* S.card([{ text: '下一集', size: 60, col: '#e4dcff', ls: 18, y: 360 }, { text: '一 树', size: 220, col: GOLD, ls: 44, y: 545 }, { text: 'NEXT · ITSUKI', size: 44, col: '#c8bce8', ls: 12, y: 740 }], 300, { dim: 1, fin: 24, fout: 30 });
  });
  // what the played parts use (js/story/ch13-stage.js, boss-door.js)
  MV.ep13 = Object.assign(MV.ep13 || {}, { });
  MV.ep13.pre = Object.assign(MV.ep13.pre || {}, {
    e13_rb_toll: function (S) {
    S.open('dunes', { fade: 30 }); S.bounds(320, 800); S.music('tension'); S.tint(VIO, 0.05, 1); dressToll(S);
      return typeof g === 'undefined' ? null : g; },
    e13_re_pass: function (S) {
    S.open('dunes', { fade: 30 }); S.bounds(1170, 1670); S.music('tension'); S.tint(VIO, 0.05, 1); dressPass(S);
      return typeof g === 'undefined' ? null : g; },
    e13_ri_tessa: function (S) {
    S.open('skyport', { fade: 8 }); S.bounds(40, 620); S.music('battle'); dressPort(S); const g = S.gy(330);
      return typeof g === 'undefined' ? null : g; },
    e13_rj_corvin: function (S) {
    S.open('skyport', { fade: 14 }); S.bounds(40, 620); S.music('battle'); dressPort(S);
    // set to the left of the deck so the crow's knockdown lands in the open, inside the frame
      return typeof g === 'undefined' ? null : g; },
    e13_rk_ryo: function (S) {
    S.open('skyport', { fade: 14 }); S.bounds(40, 620); S.music('tension'); dressPort(S);
      return typeof g === 'undefined' ? null : g; },
    e13_rn_gate: function (S) {
    S.open('noble', { fade: 30 }); S.bounds(420, 900); S.music('tension'); S.tint(VIO, 0.06, 1); dressNoble(S, 420);
      return typeof g === 'undefined' ? null : g; },
    e13_rp_song: function (S) {
    S.open('noble', { fade: 20 }); S.bounds(1200, 1700); S.music('call'); S.tint('#8fd8ff', 0.12, 1); dressNoble(S, 1200);
      return typeof g === 'undefined' ? null : g; }
  });
})();
