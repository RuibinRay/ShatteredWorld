'use strict';
// Shattered Worlds - The Hollow Crown, episode 14: ITSUKI, as scenes for story mode (chapter 14). The film's own scene
// scripts. The film's two live duels are gone: Kael against Itsuki's first form is played (js/story/boss-itsuki14.js), and
// Sen against the second form is staged by hand. One more played part, the second form's first contact, stands between
// "version 2" and "element for element".
// The words are the film's Chinese; the English is in js/film/ep14-lines.js.
(function () {
  const MV = window.MV, SW = window.SW, fx = SW.fx, art = SW.art;
  ['itsuki', 'rook', 'pyra', 'brakk', 'sora', 'isolde', 'brann', 'ferra', 'hollis', 'nyra'].forEach(id => MV.img('/assets/source/ult_' + id + '.png'));
  ['hero_itsuki', 'hero_kael'].forEach(n => MV.img('/assets/source/' + n + '.png'));
  // acting poses this episode needs (also used by older episodes): a hand held out, a finger at the sky, a glare
  const PX = (lean, aF, aFe, aB, aBe, lF, lFk, lB, lBk, o) => Object.assign({ lean, aF, aFe, aB, aBe, lF, lFk, lB, lBk }, o || {});
  const XP = { link: [PX(-4, 34, 2, -58, 4, 18, 8, -16, 6), PX(-5, 35, 2, -60, 4, 18, 8, -16, 6)], pull: [PX(22, -26, 10, 68, 6, 20, 22, -16, 4, { wp: -4 })], pointup: [PX(-10, 126, 4, -14, 20, 12, 8, -12, 6)],
    glare: [PX(-12, -22, 70, -40, 58, 20, 8, -20, 4, { tr: 30 }), PX(-13, -24, 74, -42, 62, 20, 8, -20, 4, { tr: 36 })] };
  if (art.POSES && SW.mvPoses && art.SETS && art.SETS.mv) Object.keys(XP).forEach(k => { if (!art.POSES[k]) art.POSES[k] = XP[k]; if (!SW.mvPoses[k]) SW.mvPoses[k] = XP[k]; if (art.SETS.mv.indexOf(k) < 0) art.SETS.mv.push(k); });

  const VIO = '#b48cff', DARK = '#12082a', SING = '#9d4edd';
  const WCOL = ['#ff6a3a', '#9dffb0', '#ffe27a', '#c9a36a', '#6ac8ff'];   // Itsuki's wheel: fire, wind, thunder, earth, water
  const ELEM = { pyra: '#ff7a3a', sora: '#9dffb0', brakk: '#c9a36a', nami: '#6ac8ff', nyra: '#bfe9ff', kael: '#ffe27a', fenn: '#c8a8ff', isolde: '#bff0ff', brann: '#ff5a4a', hollis: '#8fc46a', ferra: '#a8c4e8', rook: '#5fe0d0', sen: '#ffb0cc', aldric: '#fff0b0' };
  const col = id => ELEM[id] || MV.colOf2(id);
  const IX = 250, KX = 196, PUNCH = 'a1';   // Storm Pierce lands as a straight punch
  const R = Math.round, PI = Math.PI;
  const hsh = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

  // ---------------------------------------------------------------- the floor and the light
  // the crater floor in front of the rubble: the duel stage's own tiles, so talk and duel stand on the same ground
  const floor = (S) => { const g = S.set.ground; S.addDraw(c => {
    // the floor runs back a little way, so the second and third rows stand on it too
    const bk = c.createLinearGradient(0, g - 19, 0, g); bk.addColorStop(0, '#2c2246'); bk.addColorStop(1, '#3a2d55'); c.fillStyle = bk; c.fillRect(0, g - 19, 480, 19);
    c.fillStyle = '#6a55a0'; c.fillRect(0, g - 19, 480, 1); c.fillStyle = '#211a36'; c.fillRect(0, g - 18, 480, 1);
    for (let i = 0; i < 40; i++) { const px = (i * 61 + 7) % 480, py = g - 16 + ((i * 37) % 15); c.fillStyle = i % 3 ? '#33284d' : '#4a3c6e'; c.fillRect(px, py, 6 + (i % 4) * 3, 1); }
    c.fillStyle = '#44365f'; c.fillRect(0, g, 480, 16);
    for (let i = 0; i < 30; i++) { const px = i * 16, r1 = ((i * 73 + 11) % 17) / 17, r2 = ((i * 41 + 5) % 13) / 13; c.fillStyle = '#392a55'; c.fillRect(px, g + 5 + (r2 * 4 | 0), 16, 2); c.fillRect(px + (r1 * 10 | 0), g + 11, 6, 2); if (r1 < 0.3) { c.fillStyle = '#8163bc'; c.fillRect(px + (r2 * 12 | 0), g + 8, 2, 2); } }
    c.fillStyle = '#2d184b'; c.fillRect(0, g + 14, 480, 2);
    c.fillStyle = '#8163bc'; c.fillRect(0, g, 480, 3); c.fillStyle = '#be9bee'; c.fillRect(0, g, 480, 1); c.fillStyle = '#2d184b'; c.fillRect(0, g + 3, 480, 1);
    c.fillStyle = '#18112c'; c.fillRect(0, g + 16, 480, 60);
  }, -60); };
  const grade = (S, cl, a) => S.addDraw(c => { c.save(); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = a; c.fillStyle = cl; c.fillRect(0, 0, 480, 270); c.restore(); }, 90);
  const cold = (S, a) => { grade(S, '#4a7cff', a == null ? 0.38 : a); S.fog('#a8c4f0', 0.08); };
  // before dawn: the sky dimmed, a band of first grey light low on the horizon
  const predawn = S => S.addDraw(c => { const gr = c.createLinearGradient(0, 0, 0, 224); gr.addColorStop(0, 'rgba(8,6,24,0.5)'); gr.addColorStop(0.7, 'rgba(20,16,48,0.3)'); gr.addColorStop(1, 'rgba(120,110,170,0.12)'); c.fillStyle = gr; c.fillRect(0, 0, 480, 224); }, -59);
  // set dressing for the fight floor: the rubble at the edges, the three layers' banners planted together at the back
  const dressFloor = (S, o) => { o = o || {}; const L = [
    ['rubble', 8, { z: -3, w: 26 }], ['rock', 470, { z: -3, w: 18, h: 12, v: 2 }], ['rock', 236, { z: -4, w: 10, h: 6, v: 5 }],
    ['scrap', 452, { z: -4, w: 30, h: 12, v: 3 }], ['rubble', 318, { z: -4, w: 16, v: 4 }]];
    const bx = o.bx || 440, sp = o.bsp || 16;
    if (!o.noBanners) L.push(['banner', bx, { sym: 'sky', col: 'sky', z: -4, h: 56, len: 28, w: 12 }], ['banner', bx + sp, { sym: 'surface', col: 'earth', z: -4, h: 60, len: 30, w: 12 }], ['banner', bx + sp * 2, { sym: 'deep', col: 'deep', z: -4, h: 54, len: 28, w: 12 }]);
    return S.props(L); };

  // ---------------------------------------------------------------- framing (a cut never leaves anybody across a frame edge)
  const LOWW = { prone: 24, fallen: 24, down: 24, sit: 16, kneeldown: 15, sleep: 26 }, WIDE = { nami: 28, sen: 12, aldric: 12, isolde: 9, ferra: 9, rook: 9, nyra: 5 };
  const span = a => { const hw = (/^itsuki/.test(a.id) ? 31 : LOWW[a.pose] || 13) * a.scale, fw = WIDE[a.id] || 0; return [a.x - hw - (a.face < 0 ? fw : 0), a.x + hw + (a.face > 0 ? fw : 0)]; };
  const winOf = (S, cx) => { const vw = 480 / S.cam.z, x0 = Math.max(0, Math.min(480 - vw, cx - vw / 2)); return [x0, x0 + vw, vw * 0.032 + 1]; };
  const tidy = S => {
    (S._tid || []).forEach(a => { a.hidden = false; }); S._tid = [];
    const z = S.cam.z; if (z < 1.08) return;
    const list = S.actors.filter(a => !(a.hidden || a.noTidy || a.alpha <= 0));
    list.forEach(a => { if (z >= 1.95 && a.row > 0) { a.hidden = true; S._tid.push(a); } });
    const front = list.filter(a => !a.hidden);
    const cross = cx => { const w = winOf(S, cx), x0 = w[0], x1 = w[1], d = w[2]; return front.filter(a => { const s = span(a), l = s[0], r = s[1]; return (l < x0 + d && r > x0 - 1 && x0 > 1) || (r > x1 - d && l < x1 + 1 && x1 < 479); }); };
    let bad = cross(S.cam.x);
    if (bad.length) { const mx = 60 / z; for (let s = 1; s <= mx; s++) { if (!cross(S.cam.x - s).length) { S.cam.x -= s; bad = []; break; } if (!cross(S.cam.x + s).length) { S.cam.x += s; bad = []; break; } } }
    bad.forEach(a => { a.hidden = true; S._tid.push(a); });
  };
  // no full-frame whiteouts: every flash is capped, and the black-and-white impact frame becomes a soft white flash
  const capFlash = S => { if (S._capF) return; S._capF = 1; const f0 = S.flash; S.flash = function (c, n) { f0.call(S, c, n); S.flashA = Math.min(S.flashA, 0.4); }; S.impact = function (n) { S.flash('#ffffff', (n || 3) + 8); }; S.flashA = Math.min(S.flashA || 0, 0.4); };
  const cuts = S => { capFlash(S); const cs = S.camSet; S.camSet = function (x, y, z) { cs.call(S, x, y, z); tidy(S); }; S.raw = function (x, y, z) { (S._tid || []).forEach(a => { a.hidden = false; }); S._tid = []; cs.call(S, x, y, z); }; };
  const solo = (S, list, strict) => {
    const w = winOf(S, S.cam.x), x0 = w[0], x1 = w[1], d = w[2], top = S.cam.y - (S.bars ? 105 : 135) / S.cam.z;   // the letterbox hides the top of the picture
    S.actors.forEach(a => { if (a.hidden || list.indexOf(a) >= 0) return;
      // kept only when the whole body is in shot: inside both side edges, and the head under the top of the frame
      const head = a.y - (LOWW[a.pose] ? 22 : /^kneel/.test(a.pose) ? 36 : 48) * a.scale;
      if (!strict && !a.noTidy && !(a.row > 0) && !a.fly && head > top + 2) { const s = span(a); if (s[0] >= x0 + d && s[1] <= x1 - d && list.every(b => Math.abs(b.x - a.x) > 22 * Math.max(a.scale, b.scale))) return; }
      a.hidden = true; S._tid.push(a); });
  };
  // a shot whose left edge is at x0, feet clear of the subtitles
  const view = (S, x0, z, g) => S.camSet(x0 + 240 / z, (g || 224) - (z >= 3.4 ? 0.33 : z >= 2.5 ? 0.27 : 0.2) * 270 / z, z);
  // every line: the camera never quite stands still
  const push = (S, frames, k) => S.fork(function* () { yield 40; S.camTo(S.cam.x, S.cam.y, S.cam.z * (S.cam.z < 1.02 ? 1.035 : k || 1.06), frames || 440, 'lin'); });
  const say = function* (S, who, text, o) { o = Object.assign({ shot: false }, o || {}); o.hold = (o.hold || 0) - 8 - 2 * text.length; if (o.push !== 0) push(S, 460, o.push); yield* S.say(who, text, o); };
  const soft = (S, c, n, a) => { S.flash(c, n || 16); S.flashA = Math.min(0.4, a || 0.35); };
  // one treatment for every close-up panel in this episode: ink and paper, washed in the hero's colour
  const panel = (S, id, frames, o) => {
    o = o || {}; const im = MV.img('/assets/source/' + (o.art || 'ult_' + id) + '.png'), n = frames || 80, st = { t: 0 }, cl = o.col || col(id), OW = 1920, OH = 1080;
    const f = c => {
      st.t++; const k = st.t < 10 ? st.t / 10 : st.t > n - 10 ? Math.max(0, (n - st.t) / 10) : 1, e = 1 - Math.pow(1 - k, 3), bh = 430 * e, y0 = (o.y || 470) - bh / 2;
      if (bh < 4 || !im.complete || !im.naturalWidth) return;
      c.save(); c.beginPath(); c.moveTo(0, y0 + 46); c.lineTo(OW, y0 - 46); c.lineTo(OW, y0 + bh - 46); c.lineTo(0, y0 + bh + 46); c.closePath(); c.clip();
      c.fillStyle = '#0b0914'; c.fillRect(0, 0, OW, OH);
      c.imageSmoothingEnabled = true; c.filter = 'grayscale(1) contrast(1.12)';
      const sc = Math.max(1500 / im.naturalWidth, 900 / im.naturalHeight), w = im.naturalWidth * sc, h = im.naturalHeight * sc, side = o.side === 'r' ? 1 : 0;
      const x = (side ? OW - w - 60 : 60) + (side ? 1 : -1) * (1 - e) * 500 + (side ? -1 : 1) * st.t * 0.6;
      c.drawImage(im, x, y0 + bh / 2 - h * (o.fy == null ? 0.34 : o.fy), w, h); c.filter = 'none'; c.imageSmoothingEnabled = false;
      c.globalCompositeOperation = 'color'; c.fillStyle = cl; c.fillRect(0, y0 - 60, OW, bh + 120); c.globalCompositeOperation = 'source-over';
      c.globalAlpha = 0.5; c.fillStyle = '#ffffff'; for (let i = 0; i < 22; i++) { const yy = y0 - 60 + ((i * 97 + st.t * 46) % (bh + 160)); c.fillRect(((i * 211 + st.t * 110) % (OW + 600)) - 300, yy, 220 + (i % 4) * 140, 2 + (i % 3) * 2); }
      c.globalAlpha = 1; c.restore();
      c.strokeStyle = cl; c.lineWidth = 6; c.beginPath(); c.moveTo(0, y0 + 46); c.lineTo(OW, y0 - 46); c.moveTo(0, y0 + bh + 46); c.lineTo(OW, y0 + bh - 46); c.stroke();
    };
    S.tops.push(f); S.fork(function* () { yield n; const i = S.tops.indexOf(f); if (i >= 0) S.tops.splice(i, 1); });
    return n;
  };
  // a panel over a medium shot: the camera low and wide enough that every face stays under the panel
  const pshot = (S, h, id, n, o) => { view(S, Math.max(0, Math.min(480 - 480 / 1.7, h.x - 141)), 1.7); solo(S, [h]); return panel(S, id, n, Object.assign({ y: 206 }, o)); };
  const knockAt = (S, a, dx, h, n, end) => { const f = a.fly; a.fly = true; const r = S.knock(a, dx, h, n, end); a.fly = f; return r; };
  const dashTo = function* (S, a, tx, n) { S.pose(a, 'dash'); S.sfx('dash'); const x0 = a.x; a.face = tx >= x0 ? 1 : -1; for (let i = 1; i <= n; i++) { a.x = x0 + (tx - x0) * i / n; if (i % 2 === 0) fx.ghost(SW.mvSheet(a.sheet, 'dash') || a.sheet, 'dash', 0, a.x, a.y, a.face < 0); yield 1; } };
  // his count: a quick subtitle that does not stop the action
  const count = (S, text, frames, who) => { who = who || 'itsuki'; const sub = { who, name: MV.nameOf(who), col: MV.colOf(who), text, n: 99, sys: false, a: 0 }; S.sub = sub; S.sfx('blip', 300); S.fork(function* () { yield frames || 50; if (S.sub === sub) S.sub = null; }); };
  const smoke = (S, x, y, c1, n) => { const st = { a: 1 }; S.addDraw((c, cx, cy) => { if (st.a <= 0.02) return; for (let i = 0; i < 12; i++) art.glow(c, x + ((i * 37) % 48) - 24 - cx, y - 4 - ((i * 23) % 50) - (1 - st.a) * 16 - cy, 13 + (i % 3) * 5, i % 3 ? '#cfc6e0' : c1, st.a * 0.6); }, 7); S.tween(st, { a: 0 }, n || 110, 'in'); return st; };

  // ---------------------------------------------------------------- Itsuki's wheel of five, and the pressure round his feet
  const wheel = (S, it) => {
    const w = { a: -PI / 2, spin: 0.02, lit: 0, r: 26, hp: [1, 1, 1, 1, 1], out: [0, 0, 0, 0, 0], tx: [0, 0, 0, 0, 0], ty: [0, 0, 0, 0, 0], wob: 0, on: true };
    w.pos = i => { const a = w.a + i * PI * 2 / 5, r = w.r + (w.wob ? Math.sin(S.t * 0.9 + i * 2) * w.wob : 0), bx = it.x + Math.cos(a) * r, by = it.y - 24 * it.scale + Math.sin(a) * r * 0.94, k = w.out[i]; return [bx + (w.tx[i] - bx) * k, by + (w.ty[i] - by) * k]; };
    S.addDraw((c, cx, cy) => {
      if (!w.on || it.hidden) return;
      for (let i = 0; i < w.lit; i++) { if (w.hp[i] <= 0) continue; const p = w.pos(i), x = R(p[0] - cx), y = R(p[1] - cy), weak = w.hp[i] < 1, off = weak && ((S.t >> 2) + i) % 3 === 0;
        art.glow(c, x, y, weak ? 6 : 9, WCOL[i], off ? 0.2 : 0.7); c.fillStyle = WCOL[i]; c.fillRect(x - 2, y - 2, 4, 4); c.fillStyle = off ? WCOL[i] : '#ffffff'; c.fillRect(x - 1, y - 1, 2, 2);
        if (weak) { c.fillStyle = '#140c1e'; c.fillRect(x - 2, y - 1, 2, 1); c.fillRect(x, y, 2, 1); } }
    }, 6);
    S.fork(function* () { for (;;) { w.a += w.spin; yield 1; } });
    w.dart = (i, x, y, hold) => { w.tx[i] = x; w.ty[i] = y; S.tween(w.out, { [i]: 1 }, 5, 'out'); S.fork(function* () { yield hold || 12; S.tween(w.out, { [i]: 0 }, 16, 'io'); }); };
    w.light = function* (gap) { for (let i = 0; i < 5; i++) { w.lit = i + 1; S.sfx('tele'); fx.ring(it.x, it.y - 24, WCOL[i], 4, 30, 14); yield gap; } };
    return w;
  };
  const pressure = (S, it, st) => S.addDraw((c, cx, cy, t) => { if (st.a <= 0 || it.hidden) return; for (let i = 0; i < 16; i++) { const ph = (t * (0.16 + (i % 4) * 0.05) + i * 17) % 44, x = it.x + ((i * 53) % 116) - 58, y = it.y - ph; c.globalAlpha = st.a * (1 - ph / 44) * 0.9; c.fillStyle = i % 3 ? '#7a6890' : '#b3a2cc'; c.fillRect(R(x - cx), R(y - cy), 1 + (i % 2), 1 + (i % 2)); } c.globalAlpha = 1; }, 3);
  // version 2: a small black singularity turning over his head, a violet ring round it, and a faint aura
  const singularity = (S, it, st) => S.addDraw((c, cx, cy, t) => { if (st.a <= 0 || it.hidden) return; const x = R(it.x - cx), y = R(it.y - 52 * it.scale - cy), a = st.a;
    art.glow(c, x, y, 16, SING, 0.45 * a); c.globalAlpha = a;
    for (let k = 0; k < 18; k++) { const an = t * 0.12 + k * PI / 9, rx = Math.cos(an) * 8, ry = Math.sin(an) * 3; c.fillStyle = k % 3 ? SING : '#f0d6ff'; c.fillRect(R(x + rx), R(y + ry), 1, 1); }
    c.fillStyle = '#05010c'; c.fillRect(x - 2, y - 3, 5, 6); c.fillRect(x - 3, y - 2, 7, 4); c.fillStyle = '#f0d6ff'; c.fillRect(x - 3, y - 3, 1, 1); c.globalAlpha = 1; }, 7);
  const v2aura = (S, it, st) => S.addDraw((c, cx, cy, t) => { if (st.a <= 0 || it.hidden) return; art.glow(c, R(it.x - cx), R(it.y - 26 * it.scale - cy), 34, SING, 0.22 * st.a * (0.85 + 0.15 * Math.sin(t * 0.1))); for (let i = 0; i < 6; i++) { const ph = (t * 0.5 + i * 23) % 60; c.globalAlpha = st.a * (1 - ph / 60); c.fillStyle = i % 2 ? SING : '#f0d6ff'; c.fillRect(R(it.x - 14 + ((i * 37) % 28) - cx), R(it.y - 6 - ph * 0.8 - cy), 1, 2); } c.globalAlpha = 1; }, -1);

  // ---------------------------------------------------------------- the muster
  // the ring round Itsuki: [id, x, row]. Left of him faces right, right of him faces left. Every layer on both sides.
  const LAY = [['sora', 26, 0], ['pyra', 52, 0], ['nyra', 80, 0], ['brakk', 110, 0], ['aldric', 140, 0], ['ferra', 168, 0], ['kael', 198, 0], ['hollis', 182, 1],
    ['nami', 302, 0], ['sen', 330, 0], ['brann', 360, 0], ['isolde', 390, 0], ['rook', 420, 0], ['fenn', 345, 1]];
  // the right-hand group after the second form has come in: clear of the banners at the back
  const RIGHT = [['nami', 344], ['sen', 365], ['fenn', 376], ['brann', 386], ['isolde', 407], ['rook', 428]];
  const ROWS = [{ dy: 0, sc: 0.92, z: 5 }, { dy: 8, sc: 0.8, z: 1 }, { dy: 15, sc: 0.7, z: -2 }];
  const muster = (S, g, o) => {
    o = o || {}; const H = {};
    LAY.forEach(c => { const id = c[0], r = ROWS[c[2]]; H[id] = S.add(id, { x: c[1], y: g - r.dy, flat: true, face: c[1] < IX ? 1 : -1, z: r.z, scale: r.sc, pose: o.pose || 'idle', home: c[1], gy0: g - r.dy, row: c[2], noAim: true, t: (c[1] * 7) % 40 }); });
    H.list = LAY.map(c => H[c[0]]); return H;
  };
  const LIE = { nami: 1, aldric: 1, isolde: 1, sen: 1 };   // their weapons come off in 'fallen': they go to a knee
  // where each of them comes down when he throws them all: [x, row, pose]
  const LAND = { sora: [18, 0, 'prone'], pyra: [42, 0, 'kneel'], nyra: [64, 0, 'kneeldown'], brakk: [90, 0, 'kneel'], aldric: [116, 0, 'kneel'], ferra: [140, 0, 'kneeldown'], hollis: [166, 0, 'kneel'],
    nami: [316, 0, 'kneel'], sen: [342, 0, 'kneel'], brann: [370, 0, 'kneeldown'], isolde: [398, 0, 'kneeldown'], rook: [450, 0, 'prone'], fenn: [424, 0, 'kneel'] };
  const downed = (S, H, g) => { H.list.forEach(h => { if (h.id === 'kael') return; const L = LAND[h.id], r = ROWS[L[1]]; h.home = L[0]; h.land = L; h.row = L[1]; h.x = L[0]; h.y = g - r.dy; h.gy0 = h.y; h.scale = r.sc; h.z = r.z; S.pose(h, L[2]); h.face = L[0] < IX ? 1 : -1; }); H.kael.x = KX; S.pose(H.kael, 'kneel'); H.kael.face = 1; };
  const itsukiSet = (S, g, o) => {
    o = o || {}; const H = muster(S, g, o), T = { H, kael: H.kael, all: H.list };
    const it = T.it = S.add('itsuki', { x: o.ix || IX, y: g, flat: true, face: -1, pose: o.itPose || 'cross', z: 2, noAim: true }), w = T.w = wheel(S, it), air = T.air = { a: o.air == null ? 1 : o.air }; w.lit = o.lit == null ? 5 : o.lit; pressure(S, it, air);
    T.sideOf = h => (h.home < IX ? 1 : -1);
    T.back = (h, hgt, n, end) => { const sd = T.sideOf(h); S.jumpTo(h, h.home, h.gy0, hgt, n, end || 'guard'); S.pose(h, 'fall'); h.face = sd; S.fork(function* () { yield n + 1; h.face = sd; S.sfx('land'); }); };
    T.meet = (orb, px, py) => { w.dart(orb, px, py); S.fork(function* () { yield 5; fx.spark(px, py, WCOL[orb], 14, 3); fx.ring(px, py, WCOL[orb], 3, 30, 12); fx.ring(px, py, '#ffffff', 2, 16, 8); S.sfx('block'); S.shake(3, 8); S.freeze = 4; }); };
    T.rush = function* (h, r) {
      const sd = T.sideOf(h), tx = IX - sd * r.dx, ty = h.gy0 - (r.up || 0), px = IX - sd * 21, py = ty - 22 * h.scale;
      h.noTidy = true; S.sfx('dash'); h.face = sd;
      if (r.up) { S.jumpTo(h, tx, ty, 22, 16, r.pose); yield 16; S.tween(h, { y: ty + 5 }, 16, 'lin'); }
      else { S.pose(h, 'dash'); const x0 = h.x; for (let i = 1; i <= 12; i++) { h.x = x0 + (tx - x0) * i / 12; if (i % 2 === 0) fx.ghost(SW.mvSheet(h.sheet, 'dash') || h.sheet, 'dash', 0, h.x, h.y, h.face < 0); yield 1; } }
      S.pose(h, r.pose, 1); h.face = sd; S.sfx('swing'); r.fx(px, py, sd, h); yield 3;
      T.meet(r.orb, px, py); yield 5; h.flash = 5; yield 8;
      T.back(h, r.up ? 30 : 14, 26, r.end); S.fork(function* () { yield 30; h.noTidy = false; });
    };
    return T;
  };
  // helping someone up: the helper holds out a hand, the fallen one takes it and rises
  const lift = (S, helper, h, d) => S.fork(function* () {
    yield d || 0; S.pose(helper, 'rise', 1); yield 12; S.pose(helper, 'idle'); helper.face = h.x > helper.x ? 1 : -1;
    if (Math.abs(h.x - helper.x) > 30) { yield* S.walk(helper, h.x + (helper.x < h.x ? -26 : 26), 0.9, 'walk'); helper.face = h.x > helper.x ? 1 : -1; }
    S.pose(helper, 'pull'); yield 24;
    if (/prone|fallen/.test(h.pose)) { S.pose(h, 'kneeldown'); yield 16; }
    h.face = helper.x > h.x ? 1 : -1; S.pose(h, 'rise', 0); yield 14; S.pose(h, 'rise', 1); S.sfx('land'); yield 14; S.pose(h, 'idle'); S.pose(helper, 'idle');
  });

  // ---------------------------------------------------------------- version 2: the combined elements, and the answers
  // a cloud of scalding steam (fire + water): puffs that boil up and swell; st.dx blows it away, st.a fades it
  const steamCloud = (S, x, gy, st) => S.addDraw((c, cx, cy, t) => {
    if (st.a <= 0.02) return; const W0 = st.w || 90, H0 = 60, grow = Math.min(1, st.g || 0);
    c.globalAlpha = 0.95 * st.a;
    for (let i = 0; i < 16; i++) { const ph = (t * 0.012 + hsh(7, i)) % 1, px = x + (st.dx || 0) * (0.6 + hsh(3, i) * 0.8) + (hsh(1, i) - 0.5) * W0 * grow + Math.sin(t * 0.05 + i) * 4 - cx, py = gy - 8 - ph * H0 * grow - hsh(2, i) * 10 - cy, r = (6 + hsh(4, i) * 8) * grow * (0.7 + 0.5 * Math.sin(PI * ph));
      if (r < 2) continue; art.disc(c, '#6c7088', R(px) + 1, R(py) + 1, R(r)); art.disc(c, ph < 0.25 ? '#e8c4a8' : '#c8ccd8', R(px), R(py), R(r)); art.disc(c, '#eef0f6', R(px - r * 0.3), R(py - r * 0.3), Math.max(1, R(r * 0.5))); }
    c.globalAlpha = 1; }, 8);
  // a burning twister (wind + fire): st.x moves it, st.h its height, st.a its strength
  const tornado = (S, gy, st) => S.addDraw((c, cx, cy, t) => {
    if (st.a <= 0.02) return; const n = R(32 * (st.h == null ? 1 : st.h)); art.glow(c, R(st.x - cx), R(gy - 40 - cy), 52, '#ff6a1a', 0.36 * st.a);
    c.globalAlpha = st.a;
    // the body of the funnel: solid swirling bands of fire, a thin stem on the floor, wide at the top
    for (let k = 0; k < n; k++) { const y = gy - k * 3, r = 2 + k * 0.85, x = st.x + Math.sin(t * 0.07 + k * 0.2) * k * 0.22, band = (k + (t >> 2)) % 4, off = Math.sin(t * 0.3 - k * 0.45) * r * 0.55;
      c.fillStyle = '#6a1a0c'; c.fillRect(R(x - r - 1 - cx), R(y - cy), R(r * 2 + 2), 3);
      c.fillStyle = band < 2 ? '#c8401a' : '#e8601e'; c.fillRect(R(x - r - cx), R(y - cy), R(r * 2), 3);
      c.fillStyle = band === 0 ? '#ffd24a' : '#ff9a30'; c.fillRect(R(x + off - r * 0.4 - cx), R(y - cy), Math.max(1, R(r * 0.8)), 2);
      if (band === 1) { c.fillStyle = '#fff2c0'; c.fillRect(R(x + off - cx), R(y - cy), Math.max(1, R(r * 0.25)), 1); } }
    for (let k = 0; k < n; k++) { const y = gy - k * 3, r = 2 + k * 0.85, sway = Math.sin(t * 0.07 + k * 0.2) * k * 0.22;
      for (let j = 0; j < 5; j++) { const an = t * 0.32 + k * 0.5 + j * PI * 2 / 5, front = Math.sin(an) > 0, x = st.x + sway + Math.cos(an) * r;
        c.fillStyle = front ? (k % 4 === 0 ? '#ffe27a' : k < n * 0.5 ? '#ff8a2a' : '#ffb84a') : '#a8341a'; c.fillRect(R(x - cx), R(y - cy), front ? 2 : 1, 2); } }
    c.globalAlpha = 1; }, 8);
  // a swamp with thorn trees (water + earth): st.k grows it, st.sink drives the trees back down into the ground and drains it (0..1)
  const swamp = (S, x0, x1, gy, st) => S.addDraw((c, cx, cy, t) => {
    if (st.a <= 0.02) return; c.globalAlpha = st.a; const sink = st.sink || 0, w = (x1 - x0) * Math.min(1, st.k * 1.6) * (1 - sink * 0.85);
    const mx = (x0 + x1) / 2, sx = R(mx - w / 2 - cx), sy = R(gy - cy);
    // black water standing on the floor, a lip of mud, scum on top
    c.fillStyle = '#16261c'; c.fillRect(sx, sy - 3, R(w), 9); c.fillStyle = '#24402c'; c.fillRect(sx + 2, sy - 3, R(Math.max(0, w - 4)), 2); c.fillStyle = '#4a7a4a'; for (let i = 0; i < w; i += 7) c.fillRect(sx + i + ((i * 13) % 3), sy - 3, 3, 1);
    c.fillStyle = '#3a2c1a'; c.fillRect(sx - 3, sy - 2, 3, 3); c.fillRect(sx + R(w), sy - 2, 3, 3);
    for (let i = 0; i < 8; i++) { const bx = mx - w / 2 + ((i * 37 + (t >> 3) * 11) % Math.max(1, w)), ph = (t + i * 13) % 30; if (ph < 8) { c.fillStyle = '#7aaa6a'; c.fillRect(R(bx - cx), R(gy - 4 - ph / 3 - cy), 2, 2); } }
    st.trees.forEach((tr, i) => { const gk = Math.max(0, Math.min(1, (st.k - 0.3 - i * 0.15) * 2.5)) * (1 - sink), hh = R(tr.h * gk); if (hh < 3) return; const bx = R(tr.x - cx), by = R(gy - cy);
      // a thick twisted trunk, dark on one side
      for (let y = 0; y < hh; y++) { const bend = R(Math.sin(y * 0.09 + i) * 2), wd = y < 8 ? 6 : y > hh - 10 ? 3 : 4; c.fillStyle = '#2a2014'; c.fillRect(bx - (wd >> 1) - 1 + bend, by - y, wd + 2, 1); c.fillStyle = '#4a3a20'; c.fillRect(bx - (wd >> 1) + bend, by - y, wd, 1); c.fillStyle = '#6a5a30'; c.fillRect(bx - (wd >> 1) + bend, by - y, 1, 1); }
      // thorny branches out to both sides, leaves at their ends
      for (let k = 14; k < hh - 8; k += 12) { const s = (k / 12) % 2 ? 1 : -1, L = 7 + R((hh - k) * 0.2), b0 = R(Math.sin(k * 0.09 + i) * 2);
        for (let q = 1; q <= L; q++) { c.fillStyle = '#3a2c18'; c.fillRect(bx + b0 + s * (q + 1), by - k - R(q * 0.55), 1, 2); if (q % 3 === 0) { c.fillStyle = '#e8e0c8'; c.fillRect(bx + b0 + s * (q + 1), by - k - R(q * 0.55) - 1, 1, 1); } }
        const lx = bx + b0 + s * (L + 1), ly = by - k - R(L * 0.55); c.fillStyle = '#1e3a18'; c.fillRect(lx - 4, ly - 5, 9, 6); c.fillStyle = '#2f5a24'; c.fillRect(lx - 3, ly - 5, 7, 4); c.fillStyle = '#4f8a34'; c.fillRect(lx - 2, ly - 5, 4, 2); }
      // the crown: a dark tangle of leaves with thorns sticking out
      const tx = bx + R(Math.sin(hh * 0.09 + i) * 2), ty = by - hh; c.fillStyle = '#1e3a18'; c.fillRect(tx - 8, ty - 6, 17, 9); c.fillRect(tx - 5, ty - 9, 11, 3); c.fillStyle = '#3f6a2a'; c.fillRect(tx - 7, ty - 6, 14, 6); c.fillRect(tx - 4, ty - 8, 8, 2); c.fillStyle = '#6a9a40'; c.fillRect(tx - 5, ty - 6, 5, 2); c.fillRect(tx + 1, ty - 8, 3, 1);
      c.fillStyle = '#e8e0c8'; [[-9, -3], [9, -2], [-3, -10], [4, -10], [8, -6]].forEach(p => c.fillRect(tx + p[0], ty + p[1], 1, 1)); });
    c.globalAlpha = 1; }, st.treeZ == null ? -0.5 : st.treeZ);
  // an ice block round a frozen fighter (wind + water): st.k 0..1 how far the ice has grown
  const iceBlock = (S, a, st) => S.addDraw((c, cx, cy, t) => {
    if (st.k <= 0.02 || a.hidden) return; const hh = R(40 * a.scale * st.k), x = R(a.x - 13 * a.scale - cx), y = R(a.y - cy), w = R(26 * a.scale);
    c.globalAlpha = 0.55; c.fillStyle = '#bff0ff'; c.fillRect(x, y - hh, w, hh); c.globalAlpha = 0.9; c.fillStyle = '#e8fbff'; c.fillRect(x, y - hh, w, 1); c.fillRect(x, y - hh, 1, hh); c.fillStyle = '#6ac8ff'; c.fillRect(x + w - 1, y - hh, 1, hh); c.fillRect(x, y - 1, w, 1);
    c.fillStyle = '#ffffff'; for (let i = 0; i < 4; i++) c.fillRect(x + 3 + i * 5, y - hh + 4 + ((i * 7) % Math.max(1, hh - 8)), 1, 4);
    if (st.crack) { c.fillStyle = '#2a4a6a'; for (let i = 0; i < 10 * st.crack; i++) c.fillRect(x + w / 2 + R(Math.sin(i * 1.7) * i), y - hh / 2 + R(Math.cos(i * 2.3) * i * 1.2), 1, 1); }
    c.globalAlpha = 1; }, 6);
  // a frost gale: ice shards blowing across from x0 toward x1 (st.a)
  const gale = (S, x0, x1, gy, st) => S.addDraw((c, cx, cy, t) => { if (st.a <= 0.02) return; c.globalAlpha = st.a; const d = x1 > x0 ? 1 : -1;
    for (let i = 0; i < 40; i++) { const ph = ((t * 4 + i * 29) % Math.abs(x1 - x0)), x = x0 + d * ph, y = gy - 6 - ((i * 13) % 46) + Math.sin(t * 0.1 + i) * 3; c.fillStyle = i % 3 ? '#bff0ff' : '#ffffff'; c.fillRect(R(x - cx), R(y - cy), 3 + (i % 3) * 2, 1); }
    c.globalAlpha = 1; }, 8);
  // a bird of light (the phoenix: fire and thunder; the falcon: ice): st.x, st.y, st.face, st.a
  const bird = (S, st, cols) => S.addDraw((c, cx, cy, t) => {
    if (st.a <= 0.02) return; const x = R(st.x - cx), y = R(st.y - cy), f = st.face || 1, sz = st.size || 1, fl = Math.sin(t * 0.45);
    art.glow(c, x, y, 13 * sz, cols[0], 0.32 * st.a); c.globalAlpha = st.a;
    const px = (dx, dy, w, h, cl) => { c.fillStyle = cl; c.fillRect(f > 0 ? R(x + dx) : R(x - dx - w + 1), R(y + dy), w, h); };
    // the tail streams out behind, flickering
    for (let k = 0; k < 14 * sz; k++) px(-5 * sz - k * 1.4, Math.sin(t * 0.3 + k * 0.6) * 2 * (k / 10) - (k < 6 ? 1 : 0), 2, k < 6 ? 2 : 1, k % 2 ? cols[0] : cols[2]);
    // two swept wings, thick at the shoulder, flapping
    const span = R(16 * sz), up = fl * 0.9 + 0.35;
    for (let k = 0; k < span; k++) { const th = Math.max(1, R((span - k) * 0.4)), bx = -R(k * 0.5) + 2;
      px(bx, R(-2 - up * k * 0.85) - th, 1, th, k % 4 === 3 ? cols[2] : k % 2 ? cols[0] : cols[1]);
      px(bx - 1, R(1 + up * k * 0.35), 1, Math.max(1, th - 2), cols[0]); }
    // body, head, beak, eye
    px(-4 * sz, -2, R(10 * sz), R(4 * sz), cols[1]); px(-4 * sz, R(2 * sz), R(8 * sz), 1, cols[0]); px(R(5 * sz), -R(3 * sz), R(3 * sz), R(3 * sz), cols[1]);
    px(R(8 * sz), -R(2 * sz), 3, 1, '#ffffff'); px(R(6 * sz), -R(2 * sz), 1, 1, '#1a0a10');
    c.globalAlpha = 1; }, 9);
  // the black hole (the Event Horizon): st.r radius, st.a
  const hole = (S, st) => S.addDraw((c, cx, cy, t) => {
    if (st.a <= 0.02 || st.r < 1) return; const x = R(st.x - cx), y = R(st.y - cy), r = st.r;
    art.glow(c, x, y, r * 2.6, SING, 0.5 * st.a); art.glow(c, x, y, r * 1.6, '#f0d6ff', 0.25 * st.a); c.globalAlpha = st.a;
    for (let k = 0; k < 90; k++) { const an = t * 0.08 + k * PI * 2 / 90, rr = r * (1.25 + 0.25 * Math.sin(k * 3.1 + t * 0.05)), px = x + Math.cos(an) * rr * 1.5, py = y + Math.sin(an) * rr * 0.42; c.fillStyle = Math.sin(an) > 0 ? (k % 4 ? '#f0d6ff' : '#ffffff') : SING; c.fillRect(R(px), R(py), 2, 1); }
    art.disc(c, '#000000', x, y, R(r)); c.fillStyle = '#000000'; c.fillRect(x - R(r * 0.7), y - R(r * 0.7), R(r * 1.4), R(r * 1.4));
    for (let k = 0; k < 24; k++) { const ph = 1 - ((t * 0.015 + hsh(9, k)) % 1), an = hsh(5, k) * PI * 2 + ph * 5, rr = r + ph * r * 3.2; c.fillStyle = k % 3 ? '#cfa8ff' : '#ffffff'; c.fillRect(R(x + Math.cos(an) * rr), R(y + Math.sin(an) * rr * 0.6), 1, 1); }
    c.globalAlpha = 1; }, 9);
  // Kael's hand, charged: a ball of crackling light, fed by every colour that reaches it
  const charged = (S, a, st) => S.addDraw((c, cx, cy, t) => { if (st.a <= 0.02 || a.hidden) return; const x = R(a.x + a.face * 9 * a.scale - cx), y = R(a.y - 21 * a.scale - cy), r = 3 + st.k * 4;
    art.glow(c, x, y, r * 1.2, '#ffe27a', 0.5 * st.a); (st.cols || []).forEach((cl, i) => { if (i % 3 === 0) art.glow(c, x + R(Math.cos(t * 0.2 + i) * 3), y + R(Math.sin(t * 0.2 + i) * 3), r * 0.6, cl, 0.22 * st.a); });
    c.globalAlpha = st.a; for (let k = 0; k < 6; k++) { let px = x, py = y; const an = t * 0.7 + k * 1.05; c.fillStyle = k % 2 ? '#ffffff' : '#ffe27a'; for (let s = 0; s < r + 3; s++) { px += Math.cos(an + Math.sin(s * 1.9 + t) * 0.9); py += Math.sin(an + Math.cos(s * 1.7 + t) * 0.9); c.fillRect(R(px), R(py), 1, 1); } }
    c.fillStyle = '#ffffff'; c.fillRect(x - 1, y - 1, 3, 3); c.globalAlpha = 1; }, 9);
  // beams of every colour, from each hand to Kael's
  const beams = (S, list, to, st) => S.addDraw((c, cx, cy, t) => { if (st.a <= 0.02) return; c.globalAlpha = st.a; list.forEach((h, i) => { if (h.hidden) return; const cl = col(h.id), x0 = h.x + h.face * 8 * h.scale, y0 = h.y - 22 * h.scale, x1 = to.x + to.face * 9 * to.scale, y1 = to.y - 21 * to.scale, n = 40, m = R(n * Math.min(1, st.k * (1.4 - (i % 5) * 0.08)));
    for (let s = 0; s <= m; s++) { const p = s / n, arc = Math.sin(p * PI) * (8 + (i % 4) * 5); c.fillStyle = (s + (t >> 1)) % 5 ? cl : '#ffffff'; c.fillRect(R(x0 + (x1 - x0) * p - cx), R(y0 + (y1 - y0) * p - arc - cy), 1, 2); } }); c.globalAlpha = 1; }, 8);
  // a wave of water rising and running (Nami): st.x front, st.h height, st.a
  const wave = (S, gy, st) => S.addDraw((c, cx, cy, t) => { if (st.a <= 0.02) return; c.globalAlpha = st.a; const d = st.d || 1;
    for (let i = 0; i < 40; i++) { const x = st.x - d * i, h = st.h * Math.max(0, 1 - i / 40) * (0.75 + 0.25 * Math.sin(i * 0.5 + t * 0.2)); c.fillStyle = '#0a5a96'; c.fillRect(R(x - cx), R(gy - h - cy), 1, R(h)); c.fillStyle = '#3aa8e8'; c.fillRect(R(x - cx), R(gy - h - cy), 1, R(h * 0.4)); if (i < 4 || (i + (t >> 2)) % 7 === 0) { c.fillStyle = '#e8fbff'; c.fillRect(R(x - cx), R(gy - h - cy) - 1, 1, 2); } }
    c.globalAlpha = 1; }, 8);
  // a column of fire standing on the floor (Pyra): st.h its height 0..1, st.a
  const pillar = (S, x, gy, st) => S.addDraw((c, cx, cy, t) => { if (st.a <= 0.02 || st.h <= 0.02) return; const H0 = 100 * st.h; art.glow(c, R(x - cx), R(gy - H0 * 0.45 - cy), 34, '#ff6a1a', 0.35 * st.a); c.globalAlpha = 0.88 * st.a;
    for (let y = 0; y < H0; y += 2) { const k = y / 100, wd = 6 + 4 * Math.sin(y * 0.15 - t * 0.4) + (1 - k) * 5, xx = x + Math.sin(y * 0.08 + t * 0.2) * 2;
      c.fillStyle = '#a8341a'; c.fillRect(R(xx - wd - cx), R(gy - y - cy), R(wd * 2), 2); c.fillStyle = '#ff8a2a'; c.fillRect(R(xx - wd * 0.7 - cx), R(gy - y - cy), R(wd * 1.4), 2);
      c.fillStyle = (y + (t >> 1)) % 6 < 3 ? '#ffe27a' : '#fff2c0'; c.fillRect(R(xx - wd * 0.3 - cx), R(gy - y - cy), Math.max(1, R(wd * 0.6)), 2); }
    for (let i = 0; i < 12; i++) { const ph = (t * 1.5 + i * 13) % (H0 + 24); c.fillStyle = i % 2 ? '#ffe27a' : '#ff6a1a'; c.fillRect(R(x + ((i * 37) % 34) - 17 - cx), R(gy - ph - cy), 1, 2); }
    c.globalAlpha = 1; }, 8);
  // stone spikes coming up out of the floor one after another, from x0 to x1 (Brakk): st.k 0..1, st.a
  const spikes = (S, x0, x1, gy, st) => S.addDraw((c, cx, cy) => { if (st.a <= 0.02) return; c.globalAlpha = st.a; const n = Math.max(1, R(Math.abs(x1 - x0) / 9)), d = x1 > x0 ? 1 : -1;
    for (let i = 0; i <= n; i++) { const k = Math.max(0, Math.min(1, st.k * (n + 3) - i)); if (k <= 0) continue; const x = x0 + d * (Math.abs(x1 - x0) * i / n), hg = R((11 + i * 4 + (i === n ? 18 : 0)) * k), wd = 3 + (i >> 1) + (i === n ? 4 : 0);
      for (let y = 0; y < hg; y++) { const ww = Math.max(1, R(wd * (1 - y / hg))); c.fillStyle = '#3a2c18'; c.fillRect(R(x - ww - 1 - cx), R(gy - y - cy), ww * 2 + 2, 1); c.fillStyle = '#8a6a3a'; c.fillRect(R(x - ww - cx), R(gy - y - cy), ww * 2, 1); c.fillStyle = '#c9a36a'; c.fillRect(R(x - ww - cx), R(gy - y - cy), Math.max(1, R(ww * 0.6)), 1); } }
    c.globalAlpha = 1; }, 4);
  // wind (Sora): streams of pale green streaks, from x0 toward x1
  const wind = (S, x0, x1, gy, st) => S.addDraw((c, cx, cy, t) => { if (st.a <= 0.02) return; c.globalAlpha = st.a; const d = x1 > x0 ? 1 : -1, L = Math.abs(x1 - x0);
    for (let i = 0; i < 26; i++) { const ph = (t * 5 + i * 41) % L, x = x0 + d * ph, y = gy - 8 - ((i * 17) % 50) + Math.sin(ph * 0.05 + i) * 4; c.fillStyle = i % 4 ? '#9dffb0' : '#ffffff'; c.fillRect(R(x - cx), R(y - cy), 6 + (i % 3) * 4, 1); }
    c.globalAlpha = 1; }, 8);

  // ---------------------------------------------------------------- duels: the same floor, the same cold light
  // the duel opens with the two of them a few steps apart, squaring up, not already in a clinch
  const spread = (S2, A, B) => { const lv = S2.live.lv; if (lv._sp) return; lv._sp = 1; const m = (A.p.x + B.p.x) / 2, sd = A.p.x <= B.p.x ? 1 : -1; A.p.x = m - sd * 70; B.p.x = m + sd * 70; A.p.face = sd; B.p.face = -sd; };
  // the first fighter opens on the right (Itsuki stands right of Kael in every scene round the duel)
  const spreadR = (S2, A, B) => { const lv = S2.live.lv; if (lv._sp) return; lv._sp = 1; const m = (A.p.x + B.p.x) / 2; A.p.x = m + 70; B.p.x = m - 70; A.p.face = -1; B.p.face = 1; };
  // the second fighter never fires an ultimate of their own
  const noUlt = (S2, A, B) => { if (B._noU || !B.p) return; B._noU = 1; B.p.useAwaken = function () { }; };
  const both = (f, h, k) => (S2, A, B) => { f(S2, A, B); h(S2, A, B); if (k) k(S2, A, B); };
  const ZLO = 1.6;   // a duel never pulls out wider than this: the fighters stay big enough to read
  const near = zm => (S2, A, B) => { const lv = S2.live.lv; if (lv._near) return; lv._near = 1; const G = SW.game, d = Math.abs(A.p.x - B.p.x); lv.z = Math.max(ZLO, Math.min(zm, 480 / (d + 125))); lv.cx = (A.p.x + B.p.x) / 2 - G.cam.x; lv.cy = (A.p.y + B.p.y) / 2 - G.cam.y - 30; };
  // the fighters never drift so far apart that the frame would have to go wide: a gentle pull back together
  const keepClose = (S2, A, B) => { const lv = S2.live.lv; if (lv.endShot || A.p.state === 'ult' || B.p.state === 'ult') return; const d = B.p.x - A.p.x, ad = Math.abs(d); if (ad > 160) { const st = Math.min(1.6, (ad - 160) * 0.08 + 0.5) * Math.sign(d); A.p.x += st; B.p.x -= st; } };
  // the opening exchanges, slowed and kept clean: no skills for the first seconds, every landed blow gets a short beat of
  // slow motion, and the effects are smaller and fainter so the bodies read through them
  const opening = (nEnd, tameAll) => { let hp = null, nextSlow = 0; return (S2, A, B) => {
    const lv = S2.live.lv, n = lv.n || 0;
    if (!lv._open) { lv._open = 1; [A, B].forEach(f => { if (f._lim) f._lim.last = S2.t + nEnd - 150; }); }
    if (tameAll || n < nEnd) { let q = 0; fx.list.forEach(p => { if (p._tm) return; p._tm = 1; if (p.k === 'r') { p.r1 = Math.min(p.r1, 22); p.max *= 1.7; } else if (p.k === 'p') { p.a = Math.min(p.a == null ? 1 : p.a, 0.6); if (q++ % 5 < 2) p.life = 0; } else if (p.k === 'b' || p.k === 'g' || p.k === 's') p.max *= 1.7; }); }
    const now = [A.state.hp, B.state.hp]; if (!hp) hp = now; const drop = Math.max(hp[0] - now[0], hp[1] - now[1]); hp = now;
    if (n < nEnd && !lv.end && drop > 8 && n >= nextSlow && !lv.slow) { lv.slow = 2; lv._oslow = 1; nextSlow = n + 80; S2.fork(function* () { yield 26; if (lv._oslow && !lv.end) { lv.slow = 0; lv._oslow = 0; } }); }
  }; };
  // the talk scenes' banners of the three layers stand at the back of the duel floor too (drawn by the game's zone, behind the fighters)
  const BKEY = '@e11b';
  const bannerArt = () => { const key = 'train' + BKEY; if (art.props && art.props[key]) return; const cv = document.createElement('canvas'); cv.width = 120; cv.height = 44; const c = cv.getContext('2d');
    const one = (x, cl, dk, sym) => { c.fillStyle = '#2a2236'; c.fillRect(x, 0, 2, 44); c.fillStyle = '#6a5a7a'; c.fillRect(x, 0, 1, 44); c.fillStyle = '#8a7a6a'; c.fillRect(x - 1, 0, 4, 2);
      c.fillStyle = dk; c.fillRect(x + 2, 3, 12, 24); c.fillStyle = cl; c.fillRect(x + 2, 3, 11, 22); c.fillStyle = dk; c.fillRect(x + 2, 25, 3, 3); c.fillRect(x + 8, 25, 3, 4);
      c.fillStyle = '#f0e8d8'; sym.forEach(q => c.fillRect(x + 2 + q[0], 3 + q[1], q[2], q[3])); };
    one(40, '#4a8ab8', '#2a4a70', [[4, 6, 4, 1], [3, 7, 6, 2], [5, 5, 2, 1]]);      // the Sky: a cloud
    one(58, '#a87a48', '#5a3e22', [[2, 13, 8, 1], [4, 10, 4, 3], [5, 8, 2, 2]]);     // the Surface: a hill
    one(76, '#6a4aa8', '#3a2668', [[5, 5, 2, 10], [3, 12, 6, 1], [4, 14, 4, 1]]);    // Deepline: a shaft going down
    art.props[key] = cv; };
  const dress = () => { const set = { zone: null, items: [] }; const f = (S2, A, B) => { if (set.zone) return; const V = SW.versus, z = V && V.zone; if (!z || !z.decor || !(A.p.onGround && B.p.onGround)) return;
      bannerArt(); const pw = z.pw || 608, gy = Math.round(Math.max(A.p.y, B.p.y)); set.zone = z;
      [pw / 2 - 150, pw / 2 + 170].forEach(x => { const d = { kind: 'train', x: Math.round(x), y: gy, col: BKEY }; z.decor.push(d); set.items.push(d); }); };
    f.clean = () => { if (!set.zone) return; set.items.forEach(d => { const i = set.zone.decor.indexOf(d); if (i >= 0) set.zone.decor.splice(i, 1); }); set.zone = null; set.items = []; }; return f; };
  const duelLook = (zm, tintCol) => { let st = null; return (S2, A, B) => {
    const lv = S2.live && S2.live.lv; if (!lv) return;
    if (zm && !lv.endShot && !lv.end && A.p.state !== 'ult' && B.p.state !== 'ult') { const zt = Math.max(ZLO, Math.min(zm, 480 / (Math.abs(A.p.x - B.p.x) + 125))); if (lv.z < zt) lv.z += (zt - lv.z) * 0.05; }
    if (S2.flashA > 0.32) S2.flashA = 0.32; if (fx.flashT > 0 && fx.flashMax) fx.flashT = Math.min(fx.flashT, fx.flashMax * 0.4);
    if (!st) { st = { line: null }; const gcol = tintCol || '#4a7cff';
      S2.overs.push(c2 => { c2.save(); c2.globalCompositeOperation = 'soft-light'; c2.globalAlpha = 0.34; c2.fillStyle = gcol; c2.fillRect(0, 0, 1920, 1080); c2.globalCompositeOperation = 'source-over'; c2.globalAlpha = 1;
        const gr = c2.createLinearGradient(0, 520, 0, 1080); gr.addColorStop(0, 'rgba(168,196,240,0)'); gr.addColorStop(1, 'rgba(168,196,240,0.14)'); c2.fillStyle = gr; c2.fillRect(0, 520, 1920, 560); c2.restore(); }); }
    // the finishing line waits until the one who lost has come down on the floor
    if (lv.endShot) { if (!B.p.onGround) { if (B.p.vy < 4) B.p.vy = 4; if (S2.sub && S2.sub === lv.pendLine) { st.line = S2.sub; S2.sub = null; } } else if (st.line) { S2.sub = st.line; st.line = null; } }
  }; };
  const endFrame = (A, B, lv) => { const G = SW.game, V = SW.versus, pw = V.zone ? V.zone.pw : 608; let side = B.p.x >= A.p.x ? 1 : -1;
    if (Math.abs(B.p.x - A.p.x) > 52) { if (B.p.x - side * 44 < 80 || B.p.x - side * 44 > pw - 80) side = -side; A.p.x = B.p.x - side * 44; if (A.p.vx != null) A.p.vx = 0; }
    A.p.face = B.p.x >= A.p.x ? 1 : -1;   // the winner always turned to the one on the floor
    const feet = Math.max(A.p.y, B.p.y) - G.cam.y; lv.z = 2.2; lv.cx = (A.p.x + B.p.x) / 2 - G.cam.x; lv.cy = feet - 0.27 * 270 / lv.z; };
  const centreAt = n0 => (S2, A, B) => { const lv = S2.live.lv, V = SW.versus, pw = V.zone ? V.zone.pw : 608;
    // the finishing line: a close two-shot, the winner standing over the one who fell (he steps in on the cut), feet clear of the subtitles
    if (lv.endShot === true) { endFrame(A, B, lv); return; }
    if (lv.endShot) return;
    if (lv.end) { const side = B.p.x >= A.p.x ? 1 : -1, tg = SW.game.cam.x + 240 + side * 60, dd = tg - B.p.x; if (Math.abs(dd) > 8) B.p.x += Math.max(-2.5, Math.min(2.5, dd * 0.08)); return; }
    if ((lv.n || 0) < n0) return;
    if (A.p.state === 'ult' || B.p.state === 'ult') return; const side = B.p.x >= A.p.x ? 1 : -1, d = pw / 2 - side * 70 - B.p.x; if (Math.abs(d) > 16) { const st = Math.sign(d) * Math.min(1.4, Math.abs(d) / 20 + 0.4); A.p.x += st; B.p.x += st; } };
  const capUlt = (S2, A, B) => { const UG = SW.ultGrand; if (!UG || !UG.zoomAt) return; [A, B].forEach(f => { const u = f.p && f.p.ugrand; if (!u || u._cap) return; u._cap = 1; const pl = u.pl, base = pl.apex || null, bare = Object.assign(Object.create(pl), { apex: null });
    // one steady medium shot for the whole ultimate (no pull-out to 1x, no cutting in and out): both fighters, close
    const zoom = function (st, p) { let z = base && base.zoom ? base.zoom.call(base, st, p) : null; if (!z) z = UG.zoomAt(bare, st); z = z || { z: 1, bars: 0 }; const d = Math.abs(A.p.x - B.p.x); const lo = Math.max(A.p.y, B.p.y), dy = lo - (A.p.y + B.p.y) / 2 - 30;   // the floor stays in shot when one of them is thrown up
      return Object.assign({}, z, { on: 'mid', dx: 0, dy, z: Math.max(1.5, Math.min(1.8, 440 / (d + 120))) }); };
    u.pl = Object.assign(Object.create(pl), { apex: Object.assign(base ? Object.create(base) : {}, { zoom }) }); }); };
  // ultimates with a camera of their own (Sen's single stroke): between its close-ups the film holds a medium shot, never 1x
  const ultCam = ZU => (S2, A, B) => { const live = S2.live, lv = live && live.lv; if (!lv) return;
    { const u = [A, B].some(q => q.p && q.p.state === 'ult'); if (lv._wasU && !u && !lv.endShot && lv.z < ZU) { lv.z = ZU; lv.cx = (A.p.x + B.p.x) / 2 - SW.game.cam.x; } lv._wasU = u; }   // no pull-out after an ultimate either
    // the ending's ultimate is the knockout: once the winner's ultimate has begun, the loser has nothing left to survive it with
    // (the bonus health that keeps a filmed duel going would otherwise outlast it, and the duel would end on no line)
    if (lv.noFloor && !lv._ko1) { lv._ko1 = 1; const ls = lv.noFloor; ls.state.hp = Math.min(ls.state.hp, 1); }
    if (live._uc) return; live._uc = 1; const d0 = live.draw, SS = SW.senStroke;
    // Sen's splash band, drawn whole over the film's medium shot (not cropped with the picture)
    S2.overs.push(c2 => { if (!lv._splash) return; lv._splash = 0; const dc = SW._film11Cutin; if (!dc) return; c2.save(); c2.setTransform(c2.canvas.width / 480, 0, 0, c2.canvas.height / 270, 0, 0); c2.imageSmoothingEnabled = false; try { dc(c2); } catch (e) { } c2.restore(); });
    live.draw = function () {
      if (lv.endShot) { if (lv.endShot === true) endFrame(A, B, lv); return d0.apply(this, arguments); }
      const uf = [A, B].find(q => q.p && q.p.state === 'ult'), V = SW.versus; if (!uf) { if (lv.z < ZLO) lv.z = ZLO; return d0.apply(this, arguments); }
      const fight = V.phase === 'fight';
      // a grand ultimate is filmed close the whole way by the game (capUlt): its splash band goes back on top of the close shot
      if (fight && uf.p.ugrand && SW.ultGrand && SW.ultGrand.on) { const vd = V.draw; V.draw = function (ctx) { const r = vd.apply(this, arguments); try { if (SW.drawCutin) SW.drawCutin(ctx); } catch (e) { } return r; }; try { return d0.apply(this, arguments); } finally { V.draw = vd; } }
      // otherwise (Sen's stroke between its own close-ups, or what is left of an ultimate after the knockout) the film holds a medium shot
      const gz = fight && uf.hero === 'sen' && uf.p.senStroke && SS && SS.on && SS.zoomAt ? Math.max(1, SS.zoomAt(uf.p.st).z || 1) : 1; if (gz >= ZU) return d0.apply(this, arguments);
      const dc = SW.drawCutin; SW._film11Cutin = dc; if (dc) { SW.drawCutin = function () { }; lv._splash = 1; }
      const G = SW.game, m = (gz - 1) / (ZU - 1), mx = (A.p.x + B.p.x) / 2 - G.cam.x, my = Math.max(A.p.y, B.p.y) - G.cam.y - 52;
      lv.endShot = 'ult'; lv.z = ZU / gz; lv.cx = mx + (240 - mx) * m; lv.cy = my + (135 - my) * m;
      try { return d0.apply(this, arguments); } finally { lv.endShot = false; if (dc) SW.drawCutin = dc; }
    }; };
  // the second form in a real duel: the violet aura and the dark point of the dialogue scenes go with him
  const its2Look = (S2, A, B) => { [A, B].forEach(f => { if (f.hero !== 'itsuki2' || !f.p || f.p._film2) return; f.p._film2 = 1; const p = f.p, d0 = p.draw;
    p.draw = function (ctx, cam) { if (!this.dead) { const x = R(this.x - cam.x), y = R(this.y - cam.y), t = S2.t; art.glow(ctx, x, y - 30, 40, SING, 0.3 + 0.06 * Math.sin(t * 0.1)); for (let i = 0; i < 6; i++) { const ph = (t * 0.5 + i * 23) % 60; ctx.globalAlpha = 1 - ph / 60; ctx.fillStyle = i % 2 ? SING : '#f0d6ff'; ctx.fillRect(x - 16 + ((i * 37) % 32), y - 6 - R(ph * 0.9), 1, 2); } ctx.globalAlpha = 1; }
      const r = d0.apply(this, arguments);
      if (!this.dead && this.state !== 'ult') { const x = R(this.x - cam.x), y = R(this.y - cam.y - 54), t = S2.t; art.glow(ctx, x, y, 16, SING, 0.45); for (let k = 0; k < 18; k++) { const an = t * 0.12 + k * PI / 9; ctx.fillStyle = k % 3 ? SING : '#f0d6ff'; ctx.fillRect(R(x + Math.cos(an) * 8), R(y + Math.sin(an) * 3), 1, 1); } ctx.fillStyle = '#05010c'; ctx.fillRect(x - 2, y - 3, 5, 6); ctx.fillRect(x - 3, y - 2, 7, 4); ctx.fillStyle = '#f0d6ff'; ctx.fillRect(x - 3, y - 3, 1, 1); }
      return r; }; }); };
  // a beat of slow motion with a word over it, on the first clean hit after time t
  const beats = list => { const done = {}; let hp = null; return (S2, A, B) => {
    const lv = S2.live.lv, now = [A.state.hp, B.state.hp]; if (!hp) hp = now; const drop = Math.max(hp[0] - now[0], hp[1] - now[1]); hp = now; if (lv.end) return;
    // only when both of them are well inside the picture (the word belongs to a blow we can see)
    const G = SW.game, cw = 480 / lv.z, px = Math.max(0, Math.min(480 - cw, lv.cx - cw / 2)), inb = f => { const x = f.p.x - G.cam.x; return x > px + 24 && x < px + cw - 24; };
    if (A.p.state === 'ult' || B.p.state === 'ult' || !inb(A) || !inb(B)) return;
    list.forEach((b, i) => { if (done[i] || (lv.n || 0) < b.t || drop < 8) return; done[i] = 1; lv.slow = 3; S2.speedLines(true, b.col); soft(S2, b.col, 18, 0.22); lv.shake = 6;
      if (b.text) { const sub = { who: b.who, name: MV.nameOf(b.who), col: MV.colOf(b.who), text: b.text, n: 99, sys: false, a: 0 }; S2.sub = sub; S2.fork(function* () { yield b.n + 40; if (S2.sub === sub) S2.sub = null; }); }
      S2.fork(function* () { yield b.n; if (!lv.end) lv.slow = 0; S2.speedLines(false); }); });
  }; };
  // ================================================================ COLD OPEN: before dawn on the rim
  MV.scene('e14_a_rim', function* (S) {
    const set = MV.P('crater_ship'); S.open(set, { fade: 50 }); floor(S); predawn(S); S.tintCol = DARK; S.tintA = 0.2; S.music('calm'); const g = set.ground; cuts(S); cold(S, 0.3);
    S.props([['crate', 6, { n: 2, z: -2 }], ['scrap', 30, { z: -3, w: 34, h: 16 }], ['barrel', 218, { z: -2, col: 'steel' }], ['crate', 236, { z: -3, n: 1 }],
      ['banner', 272, { sym: 'sky', col: 'sky', z: -3, h: 62, len: 30 }], ['banner', 288, { sym: 'surface', col: 'earth', z: -3, h: 66, len: 32 }], ['banner', 304, { sym: 'deep', col: 'deep', z: -3, h: 60, len: 30 }],
      ['rock', 250, { z: -3, w: 12, h: 8 }], ['rubble', 470, { z: -3, w: 22 }], ['lantern', 96, { z: -2, h: 22, col: 'gold' }], ['crate', 470, { z: -2, n: 1, mark: 'X' }],
      ['rack', 330, { z: -3, w: 22, weapons: ['sword', 'spear', 'staff'] }], ['cable', 268, { z: -4, w: 44, h: 60, h2: 64, sag: 6 }]]);
    S.prop('campfire', 178, { w: 10, z: 1, smoke: true });
    // seats by the fire: the ones who sit, sit on something
    S.props([['crate', 206, { z: -0.5, w: 14, h: 6 }], ['crate', 149, { z: -0.5, w: 14, h: 6 }], ['rock', 259, { z: -0.5, w: 14, h: 6, v: 3 }]]);
    const A = {}; const put = (id, x, face, pose, o) => (A[id] = S.add(id, Object.assign({ x, y: g, flat: true, face, pose, noAim: true }, o || {})));
    put('brakk', 16, 1, 'cross'); put('isolde', 40, 1, 'idle'); put('brann', 70, 1, 'sleep'); put('rook', 122, 1, 'sleep');
    put('hollis', 152, 1, 'sit'); put('pyra', 205, -1, 'sit'); put('nami', 234, -1, 'idle'); put('sen', 262, 1, 'sit');
    put('aldric', 322, 1, 'idle'); put('nyra', 346, 1, 'idle'); put('sora', 296, 1, 'idle'); put('ferra', 372, -1, 'idle'); put('kael', 412, 1, 'lookup'); put('fenn', 446, 1, 'kneel');
    S.bedroll(70, { col: '#5a4a6a', a: A.brann }); S.bedroll(122, { col: '#7a5a3a', zz: true, a: A.rook });
    // from the ship down to the camp under it
    S.camSet(240, 74, 1.25); S.camTo(240, 152, 1.3, 170, 'io'); S.place('陨坑 · 坑沿', '黎明之前'); yield 190;
    // by the fire: Hollis keeps the ledger
    S.cut([A.hollis, A.pyra], { zmax: 3.0, margin: 30 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.04, 300, 'lin');
    // the page itself, by firelight: thirteen names, thirteen lines through them, and room for one more
    const pg = { a: 0 }; S.tops.push(c => { if (pg.a <= 0.01) return; const w = c.canvas.width, h = c.canvas.height, k = w / 480, x0 = Math.round(w * 0.3), y0 = Math.round(h * 0.12), pw = Math.round(w * 0.4), ph = Math.round(h * 0.6);
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = pg.a; c.fillStyle = 'rgba(8,4,2,0.6)'; c.fillRect(0, 0, w, h); c.fillStyle = '#3a2414'; c.fillRect(x0 - 4 * k, y0 - 4 * k, pw + 8 * k, ph + 8 * k); c.fillStyle = '#e8dcbc'; c.fillRect(x0, y0, pw, ph);
      c.fillStyle = 'rgba(255,170,80,0.18)'; c.fillRect(x0, y0 + ph * 0.6, pw, ph * 0.4);
      // the names, legible: the thirteen beaten and run, each struck through in red; the fourteenth line still empty
      MV.txt(c, '王冠之舰 · 十四人', x0 + pw / 2, y0 + 44, 44, '#3a2414', { stroke: 0, ls: 8 }); c.fillStyle = '#6a4a2a'; c.fillRect(x0 + 30, y0 + 66, pw - 60, 3);
      const NMS = ['noct', 'slick', 'mika', 'hex', 'mira', 'orin', 'apis', 'opal', 'vega', 'lux', 'ryo', 'tessa', 'corvin'];
      for (let i = 0; i < 14; i++) { const col = i < 7 ? 0 : 1, row = i % 7, x = x0 + 50 + col * (pw / 2 - 10), y = y0 + 110 + row * 74;
        if (i < 13) { const nm = (MV.nameOf && MV.nameOf(NMS[i])) || NMS[i]; MV.txt(c, nm, x, y, 50, '#2a1a0c', { stroke: 0, align: 'left', ls: 4 }); c.fillStyle = 'rgba(176,32,32,0.85)'; c.fillRect(x - 8, y + 4, Math.min(pw / 2 - 40, 56 * nm.length + 16), 3); }
        else { c.fillStyle = '#8a7a60'; c.fillRect(x, y + 14, pw / 2 - 80, 2); } }
      c.restore(); });
    S.fork(function* () { yield 20; S.tween(pg, { a: 1 }, 16, 'lin'); yield 170; S.tween(pg, { a: 0 }, 16, 'lin'); });
    yield* say(S, 'hollis', '十三个战士，十三笔。全划掉了。', { pose: 'sit', keep: true, cps: 9, push: 0, hold: 30 });
    S.shot(A.pyra, 3.8, 0, -4); S.pose(A.pyra, 'talk2');
    yield* say(S, 'pyra', '你昨晚说，这本不记了。', { pose: 'sit', keep: true, cps: 9, push: 0 });
    S.shot(A.hollis, 3.8, 0, 4);
    yield* say(S, 'hollis', '过了半夜，是今天了。', { pose: 'sit', keep: true, cps: 9, push: 0 });
    S.shot(A.hollis, 3.6, 0, 4);
    yield* say(S, 'hollis', '……还差一笔。', { pose: 'sit', keep: true, cps: 7, hold: 20 });
    // the one he means: at the edge, looking up at the ship; Ferra walks over to him
    S.cut([A.ferra, A.kael], { zmax: 2.6, margin: 40 }); S.camTo(S.cam.x + 6, S.cam.y, S.cam.z * 1.03, 200, 'lin');
    yield* S.walk(A.ferra, 386, 0.6, 'walk'); S.pose(A.ferra, 'idle'); A.ferra.face = 1; yield 10;
    S.cut([A.ferra, A.kael], { zmax: 3.0, margin: 30 });
    yield* say(S, 'ferra', '火花，去睡。', { pose: 'cross', keep: true, cps: 9 });
    S.shot(A.kael, 3.6, 0, -4);
    yield* say(S, 'kael', '沙丘那回，他就出了一招。', { pose: 'lookup', keep: true, cps: 9 });
    yield* say(S, 'kael', '一招。我数过。', { pose: 'lookup', keep: true, cps: 8, hold: 10 });
    S.cut([A.ferra, A.kael], { zmax: 3.0, margin: 30 }); A.kael.face = -1; S.pose(A.kael, 'idle');
    yield* say(S, 'ferra', '摔扁的铁，敲敲还能用。', { pose: 'cross', keep: true, cps: 9 });
    yield* say(S, 'kael', '那就敲。', { pose: 'cross', cps: 8, hold: 10 });
    // the ship hums: violet light along its underside; everybody looks up; the sleepers wake
    S.music('dread'); S.sfx('tele'); S.tint('#2a0a4a', 0.32, 60); S.shake(2, 120);
    S.raw(240, 82, 1.35); S.camTo(240, 76, 1.4, 120, 'lin'); yield 70;
    S.camSet(240, 140, 1); Object.keys(A).forEach((k, i) => S.fork(function* () { yield (i * 5) % 30; const a = A[k]; if (a.pose === 'sleep') return; if (a.pose === 'sit') { S.pose(a, 'rise', 1); yield 10; } S.pose(a, 'lookup'); }));
    yield 50;
    S.cut([A.rook], { zmax: 3.4, margin: 30 }); solo(S, [A.rook]); S.pose(A.rook, 'kneeldown'); A.rook.face = 1; S.emote(A.rook, '!', 50); S.sfx('blip'); yield 14;
    yield* say(S, 'rook', '几个？！我们几个？！', { pose: 'kneeldown', keep: true, cps: 15, hold: -10, push: 0 });
    S.shot(A.fenn, 3.4, 0, -6); solo(S, [A.fenn]);
    yield* say(S, 'fenn', '就一个。', { pose: 'kneel', keep: true, cps: 6, hold: 10 });
    // a violet streak comes down beyond the rim; the flash; the banners stand straight out in the wind of it
    S.camSet(240, 140, 1); S.sfx('dash'); const tr = { k: 0 };
    S.addDraw((c, cx, cy) => { if (tr.k <= 0 || tr.k >= 1.2) return; const x0 = 520, y0 = 70, x1 = 520, y1 = g - 6, k = Math.min(1, tr.k); c.globalAlpha = Math.min(1, (1.2 - tr.k) * 4); for (let i = 0; i < 30; i++) { const p = i / 30 * k; c.fillStyle = i % 3 ? VIO : '#ffffff'; c.fillRect(R(x0 - 40 + (x1 - x0 + 40) * p - cx), R(y0 + (y1 - y0) * p - cy), 3, 6); } c.globalAlpha = 1; }, -40);
    S.tween(tr, { k: 1.2 }, 26, 'in'); yield 22; S.sfx('explode'); S.shake(8, 30); soft(S, '#efe2ff', 20, 0.45); fx.ring(480, g - 10, VIO, 6, 120, 26); fx.ring(480, g - 10, '#ffffff', 4, 70, 18); for (let k = 0; k < 6; k++) fx.dust(470, g, 4, -1);
    yield 50; S.pose(A.kael, 'idle'); A.kael.face = 1;
    S.shot(A.kael, 3.6, 0, 6); solo(S, [A.kael]); S.camTo(S.cam.x, S.cam.y, 3.8, 120, 'lin'); yield 20;
    yield* say(S, 'kael', '……来得正好。', { pose: 'guard', keep: true, cps: 7, hold: 20, push: 0 });
    yield* S.close(30);
  });

  MV.scene('e14_a2_title', function* (S) {
    // the title over the ship and the crater, large (not a small card on black)
    const set = MV.P('crater_ship'); S.open(set, { fade: 20 }); S.bars = 1; S.music('itsuki'); S.camSet(240, 120, 1.05); S.camTo(240, 128, 1.14, 260, 'lin'); cold(S, 0.3);
    yield* S.card([{ text: '碎裂世界 · 空洞王冠', size: 40, col: '#e4dcff', ls: 14, y: 330 }, { text: '第十四集', size: 56, col: '#ffe27a', ls: 18, y: 430 }, { text: '一 树', size: 170, col: '#ffffff', ls: 36, y: 590 }, { text: 'EPISODE 14 · ITSUKI', size: 30, col: '#d8c8ff', ls: 8, y: 740 }], 240, { dim: 0.5, fin: 18, fout: 30 });
    yield* S.close(14);
  });

  // ================================================================ THE OFFER: a way home for two layers out of three
  MV.scene('e14_b_offer', function* (S) {
    const set = MV.P('crater_ship'); S.open(set, { fade: 30 }); floor(S); S.tintCol = DARK; S.tintA = 0.12; S.music('itsuki'); const g = set.ground; cuts(S); cold(S, 0.32);
    dressFloor(S, { noBanners: true }); S.props([['banner', 470, { sym: 'deep', col: 'deep', z: -4, h: 54, len: 26, w: 12 }]]);
    // the muster faces him: Deepline in front, the Sky and the Surface behind them
    const A = {}; const put = (id, x, row) => { const r = ROWS[row]; return (A[id] = S.add(id, { x, y: g - r.dy, flat: true, face: 1, z: r.z, scale: r.sc, row, noAim: true, t: (x * 7) % 40 })); };
    put('rook', 92, 0); put('nami', 118, 0); put('sen', 146, 0); put('ferra', 172, 0); put('kael', 198, 0);
    put('pyra', 58, 1); put('hollis', 84, 1); put('brakk', 110, 1); put('nyra', 136, 1); put('aldric', 162, 1);
    put('brann', 72, 2); put('fenn', 98, 2); put('isolde', 124, 2); put('sora', 150, 2);
    const it = S.add('itsuki', { x: 520, y: g, flat: true, face: -1, z: 2, noAim: true, noTidy: true }), air = { a: 0 }; pressure(S, it, air);
    // the front row watches the dust; then he walks out of it, alone
    S.go(it, 300, 0.55, 'walk', 'idle');
    S.cut([A.sen, A.ferra, A.kael], { zmax: 2.4, margin: 30 }); S.camTo(S.cam.x + 10, S.cam.y, S.cam.z * 1.04, 150, 'lin'); S.place('陨坑底', '一树'); yield 60;
    S.pose(A.kael, 'guard'); yield 30; S.emote(A.rook, '!', 40); yield 60;
    { const x0 = it.x; S.raw(x0 - 26, 194, 2.4); S.camTo(330 - 26, 194, 2.4, Math.round((x0 - 330) / 0.55), 'lin'); }
    while (it.x > 331) yield 1;
    S.raw(250, 150, 1.25); S.camTo(258, 150, 1.3, 140, 'lin'); yield* S.walk(it, 300, 0.55, 'walk'); S.pose(it, 'idle'); it.face = -1; S.tween(air, { a: 1 }, 60, 'lin'); it.noTidy = false; yield 20;
    S.shot(it, 3.2, 0, -6); solo(S, [it]);
    yield* say(S, 'itsuki', '君主教过我一件事。', { pose: 'cross', keep: true, cps: 8, hold: 10 });
    S.shot(it, 4.4, 0, -4); solo(S, [it]); S.pose(it, 'offer');
    yield* say(S, 'itsuki', '三层的人，彼此看不顺眼。给一条路，你们自己就散了。', { pose: 'offer', keep: true, cps: 9 }); S.pose(it, 'cross');
    // the rows behind: the Sky and the Surface, who are being spoken to
    S.raw(112, 196, 2.3); solo(S, [A.pyra, A.hollis, A.brakk, A.nyra, A.aldric, A.brann, A.fenn, A.isolde, A.sora]); S.camTo(122, 196, 2.4, 300, 'lin');
    yield* say(S, 'itsuki', '天空层的，回天上去。地表的，回地上去。', { cps: 9, still: true, push: 0 });
    S.shot(A.kael, 3.4, 0, 6); solo(S, [A.kael, A.ferra]);
    yield* say(S, 'itsuki', '我只要深线的。', { cps: 7, hold: 30, push: 1.04 });
    // nobody answers at first. Hollis has the ledger open on his knee; he shuts it
    S.raw(A.hollis.x + 30, 196, 2.7); solo(S, [A.hollis, A.brakk]); yield 30;
    yield* say(S, 'hollis', '地表跟深线的账，我记了九十六年。', { pose: 'cross', keep: true, cps: 9 });
    // stepping up to the front row: a walk, and the step down toward us at the same pace
    const stepUp = function* (a, x, sp) { const n = Math.max(20, Math.round(Math.abs(a.x - x) / sp)); a.noTidy = true; S.go(a, x, sp, 'walk', 'idle'); S.tween(a, { y: g, scale: 0.92 }, n, 'io'); a.z = 5; a.row = 0; yield n + 4; a.x = x; a.y = g; a.scale = 0.92; S.pose(a, 'idle'); a.face = 1; a.noTidy = false; };
    yield* stepUp(A.hollis, 64, 0.7);
    S.cut([A.hollis, A.rook], { zmax: 2.8, margin: 34 });
    yield* say(S, 'hollis', '这一笔，轮不到你来记。', { pose: 'point', cps: 9, hold: 10 });
    // Brakk, slow as a mountain; Itsuki watches him come
    S.fork(function* () { yield* stepUp(A.brakk, 38, 0.75); });
    S.cut([A.brakk, A.nyra], { zmax: 2.4, margin: 40 }); S.camTo(S.cam.x - 24, S.cam.y, S.cam.z, 40, 'io'); yield 44;
    S.shot(it, 3.4, 0, -6); yield 56;
    yield 8;
    S.cut([A.brakk, A.hollis], { zmax: 3.0, margin: 30 });
    yield* say(S, 'brakk', '山……不挑脚底下站的是谁。', { pose: 'cross', keep: true, cps: 7, hold: 10 });
    // Nyra: the last time somebody tried this, it sang wrong
    S.camSet(110, 168, 1.9); S.camTo(70, 172, 2.0, 140, 'io'); yield* stepUp(A.nyra, 14, 0.95);
    S.shot(A.nyra, 3.2, 0, 8); solo(S, [A.nyra]);
    yield* say(S, 'nyra', '上回有人借他的脸，在天上下毒。', { pose: 'cross', keep: true, cps: 9 });
    S.shot(A.nyra, 4.2, 0, 4); solo(S, [A.nyra]); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.06, 160, 'lin');
    yield* say(S, 'nyra', '那调子唱错了。我们听得出来。', { pose: 'talk2', keep: true, cps: 9, hold: 10 }); S.pose(A.nyra, 'cross');
    // Aldric walks through to the front and stands beside Kael, nearer the enemy than he is
    S.cut([A.aldric, A.kael, it], { zmax: 2.2, margin: 30 }); A.aldric.noTidy = true; S.go(A.aldric, 228, 0.7, 'walk', 'idle'); S.tween(A.aldric, { y: g, scale: 0.92 }, 70, 'io'); A.aldric.z = 6; A.aldric.row = 0; yield 96; A.aldric.face = 1; A.aldric.noTidy = false;
    S.cut([A.aldric, A.kael], { zmax: 3.0, margin: 30 });
    yield* say(S, 'aldric', '我的誓，没写哪一层。', { pose: 'guard', keep: true, cps: 8, hold: 10 });
    // and the rest of them come up into one line
    S.raw(250, 135, 1); S.camTo(240, 136, 1.04, 160, 'lin');
    [['pyra', 44], ['brann', 132], ['fenn', 104], ['isolde', 158], ['sora', 70]].forEach((p, i) => { const a = A[p[0]]; a.noTidy = true; S.fork(function* () { yield i * 8; S.tween(a, { y: g - 8, scale: 0.8 }, 60, 'io'); a.z = 1; a.row = 1; yield* S.walk(a, p[1], 0.7, 'walk'); a.face = 1; S.pose(a, 'guard'); a.noTidy = false; }); });
    yield 110;
    // the turn: close on him
    S.shot(it, 4.0, 0, -4); solo(S, [it]); S.camTo(S.cam.x, S.cam.y, 4.2, 200, 'lin'); yield 30;
    yield* say(S, 'itsuki', '……没人走。', { pose: 'cross', keep: true, cps: 6, hold: 30, push: 0 });
    // the wheel lights, one element after another
    S.cut([A.aldric, A.kael, it], { zmax: 2.4, margin: 34 }); S.pose(it, 'idle'); const w = wheel(S, it); yield* w.light(14); S.music('boss');
    yield* say(S, 'itsuki', '好。那就一起数。', { pose: 'guard', keep: true, cps: 8, hold: 6 });
    S.shot(A.kael, 3.4, 0, 6); S.pose(A.kael, 'guard');
    yield* say(S, 'kael', '数清楚点。别漏了谁。', { pose: 'guard', keep: true, cps: 10, hold: 0 });
    // half of them go over his head to the far side: the ring closes round him, and he does not turn
    S.raw(250, 135, 1); S.camTo(240, 136, 1.03, 120, 'lin');
    const OVER = [['nami', 304], ['sen', 332], ['brann', 362], ['isolde', 392], ['rook', 420], ['fenn', 346]];
    OVER.forEach((p, i) => { const a = A[p[0]]; a.noTidy = true; S.fork(function* () { yield i * 7; S.tween(a, { scale: 0.92 }, 30, 'io'); a.z = 5; S.jumpTo(a, p[1], g, 60 + (i % 3) * 10, 34, 'guard'); S.sfx('dash'); yield 36; a.face = -1; S.sfx('land'); fx.dust(a.x, g, 2, 1); }); });
    S.go(it, IX, 0.5, 'walk', 'cross');
    yield 100; S.shot(it, 3.0, 0); S.pose(it, 'cross'); yield 60;
  });

  // ================================================================ THE COUNT: one at a time, then all of them, one move
  MV.scene('e14_c_wave', function* (S) {
    const set = MV.P('crater_ship'); S.use(set); S.bars = 1; floor(S); S.tintCol = DARK; S.tintA = 0.1; S.music('boss'); const g = set.ground; cuts(S); cold(S); dressFloor(S);
    const T = itsukiSet(S, g, { pose: 'guard' }), H = T.H, kael = T.kael, all = T.all, it = T.it, w = T.w, sideOf = T.sideOf;
    S.camSet(250, 135, 1); S.camTo(240, 136, 1.04, 100, 'lin'); yield 50;
    // one: Brann, straight in, fury
    view(S, IX - 150, 1.74); yield 10;
    yield* T.rush(H.brann, { dx: 40, pose: 'a3', orb: 0, fx: (x, y, sd) => { fx.slash(x, y, sd, 3, col('brann'), 44); fx.ring(x, y, '#ffffff', 2, 24, 8); } });
    yield 24; S.cut([it, H.brann], { zmax: 2.2, margin: 34 }); count(S, '一。'); yield 54;
    // two: Isolde, over the top, ice
    view(S, IX - 40, 1.74);
    yield* T.rush(H.isolde, { up: 36, dx: 34, pose: 'air', orb: 4, fx: (x, y, sd, h) => { fx.slash(x, y, sd, 2, col('isolde'), 40); fx.spark(x, y, '#ffffff', 10, 3); } });
    yield 24; S.shot(kael, 3.4, 0); S.pose(kael, 'angry'); count(S, '二。'); yield 54; S.pose(kael, 'guard');
    // three: Fenn, from the back row, the hunter's thunder
    view(S, IX - 40, 1.74); H.fenn.z = 6;
    yield* T.rush(H.fenn, { up: 44, dx: 38, pose: 'air', orb: 2, fx: (x, y, sd, h) => S.bolt(h.x, h.y - 20, x, y, col('fenn')) });
    yield 24; S.cut([it, H.fenn], { zmax: 2.2, margin: 34 }); count(S, '三。'); yield 54; H.fenn.z = 1;
    // four: Rook, all of him, one after another, straight through
    { const rook = H.rook, c = col('rook');
      S.cut([it, rook], { zmax: 2.1, margin: 56 });
      panel(S, 'rook', 60, { side: 'r', col: c, y: 400 }); S.pose(rook, 'charge'); S.aura(rook, c, 50); S.sfx('charge'); yield 50;
      const PASS = [[0, 'dash', 1], [34, 'air', 2], [60, 'air', 3], [12, 'a2', 1], [46, 'air', 2]];
      for (let i = 0; i < PASS.length; i++) { const p = PASS[i], k = S.add('rook', { x: IX + 96, y: g - p[0], flat: true, face: -1, scale: 0.9, z: 4, alpha: 0.85, glow: c, pose: p[1], pf: p[1] === 'dash' ? -1 : 1, shadow: false, noAim: true, noTidy: true });
        S.sfx('dash'); S.tween(k, { x: IX - 44 }, 11, 'lin'); S.fork(function* () { yield 5; fx.slash(IX + 6, g - p[0] - 20, -1, p[2], c, 36); fx.spark(IX + 14, g - p[0] - 20, '#ffffff', 5, 2); S.sfx('swing'); yield 6; S.tween(k, { alpha: 0 }, 7, 'lin'); yield 8; S.remove(k); }); yield 7; }
      S.speed = 0.5; S.speedLines(true, c); S.jumpTo(rook, IX + 36, g, 20, 12, 'launcher'); yield 13; S.pose(rook, 'launcher', 1); rook.face = -1; fx.slash(IX + 18, g - 22, -1, 3, c, 44);
      S.impact(3); S.blast(IX + 10, g - 28, c, 80, true); smoke(S, IX, g, c, 50); rook.z = 9; yield 10; S.speed = 1; S.speedLines(false); yield 24; S.pose(rook, 'idle'); rook.face = -1;
      yield* say(S, 'rook', MV.finishLine('rook', 1), { pose: 'point', cps: 14, push: 0 });            // "A thousand Rooks, one win."
      yield 10; T.meet(1, rook.x - 9, g - 24); yield 6; rook.flash = 5; S.pose(rook, 'hurt'); yield 8; T.back(rook, 30, 28); yield 34; rook.z = 5;
      S.cut([it, rook], { zmax: 2.4, margin: 34 });
      yield* say(S, 'itsuki', '四。分身不算。', { pose: 'cross', keep: true, cps: 8, hold: -6 }); }
    // everyone at once
    S.pose(kael, 'angry'); S.cut([kael, it], { zmax: 2.9, margin: 30 }); yield 16;
    yield* say(S, 'kael', '别排队了——一起上！', { pose: 'point', cps: 14, hold: -26, push: 0 });
    S.shot(it, 3.2, 0, -4); solo(S, [it]); S.camTo(S.cam.x, S.cam.y, 3.4, 60, 'lin'); panel(S, 'itsuki', 56, { side: 'r', col: '#ff5a5a', y: 380, art: 'hero_itsuki' }); w.spin = 0.08; S.sfx('charge'); yield 58;
    // two waves, the left side first, then the right, in one medium shot with every one of them whole in the picture
    view(S, IX - 171, 1.4); S.camTo(S.cam.x, S.cam.y, 1.46, 90, 'lin'); S.sfx('dash');
    const SLOT = { kael: [30, 0, 'special'], ferra: [50, 0, 'a4'], nyra: [40, 30, 'air'], brakk: [70, 0, 'launcher'], aldric: [60, 22, 'air'], pyra: [24, 40, 'air'], sora: [84, 36, 'air'], hollis: [92, 0, 'cast'],
      nami: [30, 0, 'a3'], sen: [46, 28, 'air'], brann: [62, 0, 'a1'], isolde: [70, 38, 'air'], rook: [24, 40, 'air'], fenn: [86, 0, 'sweep'] };
    const W1 = all.filter(h => sideOf(h) > 0), W2 = all.filter(h => sideOf(h) < 0);
    const charge = (h, i, d) => S.fork(function* () {
      const sl = SLOT[h.id], sd = sideOf(h), tx = IX - sd * sl[0], ty = h.gy0 - sl[1], c = col(h.id); h.noTidy = true; yield d + i * 4; h.face = sd;
      if (h.row > 0) { h.z = 4; S.tween(h, { scale: 0.92 }, 14, 'lin'); }
      if (sl[1]) { S.jumpTo(h, tx, ty, 16, 18, sl[2]); yield 18; S.tween(h, { y: ty + 6 }, 30, 'lin'); } else { S.pose(h, 'dash'); const x0 = h.x; for (let k = 1; k <= 14; k++) { h.x = x0 + (tx - x0) * k / 14; yield 1; } }
      S.pose(h, sl[2], 1); h.face = sd; const px = IX - sd * 24, py = ty - 20;
      if (i % 4 === 0) fx.slash(px, py, sd, 1, c, 34); else if (i % 4 === 1) fx.bolt(h.x + sd * 8, py, px, py, c); else if (i % 4 === 2) { fx.ring(px, py, c, 3, 22, 10); fx.spark(px, py, c, 8, 3); } else fx.slash(px, py, sd, 3, c, 40);
      fx.spark(px, py, '#ffffff', 5, 2); S.sfx(i % 2 ? 'swing' : 'block');
    });
    // quick tight cuts on the blows landing on each side, then back out to the whole ring
    W1.forEach((h, i) => charge(h, i, 0)); yield 20; S.raw(IX - 30, g - 30, 3.0); yield 12; S.shake(3, 10); S.raw(IX - 60, g - 40, 2.0); yield 8;
    W2.forEach((h, i) => charge(h, i, 0)); yield 22; S.raw(IX + 30, g - 30, 3.0); yield 12; S.shake(3, 10); S.raw(IX, g - 46, 1.5); yield 8;
    S.speed = 0.35; S.speedLines(true, '#ffffff'); w.spin = 0.3; S.tween(w, { r: 40 }, 12, 'out'); S.sfx('charge'); yield 8;
    S.raw(IX, g - 40, 2.0); yield 10; S.pose(it, 'command'); yield 9; S.speedLines(false); S.music('cut');
    // one move: each of them comes down in a place of their own
    S.impact(2); WCOL.forEach((c, i) => fx.ring(IX, g - 24, c, 6, 50 + i * 22, 26 + i * 3)); S.blast(IX, g - 24, '#d8c8ff', 90, false); soft(S, '#efe2ff', 14, 0.3); S.shake(14, 50); S.sfx('explode'); S.sfx('heavy');
    S.fork(function* () { yield 12; S.raw(250, 135, 1); });
    all.forEach((h, i) => { if (h === kael) return; const L = LAND[h.id], r = ROWS[L[1]], sd = sideOf(h); h.home = L[0]; h.land = L; h.row = L[1]; S.jumpTo(h, L[0], g - r.dy, 26 + (i % 4) * 9, 34 + (i % 5) * 4, L[2]); S.pose(h, 'fall'); h.face = sd; S.tween(h, { scale: r.sc }, 30, 'lin'); h.z = r.z; });
    S.jumpTo(kael, KX, g, 4, 30, 'brace'); S.pose(kael, 'brace'); kael.face = 1; S.fork(function* () { for (let i = 0; i < 6; i++) { fx.dust(kael.x + 6, g, 2, 1); yield 5; } });
    yield 22; S.speed = 1; yield 40; S.pose(it, 'cross'); S.tween(w, { r: 26 }, 30, 'io'); w.spin = 0.02; S.music('silence');
    all.forEach(h => { h.face = sideOf(h); h.noTidy = false; }); S.pose(kael, 'kneel'); S.sfx('land'); fx.dust(kael.x, g, 3, -1);
    yield 40; view(S, 172, 1.7); S.camTo(S.cam.x + 6, S.cam.y, S.cam.z * 1.03, 200, 'lin'); yield 20;
    yield* say(S, 'itsuki', MV.finishLine('itsuki', 1), { pose: 'cross', keep: true, cps: 8, push: 0, hold: 10 });   // "Fire, wind, thunder, earth, water. And then nothing."
  });

  // ================================================================ THE LOW POINT, AND THE HANDS
  MV.scene('e14_d_rise', function* (S) {
    const set = MV.P('crater_ship'); S.use(set); S.bars = 1; floor(S); S.tintCol = DARK; S.tintA = 0.16; S.music('silence'); const g = set.ground; cuts(S); cold(S, 0.3); dressFloor(S);
    const T = itsukiSet(S, g, { pose: 'guard' }), H = T.H, kael = T.kael, it = T.it; downed(S, T.H, g);
    view(S, 120, 1.9); S.camTo(S.cam.x + 6, S.cam.y, S.cam.z * 1.03, 300, 'lin'); yield 30;
    S.shot(it, 3.0, 0);
    yield* say(S, 'itsuki', '沙丘上，一招。', { pose: 'cross', keep: true, cps: 7, hold: 4 });
    yield* say(S, 'itsuki', '今天，还是一招。', { pose: 'cross', keep: true, cps: 7, hold: 10 });
    S.shot(kael, 4.0, 0, 2); solo(S, [kael]); kael.tremble = 1;
    yield* say(S, 'kael', '……垃圾堆里，躺惯了。', { pose: 'kneeldown', keep: true, cps: 8, push: 1.03 });
    kael.tremble = 0; S.pose(kael, 'kneel');
    // Hollis is up first, and the hand he holds out is for Deepline
    const ho = H.hollis; kael.face = -1; S.cut([ho, kael], { zmax: 3.0, margin: 30 }); solo(S, [ho, kael]);
    S.pose(ho, 'rise', 0); yield 26; S.pose(ho, 'rise', 1); S.sfx('land'); yield 16; S.pose(ho, 'idle'); ho.face = 1; yield 10; S.pose(ho, 'pull'); yield 20;
    S.shot(ho, 3.6, 0, 8); solo(S, [ho, kael]);
    yield* say(S, 'hollis', '地表欠深线一回。', { pose: 'pull', keep: true, cps: 8 });
    yield* say(S, 'hollis', '……记账上。', { pose: 'pull', keep: true, cps: 7, hold: 10 });
    // Kael's hand closes on the old man's forearm; up in one haul; a first step on his own
    S.shot(kael, 4.2, 0, -4); solo(S, [ho, kael]); kael.face = -1; yield* MV.ep14.hand(S, kael); S.pose(kael, 'reach'); S.sfx('block'); yield 18;
    S.cut([ho, kael], { zmax: 3.0, margin: 30 }); solo(S, [ho, kael]); S.pose(kael, 'rise', 0); yield 12; S.pose(kael, 'rise', 1); S.sfx('land'); yield 10; S.pose(ho, 'idle'); kael.face = 1; S.go(kael, kael.x + 10, 0.6, 'walk', 'guard'); yield 22;
    // and so on, along the floor: every one of them pulled up by somebody from another layer
    S.raw(250, 135, 1); S.camTo(240, 136, 1.035, 200, 'lin');
    lift(S, H.brakk, H.nyra, 0); lift(S, H.aldric, H.ferra, 14); lift(S, H.pyra, H.sora, 30);
    lift(S, H.nami, H.isolde, 8); lift(S, H.sen, H.brann, 22); lift(S, H.fenn, H.rook, 36);
    yield 60;
    S.cut([H.brakk, H.nyra], { zmax: 2.8, margin: 30 }); solo(S, [H.brakk, H.nyra, H.aldric]); S.camTo(S.cam.x + 4, S.cam.y, S.cam.z * 1.03, 80, 'lin'); yield 70;
    S.cut([H.sen, H.brann], { zmax: 2.8, margin: 30 }); solo(S, [H.sen, H.brann, H.nami]); S.camTo(S.cam.x - 4, S.cam.y, S.cam.z * 1.03, 80, 'lin'); yield 60;
    // the ring closes again, every one of them back in their place
    S.raw(250, 135, 1); S.camTo(240, 135, 1.035, 170, 'lin');
    LAY.forEach((c, i) => { const h = H[c[0]]; if (h === kael) return; const r = ROWS[c[2]]; S.tween(h, { y: g - r.dy, scale: r.sc }, 50, 'io'); h.z = r.z; h.row = c[2]; h.gy0 = g - r.dy; S.fork(function* () { yield (i * 5) % 20; yield* S.walk(h, c[1], 1.1, 'walk'); h.face = c[1] < IX ? 1 : -1; h.home = c[1]; S.pose(h, 'guard'); }); });
    S.fork(function* () { yield* S.walk(kael, 198, 0.6, 'walk'); kael.face = 1; S.pose(kael, 'guard'); });
    yield 120;
    S.pose(kael, 'angry'); S.shot(kael, 3.3, 0);
    yield* say(S, 'kael', '重数。', { pose: 'angry', keep: true, cps: 7, hold: 16 });
    S.shot(it, 3.2, 0);
    yield* say(S, 'itsuki', '……零。', { pose: 'cross', keep: true, cps: 6, hold: 10 });
    S.pose(it, 'idle'); yield 30; S.pose(it, 'guard'); S.sfx('swing'); fx.dust(IX, g, 3, 1); fx.dust(IX, g, 3, -1); fx.ring(IX, g - 24, '#ffffff', 6, 50, 16); yield 16;
    yield* say(S, 'itsuki', '好。', { pose: 'guard', keep: true, cps: 6, hold: 10, push: 0 });
  });

  // ================================================================ FIVE ELEMENTS, FIVE LIGHTS: the wheel breaks
  MV.scene('e14_e_strikes', function* (S) {
    const set = MV.P('crater_ship'); S.use(set); S.bars = 1; floor(S); S.music('finale_battle'); const g = set.ground; cuts(S); cold(S); dressFloor(S);
    const T = itsukiSet(S, g, { pose: 'guard', itPose: 'guard' }), H = T.H, kael = T.kael, all = T.all, it = T.it, w = T.w, air = T.air;
    // the right-hand side a step further out: Nami's long blade stays clear of him in every shot
    ['nami', 'sen', 'brann', 'isolde', 'rook', 'fenn'].forEach(id => { H[id].x += 20; H[id].home += 20; });
    S.shot(H.nyra, 3, 0, 6);
    yield* say(S, 'nyra', '他每个元素，只有一盏灯。', { pose: 'talk', cps: 10 });
    yield* say(S, 'nyra', '那就一盏一盏，按它自己的调子打。', { pose: 'talk', cps: 10, hold: -6 });
    // each light cracks under a shape of its own element: the light itself only sparks in its colour (no white ring)
    const land = (c, sd, orb, big) => { const p = orb >= 0 ? w.pos(orb) : [IX, g - 24]; fx.spark(p[0], p[1], c, 16, 3.5); fx.spark(p[0], p[1], '#ffffff', 5, 2); if (orb >= 0) w.hp[orb] = 0.5;
      it.flash = 5; S.shake(big ? 10 : 7, 14); S.sfx('heavy'); S.freeze = 8; it.tremble = 2; S.tween(it, { x: IX + sd * 5 }, 8, 'out'); fx.dust(IX, g, 3, sd); };
    const settle = function* (n) { const a = R(n * 0.6); yield a; it.tremble = 0; S.tween(it, { x: IX }, 14, 'io'); yield n - a; };
    const home = h => S.fork(function* () { const sd = h.home < IX ? 1 : -1; S.jumpTo(h, h.home, h.gy0, 14, 18, 'guard'); S.pose(h, 'jump'); h.face = sd; yield 19; h.face = sd; h.z = 5; h.noTidy = false; });
    // the cracked light, close: it flickers on the turning wheel
    const crackShot = function* (orb, n) { let p = w.pos(orb); S.camSet(p[0], p[1] + 10, 3.4); solo(S, [it]); fx.spark(p[0], p[1], WCOL[orb], 8, 1.5); S.sfx('blip', 200);
      for (let k = 0; k < n; k++) { p = w.pos(orb); S.cam.x += (p[0] - S.cam.x) * 0.2; S.cam.z += 0.006; if (k % 12 === 6) fx.spark(p[0], p[1], WCOL[orb], 3, 1); yield 1; } };
    // fire: Pyra, over the line in one leap, and a column of fire goes up under him
    { const h = H.pyra, c = ELEM.pyra, pl = { a: 0, h: 0 }; pillar(S, IX - 20, g, pl);
      pshot(S, h, 'pyra', 64, { side: 'l', col: c }); S.pose(h, 'charge'); S.aura(h, c, 64); S.sfx('charge'); yield 64;
      h.z = 7; h.noTidy = true; view(S, IX - 116, 2.6); S.jumpTo(h, IX - 38, g, 30, 22, 'guard'); S.pose(h, 'jump'); h.face = 1; S.sfx('dash'); yield 22;
      S.pose(h, 'special', 1); h.face = 1; for (let i = 0; i < 6; i++) fx.spark(h.x + (IX - h.x) * i / 6, g - 4, c, 3, 1.5); S.sfx('burst');
      pl.a = 0.55; S.tween(pl, { h: 1 }, 14, 'out'); land(c, 1, 0); S.camTo(S.cam.x + 8, S.cam.y - 18, S.cam.z * 0.94, 70, 'io');
      yield* settle(80); S.tween(pl, { a: 0, h: 1.15 }, 40, 'in'); yield* crackShot(0, 40); home(h); yield 20; }
    // wind: Sora, from off the edge of the picture: we only see the gale arrive; then who sent it
    { const h = H.sora, c = ELEM.sora, wd = { a: 0 };
      view(S, IX - 96, 2.5); solo(S, [it]); S.camTo(S.cam.x + 6, S.cam.y, S.cam.z * 1.03, 120, 'lin'); yield 24;
      S.pose(h, 'cast', 1); h.face = 1; S.sfx('swing'); wind(S, h.x + 10, IX + 70, g, wd); S.tween(wd, { a: 1 }, 8, 'lin'); it.face = -1; yield 30;
      S.fork(function* () { for (let i = 0; i < 6; i++) { fx.slash(IX - 30 + i * 10, g - 14 - (i % 3) * 14, 1, 1 + (i % 3), c, 46); S.sfx('swing'); yield 7; } });
      land(c, 1, 1); yield* settle(70); S.tween(wd, { a: 0 }, 30, 'lin');
      S.shot(h, 3.0, 0, 16); solo(S, [h]); S.camTo(S.cam.x, S.cam.y, 3.12, 50, 'lin'); yield 44; S.pose(h, 'guard'); yield 10; }
    // earth: Brakk, a run along the floor, low, and the floor goes up in spikes all the way to him
    { const h = H.brakk, c = ELEM.brakk, sk = { a: 1, k: 0 };
      pshot(S, h, 'brakk', 50, { side: 'l', col: c }); S.pose(h, 'charge'); S.aura(h, c, 50); S.sfx('charge'); yield 50;
      h.z = 7; h.noTidy = true; view(S, IX - 150, 2.2); S.pose(h, 'dash'); h.face = 1; S.sfx('dash');
      { const x0 = h.x; for (let i = 1; i <= 12; i++) { h.x = x0 + (IX - 74 - x0) * i / 12; if (i % 3 === 0) fx.ghost(SW.mvSheet(h.sheet, 'dash') || h.sheet, 'dash', 0, h.x, h.y, false); yield 1; } }
      S.pose(h, 'a4', 1); h.face = 1; spikes(S, h.x + 12, IX - 12, g, sk); S.tween(sk, { k: 1 }, 18, 'out'); S.sfx('explode'); S.fork(function* () { for (let i = 0; i < 6; i++) { fx.debris(h.x + 14 + i * 9, g, c, 4); yield 3; } });
      yield 14; land(c, 1, 3, true); S.camTo(S.cam.x + 10, S.cam.y, S.cam.z * 1.04, 90, 'lin'); yield* settle(80); S.tween(sk, { a: 0 }, 30, 'in'); fx.debris(IX - 20, g, c, 10); yield* crackShot(3, 36); home(h); yield 18; }
    // water: Nami, from the other side: a wave rises behind her and breaks over him
    { const h = H.nami, c = ELEM.nami, wv = { x: 0, h: 0, a: 1, d: -1 };
      // all of it in one held shot, no cut: the leap, the wave rising behind her, the wave breaking over him
      view(S, IX - 70, 2.3); solo(S, [it, h]); S.camTo(S.cam.x + 10, S.cam.y, S.cam.z * 1.06, 200, 'lin'); S.pose(h, 'charge'); S.aura(h, c, 30); yield 26;
      h.z = 7; h.noTidy = true; S.jumpTo(h, IX + 70, g, 30, 18, 'guard'); S.pose(h, 'jump'); h.face = -1; S.sfx('dash'); yield 18;
      S.pose(h, 'launcher', 1); h.face = -1; wv.x = h.x + 4; wave(S, g, wv); S.tween(wv, { h: 50 }, 16, 'out'); S.sfx('burst'); yield 16;
      S.tween(wv, { x: IX - 18 }, 16, 'in'); yield 14; S.fork(function* () { for (let i = 0; i < 4; i++) { fx.spark(IX + 4, g - 30 - i * 6, '#e8fbff', 8, 3.5); fx.spark(IX, g - 20, c, 6, 3); yield 4; } });
      land(c, -1, 4); S.tween(wv, { h: 0 }, 40, 'in'); yield* settle(86); wv.a = 0; home(h); yield 24; }
    // thunder: Fenn calls it down out of the sky, straight onto the light of its own kind
    { const h = H.fenn, c = ELEM.fenn;
      h.z = 6; h.noTidy = true; S.cut([it, h], { zmax: 2.4, margin: 40 }); S.pose(h, 'charge'); S.aura(h, c, 34); S.sfx('charge'); yield 30;
      S.pose(h, 'cast', 1); h.face = -1; S.pose(h, 'pointup'); h.face = -1; S.sfx('zap'); yield 12;
      const p = w.pos(2); view(S, IX - 90, 2.4); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.04, 90, 'lin');
      S.fork(function* () { for (let i = 0; i < 2; i++) { S.lightning(IX + (i % 2 ? 6 : -6), c); S.bolt(p[0], -40, p[0], p[1], i % 2 ? '#ffffff' : c); yield 10; } });
      land(c, -1, 2); yield* settle(84); yield* crackShot(2, 36); S.pose(h, 'guard'); h.z = 1; h.noTidy = false; }
    // every light cracked: now all of them at once. Kael calls it
    S.camSet(250, 135, 1); all.forEach(h => { S.pose(h, 'charge'); S.aura(h, col(h.id), 150); }); S.sfx('awaken'); S.shake(4, 120); S.tint('#ffffff', 0.08, 80); w.spin = 0; w.wob = 2;
    S.shot(kael, 3.2, 0, 8); solo(S, [kael]);
    yield* say(S, 'kael', '数得过来，你就数——一起！', { pose: 'charge', cps: 14, hold: -40, keep: true, push: 0 });
    S.speed = 0.3; S.speedLines(true, '#ffffff'); yield 20; S.speed = 1; S.speedLines(false); S.music('finale_hit'); S.tint('#ffffff', 0, 30);
    all.forEach((h, i) => S.pose(h, i % 2 ? 'special' : 'cast', 1)); it.tremble = 2; S.pose(it, 'brace');
    const volley = (list, k) => { list.forEach((h, j) => { if ((k + j * 2) % 3) return; const c = col(h.id), p = w.pos((k + j) % 5); fx.bolt(h.x + h.face * 8, h.y - 26 * h.scale, p[0], p[1], c); fx.spark(h.x + h.face * 8, h.y - 26 * h.scale, c, 3, 2); if (k % 3 === 0) fx.spark(p[0], p[1], c, 4, 3); }); if (k % 6 === 0) { S.sfx('zap'); S.shake(4, 8); } };
    const SHOTS = [[H.pyra, H.nyra, H.brakk, H.aldric], [H.nami, H.sen, H.brann, H.isolde], [H.ferra, kael, it]];
    for (let q = 0; q < SHOTS.length; q++) { const L = SHOTS[q]; S.cut(L, { zmax: 2.5, margin: 26 }); solo(S, q === 2 ? L : L.concat([it])); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.04, 30, 'lin'); for (let k = 0; k < 30; k++) { volley(q === 2 ? [H.ferra, kael] : L, k); yield 1; } }
    S.camSet(250, 135, 1);
    for (let k = 0; k < 40; k++) { for (let j = 0; j < 4; j++) { const h = all[(k * 4 + j * 5) % all.length], c = col(h.id), p = w.pos((k + j) % 5); fx.bolt(h.x + h.face * 8, h.y - 26 * h.scale, p[0], p[1], c); if (k % 3 === 0) fx.spark(p[0], p[1], c, 4, 3); } if (k % 6 === 0) { S.sfx('zap'); S.shake(5, 8); fx.ring(IX, g - 24, '#ffffff', 10, 40 + k, 12); } yield 1; }
    // the five lights go one by one, each with a burst of its own
    fx.clear(); S.camSet(IX, g - 26, 2.75); S.speed = 0.5; w.wob = 5;
    for (let i = 0; i < 5; i++) { for (let k = 0; k < 12; k++) { if (k % 4 === 0) { const p = w.pos(i), sd = (i + (k >> 2)) % 2 ? 1 : -1, c = col(all[(i * 5 + k) % all.length].id); fx.bolt(IX - sd * 100, g - 14 - ((i * 13 + k * 5) % 34), p[0], p[1], c); fx.spark(p[0], p[1], WCOL[i], 6, 3); S.sfx('zap'); S.shake(4, 6); } yield 1; }
      const p = w.pos(i); w.hp[i] = 0; fx.ring(p[0], p[1], WCOL[i], 4, 46, 18); fx.ring(p[0], p[1], '#ffffff', 2, 26, 12); fx.spark(p[0], p[1], WCOL[i], 26, 4.5); fx.debris(p[0], p[1], WCOL[i], 9); S.flash(WCOL[i], 4); S.shake(9, 16); S.sfx('explode'); S.freeze = 7; it.flash = 5; yield 7; }
    S.speed = 0.4; S.impact(6); S.freeze = 16; S.blast(IX, g - 24, '#ffffff', 220, true); S.shake(18, 70); soft(S, '#ffffff', 50, 0.5); S.sfx('perfect'); w.on = false; air.a = 0;
    // driven back: the first steps he has given up all day
    view(S, 164, 2.5); S.tween(it, { x: IX + 22 }, 30, 'out'); S.fork(function* () { for (let i = 0; i < 7; i++) { fx.dust(it.x - 6, g, 2, -1); yield 3; } }); all.forEach(h => S.pose(h, 'guard'));
    yield 28; S.speed = 1; yield 30; it.tremble = 0; S.pose(it, 'stagger'); S.music('silence'); yield 40;
    S.shot(H.nyra, 3.3, 0, 8); solo(S, [H.nyra]); S.pose(H.nyra, 'idle');
    yield* say(S, 'nyra', '……这回，调子对了。', { cps: 8, hold: 16, push: 1.03 });
  });

  // ---- he keeps one number back for Kael
  MV.scene('e14_e2_last', function* (S) {
    const set = MV.P('crater_ship'); S.use(set); S.bars = 1; floor(S); S.music('silence'); const g = set.ground; cuts(S); cold(S); dressFloor(S);
    const T = itsukiSet(S, g, { pose: 'guard', itPose: 'guard', ix: IX + 22, air: 0 }), H = T.H, kael = T.kael, all = T.all, it = T.it; T.w.on = false;
    view(S, 164, 2.5); yield 24;
    // down on one knee for the first time all day, head bowed over it
    S.pose(it, 'kneeldown'); it.tremble = 1; S.shot(it, 3.6, 0); solo(S, [it], true);
    yield* say(S, 'itsuki', '……数不过来了。', { pose: 'kneeldown', keep: true, cps: 6, hold: 16, push: 1.03 });
    it.tremble = 0; S.cut([kael, it], { zmax: 2.6, margin: 34 }); S.pose(it, 'rise', 0); yield 16; S.pose(it, 'rise', 1); S.sfx('land'); yield 14; S.pose(it, 'guard');
    yield* say(S, 'itsuki', '轮子，算你们所有人的。', { pose: 'guard', keep: true, cps: 9, still: true });
    // he takes two steps in: from here on it is the two of them
    S.go(it, it.x - 14, 0.6, 'walk', 'guard'); S.cut([kael, it], { zmax: 3.2, margin: 30 }); yield 34; it.face = -1;
    yield* say(S, 'itsuki', '剩下的，我只跟你一个人数。', { pose: 'point', keep: true, cps: 9, push: 1.08 });
    S.pose(kael, 'idle'); S.cut([kael, it], { zmax: 2.4, margin: 40 }); yield* S.walk(kael, 214, 0.7, 'walk'); kael.face = 1; S.pose(kael, 'guard');
    // the stare: one face, then the other
    S.shot(kael, 3.6, 0, 10); solo(S, [kael], true); S.pose(kael, 'glare'); yield 40; S.shot(it, 3.6, 0, -10); solo(S, [it], true); S.pose(it, 'guard'); yield 36;
    S.shot(kael, 3.4, 0, 10); solo(S, [kael], true);
    yield* say(S, 'kael', '行。沙丘那一招，我自己收。', { pose: 'angry', keep: true, cps: 10 });
    const ferra = H.ferra; ferra.face = -1; S.shot(ferra, 3, 0);
    yield* say(S, 'ferra', '都退开。给火花腾地方。', { pose: 'command', keep: true, cps: 11, hold: -10 });
    S.camSet(250, 135, 1); S.camTo(240, 135, 1.035, 300, 'lin'); S.pose(it, 'guard'); S.pose(kael, 'guard');
    all.forEach((h, i) => { if (h === kael) return; h.noTidy = true; const left = h.home < IX; S.fork(function* () { yield (i * 7) % 30; yield* S.walk(h, left ? -44 - (i % 4) * 10 : 524 + (i % 4) * 10, 2 + (i % 3) * 0.15, 'walk'); h.hidden = true; }); });
    yield 100;
    S.shot(kael, 3.6, 0); S.aura(kael, '#ffe27a', 44); S.sfx('charge'); yield 44;
    S.shot(it, 3.6, 0);
    yield* say(S, 'itsuki', '一。', { pose: 'guard', keep: true, cps: 6, hold: -20, push: 0 });
    S.cut([kael, it], { zmax: 2.4, margin: 40 }); S.sfx('dash'); yield 20; S.flash('#fff', 8); yield 10;
  });

  // ---- Kael against Itsuki, the first form, alone: a real fight
  // (the book: his Breaker Rush lands, "returned"; then the Thunder Palm breaks his guard and the earth and the sea put him on his
  // knees. Itsuki wins it; Kael's own ultimate is kept for Storm Pierce, after it)
  // (played: Kael against Itsuki, the first form, alone: js/story/boss-itsuki14.js)

  // ================================================================ "I'M NOT ALONE": every layer's light in one hand, and Storm Pierce
  // straight after the duel: Kael on his knees, the guard broken; the ring stands back where Ferra sent them
  const RG = { rook: [372, 0], nami: [394, 0], sen: [416, 0], brann: [438, 0], isolde: [405, 1], fenn: [427, 1] };
  MV.scene('e14_k_pierce', function* (S) {
    const set = MV.P('crater_ship'); S.use(set); S.bars = 1; floor(S); S.flash('#fff', 16); S.music('silence'); const g = set.ground; cuts(S); cold(S, 0.3); dressFloor(S, { bx: 452, bsp: 11 });
    const H = muster(S, g, { pose: 'guard' }), kael = H.kael, all = H.list;
    Object.keys(RG).forEach(k => { const h = H[k], r = ROWS[RG[k][1]]; h.x = h.home = RG[k][0]; h.row = RG[k][1]; h.y = h.gy0 = g - r.dy; h.scale = r.sc; h.z = r.z; h.face = -1; });
    kael.x = 218; kael.face = 1; S.pose(kael, 'kneel'); kael.tremble = 1;
    const it = S.add('itsuki', { x: 296, y: g, flat: true, face: -1, pose: 'guard', z: 2, noAim: true }), air = { a: 1 }; pressure(S, it, air);
    S.cut([kael, it], { zmax: 2.8, margin: 34 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.03, 200, 'lin'); yield 40;
    S.shot(kael, 3.5, 0, 8); solo(S, [kael]);
    yield* say(S, 'kael', '数快点。我都等烦了。', { pose: 'kneel', keep: true, cps: 9, hold: 6 });
    kael.tremble = 0; S.cut([kael, it], { zmax: 2.8, margin: 34 });
    yield* say(S, 'kael', '收回来一招了。你看见了。', { pose: 'kneel', keep: true, cps: 9 });
    S.shot(it, 3.6, 0, -6); solo(S, [it], true); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.06, 160, 'lin');
    yield* say(S, 'kael', '你说，只跟我一个人数。', { pose: 'kneel', keep: true, cps: 9 });
    // he looks round: all of them there, standing back, soaked and bruised, watching him
    S.raw(250, 135, 1); S.camTo(240, 136, 1.04, 140, 'lin'); kael.face = -1; yield 90; kael.face = 1;
    S.shot(kael, 3.0, 0, 8); solo(S, [kael]); S.pose(kael, 'rise', 0); yield 16; S.pose(kael, 'rise', 1); S.sfx('land'); yield 12; S.pose(kael, 'brace'); kael.face = 1; S.camTo(S.cam.x, S.cam.y - 6, 3.4, 200, 'io');
    // on the line, all of them come forward: a step in from every side of the ring
    S.fork(function* () { yield 40; S.raw(250, 150, 1.25); S.camTo(250, 152, 1.32, 200, 'lin'); all.forEach((h, i) => { if (h === kael) return; const d = h.x < kael.x ? 1 : -1; S.fork(function* () { yield (i % 6) * 5; S.go(h, h.x + d * 16, 0.6, 'walk', 'guard'); yield 40; h.face = d; }); }); });
    yield* say(S, 'kael', '我不是一个人。你的账上，老漏这一笔。', { pose: 'brace', keep: true, cps: 9, hold: 10, push: 0 });
    S.shot(kael, 3.3, 0, 8); solo(S, [kael]);
    yield* say(S, 'kael', '借个手。……每一层的。', { pose: 'offer', keep: true, cps: 9, hold: 4 });
    // everyone's light goes into Kael's hand: from every layer, all round the ring
    S.music('finale_hit'); const ch = { a: 0, k: 0, cols: [] }, bm = { a: 0, k: 0 }; charged(S, kael, ch); const givers = all.filter(h => h !== kael); beams(S, givers, kael, bm);
    S.camSet(230, 178, 1.6); S.camTo(S.cam.x + 6, 176, 1.66, 160, 'lin'); S.pose(kael, 'charge'); kael.face = 1; S.sfx('awaken');
    givers.forEach((h, i) => S.fork(function* () { yield i * 5; S.pose(h, 'cast', 1); h.face = h.x < kael.x ? 1 : -1; ch.cols.push(col(h.id)); S.sfx('blip', 300 + i * 30); }));
    S.tween(bm, { a: 1, k: 1 }, 70, 'in'); S.tween(ch, { a: 1, k: 1 }, 100, 'in'); yield 100;
    S.shot(it, 3.4, 0, -6); solo(S, [it], true); S.pose(it, 'guard'); yield 40;
    S.shot(kael, 3.6, 0, 10); solo(S, [kael]); S.shake(4, 60); yield 30; yield* MV.ep14.call(S, kael);
    // Storm Pierce: the cut-in first, so it never covers the hand; then the charged hand, whole; the dash; the fist on his chest
    yield* MV.ep14.pierce(S, kael); S.cutin('kael', 44, { art: 'hero_kael', side: 'l', col: '#ffe27a' }); S.sfx('charge'); yield 46;
    S.shot(kael, 3.0, 0, 16); solo(S, [kael]);
    yield* say(S, 'kael', '雷穿！', { pose: 'charge', keep: true, cps: 6, hold: -30, push: 0 });
    S.tween(bm, { a: 0 }, 10, 'lin');
    // the charge goes into the run: no glow over him while he dashes, just him, the trail and the spark in his fist
    ch.a = 0; S.camSet(283, 176, 1.75); S.speedLines(true, '#ffe27a'); S.speed = 0.5;
    S.pose(kael, 'dash'); S.sfx('dash'); { const x0 = kael.x, x1 = it.x - 22; for (let i = 1; i <= 12; i++) { kael.x = x0 + (x1 - x0) * i / 12; if (i % 2 === 0) fx.ghost(SW.mvSheet(kael.sheet, 'dash') || kael.sheet, 'dash', 0, kael.x, kael.y, false); if (i % 3 === 0) fx.spark(kael.x + 10, g - 21, '#ffe27a', 2, 1); yield 1; } }
    // contact: close on the two of them, the fist planted on his chest and held there
    S.pose(kael, PUNCH, 1); kael.face = 1; ch.a = 1; ch.k = 0.5; S.camSet(R((kael.x + it.x) / 2), g - 34, 2.8); solo(S, [kael, it], true);
    fx.spark(kael.x + 12, g - 26, '#ffffff', 6, 1.5); S.sfx('heavy'); yield 1; S.freeze = 5; yield 2;
    S.speed = 0.3; S.impact(2); S.freeze = 8; ch.a = 0;
    // the light goes through him and out of his back in a lance
    fx.bolt(kael.x + 8, g - 21, it.x + 130, g - 30, '#ffffff'); fx.bolt(kael.x + 8, g - 24, it.x + 110, g - 44, '#ffe27a'); ch.cols.slice(0, 4).forEach((cl, i) => fx.ring(it.x + 4, g - 28, cl, 4, 20 + i * 6, 12 + i)); S.blast(it.x - 4, g - 28, '#ffe27a', 70, true); S.shake(16, 50); S.sfx('explode'); S.sfx('perfect');
    // he is driven back along the floor, heels cutting the glass, and goes down on one knee
    S.pose(it, 'stagger'); it.face = -1; air.a = 0; S.tween(it, { x: it.x + 36 }, 26, 'out'); S.fork(function* () { for (let i = 0; i < 8; i++) { fx.dust(it.x - 8, g, 2, 1); yield 3; } });
    yield 10; S.camTo(R(it.x - 20), g - 54, 1.8, 40, 'out'); yield 30; S.pose(it, 'kneel'); S.sfx('land'); yield 20; S.speed = 1; S.speedLines(false); yield 10;
    S.pose(kael, 'idle'); S.cut([kael, it], { zmax: 2.4, margin: 40 }); givers.forEach(h => S.pose(h, 'guard'));
    yield* say(S, 'kael', '这一下——不分天上地下。', { cps: 10, hold: 10, push: 0 });
  });

  // ================================================================ "THAT ONE COUNTED." So he stops counting
  MV.scene('e14_l_counted', function* (S) {
    const set = MV.P('crater_ship'); S.use(set); S.bars = 1; floor(S); S.music('silence'); const g = set.ground; cuts(S); cold(S, 0.25); dressFloor(S, { bx: 452, bsp: 11 });
    const H = muster(S, g, { pose: 'guard' }), kael = H.kael, all = H.list;
    // where they stood back for the duel (as in the scene before)
    Object.keys(RG).forEach(k => { const h = H[k], r = ROWS[RG[k][1]]; h.x = h.home = RG[k][0]; h.row = RG[k][1]; h.y = h.gy0 = g - r.dy; h.scale = r.sc; h.z = r.z; h.face = -1; });
    kael.x = 274; kael.face = 1; S.pose(kael, 'guard');
    const it = S.add('itsuki', { x: 332, y: g, flat: true, face: -1, pose: 'kneel', z: 2, noAim: true, team: 'e' });
    S.cut([kael, it], { zmax: 3.0, margin: 30 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.03, 160, 'lin'); yield 70;
    S.shot(it, 4.0, 0); solo(S, [it], true);
    yield* say(S, it, '……哈。', { pose: 'kneel', keep: true, cps: 6, hold: 10 });
    S.cut([kael, it], { zmax: 2.8, margin: 30 });
    yield* say(S, it, '那一下，算数。', { pose: 'kneel', keep: true, cps: 7, hold: 16 });
    S.shot(H.rook, 3.4, 0, -6); solo(S, [H.rook]);
    yield* say(S, 'rook', '算几个？我们这么多人呢！', { pose: 'point', cps: 13, hold: -6 });
    S.shot(it, 4.0, 0); solo(S, [it], true);
    yield* say(S, it, '……一个。', { pose: 'kneel', keep: true, cps: 6, hold: 24 });
    // he gets up in one movement: the glass round his feet frosts, steams and cracks, all at once
    S.cut([kael, it], { zmax: 2.6, margin: 40 }); S.pose(it, 'rise', 0); yield 22; S.pose(it, 'rise', 1); yield 12; S.pose(it, 'guard');
    S.sfx('awaken'); S.shake(3, 40); fx.ring(it.x, g, '#bff0ff', 4, 40, 16); fx.ring(it.x, g, '#e8c4a8', 4, 56, 22); for (let k = 0; k < 4; k++) fx.dust(it.x + (k - 2) * 10, g, 2, k < 2 ? -1 : 1); yield 40;
    S.shot(it, 3.4, 0, -4); solo(S, [it], true);
    yield* say(S, it, '所以，不数了。', { pose: 'guard', keep: true, cps: 6, hold: 20 });
    S.shot(kael, 3.3, 0, 6); solo(S, [kael]); S.pose(kael, 'shock'); S.emote(kael, '!', 40); yield 50;
  });

  // ================================================================ VERSION 2: he has seen how it is done
  MV.scene('e14_g_awaken', function* (S) {
    const set = MV.P('crater_ship'); S.use(set); S.bars = 1; floor(S); S.music('silence'); const g = set.ground; cuts(S); cold(S, 0.3); dressFloor(S, { bx: 452, bsp: 11 });
    // straight on from "所以，不数了": everyone where they stood, Itsuki on his feet with one hand open
    const H = muster(S, g, { pose: 'guard' }), kael = H.kael;
    Object.keys(RG).forEach(k => { const h = H[k], r = ROWS[RG[k][1]]; h.x = h.home = RG[k][0]; h.row = RG[k][1]; h.y = h.gy0 = g - r.dy; h.scale = r.sc; h.z = r.z; h.face = -1; });
    kael.x = 274; kael.face = 1; S.pose(kael, 'guard');
    const it = S.add('itsuki', { x: 332, y: g, flat: true, face: -1, pose: 'offer', z: 2, noAim: true });
    S.cut([kael, it], { zmax: 2.8, margin: 30 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.03, 160, 'lin'); yield 30;
    // the five broken lights come back to his hand, two by two
    S.music('dread'); const st = { a: 0 }, au = { a: 0 };
    S.addDraw((c, cx, cy, t) => { if (st.a <= 0) return; for (let i = 0; i < 5; i++) { const an = t * 0.05 + i * PI * 2 / 5, r = 30 * (1 - st.k) + 3, x = it.x - 12 + Math.cos(an) * r, y = it.y - 21 + Math.sin(an) * r * 0.6; art.glow(c, R(x - cx), R(y - cy), 7, WCOL[i], 0.6 * st.a); c.fillStyle = '#ffffff'; c.fillRect(R(x - cx), R(y - cy), 2, 2); } }, 6);
    st.k = 0; S.tween(st, { a: 1 }, 40, 'lin');
    S.cut([kael, it], { zmax: 2.8, margin: 30 });
    yield* say(S, 'itsuki', '我看见了。你们的冰，你们的火……', { pose: 'offer', keep: true, cps: 7, hold: 10 });
    S.shot(it, 4.0, 0); solo(S, [it]); S.tween(st, { k: 1 }, 120, 'in');
    yield* say(S, 'itsuki', '一样一样，凑在一起。', { pose: 'offer', keep: true, cps: 7, hold: 20 });
    // he rises a size larger: the lights fold into one dark point over his head
    S.music('boss'); S.raw(it.x - 10, g - 36, 2.0); solo(S, [it, kael]); S.sfx('awaken'); S.shake(4, 120); S.tint(DARK, 0.3, 60);
    S.pose(it, 'charge'); it.tremble = 2; yield 44; it.tremble = 0;
    S.tween(it, { scale: 1.2 }, 70, 'io'); S.tween(au, { a: 1 }, 70, 'lin'); S.tween(st, { a: 0 }, 50, 'in'); singularity(S, it, au); v2aura(S, it, au);
    for (let i = 0; i < 5; i++) fx.ring(it.x, g - 30, WCOL[i], 4, 40 + i * 14, 20 + i * 3);
    yield 40; S.impact(3); soft(S, SING, 18, 0.35); S.blast(it.x, g - 52, SING, 90, true); S.sfx('explode'); S.shake(10, 30); fx.ring(it.x, g, SING, 6, 120, 30); for (let k = 0; k < 6; k++) fx.dust(it.x + (k - 3) * 10, g, 3, k < 3 ? -1 : 1);
    yield 40; S.pose(it, 'idle'); it.id = 'itsuki2'; it.team = 'e';
    S.shot(it, 2.9, 0); solo(S, [it]);
    yield* say(S, it, '原来，五行还能这么用。', { pose: 'cross', keep: true, cps: 8, hold: 10 });
    S.shot(H.nyra, 3.2, 0, 6); solo(S, [H.nyra]); S.pose(H.nyra, 'guard');
    yield* say(S, 'nyra', '他在学我们。', { pose: 'guard', keep: true, cps: 8, hold: 10 });
    S.shot(kael, 3.4, 0, 6); solo(S, [kael]); S.pose(kael, 'guard');
    yield* say(S, 'kael', '抄作业，还抄错了。', { pose: 'guard', keep: true, cps: 9, hold: -6 });
    // Ferra, who taught him to talk like that, shuts her eyes
    S.shot(H.ferra, 3.2, 0, 6); solo(S, [H.ferra]); S.pose(H.ferra, 'cross'); S.emote(H.ferra, 'sweat', 40); yield 40;
    S.cut([kael, it], { zmax: 2.3, margin: 40 }); S.pose(it, 'guard');
    yield* say(S, it, '第二遍。从零数。', { pose: 'guard', keep: true, cps: 8, hold: 0 });
  });

  // ================================================================ ELEMENT FOR ELEMENT
  MV.scene('e14_h_answer', function* (S) {
    const set = MV.P('crater_ship'); S.use(set); S.bars = 1; floor(S); S.music('finale_battle'); const g = set.ground; cuts(S); cold(S, 0.3); dressFloor(S, { bx: 452, bsp: 11 });
    const H = muster(S, g, { pose: 'guard' }), kael = H.kael; H.list.forEach(h => { h.noAim = true; });
    const it = S.add('itsuki2', { x: IX, y: g, flat: true, face: -1, pose: 'guard', z: 2, scale: 1.2, noAim: true, team: 'e' }), au = { a: 1 }; singularity(S, it, au); v2aura(S, it, au);
    const cast = function* (face, pose) { it.face = face; S.pose(it, pose || 'cast', 0); yield 8; S.pose(it, pose || 'cast', 1); it.face = face; };
    // 1. fire and water: scalding steam over Ferra and Aldric; Sora's wind takes it away
    { S.cut([H.aldric, H.ferra, kael, it], { zmax: 2.3, margin: 26 }); yield 16;
      yield* cast(-1, 'cast'); S.sfx('burst'); const sx = 156, st = { a: 0, g: 0, dx: 0, w: 96 }; steamCloud(S, sx, g, st); S.tween(st, { a: 1, g: 1 }, 30, 'out'); fx.ring(sx, g - 24, '#eef0f6', 6, 46, 14); fx.ring(sx, g - 24, '#ff8a3a', 4, 30, 10);
      yield 24; [H.aldric, H.ferra].forEach(h => { S.pose(h, 'hurt'); h.tremble = 1; }); S.emote(H.ferra, 'sweat', 60); yield 40; S.pose(it, 'guard');
      const so = H.sora; pshot(S, so, 'sora', 54, { side: 'l', col: ELEM.sora }); S.pose(so, 'charge'); S.aura(so, ELEM.sora, 40); S.sfx('charge'); yield 54;
      S.pose(so, 'cast', 1); so.face = 1; const wd = { a: 1 }; wind(S, so.x + 10, 300, g, wd); S.sfx('swing');
      S.cut([H.aldric, H.ferra, kael], { zmax: 2.3, margin: 30 }); S.tween(st, { dx: 260 }, 70, 'in'); S.tween(st, { a: 0 }, 70, 'in'); yield 30; [H.aldric, H.ferra].forEach(h => { S.pose(h, 'guard'); h.tremble = 0; }); yield 30; S.tween(wd, { a: 0 }, 20, 'lin');
      S.shot(so, 4.0, 0, 6); solo(S, [so]);
      yield* say(S, 'sora', '雾？放风筝的，最不怕风大。', { pose: 'cross', cps: 11, hold: -6 }); S.pose(so, 'guard'); }
    // 2. wind and fire: a burning twister runs at the right half; Nami's wave meets it head on
    { S.cut([it, H.nami, H.sen], { zmax: 2.3, margin: 30 });
      yield* cast(1, 'special'); S.sfx('roar'); const tw = { x: IX + 26, a: 0, h: 0 }; tornado(S, g, tw); S.tween(tw, { a: 1, h: 1 }, 26, 'out'); yield 26;
      S.tween(tw, { x: 330 }, 80, 'lin'); S.fork(function* () { for (let i = 0; i < 16; i++) { fx.spark(tw.x, g - 10 - (i % 5) * 12, '#ff8a2a', 3, 2); yield 5; } });
      S.pose(H.sen, 'brace'); S.pose(H.nami, 'charge'); S.aura(H.nami, ELEM.nami, 40); yield 30; S.pose(it, 'guard');
      const na = H.nami; S.shot(na, 3.0, 0, -12); solo(S, [na]); yield 10;
      S.pose(na, 'special', 1); na.face = -1; const wv = { x: na.x - 6, h: 0, a: 1, d: -1 }; wave(S, g, wv); S.tween(wv, { h: 46 }, 18, 'out'); S.sfx('burst'); yield 10;
      S.cut([it, na], { zmax: 2.2, margin: 40 }); S.tween(wv, { x: tw.x + 6 }, 18, 'in'); yield 18;
      // fire into water: a column of white steam where they meet
      S.impact(2); S.sfx('explode'); S.shake(8, 20); const sm = { a: 1, g: 1, dx: 0, w: 60 }; steamCloud(S, tw.x, g, sm); S.tween(tw, { a: 0, h: 0.2 }, 20, 'in'); S.tween(wv, { h: 0, a: 0 }, 26, 'in'); fx.ring(tw.x, g - 30, '#ffffff', 6, 60, 20); S.tween(sm, { a: 0 }, 110, 'in');
      yield 40; S.pose(H.sen, 'guard'); na.x += 14; S.cut([it, na], { zmax: 2.2, margin: 40 }); S.cam.y += 4; solo(S, [it, na]); na.face = -1;
      yield* say(S, 'nami', '火也想下海？先学会游。', { pose: 'point', cps: 10, hold: -6 }); S.pose(na, 'guard'); }
    // 3. water and earth: the floor under Brakk, Aldric and Ferra turns to swamp and thorn trees burst up through it;
    //    Hollis, from the second row, stamps once and the ground takes its trees back (no panel: the answer plays in the same shot)
    { const sw = { a: 1, k: 0, sink: 0, trees: [{ x: 96, h: 72 }, { x: 126, h: 86 }, { x: 156, h: 64 }] }; swamp(S, 78, 176, g, sw);
      const ho = H.hollis; ho.noTidy = true;
      S.cut([H.brakk, H.aldric, H.ferra, it], { zmax: 1.75, margin: 30 }); S.cam.y -= 6; yield* cast(-1, 'cast'); S.sfx('heavy'); S.shake(4, 60);
      S.tween(sw, { k: 1 }, 70, 'out'); yield 30; S.pose(H.brakk, 'brace'); S.pose(H.aldric, 'hurt'); S.emote(H.brakk, '!', 40); S.sfx('explode'); fx.debris(126, g, '#4a3a20', 10); yield 40; S.pose(it, 'guard');
      ho.face = -1; S.pose(ho, 'charge'); S.aura(ho, ELEM.hollis, 34); S.sfx('charge'); S.camTo(S.cam.x + 8, S.cam.y, S.cam.z * 1.03, 60, 'lin'); yield 34;
      S.pose(ho, 'a4', 1); ho.face = -1; S.impact(2); S.sfx('explode'); S.sfx('heavy'); S.shake(9, 30); fx.ring(ho.x - 8, g - 4, ELEM.hollis, 4, 44, 18); fx.ring(ho.x - 8, g - 2, '#c9a36a', 4, 70, 24);
      S.fork(function* () { for (let i = 0; i < 9; i++) { fx.debris(172 - i * 11, g, i % 2 ? '#6a5a30' : '#8a6a3a', 4); fx.dust(172 - i * 11, g, 2, -1); yield 3; } });
      S.tween(sw, { sink: 1 }, 44, 'in'); yield 30; S.pose(H.brakk, 'guard'); S.pose(H.aldric, 'guard'); yield 20; S.tween(sw, { a: 0 }, 20, 'lin'); yield 16;
      S.cut([ho, H.brakk], { zmax: 2.8, margin: 30 }); solo(S, [ho, H.brakk]); S.camTo(S.cam.x - 4, S.cam.y, S.cam.z * 1.04, 120, 'lin');
      yield* say(S, 'hollis', '地表的地，不长外人种的树。', { pose: 'cross', keep: true, cps: 9, hold: -4 }); ho.face = 1; S.pose(ho, 'guard'); ho.noTidy = false; }
    // 4. wind and water: a frost gale freezes Brann solid; he breaks out of it on his own
    { const br = H.brann, ice = { k: 0, crack: 0 }, gl = { a: 0 }; iceBlock(S, br, ice); gale(S, IX + 20, 400, g, gl);
      S.cut([it, br], { zmax: 2.2, margin: 40 }); yield* cast(1, 'cast'); S.sfx('swing'); S.tween(gl, { a: 1 }, 14, 'lin'); yield 20; S.pose(br, 'brace'); S.tween(ice, { k: 1 }, 30, 'out'); S.sfx('perfect'); yield 40; S.tween(gl, { a: 0 }, 20, 'lin'); S.pose(it, 'guard');
      S.shot(br, 3.2, 0); solo(S, [br], true); yield 30; br.tremble = 2; S.aura(br, ELEM.brann, 60); S.camTo(S.cam.x, S.cam.y, 3.9, 50, 'in'); S.sfx('roar'); S.tween(ice, { crack: 1 }, 40, 'lin'); yield 50;
      S.impact(2); ice.k = 0; br.tremble = 0; S.pose(br, 'shout'); fx.debris(br.x, g - 20, '#bff0ff', 16); fx.debris(br.x, g - 30, '#ffffff', 10); fx.ring(br.x, g - 20, '#bff0ff', 4, 40, 16); S.sfx('explode'); S.shake(8, 20);
      // the shards keep falling round him while he says it
      const shards = []; for (let i = 0; i < 18; i++) shards.push({ x: br.x + (hsh(21, i) - 0.5) * 40, y: g - 10 - hsh(22, i) * 40, vx: (hsh(23, i) - 0.5) * 1.6, vy: -1.5 - hsh(24, i) * 1.5, s: 1 + (i % 3) });
      S.addDraw((c, cx, cy) => { shards.forEach((q, i) => { if (q.y > g) return; q.x += q.vx; q.y += q.vy; q.vy += 0.06; c.fillStyle = i % 3 ? '#bff0ff' : '#ffffff'; c.fillRect(R(q.x - cx), R(q.y - cy), q.s, q.s + 1); c.fillStyle = '#6ac8ff'; c.fillRect(R(q.x - cx) + q.s, R(q.y - cy), 1, 1); }); }, 8);
      S.camTo(S.cam.x, S.cam.y, 3.5, 160, 'lin'); yield 16;
      yield* say(S, 'brann', '……我不冷。', { pose: 'shout', keep: true, cps: 7, hold: 6, push: 0 }); S.pose(br, 'guard'); }
    // 5. thunder and fire: a burning bird of lightning dives at Kael; Isolde's falcon of ice goes up to meet it
    { const ph = { x: IX, y: g - 60, a: 0, face: -1, size: 1.5 }, fa = { x: 0, y: 0, a: 0, face: -1, size: 1.3 }; bird(S, ph, ['#ff6a1a', '#ffe27a', '#ffffff']); bird(S, fa, ['#bff0ff', '#ffffff', '#6ac8ff']);
      S.cut([kael, it], { zmax: 2.2, margin: 40 }); yield* cast(-1, 'special'); S.sfx('roar'); S.tween(ph, { a: 1, y: g - 96 }, 30, 'out'); S.fork(function* () { for (let i = 0; i < 6; i++) { fx.bolt(ph.x, ph.y, ph.x + (i % 2 ? 12 : -12), ph.y + 16, '#ffe27a'); yield 6; } }); yield 30;
      // it wheels out over the left of the ring, turns, and hangs there over Kael
      view(S, 70, 1.9); S.camTo(S.cam.x - 10, S.cam.y, S.cam.z * 1.03, 60, 'lin'); S.tween(ph, { x: 120, y: g - 88 }, 44, 'io'); S.pose(it, 'guard'); S.pose(kael, 'brace'); S.emote(kael, '!', 40); yield 44; ph.face = 1; yield 8;
      const is = H.isolde; pshot(S, is, 'isolde', 44, { side: 'r', col: ELEM.isolde, fy: 0.45 }); S.pose(is, 'pointup'); is.face = -1; S.sfx('charge'); yield 30;
      // the two birds, head on, close and slow
      const M = [168, g - 70]; fa.x = M[0] + 120; fa.y = g - 46; fa.face = -1; fa.a = 1;
      S.raw(M[0], M[1] + 6, 2.7); solo(S, [], true); S.speed = 0.4; S.speedLines(true, '#ffffff'); S.sfx('dash');
      S.tween(ph, { x: M[0] - 4, y: M[1] }, 30, 'in'); S.tween(fa, { x: M[0] + 4, y: M[1] }, 30, 'in'); yield 30;
      S.impact(2); S.blast(M[0], M[1], '#ffffff', 60, true); fx.ring(M[0], M[1], '#ff6a1a', 4, 44, 18); fx.ring(M[0], M[1], '#bff0ff', 4, 60, 22); fx.spark(M[0], M[1], '#ffe27a', 16, 3); fx.spark(M[0], M[1], '#bff0ff', 16, 3); ph.a = 0; fa.a = 0; S.sfx('explode'); S.shake(10, 24);
      const sm = { a: 1, g: 1, dx: 0, w: 50 }; steamCloud(S, M[0], M[1] + 30, sm); S.tween(sm, { a: 0 }, 90, 'in'); yield 16;
      // and Fenn grounds the lightning left in the air
      S.raw(M[0], g - 50, 2.0); S.fork(function* () { yield 4; for (let i = 0; i < 5; i++) { S.lightning(M[0] - 20 + i * 10, ELEM.fenn); yield 3; } }); yield 22; S.speed = 1; S.speedLines(false); S.pose(kael, 'guard'); yield 10;
      S.cut([H.brann, is], { zmax: 2.8, margin: 28 }); solo(S, [H.brann, is]);
      yield* say(S, 'isolde', '鸟？我也养了一只。', { pose: 'cross', cps: 10, hold: -6 }); S.pose(is, 'guard'); }
    // he has run through all five; Sen steps out
    S.cut([it, H.sen], { zmax: 2.3, margin: 40 }); S.pose(it, 'guard');
    yield* say(S, it, '……都接住了。', { cps: 8, hold: 0 });
    const sn = H.sen; S.go(H.nami, 318, 0.6, 'walk', 'guard'); S.go(sn, 286, 0.6, 'walk', 'guard'); S.cut([it, sn, H.nami], { zmax: 2.6, margin: 34 }); yield 76; sn.face = -1; H.nami.face = -1; S.shot(sn, 3.2, 0, -10);
    yield* say(S, 'sen', '樱花不挑哪一枝开。', { pose: 'guard', keep: true, cps: 8, hold: 6 });
    S.cut([it, sn], { zmax: 2.4, margin: 40 }); S.aura(sn, ELEM.sen, 30); S.sfx('dash'); yield 24; S.flash('#fff', 8); yield 8;
  });

  // ---- Sen against the second form: the best blade in Deepline, and it is not enough
  // ---- Sen against the second form (the film ran this as a live duel; here it is staged): the best blade in Deepline, and
  // it is not enough. It ends where the next scene begins: his open palm still out, Sen on the floor at his feet
  MV.scene('e14_i_duel', function* (S) {
    const set = MV.P('crater_ship'); S.use(set); S.bars = 1; floor(S); S.music('finale_battle'); const g = set.ground; cuts(S); cold(S, 0.3); dressFloor(S, { bx: 452, bsp: 11 });
    S.add('sora', {"x": 26, "y": 224, "face": 1, "pose": "guard", "scale": 0.92, "z": 5, "flat": true, "noAim": true});
    S.add('pyra', {"x": 52, "y": 224, "face": 1, "pose": "guard", "scale": 0.92, "z": 5, "flat": true, "noAim": true});
    S.add('nyra', {"x": 80, "y": 224, "face": 1, "pose": "guard", "scale": 0.92, "z": 5, "flat": true, "noAim": true});
    S.add('brakk', {"x": 110, "y": 224, "face": 1, "pose": "guard", "scale": 0.92, "z": 5, "flat": true, "noAim": true});
    S.add('aldric', {"x": 140, "y": 224, "face": 1, "pose": "guard", "scale": 0.92, "z": 5, "flat": true, "noAim": true});
    S.add('ferra', {"x": 168, "y": 224, "face": 1, "pose": "guard", "scale": 0.92, "z": 5, "hidden": true, "flat": true, "noAim": true});
    S.add('kael', {"x": 198, "y": 224, "face": 1, "pose": "guard", "scale": 0.92, "z": 5, "flat": true, "noAim": true});
    S.add('hollis', {"x": 182, "y": 216, "face": 1, "pose": "guard", "scale": 0.8, "z": 1, "hidden": true, "flat": true, "noAim": true});
    S.add('nami', {"x": 318, "y": 224, "face": -1, "pose": "guard", "scale": 0.92, "z": 5, "flat": true, "noAim": true});
    S.add('sen', {"x": 286, "y": 224, "face": -1, "pose": "guard", "scale": 0.92, "z": 5, "flat": true, "noAim": true});
    S.add('brann', {"x": 360, "y": 224, "face": -1, "pose": "guard", "scale": 0.92, "z": 5, "hidden": true, "flat": true, "noAim": true});
    S.add('isolde', {"x": 390, "y": 224, "face": -1, "pose": "guard", "scale": 0.92, "z": 5, "flat": true, "noAim": true});
    S.add('rook', {"x": 420, "y": 224, "face": -1, "pose": "guard", "scale": 0.92, "z": 5, "flat": true, "noAim": true});
    S.add('fenn', {"x": 345, "y": 216, "face": -1, "pose": "guard", "scale": 0.8, "z": 1, "hidden": true, "flat": true, "noAim": true});
    S.add('itsuki2', {"x": 250, "y": 224, "face": -1, "pose": "guard", "scale": 1.2, "z": 2, "flat": true, "noAim": true, "team": "e", "sheet": "itsuki"});
    const it = S.who('itsuki2'), sn = S.who('sen'), au = { a: 1 }, PETAL = '#ffb0cc'; singularity(S, it, au); v2aura(S, it, au); S.fadeA = 1; S.fade(0, 8); S.music('battle');
    sn.face = it.x >= sn.x ? 1 : -1; it.face = -sn.face; const d = sn.face, x0 = sn.x; S.pose(sn, 'guard'); S.pose(it, 'guard'); S.cut([it, sn], { zmax: 2.4, margin: 40 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.04, 120, 'lin'); yield 20;
    // three cuts in the time of one; one open palm turns each of them
    S.pose(sn, 'dash'); S.sfx('dash'); S.tween(sn, { x: it.x - d * 26 }, 8, 'out'); yield 8;
    for (let i = 0; i < 3; i++) { S.pose(sn, ['a1', 'a2', 'a3'][i], 1); S.sfx('swing'); fx.slash(it.x - d * 6, g - 16 - i * 9, d, 1 + i, PETAL, 28); S.pose(it, 'guard'); fx.spark(it.x - d * 9, g - 18 - i * 9, '#ffffff', 8, 2.4); S.sfx('block'); S.freeze = 2; yield 8; }
    fx.spark(it.x - d * 8, g - 26, '#ffd0e0', 14, 2); S.pose(sn, 'guard'); yield 12;
    yield* say(S, 'sen', '……一刀。', { pose: 'guard', keep: true, cps: 6, hold: 0 });
    // the single stroke: he goes through; two fingers close on the blade
    S.pose(sn, 'charge'); S.aura(sn, PETAL, 34); S.sfx('charge'); S.fork(function* () { for (let i = 0; i < 8; i++) { fx.spark(sn.x + (i % 3) * 6 - 6, g - 10 - i * 3, '#ffd0e0', 2, 0.8); yield 4; } }); yield 34;
    S.cutin('sen', 44, { art: 'ult_sen', side: d > 0 ? 'l' : 'r', col: PETAL }); S.speed = 0.4; S.speedLines(true, PETAL); yield 18; S.speed = 1; S.speedLines(false);
    S.pose(sn, 'special', 1); S.sfx('swing'); fx.slash(it.x - d * 10, g - 24, d, 3, PETAL, 46); S.pose(it, 'reach'); S.impact(2); S.sfx('perfect'); fx.ring(it.x - d * 12, g - 26, '#ffffff', 3, 26, 12); fx.spark(it.x - d * 12, g - 26, PETAL, 16, 3); S.freeze = 10; S.shake(4, 12);
    S.cut([it, sn], { zmax: 3.0, margin: 20 }); sn.tremble = 1; yield 30;
    yield* say(S, it, '慢了。', { pose: 'reach', keep: true, cps: 6, hold: 0 });
    // the counter that ends it: the black point in his palm, and the best blade in Deepline goes down at his feet
    sn.tremble = 0; S.pose(it, 'offer'); S.sfx('awaken'); S.speed = 0.4; S.speedLines(true, '#7a5aff'); fx.ring(it.x - d * 12, g - 26, '#7a5aff', 5, 50, 20); yield 12; S.speed = 1; S.speedLines(false);
    S.impact(3); S.sfx('explode'); S.hit(sn, { col: '#7a5aff', heavy: true, shake: 10, stop: 12 }); S.blast(sn.x, g - 22, '#7a5aff', 70, true); S.knock(sn, -d * 22, 24, 34, 'down'); yield 50;
    S.cut([it, sn], { zmax: 2.6, margin: 30 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.04, 200, 'lin');
    yield* say(S, it, '一百零八瓣。……我都数了。', { pose: 'offer', keep: true, cps: 8, hold: 10 });
    yield 10;
  });

  // ---- Sen is down; Itsuki has not a mark on him. Aldric steps in
  MV.scene('e14_i2_up', function* (S) {
    const set = MV.P('crater_ship'); S.use(set); S.bars = 1; floor(S); S.music('boss'); const g = set.ground; cuts(S); cold(S, 0.3); dressFloor(S, { bx: 452, bsp: 11 });
    const H = muster(S, g, { pose: 'guard' }), sn = H.sen, al = H.aldric, na = H.nami; RIGHT.forEach(p => { if (p[0] !== 'sen') { H[p[0]].x = H[p[0]].home = p[1]; } }); sn.x = 322; sn.face = -1; S.pose(sn, 'kneeldown'); sn.tremble = 1; na.x = 374;
    const it = S.add('itsuki2', { x: 290, y: g, flat: true, face: 1, pose: 'idle', z: 2, scale: 1.2, noAim: true, team: 'e' }), au = { a: 1 }; singularity(S, it, au); v2aura(S, it, au);
    // held: the counter that ended it, his open palm still out, the black hole turning in it; Sen on the floor at his feet
    S.pose(sn, 'down'); sn.tremble = 0; sn.x = 334; S.pose(it, 'a4', 1); it.face = 1; const hb = { x: it.x + 22, y: g - 34, r: 7, a: 1 }; hole(S, hb);
    S.cut([it, sn], { zmax: 3.0, margin: 26 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 120, 'lin'); S.sfx('tele'); yield 96;
    S.tween(hb, { r: 0 }, 24, 'in'); yield 20; hb.a = 0; S.pose(it, 'idle');
    // and Sen, down, a long breath before he can move
    S.shot(sn, 3.4, 0, -4); solo(S, [sn], true); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.04, 140, 'lin'); yield 80; S.pose(sn, 'kneeldown'); sn.tremble = 1; S.sfx('land'); yield 40;
    S.shot(it, 2.4, 0); solo(S, [it], true);
    yield* say(S, it, '一。', { pose: 'cross', keep: true, cps: 6, hold: 16 });
    // Nami takes him back to their side: Sen leans on her and goes
    S.cut([sn, na], { zmax: 2.6, margin: 30 }); na.noTidy = true; yield* S.walk(na, 354, 0.9, 'walk'); na.face = -1; S.pose(na, 'pull'); yield 20;
    sn.tremble = 0; sn.face = 1; S.pose(sn, 'rise', 0); yield 18; S.pose(sn, 'rise', 1); yield 14; S.pose(sn, 'idle'); S.pose(na, 'guard');
    S.jumpTo(sn, 368, g, 30, 30, 'kneel'); S.pose(sn, 'jump'); S.sfx('dash'); yield 32; sn.face = -1; S.sfx('land'); fx.dust(sn.x, g, 2, -1); it.face = -1; S.pose(it, 'guard'); na.noTidy = false; yield 10;
    S.cut([al, it], { zmax: 2.2, margin: 40 }); al.noTidy = true; S.go(al, 232, 0.8, 'walk', 'guard'); yield 118; al.face = 1; al.noTidy = false;
    S.shot(al, 3.2, 0, 8); solo(S, [al]);
    yield* say(S, 'aldric', '你数挨了几下。我数守住了几个。', { pose: 'guard', keep: true, cps: 9, hold: 6 });
    // he does not count Aldric's blows: he has counted enough
    S.cut([al, it], { zmax: 2.4, margin: 40 }); S.pose(al, 'charge'); S.aura(al, ELEM.aldric, 30); S.sfx('charge'); yield 26;
    // one exchange: his blade on the guard; the answer comes back twice as hard, and Aldric takes it on the shield without falling
    al.noTidy = true; S.camTo(S.cam.x + 6, S.cam.y, S.cam.z * 1.04, 90, 'lin'); yield* dashTo(S, al, it.x - 34, 10); S.pose(al, 'a2', 1); al.face = 1; S.sfx('swing'); fx.slash(it.x - 18, g - 28, 1, 2, ELEM.aldric, 40); yield 4;
    S.pose(it, 'guard'); it.face = -1; fx.spark(it.x - 16, g - 30, '#ffffff', 10, 3); S.sfx('block'); S.shake(4, 10); S.freeze = 5; yield 18;
    S.pose(it, 'special', 0); it.face = -1; S.sfx('charge'); fx.ring(it.x - 6, g - 30, SING, 3, 22, 12); yield 10;
    S.pose(it, 'special', 1); it.face = -1; S.pose(al, 'guard'); al.face = 1; S.sfx('heavy'); yield 3;
    S.impact(2); S.shake(10, 22); S.freeze = 8; fx.spark(al.x + 10, g - 26, ELEM.aldric, 16, 3.5); fx.ring(al.x + 10, g - 26, ELEM.aldric, 4, 34, 14); fx.ring(al.x + 10, g - 26, SING, 4, 50, 18);
    S.tween(al, { x: al.x - 20 }, 18, 'out'); S.fork(function* () { for (let i = 0; i < 6; i++) { fx.dust(al.x - 4, g, 2, -1); yield 3; } }); yield 30;
    S.pose(it, 'guard'); al.noTidy = false; yield 20;
    S.shot(it, 3.4, 0, -4); solo(S, [it], true); S.pose(al, 'guard');
    yield* say(S, it, '……够了。', { cps: 6, hold: 12, push: 1.04 });
    // and he walks into the ring: every palm a different element, one palm for each of them, and all of them go down
    const kael = H.kael, all = H.list;
    S.shot(kael, 3.3, 0, 6); solo(S, [kael]); S.pose(kael, 'shock'); S.emote(kael, '!', 40); yield 44;
    // one real move: every element at once, and everybody goes down
    view(S, 70, 1.3); S.pose(it, 'command'); S.speed = 0.4; S.speedLines(true, SING); S.sfx('charge'); yield 12;
    S.impact(2); WCOL.forEach((c, i) => fx.ring(it.x, g - 30, c, 6, 60 + i * 26, 26 + i * 3)); S.blast(it.x, g - 30, SING, 120, true); soft(S, '#efe2ff', 20, 0.35); S.shake(16, 60); S.sfx('explode'); S.sfx('heavy'); S.music('cut');
    all.forEach((h, i) => { const D = DOWN[h.id], r = ROWS[D[2] || 0]; h.noTidy = true; S.jumpTo(h, D[0], g - r.dy, 24 + (i % 4) * 8, 30 + (i % 5) * 4, D[1]); S.pose(h, 'fall'); h.face = D[0] < it.x ? 1 : -1; S.tween(h, { scale: r.sc }, 30, 'lin'); h.z = r.z; h.row = D[2] || 0; });
    S.fork(function* () { yield 16; S.speed = 1; S.speedLines(false); });
    yield 44; all.forEach(h => { h.noTidy = false; fx.dust(h.x, g, 2, h.face); }); S.sfx('land'); S.music('silence'); yield 20;
    S.cut([kael, it], { zmax: 2.2, margin: 40 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.03, 80, 'lin'); yield 50;
  });

  const solidImg = src => {
      const w = src.width, h = src.height, pr = SW.canvas(w, h), cv = pr[0], x = pr[1]; x.drawImage(src, 0, 0);
      const im = x.getImageData(0, 0, w, h), d = im.data, A = new Uint8Array(w * h);
      for (let p = 0; p < w * h; p++) A[p] = d[p * 4 + 3] > 30 ? 1 : 0;
      const on = (xx, yy) => xx >= 0 && yy >= 0 && xx < w && yy < h && A[yy * w + xx] === 1;
      const V0 = [12, 7, 22], V1 = [150, 112, 220], RIM = [190, 150, 255];
      for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) {
        const p = yy * w + xx, i = p * 4;
        if (A[p]) {
          const r = d[i], g = d[i + 1], b = d[i + 2], l = (0.3 * r + 0.59 * g + 0.11 * b) / 190;
          if (!(r > 215 && l > 0.9)) { const t = Math.pow(Math.min(1, l), 1.6) * 0.85; for (let k = 0; k < 3; k++) d[i + k] = Math.round(V0[k] + (V1[k] - V0[k]) * t); }
          if (!on(xx - 1, yy) || !on(xx + 1, yy) || !on(xx, yy - 1) || !on(xx, yy + 1)) for (let k = 0; k < 3; k++) d[i + k] = Math.round(d[i + k] * 0.4 + RIM[k] * 0.6);
          d[i + 3] = 255;
        } else {
          let near = false; for (let q = -2; q <= 2 && !near; q++) for (let u = -2; u <= 2; u++) if (Math.abs(q) + Math.abs(u) <= 2 && on(xx + u, yy + q)) { near = true; break; }
          if (near) { d[i] = 4; d[i + 1] = 2; d[i + 2] = 9; d[i + 3] = 255; }
        }
      }
      x.putImageData(im, 0, 0);
      const fp = SW.canvas(w, h); fp[1].drawImage(cv, 0, 0); fp[1].globalCompositeOperation = 'source-in'; fp[1].fillStyle = '#c4a6ff'; fp[1].fillRect(0, 0, w, h);   // a violet hit flash, never a white cut-out
      return [cv, fp[0]];
  };
  // (the same solid, dark-violet Vael episode 12 uses; the pale recoloured sheet reads like a ghost)
  // his acting poses (kneel, kneeldown, ...) live on a side sheet ('mv_vael~'): that one is made solid too, so he can kneel
  const solidVael = () => {
    if (art.sheets.mv_vael12) return 'mv_vael12';
    const s = art.sheets.mv_vael; if (!s || !s.img || !s.img.width) return null;
    try {
      const m = solidImg(s.img); art.sheets.mv_vael12 = Object.assign({}, s, { img: m[0], flash: m[1], noSide: true });
      const t = art.sheets['mv_vael~']; if (t && t.img && t.img.width) { const m2 = solidImg(t.img); art.sheets['mv_vael12~'] = Object.assign({}, t, { img: m2[0], flash: m2[1], src: m[0], noSide: true }); }
      return 'mv_vael12';
    } catch (e) { return null; }
  };
  const vaelOn = (S, x, o) => { const v = MV.vaelActor(S, x, Object.assign({ glow: null, shadow: false, scale: 1.12, noAim: true, z: 3 }, o)); v.nom = (o && o.scale) || 1.12; if (v.sheet === 'mv_vael') { const sid = solidVael(); if (sid) v.sheet = sid; } return v; };
  // his candle: a stub of wax in the hand he holds out, its flame lighting his face from below (warm on the violet)
  const vaelKey = (S, v) => { const st = { a: 0, c: 0 }; S.addDraw((c, cx, cy, t) => { if (v.hidden || (st.a <= 0.02 && st.c <= 0.02)) return; const s = v.nom || 1.12, f = v.face;
      const hx = R(v.x + f * 14 * s - cx), hy = R(v.y - 40 * s - cy), fl = (t >> 2) % 3;
      if (st.c > 0.02) { c.globalAlpha = st.c; art.glow(c, hx, hy - 9, 12, '#ffb04a', 0.4); c.fillStyle = '#d8cfc0'; c.fillRect(hx - 1, hy - 6, 3, 7); c.fillStyle = '#a89f92'; c.fillRect(hx + 1, hy - 6, 1, 7); c.fillStyle = '#2a2420'; c.fillRect(hx, hy - 7, 1, 1);
        c.fillStyle = '#ff9a2a'; c.fillRect(hx - 1, hy - 11 - (fl % 2), 3, 4); c.fillStyle = '#ffe9a0'; c.fillRect(hx, hy - 10, 1, 2); c.globalAlpha = 1; }
      if (st.a > 0.02) { const ex = v.x + f * 3 * s - cx, ey = R(v.y - 64 * s - cy), e = Math.max(1, R(s)); [-1, 1].forEach(q => { c.globalAlpha = Math.min(1, st.a * 1.2); c.fillStyle = '#f4ecff'; c.fillRect(R(ex + q * 2.5 * s) - e, ey, e * 2, e); art.glow(c, R(ex + q * 2.5 * s), ey, 4 * s, '#b48cff', 0.5 * st.a); }); c.globalAlpha = 1; }
      if (st.a > 0.02) { c.save(); c.globalCompositeOperation = 'screen'; art.glow(c, R(v.x + f * 3 * s - cx), R(v.y - 62 * s - cy), 7 * s, '#ffb070', 0.28 * st.a * (0.9 + 0.1 * Math.sin(t * 0.3))); art.glow(c, hx, hy - 8, 12 * s, '#ff9a4a', 0.16 * st.a); c.restore(); } }, 3.5);
    return st; };
  // low and close on him: from the chest up with both horns in the picture, the camera rising slowly toward his face
  const VK = (S, v, z, n, dx) => { z = z || 2.3; const top = v.y - 88 * (v.nom || 1.12), cy = top + 105 / z - 3; S.raw(v.x + (dx || 0) + v.face * 4, cy + 10 / z, z); S.camTo(S.cam.x, cy - 2 / z, z * 1.06, n || 300, 'lin'); solo(S, [v], true); };

  // where the heroes lie after his one real move: [x, pose] (row 1 behind, smaller)
  const DOWN = { sora: [22, 'prone'], pyra: [50, 'kneel'], nyra: [76, 'kneeldown'], brakk: [102, 'kneel'], aldric: [128, 'kneel'], ferra: [154, 'kneeldown'], hollis: [180, 'kneel'], kael: [236, 'prone'],
    rook: [384, 'kneeldown'], nami: [406, 'kneel'], sen: [428, 'kneel'], brann: [450, 'kneeldown'], isolde: [416, 'kneeldown', 1], fenn: [458, 'kneel', 1] };
  const allDown = (S, H, g) => { H.list.forEach(h => { const D = DOWN[h.id], r = ROWS[D[2] || 0]; h.x = h.home = D[0]; h.row = D[2] || 0; h.y = h.gy0 = g - r.dy; h.scale = r.sc; h.z = r.z; S.pose(h, D[1]); h.face = D[0] < 300 ? 1 : -1; }); };

  // ================================================================ ZERO: the hole comes down on them
  MV.scene('e14_l2_zero', function* (S) {
    const set = MV.P('crater_ship'); S.use(set); S.bars = 1; floor(S); S.music('silence'); const g = set.ground; cuts(S); cold(S, 0.3); dressFloor(S, { bx: 452, bsp: 11 }); S.tintCol = DARK; S.tintA = 0.22;
    const H = muster(S, g), kael = H.kael, all = H.list; allDown(S, H, g);
    const it = S.add('itsuki2', { x: 332, y: g, flat: true, face: -1, pose: 'idle', z: 2, scale: 1.32, noAim: true, team: 'e' }), au = { a: 1.5 }, sg = { a: 1 }; v2aura(S, it, au); singularity(S, it, sg);
    // on the floor: Ferra tries to get up and cannot
    S.cut([H.ferra, H.hollis, kael], { zmax: 2.6, margin: 30 }); S.camTo(S.cam.x + 6, S.cam.y, S.cam.z * 1.03, 200, 'lin'); yield 30;
    S.pose(H.ferra, 'rise', 0); yield 30; S.pose(H.ferra, 'kneeldown'); S.sfx('land'); yield 40;
    // the dark point over his head opens, and this time it is low, over all of them
    S.shot(it, 2.6, 0, -6); solo(S, [it], true); S.pose(it, 'pointup'); S.sfx('charge'); S.shake(3, 300); S.music('dread');
    const bh = { x: it.x, y: g - 80, r: 0, a: 1 }; hole(S, bh); S.tween(sg, { a: 0 }, 40, 'lin'); S.tween(bh, { r: 18, y: g - 104, x: 270 }, 90, 'io'); S.camTo(S.cam.x - 20, S.cam.y - 14, 2.2, 90, 'io'); yield 90;
    // the pull: dust along the floor, and everyone on it sliding toward the place under it
    S.addDraw((c, cx, cy, t) => { if (bh.a <= 0) return; for (let i = 0; i < 30; i++) { const ph = 1 - ((t * 0.02 + hsh(11, i)) % 1), x = bh.x + (hsh(12, i) - 0.5) * 460 * ph, y = g - 2 - (g - 2 - bh.y) * (1 - ph) - hsh(13, i) * 20 * ph; c.fillStyle = i % 3 ? '#8a7aa8' : '#cfc6e0'; c.fillRect(R(x - cx), R(y - cy), 2, 1); } }, 7);
    all.forEach((h, i) => { h.tremble = 1; S.fork(function* () { for (let k = 0; k < 400; k++) { if (bh.fr) return; const d = h.x < bh.x ? 1 : -1; if (Math.abs(h.x - bh.x) > 60) h.x += d * 0.04; if (k % 23 === i % 23) fx.dust(h.x - d * 4, g, 1, -d); yield 1; } }); });
    view(S, 40, 1.35); S.camTo(S.cam.x + 8, S.cam.y, 1.4, 200, 'lin'); S.sfx('roar'); S.tween(bh, { r: 26 }, 200, 'lin'); yield 110;
    // Kael tries to stand; his legs will not have it
    S.shot(kael, 3.0, 0, 8); solo(S, [kael]); yield 20; S.pose(kael, 'kneeldown'); kael.face = 1; yield 30; yield* MV.ep14.stand(S, kael); S.pose(kael, 'rise', 0); yield 30; S.pose(kael, 'kneeldown'); S.sfx('land'); fx.dust(kael.x, g, 2, 1); yield 16;
    yield* say(S, 'kael', '……还没……完。', { pose: 'kneeldown', keep: true, cps: 6, hold: 10 });
    // he walks over to stand above Kael
    S.cut([kael, it], { zmax: 2.2, margin: 40 }); S.go(it, 284, 0.5, 'walk', 'idle'); yield 100; it.face = -1;
    S.shot(it, 2.6, 0, -6); solo(S, [it], true);
    yield* say(S, it, '这回，数到零。', { pose: 'pointup', keep: true, cps: 6, hold: 16 });
    // the hole comes down
    S.raw(250, g - 76, 1.6); S.camTo(250, g - 72, 1.66, 120, 'lin'); S.tween(bh, { y: g - 82, r: 34 }, 120, 'in'); S.shake(6, 120); yield 70;
    S.shot(H.ferra, 3.0, 0, 6); solo(S, [H.ferra]);
    yield* say(S, 'ferra', '火花——！', { pose: 'kneeldown', keep: true, cps: 10, hold: 0, push: 0 });
    // and stops. A seam of violet light opens across the sky; nothing moves
    const seam = { k: 0, a: 1 }; S.addDraw((c, cx, cy, t) => { if (seam.k <= 0) return; const n = R(60 * seam.k); c.globalAlpha = seam.a; for (let i = 0; i < n; i++) { const x = 360 - i * 4.4, y = 12 + Math.sin(i * 1.7) * 5 + i * 0.5; art.glow(c, R(x - cx), R(y - cy), 8, VIO, 0.4); c.fillStyle = i % 3 ? '#f0d6ff' : '#ffffff'; c.fillRect(R(x - cx) - 1, R(y - cy), 6, 3); } c.globalAlpha = 1; }, -30);
    S.music('cut'); S.sfx('tele'); bh.fr = 1; S.tweens.length = 0; all.forEach(h => { h.tremble = 0; }); S.raw(250, 72, 1.3); solo(S, [], true); S.tween(seam, { k: 1 }, 30, 'out'); S.shakeT = 0; yield 40;
    yield* say(S, 'vael', '……够了。', { cps: 5, hold: 30, push: 0 });
    S.shot(it, 2.6, 0, -6); solo(S, [it], true); S.pose(it, 'lookup'); yield 70;
  });

  // ================================================================ THE CROWN TURNS ON ITS OWN
  MV.scene('e14_m_trap', function* (S) {
    const set = MV.P('crater_ship'); S.use(set); S.bars = 1; floor(S); S.music('vael'); const g = set.ground; cuts(S); cold(S, 0.3); dressFloor(S, { bx: 452, bsp: 11 }); S.tintCol = DARK; S.tintA = 0.24;
    const H = muster(S, g), kael = H.kael, all = H.list; allDown(S, H, g);
    const it = S.add('itsuki2', { x: 284, y: g, flat: true, face: -1, pose: 'lookup', z: 2, scale: 1.32, noAim: true, team: 'e' }), au = { a: 1.5 }; v2aura(S, it, au);
    const bh = { x: 270, y: g - 82, r: 34, a: 1 }; hole(S, bh);
    const seam = { a: 1 }; S.addDraw((c, cx, cy) => { if (seam.a <= 0) return; c.globalAlpha = seam.a; for (let i = 0; i < 60; i++) { const x = 360 - i * 4.4, y = 12 + Math.sin(i * 1.7) * 5 + i * 0.5; art.glow(c, R(x - cx), R(y - cy), 8, VIO, 0.4); c.fillStyle = i % 3 ? '#f0d6ff' : '#ffffff'; c.fillRect(R(x - cx) - 1, R(y - cy), 6, 3); } c.globalAlpha = 1; }, -30);
    // he comes down out of the seam, slowly, and stands on the crater floor between Itsuki and the right-hand line
    const vael = vaelOn(S, 344, { y: 40, fly: true, pose: 'idle' });
    S.addDraw((c, cx, cy, t) => { const p = 0.5 + 0.5 * Math.sin(t * 0.05); art.glow(c, R(vael.x - cx), R(vael.y - 40 - cy), 40, VIO, 0.22 + 0.08 * p); }, 2.5);
    S.raw(300, 120, 1.25); S.camTo(320, 150, 1.5, 180, 'io'); S.tween(vael, { y: g }, 180, 'io'); S.tween(seam, { a: 0 }, 200, 'lin'); yield 184; vael.fly = false; S.sfx('land'); fx.ring(vael.x, g, VIO, 4, 50, 20); fx.dust(vael.x, g, 3, 1); fx.dust(vael.x, g, 3, -1);
    // he lifts a hand and the hole is gone, as if it had never been anything
    const key0 = vaelKey(S, vael); S.tween(key0, { a: 0.7 }, 30, 'out'); vael.face = 1;
    S.frame([it, vael], { zmax: 1.7, frames: 0 }); S.cam.y -= 8; yield 20; vael.face = -1; S.pose(vael, 'cast'); S.sfx('tele'); S.tween(bh, { r: 0 }, 30, 'in'); yield 30; bh.a = 0; fx.ring(bh.x, bh.y, SING, 4, 50, 16); S.pose(vael, 'idle'); yield 20;
    // his hand, close: the crown's fingers closed on nothing, and the hole is gone
    S.raw(vael.x - 20, g - 46, 3.4); solo(S, [vael], true); S.pose(vael, 'cast', 1); yield 36; S.pose(vael, 'idle');
    // a candle in that hand now, the first light on his face
    const key = vaelKey(S, vael); S.sfx('blip', 300); S.tween(key, { c: 1, a: 1 }, 24, 'out'); key0.a = 0; vael.face = 1; VK(S, vael, 2.3, 400); yield 24;
    // he turns his head to the boy on the name
    S.fork(function* () { yield 20; vael.face = -1; S.sfx('swing'); });
    yield* say(S, 'vael', '一树……你又往上走了一层。', { cps: 6, hold: 16, push: 0 });
    S.pose(it, 'idle'); it.face = 1; S.shot(it, 2.8, 0, 6); solo(S, [it], true);
    yield* say(S, it, '主上。他们，还没数完。', { pose: 'bow', keep: true, cps: 7, hold: 10 });
    // the floor hears it: the champion on his knees, the old man beside him
    S.shot(kael, 3.2, 0, 8); solo(S, [kael]); S.pose(it, 'idle'); S.fork(function* () { yield 60; S.cut([H.ferra, H.hollis], { zmax: 2.8, margin: 26 }); S.pose(H.hollis, 'lookup'); });
    yield* say(S, 'vael', '这一次，朕没有先派你。', { cps: 6, hold: 10 });
    // Itsuki raises his head slowly
    S.shot(it, 3.4, 0, 6); solo(S, [it], true); S.pose(it, 'headdown'); yield 24; S.pose(it, 'idle'); yield 12; S.pose(it, 'lookup'); yield 30;
    VK(S, vael, 2.3, 300); vael.face = 1; S.fork(function* () { yield 40; vael.face = -1; S.sfx('swing'); });
    yield* say(S, 'vael', '就是怕你，再学下去。', { cps: 6, hold: 10, push: 0 });
    S.shot(it, 3.6, 0, 6); solo(S, [it], true); S.pose(it, 'shock'); S.emote(it, '!', 30); yield 36; S.pose(it, 'idle');
    S.raw(vael.x - 20, g - 46, 3.4); solo(S, [vael], true); S.pose(vael, 'cast', 1); S.camTo(S.cam.x, S.cam.y, 3.6, 200, 'lin');
    yield* say(S, 'vael', '……你果然学了。', { cps: 5, hold: 24, push: 0 }); S.pose(vael, 'idle');
    // the trap: a box of violet lines folds shut round him, and the air round it cracks
    const tp = { x: it.x, y: g - 30, w: 52, h: 76, s: 1, k: 0, cr: 0, a: 1 }, CR = [];
    for (let i = 0; i < 10; i++) { const pts = [], an = hsh(31, i) * PI * 2; let x = 0, y = 0; for (let k = 0; k < 7; k++) { x += Math.cos(an + (hsh(32 + k, i) - 0.5) * 1.6) * 9; y += Math.sin(an + (hsh(40 + k, i) - 0.5) * 1.6) * 7; pts.push([x, y]); } CR.push(pts); }
    const line = (c, x0, y0, x1, y1, cl) => { const n = Math.max(1, R(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); c.fillStyle = cl; for (let k = 0; k <= n; k++) c.fillRect(R(x0 + (x1 - x0) * k / n), R(y0 + (y1 - y0) * k / n), 1, 1); };
    S.addDraw((c, cx, cy, t) => { if (tp.a <= 0.02) return; const x = tp.x - cx, y = (tp.fly ? tp.y : g - tp.h * tp.s / 2 - 1) - cy, w = tp.w * tp.s / 2, h = tp.h * tp.s / 2, d = 9 * tp.s, k = tp.k;
      c.globalAlpha = tp.a;
      // the cracks in the air, out from its corners
      CR.forEach((pts, i) => { const ox = x + (i % 2 ? w : -w), oy = y + (i % 3 ? h : -h) * 0.8, m = R(pts.length * tp.cr); let px = ox, py = oy; for (let q = 0; q < m; q++) { const nx = ox + pts[q][0], ny = oy + pts[q][1]; line(c, px, py, nx, ny, q % 2 ? '#f0d6ff' : VIO); px = nx; py = ny; } });
      if (k > 0) { art.glow(c, R(x), R(y), 40 * tp.s, VIO, 0.3 * k); c.globalAlpha = tp.a * 0.22 * k; c.fillStyle = '#2a0a4a'; c.fillRect(R(x - w), R(y - h), R(w * 2), R(h * 2)); c.globalAlpha = tp.a;
        const F = [[-w, -h], [w, -h], [w, h], [-w, h]], E = [[0, 1], [1, 2], [2, 3], [3, 0]];
        E.forEach((e, i) => { const a = F[e[0]], b = F[e[1]], f = Math.max(0, Math.min(1, k * 4 - i)); if (f <= 0) return;
          line(c, x + a[0] + d, y + a[1] - d, x + a[0] + d + (b[0] - a[0]) * f, y + a[1] - d + (b[1] - a[1]) * f, '#8a5ad8');
          line(c, x + a[0], y + a[1], x + a[0] + (b[0] - a[0]) * f, y + a[1] + (b[1] - a[1]) * f, (t >> 2) % 2 ? '#f0d6ff' : '#ffffff');
          if (f >= 1) line(c, x + a[0], y + a[1], x + a[0] + d, y + a[1] - d, '#b48cff'); }); }
      c.globalAlpha = 1; }, 8);
    // whatever the framing hides, the boy in the box stays in the box (no empty cube on a cut)
    S.fork(function* () { for (; ;) { if (tp.fly || tp.a <= 0.02) return; if (tp.k > 0.05 && it.hidden) it.hidden = false; yield 1; } });
    S.frame([it, vael], { zmax: 1.7, frames: 0 }); S.cam.y -= 8; S.pose(vael, 'special'); S.sfx('charge'); S.shake(3, 120); S.tween(tp, { cr: 1 }, 50, 'out'); S.tween(tp, { k: 1 }, 60, 'io'); yield 70; S.sfx('perfect'); S.pose(vael, 'idle');
    S.shot(it, 3.4, 0, 4); solo(S, [it], true); it.face = 1; S.pose(it, 'cross');
    yield* say(S, it, '主上说过，他们会自己咬起来。', { cps: 7, hold: 10, pose: 'cross', keep: true });
    // the ones on the floor hear it: the champion's face, then the swordsman's
    S.shot(kael, 3.2, 0, 8); solo(S, [kael]); S.pose(kael, 'kneelup'); S.fork(function* () { yield 70; S.shot(H.sen, 3.2, 0, 6); solo(S, [H.sen]); });
    yield* say(S, it, '……先咬起来的，是我们。', { cps: 6, hold: 20, push: 1.04 });
    VK(S, vael, 2.3, 300, 4);
    yield* say(S, 'vael', '一颗会滴答的炸弹，朕不能放在身边。', { cps: 7, hold: 10, push: 0 });
    // he raises the hand with the candle toward the box on the last word
    // his candle hand, close, closing toward the box on the last word
    S.raw(vael.x - 20, g - 46, 3.6); solo(S, [vael], true); S.fork(function* () { yield 50; S.pose(vael, 'cast'); S.sfx('tele'); S.tween(tp, { k: 1.2 }, 20, 'out'); });
    yield* say(S, 'vael', '朕怕的——是你。', { cps: 5, hold: 30, push: 0 }); S.pose(vael, 'idle');
    // wide: the box on the crater floor, the party on their knees in front of it; it shrinks where everyone can see
    S.raw(it.x - 30, g - 42, 1.7); solo(S, [it, kael, H.sen, H.rook], false); S.tween(tp, { s: 0.8 }, 70, 'io'); S.sfx('charge'); S.shake(3, 70);
    yield* say(S, it, '我会回来的。', { pose: 'cross', keep: true, cps: 6, hold: 16, push: 0 });
    // the box closes a little more on every line; between them, the floor
    S.shot(kael, 3.0, 0, 14); solo(S, [kael, it]); S.pose(kael, 'kneelup'); S.tween(tp, { s: 0.72 }, 90, 'io');
    yield* say(S, it, '下次见到你，我会数——', { pose: 'cross', keep: true, cps: 6, hold: 10 });
    S.shot(it, 3.6, 0, 4); solo(S, [it], true); S.pose(it, 'glare'); S.tween(tp, { s: 0.64 }, 90, 'io'); S.camTo(S.cam.x, S.cam.y - 2, 3.9, 200, 'lin'); S.shake(2, 60);
    yield* say(S, it, '数你要多久，才断气。', { pose: 'glare', keep: true, cps: 6, hold: 30 });
    // Vael closes his hand: the box folds down to a point and is thrown away into the dark
    S.frame([it, vael], { zmax: 1.7, frames: 0 }); S.cam.y -= 8; S.pose(vael, 'a4'); S.sfx('tele'); tp.y = g - tp.h * tp.s / 2; tp.fly = 1; S.tween(tp, { s: 0.25, y: g - 30 }, 24, 'in'); S.shake(5, 30); yield 18; it.hidden = true; au.a = 0; yield 8;
    S.raw(260, 110, 1.2); const tr = []; S.addDraw((c, cx, cy) => { for (let i = 0; i < tr.length; i++) { const p = tr[i], q = i / tr.length; c.globalAlpha = q * 0.8; c.fillStyle = i % 3 ? VIO : '#ffffff'; c.fillRect(R(p[0] - cx) - 1, R(p[1] - cy) - 1, 3, 3); } c.globalAlpha = 1; }, 8);
    S.sfx('dash'); S.tween(tp, { x: tp.x - 230, y: -60 }, 40, 'in'); S.fork(function* () { for (let k = 0; k < 60; k++) { tr.push([tp.x, tp.y]); if (tr.length > 16) tr.shift(); yield 1; } tr.length = 0; });
    yield 40; tp.a = 0; S.sfx('explode'); fx.ring(30, 10, VIO, 2, 30, 20); yield 50;
    S.music('silence'); S.pose(vael, 'idle'); yield 60;
  });

  // ---- up in the ship, the last candle: nobody there to watch it go out
  MV.scene('e14_n_candle', function* (S) {
    const set = MV.P('ship_hall'); S.open(set, { fade: 30 }); const g = set.ground; S.music('silence'); S.tintCol = DARK; S.tintA = 0.18;
    S.props([['banner', 40, { sym: 'crown', col: 'violet', h: 92, z: -4 }], ['banner', 170, { sym: 'crown', col: 'violet', h: 92, z: -4 }], ['banner', 300, { sym: 'crown', col: 'violet', h: 92, z: -4 }],
      ['torch', 470, { h: 36, z: 2 }], ['torch', 8, { h: 36, z: 2 }]]);
    // fourteen candles on iron stands down the hall, one for each of his warriors; thirteen are smoke, one still burns
    const CX = i => 70 + i * 22, cand = { out: 0, fl: 1, n: 0 };
    S.addDraw((c, cx, cy, t) => {
      for (let i = 0; i < 14; i++) { const x = R(CX(i) - cx), y = R(g - cy), lit = i >= cand.n && !(i === 13 && cand.out);
        c.fillStyle = '#1a1424'; c.fillRect(x - 3, y - 2, 7, 2); c.fillRect(x, y - 16, 1, 14); c.fillStyle = '#3a2e4e'; c.fillRect(x - 4, y - 17, 9, 2);
        c.fillStyle = '#d8cfc0'; c.fillRect(x - 1, y - 27, 3, 10); c.fillStyle = '#a89f92'; c.fillRect(x + 1, y - 27, 1, 10); c.fillStyle = '#efe8da'; c.fillRect(x - 1, y - 27, 1, 3);
        c.fillStyle = '#2a2420'; c.fillRect(x, y - 29, 1, 2);
        if (lit) { const fl = (t >> 2) % 3; art.glow(c, x + 1, y - 32, 12, '#ffb04a', 0.55 * cand.fl); c.globalAlpha = cand.fl; c.fillStyle = '#ff9a2a'; c.fillRect(x - 1, y - 33 - fl % 2, 3, 4); c.fillStyle = '#ffe9a0'; c.fillRect(x, y - 32, 1, 2); c.globalAlpha = 1; }
        else for (let k = 0; k < 6; k++) { const ph = (t * 0.35 + k * 8 + i * 5) % 44; c.globalAlpha = 0.45 * (1 - ph / 44); c.fillStyle = '#9a90aa'; c.fillRect(R(x + Math.sin(ph * 0.18 + i) * 2), R(y - 31 - ph), 1, 2); }
        c.globalAlpha = 1; } }, 1);
    // along the dead candles to the one still burning; the throne behind is empty
    // fourteen, one for each of his warriors; they go out down the row as the camera passes, one for every one who fell
    // first the whole row, all fourteen burning
    S.camSet(CX(6.5), g - 40, 1.55); S.camTo(CX(6.5), g - 38, 1.65, 110, 'lin'); yield 100;
    S.camSet(CX(1), g - 34, 3.0); S.camTo(CX(11), g - 34, 3.0, 230, 'lin'); yield 20;
    for (let i = 0; i < 13; i++) { cand.n = i + 1; S.sfx('blip', 200 + i * 20); fx.spark(CX(i) + 1, g - 32, '#9a90aa', 3, 0.6); yield 16; }
    S.camSet(CX(13) - 6, g - 36, 3.6); S.camTo(CX(13) - 6, g - 36, 3.75, 140, 'lin'); yield 60;
    S.tween(cand, { fl: 0.3 }, 30, 'io'); yield 34; cand.out = 1; S.sfx('tele'); fx.spark(CX(13) + 1, g - 32, '#ffd24a', 6, 1); yield 70;
    yield* S.close(24);
  });

  // ================================================================ AND HE TURNS TO THEM
  MV.scene('e14_o_turn', function* (S) {
    const set = MV.P('crater_ship'); S.open(set, { fade: 24 }); floor(S); S.music('vael'); const g = set.ground; cuts(S); cold(S, 0.3); dressFloor(S, { bx: 452, bsp: 11 }); S.tintCol = DARK; S.tintA = 0.24;
    const H = muster(S, g), kael = H.kael, all = H.list; allDown(S, H, g); S.pose(kael, 'kneeldown'); kael.face = 1;
    const vael = vaelOn(S, 344, { face: -1, pose: 'idle' });
    S.addDraw((c, cx, cy, t) => { const p = 0.5 + 0.5 * Math.sin(t * 0.05); art.glow(c, R(vael.x - cx), R(vael.y - 40 - cy), 40, VIO, 0.22 + 0.08 * p); }, 2.5);
    // the heroes, alive, on the floor: they look up at him
    S.cut([H.ferra, H.hollis], { zmax: 2.6, margin: 30 }); S.camTo(S.cam.x + 6, S.cam.y, S.cam.z * 1.03, 160, 'lin'); yield 40; S.pose(H.ferra, 'kneel'); S.pose(H.hollis, 'kneel'); yield 60;
    S.cut([H.rook, H.nami, H.sen], { zmax: 2.6, margin: 30 }); S.camTo(S.cam.x - 6, S.cam.y, S.cam.z * 1.03, 160, 'lin'); yield 30; S.pose(H.rook, 'kneel'); yield 60;
    S.shot(kael, 3.2, 0, 8); solo(S, [kael]); yield 20; S.pose(kael, 'kneel'); S.sfx('land'); yield 40;
    const key = vaelKey(S, vael); key.a = 1; key.c = 0;
    VK(S, vael, 2.3, 260);
    yield* say(S, 'vael', '十四根蜡烛。', { cps: 6, hold: 20 });
    // the kneelers, one face after another, while he counts what is left
    S.cut([H.ferra, H.hollis], { zmax: 2.8, margin: 26 }); S.pose(H.hollis, 'lookup'); S.fork(function* () { yield 70; S.shot(H.sen, 3.2, 0, 6); solo(S, [H.sen]); S.pose(H.sen, 'headdown'); });
    yield* say(S, 'vael', '……一根，也没留下。', { cps: 6, hold: 30 });
    // he steps forward and lifts an unlit candle
    S.frame([kael, vael], { zmax: 2.0, frames: 0 }); S.pose(vael, 'dash'); S.tween(vael, { x: vael.x - 16 }, 14, 'out'); S.sfx('land'); yield 16; S.pose(vael, 'idle'); S.tween(key, { c: 1 }, 20, 'out'); yield 10;
    VK(S, vael, 2.3, 260); S.sfx('roar'); S.shake(3, 80); S.aura(vael, VIO, 90);
    yield* say(S, 'vael', '那就由朕，亲手来点。', { cps: 7, hold: 30, push: 0 });
    S.shot(kael, 3.4, 0, 8); solo(S, [kael]); S.pose(kael, 'kneel'); kael.face = 1; S.camTo(S.cam.x, S.cam.y, 3.6, 120, 'lin'); yield 90;
    yield* S.close(40);
    yield* S.card([{ text: '下一集', size: 40, col: '#e4dcff', ls: 14, y: 400 }, { text: '空洞王冠', size: 130, col: '#ffe27a', ls: 26, y: 530 }, { text: 'NEXT · THE HOLLOW CROWN', size: 28, col: '#c8bce8', ls: 8, y: 680 }], 210, { dim: 1, fin: 24, fout: 30 });
  });
  // what the played parts use (js/story/ch14-stage.js, boss-itsuki14.js); the jobs are written in ch14-stage.js
  const wait = function* () { yield 10; };
  MV.ep14 = Object.assign(MV.ep14 || {}, { hand: wait, call: wait, pierce: wait, stand: wait, WCOL, ELEM, SING, snap: {"alone": [{"id": "sora", "sheet": "sora", "x": -44, "y": 224, "face": -1, "pose": "idle", "hidden": true, "flat": true, "scale": 0.92, "z": 5}, {"id": "pyra", "sheet": "pyra", "x": -54, "y": 224, "face": -1, "pose": "idle", "hidden": true, "flat": true, "scale": 0.92, "z": 5}, {"id": "nyra", "sheet": "nyra", "x": -64, "y": 224, "face": -1, "pose": "idle", "hidden": true, "flat": true, "scale": 0.92, "z": 5}, {"id": "brakk", "sheet": "brakk", "x": -74, "y": 224, "face": -1, "pose": "idle", "hidden": true, "flat": true, "scale": 0.92, "z": 5}, {"id": "aldric", "sheet": "aldric", "x": -44, "y": 224, "face": -1, "pose": "idle", "hidden": true, "flat": true, "scale": 0.92, "z": 5}, {"id": "ferra", "sheet": "ferra", "x": -54, "y": 224, "face": -1, "pose": "idle", "hidden": true, "flat": true, "scale": 0.92, "z": 5}, {"id": "kael", "sheet": "kael", "x": 214, "y": 224, "face": 1, "pose": "guard", "hidden": false, "flat": true, "scale": 0.92, "z": 5}, {"id": "hollis", "sheet": "hollis", "x": -74, "y": 216, "face": -1, "pose": "idle", "hidden": true, "flat": true, "scale": 0.8, "z": 1}, {"id": "nami", "sheet": "nami", "x": 524, "y": 224, "face": 1, "pose": "idle", "hidden": true, "flat": true, "scale": 0.92, "z": 5}, {"id": "sen", "sheet": "sen", "x": 534, "y": 224, "face": 1, "pose": "idle", "hidden": true, "flat": true, "scale": 0.92, "z": 5}, {"id": "brann", "sheet": "brann", "x": 544, "y": 224, "face": 1, "pose": "idle", "hidden": true, "flat": true, "scale": 0.92, "z": 5}, {"id": "isolde", "sheet": "isolde", "x": 554, "y": 224, "face": 1, "pose": "idle", "hidden": true, "flat": true, "scale": 0.92, "z": 5}, {"id": "rook", "sheet": "rook", "x": 524, "y": 224, "face": 1, "pose": "idle", "hidden": true, "flat": true, "scale": 0.92, "z": 5}, {"id": "fenn", "sheet": "fenn", "x": 534, "y": 216, "face": 1, "pose": "idle", "hidden": true, "flat": true, "scale": 0.8, "z": 1}, {"id": "itsuki", "sheet": "itsuki", "x": 258, "y": 224, "face": -1, "pose": "guard", "hidden": false, "flat": true, "scale": 1, "z": 2}], "sen": [{"id": "sora", "sheet": "sora", "x": 26, "y": 224, "face": 1, "pose": "guard", "hidden": false, "flat": true, "scale": 0.92, "z": 5}, {"id": "pyra", "sheet": "pyra", "x": 52, "y": 224, "face": 1, "pose": "guard", "hidden": false, "flat": true, "scale": 0.92, "z": 5}, {"id": "nyra", "sheet": "nyra", "x": 80, "y": 224, "face": 1, "pose": "guard", "hidden": false, "flat": true, "scale": 0.92, "z": 5}, {"id": "brakk", "sheet": "brakk", "x": 110, "y": 224, "face": 1, "pose": "guard", "hidden": false, "flat": true, "scale": 0.92, "z": 5}, {"id": "aldric", "sheet": "aldric", "x": 140, "y": 224, "face": 1, "pose": "guard", "hidden": false, "flat": true, "scale": 0.92, "z": 5}, {"id": "ferra", "sheet": "ferra", "x": 168, "y": 224, "face": 1, "pose": "guard", "hidden": true, "flat": true, "scale": 0.92, "z": 5}, {"id": "kael", "sheet": "kael", "x": 198, "y": 224, "face": 1, "pose": "guard", "hidden": false, "flat": true, "scale": 0.92, "z": 5}, {"id": "hollis", "sheet": "hollis", "x": 182, "y": 216, "face": 1, "pose": "guard", "hidden": true, "flat": true, "scale": 0.8, "z": 1}, {"id": "nami", "sheet": "nami", "x": 318, "y": 224, "face": -1, "pose": "guard", "hidden": false, "flat": true, "scale": 0.92, "z": 5}, {"id": "sen", "sheet": "sen", "x": 286, "y": 224, "face": -1, "pose": "guard", "hidden": false, "flat": true, "scale": 0.92, "z": 5}, {"id": "brann", "sheet": "brann", "x": 360, "y": 224, "face": -1, "pose": "guard", "hidden": true, "flat": true, "scale": 0.92, "z": 5}, {"id": "isolde", "sheet": "isolde", "x": 390, "y": 224, "face": -1, "pose": "guard", "hidden": false, "flat": true, "scale": 0.92, "z": 5}, {"id": "rook", "sheet": "rook", "x": 420, "y": 224, "face": -1, "pose": "guard", "hidden": false, "flat": true, "scale": 0.92, "z": 5}, {"id": "fenn", "sheet": "fenn", "x": 345, "y": 216, "face": -1, "pose": "guard", "hidden": true, "flat": true, "scale": 0.8, "z": 1}, {"id": "itsuki2", "sheet": "itsuki", "x": 250, "y": 224, "face": -1, "pose": "guard", "hidden": false, "flat": true, "scale": 1.2, "z": 2}]} });
  MV.ep14.pre = {
    e14_e2_last: function (S) {
    const set = MV.P('crater_ship'); S.use(set); S.bars = 1; floor(S); S.music('silence'); const g = set.ground; cuts(S); cold(S); dressFloor(S);
      return g; },
    e14_h_answer: function (S) {
    const set = MV.P('crater_ship'); S.use(set); S.bars = 1; floor(S); S.music('finale_battle'); const g = set.ground; cuts(S); cold(S, 0.3); dressFloor(S, { bx: 452, bsp: 11 });
      return g; }
  };
})();
