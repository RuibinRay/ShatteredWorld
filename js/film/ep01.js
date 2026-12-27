// Episode 1 - 雷落粉碎场 (Out of the Thunder). Follows the book's chapter 1 and a short beat of Interlude A.
// Cold open: Vael's candle, nine worlds that fell the same way, the tenth that "has done half my work"; the Convergence and
// Rue are sent ahead while Itsuki stands apart by the door. Vharra: Kael catches the lightning right, and a seam in the
// storm (the Director's gate test 41) pulls him through. The Crusher Yard: Ferra's hand, a tin jacket, the storm-eye and a
// new name. Rook's clones steal the crane's brass regulator; Kael's first fight. Fenn followed the thunder down ("I'm not
// your brother"); Kael puts Rook's week on his own bill. Night by the oil-drum fire. On the Halcyon Ark the Director reads
// the tear log ("count him"), and at dawn sends Nyra after "the escaped Subject"; Isolde's falcon will not land near him.
// All lines are written in Chinese for the film.
(function () {
  const MV = window.MV, SW = window.SW, fx = SW.fx, art = SW.art, VIO = '#b48cff', GOLD = '#ffe27a', WOLF = '#a78bfa', TEAL = '#7fe0c0', OW = 1920, OH = 1080;
  const at = (x, y) => ({ x, y, scale: 1, pose: 'idle' });
  const V = { name: '？？？', cps: 9 };
  const VH = { name: '君主维尔', cps: 9, still: true };
  const GP = { name: '爷爷', cps: 13 };
  const R3 = { name: '三个鲁克' };
  const CL = { name: '书记员' };
  const rnd = s => { let n = s * 9301 + 49297; return () => { n = (n * 16807) % 2147483647; return n / 2147483647; }; };

  // a spoken line at the film's reading pace (14 characters a second, then held 40 frames + 5 per character)
  function sy(S, who, text, o) { o = o || {}; const n = text.length; return S.say(who, text, Object.assign({ cps: 14 }, o, { hold: (o.hold || 0) - 10 - n * 4 })); }
  // the same with a slow push-in, so no shot sits still while it is read
  function* say(S, who, text, o) {
    S.fork(function* () { yield 42; if (S.tweens.some(t => t.obj === S.cam)) return; S.tween(S.cam, { z: S.cam.z * 1.07 }, 480, 'lin'); });
    yield* sy(S, who, text, o);
  }
  // a line framed on a whole group
  function* sayG(S, group, who, text, o) { S.frame(group, { frames: 34, zmax: (o && o.zmax) || 2.2, margin: o && o.margin }); yield* say(S, who, text, Object.assign({ shot: false }, o || {})); }
  // a real close-up (waist up): S.shot 'close' only frames the whole body at these sprite sizes
  const face = (S, a, dx, z) => { if (typeof a === 'string') a = S.who(a); z = z || 4.2; const s = a.scale || 1, low = /^kneel|sit/.test(a.pose) ? 9 : /^fallen|prone/.test(a.pose) ? 22 : 0; S.camSet(a.x + (dx || 0), a.y - (30 - low) * s, z); };
  const rain = (S, a, z) => S.addDraw((c, cx, cy, t) => { c.globalAlpha = a || 0.3; c.fillStyle = '#9fb4d8'; for (let i = 0; i < 80; i++) c.fillRect((i * 37 + t * 2.5) % 480, (i * 53 + t * 9) % 270, 1, 5); c.globalAlpha = 1; }, z || 50);
  // full-screen flashes only on a finisher: other hits keep their sparks and shake but not the white
  const flashGate = S => { const f0 = S.flash; S.fin = false; S.flash = function (col, n) { if (S.fin) f0.call(S, col, n); }; return (col, n) => { S.fin = true; f0.call(S, col, n); S.fin = false; }; };
  const disc = (c, x, y, r, col) => { c.fillStyle = col; for (let dy = -r; dy <= r; dy++) { const dx = Math.floor(Math.sqrt(r * r - dy * dy) + 0.3); c.fillRect(x - dx, y + dy, dx * 2 + 1, 1); } };
  const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * k))); return 'rgb(' + f((n >> 16) & 255) + ',' + f((n >> 8) & 255) + ',' + f(n & 255) + ')'; };
  const R = (c, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
  // a full-screen picture from any path, with a slow push (the film's S.plate reads only /art/)
  function* plateSrc(S, src, frames, o) {
    o = o || {}; const im = MV.img(src), st = { a: 0, t: 0 }, n = frames;
    const f = c => { st.t++; if (!im.complete || !im.naturalWidth) return; const z = (o.z0 || 1) + ((o.z1 || 1.08) - (o.z0 || 1)) * st.t / n, w = im.naturalWidth / z, h = im.naturalHeight / z;
      c.globalAlpha = Math.max(0, Math.min(1, st.a)); c.imageSmoothingEnabled = true; c.drawImage(im, (im.naturalWidth - w) * (o.px == null ? 0.5 : o.px), (im.naturalHeight - h) * (o.py == null ? 0.5 : o.py), w, h, 0, 0, OW, OH); c.imageSmoothingEnabled = false;
      if (o.dark) { c.fillStyle = o.dark; c.globalAlpha = Math.max(0, Math.min(1, st.a)) * (o.darkA || 0.25); c.fillRect(0, 0, OW, OH); } c.globalAlpha = 1; };
    S.overs.push(f); S.tween(st, { a: 1 }, o.fin || 30, 'lin'); yield n - (o.fout || 30); S.tween(st, { a: 0 }, o.fout || 30, 'lin'); yield (o.fout || 30); S.overs.splice(S.overs.indexOf(f), 1);
  }
  // an actor's live frame as a canvas (for shadows and the photograph)
  const SC = document.createElement('canvas'); SC.width = 56; SC.height = 72; const SX = SC.getContext('2d');
  function frameOf(a, pose) {
    const p = pose || a.pose, sid = SW.mvSheet(a.sheet, p) || a.sheet, sh = art.sheets[sid]; if (!sh || !sh.anims[p]) return null;
    const fi = a.pf >= 0 && !pose ? a.pf : Math.floor(a.t / 28) % sh.anims[p].length; SX.clearRect(0, 0, 56, 72); art.draw(SX, sid, p, fi, 28, 70, a.face < 0, {}); return SC;
  }
  // the crackle of a storm held in one hand
  const KH = { hoverarm: [10, 42], cheer: [4, 40], charge: [8, 22], reach: [11, 27], point: [12, 26], cast: [12, 24] };
  const handStorm = (S, a, n, dx, dy) => { const st = { t: 0, on: true }; S.addDraw((c, cx, cy, t) => { if (!st.on || st.t++ > n || a.hidden) return; const o = (a.id === 'kael' && KH[a.pose]) || [dx || 9, dy || 20], hx = Math.round(a.x + a.face * o[0] * a.scale - cx), hy = Math.round(a.y - o[1] * a.scale - cy), k = Math.min(1, st.t / 24);
    art.glow(c, hx, hy, 6 + 8 * k + 2 * Math.sin(t * 0.6), GOLD, 0.6); for (let i = 0; i < 3 + Math.round(3 * k); i++) { const an = ((t * 37 + i * 97) % 628) / 100, r = 3 + ((t * 13 + i * 29) % 7) * k; art.line(c, i % 2 ? '#ffffff' : GOLD, hx, hy, Math.round(hx + Math.cos(an) * r), Math.round(hy + Math.sin(an) * r), 1); }
    c.fillStyle = '#ffffff'; c.fillRect(hx - 1, hy - 1, 2, 2); }, 2); return st; };

  // ------------------------------------------------------------------ Vael, a backlit silhouette (first seen in full later)
  function vaelShade(S, x, y, o) {
    const st = Object.assign({ x, y, scale: 1.45, pose: 'idle', face: -1, cast: 0, a: 1, id: 'vaelshade', candle: 0, lean: 0 }, o || {});
    S.addDraw((c, cx, cy, t) => { if (st.a <= 0) return; const f = st.face < 0 ? -1 : 1, X = Math.round(st.x - cx), Y = Math.round(st.y - cy), P = 0.5 + 0.5 * Math.sin(t * 0.06);
      const Q = (dx, row, w, h, col) => { c.fillStyle = col; c.fillRect(f > 0 ? X + dx : X - dx - w + 1, Y - row - h, w, h); };
      c.globalAlpha = st.a; art.glow(c, X, Y - 30, 40, VIO, 0.16 + 0.05 * P);
      art.glow(c, X, Y - 54, 20, '#d8c4ff', 0.42 + 0.06 * P); art.glow(c, X, Y - 54, 11, '#f2e8ff', 0.3);
      for (let r = 0; r < 40; r++) { const hw = Math.round(13 - r * 0.2), back = -hw - 1, w = hw * 2 + 1; if (r < 2 && ((r * 3) % 2)) continue; Q(back, r, w, 1, '#08050f'); Q(back, r, 1, 1, r % 3 ? '#9a74e8' : '#c8a8ff'); Q(back + w - 1, r, 1, 1, '#6a48b8'); }
      for (let k = 0; k < 6; k++) Q(-12 + k * 4 + (k % 2), 0, 2, 1, '#05030a');
      Q(-2, 2, 4, 32, '#1a0e2e'); Q(-1, 2, 2, 32, '#2a1648'); Q(-1, 30, 2, 2, '#b48cff');
      Q(-9, 34, 19, 5, '#0d0818'); Q(-9, 39, 2, 2, '#1a0e2c'); Q(8, 39, 2, 2, '#1a0e2c'); Q(-10, 40, 1, 2, '#5a36a0'); Q(9, 40, 1, 2, '#5a36a0');
      if (st.cast > 0) { const n = Math.round(12 * st.cast); for (let i = 0; i < n; i++) Q(6 + i, 32 + Math.round(i * 0.6), 2, 2, '#0d0818'); const hx = 6 + n, hr = 32 + Math.round(n * 0.6);
        art.glow(c, f > 0 ? X + hx : X - hx, Y - hr - 2, 10 * st.cast + 2 * P, VIO, 0.6 * st.cast); Q(hx, hr, 2, 2, '#e8d4ff'); }
      Q(-3, 41, 8, 9, '#0a0612'); Q(-4, 43, 1, 5, '#9a74e8'); Q(4, 43, 1, 5, '#6a48b8'); Q(-3, 50, 7, 1, '#0a0612');
      const horn = sd => { const pts = [[4, 46, 3], [6, 48, 3], [7, 50, 3], [8, 52, 2], [9, 54, 2], [9, 56, 2], [9, 58, 1], [8, 60, 1], [7, 61, 1]];
        pts.forEach(([dx, r, w]) => { const lx = sd > 0 ? dx : 1 - dx - w + 1; Q(lx, r, w, 2, '#1a1030'); Q(sd > 0 ? lx + w - 1 : lx, r, 1, 2, '#e0ccff'); Q(sd > 0 ? lx : lx + w - 1, r, 1, 1, '#140b24'); });
        const tx = sd > 0 ? 7 : -6; Q(tx, 62, 1, 1, '#e8d4ff'); art.glow(c, f > 0 ? X + tx : X - tx, Y - 63, 2 + P, VIO, 0.7); };
      horn(1); horn(-1);
      Q(-3, 51, 8, 1, '#b48cff'); [[-3, 3], [-1, 2], [1, 3], [3, 2]].forEach(([dx, h]) => Q(dx, 52, 1, h, '#8a64d8')); Q(-1, 54, 1, 1, '#e8d4ff'); Q(3, 54, 1, 1, '#e8d4ff');
      const eo = 0.75 + 0.25 * P; c.globalAlpha = st.a * eo; Q(1, 45, 1, 1, '#f0e0ff'); Q(3, 45, 1, 1, '#f0e0ff'); art.glow(c, f > 0 ? X + 2 : X - 2, Y - 46, 2.5, '#c77bff', 0.35); c.globalAlpha = st.a;
      // the candle, cupped in two long grey hands at the chest
      if (st.candle > 0) { c.globalAlpha = st.a * st.candle; const fl = Math.sin(t * 0.21) + 0.6 * Math.sin(t * 0.13), lean = st.lean;
        Q(4, 22, 2, 6, '#e8dcc0'); Q(5, 22, 1, 6, '#b8a888'); Q(1, 21, 3, 3, '#6a6478'); Q(6, 21, 3, 3, '#6a6478'); Q(1, 23, 1, 1, '#9a8a7a'); Q(8, 23, 1, 1, '#9a8a7a');
        const fx0 = f > 0 ? X + 5 : X - 5, fy = Y - 29; art.glow(c, fx0, fy - 2, 7 + fl * 0.5, '#ffb347', 0.28);
        for (let k = 0; k < 5; k++) { const w = k < 1 ? 1 : k < 3 ? 2 : 1, dx = Math.round(lean * k / 4 * (f > 0 ? 1 : -1) + (k > 2 ? fl * 0.4 : 0)); c.fillStyle = k < 2 ? '#fff6d0' : k < 4 ? '#ffd27a' : '#ff9a3a'; c.fillRect(fx0 + dx - (w > 1 ? 1 : 0), fy - k, w, 1); } }
      c.globalAlpha = 1;
    }, -0.5);
    return st;
  }

  // ================================================================== cold open: the candle and nine worlds
  MV.scene('e1_a_candle', function* (S) {
    S.open(MV.P('space'), { fade: 60 }); S.music('void'); S.camSet(240, 150, 2.4);
    const CX = 240, CY = 52, crown = { a: 0, p: 0 };
    const COLS = ['#8a8a86', '#3a8ad8', '#d8a63a', '#cfe8f0', '#b98ad8', '#d8c86a', '#e8e4d0', '#a8b0c0', '#8a5a3a'], RS = [10, 12, 9, 13, 10, 12, 10, 11, 10];
    const W = COLS.map((col, i) => ({ i, x: 52 + i * 47, y: Math.round(176 - Math.sin(i / 8 * Math.PI) * 40), r: RS[i], col, a: 0, war: 0, drink: 0, dead: 0 }));
    const tenth = { x: 374, y: 90, r: 9, a: 0 };
    // the dark, the stars and the crown that listens
    S.addDraw((c, cx, cy, t) => { c.fillStyle = '#05040b'; c.fillRect(-cx, -cy, 480, 270);
      for (let i = 0; i < 110; i++) { const x = (i * 137 + 31) % 480, y = 30 + (i * 71) % 210, tw = (Math.sin(t * 0.04 + i * 1.7) + 1) / 2; c.fillStyle = i % 7 ? 'rgba(200,210,255,' + (0.25 + 0.5 * tw) + ')' : 'rgba(255,230,190,' + (0.4 + 0.5 * tw) + ')'; c.fillRect(x - cx, y - cy, 1, 1); }
      if (crown.a <= 0) return; const x = CX - cx, y = CY - cy, P = 0.5 + 0.5 * Math.sin(t * 0.05);
      c.globalAlpha = crown.a; art.glow(c, x, y, 26 + crown.p * 18, VIO, 0.22 + 0.2 * crown.p + 0.05 * P);
      const Q = (col, a, b, w, h) => { c.fillStyle = col; c.fillRect(x + a, y + b, w, h); };
      Q('#120a20', -16, 0, 33, 7); Q('#3a2260', -15, 1, 31, 5); Q('#05040b', -11, 2, 23, 3);
      [[-15, 6], [-8, 10], [0, 14], [8, 10], [15, 6]].forEach(([dx, h]) => { Q('#120a20', dx - 2, -h, 5, h + 1); Q('#5a36a0', dx - 1, -h + 1, 3, h); Q('#c9a8ff', dx, -h, 1, 2); });
      Q('#b48cff', -15, 1, 31, 1); c.globalAlpha = 1; }, -50);
    // each world's own picture, painted inside its disc: what it was before it went out
    const motif = (c, w, x, y, r, t) => { const i = w.i, inD = (dx, dy) => dx * dx + dy * dy <= r * r, P = (col, dx, dy, ww, hh) => { for (let yy = 0; yy < (hh || 1); yy++) for (let xx = 0; xx < (ww || 1); xx++) if (inD(dx + xx, dy + yy)) { c.fillStyle = col; c.fillRect(x + dx + xx, y + dy + yy, 1, 1); } };
      if (i === 0) { for (let k = -1; k <= 1; k++) { P('#2a2420', k * 5, -1, 1, 4); P('#9a9a90', k * 5 - 2, -4, 5, 3); P((t >> 3) % 2 ? '#ff9a3a' : '#ffd27a', k * 5 + 1, 3, 1, 1); P('#6a5a4a', k * 5 - 1, 4, 3, 1); } }
      else if (i === 1) { for (let dy = -r; dy <= r; dy += 3) P('#8ad0ff', -r + ((dy + (t >> 3)) % 4 + 4) % 4, dy, r * 2, 1); P('#8a6a3a', -4, 1, 8, 1); P('#5a3a1a', -4, 2, 8, 1); }
      else if (i === 2) { for (let dy = -r; dy <= r; dy += 3) for (let dx = -r; dx <= r; dx += 4) P('#5a3a0a', dx + (((dy / 3) | 0) % 2 ? 2 : 0), dy, 2, 1); P('#fff2b0', 0, 0, 1, 1); }
      else if (i === 3) { for (let k = -r; k <= r; k++) P('#ffffff', k, -k - 3, 1, 1); P('#2a2a30', 2, 2, 2, 2); }
      else if (i === 4) { disc(c, x - r - 5, y - r - 2, 3, '#e8e0f0'); disc(c, x + r + 5, y - r - 2, 3, '#d8c0e8'); c.fillStyle = '#ffffff'; const k = (t >> 2) % 12; c.fillRect(x - r - 2 + k, y - r - 4 - Math.round(Math.sin(k / 12 * Math.PI) * 4), 1, 1); }
      else if (i === 5) { for (const [dx, dy] of [[-5, -4], [1, -6], [4, 1], [-3, 3]]) { P('#5a4410', dx, dy, 3, 1); P('#5a4410', dx - 1, dy + 1, 5, 2); P('#2a2010', dx + 1, dy + 3, 1, 1); } }
      else if (i === 6) { for (let dy = -r; dy <= r; dy++) { const lx = Math.round(Math.sin(dy * 0.7 + t * 0.05) * 1.5); P('#1a1e3a', lx, dy, r + 1, 1); } }
      else if (i === 7) { for (let k = 0; k < r; k++) { P('#ffffff', -k, Math.round(k * 0.4) - 2, 1, 1); P('#ffffff', Math.round(k * 0.6), k - 3, 1, 1); P('#e8f0ff', k, -Math.round(k * 0.8), 1, 1); } }
      else if (i === 8) { for (let dy = -r + 2; dy < r - 1; dy += 4) for (let dx = -r + 2; dx < r - 1; dx += 4) P(((dx * 7 + dy * 3) & 7) === 1 ? '#ffd27a' : '#2a160a', dx, dy, 2, 3); } };
    S.addDraw((c, cx, cy, t) => {
      for (const w of W) { if (w.a <= 0) continue; const x = Math.round(w.x - cx), y = Math.round(w.y - cy), r = w.r, hot = w.war * (1 - w.dead);
        c.globalAlpha = w.a;
        if (w.drink > 0) { for (let i = 0; i < 40; i++) { const p = i / 40, px = Math.round(x + (CX - cx - x) * p + Math.sin(p * Math.PI) * 10), py = Math.round(y + (CY + 8 - cy - y) * p); c.fillStyle = 'rgba(180,140,255,' + (0.35 * w.drink) + ')'; c.fillRect(px, py, 1, 1); }
          const q = ((t * 0.02 + w.x * 0.013) % 1); for (const qq of [q, (q + 0.5) % 1]) { const px = Math.round(x + (CX - cx - x) * qq + Math.sin(qq * Math.PI) * 10), py = Math.round(y + (CY + 8 - cy - y) * qq); c.fillStyle = 'rgba(255,214,160,' + w.drink + ')'; c.fillRect(px - 1, py, 2, 2); } }
        art.glow(c, x, y, r * (1.4 + hot * 0.8), hot > 0.05 ? '#ff7a3a' : w.col, (0.14 + hot * 0.34 * (0.8 + 0.2 * Math.sin(t * 0.5 + w.x))) * (1 - w.dead));
        disc(c, x, y, r, shade(w.col, 0.4)); c.fillStyle = w.col; const s = Math.round(r * 0.6);
        for (let dy = -r; dy <= r; dy++) { const dx = Math.floor(Math.sqrt(r * r - dy * dy) + 0.3), len = dx * 2 + 1 - s; if (len > 0) c.fillRect(x - dx, y + dy, len, 1); }
        motif(c, w, x, y, r, t);
        if (hot > 0) { c.globalAlpha = w.a * hot * 0.75; for (let dy = -r; dy <= r; dy++) { const dx = Math.floor(Math.sqrt(r * r - dy * dy) + 0.3), k = ((dy * 7 + (t >> 2)) % 3 + 3) % 3 - 1; c.fillStyle = '#ff4a2a'; c.fillRect(x - dx, y + dy, dx + k, 1); c.fillStyle = '#3a8aff'; c.fillRect(x + k + 1, y + dy, dx - k, 1); if ((t >> 1) % 3) { c.fillStyle = '#fff2c8'; c.fillRect(x + k, y + dy, 1, 1); } } c.globalAlpha = w.a; }
        if (w.dead > 0) { c.globalAlpha = w.a * w.dead; disc(c, x, y, r, '#5a3a9a'); disc(c, x, y, r - 1, '#0a0712'); c.fillStyle = '#2a1a44'; c.fillRect(x - Math.round(r * 0.5), y - Math.round(r * 0.5), 2, 1); }
        c.globalAlpha = 1; }
      // the tenth: a gold band, a dust band and a lamp-lit band that do not touch, and under them a heart still burning
      if (tenth.a > 0) { const x = Math.round(tenth.x - cx), y = Math.round(tenth.y - cy), r = tenth.r; c.globalAlpha = tenth.a; art.glow(c, x, y, 18, '#9fd8ff', 0.22 + 0.06 * Math.sin(t * 0.08)); art.glow(c, x, y + 3, 6 + Math.sin(t * 0.2), '#ff6a2a', 0.5);
        for (let dy = -r; dy <= r; dy++) { const dx = Math.floor(Math.sqrt(r * r - dy * dy) + 0.3), band = dy < -2 ? 0 : dy < 3 ? 1 : 2; if (dy === -2 || dy === 3) { c.fillStyle = '#0a0812'; c.fillRect(x - dx, y + dy, dx * 2 + 1, 1); continue; }
          c.fillStyle = ['#f2e6b0', '#8a6a4a', '#14403e'][band]; c.fillRect(x - dx, y + dy, dx * 2 + 1 - 3, 1); c.fillStyle = ['#a8945a', '#5a4430', '#0c2a28'][band]; c.fillRect(x + dx - 2, y + dy, 3, 1); }
        for (let k = 0; k < 5; k++) { c.fillStyle = (t >> 4) % 5 === k ? '#fff2b0' : '#ffd27a'; c.fillRect(x - 6 + k * 3, y + 5 + (k % 2), 1, 1); }
        c.globalAlpha = 1; } }, -40);
    // the candle in the dark, cupped in two long grey hands (it covers everything until we go into its flame)
    const cand = { a: 1 };
    S.addDraw((c, cx, cy, t) => { if (cand.a <= 0) return; c.globalAlpha = cand.a; c.fillStyle = '#030208'; c.fillRect(-10, -10, 500, 290);
      const x = Math.round(240 - cx), y = Math.round(160 - cy), fl = Math.sin(t * 0.21) + 0.6 * Math.sin(t * 0.13);
      art.glow(c, x, y - 10, 46 + fl * 2, '#ffb347', 0.16); art.glow(c, x, y - 9, 16, '#ffd27a', 0.3);
      for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) { const x0 = s < 0 ? x - 15 + i : x + 4, w = 11 - i; R(c, '#3e3848', x0, y + 1 + i * 3, w, 2); R(c, '#8a7a6a', s < 0 ? x0 + w - 2 : x0, y + 1 + i * 3, 2, 1); }
        R(c, '#2c2836', s < 0 ? x - 16 : x + 5, y + 13, 11, 7); R(c, '#1a1622', s < 0 ? x - 18 : x + 8, y + 20, 10, 30); }
      R(c, '#e8dcc0', x - 3, y - 2, 6, 14); R(c, '#b8a888', x + 1, y - 2, 2, 14); R(c, '#f8f0dc', x - 3, y - 2, 6, 1); R(c, '#f8f0dc', x - 2, y - 1, 1, 4); R(c, '#2a2018', x, y - 4, 1, 2);
      for (let k = 0; k < 11; k++) { const kk = k / 11, w = Math.max(1, Math.round(3.2 * Math.sin(Math.PI * Math.min(1, 0.25 + kk)))), dx = Math.round(fl * kk * 1.2); R(c, kk < 0.35 ? '#fff6d0' : kk < 0.7 ? '#ffd27a' : '#ff9a3a', x - (w >> 1) + dx, y - 5 - k, w, 1); }
      c.globalAlpha = 1; }, 30);
    S.camTo(240, 147, 3.0, 330, 'lin'); yield 50;
    yield* sy(S, 'vael', '世界之间，没有天气。', V);
    yield* sy(S, 'vael', '盯着这火苗看得够久，里面就有世界。', V);
    // into the flame
    S.camTo(240, 148, 9, 46, 'in'); S.sfx('tele'); yield 42; S.flash('#ffd27a', 14); cand.a = 0;
    // nine quick pictures, one world after another
    S.music('lore');
    for (const w of W) { w.a = 1; S.camSet(w.x, w.y, 5.6); S.camTo(w.x, w.y, 6.2, 34, 'lin'); S.sfx('blip', 500 + w.i * 60); yield 34; }
    S.camSet(240, 132, 1.0); S.camTo(240, 128, 1.07, 1000, 'lin'); S.tween(crown, { a: 1 }, 90, 'lin'); yield 30;
    yield* sy(S, 'vael', '九个世界。', V);
    // each turns on itself
    S.music('dread');
    const war = S.fork(function* () { for (let i = 0; i < 9; i++) { const w = W[(i * 4) % 9]; S.tween(w, { war: 1 }, 26, 'lin'); S.sfx(i % 2 ? 'hit' : 'block'); S.shake(1, 6); fx.spark(w.x, w.y, '#ffb07a', 6, 1.6); yield 11; } for (let i = 0; ; i++) { const w = W[(i * 5) % 9]; if (!w.dead) fx.spark(w.x + (i % 3 - 1) * 3, w.y, i % 2 ? '#ff6a3a' : '#7ab8ff', 3, 1.2); yield 7; } });
    yield* sy(S, 'vael', '每一个，倒下的样子都一样。', V);
    yield* sy(S, 'vael', '没有一个，是先倒在我手里的。', V);
    S.camTo(240, 120, 1.14, 300, 'io');
    yield* sy(S, 'vael', '头一半，他们总是自己做完。', V);
    // he leans down and drinks
    S.tween(crown, { p: 1 }, 120, 'lin');
    S.fork(function* () { for (const w of W) { S.tween(w, { drink: 1 }, 30, 'lin'); S.sfx('charge'); yield 12; } });
    yield* sy(S, 'vael', '剩下的一半，归我。', V);
    S.fork(function* () { for (const w of W) { S.tween(w, { dead: 1, drink: 0 }, 30, 'lin'); S.sfx('tele'); yield 10; } });
    yield 110; S.kill(war); S.tween(crown, { p: 0 }, 60, 'lin');
    // the tenth
    S.music('lore'); S.tween(tenth, { a: 1 }, 60, 'lin'); S.sfx('awaken'); S.camTo(tenth.x - 10, tenth.y + 4, 3.0, 240, 'io'); yield 80;
    yield* sy(S, 'vael', '……第十个。', Object.assign({ hold: 20 }, V));
    yield* S.close(30);
  });

  // ================================================================== the hall: the right hand, the girl, the one by the door
  MV.scene('e1_b_hall', function* (S) {
    S.open(MV.P('ship_hall'), { fade: 30 }); const g = S.set.ground; S.music('vael');
    const vael = vaelShade(S, 424, 173, { face: -1, candle: 1 });
    // the hall's one window, a stone sill under it, and the tenth world in it
    const WX = 112;
    S.addDraw((c, cx, cy, t) => { const x = Math.round(WX - cx), y = Math.round(g - cy);
      R(c, '#0c0818', x - 25, y - 104, 50, 82); R(c, '#2a1e44', x - 23, y - 102, 46, 80); R(c, '#05040c', x - 20, y - 98, 40, 74);
      for (let k = 0; k < 20; k++) { R(c, 'rgba(200,210,255,0.6)', x - 18 + (k * 13) % 36, y - 96 + (k * 29) % 70, 1, 1); }
      const px = x + 4, py = y - 70; art.glow(c, px, py, 12, '#9fd8ff', 0.25); disc(c, px, py, 6, '#f2dc9a'); R(c, '#0a0812', px - 6, py - 2, 13, 1); R(c, '#c89a6a', px - 5, py - 1, 11, 2); R(c, '#0a0812', px - 6, py + 1, 13, 1); R(c, '#2a5a58', px - 5, py + 2, 10, 3);
      R(c, '#2a1e44', x - 2, y - 98, 4, 74); R(c, '#2a1e44', x - 20, y - 62, 40, 3);
      R(c, '#1a1228', x - 26, y - 22, 52, 22); R(c, '#4a3a6a', x - 26, y - 22, 52, 2); R(c, '#120c1e', x - 26, y - 8, 52, 1); R(c, '#8a74c0', x - 26, y - 22, 52, 1); }, -1);
    S.props([['banner', 196, { col: 'violet', h: 86, sym: 'crown', z: -2 }], ['banner', 300, { col: 'violet', h: 86, sym: 'crown', z: -2 }], ['torch', 160, { h: 40, z: -1.5 }], ['torch', 250, { h: 40, z: -1.5 }], ['rubble', 60, { w: 20, z: 1 }]]);
    const itsuki = S.add('itsuki', { x: 200, face: 1, scale: 0.95, pose: 'cross' }), conv = S.add('convergence', { x: 360, face: 1, scale: 0.95, alpha: 0 }), rue = S.add('rue', { x: WX, y: g - 11, face: 1, scale: 0.9, pose: 'sit' });
    // five small lights turning round the one by the door: water, fire, wind, earth, thunder
    const orb = { a: 1 }, ORB = ['#5ab8ff', '#ff7a3a', '#c8ffe8', '#b08a4a', '#ffe27a'];
    S.addDraw((c, cx, cy, t) => { if (orb.a <= 0 || itsuki.hidden) return; for (let i = 0; i < 5; i++) { const an = t * 0.02 + i * Math.PI * 2 / 5, x = Math.round(itsuki.x + Math.cos(an) * 13 - cx), y = Math.round(itsuki.y - 24 + Math.sin(an) * 5 - cy); art.glow(c, x, y, 3, ORB[i], 0.5 * orb.a); c.fillStyle = ORB[i]; c.fillRect(x, y, 1, 1); } }, 0.5);
    const onV = (fr, z, dx) => fr === 0 ? S.camSet(vael.x - 6 + (dx || 0), vael.y - 33, z || 2.9) : S.camTo(vael.x - 6 + (dx || 0), vael.y - 33, z || 2.9, fr == null ? 30 : fr, 'io');
    const lv = (xc, frames, top) => { const z = Math.min(2.4, 0.74 * 270 / (224 - (top || 108) + 8)), y = 224 - 0.3 * 270 / z; return frames ? S.camTo(xc, y, z, frames, 'io') : S.camSet(xc, y, z); };
    // the candle, close, and what is in it
    onV(0, 3.6, -2); S.camTo(vael.x - 8, vael.y - 31, 4.0, 400, 'lin'); S.place('王冠之舰', '世界之间', 170); yield 40;
    yield* sy(S, 'vael', '这一个……', Object.assign({ shot: false }, VH));
    yield* sy(S, 'vael', '已经替我做完了一半。', Object.assign({ shot: false, hold: 16 }, VH));
    // behind him, in the dark, a shape stands up
    lv(392); S.camTo(S.cam.x - 6, S.cam.y, S.cam.z * 1.04, 300, 'lin'); S.tween(conv, { alpha: 1 }, 70, 'lin'); fx.ring(conv.x, g - 24, VIO, 3, 22, 20); S.sfx('awaken'); yield 60;
    yield* say(S, 'vael', '我的右手。', Object.assign({ shot: false }, VH));
    yield* say(S, 'vael', '下去。坐进他们最聪明的那颗脑袋里。', Object.assign({ shot: false }, VH));
    S.shot(conv, 2.6, 0, 8);
    yield* say(S, 'convergence', '那他们的心呢？烧着的那一颗。', { shot: false, pose: 'talk' });
    onV(0, 3.0);
    yield* say(S, 'vael', '改成一扇门。', Object.assign({ shot: false }, VH));
    S.shot(conv, 2.8, 0, 8);
    yield* say(S, 'convergence', '那就入账了。这笔账，我亲自记。', { shot: false, hold: 6 });
    // the girl in the window
    onV(0, 2.9);
    yield* say(S, 'vael', '带上那个丫头。', Object.assign({ shot: false }, VH));
    S.frame([rue, at(WX + 40, g)], { frames: 0, zmax: 2.6, margin: 20 }); S.sfx('swing'); yield 30;
    yield* say(S, 'rue', '没有脸的，也能去？', { shot: false, name: '？？？', pose: 'sit', keep: true });
    onV(0, 2.9, 4);
    yield* say(S, 'vael', '只有没有脸的，才去得了。', Object.assign({ shot: false }, VH));
    S.frame([rue, at(WX + 40, g)], { frames: 0, zmax: 2.6, margin: 20 }); yield 10;
    S.fork(function* () { yield 70; S.jumpTo(rue, WX + 26, g, 10, 18); yield 20; rue.face = 1; S.pose(rue, 'idle'); });
    yield* say(S, 'rue', '那我挑一张谁都认得的。', { shot: false, name: '？？？', pose: 'sit', keep: true });
    S.shot(rue, 2.6, 30, 10);
    yield* say(S, 'rue', '这个世界之后，我就有自己的脸了。你说过的。', { shot: false, name: '？？？', pose: 'point', to: 'vaelshade' });
    onV(0, 2.9);
    yield* say(S, 'vael', '下一个世界之后。', Object.assign({ shot: false }, VH));
    S.shot(rue, 2.8, 0, 6); S.pose(rue, 'cross');
    yield* say(S, 'rue', '上回你也这么说。', { shot: false, name: '？？？', pose: 'cross', keep: true });
    lv(400);
    yield* say(S, 'vael', '下回，我还这么说。去吧。', Object.assign({ shot: false }, VH));
    // the door down
    const RX = 290, rift = { w: 0, a: 0 };
    S.addDraw((c, cx, cy, t) => { if (rift.a <= 0) return; const x = Math.round(RX - cx), y = Math.round(g - 26 - cy), h = 30, w = rift.w; c.globalAlpha = rift.a;
      for (let dy = -h; dy <= h; dy++) { const k = Math.sqrt(1 - (dy / h) * (dy / h)), dx = Math.round(w * k);
        c.fillStyle = '#1a0830'; c.fillRect(x - dx - 3, y + dy, dx * 2 + 7, 1); c.fillStyle = '#9a5cff'; c.fillRect(x - dx - 2, y + dy, dx * 2 + 5, 1);
        c.fillStyle = '#e8d8ff'; c.fillRect(x - dx - 1, y + dy, 1, 1); c.fillRect(x + dx + 1, y + dy, 1, 1); c.fillStyle = '#05010c'; c.fillRect(x - dx, y + dy, dx * 2 + 1, 1);
        if (dx > 2 && ((dy + (t >> 2)) % 9 === 0)) { c.fillStyle = '#c8a8ff'; c.fillRect(x - dx + ((dy * 5 + t) % (dx * 2 || 1)), y + dy, 1, 1); } }
      c.globalAlpha = 1; }, -0.5);
    S.pose(rue, 'idle'); S.frame([rue, at(RX, g), conv], { frames: 40, zmax: 1.8 }); S.tween(vael, { cast: 1 }, 20, 'out'); S.sfx('tele'); S.tween(rift, { a: 1, w: 9 }, 40, 'out'); yield 50; S.tween(vael, { cast: 0 }, 30, 'in');
    S.go(rue, RX - 4, 0.8, 'walk'); yield* S.walk(conv, RX + 4, 0.8, 'walk');
    while (rue.pose === 'walk') yield 1;
    for (const a of [conv, rue]) { S.tween(a, { alpha: 0 }, 24, 'lin'); fx.ring(a.x, g - 22, VIO, 3, 24, 14); } S.sfx('tele'); yield 30; conv.hidden = rue.hidden = true;
    S.tween(rift, { w: 0, a: 0 }, 26, 'in'); S.music('silence'); yield 50;
    // the one by the door, who asked nothing
    S.shot(itsuki, 2.7, 0, 10); S.camTo(S.cam.x, S.cam.y, 3.0, 300, 'lin'); yield 40;
    yield* sy(S, 'itsuki', '……七，八，九。', { shot: false, cps: 6, hold: 30, pose: 'cross', keep: true });
    // the candle leans away from the door
    onV(0, 4.0, -2); S.camTo(vael.x - 8, vael.y - 31, 4.3, 200, 'lin'); yield 30; S.tween(vael, { lean: 3 }, 60, 'io'); S.sfx('swing'); yield 80;
    yield* S.close(30);
  });

  // ================================================================== Vharra: the storm, the kite, the seam
  // the old man, as a silhouette: (x, y) his feet; s scale; run phase; arm 0..1 (raised); bend 0..1
  function oldMan(c, x, y, s, o) {
    const q = (dx, dy, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x + dx * s), Math.round(y - dy * s), Math.max(1, Math.round(w * s)), Math.max(1, Math.round(h * s))); };
    const D = '#1a1420', RIM = '#c8b8ff', ph = o.run || 0, b = Math.round((o.bend == null ? 1 : o.bend) * 2), f = o.face || 1;
    const L = Math.round(Math.sin(ph) * 3);
    q(-2 + L * f, 9, 2, 9, D); q(1 - L * f, 9, 2, 9, D);
    q(-3 + b * f, 22, 7, 13, D); q(-3 + b * f, 22, 7, 1, '#2a2030'); q(-3 + b * f, 14, 7, 1, '#3a2a1a');
    q(-2 + b * 2 * f, 27, 5, 5, D); q(-3 + b * 2 * f, 28, 7, 2, '#3a2a1e'); q(-1 + b * 2 * f + (f > 0 ? 2 : -1), 23, 2, 2, '#9a9288');
    if (o.arm > 0) { const n = Math.round(10 * o.arm); for (let i = 0; i < n; i++) q(2 * f + b * f + Math.round(i * 0.3 * f), 21 + i, 2, 1, D); q(2 * f + b * f + Math.round(n * 0.3 * f), 21 + n, 2, 2, '#4a3a2e'); }
    else q(3 * f + b * f, 20, 2, 7, D);
    q(-3 + b * f, 22, 1, 13, RIM); q(-2 + b * 2 * f, 27, 1, 5, RIM);
  }
  MV.scene('e1_c_storm', function* (S) {
    // the painting of the steppe, rebuilt so that the plain lies below the ridge (the horizon at his feet) and the
    // painted runner is gone (patched over with grass and horizon from elsewhere in the same picture)
    const set = MV.paintSet({ id: 'vharra', layers: [{ src: '/assets/source/mem_kael.png' }], ground: 224 }); set.dim = 0.3; set.dimCol = '#0a0620';
    const src = MV.img('/assets/source/mem_kael.png'), C = document.createElement('canvas'); C.width = 1366; C.height = 768; C.complete = true; C.naturalWidth = 1366; C.naturalHeight = 768; set.layers[0].im = C; let built = false;
    const build = () => { if (built || !src.complete || !src.naturalWidth) return; built = true; const P = document.createElement('canvas'); P.width = src.naturalWidth; P.height = src.naturalHeight; const px = P.getContext('2d'); px.drawImage(src, 0, 0);
      px.drawImage(src, 1180, 380, 160, 100, 330, 380, 160, 100); px.drawImage(src, 700, 480, 330, 140, 330, 480, 330, 140);
      const cx2 = C.getContext('2d'); cx2.imageSmoothingEnabled = true; cx2.drawImage(P, 400, 0, 943, 530, 0, 0, 1366, 768); };
    S.addDraw(() => build(), -99);
    S.open(set, { fade: 40 }); const g = 224; S.music('rain'); const fin = flashGate(S); S.bounds(60, 480);
    // the ridge: a slope down to the plain on the left, the flat top where he stands, a sheer drop on the right
    const top = x => x < 170 ? 224 + Math.round((170 - x) * 0.62) + ((x * 7) % 5 === 0 ? 1 : 0) : x <= 452 ? 224 + ((x * 11) % 13 === 0 ? -1 : 0) : 999;
    S.addDraw((c, cx, cy, t) => { for (let sx = 0; sx < 480; sx++) { const x = Math.round(sx + cx), y0 = top(x); if (y0 > 400) continue; const Y = y0 - Math.round(cy);
        R(c, '#1e1a28', sx, Y, 1, 290); R(c, x % 9 < 4 ? '#2a2436' : '#252030', sx, Y + 2, 1, 290); R(c, '#6a5e84', sx, Y, 1, 1); if ((x * 13) % 7 === 0) R(c, '#3a3450', sx, Y + 6 + (x % 11), 1, 3);
        if (x % 6 === 0) R(c, '#4a5a2a', sx, Y - 2, 1, 2); if (x % 6 === 1) R(c, '#3a4a22', sx, Y - 1, 1, 1); if (x % 23 === 0) { R(c, '#3a3448', sx - 2, Y - 3, 5, 3); R(c, '#5a5070', sx - 2, Y - 3, 5, 1); } }
      const ex = Math.round(452 - cx); R(c, '#14101c', ex, 224 - Math.round(cy), 3, 60); R(c, '#6a5e84', ex, 224 - Math.round(cy), 1, 60); }, -2);
    rain(S, 0.36);
    // the kite on its line, the bead of lightning that runs down it, the seam in the sky
    const kite = { x: 402, y: 62, a: 1, bead: -1, line: 1, taut: 0 }, seam = { h: 0, a: 0 };
    const HAND = { reach: [11, 27], cheer: [5, 44], brace: [-9, 20], shout: [9, 30], charge: [8, 22], lookup: [6, 22], idle: [6, 18] };
    const hand = a => { const o = HAND[a.pose] || [8, 24]; return [a.x + a.face * o[0], a.y - o[1]]; };
    const kael = S.add('kael', { x: 330, face: 1, pose: 'reach' });
    S.addDraw((c, cx, cy, t) => {
      const kx = kite.x + Math.round(Math.sin(t * 0.05) * 4 * (1 - kite.taut)), ky = kite.y + Math.round(Math.sin(t * 0.08) * 3 * (1 - kite.taut));
      if (kite.line) { const [hx, hy] = hand(kael), sag = 12 * (1 - kite.taut); c.fillStyle = '#d8d0c0'; for (let i = 0; i <= 60; i++) { const p = i / 60, x = hx + (kx - hx) * p, y = hy + (ky - hy) * p + Math.sin(p * Math.PI) * sag; c.fillRect(Math.round(x - cx), Math.round(y - cy), 1, 1); }
        if (kite.bead >= 0 && kite.bead <= 1) { const p = 1 - kite.bead, x = hx + (kx - hx) * p, y = hy + (ky - hy) * p + Math.sin(p * Math.PI) * sag; art.glow(c, Math.round(x - cx), Math.round(y - cy), 7, GOLD, 0.8); R(c, '#fff6c8', x - cx - 1, y - cy - 1, 3, 3); } }
      if (kite.a > 0) { const X = Math.round(kx - cx), Y = Math.round(ky - cy); c.globalAlpha = kite.a;
        for (let dy = -6; dy <= 6; dy++) { const w = Math.round(5 - Math.abs(dy) * 0.75); R(c, dy < 0 ? '#e0483a' : '#a8241c', X - w, Y + dy, w * 2 + 1, 1); } R(c, '#3a1a10', X, Y - 6, 1, 13); R(c, '#3a1a10', X - 4, Y - 1, 9, 1);
        for (let i = 1; i <= 6; i++) { const tx = X - 2 - i * 3, ty = Y + 6 + i * 2 + Math.round(Math.sin(t * 0.3 + i) * 2); R(c, '#d8d0c0', tx, ty, 1, 1); if (i % 2) R(c, '#e0483a', tx - 1, ty, 3, 1); }
        c.globalAlpha = 1; }
      if (seam.a > 0) { const X = Math.round(432 - cx), Y = Math.round(48 - cy), h = Math.round(seam.h); c.globalAlpha = seam.a; art.glow(c, X, Y, 20 + h * 0.5, '#b8a8d8', 0.35);
        for (let dy = -h; dy <= h; dy++) { const jx = Math.round(Math.sin(dy * 0.5) * 2 + Math.sin(dy * 1.7) * 1), w = Math.max(1, Math.round((1 - Math.abs(dy) / (h + 1)) * 4)); R(c, '#8a78b8', X + jx - w - 1, Y + dy, w * 2 + 3, 1); R(c, '#efe6ff', X + jx - (w >> 1), Y + dy, Math.max(1, w), 1); if (Math.abs(dy) % 5 === 0) R(c, '#5a4a88', X + jx - w - 2, Y + dy, 1, 1); }
        c.globalAlpha = 1; } }, 1);
    // the old man: first far off at a tent door, later on the slope below the crag
    const gpa = { near: 0, nx: 96, run: 0, arm: 0, bend: 1 };
    S.addDraw((c, cx, cy) => { if (gpa.near) { const x = gpa.nx, y = Math.min(270, top(x)); oldMan(c, Math.round(x - cx), Math.round(y - cy), 1, { run: gpa.run, arm: gpa.arm, bend: gpa.bend, face: 1 }); } }, -1);
    // the camp in the hollow, far below (the painting itself, close), and the old man at his tent door: st.bend, st.a
    const far = { a: 0, bend: 1, t: 0 };
    S.overs.push(c => { if (far.a <= 0 || !src.complete) return; far.t++; const z = 1 + far.t * 0.0006; c.globalAlpha = Math.min(1, far.a); c.imageSmoothingEnabled = true;
      c.drawImage(src, 700 + far.t * 0.04, 392, 300 / z, 170 / z, 0, 0, OW, OH); c.imageSmoothingEnabled = false; c.fillStyle = 'rgba(10,6,32,0.3)'; c.fillRect(0, 0, OW, OH);
      oldMan(c, 760, 640, 3.4, { bend: far.bend, face: -1 }); c.globalAlpha = 1; });
    // the plain, the storm, the tents
    yield* plateSrc(S, '/assets/source/mem_kael.png', 300, { z0: 1.0, z1: 1.1, px: 0.6, py: 0.5, dark: '#0a0620', darkA: 0.2 });
    S.camSet(330, 180, 1.25); S.camTo(352, 186, 1.5, 520, 'lin'); S.place('瓦拉', '风暴草原 · 风暴氏族', 200); S.lightning(150, '#efe6ff'); yield 60;
    yield* sy(S, 'kael', '来啊！我就在这儿！', { pose: 'shout', shot: false, keep: true });
    yield* sy(S, 'kael', '最高的就是我！劈最高的那个！', { pose: 'shout', shot: false, keep: true });
    S.pose(kael, 'reach'); S.lightning(250, '#efe6ff');
    // cut away: the old man far below at his tent door, shouting up at the ridge
    S.tween(far, { a: 1 }, 10, 'lin'); yield 10;
    yield* sy(S, 'gpa', '凯尔！给我滚下那道山脊，你这块嚼不烂的筋头！', GP);
    S.tween(far, { a: 0 }, 10, 'lin'); yield 10;
    S.shot(kael, 2.4, 0, -10); kael.face = -1; S.pose(kael, 'shout');
    yield* sy(S, 'kael', '听不见！', { shot: false, pose: 'shout', keep: true, cps: 15, hold: -10 });
    yield* sy(S, 'gpa', '你听得见！', Object.assign({ hold: -10 }, GP));
    S.camTo(S.cam.x + 6, S.cam.y, S.cam.z * 1.08, 200, 'io');
    yield* sy(S, 'kael', '我干得太漂亮了，听不见！', { shot: false, pose: 'shout', keep: true });
    kael.face = 1; S.pose(kael, 'reach');
    // what the old man said, the second time it threw him on his back
    S.shot(kael, 'close', 40, 6); S.tint('#6a4a20', 0.22, 30); S.fork(function* () { yield 42; S.camTo(S.cam.x, S.cam.y - 2, S.cam.z * 1.12, 600, 'lin'); });
    // he lowers the reaching arm and looks at his own hand while the old voice says it
    S.fork(function* () { yield 90; S.pose(kael, 'idle'); yield 40; S.pose(kael, 'fist'); });
    yield* sy(S, 'gpa', '雷住在手里，不在天上。你老往上够——它早就在你身上了。', Object.assign({ cps: 11 }, GP));
    S.pose(kael, 'stagger'); kael.face = -1; S.fork(function* () { for (let i = 0; i < 6; i++) { kael.x += i % 2 ? 1 : -1; yield 4; } });
    yield* sy(S, 'kael', '那为什么会疼？', { shot: false, name: '凯尔 · 当年', cps: 11 });
    kael.face = 1; S.pose(kael, 'fist'); S.fork(function* () { yield 30; const [hx, hy] = hand(kael); fx.spark(hx, hy, GOLD, 4, 0.8); S.sfx('zap'); });
    yield* sy(S, 'gpa', '因为你攥错了。', Object.assign({ cps: 11, hold: 10 }, GP));
    S.tint('#000000', 0, 30);
    // the fourth storm: the wind-up, a step into it, the arm back, and one small spark before it comes
    S.frame([kael, at(kite.x, kite.y + 40)], { frames: 40, zmax: 1.6, margin: 20 }); S.pose(kael, 'guard'); yield 16;
    S.pose(kael, 'walk'); { const x0 = kael.x; for (let i = 1; i <= 10; i++) { kael.x = x0 + 4 * i / 10; yield 1; } } S.pose(kael, 'charge'); S.sfx('charge'); yield 14; S.pose(kael, 'reach'); { const [hx, hy] = hand(kael); fx.spark(hx, hy, GOLD, 6, 1); fx.ring(hx, hy, GOLD, 2, 10, 10); } yield 10;
    S.fork(function* () { for (let i = 0; i < 8; i++) { const [hx, hy] = hand(kael); fx.spark(hx, hy, '#ffffff', 2, 0.6); yield 9; } });
    yield* sy(S, 'kael', '……来了。', { shot: false, cps: 8, hold: 10 });
    S.music('hit'); S.bolt(kite.x + 16, -20, kite.x, kite.y, GOLD); S.bolt(kite.x - 10, -20, kite.x, kite.y, '#ffffff'); fin('#fff6c8', 10); S.shake(6, 16); kite.bead = 0;
    S.speed = 0.5; S.speedLines(true, GOLD); S.shot(kael, 2.3, 60, 10, 'out');
    S.tween(kite, { bead: 1 }, 110, 'lin'); yield 30; S.pose(kael, 'charge'); yield 80;
    kite.bead = -1; S.speed = 1; S.speedLines(false);
    // it went in, and it stayed
    S.sfx('zap'); S.aura(kael, GOLD, 120); const hs = handStorm(S, kael, 900, 8, 22); fx.ring(kael.x + 8, g - 22, GOLD, 3, 26, 14); S.shot(kael, 'close', 20, 4); kael.tremble = 1; yield 50; kael.tremble = 0;
    S.pose(kael, 'hoverarm'); kael.face = -1; S.emote(kael, 'spark', 60); S.camTo(S.cam.x - 4, S.cam.y - 2, S.cam.z * 1.1, 420, 'lin'); yield 20;
    yield* sy(S, 'kael', '爷爷！你看！我抓住了！', { shot: false, pose: 'hoverarm', keep: true, cps: 15 });
    yield* sy(S, 'kael', '这回，我攥对了！', { shot: false, pose: 'hoverarm', keep: true, cps: 15 });
    // the old man has stopped shouting; he is looking above the boy
    S.tween(far, { a: 1 }, 12, 'lin'); yield 50; S.tween(far, { bend: 0 }, 30, 'io'); yield 70; S.tween(far, { a: 0 }, 12, 'lin');
    S.music('dread'); S.shot(kael, 2.4, 0, 0); S.pose(kael, 'lookup'); kael.face = 1; yield 40;
    // the seam
    S.camTo(400, 80, 2.0, 80, 'io'); S.tween(seam, { a: 1, h: 34 }, 140, 'io'); S.sfx('awaken'); S.sfx('charge'); S.shake(2, 60); yield 110;
    S.tween(kite, { x: 432, y: 52, taut: 1 }, 90, 'in', () => { kite.a = 0; }); S.tween(kite, { a: 0 }, 90, 'in'); yield 60;
    S.frame([kael, at(432, 120)], { frames: 30, zmax: 1.6, margin: 16 }); S.pose(kael, 'brace'); kael.face = -1; S.sfx('swing');
    S.fork(function* () { for (let i = 0; i < 40; i++) { kael.x += 0.35; if (i % 6 === 0) fx.dust(kael.x, g, 2, 1); yield 1; } });
    yield* sy(S, 'kael', '不。不不不。谢了，不用。', { shot: false, pose: 'brace', keep: true, cps: 15 });
    kite.line = 0; S.sfx('swing'); fx.spark(kael.x - 8, g - 20, '#d8d0c0', 4, 1);
    S.fork(function* () { for (let i = 0; i < 9999; i++) { if (kael.x < 444) kael.x += 0.22; if (i % 8 === 0) fx.dust(kael.x, g, 2, 1); yield 1; } });
    // the old man runs up the slope
    gpa.near = 1; gpa.bend = 0.6; S.music('tension');
    S.camSet(140, 200, 2.0); S.fork(function* () { for (let i = 0; i < 400; i++) { gpa.nx += 0.55; gpa.run += 0.32; yield 1; } });
    S.camTo(220, 196, 1.7, 180, 'lin');
    yield* sy(S, 'gpa', '攥在手里！不管发生什么！', Object.assign({ cps: 15, hold: -10 }, GP));
    yield* sy(S, 'gpa', '别松手！', Object.assign({ cps: 15 }, GP));
    // his heels go over the edge, and he does not let go
    S.frame([kael, at(460, 120)], { frames: 0, zmax: 1.8, margin: 10 }); kael.tremble = 1;
    S.fork(function* () { yield 30; kael.glow = GOLD; S.pose(kael, 'fall'); S.tween(kael, { y: 96, x: 438 }, 120, 'in'); });
    S.camTo(420, 120, 1.5, 150, 'io'); yield 100; S.tween(gpa, { arm: 1 }, 40, 'out');
    S.camSet(230, 190, 1.6); S.camTo(250, 182, 1.75, 120, 'lin'); yield 90;
    S.camSet(432, 70, 2.2); S.tween(seam, { h: 0 }, 30, 'in'); yield 20; hs.on = false; S.flash('#efe6ff', 30); S.fin = true; S.flash('#efe6ff', 30); S.fin = false; S.sfx('tele'); S.sfx('explode'); kael.hidden = true; yield 30;
    yield S.fade(1, 16); S.fadeA = 1; S.music('silence');
    // the title card: bright and held (the engine's own card is dim and short)
    yield* S.card([{ text: '碎裂世界 · 空洞王冠', size: 40, col: '#d8c8ff', ls: 14, gap: 96 }, { text: '第一集', size: 54, col: '#ffe27a', ls: 18, gap: 140 }, { text: '雷落粉碎场', size: 128, col: '#ffffff', ls: 20, gap: 130 }], 330, { dim: 1, fin: 60, fout: 40 });
  });

  // ================================================================== the Crusher Yard (shared dressing)
  // scrap heaps, bales and car hulks along the back of the yard
  function scrapYard(S, list) {
    const rng = n => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
    const piece = (w, h, paint) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'); paint(c, (col, x, y, ww, hh) => { c.fillStyle = col; c.fillRect(x, y, ww, hh); }); return cv; };
    const RUST = ['#4a2e22', '#5e3a26', '#6e4630', '#3a3e4a', '#4c525e', '#2e3a30', '#5a4a34', '#704a2c'], PAINT = ['#5a2626', '#26344e', '#34482c', '#4e4424', '#3e324c'];
    const heap = (w, h, seed) => piece(w, h, (c, Q) => { const r = rng(seed); const tp = [];
      for (let i = 0; i < w; i++) { const u = (i - w / 2) / (w / 2), hh = Math.max(1, Math.round(h * Math.pow(Math.max(0, 1 - u * u), 0.75) + (r() * 3 - 1.5))); tp.push(hh); Q('#1c1820', i, h - hh, 1, hh); }
      for (let k = 0; k < w * h / 9; k++) { const x = Math.floor(r() * w), y0 = h - tp[x], y = y0 + 1 + Math.floor(r() * (h - y0)), ww = 2 + Math.floor(r() * 5), hh = 1 + Math.floor(r() * 3); if (y + hh > h) continue; Q(RUST[Math.floor(r() * RUST.length)], x, y, Math.min(ww, w - x), hh); }
      for (let i = 0; i < w; i++) Q(r() < 0.5 ? '#8a6a4a' : '#6a6e7a', i, h - tp[i], 1, 1);
      for (let k = 0; k < 3; k++) { const x = 6 + Math.floor(r() * (w - 12)), y = h - tp[x], l = 5 + Math.floor(r() * 7), d = r() < 0.5 ? -1 : 1; for (let j = 0; j < l; j++) Q('#7a7e88', x + Math.round(j * d * 0.5), y - j, 1, 1); }
      const tx = 4 + Math.floor(r() * (w - 16)), ty = h - Math.min(tp[tx + 5], tp[tx]) - 2; Q('#0e0c10', tx, ty, 10, 8); Q('#2a2830', tx + 1, ty + 1, 8, 6); Q('#0e0c10', tx + 3, ty + 2, 4, 4); });
    const bale = (col, seed) => piece(18, 12, (c, Q) => { const r = rng(seed); Q('#141018', 0, 0, 18, 12); Q(col, 1, 1, 16, 10); for (let y = 2; y < 11; y += 2 + Math.floor(r() * 2)) Q('#1c1620', 1, y, 16, 1);
      for (let k = 0; k < 5; k++) Q(RUST[Math.floor(r() * RUST.length)], 1 + Math.floor(r() * 14), 1 + Math.floor(r() * 9), 2 + Math.floor(r() * 3), 1); Q('#8ea0b4', 3 + Math.floor(r() * 9), 3 + Math.floor(r() * 5), 4, 1); });
    const hulk = (col, seed) => piece(48, 20, (c, Q) => { const r = rng(seed);
      Q('#141018', 0, 9, 48, 9); Q(col, 1, 10, 46, 7); Q('#141018', 9, 2, 26, 8); Q(col, 10, 3, 24, 7); Q('#0c0a10', 12, 4, 9, 5); Q('#0c0a10', 23, 4, 9, 5); Q('#3a4a5a', 13, 5, 3, 1);
      Q('#0c0a10', 5, 14, 10, 6); Q('#0c0a10', 33, 14, 10, 6); Q('#1e1c22', 35, 15, 6, 5); Q('#3a3840', 37, 17, 2, 2);
      for (let k = 0; k < 16; k++) Q(RUST[Math.floor(r() * 3) + 1], 1 + Math.floor(r() * 44), 3 + Math.floor(r() * 13), 2 + Math.floor(r() * 4), 1 + Math.floor(r() * 2)); Q('#141018', 14, 2, 18, 2); Q('#0c0a10', 44, 11, 3, 3); });
    const items = list.map(([k, x, a, b], i) => ({ x, cv: k === 'heap' ? heap(a, b, 977 + i * 131) : k === 'bales' ? null : hulk(PAINT[a % PAINT.length], 431 + i * 37), k, a }));
    items.forEach((it, i) => { if (it.k !== 'bales') return; it.cvs = []; const n = it.a; for (let row = 0; row < n; row++) for (let j = 0; j < n - row; j++) it.cvs.push([bale(PAINT[(i * 3 + row * 2 + j) % PAINT.length], 211 + i * 50 + row * 7 + j), (j - (n - row - 1) / 2) * 18 + (row % 2 ? 2 : 0), row * 11]); });
    S.addDraw((c, cx, cy) => { for (const it of items) { const gy = S.gy(it.x); if (it.cv) c.drawImage(it.cv, Math.round(it.x - it.cv.width / 2 - cx), Math.round(gy - it.cv.height - cy) + 1); else for (const q of it.cvs) c.drawImage(q[0], Math.round(it.x + q[1] - 9 - cx), Math.round(gy - 12 - q[2] - cy) + 1); } }, -4);
  }
  // the whole yard: heaps, the crusher, the crane and its engine shed, Ferra's bench, the stack of car doors, the tunnel
  const SX0 = 1112, SX1 = 1232, SH = 48;
  function yard(S, o) {
    o = o || {}; const g = S.gy(600), Y = {};
    scrapYard(S, [['heap', 520, 70, 30], ['bales', 640, 3], ['hulk', 760, 3], ['heap', 852, 96, 46], ['heap', 1300, 70, 30], ['hulk', 1356, 1], ['heap', 1470, 58, 24], ['bales', 1590, 2]]);
    S.props([['lights', 330, { w: 420, h: 112, h2: 104, sag: 14, gap: 16, z: -5 }], ['lights', 760, { w: 440, h: 110, h2: 116, sag: 16, gap: 16, z: -5 }], ['lights', 1210, { w: 470, h: 116, h2: 106, sag: 14, gap: 16, z: -5 }],
      ['sign', 602, { text: '粉碎场', col: '#3a2a1a', tc: '#ffcf6a', h: 58, z: -3 }], ['barrel', 506, { col: 'rust', z: -2 }], ['crate', 700, { n: 2, mark: 'X', z: -2 }], ['vent', 790, { w: 16, z: -2 }], ['vent', 1262, { w: 16, z: -2 }],
      ['crate', 1280, { n: 3, z: -2 }], ['barrel', 1304, { col: 'steel', z: -2 }], ['scrap', 1400, { w: 46, h: 20, z: -2 }], ['crate', 1630, { n: 1, z: -2 }], ['cable', 1380, { w: 300, h: 140, h2: 128, n: 2, sway: 1, z: -5 }],
      ['puddle', 570, { w: 40 }], ['puddle', 900, { w: 28 }], ['puddle', 1340, { w: 34 }], ['rubble', 404, { w: 22, z: 1 }], ['rubble', 1036, { w: 26, z: 1 }], ['rubble', 1446, { w: 20, z: 1 }]]);
    // the crusher: two iron jaws as big as a house, fed by a belt
    Y.crusher = { open: 0 };
    S.addDraw((c, cx, cy, t) => { const x = Math.round(340 - cx), y = Math.round(g - cy), op = Math.round(8 + 8 * Math.sin(t * 0.03));
      R(c, '#101016', x - 30, y - 80, 64, 80); R(c, '#2a2a34', x - 28, y - 78, 60, 76); R(c, '#3a3a46', x - 28, y - 78, 60, 2);
      R(c, '#4a4650', x - 24, y - 70 + op, 52, 22); R(c, '#5e5a66', x - 24, y - 70 + op, 52, 2); for (let k = 0; k < 8; k++) R(c, '#7a7680', x - 22 + k * 6, y - 48 + op, 3, 3);
      R(c, '#4a4650', x - 24, y - 30, 52, 16); for (let k = 0; k < 8; k++) R(c, '#7a7680', x - 19 + k * 6, y - 33, 3, 3); R(c, '#05040a', x - 24, y - 48 + op + 3, 52, Math.max(0, 15 - op));
      R(c, '#c89a2a', x - 28, y - 10, 60, 2); for (let k = 0; k < 10; k++) R(c, k % 2 ? '#1a1a20' : '#c89a2a', x - 28 + k * 6, y - 8, 6, 2);
      for (let k = 0; k < 40; k++) R(c, '#2e2a26', x + 34 + k, y - 18 - Math.round(k * 0.5), 1, 2); R(c, '#4a4a3a', x + 34, y - 16, 40, 1); }, -3.5);
    // the crane on four iron legs, its magnet over the shoe mountain; the engine shed at its foot
    Y.crane = { on: 1, sway: 0 };
    S.addDraw((c, cx, cy, t) => { const x = Math.round(930 - cx), y = Math.round(g - cy), Y0 = '#c89a2a', Y1 = '#7a5a18', K = '#1a140a';
      for (const lx of [-14, 12]) { R(c, K, x + lx - 1, y - 122, 4, 122); R(c, Y0, x + lx, y - 122, 2, 122); R(c, Y1, x + lx + 1, y - 122, 1, 122); }
      for (let k = 0; k < 10; k++) { const yy = y - 12 - k * 11; for (let i = 0; i < 24; i++) R(c, Y1, x - 12 + i, yy - Math.round(i * (k % 2 ? 0.4 : -0.4)) - (k % 2 ? 0 : 9), 1, 1); }
      R(c, K, x - 18, y - 140, 38, 20); R(c, Y0, x - 17, y - 139, 36, 18); R(c, '#2a3a4a', x - 12, y - 136, 10, 7); R(c, '#e8d8a0', x - 12, y - 136, 10, 1);
      for (let i = 0; i < 140; i++) { const jy = y - 140 - Math.round(i * 0.12); R(c, Y0, x - 18 - i, jy, 1, 2); R(c, Y1, x - 18 - i, jy + 6, 1, 1); if (i % 8 === 0) for (let k = 0; k < 6; k++) R(c, Y1, x - 18 - i + k, jy + k, 1, 1); }
      R(c, '#3a3a3a', x + 20, y - 136, 22, 10); R(c, Y0, x + 20, y - 138, 24, 2);
      const sw = Math.round(Math.sin(t * 0.03) * 2 * Y.crane.on), mx = x - 152 + sw, my = y - 82 + (Y.crane.on ? 0 : 10);
      for (let yy = y - 156; yy < my; yy++) R(c, '#2a2a2a', mx + 8, yy, 1, 1); R(c, '#141418', mx, my, 18, 6); R(c, '#4a4a54', mx + 1, my + 1, 16, 2); R(c, '#c8501a', mx + 1, my + 4, 16, 1);
      // the shed
      const sx = Math.round(985 - cx); R(c, '#14100c', sx - 1, y - 36, 50, 36); R(c, '#5a4632', sx, y - 35, 48, 35); R(c, '#6e5a40', sx, y - 35, 48, 2); for (let k = 0; k < 5; k++) R(c, '#4a3a28', sx + 2 + k * 10, y - 32, 1, 31);
      R(c, '#2a1e16', sx - 3, y - 40, 54, 5); R(c, '#3a2c20', sx - 3, y - 40, 54, 1); R(c, '#08060a', sx + 12, y - 24, 14, 24); R(c, '#e8a040', sx + 34, y - 28, 6, 5); R(c, '#2a2a30', sx + 40, y - 52, 4, 13); }, -3.2);
    // steam from the shed's stack while the engine runs (two coughs and it dies)
    const puffs = [];
    Y.cough = () => { for (let k = 0; k < 2; k++) puffs.push({ x: 1027, y: g - 54, r: 3, a: 1, d: 26 + k * 24, big: 1 }); };
    S.addDraw((c, cx, cy, t) => { if (Y.crane.on && t % 22 === 0) puffs.push({ x: 1027, y: g - 54, r: 2, a: 0.8, d: 0 });
      for (let i = puffs.length - 1; i >= 0; i--) { const p = puffs[i]; if (p.d > 0) { p.d--; continue; } p.y -= 0.45; p.x += 0.15; p.r += p.big ? 0.14 : 0.06; p.a -= 0.012; if (p.a <= 0) { puffs.splice(i, 1); continue; } c.globalAlpha = p.a * 0.6; disc(c, Math.round(p.x - cx), Math.round(p.y - cy), Math.round(p.r), p.big ? '#a8a8b0' : '#8a8a96'); c.globalAlpha = 1; } }, -3);
    // Ferra's workbench: tin sheets, a jar of rivets, a lamp
    S.addDraw((c, cx, cy) => { const x = Math.round(448 - cx), y = Math.round(g - cy);
      R(c, '#14100c', x - 22, y - 18, 46, 4); R(c, '#7a5a3a', x - 21, y - 17, 44, 2); R(c, '#2a1e14', x - 20, y - 14, 3, 14); R(c, '#2a1e14', x + 18, y - 14, 3, 14); R(c, '#3a2a1c', x - 18, y - 6, 38, 2);
      R(c, '#8a96a8', x - 16, y - 20, 14, 2); R(c, '#a8b4c8', x - 15, y - 21, 12, 1); R(c, '#6a7486', x + 2, y - 22, 3, 4); R(c, '#9fd8e8', x + 3, y - 21, 1, 2); R(c, '#4a4a52', x + 10, y - 20, 8, 2); }, -1.5);
    // the stack of thrown-away car doors (Y.stack.on), and what is left of it after (Y.stack.pile)
    Y.stack = { on: 1, pile: 0, shake: 0 };
    const DCOL = ['#d8ccaa', '#6a2a22', '#2a5a5a', '#2a2a34', '#8a4a2a', '#4a5a3a', '#a89a7a'];
    S.addDraw((c, cx, cy, t) => { const y = Math.round(g - cy);
      if (Y.stack.on) { const dx = Y.stack.shake ? Math.round(Math.sin(t * 1.3) * 1) : 0;
        for (let r = 0; r < 6; r++) for (let k = -1; k < 5; k++) { const x0 = SX0 + k * 30 + (r % 2 ? 15 : 0), a = Math.max(SX0, x0), b = Math.min(SX1, x0 + 29); if (b <= a) continue; const col = DCOL[(r * 3 + k + 7) % DCOL.length], X = Math.round(a - cx) + dx, YY = y - (r + 1) * 8;
          R(c, '#0c0a10', X, YY, b - a, 8); R(c, col, X + (a === x0 ? 1 : 0), YY + 1, b - a - (a === x0 ? 1 : 0) - (b === x0 + 29 ? 1 : 0), 6); R(c, shade(col, 1.25), X + 1, YY + 1, b - a - 2, 1); if (b - a > 12) { R(c, '#0c0a10', X + 6, YY + 2, 8, 2); R(c, '#e8d8a0', X + b - a - 6, YY + 4, 2, 1); } } }
      if (Y.stack.pile) for (let r = 0; r < 2; r++) for (let k = 0; k < 4; k++) { const X = Math.round(SX0 - 6 + k * 34 + (r ? 12 : 0) - cx), YY = y - (r + 1) * 7 + (k % 2), col = DCOL[(k * 2 + r) % DCOL.length]; R(c, '#0c0a10', X, YY, 30, 7); R(c, col, X + 1, YY + 1, 28, 5); R(c, shade(col, 1.25), X + 1, YY + 1, 28, 1); } }, -0.6);
    // the tunnel mouth where the yard ends, Rook's lamps far down it (Y.lamps: 1 = lit)
    Y.lamps = [1, 1, 1, 1, 1];
    S.addDraw((c, cx, cy, t) => { const x = Math.round(1728 - cx), y = Math.round(g - cy);
      for (let dy = 0; dy < 70; dy++) { const w = dy < 30 ? Math.round(Math.sqrt(900 - (30 - dy) * (30 - dy)) + 6) : 36; R(c, '#5a5268', x - w - 5, y - 70 + dy, 5, 1); R(c, '#5a5268', x + w, y - 70 + dy, 5, 1); R(c, (dy >> 3) % 2 ? '#3a3448' : '#4a4458', x - w - 5, y - 70 + dy, 1, 1); R(c, '#05040a', x - w, y - 70 + dy, w * 2, 1); }
      R(c, '#6a6280', x - 40, y - 72, 80, 2);
      for (let k = 0; k < 12; k++) R(c, '#2a2636', x - 30 + k * 5, y - 2, 3, 2);
      Y.lamps.forEach((on, i) => { const lx = x - 10 + i * 5, ly = y - 28 + i; if (on > 0) { art.glow(c, lx, ly, 5 - i * 0.6, '#ffd27a', 0.6 * on); R(c, '#fff2b0', lx, ly, 1, 1); } else R(c, '#2a2418', lx, ly, 1, 1); }); }, -3.8);
    return Y;
  }
  // Ferra's empty hand: a side sheet baked from her own rig with one extra pose, the wrench lowered and the bare hand held out
  function handSheet(a) {
    const s = art.sheets[a.sheet]; if (!s || !s.cfg || !art.bake || !art.POSES || !art.SETS) return null; const id = a.sheet + '#hand';
    if (art.sheets[id] && art.sheets[id].src === art.ver(s)) return id;
    try { art.POSES.e1offer = [{ lean: 22, aF: -6, aFe: 8, aB: 66, aBe: 8, lF: 20, lFk: 22, lB: -16, lBk: 4, wp: -38 }];
      art.POSES.e1claim = [{ lean: 4, aF: -6, aFe: 8, aB: 84, aBe: 4, lF: 12, lFk: 8, lB: -12, lBk: 6, wp: -38 }];
      art.SETS.e1hand = ['idle', 'e1offer', 'e1claim'];
      art.bake(id, Object.assign({}, s.cfg), 'e1hand'); art.sheets[id].src = art.ver(s); return id; } catch (e) { return null; }
  }

  // ================================================================== the Crusher Yard: under the car door, and a hand
  MV.scene('e1_d_trash', function* (S) {
    S.open('yard', { fade: 50 }); S.bounds(330, 900); S.music('silence'); const Y = yard(S), KX = 560, g = S.gy(KX); S.tint('#0a1030', 0.18, 1);
    // the grey square in the ceiling, very far up, and what falls out of it
    const junk = [];
    S.addDraw((c, cx, cy, t) => { const x = Math.round(600 - cx), y0 = Math.round(g - 260 - cy); c.globalAlpha = 0.09; c.fillStyle = '#c8d0e0'; for (let i = 0; i < 200; i++) c.fillRect(x - 20 + Math.round(i * 0.12), y0 + i, 24 + Math.round(i * 0.2), 1); c.globalAlpha = 1;
      for (let i = junk.length - 1; i >= 0; i--) { const j = junk[i]; j.vy += 0.15; j.y += j.vy; if (j.y > g - 24) { fx.spark(j.x, g - 26, '#c8c8d0', 5, 1.4); S.sfx('block'); junk.splice(i, 1); continue; } R(c, j.col, j.x - cx, j.y - cy, j.w, j.h); } }, -4.5);
    const drop = (x, w, h, col) => junk.push({ x, y: g - 260, vy: 0, w, h, col });
    // the drip from a leaking pipe above, onto his face
    S.props([['pipe', 500, { w: 120, h: 96, r: 3, valve: false, leak: true, z: -1 }]]);
    const drips = { on: 1 };
    S.addDraw((c, cx, cy, t) => { if (!drips.on) return; const k = t % 50, y = g - 92 + k * 1.6; if (y < g - 12) R(c, '#9fd8ff', KX + 6 - cx, y - cy, 1, 2); else if (k < 46) { R(c, '#cfefff', KX + 4 - cx, g - 12 - cy, 1, 1); R(c, '#cfefff', KX + 8 - cx, g - 13 - cy, 1, 1); } }, 1.5);
    const kael = S.add('kael', { x: KX, face: 1, pose: 'fallen' }), ferra = S.add('ferra', { x: 700, face: -1 });
    // a king's car door, cream with a gold handle, lying across him
    const door = { x: KX - 4, y: g - 4, rot: 0.05, on: 1 };
    S.addDraw((c, cx, cy) => { if (!door.on) return; c.save(); c.translate(Math.round(door.x - cx), Math.round(door.y - cy)); c.rotate(door.rot); R(c, '#2a2418', -16, -10, 32, 10); R(c, '#e8dcb8', -15, -9, 30, 8); R(c, '#fff4d8', -15, -9, 30, 1); R(c, '#2a3040', 2, -8, 10, 3); R(c, '#d8a83a', -8, -4, 4, 1); R(c, '#fff2a0', -8, -4, 1, 1); R(c, '#b8ac88', -15, -2, 30, 1); c.restore(); }, 1);
    // open on the drip, close
    S.camSet(KX + 2, g - 12, 4.2); S.camTo(KX + 2, g - 14, 4.5, 300, 'lin'); yield 90; S.music('calm');
    yield* sy(S, 'kael', '凯尔。瓦拉。风暴氏族。', { shot: false, cps: 9 });
    yield* sy(S, 'kael', '刚才……还在山脊上。', { shot: false, cps: 10 });
    S.camTo(KX, g - 30, 2.4, 90, 'io'); S.place('粉碎场', '深线 · 世界的最底层', 170); yield 40; drop(612, 8, 3, '#8a6a4a'); yield 40; drop(588, 3, 3, '#e8f0ff'); yield 30;
    yield* say(S, 'kael', '我知道自己打哪儿来。', { shot: false });
    yield* say(S, 'kael', '那儿可不是这个味儿。', { shot: false });
    // the fist is still a fist
    S.shot(kael, 3.2, 0, 8); const hs = handStorm(S, kael, 400, 12, 8); S.sfx('zap'); yield 40;
    yield* sy(S, 'kael', '哈。还攥着你呢。', { shot: false, cps: 11, hold: 10 });
    // a voice from above
    S.frame([kael, ferra], { frames: 0, zmax: 2.2, margin: 20 }); yield* S.walk(ferra, 614, 0.8, 'walk'); ferra.face = -1; yield 12;
    yield* say(S, 'ferra', '你。车门底下那个。活的，还是废品？', { pose: 'talk', to: 'kael', shot: false });
    S.shot(kael, 2.8, 0, 6); S.emote(kael, '!', 30);
    yield* say(S, 'kael', '活的！我叫凯尔。不是谁的废品。', { shot: false, pose: 'fallen', keep: true });
    S.shot(ferra, 2.6, 0, -6);
    yield* say(S, 'ferra', '活的更麻烦。废品起码不顶嘴。', { pose: 'cross', shot: false, keep: true });
    S.frame([kael, ferra], { frames: 0, zmax: 2.6, margin: 24 });
    yield* say(S, 'kael', '我少说两句。', { shot: false, pose: 'fallen', keep: true });
    yield* say(S, 'ferra', '你不会。', { shot: false, pose: 'cross', keep: true, cps: 9 });
    S.emote(kael, 'sweat', 50); yield 50;
    // she reaches down with the red hand
    const fsh = ferra.sheet, fh = handSheet(ferra); if (fh) ferra.sheet = fh; S.pose(ferra, fh ? 'e1offer' : 'offer'); hs.on = false;
    S.frame([kael, ferra], { frames: 40, zmax: 3.0, margin: 30 });
    yield* say(S, 'ferra', '废品，我不伸手。', { shot: false, pose: fh ? 'e1offer' : 'offer', keep: true, hold: 10 });
    // the door lifts off him on its own and goes flying across the heap
    S.sfx('charge'); fx.ring(door.x, door.y - 4, '#9ad8ff', 3, 20, 12); S.tween(door, { y: g - 60, rot: -1.2 }, 30, 'out'); yield 26; S.tween(door, { x: 330, rot: -6 }, 40, 'in'); S.tween(door, { y: g - 90 }, 20, 'out', () => S.tween(door, { y: g - 20 }, 20, 'in')); yield 40; S.sfx('heavy'); S.shake(3, 10); door.on = 0;
    S.pose(kael, 'kneeldown'); yield 16; S.pose(kael, 'rise', 0); yield 12; S.pose(kael, 'rise', 1); fx.spark(kael.x + 10, g - 24, '#ffffff', 6, 2); S.sfx('zap'); yield 14; S.pose(kael, 'idle'); kael.face = 1; ferra.sheet = fsh; S.pose(ferra, 'idle');
    S.frame([kael, ferra], { frames: 30, zmax: 2.5, margin: 34 }); yield 50;
    yield* S.close(24);
  });

  // ================================================================== rules, a tin jacket, a storm-eye, a name
  MV.scene('e1_e_tin', function* (S) {
    S.open('yard', { fade: 22 }); S.bounds(300, 900); S.music('calm'); const Y = yard(S), g = S.gy(600); S.tint('#0a1030', 0.15, 1);
    const kael = S.add('kael', { x: 640, face: -1 }), ferra = S.add('ferra', { x: 600, face: -1 }), kid = S.add('kid', { sheet: 'kid', x: 760, face: -1, team: 'h', z: -0.5 });
    // she walks fast and does not look back
    S.frame([kael, ferra], { frames: 0, zmax: 1.8 }); S.go(ferra, 470, 1.1, 'walk'); S.fork(function* () { yield 20; yield* S.walk(kael, 512, 1.1, 'walk'); });
    const fol = S.fork(function* () { for (;;) { S.frame([kael, ferra], { frames: 0, zmax: 2.0, margin: 30 }); yield 1; } });
    yield 20;
    yield* sy(S, 'ferra', '掉进我场子的东西，都归我场子。', { shot: false, cps: 14 });
    yield* sy(S, 'kael', '要是掉进来的是我呢？', { shot: false, cps: 14 });
    yield* sy(S, 'ferra', '那你归我，直到还清。', { shot: false, cps: 14 });
    S.kill(fol); while (ferra.pose === 'walk' || kael.pose === 'walk') yield 1; ferra.face = -1;
    // the crusher eats a bathtub
    S.camSet(352, g - 46, 2.2); S.camTo(348, g - 44, 2.35, 200, 'lin'); S.sfx('heavy'); S.shake(2, 20); fx.spark(340, g - 40, '#c8c8d0', 8, 1.5); yield 20;
    yield* sy(S, 'ferra', '干活才有饭。粉碎机，除了我谁也不许碰。', { shot: false });
    S.frame([kael, ferra], { frames: 0, zmax: 2.4, margin: 30 }); kael.face = -1; S.emote(kael, 'sweat', 40); yield 20;
    // the bench: arms up
    ferra.face = 1; S.pose(kael, 'idle');
    yield* say(S, 'ferra', '这儿的东西，都被扔过一回。……胳膊抬起来。', { shot: false, pose: 'talk', to: 'kael' });
    S.pose(kael, 'cheer'); S.emote(kael, '?', 40); S.shot(kael, 2.6, 20, -6);
    // the tin bends itself into plates and the rivets find their holes
    for (let i = 0; i < 6; i++) { const sx = 440 + (i % 3) * 6, sy = g - 22, tx = kael.x + (i % 2 ? 4 : -4), ty = g - 22 - (i % 3) * 5; const p = { x: sx, y: sy }; const d = S.addDraw((c, cx, cy) => { R(c, i % 2 ? '#8a96a8' : '#6a7a90', p.x - cx - 2, p.y - cy - 1, 5, 3); }, 1);
      S.tween(p, { x: tx, y: ty }, 18, 'out', () => { const k = S.draws.indexOf(d); if (k >= 0) S.draws.splice(k, 1); fx.spark(tx, ty, '#c8d8e8', 4, 1.2); S.sfx('blip', 900 + i * 60); }); S.sfx('swing'); yield 12; }
    yield 30; S.pose(kael, 'idle'); S.frame([kael, ferra], { frames: 20, zmax: 2.6, margin: 30 }); yield 20;
    // the storm-eye, scratched with a nail
    const bucket = S.addDraw((c, cx, cy) => { const x = Math.round(kael.x - 8 - cx), y = Math.round(g - cy); R(c, '#14141a', x, y - 11, 17, 11); R(c, '#5a6270', x + 1, y - 10, 15, 10); R(c, '#7a8290', x + 1, y - 10, 15, 1); R(c, '#3a4250', x + 1, y - 5, 15, 1); }, -0.3);
    S.pose(kael, 'sit'); kael.face = -1; S.shot(kael, 3.0, 0, -6);
    const scratch = S.fork(function* () { for (let i = 0; ; i++) { fx.spark(kael.x - 3, g - 22, '#d8d8e0', 1, 0.5); if (i % 3 === 0) S.sfx('blip', 1400); yield 16; } });
    yield 30;
    S.frame([kael, ferra], { frames: 0, zmax: 2.6, margin: 30 });
    yield* say(S, 'ferra', '别划我的铁皮。', { shot: false, pose: 'cross', keep: true, to: 'kael' });
    S.shot(kael, 2.9, 0, -4);
    yield* say(S, 'kael', '我归你，夹克归我，铁皮归我……所以其实还是归你。我在给你装饰。', { shot: false, pose: 'sit', keep: true });
    S.shot(ferra, 2.6, 0, 6);
    yield* say(S, 'ferra', '不是这么算的。', { shot: false, pose: 'cross', keep: true });
    yield* say(S, 'kael', '现在是了。', { shot: false, pose: 'sit', keep: true, cps: 10 });
    // what tears do
    S.frame([kael, ferra], { frames: 50, zmax: 2.8, margin: 26 }); S.kill(scratch); S.music('lore'); yield 30;
    // what she remembers, as a picture: a hammer on an anvil in coal-light, held while she says it
    const mem = { a: 0 }, memD = c => { if (mem.a <= 0) return; c.globalAlpha = mem.a; const gr = c.createRadialGradient(960, 640, 40, 960, 600, 900); gr.addColorStop(0, '#5a2a10'); gr.addColorStop(0.45, '#2a1208'); gr.addColorStop(1, '#070302'); c.fillStyle = gr; c.fillRect(0, 0, 1920, 1080);
      c.fillStyle = '#ff7a2a'; for (let i = 0; i < 40; i++) { const x = 520 + (i * 97) % 880, y = 820 + (i * 53) % 90; c.globalAlpha = mem.a * (0.4 + 0.6 * ((i * 7 + (S.t >> 2)) % 5) / 5); c.fillRect(x, y, 22, 14); } c.globalAlpha = mem.a;
      c.fillStyle = '#0c0a0c'; c.fillRect(640, 640, 640, 90); c.fillRect(760, 730, 400, 70); c.fillRect(840, 800, 240, 120); c.fillStyle = '#4a4650'; c.fillRect(640, 640, 640, 14);
      c.save(); c.translate(1010, 610); c.rotate(-0.5); c.fillStyle = '#3a2414'; c.fillRect(-20, -300, 40, 300); c.fillStyle = '#16161c'; c.fillRect(-90, -360, 180, 90); c.fillStyle = '#6a6a78'; c.fillRect(-90, -360, 180, 14); c.restore();
      c.fillStyle = '#ffd27a'; for (let k = 0; k < 6; k++) c.fillRect(980 + Math.cos(k + S.t * 0.05) * 60 * ((S.t >> 3) % 3), 620 - ((S.t * 3 + k * 37) % 120), 8, 8); c.globalAlpha = 1; };
    S.overs.push(memD); S.fork(function* () { yield 50; S.tween(mem, { a: 1 }, 16, 'lin'); yield 130; S.tween(mem, { a: 0 }, 16, 'lin'); yield 18; S.overs.splice(S.overs.indexOf(memD), 1); });
    yield* say(S, 'ferra', '我四岁跟我爹从裂口下来。记得锤子，记得煤味。', { shot: false, pose: 'idle' });
    face(S, 'ferra', -4, 4.0); S.fork(function* () { yield 40; kael.face = -kael.face; yield 40; kael.face = -kael.face; });
    yield* say(S, 'ferra', '天，不记得了。', { shot: false, pose: 'headdown', keep: true });
    S.shot(kael, 3.2, 40, -4);
    const sc2 = S.fork(function* () { for (let i = 0; ; i++) { fx.spark(kael.x - 3, g - 22, '#ffe27a', 2, 0.7); S.sfx('blip', 1300); yield 12; } });
    yield* say(S, 'kael', '……我的，我不会忘。', { shot: false, pose: 'sit', keep: true, hold: 16 });
    S.kill(sc2);
    // the yard's children name him
    S.music('calm'); S.go(kid, 548, 1.6, 'run', 'idle'); S.frame([kid, kael, ferra], { frames: 40, zmax: 2.4, margin: 20 }); yield 60; kid.face = -1;
    S.fork(function* () { for (let i = 0; i < 6; i++) { fx.spark(kael.x + 8, g - 14, GOLD, 3, 1.2); yield 14; } });
    yield* sy(S, 'kid', '看他手指！火花！他身上冒火花！', { name: '小孩', shot: false, emote: '!', cps: 16 });
    yield* sy(S, 'kael', '是凯尔。', { shot: false, pose: 'sit', keep: true });
    yield* sy(S, 'kid', '火花！', { name: '小孩', shot: false, cps: 12 });
    S.go(kid, 800, 2.6, 'run'); yield 30;
    S.shot(ferra, 2.8, 30, 4);
    yield* say(S, 'ferra', '行。那就是你在下面的名字了。别叫烂了。', { shot: false, pose: 'cross', keep: true, hold: 10 });
    yield* S.close(24);
  });

  // ================================================================== the regulator: Rook, three of him, and Kael's first fight
  // a brass drum about the size of a loaf of bread: held by an actor, or on the ground (d.x, d.y)
  function drums(S, list) { S.addDraw((c, cx, cy) => { for (const d of list) { if (d.gone) continue; let x, y; if (d.by && !d.by.hidden) { if (d.by.alpha < 0.05) continue; x = d.by.x + d.by.face * 6; y = d.by.y - 21; c.globalAlpha = d.by.alpha; } else if (!d.by) { x = d.x; y = d.y; } else continue;
    x = Math.round(x - cx); y = Math.round(y - cy); R(c, '#3a2a0a', x - 4, y - 4, 8, 8); R(c, '#c89a3a', x - 3, y - 3, 6, 6); R(c, '#f2d27a', x - 3, y - 3, 6, 1); R(c, '#8a6a1a', x - 3, y, 6, 1); R(c, '#fff2b0', x - 2, y - 2, 1, 1); c.globalAlpha = 1; } }, 0.6); }
  // smoke where a copy of Rook was
  const poof = (S, a) => { fx.ring(a.x, a.y - 20, '#e8f8f4', 3, 22, 14); fx.spark(a.x, a.y - 20, '#c8f0e8', 10, 1.6); for (let i = 0; i < 3; i++) fx.dust(a.x + (i - 1) * 6, a.y - 10 * i, 2, i % 2 ? 1 : -1); S.sfx('tele'); S.tween(a, { alpha: 0 }, 12, 'lin', () => { a.hidden = true; }); };
  const cloneOf = (S, rook, id, x, o) => S.add(id, Object.assign({ sheet: rook.sheet, x, face: -1, alpha: 0.72, team: 'h' }, o || {}));
  function rookStage(S, o) {
    S.open('yard', { fade: 24 }); S.bounds(760, 1340); S.music(o.music); const Y = yard(S), g = S.gy(1000), TY = g - SH, fin = flashGate(S); S.tint('#0a1030', 0.12, 1); MV.img('/assets/source/ult_kael.png');
    const kael = S.add('kael', { x: 820, face: 1, pose: 'kneel' });
    const rook = S.add('rook', { x: 998, face: -1, alpha: 0 }), cA = cloneOf(S, rook, 'rk1', 998), cB = cloneOf(S, rook, 'rk2', 998); cA.alpha = cB.alpha = 0;
    const D = [{ by: rook }, { by: cA }, { by: cB }]; drums(S, D);
    // the swinging lamp over the stack, and the shadows it throws on the cave wall (only real things have one)
    const lamp = { k: 0, on: 1 }, LX = 1172, LY = g - 150, shadowed = [];
    const lampAt = t => { const an = 0.5 * Math.sin(t * 0.055) * lamp.k; return [LX + Math.sin(an) * 64, LY + Math.cos(an) * 64]; };
    S.addDraw((c, cx, cy, t) => { if (!lamp.on) return; const [x, y] = lampAt(t); for (let i = 0; i <= 64; i += 2) { const p = i / 64; R(c, '#2a2a30', LX + (x - LX) * p - cx, LY + (y - LY) * p - cy, 1, 2); }
      art.glow(c, Math.round(x - cx), Math.round(y - cy + 3), 18, '#ffd27a', 0.3); R(c, '#2a2a30', x - cx - 3, y - cy - 1, 7, 3); R(c, '#fff2b0', x - cx - 2, y - cy + 2, 5, 2); }, -0.4);
    S.addDraw((c, cx, cy, t) => { if (!lamp.on || lamp.k <= 0) return; const [lx, ly] = lampAt(t); art.glow(c, Math.round(lx - cx), Math.round(TY - 60 - cy), 150, '#ffc070', 0.22 * lamp.k); art.glow(c, Math.round(lx - cx), Math.round(TY - 70 - cy), 80, '#ffd27a', 0.3 * lamp.k); art.glow(c, Math.round(lx - cx), Math.round(TY - 70 - cy), 40, '#fff2c8', 0.16 * lamp.k);
      for (const a of shadowed) { if (a.hidden || a.alpha < 0.1 || a.noShadow) continue; const cv = frameOf(a); if (!cv) continue; const sx = a.x + (a.x - lx) * 0.5, k = 1.25;
        SX.globalCompositeOperation = 'source-in'; SX.fillStyle = '#05040a'; SX.fillRect(0, 0, 56, 72); SX.globalCompositeOperation = 'source-over';
        c.globalAlpha = 0.7 * lamp.k; c.drawImage(cv, Math.round(sx - 28 * k - cx), Math.round(a.y - 30 - 70 * k - cy), Math.round(56 * k), Math.round(72 * k)); c.globalAlpha = 1; } }, -4.2);
    return { Y, g, TY, fin, kael, rook, cA, cB, D, lamp, shadowed };
  }
  // (story mode: the film's one long scene is three here, and the fight between them is played: js/story/boss-rook.js)
  MV.scene('e1_f1_drum', function* (S) {
    const { Y, g, TY, fin, kael, rook, cA, cB, D, lamp, shadowed } = rookStage(S, { music: 'calm' });
    // noon: Kael on his knees at the shoe mountain, the crane working
    S.camSet(900, g - 70, 1.6); S.camTo(920, g - 66, 1.7, 240, 'lin'); S.place('粉碎场', '正午', 150); yield 80;
    // the engine coughs twice and dies
    Y.crane.on = 0; Y.cough(); S.sfx('block'); S.shake(1, 6); yield 24; S.sfx('block'); S.shake(1, 6); yield 30; S.sfx('tele'); yield 30;
    S.pose(kael, 'idle'); kael.face = 1; S.emote(kael, '?', 40);
    // out of the shed: a boy with a brass drum. Then a second. Then a third
    S.cut([kael, at(1030, g)], { zmax: 1.9, margin: 20 });
    S.tween(rook, { alpha: 1 }, 10, 'lin'); yield* S.walk(rook, 1030, 0.9, 'walk'); rook.face = -1;
    S.tween(cA, { alpha: 0.72 }, 10, 'lin'); yield* S.walk(cA, 994, 0.9, 'walk'); cA.face = -1;
    S.tween(cB, { alpha: 0.72 }, 10, 'lin'); cB.x = 1000; yield* S.walk(cB, 1064, 0.9, 'walk'); cB.face = -1; yield 20;
    S.shot(rook, 2.5, 0, -16); yield 10;
    yield* sy(S, 'rook', '……啊。', Object.assign({ shot: false, cps: 8 }, R3));
    S.shot(kael, 2.6, 0, 8);
    yield* sy(S, 'kael', '喂！', { shot: false, pose: 'shout', cps: 15, hold: -16 });
    // three ways at once; Kael picks the one laughing loudest
    S.music('battle'); S.cut([kael, at(1180, g)], { zmax: 1.5, margin: 20 });
    S.go(cA, 700, 2.6, 'run'); cA.z = -1; S.go(cB, 1420, 2.6, 'run'); cB.z = -1; S.go(rook, 1150, 2.4, 'run');
    S.fork(function* () { yield 36; S.emote(rook, 'spark', 40); });
    S.fork(function* () { yield 10; yield* S.walk(kael, 1080, 2.3, 'run'); kael.face = 1; S.pose(kael, 'point'); });
    const fol = S.fork(function* () { for (;;) { S.frame([kael, rook], { frames: 0, zmax: 1.9, margin: 30 }); yield 1; } });
    yield* sy(S, 'kael', '那是吊车的！放回去！', { shot: false, cps: 15, hold: -20 });
    while (rook.pose === 'run') yield 1; S.jumpTo(rook, 1196, TY, 34, 26); yield 30; rook.face = -1; S.kill(fol);
    S.frame([kael, rook], { frames: 20, zmax: 2.0, margin: 26 });
    yield* sy(S, 'rook', '听不见！', { shot: false, cps: 15, hold: -16 });
    while (kael.pose === 'run') yield 1;
    yield* sy(S, 'kael', '你听得见！', { shot: false, pose: 'point', keep: true, cps: 15, hold: -16 });
    yield* sy(S, 'rook', '我们干得太漂亮了，听不见！', { shot: false, pose: 'cheer', keep: true, cps: 15 });
    S.pose(rook, 'idle'); S.emote(kael, 'anger', 50); S.pose(kael, 'stagger'); yield 20;
    yield* S.close(20);
  });
  MV.scene('e1_f2_doors', function* (S) {
    const { Y, g, TY, fin, kael, rook, cA, cB, D, lamp, shadowed } = rookStage(S, { music: 'battle' });
    Y.crane.on = 0; kael.x = 1070; rook.x = 1196; rook.y = TY; rook.alpha = 1; S.pose(kael, 'idle');
    // he goes up the wall of doors: the storm in his palms bites into the steel and he sticks
    S.cut([kael, at(1150, TY - 20)], { zmax: 2.2, margin: 20 }); S.go(kael, 1096, 1.5, 'run'); yield 14;
    S.jumpTo(kael, 1106, g - 24, 14, 14); yield 14; S.pose(kael, 'reach'); kael.face = 1; fx.spark(1112, g - 34, GOLD, 10, 2); fx.ring(1112, g - 34, GOLD, 2, 12, 10); S.sfx('zap'); S.emote(kael, '!', 40); yield 40;
    S.jumpTo(kael, 1106, g - 40, 6, 10); yield 10; S.pose(kael, 'reach'); fx.spark(1112, g - 48, GOLD, 8, 2); S.sfx('zap'); yield 16;
    S.jumpTo(kael, 1158, TY, 14, 16); yield 18; kael.face = 1; S.pose(kael, 'guard');
    S.frame([kael, rook], { frames: 16, zmax: 2.6, margin: 30 });
    yield* say(S, 'rook', '哦，这招新鲜！很新鲜。兄弟们？', { shot: false, pose: 'point' });
    // the two others, along the top from either side
    cA.hidden = cB.hidden = false; cA.alpha = cB.alpha = 0.72; cA.x = 1060; cA.y = g; cA.z = 0; S.jumpTo(cA, 1124, TY, 30, 20); cB.x = 1280; cB.y = g; cB.z = 0; S.jumpTo(cB, 1226, TY, 30, 20); S.sfx('dash'); yield 24; cA.face = 1; cB.face = -1;
    S.frame([cA, kael, rook, cB], { frames: 14, zmax: 2.3, margin: 18 });
    yield* sy(S, 'kael', '哪个是真的？', { shot: false, pose: 'guard', keep: true });
    S.aura(rook, '#fff2b0', 50); S.emote(kael, '?', 30);
    yield* sy(S, 'rook', '全是！', Object.assign({ shot: false, cps: 12 }, R3));
    yield 14; yield* S.close(16);
  });
  MV.scene('e1_f3_pile', function* (S) {
    const { Y, g, TY, fin, kael, rook, cA, cB, D, lamp, shadowed } = rookStage(S, { music: 'battle' });
    Y.crane.on = 0; D[1].gone = D[2].gone = true; cA.hidden = cB.hidden = true; kael.x = 1172; kael.y = TY; kael.face = -1; kael.noAim = true; rook.x = 1124; rook.y = TY; rook.face = 1; rook.alpha = 1; S.pose(kael, 'kneeldown'); S.pose(rook, 'idle');
    S.frame([rook, kael], { frames: 0, zmax: 2.6, margin: 30 }); yield 20;
    // 3. a bent nail from his jacket, thrown with the storm in it, a little amber comet into the drum
    S.pose(kael, 'rise', 1); yield 8; S.pose(kael, 'cast', 1); kael.face = -1; S.sfx('zap');
    { const nail = { x: kael.x - 8, y: TY - 26 }, d = S.addDraw((c, cx, cy) => { art.glow(c, Math.round(nail.x - cx), Math.round(nail.y - cy), 5, GOLD, 0.8); R(c, '#fff6c8', nail.x - cx - 1, nail.y - cy, 3, 1); }, 2);
      for (let i = 0; i < 9; i++) { nail.x += (rook.x + 6 - nail.x) / (9 - i); nail.y += (TY - 21 - nail.y) / (9 - i); fx.spark(nail.x, nail.y, GOLD, 1, 0.6); yield 1; } S.draws.splice(S.draws.indexOf(d), 1); }
    fx.spark(rook.x + 6, TY - 21, GOLD, 12, 2.5); fx.ring(rook.x + 6, TY - 21, '#fff6c8', 2, 14, 10); S.sfx('perfect'); S.shake(3, 8); S.pose(rook, 'hurt'); S.emote(rook, '!', 40);
    const dr = D[0]; dr.by = null; dr.x = rook.x + 6; dr.y = TY - 21; S.tween(dr, { x: SX0 - 14 }, 30, 'lin'); S.tween(dr, { y: TY - 34 }, 10, 'out', () => S.tween(dr, { y: g - 4 }, 20, 'in', () => { S.sfx('land'); fx.dust(dr.x, g, 2, -1); })); yield 34; S.pose(kael, 'guard');
    S.frame([rook, kael], { frames: 0, zmax: 2.6, margin: 30 });
    yield* say(S, 'rook', '那个是真的！真的那个！知道我们把它弄出棚子花了多久吗？', { shot: false, pose: 'shout' });
    yield* say(S, 'kael', '跟你放回去花的一样久。', { shot: false, pose: 'point' });
    yield* sy(S, 'rook', '行。行吧。兄弟们——压上！', { shot: false, pose: 'cast', keep: true, cps: 15 });
    // 4. the pile-on, in a rhythm like a stamping chorus; the fifth throws the whole heap into the air
    S.pose(rook, 'idle'); S.frame([at(1100, g), at(1240, g)], { frames: 12, zmax: 2.3, margin: 10 }); S.pose(kael, 'guard'); kael.face = 1;
    const P = [];
    for (let i = 0; i < 4; i++) { const from = i % 2 ? 1262 : 1086, to = [kael.x - 14, kael.x + 14, kael.x - 6, kael.x + 2][i], cl = cloneOf(S, rook, 'rp' + i, from, { y: g, face: i % 2 ? -1 : 1 }); P.push(cl);
      S.jumpTo(cl, to, i === 3 ? TY - 16 : TY, 30, 14); S.sfx('dash'); S.sfx('block'); yield 16; S.pose(cl, ['reach', 'reach', 'sweep', 'fall'][i]); cl.face = cl.x < kael.x ? 1 : -1; S.shake(2, 5); kael.tremble = 1; }
    const big = cloneOf(S, rook, 'rp4', 1270, { y: g }); P.push(big); S.jumpTo(big, kael.x + 30, TY, 34, 16); yield 18; big.face = -1;
    S.pose(big, 'launcher', 0); S.emote(kael, 'sweat', 40); yield 16; S.pose(big, 'launcher', 1); S.sfx('heavy'); S.shake(5, 12); kael.tremble = 0;
    // up, and down, a long way, in a shower of steel
    S.knock(kael, -92, 70, 52, 'fallen'); P.slice(0, 4).forEach((cl, i) => { S.knock(cl, -30 - i * 16, 60, 40); S.fork(function* () { yield 20 + i * 4; poof(S, cl); }); });
    S.frame([at(1040, g), at(1200, TY)], { frames: 30, zmax: 1.9, margin: 20 }); yield 50; S.sfx('heavy'); S.shake(4, 12);
    for (let i = 0; i < 6; i++) { fx.debris(kael.x + (i - 3) * 6, g - 40, '#8a7a6a', 2); } S.sfx('block'); yield 30; poof(S, big);
    S.camSet(kael.x + 4, g - 8, 3.6); S.camTo(kael.x + 4, g - 9, 3.8, 300, 'lin');
    yield* sy(S, 'kael', '今天第二回从高处掉下来了……天上那回也算的话。', { shot: false, pose: 'fallen', keep: true });
    // five boys on the stack now, one grin
    S.pose(kael, 'rise', 0); yield 12; S.pose(kael, 'rise', 1); yield 12; S.pose(kael, 'guard'); kael.face = 1;
    yield 20; yield* S.close(14);
  });
  MV.scene('e1_f4_shadows', function* (S) {
    const { Y, g, TY, fin, kael, rook, cA, cB, D, lamp, shadowed } = rookStage(S, { music: 'battle' });
    Y.crane.on = 0; D.forEach(d => { d.gone = true; }); cA.hidden = cB.hidden = true; kael.x = 1066; rook.y = TY; rook.alpha = 1; S.pose(kael, 'guard');
    const five = [cloneOf(S, rook, 'r5a', 1122, { y: TY }), cloneOf(S, rook, 'r5b', 1146, { y: TY }), cloneOf(S, rook, 'r5c', 1172, { y: TY }), cloneOf(S, rook, 'r5d', 1198, { y: TY })];
    five.forEach(a => { a.alpha = 0.95; fx.ring(a.x, TY - 20, TEAL, 3, 14, 10); }); rook.x = 1222; rook.face = -1; S.pose(rook, 'idle'); S.sfx('tele');
    shadowed.push(five[0], five[2], five[3], rook);
    S.camTo(1160, TY - 22, 2.0, 20, 'io'); yield 26; S.camTo(1166, TY - 24, 2.15, 300, 'lin');
    yield* sy(S, 'r5c', '你待在下面！我们喜欢你！你这张脸好看，别打坏了！', { name: '鲁克', shot: false, pose: 'point', cps: 15, hold: 30 });
    // the lamp swings, and throws their shadows on the wall: count them
    lamp.k = 1; S.sfx('swing'); S.camSet(1172, TY - 56, 1.9); S.camTo(1172, TY - 58, 2.05, 260, 'lin'); yield 90;
    S.pose(kael, 'lookup'); S.camSet(1150, TY - 22, 1.75); S.camTo(1150, TY - 24, 1.86, 200, 'lin');
    yield* sy(S, 'kael', '五个人……', { shot: false, cps: 8, pose: 'lookup', keep: true });
    S.camSet(1160, TY - 60, 2.3); yield 40;
    yield* sy(S, 'kael', '四个影子。', { shot: false, cps: 8 });
    yield* S.close(16);
  });
  MV.scene('e1_f5_storm', function* (S) {
    const { Y, g, TY, fin, kael, rook, cA, cB, D, lamp, shadowed } = rookStage(S, { music: 'battle' });
    Y.crane.on = 0; D.forEach(d => { d.gone = true; }); cA.hidden = cB.hidden = true; kael.x = 1066; rook.y = TY; rook.alpha = 1; lamp.k = 1; S.pose(kael, 'guard');
    const five = [cloneOf(S, rook, 'r5a', 1122, { y: TY }), cloneOf(S, rook, 'r5b', 1146, { y: TY }), cloneOf(S, rook, 'r5c', 1172, { y: TY }), cloneOf(S, rook, 'r5d', 1198, { y: TY })];
    five.forEach(a => { a.alpha = 0.95; fx.ring(a.x, TY - 20, TEAL, 3, 14, 10); }); rook.x = 1222; rook.face = -1; S.pose(rook, 'idle'); S.sfx('tele');
    shadowed.push(five[0], five[2], five[3], rook);
    // the one with sweat on his forehead and a stung knuckle
    S.shot(rook, 3.6, 0, 0); S.emote(rook, 'sweat', 70); S.aura(rook, '#ff8a6a', 50); const kn = S.addDraw((c, cx, cy) => { R(c, '#d8283a', rook.x - 6 - cx, rook.y - 19 - cy, 1, 1); }, 1); yield 60;
    S.shot(kael, 3.0, 0, 6); kael.face = -1; yield 8; kael.face = 1; S.emote(kael, '!', 30); yield 16;
    yield* sy(S, 'kael', '逮着你了。', { shot: false, cps: 10, pose: 'guard', keep: true });
    // ULT: through the bottom of the stack like a bull through a fence
    S.music('hit'); S.cutin('kael', 64, { art: 'ult_kael', side: 'r', col: GOLD }); S.pose(kael, 'charge'); S.aura(kael, GOLD, 70); S.sfx('charge'); S.shot(kael, 2.6, 14, 10, 'out'); S.speed = 0.4; S.speedLines(true, GOLD);
    S.fork(function* () { for (let i = 0; i < 6; i++) { fx.spark(kael.x + 6, g - 26 - (i % 2) * 4, GOLD, 5, 2); yield 8; } }); yield 22; S.speed = 1; S.speedLines(false); yield 34;
    S.cut([kael, at(SX0 + 60, TY)], { zmax: 2.2, margin: 16 });
    { kael.mv = (kael.mv || 0) + 1; kael.noAim = true; S.pose(kael, 'dash'); kael.face = 1; S.sfx('dash'); const x0 = kael.x, tx = SX0 + 6, n = 12; for (let i = 1; i <= n; i++) { kael.x = x0 + (tx - x0) * i / n; if (i % 2 === 0) fx.ghost(SW.mvSheet(kael.sheet, 'dash') || kael.sheet, 'dash', 0, kael.x, kael.y, false); fx.spark(kael.x, g - 20, GOLD, 2, 1); yield 1; } }
    S.pose(kael, 'special', 1); fin('#fff6c8', 10); S.impact(3); S.lightning(SX0 + 30, GOLD); S.blast(SX0 + 40, g - 24, GOLD, 80, true); S.speed = 0.35; S.speedLines(true, GOLD);
    Y.stack.on = 0; Y.stack.pile = 1; for (let i = 0; i < 12; i++) fx.debris(SX0 + 10 + i * 9, g - 10 - (i % 4) * 10, ['#d8ccaa', '#6a2a22', '#2a5a5a', '#8a4a2a'][i % 4], 3);
    // one long arc out of his fist and through every one of them in a row, held long enough to count them by it
    const row = five.concat([rook]), arc = { a: 0 };
    S.addDraw((c, cx, cy, t) => { if (arc.a <= 0) return; const r = rnd((t >> 1) + 3); let x0 = kael.x + 8, y0 = kael.y - 26; c.globalAlpha = Math.min(1, arc.a);
      for (const a of row) { if (a.hidden) continue; const x1 = a.x, y1 = a.y - 22, pts = [[x0, y0]]; for (let k = 1; k < 6; k++) pts.push([x0 + (x1 - x0) * k / 6 + (r() - 0.5) * 6, y0 + (y1 - y0) * k / 6 + (r() - 0.5) * 10]); pts.push([x1, y1]);
        art.glow(c, Math.round(x1 - cx), Math.round(y1 - cy), 12 + 3 * Math.sin(t * 0.5), GOLD, 0.55);
        for (let k = 0; k < pts.length - 1; k++) { const [ax, ay] = pts[k], [bx, by] = pts[k + 1]; art.line(c, GOLD, Math.round(ax - cx), Math.round(ay - cy - 1), Math.round(bx - cx), Math.round(by - cy - 1), 1); art.line(c, GOLD, Math.round(ax - cx), Math.round(ay - cy + 1), Math.round(bx - cx), Math.round(by - cy + 1), 1); art.line(c, '#ffffff', Math.round(ax - cx), Math.round(ay - cy), Math.round(bx - cx), Math.round(by - cy), 1); }
        x0 = x1; y0 = y1; }
      c.globalAlpha = 1; }, 2.5);
    // frame the whole chain, heads of the row clear of the letterbox
    const aTop = TY - 50, aBot = g + 8, aL = kael.x - 24, aR = rook.x + 24, aZ = Math.min(2.0, 190 / (aBot - aTop), 460 / (aR - aL)), aX = (aL + aR) / 2, aY = (aTop + aBot) / 2;
    S.camTo(aX, aY, aZ, 6, 'io'); arc.a = 1; S.sfx('zap'); S.sfx('awaken');
    row.forEach(a => { a.tremble = 1; S.pose(a, 'hurt'); });
    S.fork(function* () { for (let i = 0; i < 14; i++) { row.forEach(a => { a.flash = 3; fx.spark(a.x, a.y - 22, i % 2 ? '#ffffff' : GOLD, 3, 1.6); }); fx.spark(kael.x + 8, kael.y - 26, GOLD, 4, 1.4); S.sfx(i % 3 ? 'zap' : 'hit'); S.shake(2, 6); yield 7; } });
    yield 26; S.camTo(aX + 6, aY, aZ * 1.05, 40, 'io'); yield 30;
    // and then the whole row goes at once
    fin('#fff6c8', 8); S.sfx('explode'); S.shake(6, 16); S.tween(arc, { a: 0 }, 30, 'lin');
    five.forEach((a, i) => S.fork(function* () { yield 2 + i * 4; a.tremble = 0; S.lightning(a.x, GOLD); fx.ring(a.x, a.y - 20, GOLD, 3, 26, 14); fx.spark(a.x, a.y - 20, '#fff6c8', 10, 2.4); S.hit(a, { col: GOLD, shake: 3, stop: 3 }); S.knock(a, (i - 1.5) * 20, 26, 30); yield 16; poof(S, a); }));
    S.fork(function* () { yield 4; rook.tremble = 0; S.pose(rook, 'hurt'); S.hit(rook, { col: GOLD, shake: 6, stop: 6 }); S.knock(rook, kael.x + 30 - rook.x, 26, 40, 'fallen'); });
    S.fork(function* () { yield 44; S.frame([kael, rook], { frames: 24, zmax: 2.5, margin: 26 }); });
    yield 80; S.speed = 1; S.speedLines(false); yield 14;
    // the real one on his back in a pile of doors; Kael gets up over him
    S.pose(kael, 'kneel'); kael.face = 1; S.sfx('land'); S.shake(3, 8); kn.on = 0; S.draws.splice(S.draws.indexOf(kn), 1); lamp.k = 0.3;
    S.frame([kael, rook], { frames: 20, zmax: 2.8, margin: 26 }); yield 30; S.pose(kael, 'rise', 1); yield 12; S.pose(kael, 'idle'); kael.face = 1; yield 10;
    S.shot(kael, 3.1, 16, 8); S.fork(function* () { for (let i = 0; i < 4; i++) { yield 22; fx.spark(kael.x + 8, g - 18, GOLD, 4, 1.6); } });
    yield* sy(S, 'kael', '从垃圾堆里出来，就冲进风暴！', { shot: false, pose: 'point', keep: true, cps: 15, hold: 10 });
    // from the pile of doors, one voice for all of them
    S.camSet(rook.x + 4, g - 10, 4.0); S.camTo(rook.x + 4, g - 11, 4.3, 200, 'lin'); S.emote(rook, 'sweat', 60); yield 20;
    yield* sy(S, 'rook', '……我们五个，都疼。', { shot: false, pose: 'fallen', keep: true, cps: 10, hold: 16 });
  });

  // ================================================================== the wolf, the storm-eye, and a debt
  MV.scene('e1_g_wolf', function* (S) {
    S.open('yard', { fade: 10, col: '#ffffff' }); S.bounds(980, 1340); S.music('silence'); const Y = yard(S), g = S.gy(1000); S.tint('#0a1030', 0.12, 1);
    Y.crane.on = 0; Y.stack.on = 0; Y.stack.pile = 1;
    const kael = S.add('kael', { x: 1150, face: 1, pose: 'kneel' }), rook = S.add('rook', { x: 1180, face: -1, pose: 'fallen' }), fenn = S.add('fenn', { x: 1330, face: -1, y: g, flat: true }), ferra = S.add('ferra', { x: 960, face: 1, y: g, flat: true });
    const drum = [{ x: 1166, y: g - 4 }]; drums(S, drum);
    // the wolf made of violet lightning (st.x, st.dir, st.sit, st.snarl, st.a)
    const wolf = { x: 1166, dir: -1, sit: 0, snarl: 1, a: 0, s: 30, howl: 0 };
    S.addDraw((c, cx, cy, t) => { if (wolf.a <= 0 || !SW.fennWolf || !SW.fennWolf.wolf) return; art.glow(c, Math.round(wolf.x - cx), Math.round(g - 14 - cy), 26, WOLF, 0.18 * wolf.a);
      SW.fennWolf.wolf(c, Math.round(wolf.x - cx), Math.round(g - cy), wolf.s, wolf.dir, { sit: !!wolf.sit, snarl: wolf.snarl, howl: !!wolf.howl, t, a: wolf.a }); }, 1.2);
    // the world goes white and violet; every hair stands up
    S.camSet(1166, g - 20, 2.6); S.flash(WOLF, 30); S.sfx('zap'); S.sfx('roar'); S.shake(4, 20); wolf.a = 1;
    S.pose(kael, 'fallen'); kael.x = 1146; kael.tremble = 1; rook.tremble = 1;
    const buzz = S.fork(function* () { for (let i = 0; ; i++) { fx.spark(1150 + (i * 13) % 40, g - 6 - (i % 3) * 3, WOLF, 2, 1); if (i % 4 === 0) S.sfx('zap'); yield 8; } });
    S.camTo(1166, g - 24, 2.9, 300, 'lin'); yield 40; S.music('tension');
    // Kael answers it the only way he knows: one bolt, point-blank. The wolf takes it in its jaws and swallows it.
    S.kill(buzz); S.tween(wolf, { x: 1204 }, 24, 'out'); kael.tremble = 0; kael.noAim = true; kael.face = 1; S.pose(kael, 'kneel'); S.cut([kael, at(1222, g)], { zmax: 2.9, margin: 14 }); yield 26;
    const hsW = handStorm(S, kael, 60, 8, 16); S.sfx('charge'); S.emote(kael, 'anger', 30); S.camTo(S.cam.x + 4, S.cam.y, S.cam.z * 1.08, 40, 'io'); yield 40;
    S.pose(kael, 'cast', 1); S.speed = 0.5; S.speedLines(true, GOLD); S.sfx('zap'); S.bolt(kael.x + 8, g - 18, wolf.x - 4, g - 16, GOLD); S.bolt(kael.x + 8, g - 20, wolf.x - 4, g - 13, '#ffffff'); fx.spark(kael.x + 8, g - 18, GOLD, 8, 1.6); S.shake(3, 10);
    wolf.howl = 1; yield 10; fx.ring(wolf.x - 4, g - 16, GOLD, 18, 2, 16); fx.ring(wolf.x - 4, g - 16, WOLF, 2, 20, 18); S.flash(WOLF, 8); S.sfx('roar'); yield 24; S.speed = 1; S.speedLines(false); wolf.howl = 0; hsW.on = false;
    S.pose(kael, 'kneel'); S.emote(kael, '!', 40); S.shot(kael, 3.5, 0, 6); yield 40;
    yield* sy(S, 'kael', '……它把我的雷吃了。', { shot: false, pose: 'kneel', keep: true, cps: 10 });
    S.pose(kael, 'fallen'); kael.tremble = 1; S.camSet(1160, g - 22, 2.9);
    const buzz2 = S.fork(function* () { for (let i = 0; ; i++) { fx.spark(1150 + (i * 13) % 40, g - 6 - (i % 3) * 3, WOLF, 2, 1); if (i % 4 === 0) S.sfx('zap'); yield 8; } }); yield 20;
    // a man walks out of the steam
    S.frame([kael, fenn], { frames: 40, zmax: 2.2, margin: 24 }); yield* S.walk(fenn, 1214, 0.8, 'walk'); fenn.face = -1; yield 20;
    S.camSet(1150, g - 10, 3.6); S.camTo(1150, g - 12, 3.8, 200, 'lin'); yield 24;
    S.shot(fenn, 2.7, 0, -6);
    yield* say(S, 'fenn', '谁把瓦拉的风暴之眼，刻在深线的铁皮上？', { shot: false, cps: 11 });
    S.shot(kael, 3.2, 0, 10); S.emote(kael, 'sweat', 40); yield 40;
    // he lifts a hand and the wolf steps off
    S.pose(fenn, 'cast', 0); S.frame([kael, fenn], { frames: 20, zmax: 2.4, margin: 24 }); yield 10; S.kill(buzz2); S.tween(wolf, { x: 1262 }, 40, 'io'); wolf.dir = 1; yield 20; kael.tremble = 0; rook.tremble = 0; S.pose(fenn, 'idle'); fenn.face = -1;
    S.pose(kael, 'sit'); kael.face = 1; S.sfx('land'); yield 16; wolf.dir = -1; wolf.sit = 1; wolf.snarl = 0;
    yield* say(S, 'kael', '我。我刻的。免得忘了，是哪片天把我扔出来的。', { shot: false, pose: 'sit', keep: true, to: 'fenn' });
    S.pose(fenn, 'kneel'); S.frame([kael, fenn], { frames: 30, zmax: 2.8, margin: 24 }); yield 20;
    yield* say(S, 'fenn', '风暴氏族。', { shot: false, pose: 'kneel', keep: true });
    S.shot(kael, 3.0, 0, 8); S.emote(kael, '!', 40);
    yield* say(S, 'kael', '对！凯尔！你也是瓦拉来的？', { shot: false, pose: 'sit', keep: true, cps: 15 });
    S.frame([fenn, at(wolf.x, g)], { frames: 30, zmax: 2.8, margin: 20 }); S.tween(wolf, { x: 1254 }, 30, 'io');
    yield* say(S, 'fenn', '狩猎氏族。裂口卷走我那天，我的狼扑了上去。', { shot: false, pose: 'kneel', keep: true });
    yield* say(S, 'fenn', '……它也过来了。大半个。', { shot: false, pose: 'kneel', keep: true, hold: 10 });
    S.frame([kael, fenn], { frames: 30, zmax: 2.6, margin: 24 });
    yield* say(S, 'kael', '你一路下来，就为了找我？', { shot: false, pose: 'sit', keep: true });
    S.shot(fenn, 3.0, 0, -4);
    yield* say(S, 'fenn', '我下来找那个洞。你在洞里。', { shot: false, pose: 'kneel', keep: true });
    // the one underneath
    S.camSet(rook.x + 6, g - 10, 4.4); S.camTo(rook.x + 6, g - 11, 4.7, 300, 'lin');
    yield* say(S, 'rook', '打扰一下。他不是一个人。鲁克——我们是他兄弟。', { shot: false, pose: 'fallen', keep: true });
    // two faces: Kael who did not know he had one, Fenn who knows he has none
    face(S, kael, 4, 4.6); S.emote(kael, '?', 40); yield 44;
    face(S, fenn, -4, 4.4); S.emote(fenn, '...', 36); yield 40;
    face(S, kael, 6, 4.0);
    yield* say(S, 'kael', '什么时候的事？', { shot: false, pose: 'sit', keep: true });
    S.shot(rook, 3.2, 0, 0);
    yield* say(S, 'rook', '十秒前。你本可以把我们交给狼，你没有。……能从我们胸口下去吗？', { shot: false, pose: 'fallen', keep: true });
    // Ferra arrives the way a storm arrives: the junk of the yard rises all round them
    S.music('threat'); S.pose(rook, 'sit'); rook.x = 1188;
    const junk = []; { const r = rnd(5); for (let i = 0; i < 18; i++) junk.push({ x: 1000 + i * 15 + Math.round(r() * 8), y0: g - 4, h: 20 + Math.round(r() * 46), k: i % 4, ph: r() * 6, up: 0 }); }
    const saw = { a: 0 };
    S.addDraw((c, cx, cy, t) => { for (const j of junk) { if (j.up <= 0) continue; const x = Math.round(j.x - cx), y = Math.round(j.y0 - j.h * j.up + Math.sin(t * 0.04 + j.ph) * 2 * j.up - cy);
        if (j.k === 0) { R(c, '#1a1a20', x - 4, y - 1, 9, 3); R(c, '#8a8e98', x - 3, y, 7, 1); R(c, '#8a8e98', x - 4, y - 1, 2, 3); R(c, '#8a8e98', x + 3, y - 1, 2, 3); }
        else if (j.k === 1) { R(c, '#1a1a20', x - 1, y - 2, 3, 5); R(c, '#a8a090', x, y - 1, 1, 3); }
        else if (j.k === 2) { disc(c, x, y, 3, '#1a1a20'); disc(c, x, y, 2, '#c8ccd8'); R(c, '#ffffff', x - 1, y - 1, 1, 1); }
        else { R(c, '#1a1a20', x - 5, y - 2, 11, 5); R(c, '#6a3a2a', x - 4, y - 1, 9, 3); } }
      if (saw.a > 0 && !ferra.hidden) { const an = t * 0.06, x = Math.round(ferra.x + ferra.face * 8 + Math.cos(an) * 13 - cx), y = Math.round(ferra.y - 30 + Math.sin(an) * 6 - cy); c.globalAlpha = saw.a; disc(c, x, y, 4, '#2a2a30'); disc(c, x, y, 3, '#a8b0bc'); for (let k = 0; k < 6; k++) { const a2 = k + t * 0.3; R(c, '#e8ecf4', x + Math.round(Math.cos(a2) * 4), y + Math.round(Math.sin(a2) * 4), 1, 1); } R(c, '#2a2a30', x, y, 1, 1); c.globalAlpha = 1; } }, -0.2);
    S.sfx('heavy'); S.sfx('block'); S.shake(3, 30); S.cut([ferra, at(1180, g)], { zmax: 1.8, margin: 20 });
    junk.forEach((j, i) => S.fork(function* () { yield i * 3; S.tween(j, { up: 1 }, 50, 'out'); }));
    S.tween(saw, { a: 1 }, 40, 'lin'); yield* S.walk(ferra, 1100, 0.8, 'walk'); ferra.face = 1; S.pose(ferra, 'guard'); yield 20;
    S.shot(ferra, 2.6, 0, 8);
    yield* say(S, 'ferra', '那是我的调节器。', { shot: false, pose: 'point', keep: true });
    S.frame([ferra, kael, rook], { frames: 0, zmax: 2.3, margin: 20 }); S.pose(kael, 'sit'); S.pose(rook, 'sit');
    yield* say(S, 'ferra', '吊车死了。灯笼组的老鼠，又摸进了我的机房。', { shot: false, pose: 'cross', keep: true });
    // the grin goes out of him like a lamp
    S.music('lore'); S.shot(rook, 3.0, 40, 0); S.pose(rook, 'headdown');
    yield* say(S, 'rook', '总监署断了贫民区的电。借一星期点灯，本来要还的。', { shot: false, pose: 'headdown', keep: true });
    // Kael stands up between the junk and Rook
    S.pose(kael, 'rise', 1); yield 10; S.pose(kael, 'idle'); kael.face = -1; yield* S.walk(kael, 1140, 0.6, 'walk'); kael.face = -1;
    S.frame([ferra, kael], { frames: 20, zmax: 2.6, margin: 24 });
    yield* say(S, 'kael', '他比你的吊车更需要它。', { shot: false, to: 'ferra' });
    face(S, ferra, 4, 4.0);
    yield* say(S, 'ferra', '下面这儿，谁都比别人更需要点什么。下面就是这样。让开。', { shot: false, pose: 'cross', keep: true });
    face(S, kael, -4, 4.2);
    yield* say(S, 'kael', '记我账上。我归你，直到还清——他这一星期，也拿我来还。', { shot: false, pose: 'talk' });
    S.frame([ferra, kael], { frames: 0, zmax: 2.6, margin: 24 });
    yield* say(S, 'ferra', '你不认识他。', { shot: false, pose: 'cross', keep: true });
    face(S, kael, -2, 4.6); kael.face = 1; yield 10; kael.face = -1;
    yield* say(S, 'kael', '他说，他是我兄弟。', { shot: false });
    yield* say(S, 'ferra', '他见谁都这么说。', { shot: false, pose: 'cross', keep: true });
    S.shot(rook, 3.2, 0, 0);
    yield* sy(S, 'rook', '不是见谁都说。', { shot: false, pose: 'sit', keep: true, cps: 9, hold: 10 });
    // she looks at the drum, and then at Fenn, who says nothing at all
    S.frame([ferra, fenn], { frames: 30, zmax: 1.9, margin: 30 }); yield 30; S.emote(fenn, '...', 50); yield 40;
    junk.forEach((j, i) => S.fork(function* () { yield i * 2; S.tween(j, { up: 0 }, 50, 'in'); })); S.tween(saw, { a: 0 }, 70, 'lin'); S.sfx('land'); S.pose(ferra, 'idle'); S.music('calm');
    S.frame([ferra, kael], { frames: 30, zmax: 2.6, margin: 24 }); yield 40;
    S.shot(ferra, 2.4, 0, 20); ferra.face = 1;
    yield* say(S, 'ferra', '鲁克。八天，上好油，还回来。', { shot: false, pose: 'point' });
    S.frame([ferra, fenn], { frames: 20, zmax: 1.9, margin: 30 });
    yield* sy(S, 'ferra', '你呢？', { shot: false, pose: 'cross', keep: true, to: 'fenn' });
    S.shot(fenn, 2.8, 0, -8);
    yield* say(S, 'fenn', '等我弄清，是什么撕开了天。', { shot: false });
    S.shot(ferra, 2.6, 0, 8);
    yield* say(S, 'ferra', '那就猎老鼠。它们啃我电线。', { shot: false, pose: 'cross', keep: true });
    // she walks off through the steam and calls back without turning
    S.go(ferra, 900, 1.0, 'walk'); S.frame([kael, rook], { frames: 40, zmax: 2.4, margin: 30 }); yield 50;
    yield* sy(S, 'ferra', '火花。玻璃。', { shot: false, cps: 10 });
    // Rook hugs the drum and laughs; two copies slap Kael on the back and blow away
    drum[0].gone = true; S.pose(rook, 'cheer'); S.emote(rook, 'spark', 50);
    const s1 = cloneOf(S, rook, 'rs1', kael.x - 22, { face: 1 }), s2 = cloneOf(S, rook, 'rs2', kael.x + 22, { face: -1 }); fx.ring(s1.x, g - 20, TEAL, 3, 14, 10); fx.ring(s2.x, g - 20, TEAL, 3, 14, 10); S.sfx('tele');
    S.frame([s1, kael, s2, rook], { frames: 10, zmax: 2.5, margin: 20 }); yield 12; S.pose(s1, 'a1', 1); S.pose(s2, 'a1', 1); S.sfx('block'); kael.hop = 6; yield 14; poof(S, s1); poof(S, s2); yield 12; S.pose(rook, 'idle'); rook.face = -1;
    yield* say(S, 'rook', '她喜欢你。', { shot: false, to: 'kael' });
    yield* say(S, 'kael', '她叫我去分玻璃。', { shot: false, pose: 'cross', keep: true });
    yield* say(S, 'rook', '这就看得出来。', { shot: false, pose: 'talk2', hold: 10 });
    yield* S.close(26);
  });

  // ================================================================== night by the oil drum
  MV.scene('e1_h_night', function* (S) {
    S.open('yard', { fade: 40 }); S.bounds(1400, 1780); S.music('rain'); const Y = yard(S), g = S.gy(1500); S.tint('#060a24', 0.36, 1);
    Y.crane.on = 0; Y.stack.on = 0; Y.stack.pile = 1;
    S.props([['barrel', 1530, { col: 'rust', fire: true, z: -0.2 }], ['crate', 1420, { n: 2, z: -1.5 }], ['lantern', 1440, { h: 30, col: 'gold', z: -1.2 }]]);
    // a salvage crate to sit on by the fire (drawn under the sitter's hips)
    const seat = { on: 1 }; S.addDraw((c, cx, cy) => { if (!seat.on) return; const x = Math.round(1458 - cx), y = Math.round(g - cy); R(c, '#1c1420', x, y - 11, 18, 11); R(c, '#6a4a30', x + 1, y - 10, 16, 10); R(c, '#8a6440', x + 1, y - 10, 16, 2); R(c, '#3a2618', x + 1, y - 5, 16, 1); }, -0.3);
    const kael = S.add('kael', { x: 1468, face: 1, pose: 'sit' }), rook = S.add('rook', { x: 1590, face: -1, pose: 'sleep' }), fenn = S.add('fenn', { x: 1694, face: 1, pose: 'sit' });
    const bedR = S.bedroll(1590, { a: rook, col: '#3a6a6a', cover: 0.62 });
    // the wolf across his feet, its violet light running a little way into the tunnel
    const wolf = { x: 1716, a: 1, look: 0 };
    S.addDraw((c, cx, cy, t) => { if (!SW.fennWolf || !SW.fennWolf.wolf) return; art.glow(c, Math.round(wolf.x + 14 - cx), Math.round(g - 10 - cy), 30, WOLF, 0.14);
      SW.fennWolf.wolf(c, Math.round(wolf.x - cx), Math.round(g - cy), 18, 1, { sit: true, snarl: 0, t: wolf.look ? t : Math.floor(t / 4) * 4, a: 0.9, howl: false }); }, 0.2);
    S.camSet(1530, g - 34, 1.9); S.camTo(1540, g - 30, 2.1, 500, 'lin'); S.place('粉碎场边上', '隧道口 · 灯调暗的那一个钟头', 200); yield 60;
    // Rook has been talking for some time
    S.frame([kael, rook], { frames: 30, zmax: 2.6, margin: 20 }); S.fork(function* () { yield 32; S.camTo(S.cam.x + 8, S.cam.y - 2, S.cam.z * 1.12, 560, 'lin'); });
    yield* sy(S, 'rook', '……莫罗管灯。我们装好鼓，他就睡着了。睡着了还说谢谢。两遍。我们数了。', { shot: false, cps: 15 });
    yield* sy(S, 'rook', '明天带你去灯笼市。或者后天。或者……', { shot: false, cps: 11 });
    S.fork(function* () { for (let i = 0; i < 3; i++) { S.emote(rook, '...', 40); yield 60; } });
    // a see-through copy sits up beside him, keeps watch a while, and fades
    const w = cloneOf(S, rook, 'rw', 1618, { pose: 'sit', face: -1, alpha: 0 }); S.tween(w, { alpha: 0.55 }, 20, 'lin'); S.shot(w, 2.8, 20, -10); yield 30; w.face = 1; yield 24; w.face = -1; yield 10; S.tween(w, { alpha: 0 }, 36, 'lin', () => { w.hidden = true; }); yield 24;
    // the brother at the tunnel mouth
    S.frame([kael, fenn], { frames: 40, zmax: 2.0, margin: 20 }); yield 44; S.shot(kael, 3.7, 24, 6);
    yield* say(S, 'kael', '能回去吗？穿过裂口，反着走。', { shot: false, pose: 'sit', keep: true });
    S.shot(fenn, 4.2, 0, -2); S.camTo(S.cam.x, S.cam.y, 4.5, 200, 'lin');
    yield* sy(S, 'fenn', '没人回去过。', { shot: false, pose: 'sit', keep: true, cps: 10, hold: 16 });
    S.shot(kael, 3.5, 0, 4); S.camTo(S.cam.x, S.cam.y, 3.8, 120, 'lin'); yield 36;
    yield* sy(S, 'kael', '没人是我。', { shot: false, pose: 'sit', keep: true, cps: 10 });
    S.shot(fenn, 3.0, 0, -8); fenn.hop = 3; yield 20; fenn.hop = 3; yield 40;
    // his grandfather
    S.shot(kael, 4.2, 0, 2); S.camTo(S.cam.x, S.cam.y, 4.6, 600, 'lin');
    yield* say(S, 'kael', '我爷爷看见了。就在山脊上。他叫我别松手。', { shot: false, pose: 'sit', keep: true });
    const hs = handStorm(S, kael, 500, 6, 16); S.sfx('zap');
    yield* sy(S, 'kael', '所以我没松。', { shot: false, pose: 'sit', keep: true, cps: 10, hold: 20 });
    yield* sy(S, 'kael', '……他会以为我死了。', { shot: false, pose: 'headdown', keep: true, cps: 8, hold: 30 });
    S.camSet(1700, g - 30, 2.3); S.camTo(1700, g - 30, 2.5, 300, 'lin'); yield 50;
    yield* sy(S, 'fenn', '他看见你攥住了。雷。在手里。', { shot: false, pose: 'sit', keep: true, cps: 9 });
    S.shot(kael, 3.3, 0, 4); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.1, 260, 'lin');
    yield* sy(S, 'fenn', '他会觉得，你攥对了。', { shot: false, pose: 'sit', keep: true, cps: 9, hold: 20 });
    hs.on = false; S.shot(kael, 3.4, 0, 4); S.pose(kael, 'sit'); fx.spark(kael.x + 6, g - 16, GOLD, 4, 1); yield 70;
    S.frame([kael, rook, fenn], { frames: 30, zmax: 2.1, margin: 20 });
    yield* say(S, 'kael', '天上掉下来，捡着两个兄弟。这垃圾堆，不亏。', { shot: false, pose: 'sit', keep: true });
    face(S, fenn, -4, 3.8);
    yield* sy(S, 'fenn', '一个。', { shot: false, pose: 'sit', keep: true, cps: 8 });
    face(S, kael, 4, 3.8);
    yield* sy(S, 'kael', '两个。', { shot: false, pose: 'sit', keep: true, cps: 8 });
    face(S, fenn, -2, 4.6); S.camTo(S.cam.x, S.cam.y, 5.0, 200, 'lin');
    yield* sy(S, 'fenn', '一个。我不是你兄弟。', { shot: false, pose: 'sit', keep: true, cps: 9 });
    S.shot(kael, 2.8, 0, 6);
    yield* sy(S, 'kael', '你跑了一整天。', { shot: false, pose: 'sit', keep: true, cps: 11 });
    yield* sy(S, 'fenn', '为了那个洞。', { shot: false, pose: 'sit', keep: true, cps: 9 });
    // he lies down and is asleep before he can say anything else
    seat.on = 0; kael.x = 1488; S.pose(kael, 'sleep'); kael.face = 1; S.bedroll(1488, { a: kael, col: '#6a5a4a', mat: '#bcae8e', cover: 0.66, zz: true });
    S.shot(kael, 3.0, 0, 0); S.camTo(S.cam.x, S.cam.y, 3.2, 200, 'lin'); yield 70;
    // far down the tunnel the lamps go out, one, then the next; the wolf lifts its head
    S.music('dread'); S.camSet(1712, g - 34, 3.0); S.camTo(1716, g - 34, 3.3, 400, 'lin'); yield 50;
    Y.lamps[4] = 0; S.sfx('blip', 300); yield 50; Y.lamps[3] = 0; S.sfx('blip', 260); yield 24; S.pose(fenn, 'kneel'); wolf.look = 1; fenn.hop = 4; yield 60;
    // and someone goes along the platform with a taper, and they come back on
    Y.lamps[3] = 1; S.sfx('blip', 800); yield 50; Y.lamps[4] = 1; S.sfx('blip', 900); yield 40; S.music('calm');
    S.frame([kael, fenn], { frames: 90, zmax: 2.0, margin: 30 }); S.pose(fenn, 'sit'); wolf.look = 0; yield 80;
    yield* S.close(24);
  });

  // ================================================================== high above: the Director reads the tear log
  // the Director's office in the Ark: a desk, a wall of grey ledgers, a window down the Skylift
  function office(S, g) {
    S.addDraw((c, cx, cy, t) => { const x = Math.round(1384 - cx), y = Math.round(g - cy);
      R(c, '#0a0c18', x - 1, y - 108, 58, 80); R(c, '#08101e', x, y - 106, 56, 76); for (let k = 0; k < 6; k++) R(c, 'rgba(200,220,255,0.12)', x + 2, y - 100 + k * 12, 52, 1);
      R(c, '#c8d0e0', x + 26, y - 106, 5, 76); R(c, '#8a94a8', x + 30, y - 106, 1, 76); art.glow(c, x + 28, y - 40, 14, '#9fd8ff', 0.12 + 0.04 * Math.sin(t * 0.05));
      for (let k = 0; k < 8; k++) R(c, 'rgba(220,230,255,0.25)', x + 6 + ((k * 23 + (t >> 3)) % 46), y - 36 + (k % 3), 6, 1);
      R(c, '#3a4256', x - 1, y - 108, 58, 2); R(c, '#3a4256', x - 1, y - 30, 58, 2); R(c, '#3a4256', x + 27, y - 108, 1, 80); }, -3);
    S.addDraw((c, cx, cy) => { const x = Math.round(1300 - cx), y = Math.round(g - cy);
      for (let r = 0; r < 4; r++) { R(c, '#1a1e2a', x - 30, y - 86 + r * 18, 46, 2); for (let k = 0; k < 11; k++) { R(c, k % 3 ? '#5a6270' : '#6a7280', x - 29 + k * 4, y - 100 + r * 18, 3, 14); R(c, '#e8ecf4', x - 28 + k * 4, y - 96 + r * 18, 1, 1); } } }, -3.1);
    S.addDraw((c, cx, cy) => { const x = Math.round(1344 - cx), y = Math.round(g - cy);
      R(c, '#0c0e16', x - 20, y - 20, 42, 4); R(c, '#4a4256', x - 19, y - 19, 40, 2); R(c, '#2a2432', x - 18, y - 16, 36, 16); R(c, '#3a3444', x - 18, y - 16, 36, 1); R(c, '#1a1620', x - 2, y - 14, 1, 13);
      R(c, '#5a5a66', x - 12, y - 23, 12, 3); R(c, '#8a8a96', x - 12, y - 23, 12, 1); R(c, '#e8e4d8', x + 4, y - 22, 10, 2); R(c, '#e8e4d8', x + 13, y - 20, 2, 12); R(c, '#2a2a30', x + 6, y - 22, 6, 1); }, 0.5);
  }
  const RUE = () => (SW.data.heroes.rue && SW.data.heroes.rue.sheet) || 'rue';
  MV.scene('e1_i_ledger', function* (S) {
    S.open('spire', { fade: 20 }); S.bounds(1150, 1520); S.music('dread'); const g = S.gy(1340); S.tint('#060a24', 0.3, 1); office(S, g);
    S.props([['hanglight', 1250, { top: 170, h: 96, z: -1 }], ['hanglight', 1440, { top: 170, h: 92, z: -1 }], ['crate', 1226, { n: 2, mark: '账', z: -1.5, col: 'steel' }], ['crate', 1478, { n: 1, mark: '账', z: -1.5, col: 'steel' }], ['cable', 1180, { w: 320, h: 150, h2: 140, n: 2, z: -4 }]]);
    const dir = S.add('director', { sheet: 'director', x: 1336, face: -1 }), clerk = S.add('clerk', { sheet: 'guard', x: 1282, face: 1 });
    const slip = function* (n) { for (let i = 0; i < n; i++) { clerk.sheet = RUE(); S.sfx('tele'); yield 3 + (i % 2) * 2; clerk.sheet = 'guard'; yield 5 + i * 3; } };
    const follow = () => S.fork(function* () { for (;;) { S.frame([clerk, dir], { frames: 0, zmax: 2.3, margin: 26 }); yield 1; } });
    S.camSet(1360, g - 60, 1.6); S.camTo(1340, g - 58, 1.8, 300, 'lin'); S.place('哈尔西恩方舟', '奥蕾莉亚上空 · 同一夜', 150); yield 40;
    // the strip of paper from the tear log
    yield* S.card([{ text: '闸门试验 41 号 · 全功率', size: 84, col: '#ffe0b0' }, { text: '地点：瓦拉，风暴草原　　持续：9 秒', size: 58, col: '#ffffff' }, { text: '接收物质：风筝一只，帆布；男孩一名，活的。', size: 58, col: '#ffffff' }], 270, { dim: 0.72 });
    S.shot(dir, 3.0, 0, -4); S.camTo(S.cam.x, S.cam.y, 3.2, 200, 'lin');
    yield* sy(S, 'director', '活的。', { shot: false, cps: 7, hold: 10 });
    // he gets up from the desk and goes to the window, the Skylift running down into the dark
    let fo = follow(); S.go(dir, 1410, 0.6, 'walk', 'idle');
    yield* say(S, 'director', '全功率的闸门，过不来活物。账上不允许。', { shot: false });
    S.kill(fo); while (dir.pose === 'walk') yield 1; dir.face = 1;
    face(S, clerk, 4, 4.0);
    yield* say(S, 'clerk', '那就是账错了。', Object.assign({ shot: false }, CL));
    S.shot(dir, 3.0, 0, 8); S.lightning(1430, '#9fd8ff');
    yield* say(S, 'director', '账从来不错。只是还不全。', { shot: false });
    S.shot(dir, 3.8, 0, 4); S.camTo(S.cam.x, S.cam.y, 4.1, 300, 'lin');
    yield* say(S, 'director', '他的风暴，和闸门是一个调。他身上，有我缺的那个数。', { shot: false });
    dir.face = -1; S.pose(dir, 'talk'); S.frame([clerk, dir], { frames: 24, zmax: 2.3, margin: 26 });
    yield* say(S, 'director', '被救下的实验体若是逃了，总监署只好——遗憾地——再把他找回来。', { shot: false });
    face(S, clerk, 2, 4.4);
    yield* say(S, 'clerk', '他从来不是实验体。', Object.assign({ shot: false }, CL));
    S.shot(dir, 3.2, 0, -6); S.sfx('blip', 700);
    yield* say(S, 'director', '那一笔，还没入账。', { shot: false, hold: 6 });
    // the new line in the grey ledger, and the picture pinned beside it
    const photo = { a: 0 }; photoOver(S, photo, 'ledger');
    S.tween(photo, { a: 1 }, 24, 'lin'); yield 310; S.tween(photo, { a: 0 }, 24, 'lin'); yield 24;
    // back across the room to the clerk
    fo = follow(); S.go(dir, 1330, 0.6, 'walk', 'idle');
    yield* say(S, 'director', '数着他。他做的每件事，他说过话的每个人。', { shot: false });
    S.kill(fo); while (dir.pose === 'walk') yield 1; dir.face = -1;
    face(S, clerk, 0, 4.8); S.camTo(S.cam.x, S.cam.y, 5.2, 300, 'lin'); yield 6; yield* slip(2);
    yield* say(S, 'clerk', '我想要那张。他的脸。这张不合身。', Object.assign({ shot: false, pose: 'point' }, CL));
    face(S, dir, -4, 3.8);
    yield* say(S, 'director', '还不到时候。等所有人都认得它，才值得穿。', { shot: false, hold: 10 });
    S.shot(clerk, 3.6, 30, 4); yield 16; yield* slip(1); yield 24;
    yield* S.close(30);
  });
  // a grainy photograph of the boy (Kael's own sprite, laughing, arms full of glass, sparks off his fingers), full resolution;
  // mode 'ledger': pinned beside the new line in the grey ledger
  function photoOver(S, st, mode) {
    const pk = S.add('kael_photo', { sheet: (SW.data.heroes.kael && SW.data.heroes.kael.sheet) || 'kael', x: -999, pose: 'idle', face: 1, hidden: true });
    const f = c => { if (st.a <= 0) return; c.globalAlpha = Math.min(1, st.a); c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillRect(0, 0, OW, OH);
      if (mode === 'ledger') { c.fillStyle = '#d8d4c8'; c.fillRect(360, 160, 1200, 760); c.fillStyle = '#b8b4a8'; c.fillRect(950, 160, 8, 760); for (let k = 0; k < 14; k++) { c.fillStyle = '#c8c4b8'; c.fillRect(400, 220 + k * 48, 520, 2); c.fillRect(990, 220 + k * 48, 530, 2); }
        MV.txt(c, '逃逸实验体，雷裂。', 1250, 300, 44, '#2a2a3a', {}); MV.txt(c, '危险。', 1250, 370, 44, '#8a1a1a', {}); MV.txt(c, '编号：待定', 1250, 440, 40, '#2a2a3a', {}); }
      const px = mode === 'ledger' ? 470 : 660, py = mode === 'ledger' ? 260 : 200, pw = mode === 'ledger' ? 400 : 600, ph = mode === 'ledger' ? 480 : 640;
      c.fillStyle = '#f2eee4'; c.fillRect(px - 16, py - 16, pw + 32, ph + 70); c.fillStyle = '#4a4640'; c.fillRect(px, py, pw, ph); c.fillStyle = '#3a3630'; c.fillRect(px, py + ph * 0.82, pw, ph * 0.18);
      const cv = frameOf(pk, 'idle'); if (cv) { c.save(); c.imageSmoothingEnabled = false; const k = ph / 52; c.drawImage(cv, px + pw / 2 - 28 * k, py + ph - 71 * k, 56 * k, 72 * k); c.globalCompositeOperation = 'saturation'; c.fillStyle = '#808080'; c.globalAlpha = 0.6 * Math.min(1, st.a); c.fillRect(px, py, pw, ph); c.restore(); c.globalAlpha = Math.min(1, st.a); }
      for (let i = 0; i < 9; i++) { const sx = px + pw / 2 + 60 + ((i * 37 + S.t * 3) % 80), sy = py + ph * 0.55 + ((i * 53) % 90); c.fillStyle = i % 2 ? '#ffe27a' : '#ffffff'; c.fillRect(sx, sy, 8, 8); }
      for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(200,230,255,0.8)'; c.fillRect(px + pw / 2 - 90 + i * 22, py + ph * 0.62 + (i % 2) * 18, 14, 10); }
      for (let i = 0; i < 700; i++) { const gx = px + ((i * 7919 + S.t * 131) % pw), gy = py + ((i * 104729 + S.t * 71) % ph); c.fillStyle = i % 2 ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.18)'; c.fillRect(gx, gy, 4, 4); }
      c.globalAlpha = 1; };
    S.overs.push(f); return f;
  }

  // ================================================================== Interlude A: dawn on the Ark, a falcon that will not land
  MV.scene('e1_j_ark', function* (S) {
    S.open('skyport', { fade: 40 }); S.bounds(40, 676); S.music('sky'); const g = S.gy(300); S.tint('#ff9a6a', 0.1, 1);
    S.props([['banner', 470, { col: 'sky', h: 88, sym: 'sky', z: -1.5 }], ['lantern', 150, { h: 34, col: 'sky', z: -1 }], ['crate', 610, { n: 2, z: -1.5, col: 'steel' }], ['flag', 560, { col: 'gold', h: 60, sym: 'sky', z: -2 }], ['puddle', 260, { w: 30, col: '#d8f0ff' }]]);
    const nyra = S.add('nyra', { x: 150, face: -1 }), isolde = S.add('isolde', { x: 330, face: -1 }), dir = S.add('director', { sheet: 'director', x: 720, face: -1, y: g, flat: true, z: -0.5 }), clerk = S.add('clerk', { sheet: 'guard', x: 750, face: -1, y: g, flat: true, z: -0.6 });
    // the ice falcon: on Isolde's wrist, or up on the pole (fal.x, fal.y, fal.perch, fal.flap)
    const fal = { x: 0, y: 0, on: 'wrist', flap: 0, dir: -1 };
    S.addDraw((c, cx, cy, t) => { if (!SW.isoldeFalcon || !SW.isoldeFalcon.falcon) return; let x = fal.x, y = fal.y; if (fal.on === 'wrist') { x = isolde.x + isolde.face * 9; y = isolde.y - 24; fal.x = x; fal.y = y; fal.dir = isolde.face; }
      SW.isoldeFalcon.falcon(c, Math.round(x - cx), Math.round(y - cy), 12, fal.dir, fal.on === 'fly' ? { flap: (t % 16) / 16 } : { perch: true }); }, 1);
    // Nyra's first form at the rail: the blade hums, the air along it goes white
    S.camSet(170, g - 50, 2.2); S.camTo(176, g - 48, 2.4, 300, 'lin'); S.place('哈尔西恩方舟 · 上层回廊', '黎明', 170); yield 24;
    for (let i = 0; i < 2; i++) { S.pose(nyra, ['a1', 'cast'][i], 1); nyra.noAim = true; fx.slash(nyra.x - 10, g - 22, -1, 1 + i, '#cfefff', 26); fx.spark(nyra.x - 12, g - 20, '#ffffff', 6, 1.2); S.sfx('swing'); yield 28; } S.pose(nyra, 'idle'); nyra.face = 1; yield 10;
    S.go(nyra, 290, 0.8, 'walk', 'idle'); S.frame([nyra, isolde], { frames: 120, zmax: 2.2, margin: 30 }); while (nyra.pose === 'walk') yield 1; nyra.face = 1; isolde.face = -1;
    yield* say(S, 'isolde', '你又去外甲板了。栏杆白了一片，半个班的人都滑倒了。', { shot: false, cps: 12 });
    yield* say(S, 'nyra', '我让他们走慢点。', { shot: false });
    // the falcon's head comes up and turns to the end of the gallery
    fal.dir = 1; S.shot(isolde, 3.2, 0, 8); S.emote(isolde, '...', 40); yield 50;
    S.frame([isolde, at(560, g)], { frames: 30, zmax: 1.8 }); S.go(clerk, 470, 0.7, 'walk'); yield* S.walk(dir, 410, 0.7, 'walk'); dir.face = -1;
    // it lifts off, not at him and not away: up to the top of the pole, flat to it, looking down
    fal.on = 'fly'; S.sfx('swing'); S.tween(fal, { x: 470, y: g - 92 }, 50, 'io', () => { fal.on = 'pole'; fal.dir = -1; }); S.camTo(450, g - 70, 2.2, 50, 'io'); yield 70;
    S.frame([nyra, isolde, dir], { frames: 20, zmax: 2.0, margin: 24 });
    yield* say(S, 'director', '五十二。三十一。早。', { shot: false });
    yield* say(S, 'nyra', '总监。', { shot: false, pose: 'bow', keep: true });
    S.pose(nyra, 'idle'); S.shot(dir, 2.8, 0, -8);
    yield* say(S, 'director', '瓦拉的裂口下来一个男孩。夜里，他冲出病房，往下跑了。', { shot: false });
    const photo = { a: 0 }; photoOver(S, photo, 'photo'); S.tween(photo, { a: 1 }, 24, 'lin'); S.camTo(S.cam.x - 6, S.cam.y, S.cam.z * 1.1, 400, 'lin'); yield 30;
    yield* say(S, 'director', '他不知道自己是什么。深线全是管道，一道雷劈错地方……', { shot: false });
    S.tween(photo, { a: 0 }, 24, 'lin'); yield 24;
    S.shot(dir, 3.0, 0, -6);
    yield* say(S, 'director', '把他带回家。三十一——我信任你。', { shot: false, cps: 10, hold: 10 });
    S.shot(nyra, 3.8, 24, 4); S.pose(nyra, 'fist');
    yield* say(S, 'nyra', '我会带他回家。', { shot: false, hold: 10, pose: 'fist' });
    S.frame([nyra, dir], { frames: 0, zmax: 2.4, margin: 30 });
    yield* say(S, 'director', '我知道。账上已经记着了。', { shot: false });
    // they go on; the clerk looks at Nyra a little too long
    dir.z = clerk.z = -0.5; S.go(dir, -60, 1.1, 'walk'); yield 20; S.go(clerk, -60, 1.0, 'walk'); while (clerk.x > 250) yield 1; clerk.mv = (clerk.mv || 0) + 1; clerk.face = 1; S.pose(clerk, 'idle'); S.frame([clerk, nyra], { frames: 0, zmax: 2.6, margin: 24 }); S.emote(clerk, '...', 40); yield 44; S.go(clerk, -60, 1.1, 'walk');
    S.frame([nyra, isolde], { frames: 60, zmax: 2.2, margin: 30 }); while (clerk.x > 0) yield 1; dir.hidden = clerk.hidden = true; yield 20;
    // only when their steps are gone does it come down
    isolde.face = -1; S.pose(isolde, 'reach'); fal.on = 'fly'; fal.dir = -1; S.sfx('swing'); S.cut([isolde, at(470, g - 92)], { zmax: 2.2, margin: 16 }); S.tween(fal, { x: isolde.x + isolde.face * 9, y: isolde.y - 24 }, 50, 'io', () => { fal.on = 'wrist'; }); yield 60; S.pose(isolde, 'idle');
    // they walk on along the rail, slowly, the other way
    const fw = S.fork(function* () { for (;;) { S.frame([nyra, isolde], { frames: 0, zmax: 2.5, margin: 30 }); yield 1; } });
    S.go(isolde, 190, 0.6, 'walk', 'idle'); yield 20; S.go(nyra, 150, 0.6, 'walk', 'idle');
    while (nyra.pose === 'walk' || isolde.pose === 'walk') yield 1; S.kill(fw); isolde.face = -1; nyra.face = 1; yield 10;
    S.shot(nyra, 3.2, 0, 6); fal.dir = -1;
    yield* say(S, 'nyra', '她昨天还落在{aldric}的头盔上。', { shot: false, pose: 'point' });
    S.shot(isolde, 3.4, 0, 6); S.pose(isolde, 'cross'); S.fork(function* () { yield 50; isolde.face = 1; S.emote(isolde, '...', 40); yield 70; isolde.face = -1; });
    yield* say(S, 'isolde', '她从没落在总监附近。一次也没有。这么多年。', { shot: false, hold: 10, pose: 'cross', keep: true });
    S.pose(nyra, 'headdown'); face(S, nyra, 10, 3.4); S.camTo(S.cam.x, S.cam.y, 3.7, 400, 'lin');
    yield* sy(S, 'nyra', '……他看着，不像害怕。', { shot: false, cps: 9, pose: 'headdown', keep: true, hold: 120 });
    yield* S.close(40);
    yield* S.card([{ text: '下一集', size: 44, col: '#ffffff', ls: 14, y: 400 }, { text: '深线', size: 140, col: '#ffe27a', ls: 30, y: 540 }, { text: 'NEXT · DEEPLINE', size: 30, col: '#cfc4e8', ls: 8, y: 690, zhOnly: true }], 320, { dim: 1, fin: 24, fout: 36 });
  });
  // (the playable yard uses the same set: js/story/yard-stage.js)
  MV.ep1 = { yard, drums, frameOf, SX0, SX1, SH };
})();
