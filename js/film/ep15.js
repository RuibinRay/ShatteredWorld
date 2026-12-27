'use strict';
// Shattered Worlds - The Hollow Crown, episode 15: THE HOLLOW CROWN, the finale, as scenes for story mode (chapter 15).
// The film's own scene scripts. Isolde against the face-thief (a live duel in the film) is staged by hand. Vael's fight is
// cut where the player takes over: the stand-off, then the weight of the Crown; the hands and the board, then the Storm
// Pierce (the played parts are in js/story/boss-vael.js).
// The words are the film's Chinese; the English is in js/film/ep15-lines.js.
(function () {
  const MV = window.MV, SW = window.SW, fx = SW.fx, art = SW.art;
  ['ult_kael', 'ult_brakk', 'ult_sen', 'ult_pyra'].forEach(n => MV.img('/assets/source/' + n + '.png'));
  ['dawn', 'crown_break', 'space'].forEach(n => MV.img(MV.srcOf(n)));   // (asked for early, so no shot waits for them)
  const VIO = '#b48cff', DARK = '#12082a', GOLD = '#ffe27a', ICE = '#bfe9ff';
  const SOL = ['sg_hollow_soldier', 'sg_hollow_lancer', 'sg_hollow_archer'];

  // ---------------------------------------------------------------- staging helpers
  // the crater floor in front of the painting (the duel stage's own tiles), so that talk, battle and duel stand on one ground
  const floor = (S, lit) => { const g = S.set.ground; S.addDraw(c => {
    c.fillStyle = '#44365f'; c.fillRect(0, g, 480, 16);
    for (let i = 0; i < 30; i++) { const px = i * 16, r1 = ((i * 73 + 11) % 17) / 17, r2 = ((i * 41 + 5) % 13) / 13; c.fillStyle = '#392a55'; c.fillRect(px, g + 5 + (r2 * 4 | 0), 16, 2); c.fillRect(px + (r1 * 10 | 0), g + 11, 6, 2); if (r1 < 0.3) { c.fillStyle = '#8163bc'; c.fillRect(px + (r2 * 12 | 0), g + 8, 2, 2); } }
    c.fillStyle = '#2d184b'; c.fillRect(0, g + 14, 480, 2);
    c.fillStyle = '#8163bc'; c.fillRect(0, g, 480, 3); c.fillStyle = '#be9bee'; c.fillRect(0, g, 480, 1); c.fillStyle = '#2d184b'; c.fillRect(0, g + 3, 480, 1);
    c.fillStyle = '#18112c'; c.fillRect(0, g + 16, 480, 60);
    if (lit) { c.globalAlpha = 0.25; c.fillStyle = '#ffe9c8'; c.fillRect(0, g, 480, 16); c.globalAlpha = 1; }
  }, -60); };
  // the crater dressed for the last stand: the three layers' banners planted together in the rubble, torches, wreckage
  const dress = (S, o) => { o = o || {}; return S.props([
    ['banner', 96, { col: 'sky', sym: 'sky', h: 74, z: -3 }], ['banner', 116, { col: 'gold', sym: 'surface', h: 80, z: -3 }], ['banner', 136, { col: 'teal', sym: 'deep', h: 74, z: -3 }],
    ['torch', 262, { h: 30, z: -2 }], ['crate', 8, { n: 2, z: -2.5, col: 'rust' }], ['barrel', 282, { col: 'rust', fire: true, z: -2.5 }],
    ['rock', 318, { w: 30, h: 16, z: -2.5, v: 3 }], ['rubble', 420, { w: 40, z: -2 }], ['rock', 462, { w: 26, h: 20, z: -2.5, v: 5 }],
    ['scrap', 360, { w: 46, h: 14, z: -3 }], ['rock', 4, { w: 22, h: 12, z: 6 }], ['rubble', 476, { w: 24, z: 6 }]
  ].filter(p => !(o.skip && o.skip.indexOf(p[1]) >= 0))); };
  // every line: the camera is set by the script, and it never stands quite still
  const push = (S, frames, k) => S.fork(function* () { yield 30; S.camTo(S.cam.x, S.cam.y, S.cam.z * (S.cam.z < 1.02 ? 1.035 : k || 1.05), frames || 420, 'lin'); });
  const say = function* (S, who, text, o) { o = Object.assign({ shot: false }, o || {}); o.hold = (o.hold || 0) - 2 * text.length; if (o.push !== 0) push(S, 420, o.push); yield* S.say(who, text, o); };
  const soft = (S, c, n, a) => { S.flash(c, n || 16); S.flashA = a || 0.35; };
  // a cut never leaves anybody half inside the frame: whoever stands across an edge is out of the shot until the next cut
  const LOWW = { prone: 24, fallen: 24, down: 24, sit: 16, kneeldown: 15, sleep: 22 }, WIDE = { nami: 28, sen: 12, aldric: 12, isolde: 9, ferra: 9, rook: 9, nyra: 5 };
  const span = a => { const hw = (a.vael ? 22 : LOWW[a.pose] || 13) * a.scale, fw = WIDE[a.id] || 0; return [a.x - hw - (a.face < 0 ? fw : 0), a.x + hw + (a.face > 0 ? fw : 0)]; };
  const winOf = (S, cx) => { const vw = 480 / S.cam.z, x0 = Math.max(0, Math.min(480 - vw, cx - vw / 2)); return [x0, x0 + vw, vw * 0.032 + 1]; };
  const tidy = S => {
    (S._tid || []).forEach(a => { a.hidden = false; }); S._tid = [];
    const z = S.cam.z, yb = S.cam.y + (135 - 30) / z;   // the bottom of the picture, above the letterbox and the subtitles
    S.actors.forEach(a => { if (a.hidden || a.noTidy || a.alpha <= 0 || a.vael) return; if (a.y - 24 * a.scale > yb && a.y - 46 * a.scale < yb) { a.hidden = true; S._tid.push(a); } });
    if (z < 1.08) return;
    const front = S.actors.filter(a => !(a.hidden || a.noTidy || a.alpha <= 0));
    const cross = cx => { const w = winOf(S, cx), x0 = w[0], x1 = w[1], d = w[2]; return front.filter(a => { const s = span(a), l = s[0], r = s[1]; return (l < x0 + d && r > x0 - 1 && x0 > 1) || (r > x1 - d && l < x1 + 1 && x1 < 479); }); };
    let bad = cross(S.cam.x);
    if (bad.length) { const mx = 60 / z; for (let s = 1; s <= mx; s++) { if (!cross(S.cam.x - s).length) { S.cam.x -= s; bad = []; break; } if (!cross(S.cam.x + s).length) { S.cam.x += s; bad = []; break; } } }
    bad.forEach(a => { a.hidden = true; S._tid.push(a); });
  };
  // no full-frame whiteouts: every flash is capped, and the black-and-white impact frame becomes a soft white flash
  const capFlash = S => { if (S._capF) return; S._capF = 1; const f0 = S.flash; S.flash = function (c, n) { f0.call(S, c, n); S.flashA = Math.min(S.flashA, 0.4); }; S.impact = function (n) { S.flash('#ffffff', (n || 3) + 8); }; };
  const cuts = S => { capFlash(S); const cs = S.camSet; S.camSet = function (x, y, z) { cs.call(S, x, y, z); tidy(S); }; S.raw = function (x, y, z) { (S._tid || []).forEach(a => { a.hidden = false; }); S._tid = []; cs.call(S, x, y, z); }; };
  // a group shot with room for long weapons; a shot of one or a few (everybody else out of it until the next cut)
  const two = (S, list, z, m) => { const w = Math.max.apply(null, list.map(a => WIDE[a.id] || 0)); S.cut(list, { zmax: z || 2.4, margin: (m || 30) + w }); };
  const solo = (S, list) => { S.actors.forEach(a => { if (a.hidden || list.indexOf(a) >= 0) return; a.hidden = true; S._tid.push(a); }); };
  // the tournament nine and the five who joined them, standing mixed: no layer keeps to its own side any more
  const MUSTER = [['hollis', 30, 0], ['brakk', 60, 0], ['ferra', 92, 0], ['aldric', 124, 0], ['kael', 160, 0], ['nyra', 194, 0], ['sen', 226, 0],
    ['sora', 16, 1], ['pyra', 46, 1], ['rook', 76, 1], ['isolde', 108, 1], ['nami', 142, 1], ['fenn', 176, 1], ['brann', 210, 1]];
  const ROWS = [{ dy: 0, sc: 0.92, z: 5 }, { dy: 9, sc: 0.8, z: 1 }];
  const muster = (S, g, o) => { o = o || {}; const H = { list: [] }; MUSTER.forEach(c => { if (o.skip && o.skip.indexOf(c[0]) >= 0) return; const r = ROWS[c[2]], x = c[1] + (o.dx || 0);
    const a = S.add(c[0], { x, y: g - r.dy, flat: true, face: 1, z: r.z, scale: r.sc, pose: o.pose || 'idle', row: c[2], home: x, t: (c[1] * 7) % 40 }); H[c[0]] = a; H.list.push(a); }); return H; };
  // Vael drawn solid: his sheet copied once with every pixel opaque, the body toned darker, a violet rim inside the
  // silhouette and a black outline around it (the copy is this episode's own; the shared sheet is untouched)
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
  // the Legion's soldiers toned down to dark steel and violet (the shared recoloured sheets read pale, like a hit flash);
  // this episode's own copies, the shared sheets are untouched
  const darkSol = id => {
    const nid = 'mv15_' + id; if (art.sheets[nid]) return nid;
    const s = art.sheets[id]; if (!s) return id;
    try {
      // luminance stretched over the sheet's own range (the three sheets differ a lot), then laid on a steel ramp light enough
      // to read against the dark crater, with a pale violet rim round every silhouette
      const D0 = [34, 30, 58], D1 = [214, 206, 240], RIM = [214, 196, 255], lum = (d, i) => (0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]) / 255;
      const all = art.pixels(s).data, H = new Uint32Array(64); let n = 0;
      for (let i = 0; i < all.length; i += 4) if (all[i + 3] > 30) { H[Math.min(63, lum(all, i) * 64 | 0)]++; n++; }
      let c = 0, lo = 0, hi = 63; for (let k = 0; k < 64; k++) { c += H[k]; if (c < n * 0.04) lo = k; if (c < n * 0.985) hi = k; } const R = [lo / 64, Math.max(lo + 4, hi + 1) / 64];
      // (one frame's cell at a time, or the small head: art.derive paints each when it is first drawn)
      const tone = im => { const d = im.data, W = im.width, op = p => p >= 0 && p < d.length / 4 && d[p * 4 + 3] > 30, edge = new Uint8Array(d.length / 4);
        for (let p = 0; p < edge.length; p++) if (d[p * 4 + 3] && (!op(p - 1) || !op(p + 1) || !op(p - W) || !op(p + W))) edge[p] = 1;
        for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const r = d[i], gg = d[i + 1];
          if (r > 200 && gg < 120) continue;   // keep red eyes and marks
          const t = Math.pow(Math.max(0, Math.min(1, (lum(d, i) - R[0]) / (R[1] - R[0]))), 1.6) * 0.58; for (let k = 0; k < 3; k++) d[i + k] = Math.round(D0[k] + (D1[k] - D0[k]) * t);
          if (edge[i / 4]) for (let k = 0; k < 3; k++) d[i + k] = Math.round(d[i + k] * 0.35 + RIM[k] * 0.65); } };
      // no cfg on the copy, so the game never bakes its in-between frames ('+' sheet) back in the pale colours; the
      // in-betweens that exist already are toned the same way
      art.sheets[nid] = art.derive(s, tone, { noSide: true, cfg: undefined });
      const plus = art.sheets[id + '+']; if (plus) art.sheets[nid + '+'] = art.derive(plus, tone, { src: art.ver(art.sheets[nid]) });
      return nid;
    } catch (e) { return id; }
  };
  const sol = i => darkSol(SOL[i % 3]);
  // Vael on the crater floor or over it; he floats, he never walks
  const vaelAt = (S, x, y, o) => { const v = MV.vaelActor(S, x, Object.assign({ y, fly: true, shadow: false, z: 3, noAim: true, scale: 1.3 }, o || {})); v.vael = true; v.nom = (o && o.scale) || 1.3; v.team = 'e'; if (v.sheet === 'mv_vael') { const sid = solidVael(); if (sid) v.sheet = sid; } return v; };
  const VC = (S, v, z, dy) => { z = Math.min(z || 1.5, 1.5 * 1.3 / v.scale); S.camSet(v.x - 6, v.y - 0.3 * 270 / z + (dy || 0), z); };   // Vael whole, horns and all, feet clear of the subtitles
  // Vael from another side: whole but off-centre (dx), or close on the head and horns (dy < 0 moves the frame up)
  const VO = (S, v, z, dx, dy) => { VC(S, v, z, dy); S.camSet(S.cam.x + (dx || 0), S.cam.y, S.cam.z); };
  // his candle: a stub of wax in the hand he holds out, its flame lighting his face from below (warm on the violet)
  const vaelKey = (S, v) => { const st = { a: 0, c: 0 }; S.addDraw((c, cx, cy, t) => { if (v.hidden || (st.a <= 0.02 && st.c <= 0.02)) return; const s = v.nom || 1.3, f = v.face;
      const hx = Math.round(v.x + f * 14 * s - cx), hy = Math.round(v.y - 40 * s - cy), fl = (t >> 2) % 3;
      if (st.c > 0.02) { c.globalAlpha = st.c; art.glow(c, hx, hy - 9, 12, '#ffb04a', 0.4); c.fillStyle = '#d8cfc0'; c.fillRect(hx - 1, hy - 6, 3, 7); c.fillStyle = '#a89f92'; c.fillRect(hx + 1, hy - 6, 1, 7); c.fillStyle = '#2a2420'; c.fillRect(hx, hy - 7, 1, 1);
        c.fillStyle = '#ff9a2a'; c.fillRect(hx - 1, hy - 11 - (fl % 2), 3, 4); c.fillStyle = '#ffe9a0'; c.fillRect(hx, hy - 10, 1, 2); c.globalAlpha = 1; }
      if (st.a > 0.02) { c.save(); c.globalCompositeOperation = 'screen'; art.glow(c, Math.round(v.x + f * 3 * s - cx), Math.round(v.y - 62 * s - cy), 7 * s, '#ffb070', 0.28 * st.a * (0.9 + 0.1 * Math.sin(t * 0.3))); art.glow(c, hx, hy - 8, 12 * s, '#ff9a4a', 0.16 * st.a); c.restore(); } }, 3.5);
    return st; };
  // low and close on him: from the chest up with both horns in the picture, the camera rising slowly toward his face
  const VK = (S, v, z, n, dx) => { z = z || 2.3; const top = v.y - 88 * (v.nom || 1.3), cy = top + 105 / z - 3; S.camSet(v.x + (dx || 0) + v.face * 4, cy + 10 / z, z); S.camTo(S.cam.x, cy - 2 / z, z * 1.06, n || 300, 'lin'); solo(S, [v]); };
  // one blow, staged: the attacker's pose, a slash in their colour, sparks
  const blow = (S, at, df, mv, kind, c, big) => { const sd = df.x > at.x ? 1 : -1; at.face = sd; S.pose(at, mv, 1); at.face = sd; const px = df.x - sd * 6 * df.scale, py = df.y - 22 * df.scale; fx.slash(px, py, sd, kind, c, Math.round((big ? 34 : 24) * Math.max(df.scale, 0.9))); fx.spark(px, py, '#ffffff', big ? 12 : 6, 3); S.sfx(big ? 'heavy' : 'hit'); return sd; };
  const dashTo = function* (S, a, tx, n) { const x0 = a.x; a.face = tx > x0 ? 1 : -1; S.pose(a, 'dash'); S.sfx('dash'); n = n || 10; for (let i = 1; i <= n; i++) { a.x = x0 + (tx - x0) * i / n; if (i % 2 === 0) fx.ghost(SW.mvSheet(a.sheet, 'dash') || a.sheet, 'dash', 0, a.x, a.y, a.face < 0); yield 1; } };
  const knockAt = (S, a, dx, h, n, end) => { const f = a.fly; a.fly = true; const r = S.knock(a, dx, h, n, end); S.fork(function* () { yield (n || 34) + 1; a.fly = f; }); return r; };
  // the weight of the Crown: violet streaks falling on the floor between x0 and x1
  // heavy columns of violet pressing down, a dark weight over the top of the picture, the floor glowing where it lands
  const gravity = (S, x0, x1) => { const gv = { a: 0 }, g = S.set.ground; S.addDraw((c, cx, cy, t) => { if (gv.a <= 0) return;
    const gr = c.createLinearGradient(0, g - 200 - cy, 0, g - cy); gr.addColorStop(0, 'rgba(20,6,44,' + (0.55 * gv.a).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(60,20,120,0)'); c.fillStyle = gr; c.fillRect(Math.round(x0 - cx), Math.round(g - 200 - cy), x1 - x0, 200);
    c.globalAlpha = 0.75 * gv.a; const n = Math.round((x1 - x0) / 6); for (let i = 0; i < n; i++) { const x = x0 + i * 6 + ((i * 5) % 4), y = g - 190 + ((t * 9 + i * 41) % 190), w = i % 4 ? 1 : 2; c.fillStyle = i % 3 ? '#9d6cff' : '#e4d8ff'; c.fillRect(Math.round(x - cx), Math.round(y - cy), w, 18 + (i % 3) * 6); }
    c.globalAlpha = 0.5 * gv.a; c.fillStyle = '#b48cff'; c.fillRect(Math.round(x0 - cx), Math.round(g - 2 - cy), x1 - x0, 2); c.globalAlpha = 1; }, 6); return gv; };
  // the floor cracking under the weight: jagged lines run out from x along the crater floor (st.k grows 0..1)
  const cracks = (S, x, dir, o) => { o = o || {}; const g = S.set.ground, st = { k: o.k || 0 }, L = [];
    for (let j = 0; j < 7; j++) { const pts = [[x, g + 1 + (j % 3)]]; let px = x, py = g + 1 + (j % 3); const len = 60 + ((j * 53) % 9) * 22; for (let s = 0; s < len; s += 7) { px += dir * (5 + ((s * 7 + j * 11) % 5)); py = Math.max(g, Math.min(g + 14, py + (((s * 13 + j * 29) % 7) - 3))); pts.push([px, py]); } L.push(pts); }
    S.addDraw((c, cx, cy, t) => { if (st.k <= 0) return; L.forEach((pts, j) => { const m = Math.max(1, Math.floor(pts.length * Math.min(1, st.k * (1 - j * 0.07)))); for (let i = 1; i < m; i++) { const a = pts[i - 1], b = pts[i], steps = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])); for (let s2 = 0; s2 <= steps; s2++) { const qx = Math.round(a[0] + (b[0] - a[0]) * s2 / steps - cx), qy = Math.round(a[1] + (b[1] - a[1]) * s2 / steps - cy); c.fillStyle = '#05020c'; c.fillRect(qx, qy, 1, 2); c.fillStyle = i % 2 ? '#c9a8ff' : '#e9deff'; c.globalAlpha = 0.55 + 0.25 * Math.sin(t * 0.2 + i); c.fillRect(qx, qy - 1, 1, 1); c.globalAlpha = 1; } } }); }, -50); return st; };
  // the Crown's weight made visible: a huge violet crown-ring with nine points, falling onto the line of heroes
  const crushRing = (S, x, rx) => { const st = { y: -400, a: 0, k: 0 }; S.addDraw((c, cx, cy, t) => { if (st.a <= 0) return; const X = x - cx, Y = st.y - cy, ry = Math.max(6, rx * 0.09);
      c.globalAlpha = st.a; for (let i = 0; i < 9; i++) { const an = Math.PI + (i / 8) * Math.PI, px = Math.round(X + Math.cos(an) * rx), py = Math.round(Y + Math.sin(an) * ry); c.fillStyle = '#e9deff'; c.fillRect(px - 1, py - 14, 3, 14); c.fillStyle = '#9d6cff'; c.fillRect(px - 2, py - 10, 5, 10); c.fillStyle = '#ffffff'; c.fillRect(px, py - 17, 1, 3); }
      for (let i = 0; i < 160; i++) { const an = (i / 160) * Math.PI * 2, px = Math.round(X + Math.cos(an) * rx), py = Math.round(Y + Math.sin(an) * ry); c.fillStyle = an < Math.PI ? '#c9a8ff' : '#7a4ad8'; c.fillRect(px - 1, py - 1, 3, 3); c.fillStyle = '#ffffff'; c.fillRect(px, py - 1, 1, 1); }
      if (st.k > 0) for (let w2 = 0; w2 < 3; w2++) { const kk = Math.min(1, st.k * 1.2 - w2 * 0.2); if (kk <= 0 || kk >= 1) continue; const r2 = rx * (0.6 + kk * 1.1); c.globalAlpha = st.a * (1 - kk) * 0.8; for (let i = 0; i < 120; i++) { const an = (i / 120) * Math.PI * 2; c.fillStyle = '#e4d8ff'; c.fillRect(Math.round(X + Math.cos(an) * r2), Math.round(Y + Math.sin(an) * r2 * 0.12), 2, 1); } }
      c.globalAlpha = 1; }, 8); return st; };
  // steam: a few small translucent puffs drifting up and around a spot (never a sheet over the body)
  const cloud = (S, x, y, c1, n, r) => { const st = { a: 1 }; r = Math.min(r || 40, 44); S.addDraw((c, cx, cy, t) => { if (st.a <= 0.02) return; for (let i = 0; i < 8; i++) { const side = i % 2 ? 1 : -1, px = x + side * (10 + ((i * 37) % (r / 2))) + Math.sin(t * 0.05 + i) * 2, py = y - 6 - ((i * 23) % 40) - (1 - st.a) * 28; art.glow(c, px - cx, py - cy, 5 + (i % 3) * 2, i % 3 ? '#e8eef8' : c1, st.a * 0.3); } }, 7); S.tween(st, { a: 0 }, n || 80, 'out'); return st; };
  // sakura petals blowing across a blow
  const petals = (S, x, y, n) => { for (let i = 0; i < (n || 16); i++) fx.list.push({ k: 'p', x: x + (i * 13 % 30) - 15, y: y - (i * 7 % 24), vx: 0.6 + (i % 4) * 0.35, vy: -0.5 + (i % 3) * 0.3, g: 0.02, life: 70, max: 70, col: i % 3 ? '#ffb7d0' : '#ffffff', s: 2, a: 1 }); };
  // a victory hop
  const hurray = (S, a, n, d) => S.fork(function* () { yield d || 0; const y0 = a.y; for (let i = 0; i < n; i++) { S.pose(a, 'jump'); S.tween(a, { y: y0 - 14 }, 12, 'out'); yield 12; S.tween(a, { y: y0 }, 12, 'in'); yield 12; a.y = y0; yield 9; } S.pose(a, 'idle'); });
  // somewhere out on the crater floor the battle goes on: far-off clashes flash along the horizon
  const distant = (S, g) => S.fork(function* () { for (let i = 0; ; i++) { const x = (i * 157 + 40) % 480, y = g - 34 - ((i * 61) % 26), c = [VIO, GOLD, ICE, '#ff7a3a', '#ffffff'][i % 5]; fx.spark(x, y, c, 4 + (i % 3) * 2, 1.4); if (i % 3 === 0) fx.ring(x, y, c, 2, 9, 10); yield 12 + (i * 7) % 16; } });
  // the Crown on Vael's head: chipped, then cracked (a white-violet split drawn over the engine's crown)
  // on one knee his head comes forward: the engine's crown would float behind it, so while he kneels the crown is drawn here
  const crownMark = (S, v, st) => S.addDraw((c, cx, cy, t) => {
    const kn = v.pose === 'kneel'; if (kn && v.crown) { v._cr = true; v.crown = false; } if (!kn && v._cr) { v.crown = true; v._cr = false; }
    if (v.hidden || (!v.crown && !v._cr)) return;
    const x = Math.round(v.x + (kn ? v.face * 19 * v.scale : 0) - cx), y = Math.round(v.y - (kn ? 87 : (st.top || 60)) * v.scale - cy);
    if (kn) { const b = Math.round(Math.sin(t * 0.08)), col = v.crownCol || '#ffffff'; art.glow(c, x, y + 4, 10, col, 0.4); c.fillStyle = col; c.fillRect(x - 5, y + 2 + b, 10, 2); [[-5, -3], [-1, -4], [3, -3]].forEach(p => c.fillRect(x + p[0], y + 2 + b + p[1], 2, 3)); }
    if (st.k <= 0) return;
    const pts = [[0, -4], [1, -2], [-1, 0], [1, 2], [0, 4]], n = Math.ceil(pts.length * Math.min(1, st.k));
    for (let i = 0; i < n; i++) { c.fillStyle = '#ffffff'; c.fillRect(x + pts[i][0], y + pts[i][1], 1, 2); c.fillStyle = VIO; c.fillRect(x + pts[i][0] + 1, y + pts[i][1], 1, 2); }
    if (st.k >= 1) art.glow(c, x, y, 7, VIO, 0.4 + 0.2 * Math.sin(t * 0.3)); }, 9);

  // ================================================================= COLD OPEN: the same floor, a breath after Itsuki was thrown away
  // episode 11 ends here: the heroes on their knees, Vael standing over them, none of his champions left beside him
  const DOWN = { sora: [22, 'prone'], pyra: [46, 'kneel'], nyra: [70, 'kneeldown'], aldric: [96, 'kneel'], ferra: [124, 'kneel'], brakk: [156, 'kneel'], hollis: [184, 'kneel'], kael: [236, 'kneel'],
    rook: [384, 'kneel'], nami: [406, 'kneel'], sen: [428, 'kneel'], brann: [450, 'kneeldown'], isolde: [416, 'kneeldown', 1], fenn: [458, 'kneel', 1] };
  // the ones on his far side run underneath him to stand in one line with the rest: target x
  const JOIN = { rook: 262, nami: 286, sen: 310, brann: 332, isolde: 274, fenn: 298 };
  MV.scene('e15_a_field', function* (S) {
    const set = MV.P('crater_ship'); S.open(set, { fade: 40 }); floor(S); const g = set.ground; cuts(S); S.music('silence'); S.tintCol = DARK; S.tintA = 0.24;
    dress(S, { skip: [262, 282, 318] });
    const H = { list: [] }; Object.keys(DOWN).forEach(id => { const D = DOWN[id], row = D[2] || 0, r = ROWS[row];
      const a = S.add(id, { x: D[0], y: g - r.dy, flat: true, face: D[0] < 300 ? 1 : -1, z: r.z, scale: r.sc, pose: D[1], row, home: D[0], noAim: true, t: (D[0] * 7) % 40 }); H[id] = a; H.list.push(a); });
    const kael = H.kael, far = H.list.filter(h => JOIN[h.id] != null);
    const v = vaelAt(S, 344, g, { fly: false, shadow: true, face: 1, scale: 1.25 });
    S.addDraw((c, cx, cy, t) => { const p = 0.5 + 0.5 * Math.sin(t * 0.05); art.glow(c, Math.round(v.x - cx), Math.round(v.y - 44 - cy), 40, VIO, 0.22 + 0.08 * p); }, 2.5);
    // wide: all of them still down; he has turned his back on them, alone on the field with nobody of his own beside him
    S.raw(250, 135, 1); S.camTo(262, 131, 1.1, 300, 'lin'); S.place('陨坑', '一树被抛走之后', 200); yield 60; S.music('vael'); yield 110;
    VC(S, v, 1.44); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.04, 300, 'lin'); yield 30;
    yield* say(S, 'vael', '……身边，只剩兵了。', { cps: 6, still: true, hold: 24, push: 0 });
    // and he turns to them
    S.camSet(290, 167, 1.7); S.camTo(292, 165, 1.75, 240, 'lin'); yield 24;
    v.face = -1; S.sfx('awaken'); S.aura(v, VIO, 60); yield 40;
    yield* say(S, 'vael', '……还有你们。', { cps: 6, still: true, hold: 24, push: 0 });
    // Kael is the first up
    S.shot(kael, 3.0, 0, 8); solo(S, [kael]); yield 16; yield* MV.ep15.up(S, kael); S.pose(kael, 'rise', 0); yield 16; S.pose(kael, 'rise', 1); S.sfx('land'); yield 14; S.pose(kael, 'guard'); yield 14;
    yield* say(S, 'kael', '……都起来。', { pose: 'guard', keep: true, cps: 8, hold: 10 });
    // they get up one after another: Ferra swearing at her knees, Hollis on Brakk's arm
    const up = function* (h) { if (h.pose === 'prone') { S.pose(h, 'kneeldown'); yield 14; } S.pose(h, 'rise', 0); yield 14; S.pose(h, 'rise', 1); S.sfx('land'); yield 12; S.pose(h, 'guard'); h._up = 1; };
    S.shot(H.ferra, 3.0, 0, 6); solo(S, [H.ferra]); yield 10; S.pose(H.ferra, 'rise', 0); yield 20; S.pose(H.ferra, 'kneel'); yield 10;
    yield* say(S, 'ferra', '……锈死的膝盖。起来！', { pose: 'kneel', keep: true, cps: 10, hold: -4 });
    yield* up(H.ferra);
    S.cut([H.brakk, H.hollis], { zmax: 2.9, margin: 30 }); solo(S, [H.brakk, H.hollis]); yield* up(H.brakk); H.brakk.face = 1; S.pose(H.brakk, 'reach'); yield 26;
    H.hollis.face = -1; S.pose(H.hollis, 'kneelup'); yield 16; S.pose(H.hollis, 'rise', 1); S.sfx('land'); yield 16; S.pose(H.hollis, 'idle'); S.pose(H.brakk, 'guard'); H.hollis._up = 1;
    yield* say(S, 'hollis', '记上。今天第一笔。', { pose: 'idle', keep: true, cps: 9, hold: -6 });
    // the rest of them; he lifts off the floor to hang over them, and the far side runs underneath him to the others
    S.raw(240, 135, 1); S.camTo(244, 136, 1.05, 380, 'lin');
    H.list.forEach((h, i) => { if (h === kael || h._up) return; S.fork(function* () { yield 4 + (i * 11) % 44; if (h.pose === 'prone') { S.pose(h, 'kneeldown'); yield 14; } S.pose(h, 'rise', 0); yield 14; S.pose(h, 'rise', 1); S.sfx('land'); yield 12; S.pose(h, 'guard'); }); });
    yield 76;
    v.fly = true; S.sfx('tele'); fx.ring(v.x, g, VIO, 4, 44, 18); S.tween(v, { y: g - 64, x: 340 }, 110, 'io'); yield 50;
    far.forEach((h, i) => S.fork(function* () { yield i * 6; const tx = JOIN[h.id], n = Math.ceil(Math.abs(h.x - tx) / 2.2) + 12; h.noTidy = true; S.go(h, tx, 2.2, 'run', 'guard'); yield n; h.face = 1; S.pose(h, 'guard'); h.noTidy = false; }));
    yield 130;
    // one line under him now, all three layers in it; the title over the field itself
    S.raw(252, 137, 1.06); S.camTo(252, 136, 1.1, 280, 'lin'); yield 20;
    yield* S.card([{ text: '碎裂世界 · 空洞王冠', size: 34, col: '#d4c6ff', ls: 14, gap: 90 }, { text: '第十五集', size: 44, col: '#ffe27a', ls: 16, gap: 130 }, { text: '空洞王冠', size: 110, col: '#ffffff', ls: 18, gap: 130 }], 220, { dim: 0.45, fin: 24, fout: 30 });
    yield* S.close(16);
  });

  // ================================================================= the crater: one line under him
  MV.scene('e15_b_line', function* (S) {
    const set = MV.P('crater_ship'); S.open(set, { fade: 22 }); floor(S); const g = set.ground; cuts(S); S.music('vael'); S.tintCol = DARK; S.tintA = 0.2;
    dress(S, { skip: [262, 282, 318] }); const H = muster(S, g, { pose: 'lookup' }), kael = H.kael;
    const v = vaelAt(S, 340, g - 64);
    S.camSet(240, 135, 1); S.camTo(246, 136, 1.06, 200, 'lin'); yield 50;
    S.cut([H.ferra, H.aldric, kael], { zmax: 2.6, margin: 30 }); S.camTo(S.cam.x, S.cam.y - 6, S.cam.z * 1.04, 100, 'lin'); yield 70;
    VO(S, v, 1.25, 46); S.pose(v, 'command');
    yield* say(S, 'vael', '九个世界。九盏灯。', { cps: 6, still: true, hold: 10 });
    S.pose(v, 'reach');
    S.fork(function* () { yield 70; S.shot(H.nyra, 3.0, 0, 6); solo(S, [H.nyra, H.sen, kael].filter(a => Math.abs(a.x - H.nyra.x) < 30)); });
    yield* say(S, 'vael', '我一盏一盏，吹过来。', { cps: 7, still: true, push: 0 });
    S.shot(kael, 3.2, 0, 4); S.pose(kael, 'point');
    yield* say(S, 'kael', '第十盏烫手。', { pose: 'point', keep: true, cps: 9, hold: 10 });
    S.pose(kael, 'idle');
    // he comes lower, to look at them
    S.camSet(250, 135, 1); S.tween(v, { y: g - 40, x: 330 }, 90, 'io'); S.sfx('awaken'); S.shake(2, 40); yield 96;
    S.camSet(250, 150, 1.25); S.pose(v, 'talk');
    yield* say(S, 'vael', '你们三层，每年为一口水打一架。', { cps: 8, still: true });
    S.shot(H.hollis, 3.0, 0, 8); solo(S, [H.hollis, H.brakk]);
    yield* say(S, 'hollis', '九十六年。每一口，我都记着。', { pose: 'cross', keep: true, cps: 9 });
    VO(S, v, 1.44, -30, -16); S.pose(v, 'cast', 0);
    yield* say(S, 'vael', '很好。接着记。', { cps: 7, still: true, hold: -10 });
    // the tear opens over the crater and the Legion drops out of it
    S.pose(v, 'cast', 1); S.sfx('tele'); soft(S, VIO, 20, 0.4); S.camSet(240, 135, 1); S.music('war');
    const leg = [], xs = [300, 352, 404, 448, 326, 378, 430];
    xs.forEach((x, i) => { const back = i >= 4, a = S.add('sol' + i, { sheet: sol(i % 3), x, y: 10, flat: true, face: -1, z: back ? 1 : 4, scale: back ? 0.8 : 0.92, pose: 'fall', noAim: true, row: back ? 1 : 0 }); a.gy0 = g - (back ? 9 : 0); leg.push(a);
      S.fork(function* () { yield 8 + i * 9; for (let k = 1; k <= 18; k++) { const e = (k / 18) * (k / 18); a.y = 10 + (a.gy0 - 10) * e; yield 1; } a.y = a.gy0; S.pose(a, 'guard'); fx.ring(x, a.y, VIO, 3, 30, 14); fx.dust(x, a.y, 2, -1); S.sfx('land'); S.shake(3, 8); }); });
    S.fork(function* () { yield 40; S.tween(v, { y: g - 320 }, 150, 'in'); });   // up out of the picture, to watch
    yield 110;
    H.list.forEach((h, i) => S.fork(function* () { yield (i * 5) % 20; S.pose(h, 'guard'); }));
    // behind the soldiers one more of his comes down without a sound: the face-thief, sent to choose a face
    const rue = S.add('rue', { x: 386, y: g, flat: true, face: -1, pose: 'kneel', z: 2, scale: 0.86, noAim: true, alpha: 0, noTidy: true });
    S.camSet(384, 188, 2.4); S.camTo(386, 188, 2.5, 300, 'lin'); yield 10;
    S.sfx('tele'); S.tween(rue, { alpha: 1 }, 20, 'lin'); fx.ring(rue.x, g - 16, VIO, 3, 22, 12); yield 30;
    yield* say(S, 'vael', '去。换一张对的脸。', { cps: 7, hold: 6, push: 0 });
    yield* say(S, 'rue', '……他们会自己咬起来。', { pose: 'kneelup', keep: true, cps: 9, push: 0 });
    // the shiver, and the boy from the scrap heap kneels where she knelt
    const fk = S.add('kael', { x: rue.x, y: g, flat: true, face: -1, pose: 'kneel', z: 2, scale: 0.86, alpha: 0, noAim: true, team: 'e', noTidy: true }); S.sfx('tele'); rue.tremble = 1;
    for (let i = 0; i < 24; i++) { rue.alpha = i % 4 < 2 ? 1 : 0.2; fk.alpha = i % 4 < 2 ? 0.2 : 1; if (i % 3 === 0) fx.spark(rue.x, g - 18, VIO, 4, 1.5); yield 2; }
    rue.hidden = true; fk.alpha = 1; fx.ring(fk.x, g - 18, VIO, 3, 26, 14); soft(S, VIO, 8, 0.3); yield 30; S.pose(fk, 'rise', 1); yield 12; S.pose(fk, 'idle'); yield 34; fk.hidden = true;
    S.shot(H.brakk, 2.9, 0, 8); solo(S, [H.brakk, H.ferra]);
    yield* say(S, 'brakk', '……石头落地了。', { pose: 'guard', keep: true, cps: 9 });
    S.shot(kael, 2.8, 0, 6); S.pose(kael, 'shout'); yield 10;
    yield* say(S, 'kael', '那就——砸回去。', { pose: 'shout', keep: true, cps: 10, hold: 6 });
    // no time to plan, so they do it the Deepline way: everybody shouts, and Kael shouts louder
    S.cut([H.aldric, kael, H.nyra], { zmax: 2.4, margin: 30 }); S.pose(kael, 'point');
    yield* say(S, 'kael', '都回家去！', { pose: 'point', keep: true, cps: 9, hold: 6 });
    yield* say(S, 'kael', '不是他那个意思。回家，守住。天空守天，地表守地，深线守坑道。', { pose: 'talk', keep: true, cps: 12 });
    yield* say(S, 'kael', '哪家要塌，另外两家就去。就这些。', { pose: 'talk2', keep: true, cps: 12 });
    S.shot(H.aldric, 3.0, 0, 8); solo(S, [H.aldric]);
    yield* say(S, 'aldric', '这不叫计划。这叫一句话。', { pose: 'cross', keep: true, cps: 10 });
    S.cut([H.aldric, kael], { zmax: 2.8, margin: 30 });
    yield* say(S, 'kael', '短。流着血也记得住。', { pose: 'cross', keep: true, cps: 10 });
    // the knight's salute, the one he last gave a false master
    S.shot(H.aldric, 3.0, 0, 8); solo(S, [H.aldric]); S.pose(H.aldric, 'a4', 0); S.sfx('swing'); yield 16; S.pose(H.aldric, 'guard');
    yield* say(S, 'aldric', '天空层，守天空。', { pose: 'guard', keep: true, cps: 9, hold: 6 });
    S.cut([kael, H.nyra], { zmax: 2.8, margin: 30 }); H.nyra.face = -1;
    yield* say(S, 'nyra', '隔着三层，怎么一起动手？', { pose: 'think', keep: true, cps: 10 });
    S.shot(H.pyra, 3.0, 0, 6); solo(S, [H.pyra]);
    yield* say(S, 'pyra', '会歌。方舟的号角通到每一层。伊莎和柯妲，昨晚占了播音室。', { pose: 'point', keep: true, cps: 12 });
    yield* say(S, 'pyra', '最后一个音往上走——大家一起上。', { pose: 'talk', keep: true, cps: 11 });
    S.cut([kael, H.nyra], { zmax: 2.8, margin: 30 });
    yield* say(S, 'kael', '要是往下走呢？', { pose: 'think', keep: true, cps: 10 });
    S.shot(H.nyra, 3.2, 0, -6); solo(S, [H.nyra]);
    yield* say(S, 'nyra', '那就不是柯妲。', { pose: 'guard', keep: true, cps: 8, hold: 16 });
    yield* S.close(16);
  });

  // ================================================================= THE WAR GOES OUT ACROSS THREE LAYERS, TO A SONG
  // (book ch15) Coda sings the anthem from the Ark's broadcast room, and the scan goes from post to post: every one who left the
  // false Director holds a place with one line; the rest of the Sky, the Surface and Deepline in quick glimpses; then Nyra
  // beside Kael, and the last note goes up: the signal for all three layers.
  // a painting with a Versus stage's own floor under it (the same places as episode 12: the bridge, the village)
  const GM = SW.game, FL2 = {};
  const floorOf2 = theme => { if (FL2[theme]) return FL2[theme]; const zv = SW.zones.versus, keep = zv.theme, kp = GM.player; if (!GM.state) GM.state = GM.fresh('kael'); try { zv.theme = theme; FL2[theme] = new SW.Zone('versus', GM).tiles; } finally { zv.theme = keep; GM.player = kp; } return FL2[theme]; };
  const stageSet = (paint, theme) => { const set = MV.paintSet({ id: paint + '_stage', layers: [{ src: MV.srcOf(paint) }], ground: 222 }); set.theme = theme; set.dim = 0; set.dimCol = '#07030f'; return set; };
  const floor2 = S => { const t = floorOf2(S.set.theme), g = S.set.ground; S.addDraw((c, cx, cy) => { c.drawImage(t, 64, 224, 480, 48, -cx, g - cy, 480, 48); }, -60); };
  const bridgeSet = () => stageSet('aurelia_fall', 'vs_spire');
  const bridgeProps = S => S.props([['banner', 352, { sym: 'sky', col: 'sky', h: 74, z: -3 }], ['lantern', 18, { col: 'gold', h: 34, z: -2 }], ['flag', 468, { sym: 'sky', col: 'blue', h: 60, z: -3 }], ['lantern', 446, { col: 'gold', h: 34, z: -2 }],
    ['crate', 476, { n: 2, z: 2, col: 'cream' }], ['crate', 8, { n: 1, z: -2, col: 'cream' }]]);
  // the violet crack the Legion falls out of, across the sky
  const skyCrack = (S, x0, x1, y) => S.addDraw((c, cx, cy, t) => { for (let x = x0; x < x1; x += 2) { const yy = y + Math.round(Math.sin(x * 0.07) * 3 + Math.sin(x * 0.19) * 2); art.glow(c, Math.round(x - cx), Math.round(yy - cy), 4, VIO, 0.22); c.fillStyle = (x + (t >> 2)) % 6 < 3 ? '#e4d8ff' : VIO; c.fillRect(Math.round(x - cx), Math.round(yy - cy), 2, 1); } }, -50);
  // soldiers dropping out of the crack onto the floor (x list), landing in their guard
  const drop = (S, list, g, gap) => list.forEach((s, i) => S.fork(function* () { s.hidden = true; yield (gap || 10) * i; s.hidden = false; const y0 = s.y = 10; S.pose(s, 'fall'); S.sfx('dash');
    for (let k = 1; k <= 18; k++) { const e = (k / 18) * (k / 18); s.y = y0 + (g - y0) * e; yield 1; } s.y = g; S.pose(s, 'guard'); fx.ring(s.x, g, VIO, 3, 26, 12); fx.dust(s.x, g, 2, -1); S.sfx('land'); }));
  // the anthem out of a brass horn: rings of sound going out
  const hornRings = (S, list) => S.fork(function* () { for (let i = 0; ; i++) { const h = list[i % list.length]; fx.ring(h[0] + h[2] * 15, h[1], '#ffe9a0', 3, 30, 22); yield 28; } });
  const hornDraw = (S, list) => S.addDraw((c, cx, cy) => { list.forEach(h => { const x = Math.round(h[0] - cx), y = Math.round(h[1] - cy), d = h[2];
    c.fillStyle = '#3a2410'; c.fillRect(x - d * 4 - 1, y - 1, 6, 3); for (let i = 0; i < 15; i++) { const w = 1 + Math.round(i * 0.45); c.fillStyle = '#2a1a08'; c.fillRect(x + d * i, y - w - 1, 1, w * 2 + 2); c.fillStyle = i % 5 === 0 ? '#ffe9a0' : i > 11 ? '#f0c060' : '#c8902a'; c.fillRect(x + d * i, y - w, 1, w * 2); } }); }, -1);
  // a small falcon of ice (flies to st.x, st.y; perches when st.perch)
  const falcon = (S, st) => S.addDraw((c, cx, cy, t) => { if (st.a <= 0) return; const x = Math.round(st.x - cx), y = Math.round(st.y - cy), fl = st.perch ? 0 : Math.round(Math.sin(t * 0.5) * 2), f = st.face || -1, px = (dx, dy, w, h, cl) => { c.fillStyle = cl; c.fillRect(f > 0 ? x + dx * 2 : x - dx * 2 - w * 2 + 1, y + dy * 2, w * 2, h * 2); };
    art.glow(c, x, y, 7, '#bff0ff', 0.5 * st.a); px(-3, -1, 6, 2, '#e8fbff'); px(2, -2, 2, 1, '#e8fbff'); px(4, -2, 1, 1, '#2a4a6a'); px(-1, -2 - fl, 3, 1, '#6ac8ff'); px(-3, -3 - fl, 2, 1, '#bff0ff'); px(-5, 0, 2, 1, '#6ac8ff'); }, 9);
  // the lamps of a tunnel, going out one after another (st.n lamps left lit)
  const lamps = (S, xs, y, st) => S.addDraw((c, cx, cy, t) => { xs.forEach((x, i) => { const X = Math.round(x - cx), Y = Math.round(y - cy), on = i < st.n;
    c.fillStyle = '#1a1414'; c.fillRect(X, Y - 26, 1, 24); c.fillStyle = '#3a3030'; c.fillRect(X - 3, Y - 2, 7, 4); if (on) { art.glow(c, X, Y + 1, 22, '#ffb04a', 0.5); c.fillStyle = '#ffe9a0'; c.fillRect(X - 1, Y, 3, 2); } }); }, -2);
  // the scan: one place after another, hard cuts, the place named in the corner
  const PL = (S, a, b) => S.place(a, b || '', 110);

  MV.scene('e15_b2_horns', function* (S) {
    S.open('spire', { fade: 16 }); S.bounds(760, 1100); const g = S.gy(900); cuts(S); S.tint('#0a1030', 0.18, 1); S.music('muster');
    S.props([['valve', 990, { z: -0.5 }], ['sign', 846, { text: '播音', h: 62, z: -2, neon: true, col: '#2a1a0a', tc: '#ffd98a' }], ['hanglight', 930, { top: 120, h: 76, z: -2 }], ['crate', 1050, { n: 1, z: -1, col: 'cream' }]]);
    const HN = [[876, g - 66, 1], [1036, g - 66, -1]]; hornDraw(S, HN); hornRings(S, HN);
    const coda = S.add('coda', { x: 918, face: 1, pose: 'lookup' }), isa = S.add('isa', { x: 968, face: 1, pose: 'brace', noAim: true });
    S.cut([coda, isa], { zmax: 2.5, margin: 40 }); PL(S, '哈尔西恩方舟 · 播音室', '号角通到每一层'); push(S, 420, 1.06); yield 40;
    yield* say(S, 'coda', '♪ 三层，同一天，同一片光，', { pose: 'lookup', keep: true, cps: 7, push: 0 });
    // Isa holds the great brass switch down with both hands
    S.shot(isa, 3.2, 0, -8); solo(S, [isa]); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.04, 120, 'lin'); isa.tremble = 1; yield 70; isa.tremble = 0;
  });

  MV.scene('e15_b2_bridge', function* (S) {
    S.use(bridgeSet()); S.bars = 1; floor2(S); bridgeProps(S); const g = S.set.ground; cuts(S); skyCrack(S, 200, 480, 26);
    const ki = S.add('kiri', { x: 70, face: 1, pose: 'cast' }), ga = S.add('gale', { x: 104, face: 1, pose: 'cast' }), so = S.add('sora', { x: 140, face: 1, pose: 'guard' }), al = S.add('aldric', { x: 196, face: 1, pose: 'guard', noAim: true });
    const sd = [0, 1, 2].map(i => S.add('bs' + i, { sheet: sol(i), x: 262 + i * 48, y: g, flat: true, face: -1, pose: 'guard', noAim: true })); drop(S, sd, g, 9);
    S.camSet(240, 135, 1.06); S.camTo(240, 136, 1.1, 200, 'lin'); PL(S, '奥蕾莉亚 · 天梯桥'); yield 64;
    // the first one reaches him: one overhead chop, through the bridge plate and the soldier
    S.cut([al, sd[0]], { zmax: 2.3, margin: 34 }); S.go(sd[0], al.x + 38, 1.4, 'run', 'guard'); yield 26;
    S.pose(al, 'a4', 0); yield 8; blow(S, al, sd[0], 'a4', 3, '#f0e0a0', true); S.hit(sd[0], { col: '#f0e0a0', heavy: true }); knockAt(S, sd[0], 40, 18, 30, 'down'); fx.debris(al.x + 28, g, '#8a8aa0', 8); S.shake(6, 14); yield 36;
    S.shot(al, 3.0, 0, 8); solo(S, [al]); S.pose(al, 'guard');
    yield* say(S, 'aldric', '这座桥，我替假主人守过。今天，替真的守。', { pose: 'guard', keep: true, cps: 10, hold: 4 });
  });

  MV.scene('e15_b2_ring', function* (S) {
    S.use('noble'); S.bars = 1; S.bounds(1200, 1700); cuts(S); S.tint('#1a0c33', 0.12, 1);
    S.props([['sign', 1626, { text: '牌室', h: 60, z: -2, col: '#3a1a2a', tc: '#ffd98a' }], ['lantern', 1582, { h: 44, col: 'gold', z: -1 }], ['banner', 1300, { sym: 'sky', col: 'gold', h: 80, z: -3 }], ['banner', 1660, { sym: 'sky', col: 'sky', h: 80, z: -3 }]]);
    const za = S.add('zara', { x: 1560, face: -1, pose: 'idle' }), ke = S.add('kestra', { x: 1522, face: -1, pose: 'guard', noAim: true }), li = S.add('lin', { x: 1598, face: -1, pose: 'guard', noAim: true });
    const sd = [0, 1, 2].map(i => S.add('rs' + i, { sheet: sol(i), x: 1300 + i * 34, face: 1, pose: 'run', noAim: true })); sd.forEach((s, i) => S.go(s, 1420 + i * 22, 0.7, 'run', 'guard'));
    S.cut([ke, za, li], { zmax: 2.3, margin: 34 }); PL(S, '奥蕾莉亚 · 贵族环'); push(S, 300, 1.05); yield 24;
    yield* say(S, 'zara', '五十比一。我就爱这赔率。', { pose: 'point', keep: true, cps: 10, push: 0 });
    // Kestra opens her war fan with a sound like a sail, and fire curls off its edge
    S.pose(ke, 'cast', 1); ke.face = -1; S.sfx('swing'); fx.slash(ke.x - 26, ke.y - 22, -1, 2, '#ff7a3a', 40); S.fire(ke.x - 46, 18); yield 40;
  });

  MV.scene('e15_b2_wall', function* (S) {
    S.use(stageSet('aurelia', 'vs_spire')); S.bars = 1; floor2(S); const g = S.set.ground; cuts(S); S.tint('#1a2a4a', 0.12, 1);
    S.props([['banner', 150, { sym: 'sky', col: 'sky', h: 80, z: -3 }], ['torch', 330, { h: 30, z: -2 }], ['flag', 410, { sym: 'sky', col: 'blue', h: 64, z: -3 }]]);
    const iso = S.add('isolde', { x: 240, face: 1, pose: 'idle', noAim: true });
    // her falcon of ice comes down out of the grey sky, settles on her wrist, and stays
    const fa = { x: 470, y: 40, a: 1, face: -1 }; falcon(S, fa); S.tween(fa, { x: iso.x + 20, y: g - 31 }, 80, 'io'); S.fork(function* () { yield 80; fa.perch = 1; S.pose(iso, 'offer'); S.sfx('blip'); });
    S.camSet(300, 150, 1.5); S.camTo(258, 168, 2.2, 90, 'io'); PL(S, '奥蕾莉亚 · 高墙'); yield 96;
    S.shot(iso, 3.0, 0, 8); solo(S, [iso]);
    yield* say(S, 'isolde', '我的鹰，从没看错过人。这一回，也一样。', { pose: 'offer', keep: true, cps: 10, hold: 4 });
  });

  MV.scene('e15_b2_spire', function* (S) {
    S.use(stageSet('aurelia_fall', 'vs_spire')); S.bars = 1; floor2(S); const g = S.set.ground; cuts(S); S.tint('#c8d8ff', 0.1, 1);
    const ya = S.add('yara', { x: 180, face: 1, pose: 'charge', noAim: true });
    S.shot(ya, 2.8, 0, 26); S.camTo(S.cam.x + 4, S.cam.y, S.cam.z * 1.05, 200, 'lin'); PL(S, '奥蕾莉亚 · 最高的塔尖'); yield 70;
    // one long breath; the arrow goes a mile
    const ar = { x: 0, on: 0 }; S.addDraw((c, cx, cy) => { if (!ar.on) return; for (let i = 0; i < 26; i++) { c.fillStyle = i < 3 ? '#ffffff' : i % 3 ? '#bff0ff' : '#6ac8ff'; c.fillRect(Math.round(ar.x - i * 3 - cx), Math.round(g - 24 - cy), 3, 1); } }, 9);
    S.pose(ya, 'cast', 1); S.sfx('swing'); ar.x = ya.x + 14; ar.on = 1; S.tween(ar, { x: 560 }, 14, 'in'); fx.spark(ya.x + 14, g - 24, '#bff0ff', 6, 2); yield 20; ar.on = 0;
    yield* say(S, 'yara', '隔着一里地，我也看得见你的心跳。', { pose: 'cast', keep: true, cps: 10, hold: 4 });
  });

  MV.scene('e15_b2_gate', function* (S) {
    S.use('noble'); S.bars = 1; S.bounds(420, 900); cuts(S); S.tint('#1a0c33', 0.1, 1);
    S.props([['banner', 436, { sym: 'sky', col: 'sky', h: 80, z: -3 }], ['banner', 752, { sym: 'sky', col: 'gold', h: 84, z: -3 }], ['lantern', 588, { h: 46, col: 'gold', z: -1 }], ['lantern', 836, { h: 46, col: 'gold', z: -1 }]]);
    // the gate stands open behind him: the Surface's people come up through it, and he keeps them
    const pe = S.add('pell', { x: 640, face: 1, pose: 'cast', noAim: true });
    const rf = [['kid', 860], ['brawler', 896], ['kid', 930], ['ganger', 966]].map((r, i) => S.add('rf' + i, { sheet: r[0], x: r[1], face: -1, pose: 'walk', noAim: true, team: 'h' }));
    rf.forEach((a, i) => S.go(a, 440 + i * 26, 0.75, 'walk'));
    const th = { a: 1 }; S.addDraw((c, cx, cy, t) => { if (th.a <= 0 || pe.hidden) return; for (let k = 0; k < 4; k++) { const x0 = pe.x + 8, y0 = pe.y - 24, x1 = pe.x + 40 + k * 6, y1 = pe.y - 60 - k * 8; c.globalAlpha = 0.6; for (let s = 0; s <= 20; s++) { const p = s / 20; c.fillStyle = '#ff8ad8'; c.fillRect(Math.round(x0 + (x1 - x0) * p - cx), Math.round(y0 + (y1 - y0) * p + Math.sin(p * 6 + t * 0.1 + k) * 1.5 - cy), 1, 1); } c.globalAlpha = 1; } }, 6);
    S.camSet(700, S.gy(700) - 46, 1.7); S.camTo(680, S.gy(680) - 46, 1.8, 260, 'lin'); PL(S, '奥蕾莉亚 · 天门', '门开着'); yield 90;
    S.shot(pe, 3.0, 0, 10); solo(S, [pe]); pe.face = -1;
    yield* say(S, 'pell', '十年，我听的是假声音。现在，我听真的。', { pose: 'cast', keep: true, cps: 10, hold: 4 });
  });

  MV.scene('e15_b2_hall', function* (S) {
    S.use(stageSet('surface_fire', 'surface')); S.bars = 1; floor2(S); const g = S.set.ground; cuts(S); S.tint('#2a1408', 0.12, 1);
    S.props([['lantern', 14, { h: 40, col: 'gold', z: -1 }], ['lantern', 236, { h: 40, col: 'gold', z: -1 }], ['crate', 250, { n: 1, z: -1, col: 'wood' }], ['banner', 330, { sym: 'surface', col: 'rust', h: 80, z: -3 }], ['banner', 470, { sym: 'surface', col: 'earth', h: 76, z: -3 }]]);
    const wd = [['guard', 46, 1], ['kid', 112, 1], ['guard', 178, -1]].map((w, i) => { const a = S.add('wd' + i, { sheet: w[0], x: w[1], face: w[2], pose: 'sleep', noAim: true }); S.bedroll(w[1], { a, col: ['#5a6a4a', '#7a5a3a', '#4a5a7a'][i] }); return a; });
    const el = S.add('elixa', { x: 142, face: -1, pose: 'cast', noAim: true }), ma = S.add('maren', { x: 210, face: -1, pose: 'kneeldown', noAim: true });
    S.fork(function* () { for (let i = 0; i < 40; i++) { fx.spark(el.x - 8, el.y - 26, ['#ff5a5a', '#5a8aff', '#5aff8a'][i % 3], 2, 0.8); yield 9; } });
    // the village gate, further on: Tor's shield in the road, Garo, Taro, Ivo, and Oda under the bell with the rope in his hand
    const gt = [['tor', 330], ['garo', 362], ['taro', 392], ['ivo', 420], ['oda', 452]].map(p => S.add(p[0], { x: p[1], face: 1, pose: p[0] === 'oda' ? 'idle' : 'guard', noAim: true }));
    S.cut([wd[1], el], { zmax: 2.6, margin: 40 }); PL(S, '地表 · 隐村长屋', '伤员一个接一个'); push(S, 300, 1.05); yield 30;
    yield* say(S, 'elixa', '解药我会做。毒，我也做过。', { pose: 'cast', keep: true, cps: 10 });
    yield* say(S, 'elixa', '今天，只做解药。', { pose: 'cast', keep: true, cps: 9, hold: 4 });
    S.shot(ma, 3.0, 0, -8); solo(S, [ma, wd[2]]);
    yield* say(S, 'maren', '谁倒下，我就扶谁起来。', { pose: 'kneeldown', keep: true, cps: 9, hold: 4 });
    S.cut(gt, { zmax: 2.2, margin: 30 }); S.camTo(S.cam.x + 10, S.cam.y, S.cam.z * 1.04, 120, 'lin'); yield 100;
  });

  MV.scene('e15_b2_dark', function* (S) {
    S.use('metro'); S.bars = 1; S.bounds(100, 600); const g = S.gy(340); cuts(S); S.tint('#ff7a2a', 0.06, 1);
    S.props([['pipe', 110, { w: 480, h: 52, r: 4, valve: false, z: -1.5 }], ['crate', 180, { n: 2, z: -1.5, col: 'rust' }], ['barrel', 560, { col: 'rust', z: -1 }]]);
    const LX = [200, 270, 340, 410, 480], st = { n: 5 }; lamps(S, LX, g - 74, st);
    const ve = S.add('vesper', { x: 330, y: g - 56, flat: true, face: 1, pose: 'kneel', noAim: true }), mo = S.add('moro', { x: 290, y: g, flat: true, face: 1, pose: 'idle', noAim: true }), sa = S.add('sable', { x: 254, y: g, flat: true, face: 1, pose: 'guard', noAim: true });
    S.aura(sa, '#b48cff', 200);
    const so = S.add('ds', { sheet: sol(1), x: 600, y: g, flat: true, face: -1, pose: 'run', noAim: true });
    S.camSet(320, g - 50, 1.6); S.camTo(330, g - 50, 1.68, 300, 'lin'); PL(S, '深线 · 旧地铁', '灯，是莫罗自己熄的'); yield 40;
    // Moro puts the lamps out himself, one by one, from the far end
    S.pose(mo, 'cast', 1); for (let i = 4; i >= 0; i--) { st.n = i; S.sfx('blip', 200 + i * 40); S.tint('#000008', 0.12 + (4 - i) * 0.09, 10); yield 16; } S.pose(mo, 'guard');
    S.shot(ve, 3.0, 0, 10); solo(S, [ve]);
    yield* say(S, 'vesper', '夜巡队——熄灯。', { pose: 'kneel', keep: true, cps: 8 });
    // something in black plate stops in the dark and turns its smoking visor this way and that
    S.go(so, 470, 1.0, 'run', 'guard'); S.camSet(440, g - 46, 2.0); solo(S, [so]); yield 70; so.face = 1; yield 24; so.face = -1; yield 20;
    S.shot(ve, 3.2, 0, 10); solo(S, [ve]);
    yield* say(S, 'vesper', '让他们，摸黑进来。', { pose: 'kneel', keep: true, cps: 8, hold: 4 });
  });

  MV.scene('e15_b2_furnace', function* (S) {
    S.use('enginecore'); S.bars = 1; S.bounds(200, 700); const g = S.gy(480); cuts(S); S.tint('#1a0804', 0.18, 1);
    S.props([['valve', 300, { z: -0.5 }], ['vent', 340, { w: 12, z: -1.2 }], ['vent', 380, { w: 12, z: -1.2 }], ['pipe', 200, { w: 500, h: 90, r: 4, valve: false, steam: true, z: -3 }]]);
    const fu = S.add('fumi', { x: 280, face: 1, pose: 'idle', noAim: true }), as = S.add('ashka', { x: 452, face: 1, pose: 'kneel', noAim: true });
    const sd = [0, 1].map(i => S.add('fs' + i, { sheet: sol(i), x: 690 + i * 30, face: -1, pose: 'run', noAim: true })); sd.forEach((s, i) => S.go(s, 560 + i * 34, 0.8, 'run', 'guard'));
    S.camSet(380, S.gy(380) - 46, 1.6); PL(S, '深线 · 核心沉井', '熔炉一线'); yield 20;
    // Fumi opens every valve he has: steam goes up the shafts in white columns
    S.pose(fu, 'a1', 1); S.sfx('charge'); S.fork(function* () { for (let i = 0; i < 30; i++) { fx.spark(340 + (i % 2) * 40, g - 10 - (i % 5) * 8, '#ffffff', 3, 1.5); yield 4; } }); yield 40; S.pose(fu, 'idle');
    // and the woman in the furnace mouth stands up; molten rock runs off her clenched gauntlet and hisses on the iron
    S.shot(as, 2.8, 0, 12); solo(S, [as, sd[0]]); S.pose(as, 'rise', 0); yield 24; S.pose(as, 'rise', 1); S.sfx('land'); yield 14; S.pose(as, 'guard'); S.aura(as, '#ff6a1a', 160);
    S.fork(function* () { for (let i = 0; i < 26; i++) { fx.spark(as.x + 9, as.y - 18, i % 2 ? '#ff8a2a' : '#ffd24a', 2, 0.6); yield 6; } });
    yield* say(S, 'ashka', '他们烧了我十年。今天，轮到我烧。', { pose: 'guard', keep: true, cps: 9, hold: 4 });
  });

  MV.scene('e15_b2_yard', function* (S) {
    S.use('yard'); S.bars = 1; S.bounds(300, 760); const g = S.gy(520); cuts(S); S.tint('#140a06', 0.14, 1);
    S.props([['crate', 520, { n: 1, z: -1, col: 'rust' }], ['scrap', 430, { w: 60, h: 30, z: -3 }]]);
    const vx = S.add('vex', { x: 476, face: 1, pose: 'guard', noAim: true }), dy = S.add('dyna', { x: 548, face: 1, pose: 'cheer', noAim: true }), ba = S.add('bando', { x: 590, face: 1, pose: 'guard', noAim: true }), mk = S.add('mako', { x: 626, face: 1, pose: 'guard', noAim: true });
    S.aura(vx, '#ff5a5a', 160); S.fork(function* () { for (let i = 0; i < 20; i++) { fx.spark(dy.x + 8, dy.y - 34, '#ffd24a', 2, 0.8); yield 8; } });
    S.camSet(530, g - 40, 1.7); S.camTo(560, g - 40, 1.78, 170, 'lin'); PL(S, '深线 · 粉碎场'); yield 220;
  });

  MV.scene('e15_b2_rim', function* (S) {
    const set = MV.P('crater_ship'); S.use(set); S.bars = 1; floor(S); const g = set.ground; cuts(S); S.tintCol = DARK; S.tintA = 0.12; dress(S, { skip: [96, 116, 136, 262, 282, 318] });
    const R = [['jax', 60], ['tarn', 92], ['dune', 124], ['ume', 158], ['kova', 186], ['hart', 300], ['tarek', 330]].map((p, i) => S.add(p[0], { x: p[1], face: 1, pose: 'guard', noAim: true, t: i * 9 }));
    S.camSet(130, g - 40, 1.8); S.camTo(200, g - 40, 1.8, 160, 'lin'); PL(S, '陨坑边缘', '地表守着自己的地'); S.fork(function* () { yield 30; S.pose(R[0], 'cast', 1); S.sfx('hit'); fx.spark(R[0].x + 14, g - 24, '#ffd24a', 6, 2); yield 20; S.pose(R[0], 'guard'); }); yield 120;
    // the Surface's two old enemies, side by side, neither holding a weapon at the other
    S.cut([R[5], R[6]], { zmax: 2.8, margin: 34 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.04, 120, 'lin'); yield 80;
  });

  MV.scene('e15_b2_verse', function* (S) {
    const set = MV.P('crater_ship'); S.use(set); S.bars = 1; floor(S); const g = set.ground; cuts(S); S.tintCol = DARK; S.tintA = 0.14; dress(S, { skip: [262, 282, 318] });
    const ro = S.add('rook', { x: 118, face: 1, pose: 'guard', noAim: true }), se = S.add('sen', { x: 150, face: 1, pose: 'guard', noAim: true }), ka = S.add('kael', { x: 186, face: 1, pose: 'guard', noAim: true }), ny = S.add('nyra', { x: 214, face: 1, pose: 'guard', noAim: true });
    const leg = [0, 1, 2, 3].map(i => S.add('vs' + i, { sheet: sol(i), x: 330 + i * 38, face: -1, pose: 'guard', noAim: true }));
    S.camSet(240, 135, 1.06); S.camTo(240, 138, 1.1, 160, 'lin'); PL(S, '陨坑', '王冠之舰底下'); yield 70;
    // in the middle of the floor: Nyra beside Kael, so close her shoulder touches his, her blade humming with the song
    S.cut([ka, ny], { zmax: 3.0, margin: 30 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.04, 200, 'lin'); yield 20;
    yield* say(S, 'nyra', '这一段，我们一起唱。', { pose: 'guard', keep: true, cps: 8, hold: 8, push: 0 });
    S.raw(240, 150, 1.3); S.camTo(244, 150, 1.36, 200, 'lin');
    yield* say(S, 'coda', '♪ 一样的水，一样的饼，夜里，同一口——', { cps: 9, push: 0 });
    // the last note goes up, higher than it has any right to: the signal, in every layer at once
    S.music('war'); S.sub = { who: 'coda', name: MV.nameOf('coda'), col: MV.colOf('coda'), text: '♪ ——钟——！ ♪', n: 99, sys: false, a: 0 };
    const nt = { y: g - 20, a: 1 }; S.addDraw((c, cx, cy) => { if (nt.a <= 0) return; art.glow(c, Math.round(240 - cx), Math.round(nt.y - cy), 14, GOLD, 0.6 * nt.a); c.globalAlpha = nt.a; c.fillStyle = '#ffffff'; c.fillRect(Math.round(238 - cx), Math.round(nt.y - cy), 4, 3); c.fillRect(Math.round(241 - cx), Math.round(nt.y - 10 - cy), 1, 10); c.globalAlpha = 1; }, 9);
    S.tween(nt, { y: 30 }, 60, 'in'); S.sfx('awaken'); yield 60; nt.a = 0; soft(S, GOLD, 14, 0.3); S.sub = null;
    // and everybody goes
    S.sfx('dash'); S.go(ro, 196, 3, 'run', 'guard'); S.go(se, 230, 3, 'run', 'guard'); S.go(ka, 268, 3, 'run'); S.go(ny, 320, 3, 'run'); S.go(leg[0], 288, 1.2, 'run'); S.go(leg[1], 340, 1.2, 'run');
    S.camTo(290, 160, 1.9, 34, 'out'); yield 38;
    [[ka, leg[0], 'a1', GOLD], [ny, leg[1], 'a3', ICE]].forEach(q => { const h = q[0], s = q[1]; h.face = 1; s.face = -1; blow(S, h, s, q[2], q[2] === 'a3' ? 3 : 2, q[3], true); S.hit(s, { col: q[3] }); });
    S.sfx('heavy'); S.shake(6, 16); S.freeze = 8; yield 40;
    yield* S.close(14);
  });

  // ================================================================= the Legion: three layers, one line
  MV.scene('e15_c_legion', function* (S) {
    const set = MV.P('crater_ship'); S.use(set); S.bars = 1; floor(S, true); const g = set.ground; cuts(S); S.music('battle'); S.tintCol = DARK; S.tintA = 0.04;
    dress(S, { skip: [96, 116, 136, 262, 282, 318] }); distant(S, g);
    // the battle lit by the burning sky: a warm wash low behind the fighters, so dark plate never stands on dark ground
    S.addDraw((c, cx, cy) => { const gr = c.createLinearGradient(0, g - 110 - cy, 0, g - cy); gr.addColorStop(0, 'rgba(255,150,90,0)'); gr.addColorStop(1, 'rgba(255,170,110,0.2)'); c.fillStyle = gr; c.fillRect(0, Math.round(g - 110 - cy), 480, 110); }, -40);
    const hideAll = keep => S.actors.forEach(a => { a.hidden = keep.indexOf(a) < 0; });
    // ---- the two lines meet: the three layers from the left, the Legion out of the crack from the right
    { const HL = [['brakk', 40], ['kael', 70], ['nyra', 96], ['sen', 122], ['pyra', 148], ['rook', 18], ['nami', 172], ['fenn', 196]].map((q, i) => S.add(q[0], { x: q[1], y: g - (i % 2) * 8, flat: true, face: 1, pose: 'guard', noAim: true, z: i % 2 ? 1 : 4, scale: i % 2 ? 0.8 : 0.92 }));
      const LL = []; for (let i = 0; i < 12; i++) LL.push(S.add('wl' + i, { sheet: sol(i), x: 300 + (i % 6) * 30 + (i >= 6 ? 14 : 0), y: g - (i >= 6 ? 8 : 0), flat: true, face: -1, pose: 'guard', noAim: true, z: i >= 6 ? 1 : 4, scale: i >= 6 ? 0.8 : 0.92 }));
      S.raw(240, 135, 1); S.camTo(240, 138, 1.05, 60, 'lin'); yield 50; S.camTo(244, 146, 1.25, 90, 'io');
      HL.forEach((h, i) => S.fork(function* () { yield (i * 3) % 10; S.go(h, h.x + 70, 1.6, 'run', 'guard'); }));
      LL.forEach((s, i) => S.fork(function* () { yield (i * 4) % 12; S.go(s, s.x - 50, 1.3, 'run', 'guard'); }));
      yield 46;
      // contact all along the line
      S.camTo(250, 160, 1.6, 20, 'out'); S.sfx('heavy'); S.shake(8, 30); S.freeze = 6;
      for (let i = 0; i < 7; i++) { const x = 196 + i * 18 + (i % 2) * 6, y = g - 20 - (i % 3) * 6; fx.spark(x, y, i % 2 ? '#ffffff' : [GOLD, ICE, '#ffb0cc', '#ff7a3a', '#c9a36a'][i % 5], 10, 3); fx.ring(x, y, '#ffffff', 3, 18, 10); }
      HL.forEach((h, i) => S.pose(h, ['a1', 'a2', 'a3', 'a4', 'launcher', 'sweep', 'a1', 'a2'][i], 1)); LL.forEach(s => S.pose(s, 'a1', 1));
      yield 46; S.sfx('hit'); for (let i = 0; i < 4; i++) fx.spark(210 + i * 30, g - 30, VIO, 8, 2.5); S.camTo(S.cam.x + 6, S.cam.y, S.cam.z * 1.04, 60, 'lin'); yield 50;
      HL.concat(LL).forEach(a => { const k = S.actors.indexOf(a); if (k >= 0) S.actors.splice(k, 1); }); }
    // ---- Brakk, of the Surface: three soldiers, and the mountain does not move
    const brakk = S.add('brakk', { x: 160, face: 1, pose: 'cross', noAim: true });
    const s1 = S.add('s1', { sheet: sol(0), x: 188, face: -1, pose: 'guard', noAim: true }), s2 = S.add('s2', { sheet: sol(1), x: 128, face: 1, pose: 'guard', noAim: true }), s3 = S.add('s3', { sheet: sol(0), x: 246, face: -1, pose: 'guard', scale: 1.06, noAim: true });
    hideAll([brakk, s1, s2, s3]);
    two(S, [s2, brakk, s1, s3], 2.2, 24); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 240, 'lin'); yield 30;
    // they hit him from both sides; he does not even uncross his arms
    S.cut([brakk, s1], { zmax: 3.0, margin: 30 }); S.pose(s1, 'a1', 0); yield 10; S.pose(s1, 'a1', 1); fx.slash(brakk.x + 6, g - 24, -1, 1, '#cfd6ff', 22); fx.spark(brakk.x + 7, g - 24, '#ffffff', 8, 3); S.sfx('hit'); S.shake(2, 6); yield 26;
    S.cut([s2, brakk], { zmax: 3.0, margin: 30 }); S.pose(s2, 'a4', 0); yield 10; S.pose(s2, 'a4', 1); fx.slash(brakk.x - 6, g - 20, 1, 2, '#cfd6ff', 22); fx.spark(brakk.x - 7, g - 20, '#ffffff', 8, 3); S.sfx('hit'); S.shake(2, 6); yield 24;
    S.shot(brakk, 3.4, 0, 0); solo(S, [brakk]); S.emote(brakk, '...', 50); S.pose(s1, 'guard'); S.pose(s2, 'guard'); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.06, 60, 'lin'); yield 50;
    // then the mountain moves: a backhand behind him, an uppercut in front
    S.cut([s2, brakk], { zmax: 2.8, margin: 34 }); S.pose(brakk, 'a4', 0); brakk.face = -1; yield 8; blow(S, brakk, s2, 'a4', 2, '#c9a36a', true); S.hit(s2, { col: '#c9a36a' }); knockAt(S, s2, -50, 22, 30, 'fallen'); yield 26;
    S.cut([brakk, s1], { zmax: 2.8, margin: 34 }); S.pose(brakk, 'launcher', 0); brakk.face = 1; yield 8; S.speed = 0.5; blow(S, brakk, s1, 'launcher', 3, '#c9a36a', true); S.hit(s1, { col: '#c9a36a', heavy: true }); knockAt(S, s1, 30, 30, 36, 'prone'); yield 30; S.speed = 1; yield 20;
    // his ultimate on the last one: the ground itself rises in a line
    S.cutin('brakk', 96, { art: 'ult_brakk', side: 'l', col: '#c9a36a' });
    S.pose(brakk, 'charge'); brakk.face = 1; S.aura(brakk, '#c9a36a', 100); S.sfx('charge'); S.shot(brakk, 2.6, 0, 10); yield 100;   // the panel is gone before the ground moves
    S.cut([brakk, s3], { zmax: 2.1, margin: 40 }); S.speed = 0.45; S.speedLines(true, '#c9a36a');
    S.pose(brakk, 'special', 1); S.impact(3); S.sfx('explode');
    for (let i = 0; i < 6; i++) S.fork(function* () { yield i * 3; const x = brakk.x + 16 + i * 16; fx.debris(x, g, '#c9a36a', 8); fx.ring(x, g - 4, '#c9a36a', 3, 16 + i * 3, 12); fx.dust(x, g, 3, 1); if (i === 5) { S.hit(s3, { col: '#c9a36a', heavy: true, shake: 10, stop: 10 }); S.blast(s3.x, g - 16, '#c9a36a', 60, true); knockAt(S, s3, 44, 36, 44, 'prone'); } });
    yield 70; S.speed = 1; S.speedLines(false); S.pose(brakk, 'idle'); yield 20;
    yield* S.say(brakk, '山岳不动。', { shot: 'mid', cps: 12, hold: 10 });
    yield 10;
    // ---- Sen of Deepline, through three of them
    const sen = S.add('sen', { x: 110, face: 1, pose: 'guard' });
    const a1 = S.add('a1x', { sheet: sol(2), x: 168, face: -1, pose: 'guard' }), a2 = S.add('a2x', { sheet: sol(0), x: 216, face: -1, pose: 'guard' }), a3 = S.add('a3x', { sheet: sol(1), x: 300, face: -1, pose: 'guard', scale: 1.06 });
    hideAll([sen, a1, a2, a3]); S.camSet(190, 160, 1.7); yield 30;
    S.fork(function* () { for (let i = 0; i < 26; i++) { petals(S, sen.x, g - 20, 3); yield 30; } });
    // speed: two quick takedowns, then the last of them alone in front of him
    yield* S.fight(sen, [a1, a2], { start: 3, zmax: 3.0, pause: 24 });
    a3.x = sen.x + 70; a3.face = -1; S.pose(a3, 'guard'); sen.face = 1; S.cut([sen, a3], { zmax: 2.2, margin: 40 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.04, 150, 'lin'); yield 24;
    // his ultimate, told the other way round: no charge and no slow motion; the camera waits on the soldier, and the stroke is
    // over before the picture comes back to Sen
    S.cutin('sen', 76, { art: 'ult_sen', side: 'r', col: '#ffa0c0' }); S.pose(sen, 'guard'); S.sfx('charge'); petals(S, sen.x, g - 30, 12); yield 78;
    S.shot(a3, 3.0, 0, -8); solo(S, [a3]); S.pose(a3, 'a1', 0); yield 26;
    const sx0 = sen.x; yield* dashTo(S, sen, a3.x + 44, 4); S.pose(sen, 'a3', 1); sen.face = 1; S.impact(2); S.sfx('swing');
    const stroke = { a: 1 }; S.addDraw((c, cx, cy) => { if (stroke.a <= 0) return; c.globalAlpha = stroke.a; c.fillStyle = '#ffffff'; c.fillRect(Math.round(sx0 + 10 - cx), Math.round(g - 23 - cy), Math.round(sen.x - sx0 - 20), 1); c.fillStyle = '#ffa0c0'; c.fillRect(Math.round(sx0 + 10 - cx), Math.round(g - 22 - cy), Math.round(sen.x - sx0 - 20), 2); c.globalAlpha = 1; }, 8); S.tween(stroke, { a: 0 }, 110, 'in');
    yield 10;
    // the two of them: his back to the soldier, the soldier still holding his spear up
    S.cut([a3, sen], { zmax: 2.6, margin: 40 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 120, 'lin'); petals(S, sen.x, g - 24, 10); yield 60;
    // the cut arrives late, in slow motion: the spear parts first, then the soldier
    S.speed = 0.4; S.speedLines(true, '#ffb0cc');
    S.hit(a3, { col: '#ffa0c0', heavy: true, shake: 8, stop: 10 }); fx.slash(a3.x, g - 22, 1, 3, '#ffa0c0', 40); petals(S, a3.x, g - 24, 24); S.blast(a3.x, g - 20, '#ffa0c0', 50, true); knockAt(S, a3, -30, 20, 36, 'prone'); S.sfx('heavy'); yield 44;
    S.speed = 1; S.speedLines(false); S.pose(sen, 'idle');
    yield* S.say(sen, MV.finishLine('sen', 2), { shot: false, cps: 9, hold: 14 });   // "After the bell, only silence." (episode 13 used his first)
    yield 10;
    // ---- the siege captain: Nyra's ice of the Sky, Pyra's fire of the Surface, and the steam between them
    const nyra = S.add('nyra', { x: 90, face: 1, pose: 'guard' }), pyra = S.add('pyra', { x: 136, face: 1, pose: 'guard' });
    const cap = S.add('cap', { sheet: 'sg_siege_captain', x: 236, face: -1, pose: 'guard', scale: 1.12 });
    hideAll([nyra, pyra, cap]);
    S.cut([nyra, pyra, cap], { zmax: 2.2, margin: 30 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.04, 200, 'lin'); yield 30;
    S.pose(pyra, 'cast', 0); yield 8; S.pose(pyra, 'cast', 1); S.bolt(pyra.x + 10, g - 24, cap.x - 12, g - 26, '#ff7a3a'); S.pose(cap, 'guard'); fx.spark(cap.x - 12, g - 26, '#ff7a3a', 10, 3); S.sfx('block'); yield 30;
    S.shot(nyra, 2.8, 0, 8); solo(S, [nyra, pyra]);
    yield* say(S, 'nyra', '派拉。烧我的冰。', { cps: 10 });
    S.shot(pyra, 2.8, 0, -8); solo(S, [nyra, pyra]);
    yield* say(S, 'pyra', '天空层的冰？乐意之至。', { pose: 'fist', keep: true, cps: 11 });
    S.cut([nyra, pyra, cap], { zmax: 2.2, margin: 30 });
    S.pose(nyra, 'special', 0); yield 8; S.pose(nyra, 'special', 1); S.bolt(nyra.x + 10, g - 26, cap.x, g - 22, ICE); fx.ring(cap.x, g - 22, ICE, 4, 34, 16); S.pose(cap, 'hurt'); cap.tremble = 1; S.sfx('zap'); yield 26;
    S.pose(pyra, 'special', 0); yield 8; S.pose(pyra, 'special', 1); S.bolt(pyra.x + 10, g - 24, cap.x, g - 24, '#ff7a3a'); S.blast(cap.x, g - 24, '#ffffff', 34); cloud(S, cap.x, g - 10, '#ffffff', 90, 40); S.pose(cap, 'hurt'); S.sfx('explode'); cap.tremble = 0; yield 50;
    // her ultimate: a column of fire straight up out of the steam
    // framed on the captain this time, Pyra beyond him; no slow motion: the floor glows under him first, then the fire comes up
    // and the camera goes up with it
    S.cut([pyra, cap], { zmax: 2.4, margin: 24 }); S.camSet(cap.x - 34, S.cam.y, S.cam.z);
    S.cutin('pyra', 80, { art: 'ult_pyra', side: 'r', col: '#ff7a3a' }); S.pose(pyra, 'charge'); pyra.face = 1; S.aura(pyra, '#ff7a3a', 84); S.sfx('charge');
    const pool = { a: 0 }, poolX = cap.x; S.addDraw((c, cx, cy, t) => { if (pool.a <= 0) return; art.glow(c, poolX - cx, g - cy, 22 + (t % 6), '#ff6a1a', 0.5 * pool.a); c.globalAlpha = pool.a; c.fillStyle = '#ffb03a'; for (let i = -14; i <= 14; i += 3) if ((i + (t >> 2)) % 2) c.fillRect(Math.round(poolX + i - cx), Math.round(g - cy), 2, 1); c.globalAlpha = 1; }, 6);
    S.tween(pool, { a: 1 }, 70, 'lin'); S.fork(function* () { yield 44; S.pose(cap, 'guard'); S.emote(cap, '!', 40); }); yield 84;
    S.pose(pyra, 'launcher', 1); pyra.face = 1; S.impact(2); S.sfx('explode'); pool.a = 0; S.speed = 0.45; S.speedLines(true, '#ff7a3a');
    const col ={ h: 0, a: 1 }, colX = cap.x; S.addDraw((c, cx, cy, t) => { if (col.a <= 0 || col.h <= 0) return; const X = Math.round(colX - cx), Y = Math.round(g - cy); c.globalAlpha = col.a; for (let i = -9; i <= 9; i += 2) { const hh = col.h * (1 - Math.abs(i) / 12) * (0.8 + 0.2 * Math.sin(t * 0.5 + i)); c.fillStyle = Math.abs(i) < 4 ? '#fff3c0' : Math.abs(i) < 7 ? '#ffb03a' : '#ff5a1a'; c.fillRect(X + i, Math.round(Y - hh), 2, Math.round(hh)); } art.glow(c, X, Y - col.h * 0.4, 30, '#ff6a1a', 0.35 * col.a); c.globalAlpha = 1; }, 6);
    S.tween(col, { h: 150 }, 16, 'out'); S.fire(cap.x - 14, 28); yield 6;
    S.hit(cap, { col: '#ff7a3a', heavy: true, shake: 10, stop: 8 }); S.blast(cap.x, g - 30, '#ff7a3a', 60, true); knockAt(S, cap, 36, 74, 54, 'prone');
    S.camTo(cap.x - 6, g - 96, 1.5, 26, 'out'); yield 34; S.speed = 1; S.speedLines(false); S.camTo(cap.x + 6, g - 44, 2.0, 30, 'io'); yield 34; S.blast(cap.x, g - 10, '#ff7a3a', 36); S.shake(5, 12); yield 30;
    S.tween(col, { a: 0 }, 40, 'in'); S.pose(pyra, 'idle');
    S.cut([nyra, pyra], { zmax: 2.6, margin: 30 }); S.camTo(S.cam.x + 4, S.cam.y, S.cam.z * 1.05, 300, 'lin'); nyra.face = 1; S.pose(nyra, 'idle'); yield 10;
    yield* S.say(pyra, MV.finishLine('pyra', 2), { shot: false, pose: 'fist', cps: 8, hold: 6 });   // "Supernova!"
    S.shot(nyra, 2.9, 0, 6); solo(S, [nyra, pyra]);
    yield* say(S, 'nyra', '天空层的冰，地表的火——头一回，烧的是外人。', { cps: 10, hold: 10 });
    yield 30;
  });

  // ================================================================= the stolen face: on the Skylift bridge
  MV.scene('e15_d_face', function* (S) {
    S.use(bridgeSet()); S.bars = 1; floor2(S); bridgeProps(S); const g = S.set.ground; cuts(S); S.music('tension'); skyCrack(S, 200, 480, 26);
    const al = S.add('aldric', { x: 80, face: 1, pose: 'guard', noAim: true }), sx = S.add('sx', { sheet: sol(0), x: 124, face: -1, pose: 'guard', noAim: true });
    const sora = S.add('sora', { x: 300, face: 1, pose: 'guard', noAim: true }), ar = S.add('ar', { sheet: sol(2), x: 346, face: -1, pose: 'guard', noAim: true }), gale = S.add('gale', { x: 418, face: -1, pose: 'guard', noAim: true });
    const fake = S.add('kael', { x: -20, face: 1, pose: 'run', noAim: true, team: 'e', noTidy: true });
    S.camSet(230, 150, 1.3); S.camTo(236, 150, 1.36, 200, 'lin'); PL(S, '奥蕾莉亚 · 天梯桥', '方舟的下门'); yield 30;
    // the Sky holding the bridge: Aldric and Sora each finish their own
    S.pose(al, 'a3', 0); S.pose(sora, 'cast', 0); yield 7; blow(S, al, sx, 'a3', 3, '#f0e0a0', true); S.hit(sx, { col: '#f0e0a0' }); knockAt(S, sx, 40, 24, 30, 'fallen');
    yield 10; S.pose(sora, 'cast', 1); S.bolt(sora.x + 10, g - 24, ar.x, g - 22, '#9dffb0'); S.hit(ar, { col: '#9dffb0' }); knockAt(S, ar, 26, 18, 30, 'fallen'); yield 40;
    S.pose(sora, 'idle'); S.pose(al, 'idle');
    // and "Kael" comes running along the bridge out of the Ark's lower door, calling her name; she turns to him with a grin starting
    S.go(fake, 266, 2.8, 'run');
    S.fork(function* () { yield 40; yield* say(S, fake, '索拉——！', { name: '凯尔', cps: 8, hold: -10, push: 0 }); });
    yield 60; sora.face = -1; S.pose(sora, 'cheer'); while (fake.x < 265) yield 1;
    S.cut([fake, sora], { zmax: 2.6, margin: 34 }); solo(S, [fake, sora]); S.pose(fake, 'a2', 0); yield 8;
    S.pose(fake, 'a2', 1); fake.face = 1; fx.slash(sora.x - 6, g - 22, 1, 2, VIO, 30); fx.spark(sora.x - 6, g - 22, VIO, 10, 3); S.sfx('heavy'); S.shake(4, 10); S.freeze = 6;
    knockAt(S, sora, 30, 14, 26, 'kneel'); yield 30; S.emote(sora, '!', 60);
    // Gale catches her as she falls
    S.go(gale, sora.x + 24, 2.6, 'run', 'reach'); yield 30; gale.face = -1; S.pose(sora, 'kneeldown'); yield 20;
    // and the knight sees the scarf, the sword, the face: for one breath the greatsword does not know where to go
    S.shot(al, 3.0, 0, 8); solo(S, [al]); S.pose(al, 'shock'); S.emote(al, '!', 50); al.tremble = 1; yield 70; al.tremble = 0; S.pose(al, 'guard');
    // Isolde comes down off the high wall
    const iso = S.add('isolde', { x: 196, y: -40, flat: true, face: 1, pose: 'fall', noAim: true, noTidy: true });
    S.camSet(200, 150, 1.5); S.sfx('dash'); S.fork(function* () { for (let i = 0; i < 6; i++) { fx.spark(196 + i * 6, -30 + i * 40, ICE, 3, 1); yield 4; } });
    for (let k = 1; k <= 22; k++) { const e = (k / 22) * (k / 22); iso.y = -40 + (g + 40) * e; yield 1; } iso.y = g; S.pose(iso, 'kneel'); S.sfx('land'); fx.ring(iso.x, g, ICE, 3, 40, 16); fx.dust(iso.x, g, 3, 1); S.shake(3, 8); yield 30; S.pose(iso, 'guard'); iso.noTidy = false;
    S.cut([iso, fake], { zmax: 2.4, margin: 34 }); fake.face = -1; yield 20;
    S.shot(iso, 3.0, 0, 8); solo(S, [iso]);
    yield* say(S, 'isolde', '……凯尔？', { pose: 'guard', keep: true, cps: 7, hold: 10 });
    S.cut([iso, fake], { zmax: 2.6, margin: 34 }); S.pose(fake, 'idle');
    yield* say(S, fake, '天空层的，又来抓我？', { name: '凯尔', cps: 10 });
    S.shot(iso, 3.2, 0, 6); solo(S, [iso]);
    yield* say(S, 'isolde', '上一回，我信了这张脸。', { cps: 8, hold: 10 });
    yield* say(S, 'isolde', '这一回，我先看他的手。', { cps: 8 });
    // the hand: no lightning in it, only a violet shiver
    S.shot(fake, 3.6, 0, -6); solo(S, [fake]); yield 20; const gl = { a: 1 };
    S.addDraw((c, cx, cy, t) => { if (gl.a <= 0 || fake.hidden) return; const x = Math.round(fake.x + fake.face * 9 - cx), y = Math.round(fake.y - 18 - cy); art.glow(c, x, y, 5 + (t % 4), VIO, 0.6 * gl.a); }, 9);
    S.sfx('tele'); S.emote(fake, 'sweat', 60); yield 70;
    S.cut([iso, fake], { zmax: 2.3, margin: 34 }); S.pose(fake, 'guard');
    yield* say(S, fake, '……伊索德，是我啊。', { name: '凯尔', cps: 9, hold: -6 });
    // she does not ask again
    yield* S.walk(iso, fake.x - 30, 3, 'run'); S.pose(iso, 'a4', 0); yield 6; blow(S, iso, fake, 'a4', 3, ICE, true); fx.ring(fake.x, g - 24, ICE, 3, 40, 16); S.impact(3); S.freeze = 8; yield 10;
    // the face cracks off her like ice
    const rue = S.add('rue', { x: fake.x, face: -1, pose: 'hurt', alpha: 0, noAim: true });
    for (let i = 0; i < 16; i++) { fake.alpha = i % 2 ? 0.2 : 1; rue.alpha = i % 2 ? 1 : 0.3; fx.spark(fake.x, g - 26 + (i % 4) * 3, i % 2 ? VIO : ICE, 4, 2); yield 2; }
    fake.hidden = true; rue.alpha = 1; fx.debris(rue.x, g - 30, ICE, 10); S.sfx('perfect'); gl.a = 0; knockAt(S, rue, 30, 10, 20, 'guard'); yield 40;
    // no more words: the face-thief, herself at last, and the one who looked at the hand
    S.cut([iso, rue], { zmax: 2.6, margin: 34 }); solo(S, [iso, rue]); rue.face = -1; S.pose(iso, 'guard'); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 90, 'lin'); yield 40; S.pose(rue, 'guard'); yield 46;
    S.music('cut'); yield* S.close(20, '#ffffff');
  });

  // ================================================================= the real fight: Isolde against the face-thief
  MV.scene('e15_e_duel', function* (S) {
    // (the film ran this as a live duel; here it is staged, as the book tells it: the shards and the borrowed sword, the
    // falcon at the face, the air gone white and hard, and the leap off the bridge into the violet crack)
    S.use(bridgeSet()); S.bars = 1; floor2(S); bridgeProps(S); const g = S.set.ground; cuts(S); S.music('battle'); skyCrack(S, 200, 480, 26);
    const iso = S.add('isolde', { x: 190, face: 1, pose: 'guard', noAim: true }), rue = S.add('rue', { x: 286, face: -1, pose: 'guard', noAim: true }), fa = { x: 120, y: g - 130, a: 1, face: 1 }; falcon(S, fa);
    S.fadeA = 1; S.fadeCol = '#fff'; S.fade(0, 20); S.cut([iso, rue], { zmax: 2.2, margin: 40 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.04, 160, 'lin'); yield 34;
    // ice shards come down on her; a pale ghost of the knight's own chop breaks them
    S.pose(iso, 'cast', 0); yield 8; S.pose(iso, 'cast', 1); S.sfx('zap');
    for (let i = 0; i < 5; i++) { fx.spark(rue.x - 16 + i * 8, g - 70 + i * 6, i % 2 ? '#ffffff' : ICE, 6, 2.4); yield 3; }
    S.pose(rue, 'a4', 0); yield 6; S.pose(rue, 'a4', 1); fx.slash(rue.x - 10, g - 44, -1, 3, '#e8e0ff', 46); fx.debris(rue.x - 12, g - 48, ICE, 14); S.sfx('block'); S.shake(4, 10); S.freeze = 4; yield 24;
    // she comes in: two cuts, both on the staff
    yield* dashTo(S, rue, iso.x + 36, 8);
    S.pose(rue, 'a1', 0); yield 5; blow(S, rue, iso, 'a1', 1, VIO, false); S.pose(iso, 'guard'); fx.spark(iso.x + 10, g - 28, '#ffffff', 10, 3); S.sfx('block'); S.freeze = 4; yield 14;
    S.pose(rue, 'a2', 0); yield 5; blow(S, rue, iso, 'a2', 2, VIO, false); S.pose(iso, 'guard'); fx.spark(iso.x + 10, g - 24, ICE, 10, 3); S.sfx('block'); iso.x -= 6; S.shake(3, 8); yield 18;
    // the falcon: a white streak out of the sky, straight at the face
    S.tween(fa, { x: rue.x - 4, y: g - 36 }, 12, 'in'); S.sfx('swing'); yield 12;
    S.impact(2); fx.spark(rue.x, g - 36, '#ffffff', 16, 3); fx.debris(rue.x, g - 36, ICE, 10); S.hit(rue, { col: ICE, shake: 6, stop: 8 }); S.pose(rue, 'hurt'); knockAt(S, rue, 30, 8, 18, 'guard'); S.tween(fa, { x: iso.x - 8, y: g - 54 }, 26, 'out'); yield 34; fa.perch = 1;
    // the air on the bridge goes still and white and hard
    S.shot(iso, 3.0, 0, 8); solo(S, [iso]); S.pose(iso, 'charge'); S.aura(iso, ICE, 50); S.sfx('charge'); yield 44;
    S.cutin('isolde', 44, { art: 'ult_isolde', side: 'l', col: ICE }); yield 40;
    S.cut([iso, rue], { zmax: 2.2, margin: 40 }); S.pose(iso, 'special', 1); soft(S, '#ffffff', 16, 0.4); S.tint('#dff4ff', 0.3, 60); S.sfx('explode'); S.shake(6, 20);
    fx.ring(rue.x, g - 24, ICE, 4, 60, 18); fx.ring(rue.x, g - 24, '#ffffff', 3, 36, 14); S.pose(rue, 'hurt'); rue.tremble = 1;
    for (let i = 0; i < 12; i++) { fx.spark(rue.x - 10 + (i * 7) % 20, g - 6 - (i * 11) % 40, i % 2 ? '#ffffff' : ICE, 4, 1.2); yield 4; }
    yield* say(S, 'isolde', '借来的脸，还回去。', { pose: 'special', keep: true, cps: 8, hold: 10 });
    // the frost cracks off her; she runs for the edge of the bridge and throws herself off it, into the crack
    rue.tremble = 0; fx.debris(rue.x, g - 24, ICE, 14); S.sfx('perfect'); S.cut([iso, rue], { zmax: 1.6, margin: 60 }); yield 10;
    yield* S.walk(rue, 440, 3.4, 'run'); S.jumpTo(rue, 500, g + 90, 30, 26, 'fall'); yield 30; rue.hidden = true; S.pose(iso, 'guard'); yield 30;
    S.music('cut'); yield* S.close(20, '#ffffff');
  });

  // ================================================================= why it fails here
  MV.scene('e15_f_turn', function* (S) {
    const set = MV.P('crater_ship'); S.use(set); S.bars = 1; S.fadeA = 1; S.fadeCol = '#fff'; S.fade(0, 30); floor(S); const g = set.ground; cuts(S); S.music('silence'); S.tintCol = DARK; S.tintA = 0.14;
    dress(S, { skip: [262, 282, 318] });
    const H = muster(S, g, { skip: ['isolde', 'aldric', 'sora'] }), kael = H.kael;
    const rue = S.add('rue', { x: 322, face: -1, pose: 'kneeldown', z: 5, scale: 0.92, noAim: true }); rue.hidden = true;
    [[372, 0], [420, 1], [452, 0], [262, 1]].forEach((p, i) => S.add('dn' + i, { sheet: sol(i % 3), x: p[0], y: g - p[1] * 9, flat: true, face: -1, pose: 'down', z: p[1] ? 0 : 3, scale: p[1] ? 0.8 : 0.9, row: p[1] }));
    const v = vaelAt(S, 380, g - 320);
    S.camSet(240, 135, 1); S.camTo(250, 138, 1.06, 200, 'lin'); yield 80;
    S.tween(v, { y: g - 56, x: 372 }, 200, 'io'); S.sfx('awaken'); yield 100;
    // off the bridge, down the violet crack: the face-thief lands on her knees at his feet, frost still falling off her
    { const y0 = -30, tr = { a: 1 }; rue.hidden = false; rue.y = y0; S.pose(rue, 'fall'); S.sfx('dash');
      S.addDraw((c, cx, cy) => { if (tr.a <= 0) return; c.globalAlpha = 0.7 * tr.a; for (let k = 0; k < 24; k++) { c.fillStyle = k % 3 ? VIO : '#e4d8ff'; c.fillRect(Math.round(rue.x - cx), Math.round(y0 + (rue.y - y0) * k / 24 - cy), 2, 4); } c.globalAlpha = 1; }, 4);
      for (let k = 1; k <= 20; k++) { const e = (k / 20) * (k / 20); rue.y = y0 + (g - y0) * e; yield 1; } rue.y = g; S.pose(rue, 'kneeldown'); S.sfx('land'); fx.ring(rue.x, g, VIO, 3, 30, 14); fx.debris(rue.x, g - 20, ICE, 6); S.tween(tr, { a: 0 }, 20, 'lin'); }
    S.cut([rue, v], { zmax: 1.5, margin: 30 }); yield 90;
    S.shot(rue, 3.0, 0, -6); solo(S, [rue]);
    yield* say(S, 'rue', '……他们没有咬。', { pose: 'kneelup', keep: true, cps: 8, hold: 10 });
    // he looks down at her, over her bowed head; then he lights his candle, and for the first time we see his face
    VO(S, v, 1.44, -44); S.pose(v, 'headdown'); S.camTo(S.cam.x - 6, S.cam.y, S.cam.z * 1.04, 300, 'lin'); yield 40;
    const key = vaelKey(S, v); S.pose(v, 'idle'); S.sfx('blip', 300); S.tween(key, { c: 1, a: 1 }, 24, 'out'); yield 20;
    VK(S, v, 2.3, 520);
    yield* say(S, 'vael', '从前每一盏灯，我只须借一张脸，它便自己烧尽了。', { cps: 7, still: true, hold: 20, push: 0 });
    // the line starts on them, three layers standing in one row, and ends on him, close, the candle under his face
    S.cut([H.nyra, kael, H.sen], { zmax: 2.6, margin: 30 }); S.camTo(S.cam.x - 4, S.cam.y, S.cam.z * 1.04, 200, 'lin'); yield 30;
    S.fork(function* () { yield 110; VK(S, v, 2.5, 360, 6); S.pose(v, 'think'); });
    yield* say(S, 'vael', '……三根灯芯，彼此恨了九十六年，竟烧成一朵火。', { cps: 7, still: true, hold: 40, push: 0 });
    S.shot(H.hollis, 3.0, 0, 8); solo(S, [H.hollis, H.brakk]); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 300, 'lin');
    yield* say(S, 'hollis', '谁说不恨？天空层欠地表九十六年的水，我一笔都没划掉。', { pose: 'cross', keep: true, cps: 11 });
    S.shot(H.nyra, 3.0, 0, -6); solo(S, [H.nyra, kael]);
    yield* say(S, 'nyra', '……会还的。', { cps: 8, hold: 6 });
    S.shot(kael, 3.1, 0, 6); solo(S, [kael]);
    yield* say(S, 'kael', '听见没？这是我们自己的账。轮不到你来收。', { pose: 'point', keep: true, cps: 11, hold: 10 });
    S.pose(kael, 'guard');
    // he comes down to the floor himself, past the one who failed him; she reaches for him and he does not look
    VK(S, v, 2.4, 200); S.pose(v, 'angry'); v.tremble = 1; yield 30; v.tremble = 0;
    yield* say(S, 'vael', '……那就，一起熄灭。', { cps: 6, still: true, push: 0 });
    // he closes his hand on the flame
    S.sfx('tele'); key.c = 0; S.tween(key, { a: 0 }, 16, 'in'); fx.spark(v.x + v.face * 14 * v.nom, v.y - 50 * v.nom, '#9a90aa', 6, 0.8); yield 24;
    S.pose(v, 'idle');
    S.music('boss'); S.camSet(260, 135, 1.05); S.tween(v, { y: g - 4, x: 400 }, 70, 'in'); S.sfx('dash');
    S.fork(function* () { yield 20; S.pose(rue, 'reach'); rue.face = 1; });
    yield 70; v.fly = false; S.shake(10, 30); S.sfx('explode'); fx.ring(v.x, g, VIO, 4, 80, 22); fx.ring(v.x, g, '#ffffff', 4, 50, 14); for (let k = 0; k < 4; k++) fx.dust(v.x, g, 3, k % 2 ? 1 : -1);
    H.list.forEach((h, i) => S.fork(function* () { yield (i * 3) % 12; S.pose(h, 'brace'); yield 30; S.pose(h, 'guard'); }));
    yield 60; S.cut([rue, v], { zmax: 1.5, margin: 30 }); S.pose(rue, 'headdown'); yield 60;
  });

  // ================================================================= Vael fights
  MV.scene('e15_g_vael', function* (S) {
    const set = MV.P('crater_ship'); S.use(set); S.bars = 1; floor(S); const g = set.ground; cuts(S); S.music('finale_battle'); S.tintCol = DARK; S.tintA = 0.16;
    dress(S, { skip: [262, 282, 318, 360, 420, 462] });
    const v = vaelAt(S, 340, g, { fly: false, shadow: true, face: -1, scale: 1.35 });
    const K = {}; [['rook', 150], ['brakk', 110], ['sen', 200], ['nami', 70], ['nyra', 40], ['pyra', 20], ['kael', 240]].forEach(c => { K[c[0]] = S.add(c[0], { x: c[1], face: 1, pose: 'guard', noAim: true, home: c[1] }); });
    const others = S.actors.filter(a => a !== v);
    const hideOthers = keep => others.forEach(a => { a.hidden = keep.indexOf(a) < 0; });
    const showAll = () => others.forEach(a => { a.hidden = false; });
    const vcut = (list, m) => { S.cut(list, { zmax: 1.45, margin: m || 34 }); S.camSet(S.cam.x, S.cam.y - 8, S.cam.z); };   // Vael's horns clear of the top of the frame
    // the stand-off: the line of them, and the thing that came down to put them out
    S.camSet(240, 135, 1); S.camTo(240, 138, 1.06, 200, 'lin'); yield 90;
    S.cut([K.brakk, K.rook, K.sen, K.kael], { zmax: 2.3, margin: 30 }); S.camTo(S.cam.x + 4, S.cam.y, S.cam.z * 1.05, 140, 'lin'); yield 80;
    VC(S, v); S.pose(v, 'guard'); S.aura(v, VIO, 70); S.sfx('awaken'); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.04, 110, 'lin'); yield 100;
    yield 6;
  });
  // (played here: Vael, with the heroes striking in one after another, js/story/boss-vael.js; the film's four exchanges)
  MV.scene('e15_g2_weight', function* (S) {
    const set = MV.P('crater_ship'); S.use(set); S.bars = 1; floor(S); const g = set.ground; cuts(S); S.music('finale_battle'); S.tintCol = DARK; S.tintA = 0.16;
    dress(S, { skip: [262, 282, 318, 360, 420, 462] });
    const v = vaelAt(S, 340, g, { fly: false, shadow: true, face: -1, scale: 1.35 });
    const K = {}; [['rook', 150], ['brakk', 110], ['sen', 200], ['nami', 70], ['nyra', 40], ['pyra', 20], ['kael', 240]].forEach(c => { K[c[0]] = S.add(c[0], { x: c[1], face: 1, pose: 'guard', noAim: true, home: c[1] }); });
    const others = S.actors.filter(a => a !== v);
    const hideOthers = keep => others.forEach(a => { a.hidden = keep.indexOf(a) < 0; });
    const showAll = () => others.forEach(a => { a.hidden = false; });
    const vcut = (list, m) => { S.cut(list, { zmax: 1.45, margin: m || 34 }); S.camSet(S.cam.x, S.cam.y - 8, S.cam.z); };   // Vael's horns clear of the top of the frame
    const al = K.rook, br = K.brakk, se = K.sen, na = K.nami, ny = K.nyra, py = K.pyra, ka = K.kael; v.x += 34; S.fadeA = 1; S.fade(0, 8);
    // his answer: the weight of the Crown, a crown-ring the size of the field falling on the whole line
    showAll(); const LINE = [[py, 48], [ny, 72], [na, 96], [al, 124], [br, 152], [se, 182], [ka, 226]];
    LINE.forEach(q => { const a = q[0]; a.x = q[1]; a.y = g; a.face = 1; S.pose(a, 'guard'); a.tremble = 0; });
    const ring = crushRing(S, 136, 118), crk = cracks(S, v.x - 26, -1), crk2 = cracks(S, v.x + 26, 1);
    VC(S, v); S.pose(v, 'special', 0); v.tremble = 1; S.sfx('charge'); S.tint(DARK, 0.25, 60); yield 50;
    S.sub = { who: 'vael', name: MV.nameOf('vael'), col: MV.colOf('vael'), text: '王冠之重', n: 99, sys: false, a: 0 }; S.sfx('roar'); yield 70; S.sub = null;
    // the line of them, and the ring forming over their heads
    S.raw(140, g - 56, 1.7); ring.y = g - 118; S.tween(ring, { a: 1 }, 24, 'lin'); LINE.forEach((q, i) => S.fork(function* () { yield i * 3; S.pose(q[0], 'lookup'); }));
    S.pose(v, 'special', 1); v.tremble = 0; S.sfx('awaken'); yield 40;
    S.speed = 0.5; S.tween(ring, { y: g - 6 }, 22, 'in'); yield 22;
    // it lands
    S.impact(2); S.shake(14, 90); S.sfx('explode'); const gv = gravity(S, 0, 300); S.tween(gv, { a: 1 }, 20, 'lin');
    S.tween(ring, { k: 1 }, 70, 'out'); S.tween(crk, { k: 1 }, 50, 'out'); S.tween(crk2, { k: 0.5 }, 50, 'out');
    LINE.forEach(q => { S.pose(q[0], 'hurt'); q[0].tremble = 1; fx.dust(q[0].x, g, 3, 1); fx.dust(q[0].x, g, 3, -1); });
    for (let k = 0; k < 6; k++) fx.debris(30 + k * 40, g, '#8163bc', 4);
    yield 16;
    LINE.forEach(q => { S.pose(q[0], q[0] === ka || q[0] === br ? 'kneel' : 'kneeldown'); });
    yield 40; S.speed = 1; S.tween(ring, { a: 0.4 }, 60, 'lin');
    // the mountain on one knee: Brakk's face under the weight
    S.shot(br, 3.0, 0, 6); solo(S, [br]); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 90, 'lin'); yield 80;
    // everyone is down on a knee before he speaks
    vcut([br, se, ka, v], 30); yield 40;
    // and him from below, the violet of the Crown's weight on his face
    const kl = vaelKey(S, v); kl.a = 0.8; S.pose(v, 'idle'); VK(S, v, 2.2, 320, -4);
    yield* say(S, 'vael', '跪下。九个世界，都是这样跪的。', { cps: 7, still: true, hold: 10, push: 0 });
  });

  // ================================================================= hands; the three layers' strike; the Storm Pierce
  MV.scene('e15_h_rise', function* (S) {
    const set = MV.P('crater_ship'); S.use(set); S.bars = 1; floor(S); const g = set.ground; cuts(S); S.music('silence'); S.tintCol = DARK; S.tintA = 0.25;
    dress(S, { skip: [262, 282, 318, 360, 420, 462] });
    const v = vaelAt(S, 350, g, { fly: false, shadow: true, face: -1, scale: 1.35, pose: 'special' });
    const P = {}; [['pyra', 22], ['ferra', 48], ['nami', 76], ['nyra', 104], ['rook', 130], ['brakk', 160], ['sen', 186], ['hollis', 212], ['kael', 240]].forEach(c => { P[c[0]] = S.add(c[0], { x: c[1], face: 1, pose: 'kneel', noAim: true }); P[c[0]].tremble = 1; });
    S.tintA = 0.16; const ka = P.kael, gv = gravity(S, 0, 300); gv.a = 1; cracks(S, v.x - 26, -1, { k: 1 }); cracks(S, v.x + 26, 1, { k: 0.5 });
    const ck = { k: 0, top: 62 }; crownMark(S, v, ck);
    S.camSet(240, 135, 1); S.camTo(240, 140, 1.05, 200, 'lin'); yield 70;
    S.shot(ka, 3.2, 0, 6); solo(S, [ka]); S.pose(ka, 'kneelup'); yield 40; S.pose(ka, 'rise', 0); yield 30; S.pose(ka, 'kneel'); S.sfx('land'); yield 30;
    // hands: the Sky reaches for Deepline, the Surface lifts Deepline, nobody stands up alone
    const lift = function* (a, b, line, who) {
      S.cut([a, b], { zmax: 3.4, margin: 24 }); solo(S, [a, b]); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.04, 120, 'lin');
      a.face = b.x > a.x ? 1 : -1; S.pose(a, 'reach'); yield 40; S.pose(b, 'kneelup'); b.face = -a.face; yield 20;
      if (line) { const sp = S.who(who || a); S.shot(sp, 3.8, 0, sp.face * 8); solo(S, [sp]); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 140, 'lin'); yield* say(S, who || a, line, { pose: 'reach', keep: true, cps: 9, push: 0 }); S.cut([a, b], { zmax: 3.4, margin: 24 }); solo(S, [a, b]); }
      S.pose(a, 'rise', 1); S.pose(b, 'rise', 1); yield 16; a.tremble = b.tremble = 0; S.pose(a, 'brace'); S.pose(b, 'brace'); gv.a = Math.max(0.3, gv.a - 0.22); yield 30; a.face = b.face = 1;
    };
    yield* lift(P.brakk, P.sen, '你赢过我。第二轮。');
    S.shot(P.sen, 3.8, 0, 8); solo(S, [P.sen]); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 100, 'lin');
    yield* say(S, P.sen, '……第三轮。', { pose: 'brace', keep: true, cps: 7, push: 0 });
    S.shot(P.brakk, 3.6, 0, 8); solo(S, [P.brakk]); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 100, 'lin');
    yield* say(S, P.brakk, '……第三轮。', { pose: 'cross', keep: true, cps: 6, hold: 6, push: 0 }); S.pose(P.brakk, 'brace');
    yield* lift(P.nyra, P.rook, '站起来，深线的。你比看着沉。');
    S.shot(P.rook, 3.8, 0, 8); solo(S, [P.rook]);
    yield* say(S, P.rook, '里面人多嘛。', { pose: 'cheer', keep: true, cps: 10, push: 0 }); S.pose(P.rook, 'brace');
    yield* lift(P.pyra, P.ferra, '粉碎场的，手给我。');
    // and Kael, the last one down: the old man's hand again, blood on the knuckles
    yield* MV.ep15.hand(S, ka); yield* lift(P.hollis, ka, null);
    // he laughs first, blood on his teeth
    S.shot(ka, 3.8, 0, 8); solo(S, [ka]); S.pose(ka, 'headdown'); S.shake(1, 30); yield 10;
    yield* say(S, 'kael', '……哈。哈哈。', { pose: 'headdown', keep: true, cps: 8, push: 0 });
    S.pose(ka, 'brace');
    yield* say(S, 'kael', '一天两回了。', { pose: 'talk', keep: true, cps: 9, push: 0 }); S.pose(ka, 'brace');
    S.shot(P.hollis, 3.8, 0, 8); solo(S, [P.hollis]);
    yield* say(S, 'hollis', '别习惯。', { pose: 'cross', keep: true, cps: 7, hold: 6, push: 0 }); S.pose(P.hollis, 'brace'); gv.a = 0.15;
    Object.keys(P).forEach(id => { P[id].tremble = 0; if (P[id].pose === 'kneel') S.pose(P[id], 'brace'); });
    S.cut([P.hollis, P.brakk, P.sen], { zmax: 2.6, margin: 30 });
    S.music('resolve');
    yield* say(S, 'hollis', '这一场，记分。', { pose: 'brace', keep: true, cps: 9 });
    S.shot(ka, 2.8, 0, 6); solo(S, [ka, P.sen]);
    yield* say(S, 'kael', '记谁的？', { pose: 'brace', keep: true, cps: 9 });
    S.shot(P.hollis, 3.0, 0, 6); solo(S, [P.hollis]);
    yield* say(S, 'hollis', '三层，记一样的分。', { pose: 'brace', keep: true, cps: 8, hold: 10 });
    // the board of the Tournament of Three Layers: this time all three play on one side
    S.camSet(240, 135, 1); S.tween(gv, { a: 0 }, 40, 'lin'); S.tint(DARK, 0.16, 40);
    S.scoreboard({ sky: { pts: 0, team: ['yara', 'nyra'] }, surface: { pts: 0, team: ['brakk', 'hollis', 'pyra'] }, deep: { pts: 0, team: ['kael', 'sen', 'rook'] }, goal: 3, text: '加赛 · 三层 对 君主维尔', x: 60 });
    Object.keys(P).forEach(id => S.pose(P[id], 'guard')); yield 90;
    yield 6;
  });
  // (played here: the three layers score, one each, js/story/boss-vael.js)
  MV.scene('e15_h2_pierce', function* (S) {
    const set = MV.P('crater_ship'); S.use(set); S.bars = 1; floor(S); const g = set.ground; cuts(S); S.music('silence'); S.tintCol = DARK; S.tintA = 0.25;
    dress(S, { skip: [262, 282, 318, 360, 420, 462] });
    const v = vaelAt(S, 350, g, { fly: false, shadow: true, face: -1, scale: 1.35, pose: 'special' });
    const P = {}; [['pyra', 22], ['ferra', 48], ['nami', 76], ['nyra', 104], ['rook', 130], ['brakk', 160], ['sen', 186], ['hollis', 212], ['kael', 240]].forEach(c => { P[c[0]] = S.add(c[0], { x: c[1], face: 1, pose: 'kneel', noAim: true }); P[c[0]].tremble = 1; });
    S.tintA = 0.16; const ka = P.kael, gv = gravity(S, 0, 300); gv.a = 1; cracks(S, v.x - 26, -1, { k: 1 }); cracks(S, v.x + 26, 1, { k: 0.5 });
    const ck = { k: 0, top: 62 }; crownMark(S, v, ck);
    const br = P.brakk, se = P.sen; Object.keys(P).forEach(id => { P[id].tremble = 0; S.pose(P[id], 'guard'); }); gv.a = 0; ck.k = 0.5; v.fly = true; v.y = g - 10; S.pose(v, 'hurt'); S.music('resolve'); S.fadeA = 1; S.fade(0, 8);
    // the Storm Pierce (the board goes first; the banner; then the hand)
    yield 20; ka.noTidy = true; ka.x = 200; ka.face = 1;
    // out of every horn in the world, Coda on the last line of the song, drawing breath for the last note
    S.camSet(200, 144, 1.5); S.camTo(206, 144, 1.55, 200, 'lin');
    yield* say(S, 'coda', '♪ ……一样的饼，夜里，同一口——', { cps: 9, push: 0 });
    const hand = { on: 1 };
    S.addDraw((c, cx, cy, t) => { if (!hand.on || ka.hidden) return; const x = Math.round(ka.x + ka.face * 10 * ka.scale - cx), y = Math.round(ka.y - 20 * ka.scale - cy);
      art.glow(c, x, y, 7 + (t % 5), GOLD, 0.8); c.fillStyle = '#ffffff'; c.fillRect(x - 1, y - 1, 3, 3);
      for (let i = 0; i < 5; i++) { let px = x, qy = y; const a0 = ((t * 37 + i * 71) % 628) / 100; c.fillStyle = i % 2 ? '#ffffff' : GOLD; for (let s = 0; s < 5; s++) { px += Math.cos(a0 + ((s * 13 + t) % 5) * 0.6) * 2.4; qy += Math.sin(a0 * 1.3 + ((s * 7 + t) % 5) * 0.6) * 2.4; c.fillRect(Math.round(px), Math.round(qy), 1, 1); } } }, 9);
    S.cut([ka, v], { zmax: 1.35, margin: 40 }); solo(S, [ka, v]); yield* MV.ep15.pierce(S, ka); S.cutin('kael', 80, { art: 'ult_kael', side: 'l', col: GOLD });
    S.pose(ka, 'charge'); S.aura(ka, GOLD, 120); S.sfx('charge'); yield 84;
    S.shot(ka, 3.2, 0, 10); solo(S, [ka]); S.sub = { who: 'kael', name: MV.nameOf('kael'), col: MV.colOf('kael'), text: '雷穿', n: 99, sys: false, a: 0 }; S.sfx('zap'); yield 56; S.sub = null;
    // and it goes up; Kael goes with it
    { const sub = { who: 'coda', name: MV.nameOf('coda'), col: MV.colOf('coda'), text: '♪ ——钟——！ ♪', n: 99, sys: false, a: 0 }; S.sub = sub; S.fork(function* () { yield 90; if (S.sub === sub) S.sub = null; }); }
    S.cut([ka, v], { zmax: 1.35, margin: 50 }); solo(S, [ka, v]); S.speedLines(true, GOLD);
    yield* dashTo(S, ka, v.x - 10, 7); S.speed = 0.35; S.pose(ka, 'a4', 1); ka.face = 1; S.impact(3); hand.on = 0;
    S.bolt(ka.x, g - 22, v.x + 60, g - 30, GOLD); S.bolt(ka.x, g - 26, v.x + 50, g - 50, '#ffffff'); S.lightning(v.x, GOLD); S.hit(v, { col: GOLD, heavy: true, shake: 12, stop: 14 });
    fx.ring(v.x, g - 30, GOLD, 4, 90, 24); fx.ring(v.x, g - 30, '#ffffff', 4, 54, 16); ck.k = 1; S.pose(v, 'hurt'); soft(S, '#fff6c8', 20, 0.45);
    yield 16;
    // straight through him: Kael comes out the far side and holds the thrust, his back to the Crown
    const kx0 = ka.x; ka.x = v.x + 48; ka.face = 1; S.pose(ka, 'a4', 1); fx.ghost(SW.mvSheet(ka.sheet, 'dash') || ka.sheet, 'dash', 0, (kx0 + ka.x) / 2, ka.y, false);
    S.bolt(kx0, g - 22, ka.x + 8, g - 22, GOLD); S.cut([v, ka], { zmax: 1.6, margin: 44 }); solo(S, [v, ka]); yield 40; S.speed = 1; S.speedLines(false); yield 30;
    // and the Crown goes down: he drops to one knee on the cracked floor, and the frame holds on it
    v.fly = false; S.pose(v, 'hurt'); S.tween(v, { y: g }, 10, 'in'); yield 10; S.pose(v, 'kneel'); v.rot = 0; S.tween(v, { rot: -0.12 }, 8, 'out');
    fx.dust(v.x, g, 4, 1); fx.dust(v.x, g, 4, -1); fx.ring(v.x, g, VIO, 4, 60, 18); fx.debris(v.x, g, '#8163bc', 8); S.shake(10, 24); S.sfx('explode'); S.impact(4); S.freeze = 22; yield 34;
    v.tremble = 1; ka.face = -1; S.pose(ka, 'guard');
    [br, se].forEach(a => { a.noTidy = false; }); S.cut([v, ka], { zmax: 1.35, margin: 40 }); solo(S, [v, ka]); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.04, 120, 'lin'); yield 70;
    S.shot(ka, 2.8, 0, -10); solo(S, [ka]);
    yield* say(S, 'kael', '这顶王冠……归粉碎场了。', { pose: 'guard', keep: true, cps: 10, hold: 60 });
  });

  // ================================================================= the Crown cracks; he goes
  MV.scene('e15_i_escape', function* (S) {
    const set = MV.P('crater_ship', ['crown_break']); S.use(set); S.bars = 1; floor(S); const g = set.ground; cuts(S); S.music('vael'); S.tintCol = DARK; S.tintA = 0.12;
    dress(S, { skip: [318, 360] });
    const H = muster(S, g, { skip: ['kael', 'isolde', 'aldric', 'sora'] }), v = vaelAt(S, 360, g, { fly: false, shadow: true, face: -1, scale: 1.35, pose: 'kneel' }); v.tremble = 1; v.rot = -0.12;
    const ka = S.add('kael', { x: 300, face: 1, pose: 'guard', z: 5, scale: 0.92, noAim: true });
    const rue = S.add('rue', { x: 418, face: -1, pose: 'kneeldown', z: 2, scale: 0.86, noAim: true });
    const ck = { k: 1, top: 62 }; crownMark(S, v, ck);
    // up over the crater the crown-ship splits along the same line
    S.fork(function* () { yield 120; set.layers[1].alpha = 1; set.layers[0].alpha = 0; floor(S, true); });   // under the plate: from here on the ship above them is split
    yield* S.plate('crown_break', 200, { z0: 1.0, z1: 1.1, py: 0.2, fin: 24, fout: 30 });
    S.camSet(240, 135, 1); S.sfx('explode'); S.shake(6, 60); S.fork(function* () { for (let i = 0; i < 20; i++) { fx.debris(80 + ((i * 137) % 320), 20 + ((i * 53) % 40), i % 3 ? '#5a4a7a' : VIO, 2 + (i % 2)); yield 8; } }); yield 80;
    VC(S, v); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.04, 200, 'lin'); yield 30; v.tremble = 0;
    yield* say(S, 'vael', '……', { cps: 3, still: true, hold: 10, push: 0 });
    v.fly = true; S.pose(v, 'idle'); S.tween(v, { rot: 0 }, 20, 'out'); solo(S, [v]); S.tween(v, { y: g - 40 }, 80, 'io'); S.camTo(v.x - 6, g - 40 - 0.3 * 270 / S.cam.z, S.cam.z, 80, 'io'); yield 90;
    yield* say(S, 'vael', '总有一天，我会带着更强的战士回来。', { cps: 7, still: true, hold: 20, push: 0 });
    S.shot(ka, 3.0, 0, 6); solo(S, [ka]); S.pose(ka, 'idle');
    yield* say(S, 'kael', '来吧。三层大比，给你留个位置。', { pose: 'point', keep: true, cps: 10, hold: 10 });
    // he goes up toward the seam as if there were a stair only he can see; he does not look down at the one he leaves on her knees
    const seam = { a: 0, w: 0 }; S.addDraw((c, cx, cy, t) => { if (seam.a <= 0) return; const L = 220 * seam.w; for (let x = 360 - L; x < 360 + L; x += 2) { const y = 16 + Math.round(Math.sin(x * 0.07) * 2); art.glow(c, Math.round(x - cx), Math.round(y - cy), 5, VIO, 0.3 * seam.a); c.fillStyle = (x + (t >> 2)) % 6 < 3 ? '#e4d8ff' : VIO; c.fillRect(Math.round(x - cx), Math.round(y - cy), 2, 2); } }, -50);
    S.camSet(240, 135, 1); S.sfx('tele'); S.tween(seam, { a: 1, w: 1 }, 40, 'out'); S.tween(v, { y: g - 210, alpha: 0 }, 200, 'in');
    S.fork(function* () { for (let i = 0; i < 20; i++) { fx.spark(v.x, v.y - 30, VIO, 6, 2); yield 10; } });
    S.fork(function* () { yield 30; S.pose(rue, 'reach'); rue.face = -1; yield 130; S.pose(rue, 'kneelup'); });
    yield 200; v.hidden = true; S.tint(DARK, 0, 160);
    // she gets up. Kael walks over and holds out his hand, open, with nothing in it
    S.pose(rue, 'rise', 1); yield 12; S.pose(rue, 'idle'); rue.face = -1;
    S.cut([ka, rue], { zmax: 2.2, margin: 40 }); yield* S.walk(ka, rue.x - 40, 0.8, 'walk'); ka.face = 1; yield* MV.ep15.offer(S, ka); S.pose(ka, 'offer'); yield 30;
    S.shot(rue, 3.2, 0, -6); solo(S, [rue]); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.04, 160, 'lin'); yield 110;
    // then she turns, and runs, and jumps: she catches the trailing edge of the seam as it closes and pulls herself up into it, alone
    S.camSet(380, 124, 1.15); rue.face = 1; S.sfx('dash'); S.go(rue, 446, 2.6, 'run'); yield 12; S.jumpTo(rue, 468, 20, 30, 30); yield 30; rue.hidden = true; fx.ring(468, 18, VIO, 3, 24, 14); S.sfx('tele');
    S.tween(seam, { w: 0, a: 0 }, 40, 'in'); yield 46; S.music('calm');
    S.shot(ka, 3.0, 0, 6); solo(S, [ka]); S.pose(ka, 'offer');
    yield* say(S, 'kael', '……这只手，一直伸着。', { pose: 'offer', keep: true, cps: 8, hold: 16 });
    S.pose(ka, 'idle');
    S.cut([H.rook, H.fenn, H.brann], { zmax: 2.4, margin: 30 });
    yield* say(S, 'rook', '……走了？', { cps: 9 });
    yield* say(S, 'fenn', '走了。', { cps: 7 });
    S.shot(H.brann, 2.9, 0, 6); solo(S, [H.brann]);
    yield* say(S, 'brann', '我还没打够。', { pose: 'fist', keep: true, cps: 9 });
    S.camSet(240, 135, 1); S.camTo(240, 135, 1.04, 200, 'lin'); S.music('home');
    [H.rook, ka, H.pyra, H.ferra, H.brakk, H.nami].forEach((a, i) => hurray(S, a, 3, 10 + i * 12));
    H.list.forEach((h, i) => { if ([H.rook, H.pyra, H.ferra, H.brakk, H.nami].indexOf(h) < 0) S.fork(function* () { yield (i * 9) % 40; S.pose(h, i % 2 ? 'cheer' : 'lookup'); }); });
    yield 140; yield* S.close(80, '#ffffff');
  });

  // ================================================================= morning in the Crusher Yard
  MV.scene('e15_j_morning', function* (S) {
    S.open('yard', { fade: 110, col: '#ffffff' });
    // morning: the yard's night sky swapped for a dawn one while this scene draws (the shared set and theme are put back after every frame)
    { const base = S.set, th = art.themes[base.zone.theme]; let dawn = null;
      const mkDawn = () => { const b = th && art.bg[th.bg], w = b && (b.naturalWidth || b.width), h = b && (b.naturalHeight || b.height); if (!w || !h) return null; const pr = SW.canvas(w, h), x = pr[1]; x.drawImage(b, 0, 0); x.globalCompositeOperation = 'source-atop'; const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,176,128,0.62)'); gr.addColorStop(0.55, 'rgba(255,214,168,0.48)'); gr.addColorStop(1, 'rgba(255,232,200,0.3)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'lighter'; const sun = x.createRadialGradient(w * 0.7, h * 0.55, 0, w * 0.7, h * 0.55, h * 0.5); sun.addColorStop(0, 'rgba(255,220,160,0.55)'); sun.addColorStop(1, 'rgba(255,200,140,0)'); x.fillStyle = sun; x.fillRect(0, 0, w, h); return pr[0]; };
      if (th) { const wrap = Object.create(base); wrap.draw = function (ctx, cx, cy, vw, vh) { const keep = [th.sky, th.dim, art.bg[th.bg]]; if (!dawn) dawn = mkDawn(); th.sky = ['#f2a77e', '#ffe0b2']; th.dim = 0.12; if (dawn) art.bg[th.bg] = dawn; try { base.draw.call(this, ctx, cx, cy, vw, vh); } finally { th.sky = keep[0]; th.dim = keep[1]; art.bg[th.bg] = keep[2]; } }; S.set = wrap; } }
    const x0 = 120, g = S.gy(x0); cuts(S); S.music('ending');
    S.props([['scrap', x0 - 100, { w: 70, h: 34, z: -3, v: 2 }], ['crate', x0 + 50, { n: 2, z: -2 }], ['barrel', x0 + 68, { col: 'rust', z: -2 }], ['barrel', x0 + 318, { col: 'blue', z: -1.5 }], ['barrel', x0 + 332, { col: 'blue', z: -1.6 }],
      ['campfire', x0 + 125, { w: 12, smoke: true }], ['crate', x0 - 48, { w: 22, h: 11, z: -0.6, v: 3 }], ['crate', x0 + 216, { w: 22, h: 11, z: -0.6, v: 5 }],
      ['scrap', x0 + 444, { w: 60, h: 30, z: -3, v: 5 }], ['sign', x0 - 84, { text: '粉碎场', col: '#3a2a1a', tc: '#ffd98a', z: -2 }], ['car', x0 + 408, { col: '#6a7f5a', z: -2.5 }], ['rubble', x0 - 80, { w: 26, z: 1 }]]);
    S.tint('#ffc890', 0.16, 1);
    const ka = S.add('kael', { x: x0 + 90, pose: 'sleep', face: 1 }); S.bedroll(x0 + 90, { col: '#7a5a3a', zz: true });
    const rook = S.add('rook', { x: x0 + 160, pose: 'sleep', face: -1 }); S.bedroll(x0 + 160, { col: '#2e6a64', mat: '#a8a08a' });
    const ferra = S.add('ferra', { x: x0 + 20, face: -1, pose: 'idle' }); S.add('fenn', { x: x0 + 216, y: g - 10, flat: true, face: -1, pose: 'sit', z: -0.4 });
    S.bounds(20, x0 + 440);
    S.camSet(x0 + 80, g - 40, 1.3); S.camTo(x0 + 90, g - 40, 1.38, 300, 'lin'); yield 100; S.place('粉碎场', '第二天早上', 200); yield 120;
    S.shot(ferra, 2.6, 0, -8);
    yield* say(S, 'ferra', '铜一堆。铁一堆。尖的另算……', { pose: 'point', cps: 10, hold: -10 });
    S.cut([ka, rook], { zmax: 2.6, margin: 30 }); S.emote(rook, '...', 160);
    yield* say(S, 'rook', '……全体鲁克……开饭……', { pose: 'sleep', keep: true, still: true, cps: 8, hold: -20 });
    // footsteps: the Sky and the Surface walk into the yard with water
    const nyra = S.add('nyra', { x: x0 + 420, face: -1, noTidy: true }), hol = S.add('hollis', { x: x0 + 456, face: -1, noTidy: true });
    S.camSet(x0 + 220, g - 40, 1.5); S.go(hol, x0 + 284, 0.9, 'walk'); yield* S.walk(nyra, x0 + 250, 0.9, 'walk'); nyra.noTidy = hol.noTidy = false; yield 20;
    S.cut([ka, nyra, hol], { zmax: 2.2, margin: 30 });
    yield* say(S, 'hollis', '天空层的水，今早送下来了。', { cps: 10 });
    S.shot(hol, 2.9, 0, -8); solo(S, [hol, nyra]);
    yield* say(S, 'hollis', '第一笔……划掉。', { pose: 'think', keep: true, cps: 8, hold: 10 });
    S.shot(nyra, 2.9, 0, -8); solo(S, [nyra, hol]);
    yield* say(S, 'nyra', '还剩九十五年，零三百六十四天。', { cps: 11 });
    // the boy on the bedroll wakes up
    S.shot(ka, 3.0, 0, 0); solo(S, [ka]); yield 30; S.pose(ka, 'kneelup'); yield 30; S.pose(ka, 'sit');
    yield* say(S, 'kael', '慢慢还。反正我们又不搬走。', { pose: 'sit', keep: true, cps: 10 });
    S.pose(ka, 'rise', 1); yield 16; S.pose(ka, 'idle');
    // the one more thing on the heap: a shard of dark violet stuff, curved, cold, one edge very sharp and one edge broken
    S.cut([ferra, ka], { zmax: 2.2, margin: 34 }); ferra.face = -1;
    const shard = { on: 0 }; S.addDraw((c, cx, cy) => { if (!shard.on || ferra.hidden) return; const x = Math.round(ferra.x + ferra.face * 9 - cx), y = Math.round(ferra.y - 38 - cy); art.glow(c, x, y, 8, VIO, 0.45); c.fillStyle = '#1a0a30'; c.fillRect(x - 2, y - 7, 4, 10); c.fillStyle = '#6a3ab8'; c.fillRect(x - 1, y - 6, 2, 8); c.fillStyle = '#e4d8ff'; c.fillRect(x - 1, y - 7, 1, 3); }, 9);
    S.pose(ferra, 'lookup'); shard.on = 1; S.sfx('blip', 500); yield 30;
    yield* say(S, 'ferra', '尖的那堆……今天又多一件。', { pose: 'lookup', keep: true, cps: 9 });
    // a piece of a crown, tossed among the rest: a saw blade with three teeth missing, the lid of a boiler
    shard.on = 0; S.pose(ferra, 'a1', 1); S.sfx('swing'); fx.spark(ferra.x - 30, g - 8, VIO, 5, 1.5); yield 24; S.pose(ferra, 'idle');
    yield* say(S, 'ferra', '这儿的东西，都被人扔过一回。', { pose: 'cross', keep: true, cps: 9 });
    S.shot(ka, 3.0, 0, 6); solo(S, [ka, ferra]);
    yield* say(S, 'kael', '国王也是？', { pose: 'think', keep: true, cps: 8 });
    S.shot(ferra, 2.9, 0, -6); solo(S, [ferra, ka]);
    yield* say(S, 'ferra', '国王最是。……铜。铁。', { pose: 'point', keep: true, cps: 8, hold: 6 });
    // the healer comes down the ramp with her coat over her arm
    const ma = S.add('maren', { x: x0 + 440, face: -1, noTidy: true }); S.frame([ka, ma], { frames: 30, zmax: 1.8 }); yield* S.walk(ma, x0 + 252, 1.0, 'walk'); ma.noTidy = false; S.pose(ma, 'idle'); ka.face = 1;
    S.cut([ka, ma], { zmax: 2.4, margin: 30 });
    yield* say(S, 'kael', '索拉呢？', { pose: 'idle', cps: 8 });
    yield* say(S, 'maren', '坐起来了。正抱怨她的风筝。', { pose: 'talk', cps: 9, hold: 6 });
    // and Rook wakes up to the one question he has
    S.shot(rook, 2.9, 0, 0); solo(S, [rook]); S.pose(rook, 'kneelup'); S.emote(rook, '?', 70); yield 30;
    yield* say(S, 'rook', '……开饭了？', { pose: 'kneelup', keep: true, cps: 9, hold: -10 });
    S.shot(ka, 2.6, 0, 10); solo(S, [ka, ferra]); ka.face = 1;
    yield* say(S, 'kael', '吃饱了，明年大比，深线还赢。', { pose: 'cheer', keep: true, cps: 10 });
    S.shot(nyra, 2.9, 0, -8); solo(S, [nyra, hol]);
    yield* say(S, 'nyra', '做梦。', { cps: 6, hold: 20 });
    S.camSet(x0 + 105, g - 40, 1.15); S.camTo(x0 + 105, g - 40, 1.1, 200, 'out'); hurray(S, ka, 2, 0); S.pose(hol, 'think'); yield 120;
    yield* S.close(100);
  });

  // ================================================================= EPILOGUE: COUNTING
  // somewhere in the dark between the worlds, the box Vael folded turns over and over; inside, Itsuki counts the folds, finds
  // the seventh gives the width of a hair, and grows a thorn tree the size of a thumb out of water and earth, the way they did
  // the count, on screen: seven violet pips (the seven folds of the box); n of them lit, the newest one flashing
  const tally = (S, st) => S.tops.push(c => { if (st.a <= 0.01) return; const w = c.canvas.width, h = c.canvas.height, k = w / 480, y = Math.round(h * 0.27), sz = Math.round(9 * k), gap = Math.round(17 * k), x0 = Math.round(w / 2 - 3 * gap);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = st.a; for (let i = 0; i < 7; i++) { const x = x0 + i * gap, on = i < st.n, nw = on && i === st.n - 1 && (S.t - st.t0) < 40;
      c.fillStyle = '#1a0a2a'; c.fillRect(x - sz / 2 - k, y - sz / 2 - k, sz + 2 * k, sz + 2 * k); c.fillStyle = on ? (nw && (S.t >> 2) % 2 ? '#ffffff' : '#d0a8ff') : '#3a2a50'; c.fillRect(x - sz / 2, y - sz / 2, sz, sz); }
    if (st.n > 0) MV.txt(c, ['一', '二', '三', '四', '五', '六', '七'][st.n - 1], w / 2, y + Math.round(40 * k), Math.round(34 * k), '#f0d6ff', { weight: '700', ls: 4 });
    c.restore(); });
  MV.scene('e15_l_trap', function* (S) {
    const set = MV.P('space'); S.open(set, { fade: 50 }); S.bars = 1; S.music('itsuki'); S.tintCol = '#000000'; S.tintA = 0.34;
    const BX = 240, BY = 128, bx = { s: 0.12, rot: 0 };
    // the box: six walls of violet light, a hand's breadth from his shoulders; drawn as a turning outline with a back face
    S.addDraw((c, cx, cy, t) => { const x = BX - cx, y = BY - cy, w = 22 * bx.s, h = 42 * bx.s, d = 7 * bx.s, wob = Math.sin(t * 0.02 + bx.rot) * 2 * bx.s;
      art.glow(c, Math.round(x), Math.round(y), 26 * bx.s + 6, VIO, 0.34); art.glow(c, Math.round(x), Math.round(y - h * 0.4), 18 * bx.s + 4, '#f0d6ff', 0.22); c.globalAlpha = 0.18; c.fillStyle = '#2a0a4a'; c.fillRect(Math.round(x - w), Math.round(y - h), Math.round(w * 2), Math.round(h * 2)); c.globalAlpha = 1;
      const ln = (x0, y0, x1, y1, cl) => { const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); c.fillStyle = cl; for (let k = 0; k <= n; k++) c.fillRect(Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n), 1, 1); };
      const F = [[-w, -h + wob], [w, -h - wob], [w, h - wob], [-w, h + wob]];
      F.forEach((p, i) => { const q = F[(i + 1) % 4]; ln(x + p[0] + d, y + p[1] - d, x + q[0] + d, y + q[1] - d, '#6a3ab8'); });
      F.forEach((p, i) => { const q = F[(i + 1) % 4]; ln(x + p[0], y + p[1], x + q[0], y + q[1], (t >> 3) % 2 ? '#f0d6ff' : '#b48cff'); ln(x + p[0], y + p[1], x + p[0] + d, y + p[1] - d, '#8a5ad8'); }); }, 3);
    const it = S.add('itsuki', { x: BX, y: BY + 40, flat: true, fly: true, face: -1, pose: 'cross', noAim: true, shadow: false, alpha: 0 });
    // from far off: a seed of violet light, turning over and over like a stone thrown so hard it has forgotten how to land
    S.camSet(240, 135, 1); S.camTo(240, 132, 1.08, 260, 'lin'); S.place('尾声 · 数', '世界与世界之间'); S.fork(function* () { for (;;) { bx.rot += 0.03; yield 1; } }); yield 170;
    // and close: exactly as big as it needs to be for a man to stand with his arms folded
    S.camSet(BX, BY + 6, 2.6); bx.s = 1; it.alpha = 1; S.camTo(BX, BY + 6, 2.75, 360, 'lin'); yield 90;
    const ct = { a: 0, n: 0, t0: 0 }; tally(S, ct); S.tween(ct, { a: 1 }, 30, 'lin');
    yield* say(S, 'itsuki', '……七道折。', { pose: 'cross', keep: true, cps: 6, hold: 16, push: 0 });
    // the seventh: one finger against the wall, and it gives, very slightly, the width of a hair
    S.pose(it, 'point'); it.face = -1; yield 20; fx.spark(BX - 22, BY + 14, '#f0d6ff', 5, 0.8); fx.ring(BX - 22, BY + 14, VIO, 2, 10, 10); S.sfx('blip', 300); ct.n = 1; ct.t0 = S.t; yield 40;
    yield* say(S, 'itsuki', '一。', { pose: 'point', keep: true, cps: 5, hold: 20, push: 0 });
    S.pose(it, 'cross'); yield 30;
    // over his palm a little water and a little earth, together: something grows, black-trunked, with two leaves
    const tr = { k: 0 }; S.addDraw((c, cx, cy) => { if (tr.k <= 0 || it.hidden) return; const x = Math.round(it.x - 17 - cx), y = Math.round(it.y - 20 - cy), hh = Math.round(7 * tr.k);
      art.glow(c, x, y - 3, 6, '#6ac8ff', 0.25 * tr.k); c.fillStyle = '#2a1a10'; c.fillRect(x, y - hh, 1, hh); if (tr.k > 0.5) { c.fillRect(x - 1, y - hh + 2, 1, 1); c.fillRect(x + 1, y - hh + 3, 1, 1); c.fillStyle = '#e8e0c8'; c.fillRect(x - 2, y - hh + 2, 1, 1); c.fillRect(x + 2, y - hh + 3, 1, 1); }
      if (tr.k > 0.8) { c.fillStyle = '#4f8a34'; c.fillRect(x - 2, y - hh - 1, 2, 1); c.fillRect(x + 1, y - hh, 2, 1); } }, 9);
    S.camSet(BX - 10, BY + 16, 4.0); S.camTo(BX - 10, BY + 16, 4.2, 300, 'lin'); S.pose(it, 'offer'); it.face = -1; yield 30;
    fx.spark(it.x - 17, it.y - 21, '#6ac8ff', 4, 0.6); fx.spark(it.x - 17, it.y - 21, '#c9a36a', 4, 0.6); S.tween(tr, { k: 1 }, 120, 'io'); yield 150;
    S.camSet(BX, BY + 6, 2.6); S.camTo(BX, BY + 6, 2.7, 200, 'lin'); yield 30;
    S.fork(function* () { yield 50; ct.n = 2; ct.t0 = S.t; S.sfx('blip', 340); fx.ring(BX + 22, BY + 14, VIO, 2, 10, 10); });
    yield* say(S, 'itsuki', '一。……二。', { pose: 'offer', keep: true, cps: 4, hold: 40, push: 0 });
    yield 20; yield* S.close(40);
  });

  // on the crown-ship, limping through the dark with a crack down its side: the small room at the end of the corridor
  MV.scene('e15_m_mirror', function* (S) {
    const set = MV.P('ship_hall'); S.open(set, { fade: 30 }); S.bars = 1; const g = set.ground; S.music('silence'); S.tintCol = DARK; S.tintA = 0.32;
    // a good mirror of Silethi glass, the only thing she brought out of her world; and the white mask beside her, cracked
    const MX = 300; S.addDraw((c, cx, cy, t) => { const x = MX - cx, y = g - cy; c.fillStyle = '#1a1424'; c.fillRect(Math.round(x - 14), Math.round(y - 58), 28, 58); c.fillStyle = '#6a5a7a'; c.fillRect(Math.round(x - 13), Math.round(y - 57), 26, 1);
      const gr = c.createLinearGradient(0, y - 54, 0, y - 4); gr.addColorStop(0, '#c8d0e8'); gr.addColorStop(1, '#8a90b0'); c.fillStyle = gr; c.fillRect(Math.round(x - 11), Math.round(y - 54), 22, 50);
      c.fillStyle = '#e8ecf8'; c.fillRect(Math.round(x - 9), Math.round(y - 50), 1, 18); c.fillRect(Math.round(x - 7), Math.round(y - 48), 1, 8);
      // nothing where her face should be: a smooth pale oval, like a page nobody has written on
      c.globalAlpha = 0.55; c.fillStyle = '#f4f0ea'; c.fillRect(Math.round(x - 3), Math.round(y - 42), 7, 9); c.fillRect(Math.round(x - 2), Math.round(y - 43), 5, 11); c.globalAlpha = 1;
      // the mask on the floor, cracked from the corner of the smile up to the eye
      const mx = Math.round(x - 50), my = Math.round(y - 4); c.fillStyle = '#f0ece4'; c.fillRect(mx - 3, my - 5, 7, 6); c.fillStyle = '#c84a6a'; c.fillRect(mx - 2, my - 1, 5, 1); c.fillStyle = '#2a2030'; c.fillRect(mx - 2, my - 3, 1, 1); c.fillRect(mx + 2, my - 3, 1, 1); c.fillRect(mx + 1, my - 2, 1, 1); c.fillRect(mx + 2, my - 4, 1, 1); }, -1);
    // through the wall, the king breathing: short, dry, uneven, with a catch at the top of it
    const br = { a: 0 }; S.addDraw((c, cx, cy) => { if (br.a <= 0.02) return; art.glow(c, Math.round(40 - cx), Math.round(g - 40 - cy), 46, VIO, 0.3 * br.a); }, -2);
    const breathe = n => S.fork(function* () { for (let i = 0; i < n; i++) { S.tween(br, { a: 1 }, 14, 'out'); yield 16 + (i % 3) * 6; S.tween(br, { a: 0 }, 22, 'in'); yield 30 + ((i * 17) % 3) * 14; } });
    const rue = S.add('rue', { x: 266, face: 1, pose: 'sit', noAim: true });
    S.camSet(240, g - 50, 1.6); S.camTo(270, g - 44, 1.9, 300, 'lin'); S.place('王冠之舰', '走廊尽头的小房间'); yield 150;
    // out of habit she reaches for a face: the boy's comes easily, the white hair, the cyan band, the grin a bit too wide on one side
    const fk = S.add('kael', { x: rue.x, face: 1, pose: 'sit', noAim: true, alpha: 0 }); S.sfx('tele'); S.camSet(284, g - 34, 3.0);
    for (let i = 0; i < 16; i++) { rue.alpha = i % 4 < 2 ? 1 : 0.2; fk.alpha = i % 4 < 2 ? 0.2 : 1; yield 2; } rue.alpha = 0; fk.alpha = 1; S.camTo(284, g - 34, 3.1, 160, 'lin'); yield 110;
    // it fits her too well; she sees his hand held out across the glass of the Crater, open, with nothing in it; she lets it go
    for (let i = 0; i < 12; i++) { rue.alpha = i % 4 < 2 ? 0.2 : 1; fk.alpha = i % 4 < 2 ? 1 : 0.2; yield 3; } fk.hidden = true; rue.alpha = 1; yield 50;
    S.camSet(220, g - 44, 2.0); S.camTo(214, g - 44, 2.1, 300, 'lin'); breathe(6); yield 40; rue.face = -1; yield 30;
    // she counts with him, a world away: the same pips light for her
    const ct = { a: 0, n: 0, t0: 0 }; tally(S, ct); S.tween(ct, { a: 1 }, 20, 'lin'); S.shot(rue, 3.4, 0, 0); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.06, 200, 'lin'); ct.n = 1; ct.t0 = S.t;
    yield* say(S, 'rue', '……一。', { pose: 'sit', keep: true, cps: 4, hold: 24, push: 0 });
    yield 20; ct.n = 2; ct.t0 = S.t; S.sfx('blip', 340);
    yield* say(S, 'rue', '二。', { pose: 'sit', keep: true, cps: 4, hold: 40, push: 0 });
    yield* S.close(60);
  });

  // ================================================================= end card
  MV.scene('e15_k_end', function* (S) {
    const set = MV.P('dawn'); S.open(set, { fade: 60 }); S.music('ending'); S.camSet(240, 135, 1); S.camTo(240, 130, 1.08, 600, 'lin'); yield 60;
    yield* S.say('sys', '三层，同一天，同一片光。', { shot: false, cps: 8, hold: 60 }); yield 40;
    yield* S.close(60);
    yield* S.card([{ text: '碎裂世界 · 空洞王冠', size: 104, col: '#ffffff', ls: 18, gap: 160 }, { text: '全 剧 终', size: 64, col: '#ffd98a', ls: 30, gap: 140 }], 390, { dim: 1, fin: 60, fout: 30 });
  });
  // what the played parts use (js/story/ch15-stage.js, boss-vael.js); the jobs are written in ch15-stage.js
  const wait = function* () { yield 10; };
  MV.ep15 = Object.assign(MV.ep15 || {}, { up: wait, hand: wait, pierce: wait, offer: wait, VIO, ICE, sol, solidVael,
    // the film's own ring, dressed on a stage: the painting's floor, the grade and the banners
    ring: function (S) { floor(S); const g = S.set.ground; dress(S, { skip: [262, 282, 318, 360, 420, 462] }); return g; } });
})();
