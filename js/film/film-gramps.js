// Kael's grandfather, as a character of his own (before this he was a black cut-out of ten rectangles).
// A seventy-year-old of the storm clan with a bad hip: the ordinary body rig, bent, and painted over it on every frame a felt
// hat with a fur brim, a white beard that hangs and blows, a long coat with a fur hem, a red sash (the red of the scarf he wound
// round Kael's neck), the storm-eye on his back and, when he stands, a staff with a copper tip.
//   MV.gramps(S, x, o)  adds him to a scene;  poses: idle, shout, fist, look, run (a limp), stumble, reach, tell (kneeling)
//   MV.stormCamp(o)     the camp under the ridge, close: his tent, the crag, and him (o.mem: the memory, with Kael on the grass)
(function () {
  const SW = window.SW, MV = window.MV, art = SW.art, ID = 'film_gramps', RAD = Math.PI / 180;
  const P = (lean, aF, aFe, aB, aBe, lF, lFk, lB, lBk, o) => Object.assign({ lean, aF, aFe, aB, aBe, lF, lFk, lB, lBk }, o || {});
  // the limp: a short stiff step on the bad leg (front one here), a long bent one on the good leg, the body dropping onto it
  const limp = Array.from({ length: 8 }, (_, i) => { const p = i / 8 * Math.PI * 2, s = Math.sin(p), c = Math.cos(p); return P(24 + 5 * Math.max(0, s), -30 * s + 8, 62, 34 * s, 58, 20 * s + 4, 6 + 10 * Math.max(0, c), -34 * s, 10 + 52 * Math.max(0, -c), { wind: 1, bob: s > 0.4 ? 1 : 0 }); });
  const POSES = {
    gp_idle: [P(15, 40, 26, -8, 22, 12, 16, -9, 12, { staff: 1 }), P(16, 40, 27, -8, 24, 13, 18, -9, 13, { staff: 1 })],
    gp_shout: [P(3, 66, 106, 54, 104, 16, 10, -16, 8, { mouth: 1 }), P(8, 64, 108, 52, 106, 17, 13, -16, 9, { mouth: 1 })],
    gp_fist: [P(6, 118, 62, -14, 34, 16, 12, -14, 8, { mouth: 1 }), P(9, 132, 34, -16, 36, 17, 14, -14, 9, { mouth: 1 })],
    gp_look: [P(-5, 6, 10, -8, 10, 9, 6, -9, 5, { up: 1 }), P(-6, 5, 10, -9, 11, 9, 6, -9, 5, { up: 1 })],
    gp_run: limp,
    gp_stumble: [P(46, 70, 14, -62, 20, 52, 74, -40, 30, { wind: 1, mouth: 1 })],
    gp_reach: [P(12, 156, 8, -34, 24, 26, 16, -26, 6, { wind: 1, up: 1, mouth: 1 }), P(14, 159, 4, -36, 26, 27, 18, -26, 6, { wind: 1, up: 1, mouth: 1 })],
    gp_tell: [P(17, 60, 14, 44, 20, 80, 80, -15, 75), P(18, 60, 15, 44, 21, 80, 80, -15, 75)]
  };
  const NAMES = Object.keys(POSES), short = n => n.slice(3);
  const C = { hat: '#7a2a2e', hatD: '#561c24', hatL: '#a04038', brass: '#ffd878', beard: '#f4f2f8', beardM: '#cfd0e2', beardD: '#9a9cba', coat: '#8c6038', coatD: '#5e3e2a', coatL: '#b98550', fur: '#e6d6b4', furD: '#b49c78', sash: '#d83a3a', sashD: '#982630', eye: '#5fe0f0', wood: '#6a4a34', woodL: '#96704c', copper: '#f0a050', mouth: '#4a1c1c', ol: '#0a0a12' };
  const cfg = { head: 'gramps', bulk: 8, limb: 3, c: { skin: '#a06a48', skinD: '#744a36', hair: '#dcdce8', hairD: '#a4a6c0', white: '#f4f2f8', acc: '#e6d6b4', accD: '#b49c78', top: C.coat, topD: C.coatD, arm: C.coat, armD: C.coatD, fore: C.coat, foreD: C.coatD, hand: '#a06a48', handD: '#744a36', pants: '#40384a', boots: '#3a2a24', belt: C.sash } };
  const hex = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  // one frame: im is its cell with the rig's body already in it, outlined
  function dress(im, p) {
    const W = im.width, H = im.height, d = im.data, fresh = new Uint8Array(W * H);
    const get = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? null : d[(y * W + x) * 4 + 3] ? [d[(y * W + x) * 4], d[(y * W + x) * 4 + 1], d[(y * W + x) * 4 + 2]] : 0);
    const is = (q, cols) => q && cols.some(c => { const r = hex(c); return Math.abs(q[0] - r[0]) + Math.abs(q[1] - r[1]) + Math.abs(q[2] - r[2]) < 6; });
    const put = (x, y, col) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 4, c = hex(col); d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; fresh[y * W + x] = 1; };
    const box = (x, y, w, h, col) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col); };
    // the rig's own joints
    const leg = (t, k) => { const a = (t - k) * RAD; return [Math.sin(t * RAD) * 7, Math.cos(t * RAD) * 7, Math.sin(t * RAD) * 7 + Math.sin(a) * 7, Math.cos(t * RAD) * 7 + Math.cos(a) * 7]; };
    const LF = leg(p.lF, p.lFk), LB = leg(p.lB, p.lBk), gy = H - 4, hipY = gy - Math.max(LF[3], LB[3]), hipX = W / 2, sl = Math.sin(p.lean * RAD), cl = Math.cos(p.lean * RAD), sx = hipX + sl * 12, sy = hipY - cl * 12;
    const hx = Math.round(sx + sl * 6 + 1 - 5.5), hy = Math.round(sy - cl * 6 - 5), wind = p.wind ? 1 : 0;
    // the coat below the sash: over the thighs, open in front, wider at the hem, blown back when he runs
    const LEN = 9, kF = Math.max(LF[0], LB[0]), kB = Math.min(LF[0], LB[0]), under = ['#40384a', '#2d2734', '#3a2a24', '#291d19', C.ol];
    for (let j = 0; j <= LEN; j++) {
      const u = j / LEN, y = Math.round(hipY + 1 + j), x0 = Math.round(hipX - 4 + Math.min(0, kB + 1) * u - u * 1.5 - wind * u * u * 4), x1 = Math.round(hipX + 3 + Math.max(0, kF - 1) * u + u * 1.2);
      if (y > gy - 3) break;
      for (let x = x0; x <= x1; x++) { const q = get(x, y); if (q && !is(q, under)) continue; const hem = j >= LEN - 1; put(x, y, hem ? (x < x0 + 3 ? C.furD : C.fur) : x < x0 + 2 ? C.coatD : x >= x1 - 1 ? C.fur : (x - x0) % 5 === 3 && j > 2 ? C.coatD : j < 2 ? C.coatD : C.coat); }
    }
    // the sash, with its loose end
    { const y = Math.round(hipY) - 1; for (let x = Math.round(hipX - 4); x <= hipX + 3; x++) if (!is(get(x, y), ['#a06a48'])) { put(x, y, C.sash); put(x, y + 1, C.sashD); } for (let j = 0; j < 6; j++) put(hipX - 3 - wind * j * 0.9, y + 2 + j * (wind ? 0.5 : 1), j % 2 ? C.sashD : C.sash); }
    // the storm-eye on his back
    { const bx = Math.round(sx - cl * 2.5 - sl * 4), by = Math.round(sy + cl * 5 - sl * 2.5); put(bx, by, C.eye); put(bx - 1, by, C.brass); put(bx + 1, by, C.brass); put(bx, by - 1, C.brass); put(bx, by + 1, C.brass); }
    // the fur collar
    for (let i = -3; i <= 3; i++) put(sx + i * cl, sy + 1 + i * sl, i < 0 ? C.furD : C.fur);
    // the beard: from the chin down the chest (it hangs straight, and blows back over the shoulder in the wind)
    { const L = p.up ? 9 : 10, cx = hx + 7, cy = hy + 8, hands = ['#a06a48', '#744a36'];
      for (let j = 0; j < L; j++) { const u = j / L, w = j < 2 ? 3 : j < 6 ? 3 - (j > 4 ? 1 : 0) : j < 8 ? 1 : 0, bx = cx - wind * u * u * 5 + (p.up ? 1.5 - u : 0) - u * 0.8, y = cy + j; for (let i = -w; i <= w - (j > 5 ? 0 : 1); i++) { if (is(get(Math.round(bx + i), y), hands) && j > 2) continue; put(bx + i, y, i === -w ? C.beardD : (i + j * 2) % 4 === 0 ? C.beardM : C.beard); } }
      if (p.mouth) { put(cx + 1, cy, C.mouth); put(cx + 2, cy, C.mouth); put(cx + 1, cy + 1, C.mouth); } }
    // the hat: a felt point over the fur brim, leaning back a little, a brass bead on it
    { const top = 6, tilt = p.up ? -3 : -1.5 - wind; for (let j = 0; j < top; j++) { const u = (j + 1) / top, w = Math.round(4 * (1 - u * 0.86)), bx = hx + 5 + tilt * u * u, y = hy + 1 - j; for (let i = -w; i <= w; i++) put(bx + i, y, i <= -w + 1 && w > 1 ? C.hatD : i >= w - 1 && w > 1 ? C.hatL : C.hat); } put(hx + 5 + tilt, hy - 5, C.brass); }
    // the staff: from his fist to the ground, the copper tip above
    if (p.staff) { const a = (p.aF + p.aFe) * RAD, X = Math.round(sx + 1 + Math.sin(p.aF * RAD) * 6 + Math.sin(a) * 6), Y = Math.round(sy + 2 + Math.cos(p.aF * RAD) * 6 + Math.cos(a) * 6);
      for (let y = Y - 17; y <= gy + 1; y++) { if (Math.abs(y - Y) < 2) continue; put(X, y, y % 5 === 0 ? C.wood : C.woodL); put(X + 1, y, C.wood); } box(X, Y - 20, 2, 3, C.copper); put(X, Y - 21, C.brass); put(X - 1, Y - 16, C.sash); put(X - 2, Y - 15, C.sash); put(X - 2, Y - 14, C.sashD); }
    // the outline round what was added
    const n = hex(C.ol), solid = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) solid[i] = d[i * 4 + 3] ? 1 : 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (solid[i]) continue; if ((x && fresh[i - 1]) || (x < W - 1 && fresh[i + 1]) || (y && fresh[i - W]) || (y < H - 1 && fresh[i + W])) { d[i * 4] = n[0]; d[i * 4 + 1] = n[1]; d[i * 4 + 2] = n[2]; d[i * 4 + 3] = 255; } }
  }
  MV.grampsSheet = function () {
    if (art.sheets[ID]) return ID;
    art.HEADS.gramps = ['...........', '...........', '.mmmmmmmmm.', '.MmMmMmMmMm', '.hhsswwwww.', '.hhsssesss.', '.hhsssesss.', '.hhSsssssss', '..hhwwwwww.', '..hhwwwww..'];
    Object.assign(art.POSES, POSES); art.SETS.gramps = NAMES; art.bake(ID, cfg, 'gramps');
    const s = art.sheets[ID], of = []; NAMES.forEach(n => s.anims[n].forEach((f, i) => { of[f] = POSES[n][i]; }));
    art.edit(s, (im, f) => dress(im, of[f])); return ID;
  };
  MV.gramps = (S, x, o) => S.add('gramps', Object.assign({ sheet: MV.grampsSheet(), x, face: 1, pose: 'gp_idle' }, o || {}));
  void short;

  // ---- the camp in the hollow, close (240 x 135 pixels of 8, over the storm painting)
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; };
  function still() {   // what does not move: the grass, the tent, the storm-poles, the crag with the boy on it
    const [c, x] = cv(260, 135), R = (col, a, b, w, h) => { x.fillStyle = col; x.fillRect(Math.round(a), Math.round(b), Math.round(w), Math.round(h)); }, G = 106;
    // the crag, far off on the right
    for (let i = 0; i < 92; i++) { const X = 168 + i, h = i < 34 ? 8 + i * 1.1 + (i * 7 % 5) : 46 + (i * 5 % 3); R('#241c3c', X, G - 6 - h, 1, h + 8); R('#4a3f74', X, G - 6 - h, 1, 1); if (i % 7 === 2) R('#1a1430', X, G - h + 2, 1, h * 0.6); }
    // the ground
    for (let i = 0; i < 260; i++) { const h = (i * 13 % 7 === 0 ? 1 : 0) + (i * 5 % 11 === 0 ? 1 : 0); R('#8a6444', i, G - h, 1, 40); R('#6a4a3c', i, G + 4 + (i * 7 % 5), 1, 40); R('#4a3234', i, G + 13 + (i * 11 % 6), 1, 40); R('#c89a5c', i, G - h, 1, 1); if (i % 5 === 0) { R('#d8ac68', i, G - 3 - (i % 3), 1, 4); } if (i % 9 === 4) R('#5a3c34', i, G + 7, 4, 1); }
    // the tent: felt over a round frame, two ropes, a painted door with lamplight in it, the crown ring and its flap
    const T = 52, w0 = 45; for (let j = 0; j < 58; j++) { const y = G - j, half = j < 30 ? w0 : Math.round(w0 * Math.cos(Math.min(1, (j - 30) / 28) * 1.32)); for (let i = -half; i <= half; i++) { const u = i / half, band = u < -0.55 ? '#7c6c70' : u < 0.1 ? '#b0a094' : u < 0.7 ? '#cfc0a8' : '#e6d8b8'; R(band, T + i, y, 1, 1); if ((i + 200) % 15 === 0 && j < 30) R('#8a7a76', T + i, y, 1, 1); } R('#2a1e2c', T - half - 1, y, 1, 1); R('#2a1e2c', T + half + 1, y, 1, 1); }
    for (const j of [9, 27]) { for (let i = -w0; i <= w0; i++) R(i % 4 < 2 ? '#a83a34' : '#7a2a2e', T + i, G - j, 1, 2); }
    for (let i = -w0; i <= w0; i += 6) { R('#a83a34', T + i, G - 31, 3, 1); R('#5fe0f0', T + i + 1, G - 32, 1, 1); }
    R('#2a1e2c', T - 13, G - 58, 27, 4); R('#6a4a34', T - 12, G - 58, 25, 2);
    R('#2a1e2c', T + 11, G - 27, 20, 28); R('#8a2e2c', T + 12, G - 26, 18, 27); R('#ffcf7a', T + 15, G - 23, 12, 24); R('#ffe9b0', T + 18, G - 18, 6, 19); R('#c8823c', T + 15, G - 23, 2, 24); R('#e6d6b4', T + 12, G - 26, 18, 2);
    // storm-poles: copper rods on tall poles, with rag streamers (drawn live)
    for (const [X, h] of [[112, 62], [150, 46]]) { R('#2a1e2c', X - 1, G - h, 4, h); R('#6a4a34', X, G - h, 2, h); R('#f0a050', X, G - h - 6, 2, 6); R('#ffd878', X, G - h - 7, 1, 2); }
    // things by the door
    R('#2a1e2c', 92, G - 9, 12, 10); R('#7a5638', 93, G - 8, 10, 8); R('#a87a4c', 93, G - 8, 10, 1); R('#4a4a58', 93, G - 5, 10, 1);
    return c;
  }
  // o: { a, t, pose, pf, mem, boy, boyPf, src (the storm painting), sheet (Kael's) }
  let ground = null;
  MV.stormCamp = function (o) {
    const [c, x] = cv(240, 135);
    const OW = 1920, OH = 1080;
    return function (out) {
      if (o.a <= 0 || !o.src.complete || !o.src.naturalWidth) return; if (!ground) ground = still(); o.t++;
      const t = o.t, G = 106, pan = Math.min(8, t * 0.012), id = MV.grampsSheet(); x.clearRect(0, 0, 240, 135); x.drawImage(ground, -Math.round(pan), 0);
      const R = (col, a, b, w, h) => { x.fillStyle = col; x.fillRect(Math.round(a), Math.round(b), Math.round(w), Math.round(h)); };
      for (const [X, h, col] of [[112, 62, '#d83a3a'], [150, 46, '#5fe0f0']]) for (let i = 0; i < 20; i++) R(i % 6 < 4 ? col : '#f4f2f8', X - pan - 1 - i, G - h + 2 + Math.sin(t * 0.13 + i * 0.45) * (1 + i * 0.12) + i * 0.15, 1, 2);
      if (!o.mem) { const kx = 222 - pan, ky = G - 53; R('#0e0a1c', kx, ky - 7, 3, 7); R('#eef0f6', kx, ky - 9, 3, 2); R('#d83a3a', kx - 3, ky - 6, 3, 1); for (let i = 0; i < 26; i++) R('#cfc8d8', kx + 3 + i * 0.3, ky - 7 - i * 1.4, 1, 1); if (!o.caught) R('#e0483a', kx + 9, ky - 46, 4, 5); else { art.glow(x, kx - 1, ky - 8, 9, '#ffe27a', 0.9); R('#fff6c8', kx - 2, ky - 9, 2, 2); } }
      const gx = o.mem ? 158 : 126, hop = 0; x.fillStyle = 'rgba(20,10,24,0.45)'; x.fillRect(gx - 9 - pan, G + 1, 19, 2);
      if (o.mem) { const s = SW.mvSheet(o.sheet || 'kael', 'sit') || 'kael'; x.fillRect(128 - pan, G + 1, 22, 2); art.draw(x, s, 'sit', 0, 136 - pan, G + 2, false); if (o.smoke !== false) for (let i = 0; i < 5; i++) { const k = (t * 0.35 + i * 9) % 45; x.globalAlpha = 0.5 * (1 - k / 45); R('#e8e0f0', 134 - pan + Math.sin(k * 0.2 + i) * 3, G - 34 - k * 0.7, 2, 2); x.globalAlpha = 1; } }
      const fs = art.sheets[id].anims[o.pose].length; art.draw(x, id, o.pose, Math.floor(t / (o.pose === 'gp_shout' || o.pose === 'gp_fist' ? 9 : 26)) % fs, gx - Math.round(pan), G + 2 + hop, !!o.mem);
      if (o.mem) { const k = 0.6 + 0.4 * Math.sin(t * 0.12); art.glow(x, 147 - pan, G - 17, 6, '#ffe27a', 0.35 * k); }
      else { x.globalAlpha = 0.4; for (let i = 0; i < 40; i++) R('#cfd0f0', (i * 53 + t * -1.6 % 240 + 2400) % 240, (i * 37 + t * 4) % 135, 1, 4); x.globalAlpha = 1; }
      out.save(); out.globalAlpha = Math.min(1, o.a); out.imageSmoothingEnabled = false; out.fillStyle = '#000'; out.fillRect(0, 0, OW, OH);
      out.drawImage(o.src, 560 + pan, 196, 560, 315, 0, 0, OW, OH); out.fillStyle = 'rgba(10,6,32,0.28)'; out.fillRect(0, 0, OW, OH); out.drawImage(c, 0, 0, OW, OH);
      if (o.mem) { out.globalAlpha = Math.min(1, o.a) * 0.3; out.fillStyle = '#c87a30'; out.fillRect(0, 0, OW, OH); }
      out.restore();
    };
  };
})();
