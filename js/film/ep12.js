'use strict';
// Shattered Worlds - The Hollow Crown, episode 12: VAEL DESCENDS, as scenes for story mode (chapter 12). The film's own
// scene scripts. The three duels the film ran as live duels (Corvin and Sora on the bridge, Opal and Brakk in the hidden
// village, Sen and Orin in the lantern street) are staged by hand on the same sets, and Kael's six blows at Itsuki in the
// Ash Dunes are played (js/story/ch12-stage.js).
// The words are the film's Chinese; the English is in js/film/ep12-lines.js.
(function () {
  const MV = window.MV, SW = window.SW, fx = SW.fx, art = SW.art, G = SW.game, VIO = '#b48cff';
  MV.CHAMPS = ['vega', 'noct', 'mira', 'corvin', 'lux', 'opal', 'tessa', 'orin', 'hex', 'apis', 'slick', 'mika', 'ryo', 'rue'];
  // later episodes break crowns: keep a shared helper if no one else made one
  if (!MV.crownBreak) MV.crownBreak = (S, a) => { a = S.who(a); S.impact(3); S.flash(VIO, 14); S.shake(8, 24); S.sfx('perfect'); S.sfx('explode'); fx.spark(a.x, a.y - 46, VIO, 26, 4); fx.ring(a.x, a.y - 46, '#efe2ff', 4, 70, 26); a.crown = false; };

  // a slow push on whatever the camera holds, so that no shot stands still for a whole line
  const push = (S, frames, k) => S.fork(function* () { yield 24; S.camTo(S.cam.x, S.cam.y, S.cam.z * (k || 1.07), frames || 400, 'lin'); });
  // a real close-up (waist up): S.shot 'close' only frames the whole body at these sprite sizes
  const face = (S, a, dx, z) => { z = z || 4.2; const s = a.scale || 1, low = /^kneel|sit/.test(a.pose) ? 9 : 0; S.camSet(a.x + (dx || 0), a.y - (30 - low) * s, z); };
  const arrive = function* (a) { yield 3; while (a.pose === 'walk' || a.pose === 'run') yield 1; };

  // ---- the Call: a violet crown comes down out of the dark and closes on a beaten head
  const HEADY = { kneel: 35, kneeldown: 27, kneelup: 37, sit: 31, bow: 34, headdown: 44 };
  // resist = { n: frames, col: aura colour }: the crown stops a hand above the head and is pushed back before it closes
  const crownDrop = (S, a, delay, quiet, resist) => S.fork(function* () {
    yield delay || 0; const st = { y: -99, on: true, dx: 0 }, y1 = a.y - (HEADY[a.pose] || 46) * a.scale - 2, y0 = y1 - 150, yr = resist ? y1 - 20 : y1;
    const d = S.addDraw((c, cx, cy) => { if (!st.on) return; const x = Math.round(a.x + st.dx - cx), y = Math.round(st.y - cy); c.globalAlpha = 0.3; c.fillStyle = VIO; c.fillRect(x - 1, y - 34, 2, 30); c.globalAlpha = 1; art.glow(c, x, y, 9, VIO, 0.6); c.fillStyle = VIO; c.fillRect(x - 5, y, 10, 2); [[-5, -3], [-1, -4], [3, -3]].forEach(p => c.fillRect(x + p[0], y + p[1], 2, 3)); c.fillStyle = '#efe2ff'; c.fillRect(x - 5, y, 10, 1); }, 8);
    for (let i = 1; i <= 26; i++) { const t = i / 26; st.y = y0 + (yr - y0) * t * t; yield 1; }
    if (resist) {
      a.tremble = 1; S.aura(a, resist.col, resist.n); S.sfx('charge'); S.sfx('perfect'); fx.ring(a.x, yr + 4, resist.col, 3, 30, 14);
      for (let i = 0; i < resist.n; i++) { st.dx = (i >> 2) % 2 ? 1 : -1; st.y = yr + Math.sin(i * 0.7) * 1.5 - Math.min(6, i * 0.2) * (i < resist.n * 0.6 ? 1 : 0); if (i % 9 === 0) { fx.spark(a.x, yr + 6, i % 18 ? resist.col : '#efe2ff', 6, 2); S.shake(2, 6); } if (i === Math.round(resist.n * 0.6)) S.sfx('awaken'); yield 1; }
      st.dx = 0; const ys = st.y; for (let i = 1; i <= 24; i++) { st.y = ys + (y1 - ys) * (i / 24) * (i / 24); yield 1; }
    }
    st.on = false; S.draws.splice(S.draws.indexOf(d), 1); a.crown = true; a.flash = 8; if (!quiet) S.flash(VIO, 8); S.sfx('tele'); fx.ring(a.x, y1, VIO, 3, 28, 14); fx.spark(a.x, y1, '#efe2ff', 10, 2); a.tremble = 1; yield 28; a.tremble = 0;
  });
  // a hit that decides something, held: cut close on the one it lands on, slow, a ring and sparks, a frozen beat
  const held = (S, v, col) => { S.cut([v], { zmax: 3.6, margin: 10 }); S.speed = 0.4; S.speedLines(true, col); fx.ring(v.x, v.y - 24, col, 4, 40, 18); fx.ring(v.x, v.y - 24, '#ffffff', 3, 24, 12); fx.spark(v.x, v.y - 24, '#ffffff', 16, 3); S.freeze = 14; v.flash = 8; S.sfx('perfect'); };
  // six boxes, one for each of Kael's blows, struck through as Itsuki counts them ("不算")
  const tally = S => { const st = { n: 0, a: 0 }; const f = c => { if (st.a <= 0) return; c.globalAlpha = st.a; for (let i = 0; i < 6; i++) { const x = 190 + i * 118, y = 196, on = i < st.n;
      c.fillStyle = 'rgba(8,4,16,0.72)'; c.fillRect(x - 48, y - 48, 96, 96); c.strokeStyle = on ? '#ffe27a' : '#5a4a7a'; c.lineWidth = 5; c.strokeRect(x - 48, y - 48, 96, 96); MV.txt(c, '一二三四五六'[i], x, y, 58, on ? '#ffe27a' : '#7a6a98', {});
      if (on) { c.strokeStyle = '#ff5a6a'; c.lineWidth = 9; c.beginPath(); c.moveTo(x - 40, y - 40); c.lineTo(x + 40, y + 40); c.stroke(); } }
    if (st.n > 0) MV.txt(c, '不算', 190 + 6 * 118 - 10, 196, 56, '#ff8a9a', { align: 'left' }); c.globalAlpha = 1; };
    S.caps.push(f); st.off = () => { const i = S.caps.indexOf(f); if (i >= 0) S.caps.splice(i, 1); }; return st; };
  // the crowned get up and go where the voice tells them
  const rise = (S, a, d) => S.fork(function* () { yield d || 0; S.pose(a, 'rise', 1); yield 12; S.pose(a, 'headdown'); });

  // The Ash Dunes as a film set: the duel stage's own backdrop and dirt floor
  MV.img('/assets/source/surface.png'); ['crater_tear', 'crater_ship', 'legion', 'ship_hall', 'aurelia_fall', 'surface_fire', 'deep_violet'].forEach(n => MV.img(MV.srcOf(n)));
  MV.img('/assets/source/ult_corvin.png'); MV.img('/assets/source/ult_opal.png'); MV.img('/assets/source/ult_orin.png');   // (asked for early, so no shot waits for them)
  const dunes = () => MV.paintSet({ id: 'dunes_stage', layers: [{ src: '/assets/source/surface.png' }], ground: 222 });
  // three ridges of dune in front of the backdrop, so the place reads as sand (the stilt village sinks behind them)
  const DUNE = [[114, 10, 0.021, 1, 4, 0.047, '#e2ad70', '#f3d29a', '#cf9a62'], [152, 12, 0.017, 2.5, 4, 0.039, '#cf8e52', '#eab878', '#b57844'], [188, 8, 0.024, 0.7, 3, 0.061, '#b97a44', '#dca064', '#9c6034']];
  const duneRidges = S => { const g = S.set.ground; S.addDraw((c, cx, cy) => {
    DUNE.forEach(d => { const crest = x => Math.round(d[0] + d[1] * Math.sin(x * d[2] + d[3]) + d[4] * Math.sin(x * d[5])); for (let sx = 0; sx < 480; sx++) { const x = sx + cx, y = crest(x), dy = crest(x + 1) - y, top = Math.round(y - cy), bot = Math.round(g + 4 - cy);
      if (bot <= top) continue; const sl = d[1] * d[2] * Math.cos(x * d[2] + d[3]) + d[4] * d[5] * Math.cos(x * d[5]), lee = sl > 0.1; c.fillStyle = lee ? d[8] : d[6]; c.fillRect(sx, top, 1, bot - top); c.fillStyle = lee ? d[6] : d[7]; c.fillRect(sx, top, 1, 2);
        if (!lee) { c.fillStyle = d[8]; c.fillRect(sx, top + 9 + Math.round(3 * Math.sin(x * 0.09)), 1, 1); } } });
  }, -80); };
  const sand = S => { const g = S.set.ground; duneRidges(S); S.addDraw((c, cx, cy) => {
    const y = g - cy; c.fillStyle = '#9a5a30'; c.fillRect(0, y, 480, 60); c.fillStyle = '#e8c48a'; c.fillRect(0, y, 480, 1); c.fillStyle = '#d08a4a'; c.fillRect(0, y + 1, 480, 2);
    c.fillStyle = '#84492a'; for (let i = 0; i < 60; i++) c.fillRect((i * 53) % 480, y + 5 + (i * 7) % 12, 6 + (i % 3) * 3, 1);
    c.fillStyle = '#d08a4a'; for (let i = 0; i < 26; i++) c.fillRect((i * 97 + 11) % 480, y + 6 + (i * 5) % 10, 2, 1);
    c.fillStyle = '#4a2a1c'; c.fillRect(0, y + 19, 480, 40); c.fillStyle = '#6a3c24'; c.fillRect(0, y + 18, 480, 1);
  }, -60); };
  // sand on the wind: low streaks blowing across the dunes (k = how much)
  const sandWind = (S, k) => { const g = S.set.ground, n = Math.round(70 * (k || 1)); S.addDraw((c, cx, cy, t) => { for (let i = 0; i < n; i++) { const sp = 2.2 + (i % 4) * 0.9, sx = ((i * 131 + t * sp) % 560) - 40, sy = Math.round(g - cy - ((i * 37) % 70) - (i % 5 === 0 ? 50 : 0) + Math.sin(t * 0.05 + i) * 3), l = 4 + (i % 4) * 3; c.globalAlpha = i % 3 ? 0.6 : 0.75; c.fillStyle = i % 3 ? '#fff3d6' : '#9a5e32'; c.fillRect(Math.round(sx), sy, l, 1); } c.globalAlpha = 1; }, 9); };
  // low wreckage in the sand behind the fighters, so a mid shot still shows where they are; and the crown's
  // shadow lying across the sand from x 232 on (the ship hangs over it), its edge breathing as the haze moves
  const dunesProps = S => { const g = S.set.ground;
    S.addDraw((c, cx, cy, t) => { const ex = 232 + Math.round(5 * Math.sin(t * 0.012)), y0 = Math.round(104 - cy), y1 = Math.round(g + 40 - cy); c.fillStyle = '#2a1240';
      for (let sx = 0; sx < 480; sx++) { const x = sx + cx, d = x - ex; if (d < -8) continue; c.globalAlpha = d >= 8 ? 0.3 : 0.3 * (d + 8) / 16; c.fillRect(sx, y0, 1, y1 - y0); }
      c.globalAlpha = 1; }, -50);
    return S.props([['car', 34, { w: 64, col: 'rust', z: -3, dy: 6 }], ['scrap', 452, { w: 40, h: 14, v: 2, z: 2 }], ['rubble', 404, { w: 30, v: 1, z: -3 }], ['rock', 470, { w: 22, h: 26, v: 6, z: 2 }], ['rubble', 8, { w: 30, v: 4, z: 2 }], ['pipe', 330, { w: 40, h: 4, r: 3, valve: false, z: -2, col: 'rust' }],
      ['pipe', 352, { vert: true, h: 30, r: 3, col: 'rust', valve: false, z: -4 }], ['scrap', 392, { w: 34, h: 10, v: 3, z: -4 }], ['rock', 84, { w: 18, h: 12, v: 2, z: -4 }], ['rubble', 238, { w: 22, v: 5, z: -4 }], ['rubble', 312, { w: 20, v: 2, z: -4 }]]); };

  // the crown-ship hangs over the Dunes: a dark silhouette high in the haze
  const crownSil = (c, x, y, k) => { c.save(); x = Math.round(x); y = Math.round(y); const W2 = 75 * k, R = Math.round(11 * k), R2 = Math.round(15 * k);
    c.globalAlpha = 0.93; c.fillStyle = '#22103a';
    for (let r = 0; r < R; r++) { const t = r / R, w = Math.round(W2 * (0.9 + 0.1 * Math.sin(t * Math.PI))); c.fillRect(x - w, y + r, w * 2, 1); }
    for (let r = 0; r < R2; r++) { const t = r / R2, w = Math.round(W2 * 0.86 * Math.pow(1 - t, 0.55)); c.fillRect(x - w, y + R + r, w * 2, 1); }
    for (let i = -5; i <= 5; i++) { const sx = Math.round(x + i * W2 / 5.3), h = Math.round(k * ((i % 2 === 0 ? 30 : 17) - Math.abs(i) * 1.6)); for (let r = 0; r < h; r++) { const w = Math.max(1, Math.round((1 - r / h) * 3.4 * k)); c.fillRect(sx - w, y - r, w * 2, 1); } }
    c.globalAlpha = 0.5; c.fillStyle = '#3a2260'; c.fillRect(x - Math.round(W2 * 0.9), y, Math.round(W2 * 1.8), 1);
    c.globalAlpha = 0.9; c.fillStyle = VIO; c.fillRect(x - Math.round(W2 * 0.8), y + R - 1, Math.round(W2 * 1.6), 1); c.fillStyle = '#efe2ff'; c.fillRect(x - Math.round(W2 * 0.5), y + R, Math.round(W2), 1);
    c.fillStyle = VIO; for (let i = -6; i <= 6; i++) c.fillRect(x + Math.round(i * W2 / 7.2), y + 3, 1, Math.max(2, Math.round(3 * k)));
    c.restore(); };
  const CROWN = { x: 344, y: 80, k: 1.5 };
  const crownOver = S => S.addDraw((c, cx, cy) => crownSil(c, CROWN.x - cx, CROWN.y - cy, CROWN.k), -70);
  // the Surface: a band of heat-shadow where the painting meets the stage floor
  const seam = S => { const g = S.set.ground; S.addDraw((c, cx, cy) => { const y = g - cy; for (let r = 0; r < 12; r++) { c.fillStyle = 'rgba(30,8,10,' + (0.05 + r * 0.045).toFixed(3) + ')'; c.fillRect(0, y - 12 + r, 480, 1); } c.fillStyle = '#2a0c10'; for (let i = 0; i < 40; i++) { const w = 5 + (i * 7) % 9, h = 1 + (i * 5) % 3; c.fillRect((i * 37 + 9) % 480, y - h, w, h); } }, -59); };

  // Each attack is fought and talked on ONE place: a painting with a Versus stage's own floor under it (talk), and the
  // same stage with the painting as its backdrop (duel)
  const FL = {};
  const floorOf = theme => { if (FL[theme]) return FL[theme]; const zv = SW.zones.versus, keep = zv.theme, kp = G.player; if (!G.state) G.state = G.fresh('kael'); try { zv.theme = theme; FL[theme] = new SW.Zone('versus', G).tiles; } finally { zv.theme = keep; G.player = kp; } return FL[theme]; };
  const stageSet = (paint, theme) => { const set = MV.paintSet({ id: paint + '_stage', layers: [{ src: MV.srcOf(paint) }], ground: 222 }); set.theme = theme; set.dim = 0; set.dimCol = '#07030f'; return set; };
  const floor = S => { const t = floorOf(S.set.theme), g = S.set.ground; S.addDraw((c, cx, cy) => { c.drawImage(t, 64, 224, 480, 48, -cx, g - cy, 480, 48); }, -60); };
  // a warrior comes down out of the sky: a violet streak, a hard landing on one knee, then up
  const descend = (S, a, st, delay, heavy) => S.fork(function* () {
    const tx = a.x, g = S.gy(tx); yield delay; const x0 = st.x, y0 = st.y + 20; st.a = 0;
    a.hidden = false; a.x = x0; a.y = y0; a.glow = VIO; S.pose(a, 'fall'); S.sfx('dash');
    const tr = { a: 1 }, d = S.addDraw((c, cx, cy) => { if (tr.a <= 0) return; c.globalAlpha = 0.75 * tr.a; for (let k = 0; k <= 26; k++) { const t = k / 26; c.fillStyle = k % 3 ? VIO : '#efe2ff'; c.fillRect(Math.round(x0 + (a.x - x0) * t - cx), Math.round(y0 - 20 + (a.y - 22 - y0 + 20) * t - cy), 2, 3 + Math.round(4 * t)); } c.globalAlpha = 1; }, -40);
    for (let i = 1; i <= 18; i++) { const e = (i / 18) * (i / 18); a.x = x0 + (tx - x0) * e; a.y = y0 + (g - y0) * e; yield 1; }
    a.x = tx; a.y = g; S.pose(a, 'kneel'); S.sfx(heavy ? 'explode' : 'land'); S.shake(heavy ? 9 : 4, heavy ? 22 : 10); fx.ring(tx, g, VIO, 4, heavy ? 70 : 36, 18); if (heavy) fx.ring(tx, g, '#ffffff', 4, 44, 12);
    for (let k = 0; k < 4; k++) fx.dust(tx, g, 3, k % 2 ? 1 : -1); fx.debris(tx, g, '#6a5a8a', heavy ? 8 : 3);
    for (let i = 0; i < 16; i++) { tr.a = 1 - i / 16; yield 1; } S.draws.splice(S.draws.indexOf(d), 1); a.glow = null;
    yield heavy ? 26 : 12; S.pose(a, 'rise', 1); yield 10; S.pose(a, 'idle');
  });
  const starsOver = (S, list) => { S.addDraw((c, cx, cy) => { list.forEach(s => { if (s.a <= 0) return; art.glow(c, s.x - cx, s.y - cy, 7, VIO, 0.8 * s.a); c.fillStyle = '#ffffff'; c.fillRect(Math.round(s.x - cx) - 1, Math.round(s.y - cy) - 1, 2, 2); }); }, -50); };

  // Vael drawn solid (the same treatment as episode 12, this episode's own copy): opaque body, violet rim, black outline
  const solidVael = () => {
    if (art.sheets.mv_vael8) return 'mv_vael8';
    const s = art.sheets.mv_vael; if (!s || !s.img || !s.img.width) return null;
    try {
      const w = s.img.width, h = s.img.height, pr = SW.canvas(w, h), cv = pr[0], x = pr[1]; x.drawImage(s.img, 0, 0);
      const im = x.getImageData(0, 0, w, h), d = im.data, A = new Uint8Array(w * h);
      for (let p = 0; p < w * h; p++) A[p] = d[p * 4 + 3] > 30 ? 1 : 0;
      const on = (xx, yy) => xx >= 0 && yy >= 0 && xx < w && yy < h && A[yy * w + xx] === 1;
      const V0 = [12, 7, 22], V1 = [176, 138, 246], RIM = [190, 150, 255];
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
      const fp = SW.canvas(w, h); fp[1].drawImage(cv, 0, 0); fp[1].globalCompositeOperation = 'source-in'; fp[1].fillStyle = '#fff'; fp[1].fillRect(0, 0, w, h);
      art.sheets.mv_vael8 = Object.assign({}, s, { img: cv, flash: fp[0], noSide: true });
      return 'mv_vael8';
    } catch (e) { return null; }
  };

  // =====================================================================================================================
  // ---- the Ark's outer deck: a steel brim round the ship's belly, a rail, and beyond it the torn sky over the Crater
  const deck = S => { const g = S.set.ground;
    S.addDraw((c, cx, cy) => { const y = Math.round(g - cy); c.fillStyle = '#15121f'; c.fillRect(0, y, 480, 80); c.fillStyle = '#5a5078'; c.fillRect(0, y, 480, 1); c.fillStyle = '#2a2540'; c.fillRect(0, y + 1, 480, 2); c.fillStyle = '#0c0a14'; c.fillRect(0, y + 11, 480, 1);
      for (let wx = Math.floor(cx / 40) * 40; wx < cx + 500; wx += 40) { const X = Math.round(wx - cx); c.fillStyle = '#0c0a14'; c.fillRect(X, y + 3, 1, 50); c.fillStyle = '#3a3454'; c.fillRect(X + 4, y + 6, 1, 1); c.fillRect(X + 4, y + 16, 1, 1); c.fillRect(X + 36, y + 6, 1, 1); } }, -60);
    // the rail behind them: posts, a top rail catching the violet light, a lower rail
    S.addDraw((c, cx, cy) => { const y = Math.round(g - cy); for (let wx = Math.floor(cx / 34) * 34; wx < cx + 500; wx += 34) { const X = Math.round(wx - cx); c.fillStyle = '#1e1a2e'; c.fillRect(X, y - 22, 3, 22); c.fillStyle = '#4a4268'; c.fillRect(X, y - 22, 1, 22); }
      c.fillStyle = '#26203a'; c.fillRect(0, y - 23, 480, 3); c.fillStyle = '#9a8cc8'; c.fillRect(0, y - 23, 480, 1); c.fillStyle = '#26203a'; c.fillRect(0, y - 12, 480, 2); c.fillStyle = '#5a5078'; c.fillRect(0, y - 12, 480, 1); }, -2); };
  // the Paper Post: a white kite on a gust and a ring of paper cranes round it
  const paperPost = (S, st) => S.addDraw((c, cx, cy, t) => { if (st.a <= 0) return; const X = Math.round(st.x - cx), Y = Math.round(st.y - cy); c.globalAlpha = st.a;
    for (let r = 0; r < 26; r++) { const w = Math.round((r < 10 ? r / 10 : (26 - r) / 16) * 18); c.fillStyle = r < 10 ? '#f4f8ff' : '#dce8f8'; c.fillRect(X - w, Y - 26 + r, w * 2, 1); }
    c.fillStyle = '#5a9ad8'; c.fillRect(X, Y - 26, 1, 26); c.fillRect(X - 16, Y - 16, 32, 1); for (let k = 0; k < 12; k++) { c.fillStyle = k % 2 ? '#ff7a9a' : '#5a9ad8'; c.fillRect(X + Math.round(Math.sin(t * 0.2 + k * 0.6) * 2), Y + k * 2, 1, 2); }
    for (let i = 0; i < 9; i++) { const an = t * 0.05 + i * 0.7, bx = Math.round(X + Math.cos(an) * (34 + (i % 3) * 8)), by = Math.round(Y + 10 + Math.sin(an) * 14), fl = (t >> 3) % 2; c.fillStyle = '#ffffff'; c.fillRect(bx - 2, by - fl, 2, 1); c.fillRect(bx + 1, by - fl, 2, 1); c.fillRect(bx, by, 1, 2); c.fillStyle = '#c8d4e8'; c.fillRect(bx, by + 1, 1, 1); }
    c.globalAlpha = 1; }, 3);
  MV.scene('e12_a_tear', function* (S) {
    const set = MV.P('crater_tear', ['crater_ship']); S.open(set, { fade: 60 }); S.music('silence'); const g = set.ground; deck(S);
    S.props([['crate', 6, { n: 2, z: 2, col: 'steel' }], ['barrel', 476, { col: 'steel', z: 2 }]]);
    const back = { flat: true, y: g - 4, scale: 0.92, z: -1 };
    const sen = S.add('sen', Object.assign({ x: 20, face: 1, pose: 'lookup' }, back)), nami = S.add('nami', Object.assign({ x: 46, face: 1, pose: 'cross' }, back));
    const rook = S.add('rook', Object.assign({ x: 72, face: 1, pose: 'lookup' }, back)), fenn = S.add('fenn', Object.assign({ x: 108, face: 1, pose: 'idle' }, back));
    const ferra = S.add('ferra', { x: 86, face: 1, pose: 'cross' }), hollis = S.add('hollis', { x: 132, face: 1, pose: 'sit' }), pyra = S.add('pyra', { x: 166, face: -1, pose: 'idle' }), brakk = S.add('brakk', { x: 200, face: -1, pose: 'cross', z: -1 });
    const kael = S.add('kael', { x: 262, face: 1, pose: 'lookup', z: 2 }), nyra = S.add('nyra', { x: 298, face: -1, pose: 'lookup', z: 2 });
    const aldric = S.add('aldric', { x: 352, face: -1, pose: 'idle' }), isolde = S.add('isolde', Object.assign({ x: 384, face: -1, pose: 'lookup' }, back));
    // at the inner door: Pell with the last of the Subjects, barefoot, in Halcyon blankets; Vesper at his shoulder
    const pell = S.add('pell', { x: 424, face: -1, pose: 'idle' }), vesper = S.add('vesper', Object.assign({ x: 456, face: -1, pose: 'idle' }, back));
    const subs = [410, 440, 474].map((x, i) => S.add('sub' + i, { sheet: 'kid', x, y: g - 6, flat: true, z: -1.5, face: -1, scale: [0.85, 0.8, 0.9][i], pose: 'lookup' }));
    const all = [sen, nami, rook, fenn, ferra, hollis, pyra, brakk, kael, nyra, aldric, isolde, pell, vesper].concat(subs);
    S.camSet(240, 70, 1.7); S.camTo(240, 135, 1, 240, 'io'); S.place('哈尔西恩方舟 · 外甲板', '交汇倒下之后'); yield 176;
    // Hollis against the rail, with someone else's night behind his face
    face(S, hollis, 2, 4.6); push(S, 300, 1.05); hollis.tremble = 1; yield 30; hollis.tremble = 0;
    yield* S.say('hollis', '我的脸……刚才是谁戴着我的脸，开的那扇门？', { pose: 'sit', shot: false, cps: 11, keep: true });
    // Pyra crosses the deck to him
    S.frame([hollis, pyra], { frames: 0, zmax: 3.4 }); S.go(pyra, 156, 0.8, 'walk', 'cross'); yield* arrive(pyra); pyra.face = -1; S.pose(pyra, 'cross');
    face(S, pyra, -4, 4.0); push(S, 200, 1.05);
    yield* S.say('pyra', '一个没有脸的东西。跑了。', { pose: 'cross', shot: false, cps: 11, keep: true });
    // he gets up off the rail for the answer
    S.frame([hollis, pyra], { frames: 0, zmax: 3.0 }); S.pose(hollis, 'rise', 1); yield 14; S.pose(hollis, 'fist'); S.sfx('land'); face(S, hollis, 4, 3.8); push(S, 240, 1.06);
    yield* S.say('hollis', '记下了。这一笔，我亲手去收。', { pose: 'fist', shot: false, cps: 10, keep: true });
    // the sky breathes in: from her face up into the torn sky
    face(S, nyra, -4, 4.0); S.fork(function* () { yield 70; S.camTo(nyra.x - 20, nyra.y - 110, 2.0, 260, 'io'); });
    yield* S.say('nyra', '……它在吸气。唱歌的人，开口之前都这样。', { shot: false, cps: 9, still: true });
    // the wound opens and the crown comes through
    S.music('hit'); S.music('vael'); S.sfx('roar'); S.shake(7, 300); S.flash(VIO, 40); S.camSet(240, 96, 1.3); S.camTo(240, 135, 1, 260, 'out');
    S.tween(set.layers[1], { alpha: 1 }, 50, 'lin'); S.fork(function* () { yield 54; set.layers[0].alpha = 0; });
    S.pose(kael, 'brace'); S.pose(nyra, 'brace'); S.fork(function* () { yield 24; S.pose(hollis, 'brace'); });
    all.forEach((a, i) => { if (a !== kael && a !== nyra && a !== hollis) S.fork(function* () { yield 16 + (i * 13) % 50; S.pose(a, subs.indexOf(a) >= 0 ? 'shock' : ['brace', 'shock', 'guard', 'brace'][i % 4]); }); });
    S.fork(function* () { for (let i = 0; i < 26; i++) { yield 13; fx.spark(40 + Math.random() * 400, 60 + Math.random() * 80, '#d9c2ff', 2, 1); } });
    yield 110;
    S.cut([aldric, pell], { zmax: 2.6, margin: 30 }); S.camTo(S.cam.x - 6, S.cam.y, S.cam.z, 90, 'lin'); yield 64;
    S.cut([sen, ferra], { zmax: 2.6, margin: 30 }); S.camTo(S.cam.x + 6, S.cam.y, S.cam.z, 80, 'lin'); yield 60;
    S.camSet(240, 60, 1.8); S.camTo(240, 70, 1.5, 200, 'io'); yield 60;
    S.fork(function* () { yield* S.plate('legion', 180, { z0: 1.04, z1: 1.12, fin: 20, fout: 24 }); }); yield 180;
    all.forEach(a => { if (a !== kael) S.pose(a, 'lookup'); });
    S.pose(kael, 'lookup'); S.shot(kael, 3.4, 0, 14); S.shot(kael, 4.0, 300, 10, 'lin');
    yield* S.say('kael', '……那不是船。那是一顶王冠。', { shot: false, cps: 9, hold: 10, still: true });
    // the voice splits three ways, and so do they
    S.cut([kael, nyra], { zmax: 2.6 }); push(S, 300); nyra.face = -1;
    yield* S.say('nyra', '它的声音，分成了三股。天上，地表，地下——一起落。', { pose: 'think', shot: false, cps: 10, keep: true });
    S.cut([hollis, pyra, brakk], { zmax: 2.9, margin: 20 }); push(S, 240, 1.03); S.pose(hollis, 'idle'); S.pose(pyra, 'fist');
    yield* S.say('brakk', '那就各守各的山。地表的，跟我走。', { pose: 'command', shot: false, keep: true });
    S.cut([ferra, rook, fenn], { zmax: 2.8, margin: 24 }); push(S, 240, 1.03); S.pose(sen, 'guard'); S.pose(rook, 'idle'); ferra.face = -1;
    yield* S.say('ferra', '深线归我。鲁克，芬恩，森恩，奈美。', { pose: 'command', shot: false, cps: 11, keep: true }); ferra.face = 1;
    S.cut([aldric, isolde], { zmax: 2.8, margin: 24 }); push(S, 200, 1.03); S.pose(isolde, 'guard');
    yield* S.say('aldric', '天空，是我的岗。', { pose: 'guard', shot: false, cps: 10, keep: true });
    aldric.face = 1; S.cut([aldric, pell], { zmax: 2.6, margin: 26 }); push(S, 300, 1.03);
    yield* S.say('aldric', '佩尔，带他们下去，一直下到沉井。大夫在那儿，火也在。韦斯帕跟你走。', { pose: 'command', shot: false, cps: 12, keep: true });
    S.shot(pell, 2.9, 0, -6); yield* S.say('pell', '那你呢？', { shot: false, cps: 9 });
    S.shot(aldric, 2.9, 0, 6); yield* S.say('aldric', '桥上。', { pose: 'idle', shot: false, cps: 6, hold: 10 });
    kael.face = -1; S.shot(kael, 'mid', 0, -20); push(S, 200, 1.03);
    yield* S.say('kael', '天亮，粉碎场碰头。谁也别迟到！', { pose: 'shout', shot: false, cps: 13, keep: true });
    S.camSet(240, 135, 1.08); S.camTo(240, 135, 1, 200, 'lin');
    all.forEach((a, i) => { if (a === kael || a === nyra) return; S.fork(function* () { yield (i * 9) % 40; a.flat = true; yield* S.walk(a, a.x < 240 ? -40 : 520, 2.2 + (i % 3) * 0.3, 'run'); a.hidden = true; }); });
    kael.face = 1; S.pose(kael, 'lookup'); yield 60;
    yield* S.walk(nyra, 334, 1.2, 'walk'); nyra.face = -1; S.frame([kael, nyra], { frames: 30, zmax: 2.4 }); yield 30;
    yield* S.say('nyra', '那你呢？', { shot: false, cps: 9, still: true });
    // one step to the rail; he turns his head to her on the joke, and back up to the crown
    S.frame([kael, nyra], { frames: 20, zmax: 2.6 }); yield* S.walk(kael, 276, 0.6, 'walk'); kael.face = 1; S.pose(kael, 'lookup');
    S.shot(kael, 3.8, 0, -4); push(S, 300); S.fork(function* () { yield 50; kael.face = -1; S.pose(kael, 'idle'); yield 60; kael.face = 1; S.pose(kael, 'lookup'); });
    yield* S.say('kael', '它没有门。我去给它敲一个。', { pose: 'lookup', shot: false, cps: 10, hold: 10, keep: true });
    S.frame([kael, nyra], { frames: 0, zmax: 2 }); S.emote(nyra, '...', 50); yield 54; nyra.flat = true; S.go(nyra, 520, 2.5, 'run'); yield 30;
    // a gust that has no business being there: a kite comes up past the rail, a boy riding the wind under it, a girl on its frame
    const kite = { x: 400, y: g + 120, a: 1 }; paperPost(S, kite);
    const gale = S.add('gale', { x: 388, y: g + 150, flat: true, fly: true, face: -1, pose: 'hover', z: 1 }), kiri = S.add('kiri', { x: 414, y: g + 150, flat: true, fly: true, face: -1, pose: 'hoverarm', z: 1 });
    S.sfx('dash'); S.frame([kael, { x: 420, y: g - 40, scale: 1 }], { frames: 0, zmax: 1.8 }); kael.face = 1; S.pose(kael, 'shock');
    S.tween(kite, { y: g - 76 }, 50, 'out'); S.tween(gale, { y: g - 22 }, 50, 'out'); S.tween(kiri, { y: g - 30 }, 50, 'out'); S.fork(function* () { for (let i = 0; i < 6; i++) { fx.spark(380 + Math.random() * 50, g - 20 - Math.random() * 60, '#ffffff', 2, 1); yield 8; } }); yield 60;
    S.frame([kael, kiri], { frames: 0, zmax: 2.4, margin: 24 }); push(S, 240, 1.03);
    yield* S.say('kiri', '纸鸢邮局，哪儿都送。去哪儿？', { pose: 'hoverarm', shot: false, cps: 11, keep: true });
    S.shot(kael, 3.8, 0, 6); S.pose(kael, 'point'); yield* S.say('kael', '南边。王冠底下。', { pose: 'point', shot: false, cps: 10, keep: true });
    // up: the three of them on the gust, toward the crown sitting low over the dunes
    yield* MV.ep12.kite(S, kael); S.pose(kael, 'charge'); yield 10; S.jumpTo(kael, 400, g - 10, 30, 22, 'hover'); S.sfx('dash'); yield 24; kael.flat = true; kael.fly = true;
    S.camSet(300, 120, 1.3); S.camTo(300, 70, 1.6, 120, 'in'); [kael, gale, kiri].forEach(a => S.tween(a, { y: a.y - 200, x: a.x - 60 }, 110, 'in')); S.tween(kite, { y: kite.y - 200, x: kite.x - 60 }, 110, 'in'); yield 80;
    yield* S.close(40);
    yield* S.title(12, '维尔降临', 'EPISODE 12 · VAEL DESCENDS');
  });

  // ---- inside the crown: the horned king, the spy's report, a change of tools, the sending
  MV.scene('e12_b_hall', function* (S) {
    const set = MV.P('ship_hall'); S.open(set, { fade: 40 }); S.music('vael'); const g = set.ground;
    S.props([['banner', 60, { sym: 'crown', col: 'violet', h: 92, z: -4 }], ['banner', 180, { sym: 'crown', col: 'violet', h: 92, z: -4 }], ['banner', 300, { sym: 'crown', col: 'violet', h: 92, z: -4 }],
      ['lantern', 120, { col: 'violet', h: 40, z: -3 }], ['lantern', 244, { col: 'violet', h: 40, z: -3 }], ['torch', 470, { h: 36, z: 2 }]]);
    const vael = MV.vaelActor(S, 418, { y: g - 38, shadow: false, scale: 1.25, glow: null, noAim: true }); if (vael.sheet === 'mv_vael') { const sid = solidVael(); if (sid) vael.sheet = sid; }
    S.addDraw((c, cx, cy, t) => { const p = 0.5 + 0.5 * Math.sin(t * 0.05); art.glow(c, vael.x - cx, vael.y - 58 - cy, 44, VIO, 0.14 + 0.05 * p); art.glow(c, vael.x - cx, vael.y - 84 - cy, 20, '#e4d4ff', 0.07 + 0.03 * p); }, -3);
    // his candles: an iron stand at his right hand on the dais; their light is the only warm thing on him
    const CDX = vael.x + 30;
    S.addDraw((c, cx, cy, t) => { const x = Math.round(CDX - cx), y = Math.round(vael.y - cy);
      c.fillStyle = '#0a0612'; c.fillRect(x - 5, y - 2, 12, 2); c.fillRect(x, y - 40, 2, 38); c.fillRect(x - 9, y - 40, 20, 2); c.fillRect(x - 9, y - 44, 2, 4); c.fillRect(x + 9, y - 44, 2, 4); c.fillRect(x, y - 46, 2, 6);
      [[-9, -44, 7], [0, -46, 10], [9, -44, 5]].forEach((q, i) => { const x2 = x + q[0], top = y + q[1] - q[2], fl = Math.sin(t * 0.31 + i * 2.1) > 0.2 ? 1 : 0; c.fillStyle = '#e8dcc0'; c.fillRect(x2, top, 2, q[2]); c.fillStyle = '#a8987a'; c.fillRect(x2 + 1, top + 1, 1, q[2] - 1); c.fillStyle = '#ff9a3a'; c.fillRect(x2, top - 3 - fl, 2, 3 + fl); c.fillStyle = '#fff4d0'; c.fillRect(x2, top - 2, 1, 2); });
    }, -0.5);
    S.addDraw((c, cx, cy, t) => { const fl = 0.85 + 0.15 * Math.sin(t * 0.23); c.globalCompositeOperation = 'lighter'; art.glow(c, CDX + 1 - cx, vael.y - 56 - cy, 44, '#ff9a4a', 0.2 * fl); art.glow(c, CDX + 1 - cx, vael.y - 56 - cy, 10, '#fff0c0', 0.4 * fl); c.globalCompositeOperation = 'source-over'; }, 1);
    // his face: the candle's warm light on it and two pale eyes in the dark of the hood (as in episode 14)
    const VS = vael.scale || 1.25, eyesOn = { a: 1 };
    S.addDraw((c, cx, cy, t) => { if (vael.hidden || eyesOn.a <= 0) return; const f = vael.face || -1, ex = vael.x - cx, ey = Math.round(vael.y - 108 * VS - cy), e = 1;
      c.save(); c.globalCompositeOperation = 'screen'; art.glow(c, Math.round(vael.x - cx), Math.round(vael.y - 105 * VS - cy), 7 * VS, '#ffb070', 0.14 * (0.9 + 0.1 * Math.sin(t * 0.3))); art.glow(c, Math.round(vael.x + 10 * VS - cx), Math.round(vael.y - 50 * VS - cy), 16 * VS, '#ff9a4a', 0.16); c.restore();
      // a readable face: dark slanted brows, eyes as dark slits with a violet coal in each, and a thin mouth that moves when he speaks
      c.globalAlpha = eyesOn.a; const fx0 = Math.round(ex), fy0 = ey;
      [-1, 1].forEach(q => { const x = Math.round(ex + q * 3.5); c.fillStyle = '#12061e'; c.fillRect(x - e - 1, fy0 - 1, e * 2 + 2, e + 1); c.fillRect(q < 0 ? x - e - 1 : x - e + 1, fy0 - 3, e * 2, 1); c.fillRect(q < 0 ? x + e - 1 : x - e - 1, fy0 - 2, e * 2, 1);
        c.fillStyle = '#e8b4ff'; c.fillRect(x - (q < 0 ? 0 : e - 1), fy0, e, e); art.glow(c, x, fy0, 3.5 * VS, '#c77bff', 0.5); });
      const mo = talk.on ? Math.max(0, Math.round((0.5 + 0.5 * Math.sin(t * 0.45)) * 2 * e)) : 0, mw = 4, my = fy0 + 4;
      c.fillStyle = '#12061e'; c.fillRect(fx0 - (mw >> 1), my, mw, 1 + mo); if (mo > 0) { c.fillStyle = '#5a2a6a'; c.fillRect(fx0 - (mw >> 1) + 1, my + 1, Math.max(1, mw - 2), mo - 1 > 0 ? mo - 1 : 1); }
      c.globalAlpha = 1; }, 3.5);
    const talk = { on: 0 }; const vsay = function* (t, o) { talk.on = 1; yield* S.say('vael', t, o); talk.on = 0; };
    const kn = (ids, x0, dx) => ids.map((id, i) => S.add(id, { x: x0 + i * dx, face: 1, pose: i % 3 === 1 ? 'bow' : 'kneel', scale: 0.9, z: -1 - (i % 2), t: i * 11 }));
    const deep = kn(['noct', 'orin', 'hex', 'slick'], 10, 22), surf = kn(['opal', 'apis', 'ryo', 'mika'], 96, 22), sky = kn(['vega', 'mira', 'corvin', 'lux', 'tessa'], 182, 21), squads = [sky, surf, deep];
    const itsuki = S.add('itsuki', { x: 352, face: 1, pose: 'cross', z: 2 });
    const fake = S.add('hollis', { x: 34, y: g + 5, flat: true, face: 1, z: 3, hidden: true }), rue = S.add('rue', { x: 304, y: g + 5, flat: true, face: 1, z: 3, hidden: true });
    const VC = (z, dx) => { z = z || 1.45; S.camSet(vael.x - 30 + (dx || 0), 64 + 135 / z, z); };
    S.camSet(60, 196, 2.5); S.camTo(240, 196, 2.5, 300, 'io'); S.place('王冠之舰', '空洞的王座厅'); yield 84;
    { const z = 2.15, top = vael.y - 88 * VS, cy = top + 105 / z - 18; S.camSet(vael.x + 6, cy, z); S.camTo(vael.x + 6, cy - 2, z * 1.06, 560, 'lin'); }
    S.fork(function* () { yield 60; S.aura(vael, VIO, 90); S.sfx('awaken'); });
    yield* vsay('第十个世界。三层人，上嫌下，下恨上——一点就着。', { cps: 9, shot: false, hold: 10, still: true });
    // a face he knows comes in: the man whose face opened the gate
    S.camSet(212, 182, 1.6); S.camTo(262, 182, 1.6, 240, 'lin'); fake.hidden = false; yield* S.walk(fake, 304, 1, 'walk'); S.pose(fake, 'bow'); itsuki.face = -1; yield 16;
    S.camSet(320, 160, 1.3); S.camTo(316, 160, 1.34, 200, 'lin');
    yield* vsay('脸摘了。这里，没有人要骗。', { cps: 9, shot: false, still: true });
    S.shot(fake, 2.6, 0, 6); yield 20; S.flash(VIO, 10); S.sfx('tele'); fx.ring(304, g - 24, VIO, 3, 30, 14); fake.hidden = true; rue.hidden = false; S.pose(rue, 'bow'); yield 36;
    itsuki.face = 1;
    yield* S.say('rue', '毒下了。戴的，是那个雷的脸。', { pose: 'bow', shot: false, cps: 10, keep: true });
    S.shot(rue, 2.9, 0, 4); S.camTo(S.cam.x, S.cam.y, 3.1, 300, 'lin');
    yield* S.say('rue', '可天上的人下到深线，剑拔了一半……先问了一句。', { pose: 'lookup', shot: false, cps: 10, keep: true });
    // the king is quiet for a long moment
    S.camSet(330, 104, 1.36); S.camTo(330, 100, 1.42, 220, 'lin'); yield 44; S.shake(2, 20);
    yield* vsay('……问了一句。', { cps: 5, shot: false, still: true, hold: 30 });
    S.pose(vael, 'idle'); S.aura(vael, VIO, 60); S.sfx('awaken'); S.camSet(vael.x + 6, vael.y - 58, 2.15); S.camTo(vael.x + 6, vael.y - 62, 2.4, 420, 'lin');
    yield* vsay('那便不劳你的脸。给他们戴上王冠——', { cps: 9, shot: false, still: true, hold: 30 });
    S.camSet(150, 191, 2.1); S.camTo(124, 193, 2.2, 360, 'lin'); S.tint(VIO, 0.25, 200);
    yield* vsay('让每个人，都听见自己最想听的那个声音。', { cps: 9, shot: false, still: true, hold: 20 });
    // the sending
    S.pose(vael, 'cast', 1); S.shake(4, 30); S.sfx('awaken'); S.flash(VIO, 12);
    // each squad gets up in its own shot, close enough to see who they are
    S.fork(function* () { for (let k = 0; k < 3; k++) { const sq = squads[k]; S.cut(sq, { zmax: 3.0, margin: 10 }); S.camTo(S.cam.x + 6, S.cam.y, S.cam.z * 1.04, 84, 'lin'); yield 16;
      sq.forEach((a, i) => S.fork(function* () { yield i * 7; S.pose(a, 'rise', 1); S.sfx('land'); yield 12; S.pose(a, 'idle'); fx.spark(a.x, a.y - 30, VIO, 4, 1); })); fx.ring(sq[0].x + 30, g - 20, VIO, 4, 40, 16); yield 58; } });
    yield* vsay('去吧。天上五个，地表四个，地下四个。', { cps: 8, shot: false, still: true, hold: 40 });
    S.pose(vael, 'idle'); S.shake(4, 24); S.flash(VIO, 10); S.aura(vael, VIO, 60); S.cut(sky.concat([itsuki]), { zmax: 2.2 }); push(S, 240);
    yield* vsay('把每一扇门，都按住。', { cps: 9, shot: false, still: true });
    // they go out
    S.pose(vael, 'idle'); S.camSet(176, 190, 1.5); S.camTo(124, 190, 1.5, 220, 'lin');
    [deep, surf, sky].forEach((sq, k) => sq.forEach((a, i) => S.fork(function* () { yield k * 30 + i * 8; a.flat = true; yield* S.walk(a, -40, 1 + ((i + k) % 3) * 0.12, 'walk'); a.hidden = true; })));
    yield 90;
    // the one who never knelt
    rue.face = -1; S.go(rue, 236, 0.9, 'walk', 'bow'); S.fork(function* () { yield* arrive(rue); rue.face = 1; S.pose(rue, 'bow'); });
    yield* S.walk(itsuki, 286, 0.8, 'walk'); itsuki.face = 1; S.pose(itsuki, 'cross'); S.shot(itsuki, 2.8, 0, -4); S.camTo(S.cam.x, S.cam.y, 3, 260, 'lin');
    yield* S.say('itsuki', '主上。为什么，不先派我？', { pose: 'cross', shot: false, cps: 7, hold: 10, keep: true });
    // the king does not answer at once: a long look down at him, and he does not like what he sees (the plant for episode 11)
    S.pose(vael, 'idle'); S.camSet(372, 134, 1.9); S.camTo(372, 126, 2.2, 420, 'lin'); yield 72;
    yield* vsay('你，留到最后。', { cps: 5, shot: false, still: true, hold: 34 });
    // he takes two steps toward the stairs, up at the throne, on his claim
    S.frame([itsuki, { x: 330, y: g, scale: 1 }], { frames: 0, zmax: 2.6 }); S.camTo(S.cam.x + 10, S.cam.y, S.cam.z * 1.08, 200, 'lin'); yield 6; yield* S.walk(itsuki, 312, 0.7, 'walk'); itsuki.face = 1; S.pose(itsuki, 'point');
    yield* S.say('itsuki', '最强的那个，留给我。', { pose: 'point', shot: false, cps: 9, hold: 10, keep: true }); S.pose(itsuki, 'cross');
    VC(1.4); S.camTo(S.cam.x - 4, S.cam.y, 1.46, 200, 'lin'); S.pose(vael, 'idle'); S.aura(vael, VIO, 40);
    yield* vsay('去数吧，一树。', { cps: 7, shot: false, still: true }); S.pose(vael, 'idle');
    S.camSet(270, 160, 1.3); S.camTo(258, 160, 1.3, 150, 'lin'); S.go(itsuki, -40, 0.85, 'walk'); yield 60;
    // and the one who has no face of her own
    S.pose(rue, 'reach'); S.shot(rue, 2.6, 0, 6); S.camTo(S.cam.x, S.cam.y, 2.85, 300, 'lin');
    yield* S.say('rue', '主人……我自己的那张呢？', { pose: 'reach', shot: false, cps: 9, hold: 10, keep: true });
    VC(1.5); S.camTo(S.cam.x, S.cam.y, 1.56, 240, 'lin'); S.aura(vael, VIO, 50);
    yield* vsay('脸，不急。等最后一支蜡烛灭了。', { cps: 9, shot: false, still: true });
    S.pose(rue, 'headdown'); S.shot(rue, 2.8, 0, 4); S.camTo(S.cam.x, S.cam.y, 3.05, 200, 'lin'); S.emote(rue, '...', 60); yield 60;
    yield* S.close(40, '#1a0c33');
  });

  // =====================================================================================================================
  // ---- the Sky: five lights come down on Aurelia's bridge
  const skySet = () => stageSet('aurelia_fall', 'vs_spire');
  const skyProps = S => S.props([['banner', 352, { sym: 'sky', col: 'sky', h: 74, z: -3 }], ['lantern', 18, { col: 'gold', h: 34, z: -2 }], ['flag', 468, { sym: 'sky', col: 'blue', h: 60, z: -3 }], ['lantern', 446, { col: 'gold', h: 34, z: -2 }],
    ['crate', 476, { n: 2, z: 2, col: 'cream' }], ['crate', 8, { n: 1, z: -2, col: 'cream' }]]);
  MV.scene('e12_c_sky', function* (S) {
    S.open(skySet(), { fade: 40, col: '#1a0c33' }); floor(S); skyProps(S); S.music('threat'); const g = S.set.ground;
    const aldric = S.add('aldric', { x: 272, face: -1, pose: 'lookup' }), sora = S.add('sora', { x: 312, face: -1, pose: 'lookup' }), isolde = S.add('isolde', { x: 384, face: -1, pose: 'lookup' }), nyra = S.add('nyra', { x: 424, face: -1, pose: 'lookup' });
    const def = [aldric, sora, isolde, nyra];
    const ch = ['tessa', 'mira', 'lux', 'vega', 'corvin'].map((id, i) => S.add(id, { x: [54, 88, 124, 162, 204][i], face: 1, hidden: true })), [tessa, mira, lux, vega, corvin] = ch;
    const stars = ch.map((a, i) => ({ x: a.x + 40, y: 36 + (i * 13) % 22, a: 1 })); starsOver(S, stars);
    const drift = S.fork(function* () { for (;;) { stars.forEach(s => { s.y += 0.07; s.x -= 0.085; }); yield 1; } });
    S.camSet(176, 92, 1.5); S.camTo(240, 135, 1, 230, 'io'); S.place('奥蕾莉亚 · 天梯桥', '最上面的一层'); yield 180;
    // the singer hears them before anyone sees them
    S.cut([isolde, nyra], { zmax: 2.8, margin: 24 }); push(S, 260, 1.03); S.pose(nyra, 'think'); yield 20;
    yield* S.say('nyra', '五个声音。……没有一个，在喘气。', { pose: 'think', shot: false, cps: 9, keep: true });
    S.cut([aldric, sora], { zmax: 2.8, margin: 20 }); push(S, 300, 1.03); aldric.face = 1; yield* S.walk(sora, 304, 0.6, 'walk'); sora.face = -1; yield 6;
    S.fork(function* () { yield 70; aldric.face = -1; });
    yield* S.say('sora', '流星可不挑地方落。这几颗，挑了。', { pose: 'lookup', shot: false, cps: 10, keep: true });
    // they land
    S.kill(drift); S.frame([{ x: 46, y: g, scale: 1 }, { x: 212, y: g, scale: 1 }], { frames: 0, zmax: 1.9, margin: 24 }); S.camTo(S.cam.x + 6, S.cam.y, S.cam.z * 1.04, 150, 'lin'); S.music('dread');
    [[vega, 0, true], [corvin, 30], [lux, 44], [mira, 56], [tessa, 66]].forEach(p => descend(S, p[0], stars[ch.indexOf(p[0])], p[1], p[2]));
    yield 19; def.forEach((a, i) => S.fork(function* () { yield i * 3; S.pose(a, 'brace'); yield 46; S.pose(a, 'guard'); }));
    yield 126; S.cut(ch, { zmax: 2 }); S.camTo(S.cam.x + 8, S.cam.y, S.cam.z * 1.04, 80, 'lin'); yield 80;
    S.cut([vega, sora], { z: 2.5 }); push(S, 360, 1.03); yield* S.walk(aldric, 266, 0.6, 'walk'); S.pose(aldric, 'guard'); yield 6;
    S.fork(function* () { yield 150; S.pose(corvin, 'think'); });
    yield* S.say('aldric', '我立过誓：守住这座桥。誓里可没写——“星星除外”。', { pose: 'guard', shot: false, keep: true });
    S.shot(corvin, 3.2, 0, -34); push(S, 320, 1.03); S.pose(vega, 'cross'); S.pose(mira, 'think'); yield* S.walk(corvin, 212, 0.5, 'walk'); S.pose(corvin, 'cross'); yield 6;
    // his ravens come down out of the dark and wheel over the four defenders, one over each head as he counts
    const rv = { a: 0, k: 0 }; S.addDraw((c, cx, cy, t) => { if (rv.a <= 0) return; c.globalAlpha = Math.min(1, rv.a);
      for (let i = 0; i < 4; i++) { const tg = def[i], an = t * 0.07 + i * 1.6, hx = corvin.x + (tg.x - corvin.x) * rv.k + Math.cos(an) * (16 - 8 * rv.k), hy = (corvin.y - 58) + (tg.y - 62 - (corvin.y - 58)) * rv.k + Math.sin(an * 1.3) * 5, x = Math.round(hx - cx), y = Math.round(hy - cy), fl = ((t >> 2) + i) % 2;
        c.fillStyle = '#05040a'; c.fillRect(x - 1, y - 1, 3, 2); c.fillRect(x - 4, y - 1 - fl * 2, 3, 1); c.fillRect(x + 2, y - 1 - fl * 2, 3, 1); c.fillRect(x - 3, y - fl, 1, 1); c.fillRect(x + 3, y - fl, 1, 1); c.fillStyle = '#ff3a4a'; c.fillRect(x + (i % 2 ? 1 : -1), y - 1, 1, 1); }
      c.globalAlpha = 1; }, 4);
    S.fork(function* () { yield 10; S.sfx('swing'); S.tween(rv, { a: 1 }, 20, 'lin'); yield 70; S.frame([corvin].concat(def), { frames: 30, zmax: 1.7 }); S.tween(rv, { k: 1 }, 70, 'io'); });
    yield* S.say('corvin', '我的乌鸦数过了。四个站着的，四个要躺下的。', { pose: 'cross', shot: false, cps: 11, keep: true });
    S.shot(sora, 2.5, 0, 8); push(S, 320); yield* S.walk(sora, 296, 0.7, 'walk'); yield 6;
    // she draws on the line: the blade comes up, and a raven over her head is cut out of the air
    S.fork(function* () { yield 80; S.pose(sora, 'guard'); S.sfx('swing'); fx.slash(sora.x - 4, sora.y - 56, -1, 2, '#bfe4ff', 26); fx.spark(sora.x - 2, sora.y - 60, '#ffffff', 8, 1.6); yield 30; S.tween(rv, { a: 0 }, 24, 'lin'); });
    yield* S.say('sora', '让它们再数一遍。天上的事，轮不到乌鸦做主。', { pose: 'angry', shot: false });
    S.cut([corvin, aldric, sora], { zmax: 1.8 }); S.jumpTo(sora, 240, g, 56, 26, 'dash'); S.sfx('dash'); yield 18; S.pose(corvin, 'guard'); yield 6; S.flash('#fff', 8); yield 8;
  });
  // =================================================================== the three duels the film ran as live duels, staged
  // they close, trade n blows in the middle, and step back (nobody is driven off the mark the next shot needs)
  function* trade(S, a, b, n, ca, cb, back) {
    const mid = (a.x + b.x) / 2, y = a.y; a.face = b.x >= a.x ? 1 : -1; b.face = -a.face; S.pose(a, 'dash'); S.pose(b, 'dash'); S.sfx('dash');
    { const ax0 = a.x, bx0 = b.x, ta = mid - a.face * 13, tb = mid + a.face * 13; for (let i = 1; i <= 10; i++) { a.x = ax0 + (ta - ax0) * i / 10; b.x = bx0 + (tb - bx0) * i / 10; yield 1; } }
    for (let i = 0; i < n; i++) { const at = i % 2 ? b : a, df = i % 2 ? a : b, col = i % 2 ? cb : ca, an = ['a1', 'a2', 'a4', 'a3'][i % 4];
      S.pose(at, an, 0); S.pose(df, 'guard'); yield 4; S.pose(at, an, 1); S.sfx('swing'); fx.slash(mid, y - 22, at.face, 1 + (i % 3), col, 28); yield 2;
      fx.spark(mid, y - 22, '#ffffff', 8, 3); fx.ring(mid, y - 22, col, 3, 20, 10); S.sfx(i % 3 === 2 ? 'heavy' : 'block'); S.shake(3, 8); S.freeze = 3; yield Math.max(4, 9 - i); S.pose(at, an, 2); yield 3; }
    const ax = a.x, bx = b.x, d = back == null ? 18 : back; S.pose(a, 'guard'); S.pose(b, 'guard'); for (let i = 1; i <= 12; i++) { const t = 1 - Math.pow(1 - i / 12, 2); a.x = ax - a.face * d * t; b.x = bx - b.face * d * t; yield 1; }
  }
  // the last blow: the winner's art across the frame, the charge, the blow, the fall to where the next shot finds them, the line
  function* finish(S, h, f, o) {
    const side = f.x >= h.x ? 1 : -1, col = o.col; h.face = side; f.face = -side;
    S.cutin(h.id, 54, { art: o.art, side: side > 0 ? 'l' : 'r', col });
    S.pose(h, 'charge'); S.aura(h, col, 40); S.sfx('charge'); S.shot(h, 2.9, 16, side * 12); S.speed = 0.4; S.speedLines(true, col); yield 16; S.speed = 1; S.speedLines(false);
    S.frame([h, f], { frames: 8, zmax: 2.0, ease: 'out' }); S.pose(h, o.pose || 'special', 1); S.impact(3); if (o.fx) o.fx();
    S.hit(f, { col, heavy: true, shake: 9, stop: 12 }); S.blast(f.x, f.y - 20, col, 70, true); S.speed = 0.45; S.knock(f, o.to - f.x, 34, 40, o.end || 'kneeldown'); yield 30; S.speed = 1; yield 22; S.pose(h, o.after || 'cross');
    S.frame([h, f], { frames: 0, zmax: 2.5 }); push(S, 200, 1.04);
    yield* S.say(h.id, o.line, { pose: o.after || 'cross', shot: false, cps: 11, hold: 10, keep: true });
  }
  // a handful of ravens wheeling round a point (st: x, y, r, n, a)
  const flock = (S, st) => S.addDraw((c, cx, cy, t) => { if (st.a <= 0) return; c.globalAlpha = Math.min(1, st.a);
    for (let i = 0; i < st.n; i++) { const an = t * 0.09 + i * 1.3, x = Math.round(st.x + Math.cos(an) * st.r * (0.5 + (i % 3) * 0.25) - cx), y = Math.round(st.y + Math.sin(an * 1.4) * st.r * 0.4 - (i % 4) * 4 - cy), fl = ((t >> 2) + i) % 2;
      c.fillStyle = '#05040a'; c.fillRect(x - 1, y - 1, 3, 2); c.fillRect(x - 4, y - 1 - fl * 2, 3, 1); c.fillRect(x + 2, y - 1 - fl * 2, 3, 1); c.fillStyle = '#ff3a4a'; c.fillRect(x + (i % 2 ? 1 : -1), y - 1, 1, 1); }
    c.globalAlpha = 1; }, 4);
  // ---- the Sky: the white feather against the one whose ravens count
  const skyDuel = function* (S, last) {
    S.use(skySet()); floor(S); skyProps(S); S.bars = 1; S.music('battle'); const g = S.set.ground, DUSK = '#8a6adf', BLADE = '#bfe4ff';
    S.add('tessa', { x: 54, face: 1 }); S.add('mira', { x: 88, face: 1, pose: 'think' }); S.add('lux', { x: 124, face: 1 }); S.add('vega', { x: 162, face: 1, pose: 'cross' });
    const corvin = S.add('corvin', { x: 212, face: 1, pose: 'guard', z: 1 }), sora = S.add('sora', { x: 240, face: -1, pose: 'dash', z: 1 });
    S.add('aldric', { x: 306, face: -1, pose: 'guard' }); S.add('isolde', { x: 384, face: -1, pose: 'guard' }); S.add('nyra', { x: 424, face: -1, pose: 'guard' });
    const rv = { x: corvin.x, y: g - 58, r: 18, n: 5, a: 0 }; flock(S, rv);
    const gone = function* (x1, f) { fx.spark(corvin.x, g - 26, '#3a2a5a', 12, 2.2); fx.spark(corvin.x, g - 30, '#05040a', 8, 1.6); S.sfx('tele'); corvin.hidden = true; yield 6; corvin.x = x1; corvin.face = f; corvin.hidden = false; fx.spark(corvin.x, g - 26, '#05040a', 8, 1.6); };
    if (last) { sora.x = 225; sora.face = 1; corvin.x = 269; corvin.face = -1; S.pose(sora, 'guard'); S.pose(corvin, 'guard'); S.flash('#fff', 14); } else {
    S.flash('#fff', 10); S.frame([corvin, sora], { frames: 0, zmax: 2.6, margin: 30 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.04, 120, 'lin');
    // she is on him before the flash is gone: the cut lands on feathers, and he is behind her
    S.pose(sora, 'a1', 0); yield 5; S.pose(sora, 'a1', 1); S.sfx('swing'); fx.slash(corvin.x + 6, g - 26, -1, 2, BLADE, 30); yield* gone(264, -1); S.pose(corvin, 'cross'); yield 10; S.pose(sora, 'a1', 2);
    S.emote(sora, '!', 26); yield 10; sora.face = 1; S.pose(sora, 'guard'); S.frame([sora, corvin], { frames: 8, zmax: 2.8, margin: 22, ease: 'out' }); yield 8;
    // what he is owed for it: one flat blow under her guard
    S.pose(corvin, 'a1', 0); yield 5; S.pose(corvin, 'a1', 1); S.sfx('heavy'); fx.slash(sora.x + 4, g - 24, -1, 2, DUSK, 30); S.hit(sora, { col: DUSK, shake: 5, stop: 6 }); S.pose(sora, 'stagger'); S.tween(sora, { x: 230 }, 12, 'out'); fx.dust(sora.x, g, 3, -1); yield 16; S.pose(corvin, 'guard'); S.pose(sora, 'guard'); yield 8;
    yield* trade(S, sora, corvin, 5, BLADE, DUSK, 9); yield 10; }
    // the ravens come down round him while she gathers the whole blade
    S.frame([sora, corvin], { frames: 12, zmax: 2.4, margin: 30 }); rv.x = corvin.x; S.tween(rv, { a: 1 }, 20, 'lin'); S.pose(sora, 'charge'); S.aura(sora, BLADE, 34); S.sfx('charge'); S.pose(corvin, 'cross'); yield 34;
    S.pose(sora, 'special', 0); yield 4; S.pose(sora, 'special', 1); S.sfx('swing'); S.speed = 0.5; for (let i = 0; i < 3; i++) fx.slash(corvin.x - 4, g - 14 - i * 10, 1, 1 + i, BLADE, 34);
    fx.spark(corvin.x, g - 40, '#05040a', 14, 3); S.tween(rv, { a: 0 }, 10, 'lin'); yield* gone(212, 1); S.speed = 1; S.pose(corvin, 'guard'); yield 6; S.pose(sora, 'special', 2); S.emote(sora, '?', 24); yield 12; sora.face = -1; S.pose(sora, 'guard');
    yield* finish(S, corvin, sora, { col: DUSK, art: 'ult_corvin', to: 240, end: 'kneeldown', pose: 'a4', after: 'cross', line: '再数一遍。还是四个。',
      fx: () => { rv.x = sora.x; rv.y = g - 40; rv.r = 14; rv.a = 1; S.tween(rv, { a: 0 }, 50, 'lin'); for (let i = 0; i < 4; i++) S.bolt(sora.x - 30 + i * 20, g - 80, sora.x, g - 22, i % 2 ? DUSK : '#05040a'); } });
    yield 10;
  };
  MV.scene('e12_d_skyduel', function* (S) { yield* skyDuel(S); });
  MV.scene('e12_d_skyduel_end', function* (S) { yield* skyDuel(S, true); });   // (after the fight you play: only the last blow)
  MV.scene('e12_e_skyfall', function* (S) {
    const set = S.use(skySet()); floor(S); const sprops = skyProps(S); S.bars = 1; S.flash('#fff', 16); S.music('dread'); const g = set.ground;
    const tessa = S.add('tessa', { x: 54, face: 1 }), mira = S.add('mira', { x: 88, face: 1 }), lux = S.add('lux', { x: 124, face: 1 }), vega = S.add('vega', { x: 162, face: 1 });
    const corvin = S.add('corvin', { x: 212, face: 1, pose: 'cross', z: -1 }), sora = S.add('sora', { x: 240, face: -1, pose: 'kneeldown' });
    const aldric = S.add('aldric', { x: 278, face: -1, pose: 'guard' }), isolde = S.add('isolde', { x: 384, face: -1, pose: 'guard' }), nyra = S.add('nyra', { x: 424, face: -1, pose: 'guard' });
    sora.tremble = 1; S.cut([corvin, sora], { zmax: 2.6, margin: 30 }); S.camTo(S.cam.x - 6, S.cam.y, S.cam.z * 1.05, 90, 'lin'); yield 56; sora.tremble = 0;
    // the singer steps up; her song goes out, and a mirror sends it home
    S.frame([aldric, isolde, nyra], { frames: 0, zmax: 2.2, margin: 20 }); yield* S.walk(nyra, 330, 0.8, 'walk'); nyra.face = -1; S.shot(nyra, 2.7, 0, -8); push(S, 200, 1.03);
    yield* S.say('nyra', '你的乌鸦数错了。听好——', { pose: 'guard', shot: false, cps: 10, keep: true });
    S.shot(nyra, 2.2, 0, -44); S.pose(nyra, 'cast'); S.sfx('charge'); S.aura(nyra, '#4fc3f7', 50); yield 18;
    const wave = (x0, x1, col, n) => S.fork(function* () { for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; fx.ring(x, g - 26, col, 3, 18 + i, 14); fx.spark(x, g - 26, i % 2 ? col : '#ffffff', 3, 1); if (i % 2 === 0) S.sfx('zap'); yield 4; } });
    const camY = S.cam.y, camZ = S.cam.z; wave(nyra.x - 12, mira.x + 30, '#4fc3f7', 12); S.camTo(mira.x + 70, camY, camZ, 50, 'io'); yield 34;
    const mirror = { a: 0, x: mira.x + 26 }; S.addDraw((c, cx, cy, t) => { if (mirror.a <= 0) return; const x = Math.round(mirror.x - cx), y = Math.round(g - 62 - cy); c.globalAlpha = 0.55 * mirror.a; c.fillStyle = '#d8f0ff'; c.fillRect(x - 1, y, 3, 60); c.globalAlpha = 0.9 * mirror.a; c.fillStyle = '#ffffff'; c.fillRect(x, y + ((t * 3) % 56), 1, 4); c.globalAlpha = 1; }, 6);
    S.pose(mira, 'cast'); S.tween(mirror, { a: 1 }, 10, 'lin'); S.sfx('perfect'); yield 16; S.flash('#d8f0ff', 6); fx.ring(mirror.x, g - 30, '#ffffff', 3, 34, 14); yield 10;
    wave(mirror.x + 4, nyra.x - 4, '#c9a0ff', 10); S.camTo(nyra.x - 44, camY, camZ, 42, 'io'); yield 44;
    S.pose(nyra, 'hurt'); nyra.flash = 8; S.shake(5, 14); S.sfx('heavy'); held(S, nyra, '#c9a0ff'); yield 36; S.speed = 1; S.speedLines(false); S.pose(nyra, 'kneel'); nyra.tremble = 1; S.tween(mirror, { a: 0 }, 30, 'lin'); S.pose(mira, 'idle');
    S.cut([mira, lux], { zmax: 2.8, margin: 20 }); push(S, 240, 1.03);
    yield* S.say('mira', '好听。再听一遍你自己。', { shot: false, cps: 10, still: true });
    S.shot(nyra, 3.8, 0, 0); push(S, 260); nyra.tremble = 0;
    yield* S.say('nyra', '……这不是我的歌。', { pose: 'kneel', shot: false, cps: 8, keep: true, hold: 10 });
    // the lamp-bearer comes for the white feather: he is light, so he is simply there beside her; two exchanges, then he opens
    // his hand and the bridge goes white
    const LX0 = lux.x, blink = (x, f) => { fx.ring(lux.x, g - 24, '#eaf6ff', 3, 26, 12); fx.spark(lux.x, g - 24, '#ffffff', 8, 2); lux.x = x; lux.face = f; fx.ring(x, g - 24, '#eaf6ff', 3, 26, 12); S.sfx('tele'); S.flash('#eaf6ff', 6); };
    S.shot(lux, 3, 0, 4); S.pose(lux, 'charge'); S.aura(lux, '#eaf6ff', 30); S.sfx('charge'); yield 26;
    yield* S.walk(isolde, 356, 0.9, 'walk'); S.pose(isolde, 'guard'); blink(400, -1); S.pose(lux, 'idle'); S.frame([isolde, lux], { frames: 0, zmax: 2.9, margin: 22 }); isolde.face = 1; S.pose(isolde, 'guard'); S.emote(isolde, '!', 30); yield 24;
    yield* S.clash(isolde, lux, 2, { endA: 'guard', endB: 'guard' }); if (lux.x > 440) lux.x = 440; if (isolde.x < 352) isolde.x = 352;
    S.cut([isolde, lux], { zmax: 3, margin: 16 }); isolde.face = 1; lux.face = -1; S.pose(isolde, 'a1', 0); yield 6;
    S.pose(lux, 'cast'); S.aura(lux, '#eaf6ff', 30); S.sfx('perfect'); S.flash('#ffffff', 20); fx.ring(lux.x - 8, g - 30, '#ffffff', 4, 54, 16); fx.spark(lux.x - 8, g - 30, '#ffffff', 14, 3); S.pose(isolde, 'shock'); S.emote(isolde, 'sweat', 50); yield 24;
    S.pose(lux, 'a2', 0); yield 6; S.speed = 0.45; S.speedLines(true, '#eaf6ff'); S.pose(lux, 'a2', 1); S.sfx('swing'); fx.slash(isolde.x, g - 24, -1, 2, '#eaf6ff', 32); yield 2;
    S.hit(isolde, { col: '#eaf6ff', shake: 6, stop: 8, heavy: true }); S.knock(isolde, -18, 16, 26, 'kneel'); yield 10; held(S, isolde, '#eaf6ff'); yield 36; S.speed = 1; S.speedLines(false); S.pose(lux, 'idle'); fx.dust(isolde.x, g, 3, -1);
    S.shot(lux, 3.2, 0, -4); push(S, 200, 1.04);
    yield* S.say('lux', '光太亮的时候，剑是看不见的。', { shot: false, cps: 10, still: true });
    S.frame([isolde, lux], { frames: 0, zmax: 2.4 }); blink(LX0, 1); yield 20; S.pose(isolde, 'rise', 1); yield 12; S.pose(isolde, 'guard'); isolde.face = -1; yield* S.walk(isolde, 384, 0.6, 'walk'); isolde.face = -1; S.pose(isolde, 'guard');
    // the oath-keeper does not wait: over the fallen boy, straight at the one who called the stars down
    S.frame([vega, aldric], { frames: 0, zmax: 2.4, margin: 24 }); S.pose(aldric, 'charge'); S.aura(aldric, '#ffd27a', 30); S.sfx('charge'); yield 18;
    S.jumpTo(aldric, vega.x + 48, g, 34, 26, 'guard'); S.sfx('dash'); S.frame([vega, { x: vega.x + 48, y: g, scale: 1 }], { frames: 20, zmax: 3, margin: 20 }); yield 28; S.sfx('land'); fx.dust(aldric.x, g, 3, -1);
    yield* S.clash(aldric, vega, 3, { endA: 'guard', endB: 'guard' });
    S.jumpTo(aldric, 278, g, 16, 20, 'guard'); S.jumpTo(vega, 162, g, 10, 18, 'idle'); yield 22; aldric.face = -1; vega.face = 1; S.pose(vega, 'idle');
    // the weight of stars: Vega's ultimate
    const grav = { a: 0 }; S.addDraw((c, cx, cy, t) => { if (grav.a <= 0) return; c.globalAlpha = 0.65 * grav.a; for (let i = 0; i < 26; i++) { const x = 250 + i * 8, y = g - 160 + ((t * 6 + i * 41) % 160); c.fillStyle = i % 3 ? '#9d6cff' : '#e4d8ff'; c.fillRect(Math.round(x - cx), Math.round(y - cy), 1, 14); } c.globalAlpha = 1; }, 6);
    S.shot(vega, 2.4, 0, 20); S.pose(vega, 'cast'); S.sfx('awaken'); S.aura(vega, '#9d6cff', 150); S.cutin('vega', 56, { art: 'ult_vega', side: 'r', y: 250 }); S.speed = 0.4; S.speedLines(true, '#9d6cff'); yield 24; S.speed = 1; S.speedLines(false); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 200, 'lin');
    yield* S.say('vega', '别抬头。星星有多重，你们托不住。', { pose: 'cast', shot: false, cps: 10, keep: true, hold: 10 });
    yield* (function* () {
      S.cut([sora, aldric, nyra, isolde], { zmax: 2, margin: 20 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.03, 260, 'lin'); S.tween(grav, { a: 1 }, 16, 'lin'); S.shake(3, 150); S.sfx('roar');
      S.fork(function* () { for (let i = 0; i < 12; i++) { fx.ring([278, 384, 330][i % 3], g - 84 + i * 6, i % 2 ? '#9d6cff' : '#e4d8ff', 36, 8, 14); yield 11; } });
      S.pose(aldric, 'brace'); S.pose(isolde, 'brace'); isolde.tremble = aldric.tremble = 1;
      yield 40; isolde.tremble = 0; S.hit(isolde, { col: '#c9a0ff', shake: 5, stop: 7, heavy: true }); fx.ring(isolde.x, g - 4, '#9d6cff', 4, 40, 14); S.pose(isolde, 'kneeldown'); fx.dust(isolde.x, g, 3, 1);
      yield 40; S.cut([aldric], { zmax: 3 }); S.speed = 0.45; S.speedLines(true, '#9d6cff'); yield 10; S.hit(aldric, { col: '#c9a0ff', shake: 6, stop: 8, heavy: true }); fx.ring(aldric.x, g - 4, '#9d6cff', 4, 44, 14); S.pose(aldric, 'kneel'); fx.dust(aldric.x, g, 4, -1); yield 24; S.speed = 1; S.speedLines(false); yield 30;
    })();
    S.shot(aldric, 3.8, 0, 16); push(S, 300); S.pose(aldric, 'kneelup');
    yield* S.say('aldric', '膝盖着地，不算。誓言……还站着。', { pose: 'kneelup', shot: false, cps: 9, keep: true });
    aldric.tremble = 0; S.cut([vega, aldric], { zmax: 2.4, margin: 20 }); S.pose(vega, 'special', 0); yield 8; S.speed = 0.4; S.speedLines(true, '#9d6cff'); S.pose(vega, 'special', 1); S.impact(2); S.sfx('heavy'); S.shake(6, 14); S.blast(aldric.x, g - 30, '#9d6cff', 40, true); fx.ring(aldric.x, g - 10, '#9d6cff', 4, 50, 16); S.pose(aldric, 'kneeldown'); fx.dust(aldric.x, g, 4, 1);
    yield 10; held(S, aldric, '#9d6cff'); yield 30; S.speed = 1; S.speedLines(false); S.shot(aldric, 2.8, 0, 10); yield 30; S.cut([vega, aldric], { zmax: 2.6, margin: 20 });
    yield* S.say('vega', '那就跪着，守你的誓。', { shot: false, cps: 10, still: true });
    S.tween(grav, { a: 0 }, 40, 'lin'); S.pose(vega, 'idle');
    // one thread; then the lights of the city
    const thr = { a: 0, cut: -1 }, TF = 0.22;
    S.addDraw((c, cx, cy, t) => { if (thr.a <= 0) return; const hx = tessa.x + 8, hy = tessa.y - 27, ex = 190, ey = -20, N = 110, k0 = thr.cut < 0 ? 0 : t - thr.cut, fa = thr.cut < 0 ? 1 : Math.max(0, 1 - k0 / 40);
      if (fa <= 0) return; c.globalAlpha = 0.85 * thr.a * fa;
      for (let k = 0; k <= N; k++) { const q = k / N; if (thr.cut >= 0 && Math.abs(q - TF) < 0.02 + k0 * 0.004) continue; let x = hx + (ex - hx) * q, y = hy + (ey - hy) * q + Math.sin(q * Math.PI) * 7; if (thr.cut >= 0) { if (q < TF) y += k0 * 0.5 * (q / TF) * (q / TF) * 2; else { x += (ex - x) * Math.min(1, k0 / 30); y += (ey - y) * Math.min(1, k0 / 30); } } c.fillStyle = (k + (t >> 2)) % 7 ? '#ffd98a' : '#ffffff'; c.fillRect(Math.round(x - cx), Math.round(y - cy), 1, 1); }
      c.globalAlpha = 1; }, 6);
    const city = { t0: -1 }, cells = [];
    const lightsOut = () => { const im = set.layers[0].im; city.t0 = S.t; if (im && im.complete && im.naturalWidth) try { const w = im.naturalWidth, h = im.naturalHeight, src = document.createElement('canvas'); src.width = w; src.height = h; const sx = src.getContext('2d'); sx.drawImage(im, 0, 0); const d = sx.getImageData(0, 0, w, h), p = d.data;
        for (let i = 0; i < p.length; i += 4) { const r = p[i], gg = p[i + 1], b = p[i + 2], lum = 0.3 * r + 0.59 * gg + 0.11 * b, k = Math.min(1, Math.max(0, (lum - 70) / 45)) * Math.min(1, Math.max(0, (r - b - 8) / 40)); if (k <= 0) { p[i + 3] = 0; continue; } p[i] = Math.round(r * (1 - k) + (14 + lum * 0.06) * k); p[i + 1] = Math.round(gg * (1 - k) + (10 + lum * 0.05) * k); p[i + 2] = Math.round(b * (1 - k) + (34 + lum * 0.14) * k); }
        sx.putImageData(d, 0, 0); const lay = document.createElement('canvas'); lay.width = w; lay.height = h; lay.complete = true; lay.naturalWidth = w; lay.naturalHeight = h; const lx = lay.getContext('2d');
        const order = [6, 2, 8, 4, 0, 7, 3, 9, 1, 5]; for (let r = 0; r < 2; r++) for (let q = 0; q < 10; q++) cells.push({ x: q * 112, y: r ? 330 : 90, w: 112, h: r ? 200 : 240, at: order[(q + r * 3) % 10] * 7 + r * 4 });
        set.layers.push({ im: lay, alpha: 1 });
        S.addDraw((c, cx, cy, t) => { if (city.t0 < 0 || cells.done) return; lx.clearRect(0, 0, w, h); let n = 0; cells.forEach(e => { const k = t - city.t0 - e.at; if (k < 0 || (k > 2 && k < 6)) return; lx.drawImage(src, e.x, e.y, e.w, e.h, e.x, e.y, e.w, e.h); if (k >= 6) n++; }); if (n === cells.length) cells.done = true; }, -99);
      } catch (e) { } };
    S.cut([tessa, mira], { zmax: 2.85, margin: 16 }); push(S, 300, 1.02); S.tween(thr, { a: 1 }, 40, 'lin');
    yield* S.say('tessa', '这么亮的一座城，灯全挂在一根线上。', { pose: 'think', shot: false, cps: 10, keep: true });
    S.pose(tessa, 'a1', 1); S.sfx('swing'); thr.cut = S.t; fx.spark(tessa.x + 8 + (190 - tessa.x - 8) * TF, tessa.y - 27 + (-20 - tessa.y + 27) * TF + 4, '#ffd98a', 10, 2); yield 26;
    S.camSet(352, 78, 2.2); S.camTo(318, 84, 2.0, 200, 'lin'); S.sfx('tele'); lightsOut(); S.tween(set, { dim: 0.5 }, 90, 'lin'); S.pose(tessa, 'idle'); S.fork(function* () { for (let i = 0; i < 6; i++) { yield 12; S.sfx('tele'); } }); yield 120; [1, 3].forEach(i => { if (sprops[i]) sprops[i].hidden = true; });
    S.cut([mira, lux, vega], { zmax: 2.1, margin: 20 }); S.camSet(S.cam.x, S.cam.y - 10, S.cam.z); push(S, 240, 1.02); S.aura(lux, '#eaf6ff', 80);
    yield* S.say('lux', '现在，天上只剩我这一盏。', { shot: false, cps: 10, still: true });
    // and he lights it: one beam over the dark city, for the Call to find them by
    const beam = { a: 0 }; S.addDraw((c, cx, cy, t) => { if (beam.a <= 0) return; const x = Math.round(lux.x + 4 - cx), y1 = Math.round(g - 50 - cy), w = 3 + (t >> 3) % 2; c.globalAlpha = 0.35 * beam.a; c.fillStyle = '#eaf6ff'; c.fillRect(x - w - 3, -20, 2 * w + 7, y1 + 20); c.globalAlpha = 0.9 * beam.a; c.fillStyle = '#ffffff'; c.fillRect(x - 1, -20, 3, y1 + 20); c.globalAlpha = 1; art.glow(c, x, y1, 8, '#ffffff', 0.7 * beam.a); }, 5);
    S.pose(lux, 'armsup'); S.sfx('charge'); yield 16; S.tween(beam, { a: 1 }, 6, 'lin'); S.flash('#ffffff', 14); S.sfx('perfect'); S.shake(3, 14); fx.ring(lux.x + 4, g - 50, '#ffffff', 4, 60, 18); fx.spark(lux.x + 4, g - 50, '#ffffff', 16, 4);
    S.camTo(S.cam.x, S.cam.y - 6, S.cam.z * 0.9, 70, 'out'); yield 70;
    [sora, aldric, isolde, nyra].forEach((a, i) => S.fork(function* () { yield i * 6; S.pose(a, 'kneelup'); }));
    S.fork(function* () { yield 200; S.tween(beam, { a: 0 }, 120, 'lin'); });
    // the Call: four crowns over the bridge
    S.music('call'); S.frame([sora, aldric, nyra, isolde], { frames: 0, zmax: 2.3, margin: 18 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 300, 'lin');
    yield* S.say('sys', '召唤从不用抢。它只问一句：你最想听见谁？', { shot: false, cps: 12 });
    [sora, aldric, isolde, nyra].forEach((a, i) => crownDrop(S, a, i * 26, i > 0)); yield 120;
    S.shot(nyra, 3.8, 0, 0); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.06, 300, 'lin'); S.pose(nyra, 'kneelup'); yield 20;
    yield* S.say('nyra', '……有人在唱我的名字。一个音，都没错。', { pose: 'kneelup', shot: false, cps: 8, keep: true, hold: 20 });
    S.frame([sora, aldric, isolde, nyra], { frames: 0, zmax: 1.8, margin: 24 }); [sora, aldric, isolde, nyra].forEach((a, i) => rise(S, a, i * 14)); yield 70;
    [sora, aldric, isolde, nyra].forEach((a, i) => S.fork(function* () { yield i * 20; a.flat = true; a.z = 2; yield* S.walk(a, 520, 0.6, 'walk'); a.hidden = true; }));
    S.camTo(S.cam.x + 30, S.cam.y, S.cam.z, 200, 'lin'); yield 90;
    yield* S.close(40);
  });

  // =====================================================================================================================
  // ---- the Surface: it is already burning
  const surfSet = () => stageSet('surface_fire', 'surface');
  const surfProps = S => S.props([['barrel', 6, { col: 'rust', fire: true, z: 2 }], ['car', 120, { w: 58, col: 'rust', z: -3 }], ['scrap', 466, { w: 40, h: 14, z: -3 }],
    ['banner', 408, { sym: 'surface', col: 'rust', h: 70, z: -3 }], ['barrel', 476, { col: 'steel', z: 2 }], ['rubble', 214, { w: 26, z: -3 }]]);
  const embers = S => S.fork(function* () { for (;;) { fx.list.push({ k: 'p', x: Math.random() * 480, y: S.set.ground - Math.random() * 40, vx: 0.15 + Math.random() * 0.35, vy: -0.5 - Math.random() * 0.7, g: 0, life: 80, max: 80, col: Math.random() < 0.5 ? '#ff8a3a' : '#ffd24a', s: 1, a: 0.9 }); yield 4; } });
  const bees = (S, from, targets, n, life) => { const t0 = S.t, d = S.addDraw((c, cx, cy, t) => { const k = t - t0; for (let i = 0; i < n; i++) { const tg = targets[i % targets.length], p = Math.min(1, Math.max(0, (k - i * 2) / 44)); if (p <= 0) continue; const on = p >= 1, x = Math.round(from.x + 8 + (tg.x - from.x - 8) * p + Math.sin(k * 0.5 + i * 2.1) * (on ? 9 : 3) - cx), y = Math.round(from.y - 34 + (tg.y - 24 - from.y + 34) * p - Math.sin(p * Math.PI) * (44 + (i % 5) * 8) + Math.cos(k * 0.6 + i) * (on ? 8 : 2) - cy); art.glow(c, x + 1, y + 1, 4, '#ffd23a', 0.45); c.fillStyle = '#ffd23a'; c.fillRect(x, y, 3, 2); c.fillStyle = '#1a1208'; c.fillRect(x + 1, y, 1, 2); c.fillStyle = '#ffffff'; c.fillRect(x + ((k >> 1) & 1), y - 1, 2, 1); } }, 8); S.fork(function* () { yield life; S.draws.splice(S.draws.indexOf(d), 1); }); };
  const crystals = (S, a, grow) => { const t0 = S.t, sh = [[-17, 15, '#ff99c8'], [-9, 25, '#ffc2dd'], [12, 21, '#ff99c8'], [19, 12, '#fcf6bd'], [3, 9, '#ffc2dd']]; S.addDraw((c, cx, cy, t) => { const k = grow ? Math.min(1, (t - t0) / grow) : 1; sh.forEach(s => { const hh = Math.round(s[1] * k), x = Math.round(a.x + s[0] - cx), y = Math.round(a.y - cy); for (let r = 0; r < hh; r++) { const w = Math.max(1, Math.round((1 - r / hh) * (s[1] * 0.2 + 1))); c.fillStyle = s[2]; c.fillRect(x - w, y - r - 1, w * 2, 1); c.fillStyle = '#ffffff'; c.fillRect(x - w, y - r - 1, 1, 1); } }); }, 4); };
  MV.scene('e12_f_surface', function* (S) {
    S.open(surfSet(), { fade: 30 }); floor(S); seam(S); surfProps(S); embers(S); S.music('war'); const g = S.set.ground;
    const hollis = S.add('hollis', { x: 296, face: -1, pose: 'guard' }), pyra = S.add('pyra', { x: 356, face: -1, pose: 'guard' }), tor = S.add('tor', { x: 420, face: -1, pose: 'guard', z: -1 }), ume = S.add('ume', { x: 446, face: -1, pose: 'guard', z: -2, flat: true, y: g - 3, scale: 0.92 });
    const brakk = S.add('brakk', { x: 470, y: g - 190, flat: true, face: -1, z: 1, hidden: true });
    const ch = ['opal', 'apis', 'ryo', 'mika'].map((id, i) => S.add(id, { x: 84 - i * 46, y: g, flat: true, face: 1 })), [opal, apis, ryo, mika] = ch;
    ch.forEach((a, i) => S.go(a, 176 - i * 46, 0.8, 'walk'));
    S.camSet(232, 135, 1.06); S.camTo(240, 135, 1, 150, 'lin'); S.place('地表 · 隐村', '中间的一层'); yield 72;
    S.cut(ch, { zmax: 2.2, margin: 30 }); S.camTo(S.cam.x + 8, S.cam.y, S.cam.z, 70, 'lin'); yield 50;
    // the ledger-keeper counts them in
    face(S, hollis, -2, 3.8); push(S, 200, 1.05);
    yield* S.say('hollis', '托尔，梅，守住后墙。', { pose: 'command', shot: false, cps: 10, keep: true });
    // the two of them fall back to the wall; he counts the four in front of him
    tor.face = 1; ume.face = 1; S.go(tor, 452, 1.0, 'walk', 'guard'); S.go(ume, 474, 1.0, 'walk', 'guard'); S.frame([hollis, pyra, { x: 470, y: g, scale: 1 }], { frames: 0, zmax: 2.2, margin: 16 }); S.camTo(S.cam.x + 6, S.cam.y, S.cam.z * 1.04, 160, 'lin');
    S.fork(function* () { yield* arrive(tor); tor.face = -1; S.pose(tor, 'guard'); yield* arrive(ume); ume.face = -1; S.pose(ume, 'guard'); });
    S.pose(hollis, 'think'); yield 40; S.cut([hollis, pyra], { zmax: 2.9, margin: 20 }); push(S, 240, 1.05);
    yield* S.say('hollis', '……四个。今晚这本账，越记越厚。', { pose: 'think', shot: false, cps: 10, keep: true }); S.pose(hollis, 'guard');
    S.shot(pyra, 2.8, 0, 6); push(S, 200);
    yield* S.say('pyra', '那就连账带人，一起烧了。', { pose: 'fist', shot: false, cps: 11, keep: true });
    // the queen finds the cracks
    S.shot(apis, 'mid', 0, 12); push(S, 260); S.pose(opal, 'cross'); yield* S.walk(apis, 136, 0.6, 'walk'); S.pose(apis, 'command'); yield 6;
    S.fork(function* () {
      yield 120; S.shot(apis, 2.6, 0, 12); S.pose(apis, 'cast'); bees(S, apis, [tor, ume], 26, 300); S.sfx('swing'); yield 26; S.frame([{ x: 330, y: g, scale: 1 }, ume], { frames: 18, zmax: 2.2 }); yield 18;
      S.cut([pyra, tor, ume], { zmax: 2.2 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 160, 'lin'); yield 8; S.pose(tor, 'hurt'); S.emote(tor, 'sweat', 90); S.sfx('hit'); yield 12; S.pose(ume, 'stagger'); S.sfx('hit'); S.emote(pyra, '!', 50); pyra.face = 1; yield 50; pyra.face = -1; S.pose(tor, 'kneeldown'); S.sfx('land'); yield 20; S.pose(ume, 'kneeldown');
    });
    yield* S.say('apis', '账？我的孩子们，专找缝。', { pose: 'command', shot: false, cps: 10, hold: 110, keep: true });
    S.pose(apis, 'idle'); S.pose(opal, 'idle');
    // the mountain comes down
    S.frame([opal, hollis], { frames: 0, zmax: 1.5 }); S.camTo(S.cam.x + 10, S.cam.y, S.cam.z, 250, 'lin');
    yield 40; brakk.hidden = false; S.pose(brakk, 'fall'); S.sfx('dash');
    { const x0 = brakk.x, y0 = brakk.y; for (let i = 1; i <= 26; i++) { const e = (i / 26) * (i / 26); brakk.x = x0 + (236 - x0) * (i / 26); brakk.y = y0 + (g - y0) * e; yield 1; } brakk.x = 236; brakk.y = g; }
    S.pose(brakk, 'kneel'); S.sfx('explode'); S.shake(9, 24); fx.ring(236, g, '#c9a36a', 4, 70, 18); for (let k = 0; k < 6; k++) fx.dust(236, g, 4, k % 2 ? 1 : -1); fx.debris(236, g, '#6a4a3a', 8);
    S.pose(opal, 'brace'); S.emote(opal, '!', 40); yield 30; S.pose(brakk, 'rise', 1); yield 10; S.pose(brakk, 'cross'); S.pose(opal, 'idle');
    S.frame([brakk, hollis], { frames: 0, zmax: 2.6, margin: 22 }); push(S, 300, 1.02);
    yield* S.say('brakk', '霍利斯，合上账本。山到了。', { pose: 'cross', shot: false, cps: 10, keep: true });
    S.frame([opal, brakk], { frames: 0, zmax: 2.6, margin: 26 }); push(S, 320, 1.04); S.pose(apis, 'cross'); yield* S.walk(opal, 186, 0.6, 'walk'); yield 6;
    S.fork(function* () { yield 70; const sp = { x: brakk.x - 13, y: g }; crystals(S, sp, 40); S.sfx('perfect'); fx.spark(sp.x, g - 4, '#ff99c8', 8, 2); yield 10; S.pose(brakk, 'shock'); S.emote(brakk, '!', 40); yield 30; S.jumpTo(brakk, brakk.x + 14, g, 8, 16, 'guard'); brakk.face = -1; S.sfx('land'); });
    yield* S.say('opal', '山？我最喜欢山。山肚子里，全是我的东西。', { pose: 'talk2', shot: false, cps: 11 });
    S.cut([opal, brakk], { zmax: 2.4 }); S.pose(brakk, 'charge'); S.aura(brakk, '#c9a36a', 30); S.pose(opal, 'guard'); S.sfx('charge'); yield 30; S.flash('#fff', 8); yield 8;
  });
  // ---- the Surface: the mountain against the one who finds what is inside mountains
  const surfDuel = function* (S, last) {
    S.use(surfSet()); floor(S); seam(S); surfProps(S); embers(S); S.bars = 1; S.music('battle'); const g = S.set.ground, ROSE = '#ff99c8', STONE = '#c9a36a';
    S.add('mika', { x: 40, face: 1, z: -3 }); S.add('ryo', { x: 84, face: 1, z: 2 }); S.add('apis', { x: 136, face: 1, pose: 'cross' });
    const opal = S.add('opal', { x: 186, face: 1, pose: 'guard', z: 1 }), brakk = S.add('brakk', { x: 250, face: -1, pose: 'charge', z: 1 });
    S.add('hollis', { x: 296, face: -1, pose: 'guard' }); S.add('pyra', { x: 356, face: -1, pose: 'guard' }); S.add('tor', { x: 438, face: -1, pose: 'kneeldown', z: -1 }); S.add('ume', { x: 462, face: -1, pose: 'kneeldown', z: -2, flat: true, y: g - 3, scale: 0.92 });
    if (last) { opal.x = 195; brakk.x = 241; S.pose(opal, 'guard'); S.pose(brakk, 'guard'); S.flash('#fff', 14); } else {
    S.flash('#fff', 10); S.frame([opal, brakk], { frames: 0, zmax: 2.5, margin: 30 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.04, 120, 'lin'); yield 8;
    // one fist into the ground: the stone comes up in a wave, and where it reaches her it has turned to crystal
    S.pose(brakk, 'kneeldown'); S.impact(2); S.sfx('explode'); S.shake(8, 24); fx.debris(brakk.x - 14, g, STONE, 12); fx.dust(brakk.x, g, 5, -1);
    for (let k = 0; k < 5; k++) { const x = brakk.x - 20 - k * 8; fx.debris(x, g - 4, k < 3 ? STONE : ROSE, 3); fx.spark(x, g - 3, k < 3 ? STONE : '#ffffff', 3, 1.6); yield 3; }
    crystals(S, { x: opal.x + 18, y: g }, 16); S.sfx('perfect'); fx.ring(opal.x + 18, g - 8, ROSE, 3, 26, 12); S.pose(opal, 'cross'); yield 26; S.pose(brakk, 'rise', 1); yield 10; S.pose(brakk, 'guard'); S.pose(opal, 'guard');
    yield* trade(S, opal, brakk, 4, ROSE, STONE, 10); yield 8; }
    // the heavy arc comes down where she was; his gauntlet comes up out of the dust wearing a sleeve of rose quartz
    S.frame([opal, brakk], { frames: 12, zmax: 2.6, margin: 26 }); S.pose(brakk, 'a4', 0); S.aura(brakk, STONE, 24); S.sfx('charge'); yield 16; S.jumpTo(opal, opal.x - 14, g, 12, 14, 'guard'); S.pose(brakk, 'a4', 1); S.sfx('heavy'); S.shake(7, 16);
    fx.slash(brakk.x - 20, g - 20, -1, 3, STONE, 40); fx.debris(brakk.x - 22, g - 2, STONE, 8); fx.dust(brakk.x - 22, g, 5, -1); yield 12;
    crystals(S, { get x() { return brakk.x - 16; }, y: g }, 30); S.sfx('perfect'); fx.spark(brakk.x - 16, g - 14, ROSE, 12, 2.4); S.pose(brakk, 'shock'); S.emote(brakk, '!', 36); brakk.tremble = 1; yield 40; brakk.tremble = 0; S.pose(brakk, 'guard');
    S.jumpTo(opal, 186, g, 10, 14, 'guard'); yield 16;
    yield* finish(S, opal, brakk, { col: ROSE, art: 'ult_opal', to: 250, end: 'kneeldown', pose: 'cast', after: 'idle', line: '碰过的，都成水晶。是水晶，就会碎。',
      fx: () => { fx.debris(brakk.x - 10, g - 20, ROSE, 14); fx.debris(brakk.x, g - 30, '#ffc2dd', 10); fx.ring(brakk.x - 8, g - 22, '#ffffff', 4, 50, 16); S.flash('#ff8ccc', 10); } });
    yield 10;
  };
  MV.scene('e12_g_surfduel', function* (S) { yield* surfDuel(S); });
  MV.scene('e12_g_surfduel_end', function* (S) { yield* surfDuel(S, true); });   // (after the fight you play: only the last blow)
  MV.scene('e12_h_surfdown', function* (S) {
    S.use(surfSet()); floor(S); seam(S); surfProps(S); embers(S); S.bars = 1; S.flash('#fff', 16); S.music('war'); const g = S.set.ground;
    const mika = S.add('mika', { x: 40, face: 1, z: -3 }), ryo = S.add('ryo', { x: 84, face: 1, z: 2 }), apis = S.add('apis', { x: 136, face: 1 }), opal = S.add('opal', { x: 186, face: 1 });
    const brakk = S.add('brakk', { x: 250, face: -1, pose: 'kneeldown' }), hollis = S.add('hollis', { x: 296, face: -1, pose: 'guard' }), pyra = S.add('pyra', { x: 356, face: -1, pose: 'guard' });
    const tor = S.add('tor', { x: 438, face: -1, pose: 'kneeldown', z: -1 }), ume = S.add('ume', { x: 462, face: -1, pose: 'kneeldown', z: -2, flat: true, y: g - 3, scale: 0.92 });
    // the mountain tries to get up; one slow shard puts him back down, and it decides the duel
    S.frame([opal, brakk], { frames: 0, zmax: 2.6, margin: 20 }); brakk.tremble = 1; yield 30; S.pose(brakk, 'kneelup'); S.emote(brakk, 'anger', 40); yield 24; brakk.tremble = 0;
    const shard = { x: opal.x + 10, y: g - 30, on: false }; S.addDraw((c, cx, cy) => { if (!shard.on) return; const x = Math.round(shard.x - cx), y = Math.round(shard.y - cy); art.glow(c, x, y, 9, '#ff99c8', 0.75); c.fillStyle = '#ffc2dd'; c.fillRect(x - 6, y - 1, 12, 3); c.fillStyle = '#ffffff'; c.fillRect(x + 2, y - 1, 4, 1); c.fillStyle = '#ff99c8'; c.fillRect(x - 9, y, 3, 1); }, 6);
    S.pose(opal, 'cast'); S.aura(opal, '#ff99c8', 40); S.sfx('charge'); yield 24; shard.on = true; S.sfx('swing'); S.speedLines(true, '#ff99c8');
    for (let i = 1; i <= 40; i++) { shard.x = opal.x + 10 + (brakk.x - 8 - opal.x - 10) * i / 40; if (i % 4 === 0) fx.spark(shard.x - 6, shard.y, '#ff99c8', 2, 0.6); yield 1; }
    shard.on = false; S.pose(brakk, 'hurt'); S.hit(brakk, { col: '#ff99c8', shake: 7, stop: 6, heavy: true }); held(S, brakk, '#ff99c8'); yield 40; S.speed = 1; S.speedLines(false); S.pose(brakk, 'kneeldown'); fx.dust(brakk.x, g, 4, 1); S.sfx('land'); S.pose(opal, 'idle');
    crystals(S, brakk, 50); brakk.tremble = 1; S.cut([opal, brakk], { zmax: 3, margin: 20 }); S.sfx('perfect'); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 90, 'lin'); yield 80; brakk.tremble = 0;
    // over the wall, and behind the one who keeps the books
    S.frame([mika, { x: 170, y: g, scale: 1 }], { frames: 0, zmax: 2 }); S.pose(mika, 'charge'); yield 20; S.sfx('dash'); S.jumpTo(mika, 328, g, 96, 46); mika.z = 1; S.frame([hollis, { x: 340, y: g - 60, scale: 1 }], { frames: 40, zmax: 2.2 }); yield 48; mika.face = -1; hollis.face = 1; S.pose(hollis, 'shock'); S.emote(hollis, '!', 40);
    S.frame([hollis, mika], { frames: 0, zmax: 2.8, margin: 20 }); push(S, 200, 1.03);
    yield* S.say('mika', '墙只挡一面。月亮，有两个。', { shot: false, cps: 10, still: true });
    S.pose(mika, 'air', 0); yield 6; S.speed = 0.45; S.speedLines(true, '#c8b6ff'); S.pose(mika, 'air', 1); S.sfx('swing'); fx.slash(hollis.x + 6, g - 26, -1, 2, '#c8b6ff', 30); fx.ring(hollis.x, g - 26, '#efe2ff', 3, 26, 12); yield 2; S.hit(hollis, { col: '#c8b6ff', shake: 5, stop: 8 }); S.pose(hollis, 'hurt'); held(S, hollis, '#c8b6ff'); yield 34; S.speed = 1; S.speedLines(false); S.pose(hollis, 'kneel'); fx.dust(hollis.x, g, 3, 1); S.sfx('land');
    S.shot(hollis, 2.9, 0, 8); S.emote(hollis, 'sweat', 50); yield 46; S.jumpTo(mika, 220, g, 50, 30); yield 32; mika.face = 1; S.pose(mika, 'idle');
    // the fire-girl throws everything she has; the bright hand catches it, the dark hand answers
    S.shot(pyra, 2.6, 0, -10); push(S, 200); pyra.face = -1;
    yield* S.say('pyra', '四个？我一个人，烧你们四个！', { pose: 'shout', shot: false, cps: 14, emote: 'anger' });
    S.frame([ryo, pyra], { frames: 0, zmax: 1.2, margin: 40 }); S.pose(pyra, 'cast'); S.sfx('charge'); S.aura(pyra, '#ff8a3a', 30); yield 22; S.sfx('swing');
    const ball = { x: pyra.x - 12, y: g - 34, on: true }; S.addDraw((c, cx, cy) => { if (!ball.on) return; art.glow(c, ball.x - cx, ball.y - cy, 10, '#ff8a3a', 0.8); c.fillStyle = '#ffd24a'; c.fillRect(Math.round(ball.x - cx) - 2, Math.round(ball.y - cy) - 2, 5, 5); c.fillStyle = '#fff'; c.fillRect(Math.round(ball.x - cx) - 1, Math.round(ball.y - cy) - 1, 2, 2); }, 6);
    { const x0 = ball.x, y0 = ball.y, x1 = ryo.x + 10, y1 = g - 30; for (let i = 1; i <= 34; i++) { const t = i / 34; ball.x = x0 + (x1 - x0) * t; ball.y = y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * 50; if (i % 3 === 0) fx.spark(ball.x, ball.y, '#ff8a3a', 2, 1); if (i === 20) { S.frame([ryo, { x: ryo.x + 40, y: g, scale: 1 }], { frames: 8, zmax: 2.8 }); S.speed = 0.45; } if (i === 22) S.pose(ryo, 'guard'); yield 1; } }
    ball.on = false; S.sfx('perfect'); S.flash('#fff', 6); fx.ring(ryo.x + 10, g - 30, '#ffffff', 3, 30, 14); fx.spark(ryo.x + 10, g - 30, '#ffffff', 14, 3); S.shake(4, 10); yield 16; S.speed = 1; yield 16;
    // the dark hand: he is not where she threw it any more
    S.sfx('tele'); fx.ring(ryo.x, g - 24, '#5a3a9a', 3, 30, 14); ryo.hidden = true; yield 10;
    ryo.x = pyra.x + 40; ryo.face = -1; ryo.z = 1; ryo.hidden = false; fx.ring(ryo.x, g - 24, '#5a3a9a', 3, 30, 14); S.sfx('tele'); S.frame([pyra, ryo], { frames: 0, zmax: 2.3, margin: 22 }); pyra.face = 1; S.pose(pyra, 'shock'); S.emote(pyra, '!', 30); yield 16;
    S.cutin('ryo', 54, { art: 'ult_ryo', side: 'r', y: 290 }); S.pose(ryo, 'charge'); S.aura(ryo, '#3a2a5a', 40); S.speed = 0.4; S.speedLines(true, '#8a6adf'); yield 22; S.speed = 1; S.speedLines(false);
    S.frame([{ x: pyra.x - 30, y: g, scale: 1 }, ryo], { frames: 0, zmax: 2.2, margin: 22 }); S.pose(ryo, 'special', 1); S.impact(3); S.sfx('explode'); S.blast(pyra.x - 2, g - 6, '#5a3a9a', 50, true); fx.ring(pyra.x, g, '#1a1030', 4, 50, 16); fx.debris(pyra.x, g, '#2a1a4a', 8); pyra.flash = 8; S.shake(9, 16); S.speed = 0.45; S.knock(pyra, -26, 36, 42, 'prone'); yield 30; S.speed = 1; yield 30; S.pose(ryo, 'idle');
    S.shot(pyra, 2.8, 0, 0); pyra.tremble = 1; yield 40; pyra.tremble = 0;
    S.frame([pyra, ryo], { frames: 0, zmax: 2.4, margin: 22 }); S.fork(function* () { yield 170; S.shot(ryo, 2.9, 0, -6); });
    yield* S.say('ryo', '光这只手，你挡住了。暗的这只，你没看。', { shot: false, cps: 11, still: true });
    // the Call comes to the Surface
    S.music('call'); S.pose(pyra, 'kneeldown'); const five = [brakk, hollis, pyra, tor, ume]; S.frame(five, { frames: 0, zmax: 2, margin: 20 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.04, 300, 'lin'); yield 20;
    [pyra, hollis, tor, ume].forEach((a, i) => crownDrop(S, a, i * 6, i > 0)); S.shot(hollis, 3.6, 0, 0); S.camTo(S.cam.x, S.cam.y, 3.9, 70, 'lin'); yield 70;
    // the mountain does not bow at once: he holds the crown off with everything he has left, and then it closes anyway
    S.pose(brakk, 'kneelup'); S.shot(brakk, 3.4, 0, 4); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.06, 200, 'lin'); S.emote(brakk, 'anger', 60); crownDrop(S, brakk, 0, false, { n: 100, col: '#c9a36a' }); yield 186;
    S.frame(five, { frames: 0, zmax: 2, margin: 24 }); five.forEach((a, i) => rise(S, a, i * 8)); yield 44;
    five.forEach((a, i) => S.fork(function* () { yield i * 12; a.flat = true; a.face = -1; yield* S.walk(a, -40, 0.7, 'walk'); a.hidden = true; }));
    S.camTo(S.cam.x - 30, S.cam.y, S.cam.z, 120, 'lin'); yield 80;
    yield* S.close(30);
  });

  // =====================================================================================================================
  // ---- the Core Sump: the ones who walked away from the Directorate, and the Subjects; no crown comes down for them
  MV.scene('e12_hs_sump', function* (S) {
    const set = S.open(stageSet('deep_violet', 'arena'), { fade: 30 }); set.dim = 0.5; set.dimCol = '#2a0804'; floor(S); S.music('home'); const g = set.ground;
    S.props([['campfire', 262, { w: 14, smoke: true }], ['pipe', 420, { vert: true, h: 120, r: 4, col: 'rust', valve: false, z: -3 }], ['pipe', 440, { vert: true, h: 120, r: 3, col: 'rust', valve: false, z: -3 }], ['valve', 60, { z: -2 }], ['valve', 84, { z: -2 }],
      ['vent', 150, { w: 16, z: -2 }], ['crate', 20, { n: 2, z: -1 }], ['barrel', 470, { col: 'rust', z: 2 }], ['hanglight', 200, { top: 130, h: 84, z: -1, flicker: true }]]);
    S.tint('#ff6a1a', 0.1, 1); S.fork(function* () { for (;;) { fx.list.push({ k: 'p', x: 230 + Math.random() * 70, y: S.set.ground - 10, vx: (Math.random() - 0.5) * 0.3, vy: -0.4 - Math.random() * 0.5, g: 0, life: 90, max: 90, col: Math.random() < 0.5 ? '#ff8a3a' : '#ffd24a', s: 1, a: 0.9 }); yield 5; } });
    const ashka = S.add('ashka', { x: 300, face: -1, pose: 'sit', glow: '#ff6a1a' }), fumi = S.add('fumi', { x: 344, face: -1, pose: 'idle' });
    const maren = S.add('maren', { x: 178, face: 1, pose: 'kneel' }), elixa = S.add('elixa', { x: 214, face: 1, pose: 'idle', z: -0.5 });
    const kids = [126, 150].map((x, i) => S.add('k' + i, { sheet: 'kid', x, face: 1, pose: 'idle', scale: 0.85, z: -0.8 }));
    const pell = S.add('pell', { x: -20, y: g, flat: true, face: 1 }), vesper = S.add('vesper', { x: -56, y: g, flat: true, face: 1 }), more = [-40, -76].map((x, i) => S.add('m' + i, { sheet: 'kid', x, y: g - 2, flat: true, face: 1, scale: 0.8, z: -0.8 }));
    S.camSet(300, 150, 1.8); S.camTo(240, 150, 1.6, 220, 'io'); S.place('深线 · 核心沉井', '同一夜'); yield 80;
    // the last of the Subjects come down the boiler stair on Pell's threads, Vesper behind them
    S.go(pell, 84, 1, 'walk', 'idle'); more.forEach((m, i) => S.go(m, 100 + i * 14, 0.95, 'walk', 'idle')); S.frame([maren, { x: 60, y: g, scale: 1 }], { frames: 60, zmax: 1.9 }); yield* S.walk(vesper, 40, 1, 'walk'); S.pose(vesper, 'idle');
    S.pose(maren, 'kneelup'); maren.face = -1; S.frame([pell, maren], { frames: 0, zmax: 2.4, margin: 24 }); push(S, 200, 1.03);
    S.pose(maren, 'rise', 1); yield 12; S.pose(maren, 'idle'); S.emote(maren, '?', 40);
    yield* S.say('maren', '还有？', { shot: false, cps: 8, hold: 20 });
    S.shot(pell, 2.8, 0, 6); yield* S.say('pell', '最后一批。', { shot: false, cps: 9 });
    // a violet light crosses the top of the shaft, going down toward the street; nobody here reaches for it
    const st = { x: -20, a: 1 }; S.addDraw((c, cx, cy) => { if (st.a <= 0) return; const x = Math.round(st.x - cx), y = Math.round(40 - cy); art.glow(c, x, y, 10, VIO, 0.7); c.fillStyle = '#ffffff'; c.fillRect(x - 1, y - 1, 2, 2); c.globalAlpha = 0.5; c.fillStyle = VIO; c.fillRect(x - 30, y, 28, 1); c.globalAlpha = 1; }, -50);
    S.camSet(220, 138, 1.4); S.camTo(240, 136, 1.45, 130, 'lin'); S.tween(st, { x: 520 }, 130, 'lin'); S.sfx('tele'); [maren, elixa, fumi, vesper, pell].concat(kids).forEach((a, i) => S.fork(function* () { yield i * 6; S.pose(a, 'lookup'); })); yield 70;
    S.frame([elixa, ashka], { frames: 0, zmax: 2.2, margin: 24 }); push(S, 260, 1.03);
    yield* S.say('elixa', '王冠找的，是想听某个声音的人。', { shot: false, cps: 10, still: true });
    S.camSet(ashka.x - 2, ashka.y - 30, 4.6); S.camTo(ashka.x - 2, ashka.y - 31, 5.0, 300, 'lin'); S.aura(ashka, '#ff8a3a', 120);
    yield* S.say('ashka', '我听了十年他的声音。够了。', { pose: 'sit', shot: false, cps: 9, keep: true, hold: 20 });
    S.frame([vesper, pell], { frames: 0, zmax: 2.5, margin: 24 }); push(S, 260, 1.03); S.pose(vesper, 'idle');
    S.fork(function* () { yield 40; S.cutin('yara', 290, { side: 'r' }); });
    yield* S.say('vesper', '雅拉留在塔上了。她说，天上总得有一双眼睛醒着。', { shot: false, cps: 11, hold: 60 });
    S.camSet(240, 135, 1.2); S.camTo(240, 135, 1.12, 120, 'lin'); yield 50;
    yield* S.close(30);
  });

  // =====================================================================================================================
  // ---- Deepline: somebody is putting out the lamps
  const deepSet = () => stageSet('deep_violet', 'arena');
  const LAMPS = [56, 128, 212, 296, 380, 450];
  const deepProps = S => {
    const ps = S.props([['pipe', 240, { w: 480, h: 6, r: 3, valve: 120, z: -4, steam: true }], ['crate', 26, { n: 2, z: -2 }], ['barrel', 470, { col: 'steel', z: -2 }], ['vent', 330, { w: 20, z: -3 }],
      ['sign', 104, { text: '深线', h: 70, neon: true, col: 'deep', z: -3 }], ['cable', 0, { w: 480, h: 130, h2: 126, sag: 10, z: -3 }], ['crate', 476, { n: 1, z: 2 }], ['rubble', 6, { w: 30, z: 2 }]]);
    return LAMPS.map(x => S.prop('hanglight', x, { top: 136, h: 96, z: -1, flicker: true }));
  };
  MV.scene('e12_i_deep', function* (S) {
    const set = S.open(deepSet(), { fade: 30 }); floor(S); const lamps = deepProps(S); S.fog(VIO, 0.12); S.music('tension'); const g = set.ground;
    const sen = S.add('sen', { x: 150, face: -1, pose: 'guard' }), ferra = S.add('ferra', { x: 214, face: -1, pose: 'guard' }), nami = S.add('nami', { x: 290, face: 1, pose: 'guard' }), rook = S.add('rook', { x: 346, face: 1, pose: 'guard' }), fenn = S.add('fenn', { x: 400, face: 1, pose: 'guard', z: -1 });
    const noct = S.add('noct', { x: 20, face: 1, alpha: 0, y: g, flat: true }), orin = S.add('orin', { x: 190, face: -1, hidden: true });
    const out = (i, who) => { lamps[i].hidden = true; S.sfx('tele'); S.flash('#000', 7); set.dim += 0.07; if (who) S.emote(who, '!', 40); };
    S.camSet(240, 135, 1); S.frame([sen, ferra, nami, rook, fenn], { frames: 170, zmax: 1.7, ease: 'io' }); S.place('深线 · 灯笼组的街', '最底下的一层'); yield 150;
    out(5, fenn); fenn.face = -1; yield 44; fenn.face = 1; out(0, sen); yield 40;
    S.cut([sen, ferra], { zmax: 2.8, margin: 24 }); push(S, 260, 1.04); ferra.face = 1; S.pose(ferra, 'think');
    yield* S.say('ferra', '灯不是自己灭的。是有人，一盏一盏地拧。', { pose: 'think', shot: false, cps: 10, keep: true });
    out(4, rook); S.cut([nami, rook, fenn], { zmax: 2.4, margin: 30 }); push(S, 280, 1.04);
    S.fork(function* () { rook.tremble = 1; yield 30; rook.face = -1; yield 40; S.emote(rook, 'sweat', 60); yield 30; rook.face = 1; rook.tremble = 0; });
    yield* S.say('nami', '别动。水底下的东西，等的就是你动。', { pose: 'guard', shot: false, cps: 10, keep: true });
    out(1); ferra.face = -1; S.pose(ferra, 'guard'); S.frame([noct, sen], { frames: 0, zmax: 1.9, margin: 30 }); S.tween(noct, { alpha: 1 }, 90, 'lin'); S.go(noct, 96, 0.6, 'walk'); S.camTo(S.cam.x - 8, S.cam.y, S.cam.z * 1.04, 150, 'lin'); yield 60; [sen, ferra, nami, rook, fenn].forEach(a => { a.face = -1; }); S.emote(sen, '!', 40); yield 90;
    S.shot(noct, 2.4, 0, 6); yield* S.walk(noct, 106, 0.5, 'walk'); yield 6; S.fork(function* () { yield 80; S.pose(sen, 'angry'); });
    yield* S.say('noct', '你们的灯，太多了。我替你们关几盏。', { shot: false, cps: 9, still: true });
    S.camSet(140, 193, 2.6); yield* S.walk(sen, 140, 0.7, 'walk'); S.pose(sen, 'guard');
    yield* S.say('sen', '关吧。拔刀，用不着灯。', { pose: 'guard', shot: false, cps: 9, keep: true });
    // the dark does not draw. It steps aside, and a light comes down behind the swordsman
    S.frame([{ x: 62, y: g, scale: 1 }, ferra], { frames: 0, zmax: 1.8, margin: 42 }); S.go(noct, 62, 0.6, 'walk'); const st = { x: 236, y: 30, a: 0 }; starsOver(S, [st]);
    S.sfx('tele'); S.tween(st, { a: 1 }, 14, 'lin'); yield 70; noct.face = 1; descend(S, orin, st, 0, true); yield 22; sen.face = 1; S.pose(sen, 'brace'); S.emote(sen, '!', 36); S.pose(ferra, 'brace'); yield 60; S.pose(ferra, 'guard');
    S.cut([sen, orin], { zmax: 2.6, margin: 34 }); S.pose(sen, 'charge'); S.sfx('charge'); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 40, 'lin'); yield 34; S.flash('#fff', 8); yield 8;
  });
  // ---- Deepline: the sword that needs no lamp against the light that came down behind it
  const deepDuel = function* (S, last) {
    const set = S.use(deepSet()); set.dim = 0.28; floor(S); const lamps = deepProps(S); [5, 0, 4, 1].forEach(i => { lamps[i].hidden = true; }); S.fog(VIO, 0.12); S.bars = 1; S.music('battle'); const g = set.ground, PETAL = '#ffa0c0', LIGHT = '#9ad8ff';
    S.add('noct', { x: 62, face: 1 }); const sen = S.add('sen', { x: 140, face: 1, pose: 'charge', z: 1 }), orin = S.add('orin', { x: 190, face: -1, pose: 'guard', glow: '#b07cff', z: 1 });
    S.add('ferra', { x: 222, face: -1, pose: 'guard' }); S.add('nami', { x: 290, face: -1, pose: 'guard' }); S.add('rook', { x: 346, face: -1, pose: 'guard' }); S.add('fenn', { x: 400, face: -1, pose: 'guard', z: -1 });
    if (last) { sen.x = 160; orin.x = 202; S.pose(sen, 'guard'); S.pose(orin, 'guard'); S.flash('#fff', 14); } else {
    S.flash('#fff', 10); S.frame([sen, orin], { frames: 0, zmax: 2.6, margin: 30 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.04, 120, 'lin'); yield 8;
    // he draws: three cuts in the time of one, and each of them lands on light
    S.pose(sen, 'dash'); S.sfx('dash'); S.tween(sen, { x: 166 }, 8, 'out'); yield 8;
    for (let i = 0; i < 3; i++) { S.pose(sen, ['a1', 'a2', 'a3'][i], 1); S.sfx('swing'); fx.slash(orin.x - 6, g - 14 - i * 9, 1, 1 + i, PETAL, 28); fx.spark(orin.x - 8, g - 16 - i * 9, i % 2 ? '#ffffff' : LIGHT, 8, 2.4); S.pose(orin, 'guard'); S.sfx('block'); S.freeze = 2; orin.x += 2; yield 7; }
    fx.spark(orin.x - 8, g - 26, '#ffd0e0', 14, 2); S.pose(sen, 'guard'); yield 14;
    yield* trade(S, sen, orin, 4, PETAL, LIGHT, 8); yield 8; }
    // the single stroke: he goes through where the light was standing, and the light is over his head
    S.frame([sen, orin], { frames: 12, zmax: 2.5, margin: 30 }); S.pose(sen, 'charge'); S.aura(sen, PETAL, 34); S.sfx('charge'); S.fork(function* () { for (let i = 0; i < 8; i++) { fx.spark(sen.x + (i % 3) * 6 - 6, g - 10 - i * 3, '#ffd0e0', 2, 0.8); yield 4; } }); yield 34;
    S.flash('#eaf6ff', 6); S.sfx('tele'); S.jumpTo(orin, 190, g, 44, 26, 'air'); S.pose(sen, 'special', 1); S.sfx('swing'); S.speed = 0.5; fx.slash(184, g - 22, 1, 3, PETAL, 44); S.tween(sen, { x: 168 }, 10, 'out'); yield 20; S.speed = 1; S.pose(sen, 'special', 2); yield 8; S.pose(sen, 'guard'); yield 6;
    yield* finish(S, orin, sen, { col: LIGHT, art: 'ult_orin', to: 150, end: 'down', pose: 'launcher', after: 'cross', line: '不用灯？那就在黑里躺着。',
      fx: () => { S.bolt(orin.x - 6, g - 90, sen.x, g - 20, LIGHT); S.bolt(orin.x, g - 96, sen.x + 4, g - 26, '#ffffff'); S.flash('#eaf6ff', 8); fx.ring(sen.x, g - 20, '#ffffff', 4, 44, 14); } });
    yield 10;
  };
  MV.scene('e12_j_deepduel', function* (S) { yield* deepDuel(S); });
  MV.scene('e12_j_deepduel_end', function* (S) { yield* deepDuel(S, true); });   // (after the fight you play: only the last blow)
  MV.scene('e12_k_deepdark', function* (S) {
    const set = S.use(deepSet()); set.dim = 0.32; floor(S); const lamps = deepProps(S); [5, 0, 4, 1].forEach(i => { lamps[i].hidden = true; }); S.fog(VIO, 0.12); S.bars = 1; S.music('dread'); const g = set.ground;
    const noct = S.add('noct', { x: 62, face: 1 }), sen = S.add('sen', { x: 150, face: 1, pose: 'down' });
    const ferra = S.add('ferra', { x: 222, face: -1, pose: 'guard' }), nami = S.add('nami', { x: 290, face: -1, pose: 'guard' }), rook = S.add('rook', { x: 346, face: -1, pose: 'guard' }), fenn = S.add('fenn', { x: 400, face: -1, pose: 'guard', z: -1 });
    const orin = S.add('orin', { x: 190, face: -1, pose: 'cross' }), slick = S.add('slick', { x: 318, face: -1, hidden: true }), hex = S.add('hex', { x: 252, face: -1, hidden: true }), two = [slick, hex];
    S.tintCol = '#04020a'; S.tintA = 0; sen.tremble = 1; S.flash('#fff', 16); S.cut([sen, orin], { zmax: 3.2, margin: 16 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 120, 'lin'); yield 40; S.pose(sen, 'rise', 0); yield 22; S.pose(sen, 'kneeldown'); fx.dust(sen.x, g, 2, 1); yield 30; sen.tremble = 0; orin.face = 1; S.pose(orin, 'idle');
    // two more lights over the street
    const stars = two.map((a, i) => ({ x: a.x + 44, y: 34 + (i * 17) % 26, a: 0 })); starsOver(S, stars);
    S.camSet(240, 128, 1.1); S.camTo(240, 135, 1, 120, 'lin'); stars.forEach((s, i) => S.fork(function* () { yield i * 10; S.sfx('tele'); S.tween(s, { a: 1 }, 14, 'lin'); }));
    yield 30; [ferra, nami, rook, fenn].forEach(a => { S.pose(a, 'lookup'); }); yield 34;
    [[slick, 0], [hex, 16]].forEach(p => descend(S, p[0], stars[two.indexOf(p[0])], p[1]));
    yield 20; [ferra, nami, rook, fenn].forEach((a, i) => S.fork(function* () { yield i * 10; S.pose(a, 'brace'); S.emote(a, '!', 36); yield 40; S.pose(a, 'guard'); }));
    yield 104;
    // and then the last lamps
    S.cut([noct, sen], { zmax: 2.7, margin: 34 }); S.pose(noct, 'cast'); S.aura(noct, '#7df0d8', 40); S.sfx('charge'); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.03, 120, 'lin');
    yield* S.say('noct', '熄灯。', { shot: false, cps: 5, still: true, hold: 10 });
    lamps[2].hidden = true; S.sfx('tele'); S.flash('#000', 10); S.tintA = 0.5; S.camSet(240, 135, 1); S.pose(noct, 'idle'); yield 40;
    // blows in the dark, each lit for as long as it takes to land
    const blow = function* (a, v, an, kind, col, end, fxk, side) {
      a.noAim = true; S.tween(S, { tintA: 0.1 }, 8, 'lin'); S.pose(v, 'guard');
      // the attacker closes in first, landing beside the one it hits
      side = side || (a.x < v.x ? -1 : 1); const x1 = v.x + side * 26;
      if (Math.abs(a.x - x1) > 4) { const n = Math.max(16, Math.round(Math.abs(x1 - a.x) / 7)); S.frame([a, v], { frames: 0, zmax: 2.6, margin: 16 }); yield 8; S.sfx('dash'); fx.dust(a.x, g, 3, x1 > a.x ? -1 : 1); S.jumpTo(a, x1, g, Math.min(40, 10 + Math.abs(x1 - a.x) * 0.25), n); yield n + 2; fx.dust(a.x, g, 3, 1); S.sfx('land'); }
      a.face = v.x >= a.x ? 1 : -1; v.face = -a.face;
      S.cut([a, v], { z: 3.3, margin: 14 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.04, 100, 'lin'); S.pose(a, 'charge'); S.aura(a, col, 20); yield 22;
      S.pose(a, an, 1); S.pose(v, 'hurt'); S.sfx('heavy'); S.shake(6, 10); S.impact(2); fx.slash(v.x, v.y - 20, a.face, kind, col, 30); fx.spark(v.x, v.y - 20, col, 10, 3);
      if (fxk === 'ring') fx.ring(v.x, v.y - 20, col, 4, 34, 14); else if (fxk === 'bolt') S.bolt(a.x + a.face * 8, a.y - 24, v.x, v.y - 20, col); else fx.debris(v.x, v.y - 10, col, 6);
      v.flash = 6; S.speed = 0.5; yield 22; S.speed = 1;
      yield 14; S.pose(v, end); fx.dust(v.x, g, 3, 1); S.sfx('land'); yield 56; S.pose(a, 'idle'); S.tween(S, { tintA: 0.5 }, 16, 'lin'); yield 30; };
    yield* blow(slick, nami, 'a1', 3, '#52b788', 'kneeldown', 'debris');
    yield* blow(hex, ferra, 'a2', 1, '#c77dff', 'kneel', 'ring');
    yield* blow(orin, rook, 'launcher', 2, '#9ad8ff', 'kneeldown', 'bolt', 1);
    // the last one is the dark's own: Noct's ultimate on the hunter
    noct.noAim = true; S.sfx('tele'); fx.ring(noct.x, g - 24, '#7df0d8', 3, 26, 12); noct.hidden = true; yield 12; noct.x = fenn.x + 30; noct.face = -1; fenn.face = 1; noct.hidden = false; S.cut([noct, fenn], { z: 3, margin: 14 }); fx.ring(noct.x, g - 24, '#7df0d8', 3, 26, 12); S.sfx('tele'); S.emote(fenn, '!', 24); yield 18; S.tween(S, { tintA: 0.1 }, 8, 'lin'); S.pose(fenn, 'guard');
    S.cutin('noct', 56, { art: 'ult_noct', side: 'l', y: 250 }); S.pose(noct, 'charge'); S.aura(noct, '#7df0d8', 50); S.sfx('charge'); S.speed = 0.4; S.speedLines(true, '#7df0d8'); yield 24; S.speed = 1; S.speedLines(false);
    S.pose(noct, 'special', 1); S.impact(3); S.sfx('explode'); S.blast(fenn.x, g - 20, '#7df0d8', 64, true); fx.ring(fenn.x, g - 20, '#04020a', 6, 70, 20); fenn.flash = 8; S.pose(fenn, 'hurt'); S.speed = 0.45; yield 26; S.speed = 1; S.pose(fenn, 'kneeldown'); fx.dust(fenn.x, g, 4, 1); S.sfx('land'); yield 30; S.pose(noct, 'idle');
    S.shot(noct, 2.7, 0, 10); push(S, 200, 1.03);
    yield* S.say('noct', '最后一盏。', { shot: false, cps: 6, still: true, hold: 10 });
    // the last lamp, lit and seen, sputters three times and dies
    S.tween(S, { tintA: 0.12 }, 12, 'lin'); S.camSet(LAMPS[3], g - 80, 3.0); S.camTo(LAMPS[3], g - 82, 3.3, 150, 'lin');
    const lastGlow = { a: 1 }, lgd = S.addDraw((c, cx, cy, t) => { if (lastGlow.a <= 0 || lamps[3].hidden) return; c.globalCompositeOperation = 'lighter'; art.glow(c, LAMPS[3] - cx, g - 92 - cy, 26, '#ffd98a', 0.55 * lastGlow.a); art.glow(c, LAMPS[3] - cx, g - 60 - cy, 46, '#ffb85a', 0.22 * lastGlow.a); c.globalCompositeOperation = 'source-over'; }, 3);
    // when it is off, the dead lantern is still there: an iron housing on its cable, a cold pane, and a thread of smoke once it has died
    const dead = { smoke: 0 }; S.addDraw((c, cx, cy, t) => { if (!lamps[3].hidden) return; const x = Math.round(LAMPS[3] - cx), y = Math.round(g - 92 - cy);
      c.fillStyle = '#0a0810'; c.fillRect(x, y - 110, 1, 104); c.fillRect(x - 5, y - 7, 11, 13); c.fillStyle = '#3a3448'; c.fillRect(x - 4, y - 6, 9, 11); c.fillStyle = dead.smoke ? '#1c1626' : '#6a5a3a'; c.fillRect(x - 3, y - 4, 7, 7); c.fillStyle = '#5a5070'; c.fillRect(x - 6, y - 8, 13, 2); c.fillRect(x - 4, y + 5, 9, 1);
      if (dead.smoke > 0) { c.globalAlpha = Math.min(1, dead.smoke); for (let k = 0; k < 9; k++) { const p = ((t * 0.6 + k * 9) % 60) / 60; c.fillStyle = k % 2 ? '#8a7aa0' : '#5a4e6e'; c.fillRect(Math.round(x + Math.sin(p * 6 + k) * (2 + p * 4)), Math.round(y - 9 - p * 34), 1, 2); } c.globalAlpha = 1; } }, 3.2);
    yield 40; S.pose(noct, 'point');
    for (let k = 0; k < 3; k++) { lamps[3].hidden = true; S.sfx('blip', 300 - k * 40); yield 6 + k * 4; lamps[3].hidden = false; yield 14 - k * 3; }
    lamps[3].hidden = true; lastGlow.a = 0; dead.smoke = 1; S.camTo(LAMPS[3], g - 88, 3.6, 80, 'lin'); S.sfx('tele'); S.flash('#000', 10); fx.spark(LAMPS[3], g - 96, '#ffd98a', 10, 1.2); fx.ring(LAMPS[3], g - 94, '#ffd98a', 2, 16, 12); S.tween(S, { tintA: 0.45 }, 24, 'lin'); yield 50; S.pose(noct, 'idle'); S.draws.splice(S.draws.indexOf(lgd), 1);
    // the Call, in the dark: five crowns are the only light on the street
    S.music('call'); S.tween(S, { tintA: 0.3 }, 40, 'lin');
    // the four who did it step back into the dark, behind the ones they beat
    [slick, hex, orin, noct].forEach(a => { a.z = -2.5; S.tween(a, { alpha: 0.28 }, 50, 'lin'); }); S.frame([sen, ferra, nami, rook, fenn], { frames: 0, zmax: 1.9, margin: 16 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 300, 'lin'); yield 30;
    const hit5 = [sen, ferra, nami, rook, fenn]; hit5.forEach((a, i) => crownDrop(S, a, i * 22, i > 0));
    // each crown lights the face under it: violet light on the head and shoulders, so the crowned read in the dark
    S.addDraw((c, cx, cy, t) => { c.globalCompositeOperation = 'lighter'; hit5.forEach((a, i) => { if (!a.crown || a.hidden) return; const p = 0.85 + 0.15 * Math.sin(t * 0.08 + i); art.glow(c, a.x - cx, a.y - 46 - cy, 16, VIO, 0.36 * p); art.glow(c, a.x - cx, a.y - 24 - cy, 28, '#8a6ad8', 0.16 * p); }); c.globalCompositeOperation = 'source-over'; }, 5);
    yield 150;
    // one by one, close: the crown on each head and the violet light it throws on the face
    S.tween(S, { tintA: 0.2 }, 20, 'lin');
    for (const a of [nami, fenn, ferra]) { S.camSet(a.x, a.y - 27, 4.0); S.camTo(a.x, a.y - 28, 4.3, 80, 'lin'); a.tremble = 1; yield 70; a.tremble = 0; }
    S.tween(S, { tintA: 0.26 }, 30, 'lin'); S.pose(rook, 'kneelup'); face(S, rook, 0, 4.8); S.camTo(S.cam.x, S.cam.y - 3, 5.2, 260, 'lin'); S.aura(rook, VIO, 300); rook.face = -1; yield 20;
    yield* S.say('rook', '……老大？是你在叫我们？', { pose: 'kneelup', shot: false, cps: 9, keep: true, hold: 10 });
    // he gets up toward the voice, smiling, and the camera lets him go
    S.camTo(rook.x, rook.y - 34, 3.0, 90, 'io'); S.pose(rook, 'rise', 1); yield 14; S.pose(rook, 'lookup'); S.emote(rook, '...', 40);
    yield* S.say('rook', '……我们这就来。', { pose: 'lookup', shot: false, cps: 8, keep: true, hold: 16 });
    S.frame(hit5, { frames: 0, zmax: 1.5, margin: 24 }); hit5.forEach((a, i) => rise(S, a, i * 12)); yield 60;
    // Deepline does not walk off: five crowns stand in the dark street, the only light left, waiting to be called
    S.fork(function* () { yield 40; hit5.forEach((a, i) => S.fork(function* () { yield i * 8; S.pose(a, 'lookup'); })); }); S.tween(S, { tintA: 0.36 }, 120, 'lin');
    yield 50; S.frame([sen, ferra], { frames: 0, zmax: 2.6, margin: 26 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.07, 420, 'lin'); yield 50;
    yield* S.say('vael', '烛芯，都剪齐了。还差最亮的那一根。', { cps: 9, shot: false, still: true, hold: 20 });
    yield* S.close(34);
  });

  // =====================================================================================================================
  // ---- the Ash Dunes: Brann already crowned; Itsuki
  MV.scene('e12_m_dunes', function* (S) {
    S.open(dunes(), { fade: 40 }); crownOver(S); sand(S); dunesProps(S); sandWind(S, 1); S.music('itsuki'); const g = S.set.ground;
    const itsuki = S.add('itsuki', { x: 290, face: 1, pose: 'cross' }), brann = S.add('brann', { x: 330, face: 1, crown: true, pose: 'headdown' }), kael = S.add('kael', { x: -30, y: g, flat: true, face: 1 });
    S.camSet(300, 133, 1.08); S.camTo(294, 135, 1.02, 170, 'lin'); S.place('灰烬沙丘', '王冠的影子底下'); yield 90;
    S.fork(function* () { const y0 = itsuki.y; for (let i = 0; i < 4000 && !itsuki.hidden; i++) { if (itsuki.y === y0 || itsuki.y === y0 - 1) itsuki.y = y0 - ((i % 150) < 75 ? 1 : 0); yield 1; } });
    S.go(brann, 410, 0.4, 'walk', 'headdown'); S.frame([itsuki, brann], { frames: 110, zmax: 1.9, ease: 'io' }); yield 104;
    // the fifth comes running
    S.go(kael, 170, 2.6, 'run'); S.camSet(220, 135, 1.05); S.camTo(240, 135, 1, 60, 'lin'); yield 74; S.emote(kael, '!', 40); itsuki.face = -1;
    yield* S.say('kael', '布兰！', { pose: 'shout', shot: false, cps: 20, hold: -10 });
    S.shot(brann, 2.8, 0, 0); push(S, 240, 1.04); S.pose(brann, 'headdown');
    yield* S.say('brann', '……我爹在叫我。他说，回家吃饭。', { pose: 'headdown', shot: false, cps: 8, keep: true, hold: 10 });
    S.go(brann, 520, 0.45, 'walk'); yield 30;
    S.cut([kael, itsuki], { zmax: 2.3 }); yield* S.walk(kael, 198, 1.6, 'run'); yield* S.walk(itsuki, 262, 0.6, 'walk'); itsuki.face = -1; S.pose(itsuki, 'cross'); S.pose(kael, 'guard');
    // Kael breathes hard all through this; Itsuki does not
    S.fork(function* () { for (let i = 0; i < 2400 && !kael.hidden; i++) { if (kael.pose === 'guard' || kael.pose === 'idle' || kael.pose === 'cross' || kael.pose === 'point') kael.y = g - ((i % 40) < 20 ? 1 : 0); else kael.y = g; yield 1; } kael.y = g; });
    face(S, itsuki, -4, 3.8); push(S, 240, 1.05);
    yield* S.say('itsuki', '他听见了想听的。别叫醒他。', { pose: 'talk', shot: false, cps: 9 });
    S.frame([kael, itsuki], { frames: 0, zmax: 2.6 }); push(S, 240, 1.04); S.fork(function* () { yield 50; kael.face = -1; S.pose(kael, 'idle'); yield 70; kael.face = 1; S.pose(kael, 'guard'); }); S.fork(function* () { yield 30; itsuki.face = 1; S.pose(itsuki, 'think'); yield 90; itsuki.face = -1; S.pose(itsuki, 'cross'); });
    yield* S.say('itsuki', '他一个人从北边走来，要打王冠。路上遇见了米卡——四分钟。', { pose: 'cross', shot: false, cps: 11, keep: true });
    // each time Kael answers he takes a step in; the man in front of him does not move
    S.frame([kael, itsuki], { frames: 0, zmax: 2.5 }); yield* S.walk(kael, 208, 0.7, 'walk'); S.pose(kael, 'guard'); face(S, kael, 8, 4.0); push(S, 200, 1.05);
    yield* S.say('kael', '让开。', { pose: 'point', shot: false, cps: 8, hold: 10 });
    // the five worlds, one small light each off his open hand as he names them
    S.fork(function* () { yield 4; const cols = ['#ff7a3a', '#9cf0d0', '#ffe27a', '#c89a5a', '#7ab8ff']; for (let i = 0; i < 5; i++) { fx.spark(itsuki.x - 10, g - 30, cols[i], 8, 1.2); fx.ring(itsuki.x - 10, g - 30, cols[i], 2, 10, 10); S.sfx('blip', 500 + i * 80); yield 12; } });
    face(S, itsuki, -4, 4.4); S.fork(function* () { yield 150; S.frame([kael, itsuki], { frames: 0, zmax: 2.3 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 300, 'lin'); yield 40; S.pose(kael, 'lookup'); yield 60; S.pose(kael, 'guard'); });
    S.fork(function* () { yield 100; S.pose(itsuki, 'point'); yield 60; S.pose(itsuki, 'think'); });
    yield* S.say('itsuki', '火，风，雷，土，水——五个世界，教了我五样。你只带了一样。', { pose: 'think', shot: false, cps: 10 });
    yield* S.walk(kael, 218, 0.7, 'walk'); S.pose(kael, 'guard'); face(S, kael, 6, 3.6); push(S, 240, 1.06); S.fork(function* () { yield 70; S.sfx('zap'); fx.spark(kael.x + 8, g - 20, '#ffe27a', 8, 1.4); S.pose(kael, 'fist'); yield 60; S.pose(kael, 'cross'); });
    yield* S.say('kael', '一样够用了。你有五个老师——我有一座垃圾堆。', { pose: 'cross', shot: false, cps: 11, keep: true });
    face(S, itsuki, -6, 4.0); push(S, 240, 1.06);
    yield* S.say('itsuki', '那就打中我。一下就行——算数的那种。', { pose: 'offer', shot: false, cps: 9, hold: 10, keep: true });
    S.frame([kael, itsuki], { frames: 16, zmax: 2.2 }); S.pose(kael, 'charge'); S.aura(kael, '#ffe27a', 30); S.sfx('charge'); yield 30; S.flash('#fff', 8); yield 8;
  });

  // ---- (played: six blows and the one move, js/story/ch12-stage.js) "One."
  MV.scene('e12_n_one', function* (S) {
    S.use(dunes()); crownOver(S); sand(S); dunesProps(S); sandWind(S, 0.5); S.bars = 1; S.fadeA = 1; S.fade(0, 10); S.music('silence'); const g = S.set.ground;
    const kael = S.add('kael', { x: 150, face: 1, pose: 'down' }), itsuki = S.add('itsuki', { x: 262, face: -1, pose: 'guard' });
    for (let k = 0; k < 4; k++) fx.dust(kael.x + k * 6 - 10, g, 3, k % 2 ? 1 : -1); yield 20;
    // the line on a centred two-shot: the winner standing over the fallen
    // he walks over to where Kael lies, and the line plays on a centred two-shot of the winner over the fallen
    { const kx = kael.x, sd = itsuki.x >= kx ? 1 : -1, tx = kx + sd * 56, fr = (x1, z1) => [(Math.min(kx - 34, x1 - 12) + Math.max(kx + 34, x1 + 12)) / 2, z1];
      const [c0, z0] = fr(itsuki.x, Math.min(2.4, 480 / (Math.abs(itsuki.x - kx) + 150))), [c1, z1] = fr(tx, Math.min(2.6, 480 / (Math.abs(tx - kx) + 150)));
      S.camSet(c0, g - 60 / z0, z0); S.camTo(c1, g - 60 / z1, z1, Math.max(60, Math.round(Math.abs(itsuki.x - tx) / 0.8)), 'io');
      if (Math.abs(itsuki.x - tx) > 4) yield* S.walk(itsuki, tx, 0.8, 'walk'); itsuki.face = -sd; S.pose(itsuki, 'idle'); S.camTo(c1, g - 60 / z1, z1 * 1.04, 200, 'lin'); yield 16; }
    yield* S.say('itsuki', '一下。', { pose: 'idle', shot: false, cps: 4, hold: 40, keep: true });
    yield 20;
  });

  // ---- the low point
  MV.scene('e12_o_kneel', function* (S) {
    S.use(dunes()); crownOver(S); sand(S); dunesProps(S); sandWind(S, 0.7); S.bars = 1; S.music('silence'); const g = S.set.ground;
    const itsuki = S.add('itsuki', { x: 176, face: -1, pose: 'idle' }), kael = S.add('kael', { x: 120, face: 1, pose: 'down' });
    const brann = S.add('brann', { x: 440, y: g - 6, flat: true, face: 1, crown: true, pose: 'walk', z: -6, scale: 0.8 });
    S.go(brann, 520, 0.3, 'walk');
    for (let k = 0; k < 4; k++) fx.dust(kael.x + k * 6 - 10, g, 3, k % 2 ? 1 : -1);
    S.camSet(240, 135, 1.1); S.camTo(240, 135, 1, 160, 'lin'); yield 70;
    kael.tremble = 1; S.shot(kael, 1.9, 0); S.shot(kael, 3.8, 200, 0, 'lin'); yield 80; S.pose(kael, 'sit'); fx.dust(kael.x, g, 2, 1); yield 50; yield* MV.ep12.up(S, kael); S.pose(kael, 'rise', 0); yield 30; S.sfx('land'); S.pose(kael, 'sit'); fx.dust(kael.x, g, 3, 1); S.shake(2, 8); yield 44;
    kael.tremble = 0;
    S.go(itsuki, kael.x + 48, 0.75, 'walk', 'cross'); S.frame([kael, { x: kael.x + 48, y: g, scale: 1 }], { frames: 110, zmax: 2.3 }); yield 110;
    // the count again, all six struck through, while he says it
    const TL = tally(S); TL.n = 6; S.tween(TL, { a: 1 }, 20, 'lin');
    S.fork(function* () { yield 120; S.shot(itsuki, 3.8, 0, -6); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 200, 'lin'); yield 60; S.shot(kael, 3.6, 0, 4); kael.tremble = 1; yield 30; kael.tremble = 0; });
    yield* S.say('itsuki', '六下。一下都不算。', { pose: 'cross', shot: false, cps: 8, keep: true, hold: 20 });
    S.tween(TL, { a: 0 }, 24, 'lin'); S.fork(function* () { yield 26; TL.off(); });
    // a crown comes down for him too, slow and gentle; Itsuki looks up at it, and it stops a hand above his face
    const cst = { y: kael.y - 190, on: true }, cy1 = kael.y - 46; S.addDraw((c, cx, cy) => { if (!cst.on) return; const x = Math.round(kael.x - cx), y = Math.round(cst.y - cy); c.globalAlpha = 0.3; c.fillStyle = VIO; c.fillRect(x - 1, y - 34, 2, 30); c.globalAlpha = 1; art.glow(c, x, y, 9, VIO, 0.6); c.fillStyle = VIO; c.fillRect(x - 5, y, 10, 2); [[-5, -3], [-1, -4], [3, -3]].forEach(p => c.fillRect(x + p[0], y + p[1], 2, 3)); c.fillStyle = '#efe2ff'; c.fillRect(x - 5, y, 10, 1); }, 8);
    S.music('call'); S.frame([kael, itsuki], { frames: 0, zmax: 2.2 }); S.camTo(S.cam.x, S.cam.y - 10, S.cam.z, 120, 'lin'); S.tween(cst, { y: cy1 }, 120, 'out'); S.sfx('tele'); yield 100; kael.tremble = 1;
    S.pose(itsuki, 'lookup'); face(S, itsuki, -6, 3.6); S.camTo(S.cam.x, S.cam.y - 6, 3.4, 60, 'io'); yield 16;
    yield* S.say('itsuki', '不是这一个。', { pose: 'lookup', shot: false, cps: 6, hold: 16, keep: true });
    S.frame([kael, itsuki], { frames: 0, zmax: 2.2 }); S.tween(cst, { y: kael.y - 210 }, 90, 'in'); S.sfx('tele'); yield 90; cst.on = false; kael.tremble = 0; S.pose(kael, 'sit'); S.pose(itsuki, 'cross'); S.music('silence');
    // he comes down to the boy's height to say the rest of it
    S.go(itsuki, kael.x + 36, 0.6, 'walk', 'kneel'); S.frame([kael, { x: kael.x + 36, y: g, scale: 1 }], { frames: 40, zmax: 2.8 }); yield* arrive(itsuki); itsuki.face = -1; S.pose(itsuki, 'kneel'); S.sfx('land'); fx.dust(itsuki.x, g, 2, 1); yield 20;
    face(S, itsuki, -8, 4.0); push(S, 240, 1.06);
    yield* S.say('itsuki', '王冠给你，浪费。你只会跟它吵。', { pose: 'kneel', shot: false, cps: 9, keep: true });
    // the boy will not look at him; the fist on the sand closes on a spark
    face(S, kael, 6, 4.6); S.camTo(S.cam.x, S.cam.y, 5.0, 150, 'lin'); yield 20; kael.face = -1; S.emote(kael, 'anger', 50); yield 34; S.sfx('zap'); fx.spark(kael.x - 4, g - 10, '#ffe27a', 10, 1.4); S.shake(1, 6); yield 16; kael.face = 1; yield 10;
    // he stands and looks up at the ship; over the boy the crown he did not get flickers once on the word, and the boy comes up onto one knee
    const flick = { a: 0 }; S.addDraw((c, cx, cy, t) => { if (flick.a <= 0.02) return; const x = Math.round(kael.x - cx), y = Math.round(kael.y - 50 - cy); c.globalAlpha = flick.a * ((t >> 1) % 3 ? 1 : 0.35); art.glow(c, x, y, 11, VIO, 0.6); c.fillStyle = VIO; c.fillRect(x - 5, y, 10, 2); [[-5, -3], [-1, -4], [3, -3]].forEach(p => c.fillRect(x + p[0], y + p[1], 2, 3)); c.fillStyle = '#efe2ff'; c.fillRect(x - 5, y, 10, 1); c.globalAlpha = 1; }, 8);
    S.pose(itsuki, 'rise', 1); yield 10; S.pose(itsuki, 'lookup'); S.frame([kael, itsuki], { frames: 0, zmax: 2.6 }); S.camTo(S.cam.x, S.cam.y - 8, S.cam.z * 1.1, 400, 'lin');
    S.fork(function* () { yield 22; S.sfx('tele'); S.tween(flick, { a: 0.9 }, 6, 'lin'); yield 30; S.tween(flick, { a: 0 }, 8, 'lin'); yield 30; S.pose(itsuki, 'cross');
      S.pose(kael, 'rise', 0); yield 18; S.pose(kael, 'kneeldown'); S.sfx('heavy'); S.shake(3, 10); fx.dust(kael.x + 8, g, 4, 1); S.sfx('zap'); fx.spark(kael.x + 8, g - 10, '#ffe27a', 10, 2); });
    yield* S.say('itsuki', '我在王冠底下等。等你有一下，算数。', { pose: 'lookup', shot: false, cps: 9, hold: 20, keep: true });
    // he goes up into the crown's shadow on a violet line
    S.camSet(250, 135, 1.08); S.camTo(250, 132, 1, 200, 'lin'); yield 40; itsuki.face = 1; S.pose(itsuki, 'charge'); S.aura(itsuki, VIO, 26); S.sfx('charge'); yield 26;
    { const x0 = itsuki.x, tr = { a: 1, y: g }; S.addDraw((c, cx, cy) => { if (tr.a <= 0) return; c.globalAlpha = 0.75 * tr.a; for (let k = 0; k <= 30; k++) { const t = k / 30; c.fillStyle = k % 3 ? VIO : '#efe2ff'; c.fillRect(Math.round(x0 + (CROWN.x - x0) * t * (g - tr.y) / (g - CROWN.y) - cx), Math.round(g - 20 + (tr.y - g) * t - cy), 2, 6); } c.globalAlpha = 1; }, -40);
      S.pose(itsuki, 'jump'); itsuki.glow = VIO; itsuki.flat = true; S.sfx('dash'); fx.ring(x0, g, VIO, 4, 40, 16); for (let k = 0; k < 4; k++) fx.dust(x0, g, 3, k % 2 ? 1 : -1);
      for (let i = 1; i <= 20; i++) { const e = (i / 20) * (i / 20); itsuki.x = x0 + (CROWN.x - x0) * e; itsuki.y = g + (CROWN.y - g) * e; tr.y = itsuki.y; yield 1; } itsuki.hidden = true; S.flash(VIO, 8); S.fork(function* () { for (let i = 0; i < 30; i++) { tr.a = 1 - i / 30; yield 1; } }); }
    yield 40;
    // alone on the dune, on one knee; the promise he made at the Crater
    face(S, kael, 4, 5.2); kael.tremble = 1; yield 24; kael.tremble = 0; S.camTo(S.cam.x, S.cam.y, 5.6, 300, 'lin');
    yield* S.say('kael', '……天亮，粉碎场碰头。', { pose: 'kneeldown', shot: false, cps: 6, hold: 24, keep: true });
    S.music('resolve'); S.shot(kael, 1.5, 0, 60); S.camTo(S.cam.x, S.cam.y, 1.6, 200, 'lin'); yield 56;
    // the storm comes back into his hand
    S.shot(kael, 3.0, 0, 4); yield* MV.ep12.spark(S, kael); S.sfx('zap'); fx.spark(kael.x + 8, g - 10, '#ffe27a', 12, 2); S.aura(kael, '#ffe27a', 400); S.shake(2, 8); yield 20;
    // he looks up at the ship: framed low, the sky and the crown's shadow over him
    kael.face = -1; S.camSet(kael.x - 30, kael.y - 62, 2.4); S.camTo(kael.x - 34, kael.y - 70, 2.6, 300, 'lin');
    const ghost = { a: 0 }; S.addDraw((c, cx, cy, t) => { if (ghost.a <= 0.02) return; const x = Math.round(kael.x - cx), y = Math.round(kael.y - 52 - cy); c.globalAlpha = ghost.a * ((t >> 2) % 3 ? 1 : 0.4); art.glow(c, x, y, 8, VIO, 0.5); c.fillStyle = VIO; c.fillRect(x - 5, y, 10, 2); [[-5, -3], [-1, -4], [3, -3]].forEach(p => c.fillRect(x + p[0], y + p[1], 2, 3)); c.globalAlpha = 1; }, 8);
    S.fork(function* () { yield 40; S.sfx('tele'); S.tween(ghost, { a: 0.7 }, 10, 'lin'); yield 24; S.tween(ghost, { a: 0 }, 6, 'lin'); yield 30; S.tween(ghost, { a: 0.5 }, 6, 'lin'); yield 12; kael.face = -kael.face; yield 6; S.tween(ghost, { a: 0 }, 20, 'lin'); yield 30; kael.face = -kael.face; });
    yield* S.say('kael', '我说过的。谁也别迟到。', { pose: 'kneeldown', shot: false, cps: 8, hold: 10, keep: true });
    // and on the last line he gets up off the knee, all the way, fist full of storm
    kael.face = 1; S.camSet(kael.x + 10, kael.y - 22, 3.4); S.camTo(kael.x + 10, kael.y - 26, 3.8, 400, 'lin'); fx.spark(kael.x + 8, g - 14, '#ffe27a', 8, 1.6); S.sfx('zap');
    S.fork(function* () { yield 60; S.pose(kael, 'rise', 0); yield 16; S.pose(kael, 'rise', 1); yield 16; S.pose(kael, 'fist'); S.sfx('charge'); fx.spark(kael.x + 8, g - 24, '#ffe27a', 14, 2.2); fx.ring(kael.x, g - 22, '#ffe27a', 3, 26, 14); S.shake(2, 8); });
    yield* S.say('kael', '迟到的，我一个一个去接。', { shot: false, cps: 8, hold: 100 });
    S.pose(kael, 'fist');
    // the wide: one boy on his feet under the crown-ship, then the fade
    S.shot(kael, 1.3, 0, 60); S.camTo(S.cam.x, S.cam.y, 1.4, 160, 'lin'); yield 100;
    yield* S.close(50);
    yield* S.card([{ text: '下一集', size: 48, col: '#ffffff', ls: 14, y: 400 }, { text: '营救', size: 150, col: '#ffe27a', ls: 36, y: 545 }, { text: 'NEXT · THE RESCUE', size: 32, col: '#d8ccf0', ls: 8, y: 700 }], 330, { dim: 1, fin: 20, fout: 40 });
    yield 10;
  });
  // what the played part uses; the jobs inside the scenes are written in js/story/ch12-stage.js
  const wait = function* () { yield 10; };
  MV.ep12 = Object.assign(MV.ep12 || {}, { kite: wait, up: wait, spark: wait }, { crownOver, sand, dunesProps, sandWind, CROWN, VIO });
})();
