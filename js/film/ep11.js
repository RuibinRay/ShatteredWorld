'use strict';
// Shattered Worlds - The Hollow Crown, episode 11: THE CONVERGENCE, as scenes for story mode (chapter 11). The film's own
// scene scripts. Four parts of it are played, so the film's staging of them is cut out: the four pins in the Core Sump and
// the first wardens at Aurelia's station (js/story/ch11-stage.js), the three blows inside the ring of void, and the three
// layers in one line (js/story/boss-conv.js).
// The words are the film's Chinese; the English is in js/film/ep11-lines.js.
(function () {
  const MV = window.MV, SW = window.SW, fx = SW.fx, art = SW.art, OW = 1920, OH = 1080, VIO = '#b48cff', GOLD = '#ffe27a', ICE = '#9fe8ff';
  const P = (x, y) => ({ x, y, scale: 1 });
  ['deep_violet', 'crater_tear', 'aurelia'].forEach(n => MV.img(MV.srcOf(n))); MV.img('/assets/source/ult_brakk.png');   // (asked for early, so no shot waits for them)
  const clamp01 = v => Math.max(0, Math.min(1, v));
  const R = (c, col, x, y, w, h) => { if (w <= 0 || h <= 0) return; c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const LN = (c, col, x0, y0, x1, y1) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); c.fillStyle = col; for (let i = 0; i <= n; i++) c.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, 1); };
  // a spoken line at the film's reading pace: typed at 16 characters a second, then held 30 frames + 4 per character
  const say = (S, who, text, o) => { o = o || {}; const n = MV.tr(text).length; return S.say(who, text, Object.assign({ cps: 16 }, o, { hold: (o.hold || 0) - 20 - n * 5 })); };
  // a slow push so that no shot sits still during a long line
  const drift = (S, k, n) => S.fork(function* () { yield 30; S.tween(S.cam, { z: S.cam.z * (k || 1.06) }, n || 300, 'lin'); });
  // the camera travels with a group for n frames
  const follow = (S, list, n, zmax, margin) => S.fork(function* () { for (let i = 0; i < n; i++) { S.frame(list, { frames: 0, zmax: zmax || 1.5, margin }); yield 1; } });
  const arrive = function* (a) { yield 1; for (let i = 0; i < 900 && (a.pose === 'walk' || a.pose === 'run'); i++) yield 1; };   // (S.go starts on the next frame)
  const RUE = (SW.data.heroes.rue && SW.data.heroes.rue.sheet) || 'rue', HOL = (SW.data.heroes.hollis && SW.data.heroes.hollis.sheet) || 'hollis';
  // Rue puts on (or drops) a face: a violet flicker, and someone else stands where she stood
  const mask = (S, a, sheet) => { S.flash(VIO, 8); a.sheet = sheet; S.sfx('tele'); fx.ring(a.x, a.y - 20, VIO, 4, 40, 18); fx.spark(a.x, a.y - 22, VIO, 12, 2); };
  // waits until the subtitle on screen has typed as far as `word` (or a share k of its length)
  function* upTo(S, word, k) { for (let i = 0; i < 900; i++) { const s = S.sub; if (s && s.text) { const at = word ? s.text.indexOf(word) : Math.floor(s.text.length * (k || 0.5)); if (at >= 0 && s.n >= at) return; } yield 1; } }
  // the Director keeps accounts with his hand: a tick of the hand for each item, then the hand back
  const tally = (S, a, n, every, end) => S.fork(function* () { for (let i = 0; i < (n || 3); i++) { S.pose(a, 'talk', i % 3); a.hop = 3; S.sfx('blip', 520 + i * 60); yield every || 16; } S.pose(a, end || 'think'); });
  // a waist-up close-up (S.shot 3.x frames the whole body at these sprite sizes); kneeling and seated actors sit lower
  const fc = (S, a, dx, z) => { const s = a.scale || 1, low = /^kneel|sit/.test(a.pose || '') ? 9 : 0; S.camSet(a.x + (dx || 0), a.y - (30 - low) * s, z || 5.2); };
  // a hit that decides something, held: close on the one it lands on, slow, a ring and sparks, a frozen beat (as in episode 12)
  const held = (S, v, col) => { S.cut([v], { zmax: 3.6, margin: 10 }); S.speed = 0.4; S.speedLines(true, col); fx.ring(v.x, v.y - 24, col, 4, 40, 18); fx.ring(v.x, v.y - 24, '#ffffff', 3, 24, 12); fx.spark(v.x, v.y - 24, '#ffffff', 16, 3); S.freeze = 14; v.flash = 8; S.sfx('perfect'); };
  // the sum keeps a ledger of the blows that land on him: three boxes, top left (一笔 二笔 三笔); st.n lit, st.fuel = the third eaten
  const blowBook = S => { const st = { n: 0, a: 0, fuel: 0 }; const f = c => { if (st.a <= 0) return; c.save(); c.globalAlpha = st.a; MV.txt(c, '账', 150, 160, 52, '#efe2ff', {});
      for (let i = 0; i < 3; i++) { const x = 260 + i * 120, y = 160, on = i < st.n, eaten = i === 2 && st.fuel; c.fillStyle = 'rgba(8,4,16,0.72)'; c.fillRect(x - 48, y - 48, 96, 96); c.strokeStyle = eaten ? VIO : on ? GOLD : '#5a4a7a'; c.lineWidth = 5; c.strokeRect(x - 48, y - 48, 96, 96);
        MV.txt(c, '一二三'[i], x, y, 58, eaten ? VIO : on ? GOLD : '#7a6a98', {}); if (on && !eaten) { c.strokeStyle = GOLD; c.lineWidth = 8; c.beginPath(); c.moveTo(x - 34, y + 34); c.lineTo(x + 34, y - 34); c.stroke(); } }
      if (st.fuel) MV.txt(c, '燃料', 260 + 3 * 120 - 20, 160, 52, VIO, { align: 'left' }); c.restore(); };
    S.caps.push(f); st.off = () => { const i = S.caps.indexOf(f); if (i >= 0) S.caps.splice(i, 1); }; return st; };
  // particles that rise (steam, embers)
  const rise = (x, y, col, n, spd) => { for (let i = 0; i < n; i++) fx.list.push({ k: 'p', x: x + (Math.random() * 10 - 5), y: y - Math.random() * 4, vx: (Math.random() - 0.5) * 0.3, vy: -(spd || 0.6) - Math.random() * 0.5, g: 0, life: 60, max: 60, col, s: 1, a: 0.8 }); };
  // a dash that reads as a dash: dust where it starts, afterimages on the way, dust where the feet bite again
  const dashTo = function* (S, a, x1, n) {
    const x0 = a.x, side = x1 > x0 ? 1 : -1; n = n || 10; a.face = side; S.pose(a, 'dash'); S.sfx('dash'); fx.dust(a.x, a.y, 3, -side);
    for (let i = 1; i <= n; i++) { const k = i / n; a.x = x0 + (x1 - x0) * (1 - (1 - k) * (1 - k)); if (i % 2 === 1) fx.ghost(SW.mvSheet(a.sheet, 'dash') || a.sheet, 'dash', 0, a.x, a.y, a.face < 0); yield 1; }
    fx.dust(a.x, a.y, 3, side);
  };
  // the storm gathered in one hand: a crackling ball at the fist for n frames
  const handStorm = (S, a, n, col) => { const st = { t: 0 }; col = col || GOLD; S.addDraw((c, cx, cy, t) => { if (st.t++ > n || a.hidden) return; const hx = Math.round(a.x + a.face * 10 * a.scale - cx), hy = Math.round(a.y - 19 * a.scale - cy), k = Math.min(1, st.t / 24);
    art.glow(c, hx, hy, 8 + 10 * k + 2 * Math.sin(t * 0.6), col, 0.65); for (let i = 0; i < 3 + Math.round(3 * k); i++) { const an = ((t * 37 + i * 97) % 628) / 100, r = 4 + ((t * 13 + i * 29) % 9) * k; LN(c, i % 2 ? '#ffffff' : col, hx, hy, Math.round(hx + Math.cos(an) * r), Math.round(hy + Math.sin(an) * r)); }
    c.fillStyle = '#ffffff'; c.fillRect(hx - 1, hy - 1, 3, 3); }, 2); return st; };
  // 雷穿, Storm Pierce: the portrait, the charge in one fist, a straight dash and the strike through
  function* pierce(S, k, f, o) {
    o = o || {}; const side = f.x >= k.x ? 1 : -1; k.face = side;
    S.cutin('kael', 62, { side: side > 0 ? 'l' : 'r', col: GOLD }); S.sfx('charge');
    S.pose(k, 'charge'); handStorm(S, k, 120); S.aura(k, GOLD, 60); S.shot(k, 3.0, 0, side * 10); S.camTo(S.cam.x, S.cam.y, 3.2, 60, 'lin'); yield 64;
    S.frame([k, f], { frames: 0, zmax: 2.2, margin: 40 }); S.speedLines(true, GOLD); yield 4;
    yield* dashTo(S, k, f.x - side * 18, 8); S.pose(k, 'special', 1); S.impact(3);
    S.speed = 0.35; S.bolt(k.x + side * 8, k.y - 20, f.x + side * 46, f.y - 22, GOLD); S.bolt(k.x + side * 8, k.y - 18, f.x + side * 40, f.y - 30, '#ffffff');
    S.hit(f, { col: GOLD, heavy: true, shake: 11, stop: 14 }); S.blast(f.x, f.y - 20, GOLD, 80, true); fx.ring(f.x, f.y - 20, '#ffffff', 4, 54, 18);
    if (o.hold) { S.frame([k, f], { frames: 0, zmax: 3.2, margin: 14 }); S.tween(S.cam, { z: S.cam.z * 1.1 }, 80, 'out'); S.speed = 0.25; S.freeze = 10; }
    if (o.knock !== false) S.knock(f, side * (o.dx || 58), 40, 44, o.end || 'down'); yield o.hold ? 70 : 34; S.speed = 1; S.speedLines(false); yield 20; S.pose(k, 'idle');
  }

  // =====================================================================================================================
  // CRYO VAULT 9 (the Med-Lab's tank hall, cold and dark): the lift, a wall of steel drawers, and at the back, past
  // tank ninety, a tank with no number.
  const VX = { lift: 604, drawer: 784, tank: 1250 };
  const vault = (S, st, o) => {
    o = o || {}; S.open('medlab', { fade: o.fade || 30 }); S.bounds(o.b0 || 540, o.b1 || 1430); const g = S.gy(1000);
    // the backdrop's tanks in the dark; past tank ninety the dark is a different shape
    S.addDraw((c, cx) => { c.globalAlpha = 0.72; c.fillStyle = '#030818'; c.fillRect(-20, -20, 520, 310);
      for (let sx = 0; sx < 480; sx++) { const x = sx + cx; if (x < 1150) continue; c.globalAlpha = Math.min(0.55, (x - 1150) / 220); c.fillRect(sx, -20, 1, 310); } c.globalAlpha = 1; }, -5.5);
    S.tint('#0a1838', 0.2, 1);
    // frost on the floor grilles, mist low on the floor
    S.addDraw((c, cx, cy, t) => { const Y = Math.round(g - cy); for (let sx = 0; sx < 480; sx++) { const x = sx + cx, h = (x * 7) % 11; if (h < 6) R(c, h < 2 ? '#e8f6ff' : '#9fc4dc', sx, Y, 1, 1); if (h === 3 && (x % 5) === 0) R(c, '#cfe8f8', sx, Y - 1, 1, 1); } }, -0.9);
    S.addDraw((c, cx, cy, t) => { const Y = Math.round(g - cy); c.globalAlpha = 0.16; c.fillStyle = '#cfe6ff'; for (let i = 0; i < 10; i++) { const x = ((i * 97 + t * (0.15 + (i % 3) * 0.07)) % 640) - 80; c.fillRect(Math.round(x), Y - 4 - (i % 3) * 3, 60 + (i % 4) * 20, 3); } c.globalAlpha = 1; }, 2);
    // the lift: a frame, two doors, a lamp over them
    S.addDraw((c, cx, cy, t) => { const X = Math.round(VX.lift - cx), Y = Math.round(g - cy), op = Math.round(clamp01(st.lift) * 19);
      R(c, '#080c14', X - 25, Y - 78, 50, 78); R(c, '#2a3446', X - 25, Y - 78, 50, 3); R(c, '#2a3446', X - 25, Y - 78, 3, 78); R(c, '#2a3446', X + 22, Y - 78, 3, 78); R(c, '#46566c', X - 25, Y - 78, 50, 1);
      R(c, '#243446', X - 21, Y - 74, 42, 74); if (op > 0) art.glow(c, X, Y - 40, 26, '#9fd8ff', 0.18);
      R(c, '#3a4860', X - 21, Y - 74, 21 - op, 74); R(c, '#3a4860', X + op, Y - 74, 21 - op, 74); R(c, '#56647c', X - 21, Y - 74, 1, 74); R(c, '#1a2230', X - 1 - op, Y - 74, 1, 74); R(c, '#1a2230', X + op, Y - 74, 1, 74);
      const on = st.lamp > 0 && (st.lamp < 1 || ((t >> 4) % 4 !== 0)); R(c, on ? '#9ff4ff' : '#1c2832', X - 3, Y - 84, 6, 3); if (on) art.glow(c, X, Y - 83, 12, '#9ff4ff', 0.45); }, -1.5);
    // the wall of drawers, each the width of a hand; st.drawer pulls one out
    S.addDraw((c, cx, cy) => { const X0 = Math.round(VX.drawer - 36 - cx), Y = Math.round(g - cy);
      R(c, '#0a1018', X0 - 3, Y - 82, 78, 64); R(c, '#2a3446', X0 - 3, Y - 82, 78, 1);
      for (let r = 0; r < 7; r++) for (let k = 0; k < 9; k++) { const x = X0 + k * 8, y = Y - 80 + r * 8; R(c, '#34404f', x, y, 7, 7); R(c, '#50607a', x, y, 7, 1); R(c, '#151c28', x + 2, y + 4, 3, 1); }
      if (st.drawer > 0) { const x = X0 + 5 * 8, y = Y - 80 + 3 * 8, d = Math.round(st.drawer * 4); R(c, '#05080c', x, y, 7, 7); R(c, '#6a7890', x - d, y + d, 9, 8); R(c, '#8a98b0', x - d, y + d, 9, 1); if (st.card) R(c, '#efe4c8', x - d + 2, y + d + 2, 5, 3); } }, -1.4);
    // the tank with no number: its back (dark water) behind the body, its glass, frost, band and seal in front
    S.addDraw((c, cx, cy, t) => { const X = Math.round(VX.tank - cx), Y = Math.round(g - cy);
      R(c, '#06101c', X - 14, Y - 74, 28, 66); c.globalAlpha = clamp01(st.wet); R(c, '#0e2c48', X - 13, Y - 73, 26, 64); c.globalAlpha = 1;
      R(c, '#1c2a3a', X - 9, Y - 74, 1, 58); R(c, '#1c2a3a', X + 8, Y - 74, 1, 48);
      R(c, '#4a3818', X - 17, Y - 8, 34, 8); R(c, '#8a6a30', X - 17, Y - 8, 34, 1); R(c, '#2a1e0c', X - 17, Y - 1, 34, 1); }, -0.4);
    S.addDraw((c, cx, cy, t) => { const X = Math.round(VX.tank - cx), Y = Math.round(g - cy);
      if (st.chip) { const px = X + st.chipX, py = Y - st.chipY; art.glow(c, px, py, 4, '#3aff9a', 0.3 + 0.2 * Math.sin(t * 0.12)); R(c, '#3ad88a', px - 1, py - 1, 2, 2); R(c, '#dfffe8', px - 1, py - 1, 1, 1); }
      c.globalAlpha = 0.26; R(c, '#5aa8ff', X - 14, Y - 74, 28, 66); c.globalAlpha = 1;
      if (st.frost > 0) {   // frost, with the window Maren's sleeve wipes clear
        const wy = 24, hh = st.wipe * 30, hw = st.wipe * 13;
        c.globalAlpha = 0.9 * clamp01(st.frost);
        for (let r = 0; r < 66; r++) { const d = Math.abs(r - wy), on = d < hh, j = ((r * 7) % 5) - 2 + ((r % 3) ? 0 : 2), w = on ? Math.max(0, Math.round(hw * Math.sqrt(1 - (d / Math.max(1, hh)) ** 2)) + j) : 0, col = r % 4 ? '#cfe4f2' : '#e6f4fc';
          if (w <= 0) R(c, col, X - 14, Y - 74 + r, 28, 1); else { R(c, col, X - 14, Y - 74 + r, 14 - w, 1); R(c, col, X + w, Y - 74 + r, 14 - w, 1); } }
        c.globalAlpha = 1; }
      R(c, '#9fd8ff', X - 14, Y - 74, 1, 66); R(c, '#9fd8ff', X + 13, Y - 74, 1, 66); c.globalAlpha = 0.35; R(c, '#ffffff', X - 11, Y - 70, 1, 48); c.globalAlpha = 1;
      R(c, '#26303e', X - 16, Y - 80, 32, 6); R(c, '#44546a', X - 16, Y - 80, 32, 1);
      if (st.band > 0) {   // the band of black steel and the Director's seal: the crown over the closed eye
        R(c, '#0a0a10', X - 16, Y - 77, 32, 5); R(c, '#2c2c36', X - 16, Y - 77, 32, 1); R(c, '#b8902e', X - 4, Y - 79, 9, 8); R(c, '#e8c060', X - 4, Y - 79, 9, 1);
        [-3, -1, 1, 3].forEach(d => R(c, '#fff0b0', X + d, Y - 81, 1, 2)); R(c, '#1a5a34', X - 2, Y - 75, 5, 1);
        if (st.hot > 0) { c.globalAlpha = st.hot; R(c, '#ffffff', X - 16, Y - 79, 32, 8); art.glow(c, X, Y - 76, 16, GOLD, 0.6); c.globalAlpha = 1; } }
      else { const k = clamp01(st.fall), y = Y - 77 + k * 74; [[-1, -16], [1, 2]].forEach(([s, dx]) => { const xx = X + dx + s * k * 8, tilt = Math.round(k * 3); for (let i = 0; i < 14; i++) R(c, '#0a0a10', xx + i, y + (s < 0 ? (14 - i) : i) * tilt / 14, 1, 3); }); }
      if (st.candle) { const x = X + 15, fl = (t >> 2) % 3; R(c, '#e8e0d0', x, Y - 6, 2, 6); R(c, fl ? '#ffd24a' : '#ff9a3a', x, Y - 9 - (fl === 2 ? 1 : 0), 2, 3); R(c, '#fff3b0', x, Y - 8, 1, 1); art.glow(c, x + 1, Y - 8, 14, '#ffcf6a', 0.35); }
      if (st.nband) { R(c, '#2a3a7a', X - 13, Y - 10, 10, 2); R(c, '#e8c060', X - 13, Y - 10, 10, 1); }
    }, -0.2);
    // pink threads of light from the ceiling: Pell's
    S.addDraw((c, cx, cy, t) => { const p = st.pell; if (!st.th || !p || p.hidden) return; c.globalAlpha = clamp01(st.th) * (0.55 + 0.25 * Math.sin(t * 0.13));
      const top = Math.round(g - 132 - cy), hx = Math.round(p.x + p.face * 8 - cx), hy = Math.round(p.y - 26 - cy);
      LN(c, '#ff8ad0', Math.round(VX.lift - cx), top + 4, Math.round(VX.tank + 80 - cx), top);
      [-58, -20, 30].forEach((d, i) => LN(c, i === 1 ? '#ffd0ee' : '#ff8ad0', Math.round(p.x + d - cx), top + 2, hx, hy));
      if (st.th > 1.01) for (let i = 0; i < 4; i++) { const x = ((t * 6 + i * 130) % 700) + VX.lift - cx; R(c, '#ffffff', x, top + 3, 3, 1); }
      c.globalAlpha = 1; }, -0.6);
    // Isolde's falcon of ice
    S.addDraw((c, cx, cy, t) => { const f = st.bird; if (!f || !f.on) return; const x = Math.round(f.x - cx), y = Math.round(f.y - cy), up = f.perch ? 0 : ((t >> 2) & 1);
      art.glow(c, x, y, 8, '#bfefff', 0.45); R(c, '#e8fbff', x - 1, y - 1, 3, 3); R(c, '#ffffff', x + (f.face > 0 ? 2 : -2), y - 2, 1, 1);
      if (f.perch) { R(c, '#9fe0ff', x - 2, y, 1, 3); R(c, '#9fe0ff', x + 2, y, 1, 3); } else { R(c, '#9fe0ff', x - 5, y - 1 - up * 2, 4, 1); R(c, '#9fe0ff', x + 2, y - 1 - up * 2, 4, 1); } }, 1);
    // dressing: a sign by the lift, cold hanging lamps, cables, the last row's plate
    S.props([['sign', 652, { text: '冷库九', neon: true, tc: '#9ff4ff', col: '#0e1a2a', h: 86, z: -2 }], ['sign', 1172, { text: '九十', col: '#141c28', tc: '#7f9ab4', h: 60, post: false, z: -2 }],
      ['hanglight', 700, { top: 170, h: 100, z: -1, cone: false }], ['hanglight', 1010, { top: 170, h: 104, z: -1, cone: false, flicker: true }], ['hanglight', 1330, { top: 170, h: 100, z: -1, cone: false }],
      ['cable', 560, { w: 860, h: 128, h2: 132, n: 2, sag: 12, z: -2 }], ['pipe', 900, { w: 160, h: 10, r: 3, valve: 60, z: -1.6, col: 'steel' }], ['crate', 560, { n: 2, mark: 'H', z: 1, col: 'steel' }], ['crate', 1410, { n: 1, z: 1, col: 'steel' }], ['vent', 1100, { w: 16, z: -1.2 }]]);
    return g;
  };
  // the dead Director in his tank: a fixed frame, no breath
  const body = (S, g) => { const b = S.add('sayle', { sheet: 'director', x: VX.tank, y: g - 9, flat: true, z: -0.3, face: 1, noAim: true, scale: 0.95 }); b.noEyes = true; b.shadow = false; S.pose(b, 'idle', 0); return b; };
  const vstate = o => Object.assign({ lift: 0, lamp: 0, drawer: 0, card: 0, frost: 1, wipe: 0, band: 1, hot: 0, fall: 0, wet: 0, chip: 0, chipX: 6, chipY: 30, candle: 0, nband: 0, th: 0, pell: null, bird: null }, o || {});
  // the lift brings someone down: the lamp, the doors
  const liftIn = function* (S, st, list) { st.lamp = 1; S.sfx('blip', 300); yield 30; S.tween(st, { lift: 1 }, 24, 'out'); S.sfx('tele'); yield 24; list.forEach(a => { a.hidden = false; }); };

  // ---- cold open: the drawer, the card, the tank with no number
  MV.scene('e11_a_vault', function* (S) {
    const st = vstate(), g = vault(S, st, { fade: 40 }); S.music('dread'); const F = { y: g, flat: true };
    body(S, g);
    const M = S.add('maren', Object.assign({ x: VX.lift, face: 1, hidden: true }, F)), N = S.add('nyra', Object.assign({ x: VX.lift, face: 1, hidden: true }, F)), K = S.add('kael', Object.assign({ x: VX.lift, face: 1, hidden: true }, F));
    S.camSet(VX.lift + 20, g - 46, 2.1); S.camTo(VX.lift + 26, g - 44, 2.2, 200, 'lin'); S.place('奥蕾莉亚 · 塔架之下', '九号冷库 · 毒后第二夜');
    yield 40; yield* liftIn(S, st, [M]);
    S.go(M, 812, 1.0, 'walk'); yield 20; N.hidden = false; S.go(N, 778, 1.0, 'walk'); yield 24; K.hidden = false; S.go(K, 742, 1.0, 'walk');
    S.frame([M, N, K], { frames: 0, zmax: 2.0, margin: 30 }); S.cam.x += 30;
    yield* say(S, M, '九号冷库。别碰罐子。有些里面，还有人。', { shot: false });
    // a straight cut: they are already at the wall of drawers
    S.tween(st, { lift: 0 }, 30, 'lin'); st.lamp = 0;
    [[M, 812], [N, 778], [K, 742]].forEach(([a, x]) => { a.mv = (a.mv || 0) + 1; a.x = x; S.pose(a, 'idle'); a.face = 1; });
    M.face = -1; S.frame([K, N, M], { frames: 0, zmax: 2.6, margin: 22 }); drift(S, 1.04, 300); yield 16;
    yield* say(S, N, '每个实验体，哈尔西恩都记着。抓过你，就该有一个抽屉。', { shot: false, to: 'kael' });
    S.go(K, 754, 0.6, 'walk', 'think'); fc(S, K, 10, 4.4); S.fork(function* () { for (let i = 0; i < 30; i++) { S.cam.x = K.x + 10; yield 1; } }); yield* arrive(K); K.face = 1;
    yield* say(S, K, '要是没有呢？', { shot: false, pose: 'think', keep: true });
    S.pose(K, 'idle');
    fc(S, M, -6, 4.8); yield* say(S, M, '那她领的命令就是假的。她追你追了三层，白追了。', { shot: false });
    // the drawer: one card
    M.face = -1; S.pose(M, 'reach'); S.sfx('swing'); S.camSet(VX.drawer - 2, g - 46, 3.2); yield 16; S.tween(st, { drawer: 1 }, 20, 'out'); st.card = 1; yield 24;
    // close on the drawer itself: the steel tongue out, the pale card in it
    S.camSet(VX.drawer + 2, g - 54, 5.6); S.camTo(VX.drawer + 2, g - 54, 6.2, 110, 'lin'); S.sfx('blip', 600); yield 100;
    yield* S.card([{ text: '雷落裂口 · 瓦拉印记', size: 70, col: '#efe4c8', ls: 10, gap: 120 }, { text: '一人生还 · 不予入账', size: 70, col: '#efe4c8', ls: 10, gap: 130 }, { text: '—— 总监之印', size: 46, col: '#e07070', ls: 8 }], 250, { dim: 1, fin: 16, fout: 20 });
    S.pose(M, 'idle'); S.frame([K, N], { frames: 0, zmax: 2.8 }); drift(S, 1.04, 200);
    yield* say(S, K, '他把我记成了——"别记他"。', { shot: false, pose: 'headdown' });
    S.shot(M, 2.9, 0, -6); yield* say(S, M, '这不是实验体的档案。这是一个人，把东西藏在自己的账外。', { shot: false });
    // Kael is already walking: at the back the dark is a different shape
    S.pose(N, 'idle'); K.face = 1; S.go(K, 1292, 1.3, 'walk'); yield 30; S.go(N, 1180, 1.2, 'walk'); yield 12; S.go(M, 1214, 1.2, 'walk'); yield 30;
    // at the back the dark is a different shape
    K.x = 1150; N.x = 1050; M.x = 1086; S.camSet(1180, g - 60, 1.9); S.camTo(1230, g - 56, 2.2, 200, 'io');
    yield* arrive(K); K.face = -1; yield* arrive(M); M.face = 1; N.face = 1;
    S.frame([M, P(VX.tank, g), K], { frames: 20, zmax: 2.4, margin: 26 }); drift(S, 1.04, 300); yield 20;
    yield* say(S, M, '这里没有不带编号的罐。我每周都数，数了十年。九十个。', { shot: false, pose: 'shock', keep: true });
    // Kael's face on "ninety"; then he goes to the glass
    S.shot(K, 3.6, 0, -4); S.pose(K, 'lookup'); S.camTo(S.cam.x, S.cam.y, 3.8, 60, 'lin'); yield 40;
    K.face = -1; S.go(K, 1272, 0.6, 'walk'); S.frame([K, P(VX.tank, g)], { frames: 30, zmax: 2.8, margin: 20 }); yield* arrive(K); K.face = -1;
    yield* say(S, K, '你数到九十，是因为有人让你站在前面数。', { shot: false, pose: 'point', keep: true });
    // the seal goes white; the steel cracks like ice in spring
    S.camSet(VX.tank + 10, g - 70, 3.2); K.face = -1; yield* MV.ep11.seal(S, K); S.pose(K, 'charge'); handStorm(S, K, 70); S.sfx('charge'); S.tween(st, { hot: 1 }, 50, 'in'); yield 56;
    S.sfx('zap'); S.bolt(K.x - 12, g - 22, VX.tank + 8, g - 76, GOLD); S.flash('#ffffff', 8); S.shake(5, 16); st.band = 0; S.tween(st, { fall: 1 }, 26, 'in', () => { S.sfx('land'); fx.spark(VX.tank, g - 2, '#cfe8f8', 10, 2); }); fx.spark(VX.tank, g - 76, GOLD, 18, 3); yield 10; S.pose(K, 'idle'); yield 40;
    // Maren wipes the frost with her sleeve, and behind it is a face
    M.face = 1; S.go(M, 1228, 0.5, 'walk', 'reach'); yield 30; S.pose(M, 'reach'); S.camSet(VX.tank - 6, g - 50, 3.4); S.tween(st, { wipe: 1, wet: 1 }, 110, 'lin'); S.music('silence');
    S.fork(function* () { for (let i = 0; i < 4; i++) { S.sfx('swing'); yield 26; } }); S.camTo(VX.tank, g - 52, 3.9, 130, 'lin'); yield 120;
    S.music('lore'); S.pose(M, 'idle'); S.frame([M, P(VX.tank, g), K], { frames: 0, zmax: 2.7, margin: 18 });
    yield* say(S, K, '……这是包厢里那个人。我赢的时候，他还冲我笑。', { shot: false, cps: 11, pose: 'shock', keep: true });
    S.pose(K, 'idle');
    S.shot(M, 4.2, 0, 6); yield* say(S, M, '不。', { shot: false, cps: 6, hold: 20 });
    S.shot(M, 3.0, 0, 10); drift(S, 1.05, 300);
    yield* say(S, M, '看他的指节。他在冷水里泡了十年，一天也没老。', { shot: false });
    yield* say(S, M, '楼上那个，也没老。我每年给他体检，写的都是"空气好"。', { shot: false, pose: 'headdown', keep: true });
    // the fist, and the chip in it
    M.flat = true; M.z = -0.5; M.y = g - 3; S.go(N, 1214, 0.6, 'walk', 'kneel'); S.go(M, 1188, 0.6, 'walk'); yield 40; S.pose(N, 'kneel'); st.chip = 1; S.sfx('perfect');
    S.camSet(VX.tank + 2, g - 34, 3.8); S.camTo(VX.tank + 2, g - 34, 4.1, 200, 'lin'); yield 54;
    S.shot(N, 3.0, 0, 14); yield* say(S, N, '旧印的第三个角。他打的时候，掰下来的。所以印章才会重刻。', { shot: false, pose: 'kneel', keep: true });
    S.aura(N, ICE, 40); S.sfx('zap'); yield* say(S, N, '伊莎十年前就说过。……没人听。', { shot: false, pose: 'kneel', keep: true, hold: 20 });
    yield* S.close(30);
    yield* S.title(11, '交汇', 'EPISODE 11 · THE CONVERGENCE');
  });

  // ---- Pell, and the breath that stopped; Elixa; Vesper
  MV.scene('e11_b_breath', function* (S) {
    const st = vstate({ frost: 1, wipe: 1, wet: 1, band: 0, fall: 1, chip: 1 }), g = vault(S, st, { fade: 24 }); S.music('lore'); const F = { y: g, flat: true };
    body(S, g);
    const N = S.add('nyra', { x: 1214, face: 1 }), M = S.add('maren', { x: 1178, face: 1, pose: 'sit' }), K = S.add('kael', { x: 1292, face: -1 });
    const pell = S.add('pell', Object.assign({ x: 1060, face: 1, alpha: 0 }, F)); st.pell = pell;
    // the threads first, then the man at the end of them
    S.camSet(900, g - 110, 1.6); S.camTo(1060, g - 70, 2.0, 160, 'io'); S.tween(st, { th: 1 }, 60, 'lin'); S.sfx('awaken'); yield 60; S.tween(pell, { alpha: 1 }, 30, 'lin'); yield 20;
    S.pose(N, 'guard'); N.face = -1; S.sfx('swing'); S.emote(K, '!', 30); K.face = -1; S.pose(K, 'guard');
    S.frame([pell, N], { frames: 20, zmax: 2.4, margin: 30 }); yield 20;
    yield* say(S, pell, '那扇门上，我早年系了一根线。今晚，它动了。', { shot: false });
    S.go(K, 1318, 0.8, 'walk'); pell.flat = true; pell.z = -0.6; pell.y = g - 4; S.go(pell, 1272, 1.1, 'walk'); yield* arrive(pell); pell.z = 0.1; pell.y = g; pell.face = -1; K.face = -1; S.pose(N, 'idle'); S.pose(pell, 'reach');
    S.camSet(VX.tank + 8, g - 50, 3.2); S.camTo(VX.tank + 8, g - 50, 3.5, 300, 'lin'); yield 30;
    yield* say(S, pell, '……喘口气。', { shot: false, cps: 7, hold: 20, pose: 'reach', keep: true });
    // in close on the hand flat on the glass, frost melting round the fingers
    S.camSet(pell.x + pell.face * 10, pell.y - 24, 6.2); S.camTo(pell.x + pell.face * 10, pell.y - 24, 6.8, 300, 'lin'); S.fork(function* () { for (let i = 0; i < 10; i++) { rise(pell.x + pell.face * 12, g - 26, '#e8f4ff', 1, 0.3); yield 14; } });
    yield* say(S, pell, '他下令，最后一个字之前，总要吸一口气。"带她去医疗室"——吸气——"轻一点"。', { shot: false, pose: 'reach', keep: true });
    fc(S, pell, -6, 5.0); drift(S, 1.04, 300);
    yield* say(S, pell, '十年前，那口气没了。我数了十年，告诉自己那是伤心。', { shot: false, pose: 'reach', keep: true });
    N.face = 1; fc(S, N, 6, 5.0); S.pose(N, 'shock'); yield 30; S.pose(N, 'idle');
    S.pose(pell, 'headdown'); fc(S, pell, -6, 5.6); yield* say(S, pell, '伤心不会拿走一个人的呼吸。死才会。', { shot: false, pose: 'headdown', keep: true, cps: 12 });
    S.shot(K, 3.4, 0, -6); S.pose(K, 'headdown'); yield 36; S.pose(K, 'idle');
    pell.face = -1; S.pose(pell, 'idle');
    N.face = 1; S.frame([N, pell], { frames: 0, zmax: 2.8, margin: 20 }); yield* say(S, N, '露。那个偷脸的。是你教的。', { shot: false, pose: 'guard', keep: true });
    pell.face = -1; S.shot(pell, 3.0, 0, -10); yield* say(S, pell, '我教过一个会在门外听的女孩。她跟那口气，同一个冬天来。她从来不是我的。', { shot: false });
    S.pose(N, 'idle');
    pell.face = -1; S.shot(pell, 2.6, 0, -20); S.pose(pell, 'cast'); S.tween(st, { th: 1.6 }, 30, 'lin'); S.sfx('charge'); S.shake(2, 30);
    yield* say(S, pell, '每一个向他宣过誓的人，都该来看。当着他的面，把誓解了。', { shot: false, pose: 'cast', keep: true });
    S.camSet(900, g - 120, 1.7); S.camTo(860, g - 126, 1.8, 120, 'lin'); S.sfx('tele'); yield 50; S.pose(pell, 'idle'); S.tween(st, { th: 0.7 }, 40, 'lin');
    // Elixa, first: her lab is two floors up and she had not gone to bed
    const E = S.add('elixa', Object.assign({ x: VX.lift, face: 1, hidden: true }, F));
    pell.x = 1142; pell.face = 1; pell.z = 0; K.x = 1292;
    // Elixa, from the lift: she gets one step out of the light and no further; the whole vault is between her and the tank
    S.camSet(VX.lift + 30, g - 46, 2.6); st.lift = 0; yield* liftIn(S, st, [E]); S.go(E, VX.lift + 74, 0.7, 'walk'); yield* arrive(E); E.face = 1; S.pose(E, 'shock'); S.camTo(VX.lift + 40, g - 40, 3.0, 60, 'io'); yield 30;
    S.shot(E, 3.8, 0, 10); yield* say(S, E, '不。……不。', { shot: false, cps: 6, pose: 'shock', keep: true });
    S.shot(M, 3.4, 0, -12); yield* say(S, M, '是。', { shot: false, pose: 'sit', keep: true, cps: 6 });
    S.camSet(E.x + 14, g - 38, 3.0); S.tween(S.cam, { x: E.x + 8, y: g - 36, z: 3.3 }, 500, 'lin'); S.pose(E, 'offer');
    yield* say(S, E, '六十号。熔炉血清，每周一剂，十年。每一张单子，都盖着总监的印。', { shot: false, pose: 'offer', keep: true });
    yield* say(S, E, '我每次都核对印章。我出了名的仔细。……可我从没核对过那只手。', { shot: false, pose: 'headdown', keep: true });
    // the red flask, poured into the grille
    S.pose(E, 'cast'); S.sfx('splash'); S.camSet(E.x + 6, g - 24, 3.4);
    S.fork(function* () { for (let i = 0; i < 30; i++) { rise(E.x + 10, g, i % 3 ? '#ff5a6a' : '#ffb0b8', 2, 0.5); yield 3; } }); yield 50;
    S.shot(E, 3.6, 0, 6); yield* say(S, E, '六十号，再也不用这个了。', { shot: false, pose: 'idle' });
    K.face = -1; S.shot(K, 3.6, 0, -10); yield* say(S, K, '她叫阿什卡。', { shot: false, pose: 'point' });
    S.shot(E, 4.0, 0, 6); S.camTo(S.cam.x, S.cam.y, 4.3, 300, 'lin'); yield* say(S, E, '我知道她的名字。我写在每一个罐子上。……我会把它写在更好的东西上。', { shot: false });
    S.go(E, 1100, 0.8, 'walk');
    // Vesper: the lamp goes out and comes on, and between the two she is there
    K.x = 1336; const V = S.add('vesper', { x: 1292, face: -1, hidden: true });
    S.frame([P(1250, g), K], { frames: 0, zmax: 2.4, margin: 50 }); yield 20;
    S.sfx('tele'); S.tint('#000000', 0.85, 4); yield 14; V.hidden = false; S.tint('#0a1838', 0.2, 8); yield 24; S.emote(K, '!', 30);
    S.pose(V, 'kneel'); yield 16; st.candle = 1; S.sfx('zap'); S.camSet(VX.tank + 14, g - 20, 3.6); yield 50;
    S.pose(V, 'rise', 1); yield 12; S.pose(V, 'idle'); S.shot(V, 3.0, 0, -6); drift(S, 1.05, 300);
    yield* say(S, V, '在港口，我们给海上丢了的人点一盏灯。等到有人回家，或者有人不再等。', { shot: false });
    S.frame([V, K], { frames: 0, zmax: 2.9, margin: 18 }); yield* say(S, K, '谁在等？', { shot: false });
    yield* say(S, V, '没人。所以我点。', { shot: false, cps: 10 });
    yield* S.close(26);
  });

  // ---- Yara; Isolde and Aldric; Maren's count; Nyra
  MV.scene('e11_c_oath', function* (S) {
    const st = vstate({ frost: 1, wipe: 1, wet: 1, band: 0, fall: 1, chip: 1, candle: 1, th: 0.6 }), g = vault(S, st, { fade: 24, b0: 860 }); S.music('lore'); const F = { y: g, flat: true };
    body(S, g);
    const N = S.add('nyra', { x: 1214, face: -1 }), M = S.add('maren', { x: 1178, face: 1, pose: 'sit' }), K = S.add('kael', { x: 1336, face: -1 }), V = S.add('vesper', { x: 1292, face: -1 });
    const pell = S.add('pell', Object.assign({ x: 1142, face: 1 }, F)), E = S.add('elixa', { x: 1106, face: 1 }); st.pell = pell;
    // Yara does not come down to the floor: she walks the maintenance catwalk over the rows, an archer on a wall, and speaks
    // down to them from there
    const CW = { x0: 880, x1: 1040, h: 58 };
    S.addDraw((c, cx, cy) => { const X0 = Math.round(CW.x0 - cx), X1 = Math.round(CW.x1 - cx), Y = Math.round(g - CW.h - cy);
      R(c, '#1a2232', X0, Y, X1 - X0, 4); R(c, '#4a5a74', X0, Y, X1 - X0, 1); for (let x = X0; x < X1; x += 3) R(c, '#0e141e', x, Y + 2, 1, 2);
      for (let x = X0 + 6; x < X1; x += 40) { R(c, '#141c28', x, Y + 4, 3, CW.h - 4); R(c, '#2e3a4e', x, Y + 4, 1, CW.h - 4); }
      for (let x = X0; x <= X1; x += 16) R(c, '#2e3a4e', x, Y - 16, 1, 16); R(c, '#4a5a74', X0, Y - 16, X1 - X0, 1); R(c, '#2e3a4e', X0, Y - 8, X1 - X0, 1);
      for (let k = 0; k < 9; k++) R(c, '#2e3a4e', X1 - 2, Y + 4 + k * 6, 8, 1); R(c, '#2e3a4e', X1 - 2, Y + 4, 1, CW.h - 4); R(c, '#2e3a4e', X1 + 5, Y + 4, 1, CW.h - 4); }, -0.7);
    const Y = S.add('yara', { x: 884, y: g - CW.h, flat: true, face: 1, pose: 'walk', z: -0.65 });
    S.camSet(940, g - 70, 2.0); S.camTo(966, g - 82, 2.4, 220, 'lin'); S.go(Y, 980, 0.8, 'walk'); yield* arrive(Y); Y.face = 1;
    S.camSet(Y.x + 12, Y.y - 6, 3.4); S.camTo(Y.x + 12, Y.y - 14, 3.6, 500, 'lin');
    yield* say(S, Y, '总监署要找回一个女孩。四十四号，手里有火。她睡在哪儿，我知道两年了。我从没写下来。', { shot: false });
    N.face = -1; S.shot(N, 3.6, 0, -8); yield* say(S, N, '……派拉。', { shot: false, cps: 8 });
    S.shot(Y, 3.8, 0, 10); yield* say(S, Y, '我每个月都报"没射中"。我不会偏一根头发——除非我想偏。', { shot: false });
    // the sash with the crown and the closed eye, let fall from the catwalk to the frost
    S.pose(Y, 'reach'); S.sfx('swing'); const sash = { y: Y.y - 26, x: Y.x + 8 }; S.tween(sash, { y: g - 1, x: Y.x + 20 }, 56, 'in');
    S.addDraw((c, cx, cy, t) => { const x = Math.round(sash.x - cx), y = Math.round(sash.y - cy), fl = sash.y < g - 2 ? ((t >> 3) & 1) : 0; R(c, '#e8c020', x, y - fl, 9, 2); R(c, '#8a6a10', x + 6, y, 2, 1); R(c, '#2a1a08', x + 7, y + 1, 1, 1); }, 0.5);
    S.camSet(Y.x + 14, g - 50, 2.6); S.camTo(Y.x + 20, g - 30, 3.2, 56, 'in'); yield 60; S.sfx('land');
    S.shot(Y, 3.4, 0, 8); yield* say(S, Y, '今晚起，我不再替他记任何东西。他自己下来读吧。', { shot: false, pose: 'cross', keep: true });
    // Isolde and Aldric, last, together: the slow step of a man in dented plate
    const A = S.add('aldric', Object.assign({ x: 900, face: 1, hidden: true }, F)), I = S.add('isolde', Object.assign({ x: 866, face: 1, hidden: true }, F));
    S.music('silence'); S.fork(function* () { for (let i = 0; i < 3; i++) { S.sfx('land'); S.shake(1.5, 6); yield 24; } });
    [N, pell, E, V, K].forEach(a => { a.face = -1; }); S.emote(E, '...', 40); yield 40;
    S.music('lore'); A.hidden = I.hidden = false; S.go(A, 1060, 0.8, 'walk'); S.go(I, 1024, 0.8, 'walk');
    S.camSet(940, g - 60, 1.8); follow(S, [A, I], 200, 2.2, 40); yield* arrive(A); A.face = 1; I.face = 1; yield* arrive(I);
    // her eyes find the scrape on his neck, and go past it to the tank; the falcon goes without being sent
    S.frame([I, K], { frames: 0, zmax: 1.6, margin: 30 }); yield 20;
    const bird = st.bird = { on: true, x: I.x + 8, y: g - 30, face: 1, perch: false }; S.sfx('swing');
    S.fork(function* () { const cx0 = 1150, cy0 = g - 100, n = 170; for (let i = 0; i <= n; i++) { const u = i / n, an = Math.PI + u * Math.PI * 2.2; const ex = cx0 + Math.cos(an) * 110, ey = cy0 + Math.sin(an) * 22, k = Math.min(1, i / 30), k2 = Math.max(0, (i - 125) / 45);
      bird.x = (I.x + 8) * (1 - k) + ex * k; bird.y = (g - 30) * (1 - k) + ey * k; if (k2 > 0) { bird.x = bird.x * (1 - k2) + VX.tank * k2; bird.y = bird.y * (1 - k2) + (g - 44) * k2; } bird.face = Math.sin(an) < 0 ? 1 : -1; yield 1; } bird.perch = true; bird.face = -1; S.sfx('blip', 900); });
    S.camSet(1080, g - 96, 1.8); S.camTo(1180, g - 70, 2.2, 170, 'io'); yield 175; S.camSet(VX.tank, g - 46, 3.6); S.camTo(VX.tank, g - 46, 3.8, 120, 'lin'); yield 54;
    // Isolde says nothing: the falcon has said it; she bows her head to the glass
    S.shot(I, 3.8, 0, 8); S.pose(I, 'headdown'); S.camTo(S.cam.x, S.cam.y, 4.0, 90, 'lin'); yield 80;
    // Aldric: the greatsword's point on the frost, one knee behind it; seen from the floor, a wall of dented plate
    S.pose(I, 'idle'); S.shot(A, 2.6, 0, 10); yield 20; S.pose(A, 'kneel'); S.sfx('heavy'); S.shake(3, 12); fx.dust(A.x, g, 3, 1); fx.dust(A.x, g, 3, -1); yield 40;
    S.camSet(A.x + 16, g - 8, 3.6); S.camTo(A.x + 12, g - 26, 3.9, 520, 'lin');
    yield* say(S, A, '我向守约的总监立过誓：我的剑，我的名，我的醒来。', { shot: false, pose: 'kneel', keep: true, cps: 11 });
    // Isolde, who has heard him swear it before
    S.shot(I, 3.6, 0, -6); S.pose(I, 'idle'); I.face = 1; S.camTo(S.cam.x, S.cam.y, 3.8, 80, 'lin'); yield 20; S.pose(I, 'headdown'); yield 30;
    // his hand goes to his own shoulder where the other hand was
    S.camSet(A.x + 8, g - 30, 4.4); S.camTo(A.x + 8, g - 30, 4.6, 200, 'lin'); S.pose(A, 'think');
    yield* say(S, A, '他把手放在我肩上。我记得那只手。', { shot: false, cps: 11, keep: true });
    S.pose(A, 'kneel');
    S.frame([A, K], { frames: 0, zmax: 1.7, margin: 30 }); yield* say(S, K, '那现在呢？你向一个死人立了誓。', { shot: false, pose: 'talk2' });
    S.camSet(A.x + 14, g - 20, 3.6); S.pose(A, 'rise', 1); yield 14; S.pose(A, 'idle'); A.face = 1; S.camTo(A.x + 10, g - 40, 3.8, 60, 'out'); yield 20;
    yield* say(S, A, '对死人立的誓，仍是誓。', { shot: false, cps: 10 });
    S.shot(A, 4.2, 0, 8); yield* say(S, A, '我的岗位是方舟之门。我会在我的岗位上。', { shot: false, cps: 11 });
    // they go; at the door she holds out her glove and the falcon comes to it
    S.go(A, 700, 0.8, 'walk'); yield 20; S.go(I, 680, 0.8, 'walk'); bird.perch = false; S.fork(function* () { for (let i = 0; i < 90; i++) { bird.x += (I.x + 8 - bird.x) * 0.06; bird.y += (g - 30 - bird.y) * 0.06; bird.face = -1; yield 1; } bird.on = false; });
    S.frame([K, N], { frames: 0, zmax: 2.5 }); yield 50;
    yield* say(S, K, '那算是答应了？', { shot: false });
    yield* say(S, N, '那是奥德瑞。', { shot: false, cps: 10 });
    A.hidden = I.hidden = true;
    // Maren's own count
    S.frame([M, P(VX.tank, g)], { frames: 0, zmax: 3.4, margin: 10 }); drift(S, 1.05, 500); S.pose(M, 'sit');
    yield* say(S, M, '阿什卡每次都问我日期。今晚我下去看她。不带血清。', { shot: false, pose: 'sit', keep: true });
    S.shot(K, 3.8, 0, -8); yield* say(S, K, '不是今晚。现在。', { shot: false, pose: 'cross' });
    // Nyra last, alone at the wall of drawers: her own number, thirty-one, and the drawer is empty
    S.bounds(540, 1430); const d2 = { o: 0 }; N.x = 806; N.face = -1; K.hidden = true;
    S.addDraw((c, cx, cy) => { if (d2.o <= 0) return; const x = Math.round(VX.drawer - 36 + 6 * 8 - cx), y = Math.round(g - 80 + 2 * 8 - cy), d = Math.round(d2.o * 5); R(c, '#05080c', x, y, 7, 7); R(c, '#6a7890', x - d, y + d, 9, 8); R(c, '#8a98b0', x - d, y + d, 9, 1); R(c, '#10151c', x - d + 1, y + d + 2, 7, 5); if (d2.band) { R(c, '#2a3a7a', x - d + 1, y + d + 3, 7, 2); R(c, '#e8c060', x - d + 1, y + d + 3, 7, 1); } }, -1.3);
    S.camSet(VX.drawer + 8, g - 52, 2.4); S.camTo(VX.drawer + 14, g - 48, 2.6, 160, 'lin'); yield 30; N.face = -1; S.pose(N, 'reach'); S.sfx('swing'); S.tween(d2, { o: 1 }, 20, 'out'); yield 40;
    S.camSet(VX.drawer + 12, g - 58, 4.0); yield 50; S.pose(N, 'idle'); N.face = 1;
    fc(S, N, 8, 5.2); drift(S, 1.04, 300); S.fork(function* () { for (let i = 0; i < 6; i++) { fx.spark(N.x + 10, g - 18, ICE, 2, 0.6); yield 20; } });
    yield* say(S, N, '那道命令，他亲手给我的。', { shot: false });
    // remembered: the Director beside her, his hand on her shoulder, warm and faded
    const ghost = S.add('dirmem', { sheet: 'director', x: N.x + 22, face: -1, alpha: 0, noAim: true, z: -0.2 }); ghost.noEyes = false; S.pose(ghost, 'reach');
    S.tint('#3a2410', 0.24, 20); S.tween(ghost, { alpha: 0.6 }, 20, 'lin'); S.frame([N, ghost], { frames: 0, zmax: 3.6, margin: 12 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 200, 'lin'); S.pose(N, 'lookup');
    yield* say(S, N, '他把手放在我肩上。我很骄傲。', { shot: false, pose: 'lookup', keep: true });
    S.tween(ghost, { alpha: 0 }, 24, 'lin'); S.tint('#0a1838', 0.2, 24); yield 20; ghost.hidden = true;
    fc(S, N, 6, 6.0); S.pose(N, 'headdown'); S.camTo(S.cam.x, S.cam.y, 6.4, 260, 'lin');
    yield* say(S, N, '没有档案，就没有命令。我一直在追一个死人的嘴，指的方向。', { shot: false, pose: 'headdown', keep: true });
    // the band off her arm goes into the empty drawer, and she shuts it
    N.face = -1; S.camSet(VX.drawer + 10, g - 56, 3.6); S.pose(N, 'reach'); yield 20; d2.band = 1; S.sfx('blip', 700); yield 30; S.tween(d2, { o: 0 }, 16, 'in'); S.sfx('land'); S.shake(1.5, 6); yield 24; S.pose(N, 'idle'); N.face = 1;
    S.aura(N, ICE, 80); S.sfx('perfect'); fx.ring(N.x + 10, g - 18, ICE, 4, 30, 20); S.shot(N, 4.2, 0, 6); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.06, 260, 'lin'); yield 30;
    yield* say(S, N, '三十一号实验体。……自由了。', { shot: false, cps: 8, hold: 30 });
    yield* S.close(30);
  });

  // =====================================================================================================================
  // THE CORE SUMP: the loudest place in Deepline. Boilers, a valve wall, an iron walkway; the round furnace pit with its slow
  // orange lake; Ashka on her rock in the middle, chains from her wrists and waist up to rings in the dark; the sheaf of pipes
  // that carries her heat up the Skylift shaft beside the cable.
  const AX = 366;
  const sumpSet = () => { const s = MV.paintSet({ id: 'sump11', layers: [{ src: MV.srcOf('deep_violet') }], ground: 224 }); s.dim = 0.86; s.dimCol = '#140604'; return s; };
  const sump = (S, st) => {
    const g = S.set.ground;
    S.addDraw((c, cx, cy, t) => {
      // the pit's crusted wall behind the lake
      for (let sx = 0; sx < 480; sx++) { const x = sx + cx; if (x < 214) continue; const top = Math.round(40 + 30 * Math.cos((x - 350) / 160)) - cy; R(c, '#1a0c08', sx, top, 1, g - 10 - cy - top); if ((x * 13) % 7 < 2) R(c, '#3a1a0c', sx, top + ((x * 5) % 40) + 10, 1, 3); R(c, '#4a200c', sx, top, 1, 1); }
      for (let k = 0; k < 24; k++) { c.globalAlpha = (0.012 + 0.006 * st.heat) * (k + 1) * 0.5; R(c, '#ff5a14', 214 - cx, g - 10 - 100 + k * 4 - cy, 300, 4); } c.globalAlpha = 1;
      // boilers three storeys high on the left, knocking
      [[18, 44], [74, 40], [126, 36]].forEach(([x, w], i) => { const X = Math.round(x - cx), top = Math.round(g - 150 - cy), kn = ((t + i * 40) % 90) < 4 ? 1 : 0; R(c, '#20140f', X, top + kn, w, g - top - cy); R(c, '#3a2418', X, top + kn, w, 3); R(c, '#2c1c14', X + w - 4, top, 4, g - top - cy);
        for (let y = top + 16; y < g - cy - 8; y += 22) { R(c, '#3a2418', X, y, w, 1); for (let k = 3; k < w; k += 7) R(c, '#5a3a24', X + k, y + 2, 1, 1); }
        const gx = X + Math.round(w / 2), gy2 = top + 30; R(c, '#c89a4a', gx - 3, gy2 - 3, 7, 7); R(c, '#1a1008', gx - 2, gy2 - 2, 5, 5); LN(c, '#ff5a3a', gx, gy2, gx + Math.round(2 * Math.cos(t * 0.05 + i)), gy2 + Math.round(2 * Math.sin(t * 0.05 + i))); });
      // the shaft: pipes up and away, the great cable beside them
      const H = st.heat; [424, 432, 440, 470].forEach((x, i) => { const X = Math.round(x - cx); R(c, '#2a1810', X, -20, 5, g - 4 - cy + 20); R(c, '#4a2c18', X, -20, 1, g + 20 - cy);
        if (H > 0.02) for (let y = (t * 2 + i * 23) % 26 - 26; y < g - cy; y += 26) { c.globalAlpha = H * 0.85; R(c, '#ff8a2a', X + 1, Math.round(g - cy - y), 3, 8); c.globalAlpha = 1; } });
      const CX = Math.round(454 - cx), beat = st.beat * (0.5 + 0.5 * Math.sin(t * 0.21 * st.rate)); R(c, '#0e0a10', CX - 3, -20, 7, g + 20 - cy); R(c, '#3a3040', CX - 3, -20, 1, g + 20 - cy);
      if (beat > 0.05) { c.globalAlpha = beat * 0.5; R(c, '#b48cff', CX - 1, -20, 2, g + 20 - cy); c.globalAlpha = 1; }
      // the lake, behind the rock
      for (let sx = 0; sx < 480; sx++) { const x = sx + cx; if (x < 222) continue; const w = Math.round(1.5 * Math.sin(x * 0.11 + t * 0.05)); R(c, '#c83a0c', sx, g - 12 - cy + w, 1, 12 - w); R(c, ((x + (t >> 2)) % 9) < 3 ? '#ffd24a' : '#ff8a2a', sx, g - 12 - cy + w, 1, 1); }
      // the rings in the dark
      st.rings.forEach(r => { const X = Math.round(r[0] - cx), Y = Math.round(r[1] - cy); R(c, '#3a2c28', X - 3, Y - 3, 7, 7); R(c, '#0a0606', X - 1, Y - 1, 3, 3); R(c, '#6a4c3a', X - 3, Y - 3, 7, 1); });
    }, -40);
    // front: the iron walkway, the stone causeway, the rock, the lake's near edge
    S.addDraw((c, cx, cy, t) => { const Y = Math.round(g - cy);
      for (let sx = 0; sx < 480; sx++) { const x = sx + cx;
        if (x < 222) { R(c, '#26201e', sx, Y, 1, 40); if (x % 8 === 0) R(c, '#3e3430', sx, Y, 1, 40); R(c, '#4e423a', sx, Y, 1, 1); if ((x % 8) === 4) R(c, '#120c0a', sx, Y + 3, 1, 30); continue; }
        const rock = x >= AX - 34 && x <= AX + 34, cause = x < AX - 34 && x >= 222 && ((x - 222) % 30) < 26;
        if (rock || cause) { const top = rock ? Y + Math.round(Math.max(0, Math.abs(x - AX) - 26) * 0.6) : Y; R(c, '#1c1010', sx, top, 1, 40); R(c, '#3a221a', sx, top, 1, 1); if ((x * 7) % 13 < 2) { c.globalAlpha = 0.6 + 0.4 * st.heat; R(c, '#ff6a1a', sx, top + 3 + (x % 5), 1, 2); c.globalAlpha = 1; } }
        else { const w = Math.round(1.2 * Math.sin(x * 0.13 + t * 0.06)); R(c, '#e0501a', sx, Y + 2 + w, 1, 40); R(c, ((x + (t >> 2)) % 7) < 2 ? '#fff0a0' : '#ffb84a', sx, Y + 2 + w, 1, 1); }
      } }, 1.5);
    // the chains: from her wrists and waist to the rings; st.ch[i] = 1 holding, then falls away
    S.addDraw((c, cx, cy, t) => { const a = st.ashka; if (!a) return;
      st.anch.forEach((p, i) => { const k = st.ch[i]; if (k <= 0) return; const r = st.rings[i], fall = 1 - k, x0 = r[0] - cx, y0 = r[1] - cy, x1 = a.x + p[0] - cx, y1 = a.y - p[1] - cy + fall * 50, n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 3);
        c.globalAlpha = Math.min(1, k * 1.5); for (let j = 0; j <= n; j++) { const u = j / n, x = x0 + (x1 - x0) * u + Math.sin(u * Math.PI) * fall * 14, y = y0 + (y1 - y0) * u; R(c, j % 2 ? '#5a4a44' : '#8a766a', x, y, 2, 2); if (u > 0.6) R(c, '#ff8a3a', x, y + 1, 1, 1); }
        R(c, '#c8b8a0', x1 - 2, y1 - 1, 4, 3); c.globalAlpha = 1; }); }, 0.6);
    S.props([['valve', 150, { z: -1 }], ['valve', 176, { z: -1 }], ['valve', 202, { z: -1 }], ['pipe', 140, { w: 80, h: 34, r: 3, valve: false, z: -1.2, col: 'rust', steam: true }], ['vent', 60, { w: 18, z: -1, burst: true }], ['vent', 110, { w: 14, z: -1 }],
      ['hanglight', 96, { top: 120, h: 74, z: -1, flicker: true }], ['barrel', 8, { col: 'rust', z: 2 }], ['crate', 30, { n: 2, z: -2 }]]);
    S.fork(function* () { for (;;) { rise(240 + Math.random() * 230, g - 6, Math.random() < 0.5 ? '#ff8a3a' : '#ffd24a', 1, 0.4 + st.heat * 0.4); yield 3; } });
    return g;
  };

  MV.scene('e11_d1_sump', function* (S) {
    S.open(sumpSet(), { fade: 30 }); S.music('tension');
    const st = { heat: 1, beat: 1, rate: 1, ch: [1, 1, 1, 1], anch: [[-8, 22], [8, 22], [0, 16], [3, 3]], rings: [[316, 40], [420, 36], [352, 30], [400, 56]], ashka: null };
    const g = sump(S, st), F = { y: g, flat: true };
    const ash = st.ashka = S.add('ashka', { x: AX, face: -1, pose: 'kneeldown', glow: '#ff6a1a' });
    const fumi = S.add('fumi', { x: 176, face: -1 }), K = S.add('kael', Object.assign({ x: -20, face: 1 }, F)), M = S.add('maren', Object.assign({ x: -56, face: 1 }, F)), E = S.add('elixa', Object.assign({ x: -92, face: 1 }, F)), N = S.add('nyra', Object.assign({ x: -128, face: 1 }, F));
    S.camSet(330, 120, 1.2); S.camTo(300, 150, 1.3, 200, 'io'); S.place('深线 · 核心沉井', '同一夜'); yield 70;
    S.go(K, 140, 1.8, 'run'); S.go(M, 104, 1.7, 'run'); S.go(E, 68, 1.6, 'run'); S.go(N, 32, 1.6, 'run');
    S.frame([K, fumi], { frames: 80, zmax: 2.2, ease: 'io' }); yield* arrive(K); K.face = 1; fumi.face = -1; yield 10;
    // he looks at the empty red flask upside down on Elixa's belt, and at Kael
    S.shot(fumi, 2.9, 0, -8); yield* say(S, fumi, '现在？', { shot: false, cps: 8 });
    S.shot(K, 2.9, 0, 8); yield* say(S, K, '现在。', { shot: false, cps: 8 });
    // the woman in the fire lifts her head
    S.camSet(AX, g - 40, 2.6); S.camTo(AX, g - 36, 2.8, 200, 'lin'); yield 30; S.pose(ash, 'kneelup'); yield 30;
    yield* say(S, ash, '大夫。今天几号？', { shot: false, pose: 'kneelup', keep: true });
    S.shot(M, 2.9, 0, 10); yield* say(S, M, '第三千六百四十一天。……最后一天。', { shot: false });
    S.shot(ash, 2.8, 0, -10); S.emote(ash, '...', 30); yield 30; yield* say(S, ash, '……格栅上那个小子。', { shot: false, pose: 'kneelup', keep: true });
    S.frame([K, ash], { frames: 0, zmax: 1.7, margin: 30 }); yield* say(S, K, '说了我会回来。', { shot: false, pose: 'cross' });
    S.shot(ash, 2.9, 0, -10); yield* say(S, ash, '跟我说话的人多了。你是第一个回来的。', { shot: false, pose: 'kneelup', keep: true });
    // cut her loose and she burns the room: cut the pipes instead
    S.frame([E, M, fumi], { frames: 0, zmax: 2.4 }); yield* say(S, E, '她的火正旺。现在解开，她会烧掉整间屋子。', { shot: false });
    S.shot(fumi, 2.8, 0, -6); yield* say(S, fumi, '那就别解她。解管子。', { shot: false });
    fumi.face = -1; S.pose(fumi, 'reach'); S.sfx('swing'); yield 6;
    yield* say(S, fumi, '让她留着她的火。是她的。', { shot: false, pose: 'reach', keep: true });
    // one by one the valves that draw her heat up the shaft; the pipes stop singing; the cable misses a beat
    S.camSet(196, g - 52, 2.0); S.camTo(214, g - 56, 2.1, 200, 'lin'); for (let i = 0; i < 3; i++) { S.sfx('heavy'); S.shake(2, 10); fx.spark(150 + i * 26, g - 34, '#ffd24a', 6, 1.5); st.heat = 1 - (i + 1) / 3; yield 24; }
    S.music('silence'); st.rate = 0.4; yield 36; st.beat = 0; yield 20; st.beat = 1; yield 24; st.beat = 0; yield 16; st.beat = 0.5;
    S.pose(fumi, 'idle'); S.shot(fumi, 2.8, 0, -6); yield* say(S, fumi, '现在。', { shot: false, cps: 8 });
    yield 10; yield* S.close(8);
  });
  // (played: the four pins, js/story/ch11-stage.js)
  MV.scene('e11_d2_free', function* (S) {
    S.open(sumpSet(), { fade: 10 }); S.music('resolve');
    const st = { heat: 0, beat: 0.5, rate: 0.4, ch: [0, 0, 0, 0], anch: [[-8, 22], [8, 22], [0, 16], [3, 3]], rings: [[316, 40], [420, 36], [352, 30], [400, 56]], ashka: null };
    const g = sump(S, st), F = { y: g, flat: true };
    const ash = st.ashka = S.add('ashka', { x: AX, face: -1, pose: 'kneeldown', glow: '#ff6a1a' });
    const fumi = S.add('fumi', { x: 176, face: 1 }), K = S.add('kael', Object.assign({ x: AX - 36, face: 1 }, F)), M = S.add('maren', Object.assign({ x: 104, face: 1 }, F)), E = S.add('elixa', Object.assign({ x: 68, face: 1 }, F)), N = S.add('nyra', Object.assign({ x: 32, face: 1 }, F));
    S.tint('#ff6a1a', 0.12, 1); S.camSet(AX - 10, g - 50, 2.4); K.tremble = 1; yield 24;
    // she stands up the way a building would stand up
    S.music('awaken'); S.sfx('awaken'); S.shot(ash, 2.6, 0, 0); S.pose(ash, 'kneelup'); yield 30; S.pose(ash, 'rise', 1); yield 20; S.pose(ash, 'idle'); S.aura(ash, '#ff6a1a', 140); st.heat = 1; S.shake(4, 40); S.flash('#ffb060', 10); K.tremble = 0;
    S.fork(function* () { for (let i = 0; i < 20; i++) { rise(AX + (Math.random() * 60 - 30), g - 2, '#ffd24a', 3, 1.2); yield 4; } }); yield 70;
    S.go(K, AX - 70, 0.9, 'walk'); S.shot(E, 2.7, 0, 10); st.beat = 0.3; st.rate = 0.25; yield* say(S, E, '门……在变冷。', { shot: false, cps: 9 });
    // Maren under her arm, though her sleeve begins to steam
    K.face = 1; M.flat = true; M.z = 0.4; S.go(M, AX - 32, 1.6, 'run'); S.frame([M, ash], { frames: 40, zmax: 2.6 }); yield* arrive(M); M.face = 1;
    S.fork(function* () { for (let i = 0; i < 40; i++) { rise(M.x + 8, g - 24, '#e8e0d8', 1, 0.5); yield 6; } });
    ash.face = -1; S.frame([M, ash], { frames: 0, zmax: 3.0, margin: 18 }); S.go(ash, AX - 14, 0.5, 'walk', 'fist'); S.aura(ash, '#ff6a1a', 60); S.shake(2, 20); yield 24;
    fc(S, ash, -6, 4.8); drift(S, 1.04, 300);
    yield* say(S, ash, '我要上去。我要烧掉他那张脸。', { shot: false, pose: 'fist', keep: true });
    // her knee goes; Maren's shoulder is under her arm before she falls
    S.pose(ash, 'kneel'); S.sfx('land'); fx.dust(ash.x, g, 3, -1); M.face = 1; fc(S, M, 6, 4.8); drift(S, 1.04, 300);
    yield* say(S, M, '你站不住。十年了，阿什卡。给我一夜。', { shot: false, pose: 'reach', keep: true }); S.pose(M, 'idle');
    S.pose(ash, 'kneelup'); ash.face = -1; fc(S, ash, -6, 5.2); S.camTo(S.cam.x, S.cam.y, 5.6, 300, 'lin');
    yield* say(S, ash, '那你去。把他们拿我喂的那东西，砸了。给我带一样他的东西回来，我要亲手烧。', { shot: false, pose: 'kneelup', keep: true });
    fc(S, K, 8, 5.0); yield* say(S, K, '我给你带他的账本。听说他有很多。', { shot: false, pose: 'cross' });
    S.pose(ash, 'rise', 1); yield 10; S.pose(ash, 'idle');
    // the cup, as always
    S.go(fumi, AX - 104, 1.3, 'walk'); yield* arrive(fumi); fumi.face = 1; S.pose(fumi, 'offer'); S.frame([fumi, ash], { frames: 0, zmax: 2.2, margin: 30 }); yield 20;
    S.sfx('splash'); S.fork(function* () { for (let i = 0; i < 16; i++) { rise(ash.x - 10, g - 30, '#ffffff', 2, 0.8); yield 4; } }); yield 30;
    yield* say(S, fumi, '老样子。', { shot: false, pose: 'offer', cps: 8 });
    S.shot(ash, 2.9, 0, -6); S.pose(ash, 'cheer'); yield* say(S, ash, '老样子。', { shot: false, pose: 'cheer', cps: 8, hold: 20 });
    yield* S.close(30);
  });

  // =====================================================================================================================
  // THE SKYLIFT: the freight cage climbing into the night (no doors to lock), then Aurelia's station
  const cageSet = () => MV.paintSet({ id: 'cage11', layers: [], ground: 224 });
  const night = (S, k) => { const t0 = S.t; S.addDraw((c, cx, cy, t) => { const u = (t - t0) * (k || 0.25);
    for (let y = 0; y < 300; y += 6) { const q = y / 300; R(c, q < 0.5 ? '#070a1e' : q < 0.8 ? '#0d1430' : '#16204a', -20, y - 20, 520, 6); }
    for (let i = 0; i < 80; i++) { const x = (i * 131) % 480, y = ((i * 71) % 230 + u * 0.15) % 230 + 10; R(c, i % 7 ? '#8fa0d8' : '#ffffff', x, Math.round(y), 1, 1); }
    art.glow(c, 120, 78, 26, '#cfd8ff', 0.35); art.disc(c, '#e8ecff', 120, 78, 9); art.disc(c, '#c8cfee', 123, 76, 2);
    // the dunes far below, silver with moonlight, sinking away as the cage climbs
    const off = Math.min(80, u * 0.3); for (let sx = 0; sx < 480; sx++) { const y = Math.round(196 + off + 8 * Math.sin(sx * 0.02 + 1) + 4 * Math.sin(sx * 0.07)); R(c, '#3a4266', sx, y, 1, 80); R(c, '#9aa4cc', sx, y, 1, 1); }
    // cloud sliding down past the bars
    for (let i = 0; i < 7; i++) { const y = ((u * (1.2 + (i % 3) * 0.4) + i * 50) % 340) - 40, x = (i * 97) % 480 - 60, w = 90 + (i % 4) * 40; c.globalAlpha = 0.45; R(c, '#2a3462', x, Math.round(y), w, 5); R(c, '#4a5690', x + 10, Math.round(y) - 2, w - 30, 2); c.globalAlpha = 1; }
    // the shaft's girders passing down
    for (let k2 = 0; k2 < 3; k2++) { const y = ((u * 3 + k2 * 120) % 360) - 60; R(c, '#141826', -10, Math.round(y), 500, 4); R(c, '#2a3048', -10, Math.round(y), 500, 1); }
  }, -60); };
  const cage = (S, x0, x1, g, o) => { o = o || {}; S.addDraw((c, cx, cy, t) => { const X0 = Math.round(x0 - cx), X1 = Math.round(x1 - cx), Y = Math.round(g - cy), sw = o.still ? 0 : Math.round(Math.sin(t * 0.03));
    R(c, '#1a1c26', X0, Y, X1 - X0, 8); R(c, '#3a3e52', X0, Y, X1 - X0, 1); R(c, '#20232e', X0, Y - 92 + sw, X1 - X0, 5); R(c, '#3a3e52', X0, Y - 92 + sw, X1 - X0, 1);
    R(c, '#12141c', Math.round((x0 + x1) / 2 - cx) - 2, -20, 5, Y - 72 + sw); for (let x = X0; x <= X1; x += 24) R(c, '#262a38', x, Y - 88, 2, 88); }, -2);
    S.addDraw((c, cx, cy) => { const X0 = Math.round(x0 - cx), X1 = Math.round(x1 - cx), Y = Math.round(g - cy); for (let x = X0; x <= X1; x += 48) { R(c, '#2e3244', x, Y - 90, 3, 90); R(c, '#4a5068', x, Y - 90, 1, 90); } R(c, '#2e3244', X0, Y - 30, X1 - X0, 2); }, 2); };

  MV.scene('e11_e1_lift', function* (S) {
    S.open(cageSet(), { fade: 30 }); S.music('muster'); const g = S.set.ground; night(S); cage(S, 30, 450, g);
    const T = [['fenn', 62, -1], ['rook', 100, 1], ['ferra', 138, -1], ['kael', 178, 1], ['sen', 216, 1], ['nami', 254, -1], ['brakk', 296, 1], ['pyra', 334, -1], ['nyra', 376, 1], ['hollis', 414, -1]], H = {};
    T.forEach(t => { H[t[0]] = S.add(t[0], { x: t[1], face: t[2] }); }); S.pose(H.hollis, 'sit'); S.pose(H.brakk, 'kneel'); S.pose(H.fenn, 'lookup'); S.pose(H.sen, 'cross');
    S.camSet(240, 140, 1.05); S.camTo(240, 150, 1.12, 240, 'lin'); S.place('天梯 · 货笼', '没有门可锁'); yield 110;
    // the Sky owes the Surface eleven years of water
    S.frame([H.nyra, H.hollis], { frames: 0, zmax: 2.6, margin: 24 }); drift(S, 1.05, 400);
    yield* say(S, H.hollis, '天空欠地表十一年的水。旱年的什一税。', { shot: false, pose: 'sit', keep: true });
    // on him alone, low, for the count
    S.shot(H.hollis, 3.6, 0, -4); S.pose(H.hollis, 'sit'); S.camTo(S.cam.x, S.cam.y, 3.9, 300, 'lin');
    yield* say(S, H.hollis, '每一年，每一口井，每一个名字，我都记着。', { shot: false, pose: 'sit', keep: true });
    S.shot(H.nyra, 3.0, 0, 6); yield* say(S, H.nyra, '我知道。', { shot: false, cps: 10 });
    S.shot(H.hollis, 3.0, 0, -6); yield* say(S, H.hollis, '你知道？', { shot: false, pose: 'sit', keep: true });
    S.shot(H.nyra, 3.0, 0, 6); yield* say(S, H.nyra, '大比那天你跟他打的时候，把账本落在长凳上。我看了。', { shot: false });
    S.shot(H.hollis, 3.0, 0, -6); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.06, 200, 'lin'); yield 40;
    yield* say(S, H.hollis, '今晚，不算。', { shot: false, pose: 'sit', keep: true, cps: 9, hold: 10 });
    // the cage stops: someone has stopped it
    S.sfx('heavy'); S.shake(6, 20); [H.kael, H.pyra, H.sen, H.nami, H.rook, H.ferra].forEach(a => S.pose(a, 'brace')); yield 40;
    yield* S.close(20);
    // ---- Aurelia's station: wardens in white and gold, staves crossed
    const set = S.open(MV.P('aurelia'), { fade: 20 }); set.dim = 0.6; set.dimCol = '#0a1030'; S.draws.length = 0; S.actors.length = 0; S.music('tension'); const g2 = S.set.ground + 7, F = { y: g2, flat: true };
    cage(S, -60, 70, g2, { still: true }); S.props([['lantern', 150, { col: 'gold', h: 40, z: -1 }], ['lantern', 470, { col: 'gold', h: 40, z: -1 }], ['banner', 282, { col: 'gold', sym: 'sky', h: 80, z: -2 }]]);
    const cap = S.add('cap', { sheet: 'elitegd', x: 300, face: -1, pose: 'guard' }), wd = [336, 368, 400, 432, 464].map((x, i) => S.add('w' + i, { sheet: i % 2 ? 'eliteenf' : 'elitegd', x, face: -1, pose: 'guard', z: i % 2 ? -0.5 : 0 }));
    const K = S.add('kael', Object.assign({ x: 20, face: 1 }, F)), Py = S.add('pyra', Object.assign({ x: -14, face: 1 }, F)), B = S.add('brakk', Object.assign({ x: -50, face: 1 }, F)), Ny = S.add('nyra', Object.assign({ x: 4, face: 1, z: -1 }, F)), Sn = S.add('sen', Object.assign({ x: -30, face: 1, z: -1 }, F)), Nm = S.add('nami', Object.assign({ x: -60, face: 1, z: -1 }, F));
    [Ny, Sn, Nm].forEach(a => { a.y = g2 - 4; });
    S.camSet(300, g2 - 60, 1.6); S.place('奥蕾莉亚站', '天梯中途'); yield 40;
    S.go(K, 236, 1.7, 'run'); S.go(Py, 200, 1.6, 'run'); S.go(B, 140, 1.5, 'walk'); S.go(Ny, 176, 1.5, 'walk'); S.go(Sn, 100, 1.4, 'walk'); S.go(Nm, 66, 1.4, 'walk');
    S.frame([K, cap], { frames: 90, zmax: 2.0, ease: 'io' }); yield* arrive(K); K.face = 1;
    S.shot(cap, 2.7, 0, -10); yield* say(S, cap, '大比已经散场。方舟，不接三层的人。', { name: '卫队长', pose: 'point', shot: false });
    S.frame([K, cap], { frames: 0, zmax: 2.6 }); yield* say(S, K, '散场了？那就算加赛。', { shot: false, pose: 'cross' });
    // the captain looks past him into the cage
    S.shot(cap, 2.9, 0, -14); S.emote(cap, '?', 60); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 150, 'lin');
    yield* say(S, cap, '天空？地表？深线？……一起？', { name: '卫队长', shot: false, cps: 10 });
    S.frame([Py, K, cap], { frames: 0, zmax: 2.4 }); S.aura(Py, '#ff7a2a', 80); S.sfx('charge');
    yield* say(S, Py, '打完招呼了？好。我先热热身。', { shot: false, pose: 'fist', keep: true });
    yield 10; yield* S.close(8);
  });
  // (played: extra time at Aurelia's station, js/story/ch11-stage.js)
  MV.scene('e11_e2_brakk', function* (S) {
    const set = S.open(MV.P('aurelia'), { fade: 10 }); set.dim = 0.6; set.dimCol = '#0a1030'; S.draws.length = 0; S.actors.length = 0; S.music('tension'); const g2 = S.set.ground + 7, F = { y: g2, flat: true };
    cage(S, -60, 70, g2, { still: true }); S.props([['lantern', 150, { col: 'gold', h: 40, z: -1 }], ['lantern', 470, { col: 'gold', h: 40, z: -1 }], ['banner', 282, { col: 'gold', sym: 'sky', h: 80, z: -2 }]]);
    const cap = S.add('cap', { sheet: 'elitegd', x: 300, face: -1, pose: 'guard' }), wd = [336, 368, 400, 432, 464].map((x, i) => S.add('w' + i, { sheet: i % 2 ? 'eliteenf' : 'elitegd', x, face: -1, pose: 'guard', z: i % 2 ? -0.5 : 0 }));
    const K = S.add('kael', Object.assign({ x: 236, face: 1 }, F)), Py = S.add('pyra', Object.assign({ x: 200, face: 1 }, F)), B = S.add('brakk', Object.assign({ x: 140, face: 1 }, F)), Ny = S.add('nyra', Object.assign({ x: 176, face: 1, z: -1 }, F)), Sn = S.add('sen', Object.assign({ x: 100, face: 1, z: -1 }, F)), Nm = S.add('nami', Object.assign({ x: 66, face: 1, z: -1 }, F));
    [Ny, Sn, Nm].forEach(a => { a.y = g2 - 4; });
    S.camSet(300, g2 - 60, 1.6); S.pose(Py, 'fist'); S.pose(K, 'guard'); S.frame([B, Py, K, cap], { frames: 0, zmax: 2.0 }); yield 30;
    // Brakk does not warm up. He walks forward.
    B.z = 0.5; S.go(B, 262, 1.0, 'walk'); S.frame([B, cap], { frames: 60, zmax: 2.2 }); yield* arrive(B); B.face = 1; S.emote(Py, '?', 40);
    // the wardens close ranks: staves down, a step forward each
    S.shot(cap, 3.0, 0, 20); S.pose(cap, 'point'); yield* say(S, cap, '拿下！', { name: '卫队长', shot: false, pose: 'point', keep: true, cps: 10, hold: -20 });
    S.frame([cap].concat(wd), { frames: 0, zmax: 2.0, margin: 20 }); [cap].concat(wd).forEach((w, i) => S.fork(function* () { yield i * 4; S.pose(w, 'a1', 0); S.sfx('swing'); w.x -= 6; fx.dust(w.x, g2, 2, 1); yield 10; S.pose(w, 'guard'); })); yield 40;
    MV.img('/assets/source/ult_brakk.png'); S.cutin('brakk', 70, { side: 'l', art: 'ult_brakk' }); S.sfx('charge'); S.frame([B, cap], { frames: 0, zmax: 2.6 }); S.aura(B, '#c8a05a', 40); yield 40;
    // one fist into the deck: the plates lift in a wave that runs down the line of wardens
    S.pose(B, 'kneeldown'); S.impact(3); S.sfx('explode'); S.shake(12, 50); S.flash('#ffd8a0', 10); fx.debris(B.x + 20, g2, '#c8a05a', 20); fx.dust(B.x, g2, 6, 1); S.camSet(380, g2 - 46, 1.6);
    const wave = { x: B.x + 10 }; S.tween(wave, { x: 500 }, 40, 'lin'); S.addDraw((c, cx, cy) => { if (wave.x >= 499) return; const X = Math.round(wave.x - cx), Y = Math.round(g2 - cy); for (let k = 0; k < 5; k++) R(c, k % 2 ? '#c8a05a' : '#6a5030', X - k * 5, Y - 6 + Math.abs(k - 2) * 2, 4, 6 - Math.abs(k - 2) * 2); }, 0.8);
    S.speed = 0.5; [cap].concat(wd).forEach((w, i) => S.fork(function* () { yield Math.round((w.x - B.x) / 5); w.y = g2 - 14; S.pose(w, 'hurt'); fx.dust(w.x, g2, 3, 1); fx.debris(w.x, g2, '#c8a05a', 4); yield 8; w.y = g2; S.pose(w, 'down'); S.sfx('land'); })); yield 50; S.speed = 1; yield 30;
    S.pose(B, 'rise', 1); yield 14; S.pose(B, 'cross'); S.frame([B, P(380, g2)], { frames: 0, zmax: 2.0 });
    yield* say(S, B, '路，通了。', { shot: false, cps: 8, pose: 'cross', keep: true });
    S.frame([Py, B], { frames: 0, zmax: 2.7 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.04, 160, 'lin'); yield* say(S, Py, '……我还没热完。', { shot: false, pose: 'cross', keep: true, hold: 10 });
    yield* S.close(24);
  });

  // =====================================================================================================================
  // THE ARK from below: a ship the size of a district over Aurelia, its belly lined with lamps; the cable into its keel
  const arkHull = (S, st) => S.addDraw((c, cx, cy, t) => {
    const belly = x => Math.round(94 + 16 * Math.sin(Math.PI * (x + 20) / 520));
    for (let sx = 0; sx < 480; sx++) { const x = sx + cx, b = belly(x) - cy; R(c, '#15132a', sx, -20, 1, b + 20); for (let y = b - 8; y > -20; y -= 11) R(c, '#1f1c3a', sx, y, 1, 1); R(c, '#5a5488', sx, b - 1, 1, 1); R(c, '#2e2a50', sx, b - 2, 1, 1); if (x % 40 < 2) R(c, '#0c0a1a', sx, b - 40, 1, 38);
      if ((x % 13) === 0) for (let k = 0; k < 3; k++) if (((x >> 2) + k * 7) % 5 < 2) R(c, '#c8a060', sx, b - 16 - k * 11, 2, 1); }
    R(c, '#15132a', Math.round(294 - cx), belly(300) - cy, 14, 12); R(c, '#5a5488', Math.round(294 - cx), belly(300) + 11 - cy, 14, 1);
    for (let i = 0; i < 24; i++) { const x = 8 + i * 20, y = belly(x) - 4 - cy, on = x < st.edge; R(c, on ? '#ffd98a' : '#2a2436', x - cx, y, 2, 2); if (on) art.glow(c, x - cx + 1, y + 1, 7, '#ffcf6a', 0.4); }
    // the alarm bell under the bow, its pull-rope
    const bx = 120 - cx + Math.round(Math.sin(t * 0.09) * 2 * st.swing), by = belly(120) - cy; R(c, '#2a2436', 119 - cx, by, 1, 6); R(c, '#b8902e', bx - 3, by + 6, 7, 6); R(c, '#e8c060', bx - 3, by + 6, 7, 1);
    if (!st.cut) LN(c, '#8a7a5a', bx, by + 12, bx + 2, by + 40); else { const k = Math.min(1, st.cutT++ / 30); c.globalAlpha = 1 - k; LN(c, '#8a7a5a', bx, by + 12 + k * 60, bx + 2, by + 40 + k * 70); c.globalAlpha = 1; LN(c, '#8a7a5a', bx, by + 12, bx, by + 18); }
    // the cable down to the world, and the freight cage climbing it
    R(c, '#14121e', Math.round(300 - cx), belly(300) + 12 - cy, 2, 300); const cy2 = Math.round(st.cageY - cy); R(c, '#1a1c26', 294 - cx, cy2, 14, 12); R(c, '#ffcf6a', 297 - cx, cy2 + 3, 8, 6); R(c, '#3a3e52', 294 - cx, cy2, 14, 1);
    if (st.arrow > 0 && st.arrow < 1) { const k = st.arrow, tx = bx + cx + 1, ty = by + cy + 24; for (let j = 0; j < 10; j++) { const q = Math.max(0, k - j * 0.012); R(c, j < 3 ? '#fff3b0' : '#ff8a3a', Math.round(24 + (tx - 24) * q - cx), Math.round(170 + (ty - 170) * q - Math.sin(q * Math.PI) * 30 - cy), 2, 2); } art.glow(c, Math.round(24 + (tx - 24) * k - cx), Math.round(170 + (ty - 170) * k - Math.sin(k * Math.PI) * 30 - cy), 8, '#ff8a3a', 0.6); }
  }, -30);
  // the gate of the Ark: two doors of beaten gold standing open, the guard-posts empty, the lamp burned down
  const GX = 900;
  const gate = (S, g, st) => {
    S.addDraw((c, cx, cy, t) => { const X = Math.round(GX - cx), Y = Math.round(g - cy);
      R(c, '#06050c', X - 30, Y - 104, 60, 104); art.glow(c, X, Y - 40, 30, '#c8a040', 0.08);
      R(c, '#8a6a20', X - 38, Y - 112, 76, 8); R(c, '#e8c060', X - 38, Y - 112, 76, 1); R(c, '#6a5018', X - 38, Y - 104, 8, 104); R(c, '#6a5018', X + 30, Y - 104, 8, 104);
      [-48, 38].forEach(dx => { R(c, '#b8902e', X + dx, Y - 102, 10, 102); R(c, '#e8c060', X + dx, Y - 102, 1, 102); for (let y = 12; y < 100; y += 22) R(c, '#7a5a1a', X + dx, Y - 102 + y, 10, 2); for (let y = 6; y < 100; y += 22) R(c, '#fff0b0', X + dx + 4, Y - 102 + y, 2, 2); });
      // the guard-posts with their lamps: one burned down to a stub and gone out
      [[-96, st.stub], [96, 0]].forEach(([dx, stub]) => { const x = X + dx; R(c, '#14121c', x - 14, Y - 66, 28, 66); R(c, '#2a2638', x - 16, Y - 70, 32, 5); R(c, '#06050a', x - 9, Y - 56, 18, 56);
        R(c, '#3a3446', x + 12, Y - 52, 2, 52); R(c, '#2a2436', x + 10, Y - 58, 6, 6); if (stub) { R(c, '#4a4048', x + 12, Y - 56, 2, 2); c.globalAlpha = 0.4; for (let i = 0; i < 4; i++) R(c, '#8a8090', x + 13 + Math.round(Math.sin(t * 0.05 + i) * 2), Y - 62 - i * 4 - ((t >> 3) % 4), 1, 2); c.globalAlpha = 1; } });
    }, -1.6);
    S.props([['rack', GX - 120, { w: 22, z: -1.2 }], ['rack', GX + 72, { w: 22, z: -1.2 }], ['flag', GX - 150, { col: 'gold', sym: 'sky', h: 90, z: -2 }], ['flag', GX + 150, { col: 'gold', sym: 'sky', h: 90, z: -2 }]]);
  };
  // the iron stair inside the gate: 120 steps (the first of them in sight), rising to the right
  const SX = 1010, STW = 10, STR = 6, STN = 16;
  const onStair = (g, x) => g - Math.max(0, Math.min(STN, (x - SX) / STW)) * STR;
  const stair = (S, g) => S.addDraw((c, cx, cy) => { const X = SX - cx, Y = g - cy;
    for (let i = 0; i < STN; i++) { const x0 = Math.round(X + i * STW), ty = Math.round(Y - (i + 1) * STR); R(c, '#161c2e', x0, ty, STW, Y - ty); R(c, '#2a3350', x0, ty, STW, STR); R(c, '#46547c', x0, ty, STW, 1); R(c, '#0a0e1a', x0, ty, 1, STR); }
    for (let i = 0; i <= STN; i += 2) { const px = Math.round(X + i * STW + 2), py = Math.round(Y - i * STR); R(c, '#3a2a3a', px, py - 24, 1, 24); }
    LN(c, '#8a6a7a', X + 2, Y - 24, X + STN * STW + 2, Y - STN * STR - 24); }, -0.5);
  const arkDeck = (S, b0, b1) => { S.open('spire', { fade: 24 }); S.bounds(b0, b1); const g = S.gy(1000); S.tint('#0a1030', 0.22, 1); return g; };

  MV.scene('e11_f_gate', function* (S) {
    const set = S.open(MV.P('aurelia'), { fade: 30 }); set.dim = 0.72; set.dimCol = '#070b22'; S.music('threat');
    const st = { edge: 520, swing: 1, cut: false, cutT: 0, cageY: 250, arrow: 0 }; arkHull(S, st);
    // the cage climbing the cable into the Ark's keel: the camera rides up with it
    S.camSet(290, 150, 1.5); S.camTo(270, 128, 1.12, 420, 'io'); S.place('哈尔西恩方舟', '奥蕾莉亚上空'); S.tween(st, { cageY: 112 }, 440, 'lin'); yield 50;
    // the lamps on its belly go out, one by one from the stern, the way someone walks down a street pinching wicks
    S.tween(st, { edge: -20 }, 130, 'lin'); S.fork(function* () { for (let i = 0; i < 10; i++) { S.sfx('blip', 200 + i * 10); yield 13; } }); yield 50;
    yield* say(S, 'fenn', '夜巡队。', { cps: 8, hold: 0 });
    // from a tower a mile off a burning arrow, and the bell that was swinging to ring does not ring
    S.sfx('swing'); S.tween(st, { arrow: 1 }, 30, 'lin', () => { st.cut = true; S.sfx('hit'); fx.spark(121, 90, '#ffd24a', 12, 2); }); yield 46; S.tween(st, { swing: 0 }, 50, 'out'); yield 24;
    // ---- the landing: black steel, and the gate
    yield* S.close(16); S.draws.length = 0; S.actors.length = 0;
    const g = arkDeck(S, 600, 1120), F = { y: g, flat: true }, gs = { stub: 1 }; gate(S, g, gs); stair(S, g); cage(S, 560, 660, g, { still: true });
    S.props([['sign', 1000, { text: '引擎室', col: '#5a4418', tc: '#ffe08a', h: 50, z: -1.2 }], ['sign', 1000, { text: '一二〇', col: '#5a4418', tc: '#ffe08a', h: 16, fs: 8, post: false, vert: false, z: -1.1 }], ['hanglight', 760, { top: 170, h: 110, z: -1, cone: false }]]);
    const ids = [['kael', 700], ['nyra', 666], ['fenn', 740], ['rook', 632], ['ferra', 598], ['brakk', 776], ['pyra', 562], ['sen', 616], ['nami', 652], ['hollis', 812]], H = {};
    ids.forEach((t, i) => { H[t[0]] = S.add(t[0], Object.assign({ x: 610 - (i % 3) * 14, face: 1, hidden: true }, F)); }); H.sen.z = H.nami.z = -0.8; H.sen.y = H.nami.y = g - 4;
    S.camSet(640, g - 50, 2.0); S.place('方舟 · 闸门平台', ''); yield 30;
    ids.forEach((t, i) => S.fork(function* () { yield i * 12; H[t[0]].hidden = false; H[t[0]].x = 610; S.go(H[t[0]], t[1], 1.6, 'walk'); }));
    S.camSet(660, g - 40, 2.4); S.camTo(700, g - 40, 2.4, 300, 'lin'); yield 30;
    // the voice from every horn on the hull, as they step out: every word the same distance from the next
    S.music('dread'); S.fork(function* () { yield 40; S.emote(H.kael, '!', 40); S.emote(H.nyra, '!', 40); });
    yield* say(S, 'director', '奥德瑞队长。伊索德女士。你们是这艘船最后的守卫。', { cps: 10, hold: 0 });
    // and the gate he is talking to: open, and nobody in it
    S.camSet(GX, g - 50, 2.1); S.camTo(GX, g - 50, 2.4, 260, 'lin');
    yield* say(S, 'director', '守住门。缆绳上来的，什么都不许过。', { cps: 10, hold: 0 });
    S.frame([H.kael, P(GX, g)], { frames: 60, zmax: 2.0, ease: 'io' }); yield 30;
    // he listened for the breaths; there were none
    S.shot(H.kael, 2.9, 0, 6); yield* say(S, 'kael', '……他一口气都没喘。', { shot: false, cps: 9 });
    { let n = 0; while (ids.some(t => H[t[0]].pose === 'walk') && n++ < 300) yield 1; }
    // fists full of lightning, and nobody to hit
    S.music('silence'); H.kael.face = 1; S.go(H.kael, 846, 1.0, 'walk', 'guard'); S.frame([H.kael, P(GX + 100, g)], { frames: 80, zmax: 1.9, ease: 'io' }); yield* arrive(H.kael); S.pose(H.kael, 'guard');
    handStorm(S, H.kael, 420); S.fork(function* () { for (let i = 0; i < 6; i++) { S.sfx('zap'); yield 60; } });
    S.camSet(GX, g - 54, 1.55); S.camTo(GX - 20, g - 50, 1.8, 420, 'lin'); yield 60; yield* MV.ep11.empty(S, H.kael); yield 60;
    S.shot(H.kael, 4.0, 0, 4); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 200, 'lin'); S.emote(H.kael, '?', 60); yield 120;
    // the wolf guy reads the floor
    S.music('tension'); S.go(H.fenn, 870, 1.0, 'walk', 'kneel'); S.frame([H.fenn, H.kael], { frames: 40, zmax: 2.6 }); yield* arrive(H.fenn); S.pose(H.fenn, 'kneel'); yield 30;
    yield* say(S, 'fenn', '走了。一个钟头。往下走的，不是往上。', { shot: false, pose: 'kneel', keep: true });
    S.pose(H.fenn, 'idle'); S.shot(H.rook, 2.8, 0, 6); yield* say(S, 'rook', '要么这是大好事，要么是大大的坏事。我们想投个票。', { shot: false });
    S.pose(H.kael, 'idle');
    // the stair: one hundred and twenty steps; Hollis takes a small grey stone from his sash
    H.hollis.z = -0.5; H.hollis.y = g - 3; S.go(H.hollis, 972, 1.2, 'walk'); H.kael.face = 1; S.go(H.kael, 934, 1.0, 'walk'); S.frame([H.hollis, P(1060, g)], { frames: 120, zmax: 2.0, ease: 'io' }); yield* arrive(H.hollis); yield* arrive(H.kael); H.hollis.face = -1; H.hollis.z = 0; H.hollis.y = g; H.kael.face = 1;
    S.frame([H.kael, H.hollis], { frames: 0, zmax: 2.7, margin: 26 }); drift(S, 1.05, 400); fx.spark(H.hollis.x - 8, g - 22, '#c8c0b0', 4, 0.6);
    yield* say(S, 'hollis', '楼梯我守。一百二十级，我一级一级数。谁从后面上来，我都知道。', { shot: false, pose: 'talk2' });
    S.shot(H.kael, 3.0, 0, -8); yield* say(S, 'kael', '数完了，上来喝一杯。', { shot: false, pose: 'talk' });
    S.shot(H.hollis, 3.0, 0, 8); yield* say(S, 'hollis', '账我记着。酒，你请。', { shot: false, pose: 'cross', keep: true, hold: 10 });
    yield* S.close(24);
  });

  // =====================================================================================================================
  // THE ROUND DOOR at the top of the stair: barred from inside, until it is opened from inside
  const RX = 2100;
  const roundDoor = (S, g, st) => S.addDraw((c, cx, cy, t) => { const X = Math.round(RX - cx), Y = Math.round(g - cy), cyy = Y - 42, r = 36;
    R(c, '#0a0a12', X - r - 8, Y - 90, (r + 8) * 2, 90); art.disc(c, '#3a3650', X, cyy, r + 3); art.disc(c, '#06050a', X, cyy, r);
    if (st.open > 0) { const o = st.open; art.disc(c, '#140f0a', X, cyy, r - 1); art.disc(c, '#2e2416', X, cyy, Math.max(1, Math.round((r - 6) * o))); art.disc(c, '#46381f', X, cyy, Math.max(1, Math.round((r - 14) * o))); art.disc(c, '#6a5530', X, cyy, Math.max(1, Math.round((r - 24) * o))); art.glow(c, X, cyy, 24, '#ffd98a', 0.12 * o); }
    const w = 1 - 0.86 * st.open, dx = Math.round(st.open * (r - 4));
    for (let yy = -r; yy <= r; yy++) { const hw = Math.round(Math.sqrt(r * r - yy * yy) * w); R(c, '#2a2636', X + dx - hw, cyy + yy, hw * 2 + 1, 1); R(c, '#4a4660', X + dx - hw, cyy + yy, 1, 1); if (Math.abs(yy) > r - 3) R(c, '#5a5674', X + dx - hw, cyy + yy, hw * 2 + 1, 1); }
    if (st.open < 0.3) { for (let i = 0; i < 12; i++) { const a = i * 0.5236; R(c, '#9a94b4', X + Math.round(Math.cos(a) * (r - 5)), cyy + Math.round(Math.sin(a) * (r - 5)), 2, 2); }
      art.disc(c, '#3a3650', X, cyy, 13); for (let i = 0; i < 6; i++) { const a = st.rot + i * 1.047; LN(c, '#c8c0dc', X, cyy, X + Math.round(Math.cos(a) * 12), cyy + Math.round(Math.sin(a) * 12)); } art.disc(c, '#e8e0f8', X, cyy, 3);
      if (st.bar) { R(c, '#3a3446', X - r - 6, cyy - 3, 2 * r + 12, 6); R(c, '#6a6488', X - r - 6, cyy - 3, 2 * r + 12, 1); } }
  }, -1.4);

  MV.scene('e11_g_door', function* (S) {
    const g = arkDeck(S, 1800, 2300), F = { y: g, flat: true }, st = { open: 0, rot: 0, bar: 1, th: 0 }; S.music('tension'); roundDoor(S, g, st);
    S.props([['pipe', 1900, { w: 140, h: 70, r: 4, valve: 40, z: -1.6, col: 'steel' }], ['hanglight', 2040, { top: 170, h: 120, z: -1, cone: false }], ['hanglight', 2190, { top: 170, h: 120, z: -1, cone: false, flicker: true }], ['crate', 1850, { n: 2, z: -1, mark: 'H' }], ['vent', 2240, { w: 16, z: -1 }]]);
    // Pell's threads run alongside the Subjects like handrails
    S.addDraw((c, cx, cy, t) => { if (st.th <= 0) return; c.globalAlpha = st.th * (0.6 + 0.2 * Math.sin(t * 0.12)); LN(c, '#ff8ad0', Math.round(RX - 30 - cx), Math.round(g - 30 - cy), Math.round(1880 - cx), Math.round(g - 32 - cy)); LN(c, '#ff8ad0', Math.round(RX - 30 - cx), Math.round(g - 46 - cy), Math.round(1880 - cx), Math.round(g - 48 - cy)); c.globalAlpha = 1; }, -0.8);
    const ids = [['brakk', 2054], ['ferra', 2020], ['kael', 1986], ['nyra', 1952], ['pyra', 1918], ['sen', 1884], ['nami', 1850], ['fenn', 1816], ['rook', 1782]], H = {};
    ids.forEach((t, i) => { H[t[0]] = S.add(t[0], Object.assign({ x: 1740 - i * 30, face: 1 }, F)); });
    S.camSet(RX - 20, g - 50, 2.0); S.camTo(RX - 20, g - 50, 2.1, 200, 'lin'); yield 30;
    ids.forEach((t, i) => S.fork(function* () { yield i * 5; S.go(H[t[0]], t[1], 1.8, 'run'); }));
    yield 80; S.frame([H.brakk, P(RX, g)], { frames: 30, zmax: 2.4 }); yield* arrive(H.brakk);
    // Brakk tries; Ferra puts both gauntlets on it
    S.pose(H.brakk, 'brace'); H.brakk.tremble = 1; S.sfx('heavy'); S.shake(2, 30); yield 44; H.brakk.tremble = 0; S.pose(H.brakk, 'idle');
    H.brakk.z = -0.5; S.go(H.brakk, 2140, 0.8, 'walk'); yield 10; S.go(H.ferra, 2058, 1.0, 'walk', 'brace'); yield* arrive(H.ferra); S.pose(H.ferra, 'brace'); H.ferra.tremble = 1; S.shot(H.ferra, 2.8, 0, 10); S.sfx('zap'); fx.spark(RX - 10, g - 42, '#ff7a5a', 8, 2); yield 40; H.ferra.tremble = 0;
    yield* say(S, 'ferra', '里面闩上了。门闩比我胳膊还粗。', { shot: false, pose: 'cross' });
    // then the wheel turns on its own, from the other side
    S.camSet(RX, g - 44, 2.8); S.sfx('heavy'); S.tween(st, { rot: 6.28 }, 90, 'io'); S.shake(2, 90); [H.ferra, H.brakk, H.kael].forEach(a => S.emote(a, '!', 40)); yield 84;
    S.sfx('swing'); st.bar = 0; S.shake(4, 12); yield 20; S.tween(st, { open: 1 }, 50, 'out'); S.sfx('awaken'); S.go(H.ferra, 2008, 1.2, 'walk'); yield 50;
    // Aldric in it, greatsword on his shoulder; Isolde behind him with the falcon on her glove
    const A = S.add('aldric', { x: RX, face: -1, alpha: 0 }), I = S.add('isolde', { x: RX + 4, face: -1, alpha: 0, z: -0.5 });
    S.tween(A, { alpha: 1 }, 20, 'lin'); yield 10; S.go(A, 2062, 0.6, 'walk'); yield 20; S.tween(I, { alpha: 1 }, 20, 'lin'); S.go(I, 2100, 0.6, 'walk');
    S.frame([H.kael, A], { frames: 60, zmax: 2.2 }); yield* arrive(A); A.face = -1;
    // and up the corridor, the Subjects: pale tank-shifts, barefoot, Pell's threads alongside them
    S.tween(st, { th: 1 }, 40, 'lin'); const subs = [0, 1, 2, 3, 4].map(i => S.add('s' + i, { sheet: 'kid', x: RX, y: g - 3, flat: true, z: -0.8, face: -1, alpha: 0, scale: [1, 0.9, 1.05, 0.95, 1][i] }));
    subs.forEach((s, i) => S.fork(function* () { yield i * 34; S.tween(s, { alpha: 1 }, 16, 'lin'); yield* S.walk(s, i === 0 ? 1990 : 1700, i === 0 ? 0.6 : 0.7, 'walk'); if (i === 0) { s.face = -1; S.pose(s, 'lookup'); } else s.hidden = true; }));
    S.camSet(2030, g - 46, 2.2); S.camTo(2000, g - 44, 2.4, 200, 'lin'); yield 130;
    // at their head a girl with frost still in her hair looks at the lightning in his hands, and is not afraid of it
    H.kael.face = 1; handStorm(S, H.kael, 160); S.frame([H.kael, subs[0]], { frames: 0, zmax: 3.0, margin: 18 }); yield 60; S.pose(subs[0], 'idle'); subs[0].face = -1; yield 16;
    S.fork(function* () { yield* S.walk(subs[0], 1700, 0.7, 'walk'); subs[0].hidden = true; });
    S.frame([H.kael, A], { frames: 0, zmax: 2.4, margin: 26 }); drift(S, 1.05, 500); S.music('resolve');
    yield* say(S, A, '实验体。九十个罐，醒了四十一个。下层空了。', { shot: false });
    fc(S, A, -6, 4.8); drift(S, 1.04, 300); yield* say(S, A, '我的岗位是方舟之门。我决定了：哪里需要守，哪里就是方舟之门。', { shot: false });
    S.go(I, 2024, 0.6, 'walk'); yield* arrive(I); I.face = -1; fc(S, I, -6, 5.0); drift(S, 1.04, 300);
    yield* say(S, I, '那天在深线，我的冰离你的喉咙，只差一寸。', { shot: false });
    fc(S, H.kael, 6, 5.0); S.pose(H.kael, 'talk');
    yield* say(S, H.kael, '一寸够宽了。深线人，住得比这还挤。', { shot: false }); S.pose(H.kael, 'idle');
    fc(S, A, -6, 5.2); yield* say(S, A, '决赛那一下，我还记着。', { shot: false });
    // the wheel of the round door he opened from inside, still turning: push in on it
    S.camSet(RX, g - 42, 3.2); S.camTo(RX, g - 42, 4.4, 200, 'io'); S.tween(st, { rot: st.rot + 3.14 }, 200, 'io');
    yield* say(S, A, '今晚，让它落在该落的地方。', { shot: false, cps: 10 });
    fc(S, H.kael, 8, 4.8); yield* MV.ep11.road(S, H.kael); S.pose(H.kael, 'charge'); handStorm(S, H.kael, 90); S.sfx('zap'); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 140, 'lin');
    yield* say(S, H.kael, '放心。它认得路。', { shot: false, cps: 11, hold: 10 }); S.pose(H.kael, 'idle');
    yield* S.close(20);
  });

  // =====================================================================================================================
  // THE ENGINE ROOM: the bottom of the ship, opened. The Gate Ring (the wheel on the backdrop) is the door; st.a: light in
  // the hub; st.rays: spokes of light; st.beam: a shaft down to the floor at world x = foot; st.spin: how fast the spokes turn;
  // st.cold: frost creeping round its rim.
  const hubLight = (S, st, foot, g) => S.addDraw((c, cx, cy, t) => {
    st.ang = (st.ang || 0) + 0.012 * (st.spin == null ? 1 : st.spin);
    const hx = Math.round(300 - 0.25 * cx), hy = 105 - Math.round(30 * clamp01(cy / 98)), cool = clamp01(st.cold || 0);
    if (cool > 0) { c.globalAlpha = cool * 0.8; for (let i = 0; i < 60; i++) { const an = i * 0.1047 + st.ang * 0.2, rr = 40 + (i % 3); R(c, i % 2 ? '#ffffff' : '#cfeaff', hx + Math.round(Math.cos(an) * rr), hy + Math.round(Math.sin(an) * rr), 2, 1); } c.globalAlpha = 1; }
    if (st.a <= 0.01 && st.beam <= 0.01) return;
    const p = 0.92 + 0.08 * Math.sin(t * 0.11), a = clamp01(st.a) * p;
    art.glow(c, hx, hy, 48 + 44 * a, VIO, 0.55 * a);
    if (st.rays > 0.01) { c.globalAlpha = 0.55 * clamp01(st.rays); for (let i = 0; i < 12; i++) { const an = st.ang + i * 0.5236, r0 = 36, r1 = 40 + 96 * st.rays; LN(c, i % 2 ? '#e8d8ff' : VIO, hx + Math.cos(an) * r0, hy + Math.sin(an) * r0, hx + Math.cos(an) * r1, hy + Math.sin(an) * r1); } }
    c.globalAlpha = a; art.disc(c, VIO, hx, hy, 34); art.disc(c, '#e8d8ff', hx, hy, 30); c.globalAlpha = a * a; art.disc(c, '#ffffff', hx, hy, 23 + Math.round(1.5 * Math.sin(t * 0.2))); c.globalAlpha = 1;
    if (st.beam > 0.01) {
      const bx = (st.foot || foot) - cx, by = g - cy, b = clamp01(st.beam);
      [[1, VIO, 0.26], [0.62, '#e8d8ff', 0.36], [0.28, '#ffffff', 0.55]].forEach(l => { c.globalAlpha = l[2] * b * p; c.fillStyle = l[1]; c.beginPath(); c.moveTo(hx - 15 * l[0], hy); c.lineTo(hx + 15 * l[0], hy); c.lineTo(bx + 25 * b * l[0], by); c.lineTo(bx - 25 * b * l[0], by); c.closePath(); c.fill(); });
      c.globalAlpha = 1; art.glow(c, bx, by - 6, 26, '#e8d8ff', 0.35 * b);
    }
  }, -3);

  // The sky tears open: the painting at a third of the game's resolution, snapped to a small violet-and-ember palette with an
  // ordered dither, behind the Crater's dark rim with the three layers' banners still planted on it.
  function* tearSky(S, n, o) {
    o = o || {}; const im = MV.img(MV.srcOf('crater_tear')), st = { a: 0, t: 0, p: o.wait ? 0 : 1 }, z0 = o.z0 || 1.16, z1 = o.z1 || 1.24, F = o.fx || {};
    const LW = 160, LH = 90, lo = document.createElement('canvas'); lo.width = LW; lo.height = LH; const lc = lo.getContext('2d');
    const ridge = []; for (let x = 0; x < LW + 8; x++) ridge.push(Math.round(9 + 3 * Math.sin(x * 0.13 + 1) + 1.6 * Math.sin(x * 0.46) + (x % 15 < 3 ? 2 : 0) + (x % 27 < 2 ? -1 : 0)));
    const FLAGS = [[30, '#3b66ad'], [80, '#8a7426'], [128, '#2c7f8c']];
    const PAL = ['#07040e', '#160b28', '#2a1546', '#43226a', '#613592', '#8650b8', '#ae7ddc', '#d4b4f2', '#f4ecff', '#4a2234', '#9a4436', '#e07a3a', '#ffc070'].map(h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
    const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 24);
    const snap = () => { try { const d = lc.getImageData(0, 0, LW, LH), q = d.data; for (let i = 0, p = 0; i < q.length; i += 4, p++) { const x = p % LW, y = (p / LW) | 0, b = BAY[(y & 3) * 4 + (x & 3)], r = q[i] + b, g = q[i + 1] + b, bl = q[i + 2] + b; let best = 0, bd = 1e9; for (let k = 0; k < PAL.length; k++) { const c = PAL[k], dd = (r - c[0]) * (r - c[0]) * 0.8 + (g - c[1]) * (g - c[1]) + (bl - c[2]) * (bl - c[2]) * 0.7; if (dd < bd) { bd = dd; best = k; } } q[i] = PAL[best][0]; q[i + 1] = PAL[best][1]; q[i + 2] = PAL[best][2]; } lc.putImageData(d, 0, 0); } catch (e) { } };
    const rim = (t, dx) => {
      for (let x = 0; x < LW; x++) { const h = ridge[x + dx], y = LH - 8 - h; lc.fillStyle = '#0c0616'; lc.fillRect(x, y, 1, h + 8); lc.fillStyle = '#4a2c7a'; lc.fillRect(x, y, 1, 1); if (x % 3 === 0) { lc.fillStyle = '#1c1030'; lc.fillRect(x, y + 2 + (x % 4), 1, 1); } }
      FLAGS.forEach((b, i) => { const x = b[0] - dx, y = LH - 8 - ridge[b[0]], w = (Math.floor(t / 14) + i) % 2; lc.fillStyle = '#0c0616'; lc.fillRect(x, y - 12, 1, 13); lc.fillStyle = b[1]; lc.fillRect(x + 1, y - 12 + w, 2, 3); lc.fillRect(x + 3, y - 11 - w, 2, 3); });
    };
    // the last shot's subject (o.fx.lamp / eyes / hand, 0..1): the Ark far off as one lit lantern under the tear; in the tear a
    // tall dark shape opens two pale eyes; then a hand comes down out of it and closes on the lantern, and the light goes out
    const figs = t => {
      const LX = 62, LY = 54, lit = clamp01(F.lamp), E = clamp01(F.eyes || 0), Hn = clamp01(F.hand || 0), px = (x, y, w, h, col, a) => { lc.globalAlpha = a == null ? 1 : a; lc.fillStyle = col; lc.fillRect(Math.round(x), Math.round(y), w, h); };
      px(LX - 7, LY + 1, 14, 2, '#0c0616'); px(LX - 5, LY + 3, 10, 1, '#0c0616'); px(LX - 1, LY - 6, 1, 7, '#0c0616'); px(LX - 6, LY, 12, 1, '#2a1546');
      if (lit > 0.02) { const fl = lit * (0.85 + 0.15 * Math.sin(t * 0.3)); [[6, 0.12], [4, 0.22], [2, 0.5]].forEach(q => px(LX - q[0], LY - 2 - q[0], q[0] * 2, q[0] * 2, '#ffc070', q[1] * fl)); px(LX - 1, LY - 3, 2, 2, '#fff0c0', fl); }
      if (E > 0.01) { const HX = 100, HY = 18;
        // a crown of three points, a hooded head, a neck, shoulders that slope away and fade into the light of the tear
        [-3, 0, 3].forEach((d, i) => { px(HX + d - (i === 1 ? 0 : 0), HY - 9 + (i === 1 ? -1 : 0), 1, 3 + (i === 1 ? 1 : 0), '#07040e', E); });
        [2, 3, 3, 4, 4, 4, 4, 3, 3, 2].forEach((w, r) => px(HX - w, HY - 6 + r, w * 2, 1, '#07040e', E * 0.95));
        for (let r = 0; r < 16; r++) { const w = Math.min(14, 4 + Math.round(r * 1.4)); px(HX - w, HY + 4 + r, w * 2, 1, '#07040e', E * Math.max(0.15, 0.9 - r * 0.05)); }
        const blink = (t % 160) < 6 ? 0 : 1; if (blink) { px(HX - 2, HY - 2, 1, 1, '#f4ecff', E); px(HX + 1, HY - 2, 1, 1, '#f4ecff', E); px(HX - 3, HY - 2, 1, 1, '#ae7ddc', E * 0.5); px(HX + 2, HY - 2, 1, 1, '#ae7ddc', E * 0.5); } }
      if (Hn > 0.01) { const k = Hn * Hn * (3 - 2 * Hn), sx = 96, sy = 30, hx = sx + (LX + 3 - sx) * k, hy = sy + (LY - 6 - sy) * k, n = 24;
        for (let i = 0; i <= n; i++) { const u = i / n, x = sx + (hx - sx) * u, y = sy + (hy - sy) * u - Math.sin(u * Math.PI) * 6; px(x - 1, y - 1, 3, 3, '#07040e', 0.95); }
        const close = clamp01((Hn - 0.8) / 0.2), spread = Math.round(4 - 3 * close); px(hx - 3, hy - 2, 6, 4, '#07040e');
        for (let f = 0; f < 4; f++) { const fx0 = hx - 3 + f * 2 - (f - 1.5) * (spread - 1) * 0.6; px(fx0, hy + 2, 1, 2 + spread, '#07040e'); }
        px(hx + 3, hy - 1, 1, 3 + spread, '#07040e'); }
      lc.globalAlpha = 1;
    };
    const f = c => {
      st.t++; if (!im.complete || !im.naturalWidth) return;
      const z = z0 + (z1 - z0) * Math.min(1, st.t / n), w = im.naturalWidth / z, h = im.naturalHeight / z, sh = F.sh > 0.3 ? F.sh : 0; if (sh) F.sh *= 0.9;
      const px = Math.max(0, Math.min(im.naturalWidth - w, (im.naturalWidth - w) * (o.px == null ? 0.5 : o.px) + (Math.random() * 2 - 1) * sh)), py = Math.max(0, Math.min((im.naturalHeight - h) * 0.4, (im.naturalHeight - h) * (o.py == null ? 0.15 : o.py) + (Math.random() * 2 - 1) * sh));
      lc.imageSmoothingEnabled = true; lc.globalAlpha = 1; lc.drawImage(im, px, py, w, h, 0, 0, LW, LH);
      if (st.p < 1) { lc.globalAlpha = 0.55 * (1 - st.p); lc.fillStyle = '#0d0720'; lc.fillRect(0, 0, LW, LH); lc.globalAlpha = 1; }
      snap(); rim(st.t, Math.min(5, Math.floor(st.t / 80))); if (F.lamp != null) figs(st.t);
      c.save(); c.globalAlpha = clamp01(st.a); c.imageSmoothingEnabled = false; c.drawImage(lo, 0, 0, LW, LH, 0, 0, OW, OH); c.restore();
    };
    S.overs.push(f); S.tween(st, { a: 1 }, o.fin || 20, 'lin');
    let used = 0; if (o.wait) { used = o.wait; yield used; S.tween(st, { p: 1 }, 14, 'out'); }
    if (o.hold) { while (!o.hold.done) yield 1; } else yield Math.max(1, n - used - (o.fout || 26)); S.tween(st, { a: 0 }, o.fout || 26, 'lin'); yield (o.fout || 26); S.overs.splice(S.overs.indexOf(f), 1);
  }

  // the Engine room: pipes and valves round the ring, a brass rail, the lock plate (crown over the closed eye) by the rail
  const LOCKX = 606;
  const dressCore = (S, g, o) => { o = o || {};
    S.addDraw((c, cx, cy, t) => { const X = Math.round(LOCKX - cx), Y = Math.round(g - cy);
      for (let sx = 0; sx < 480; sx++) { const x = sx + cx; if (x % 6 === 0) R(c, '#b8902e', sx, Y - 18, 1, 18); } R(c, '#e8c060', 0, Y - 18, 480, 1); R(c, '#8a6a20', 0, Y - 12, 480, 1);
      R(c, '#14121c', X - 7, Y - 20, 14, 13); R(c, '#4a4460', X - 7, Y - 20, 14, 1); R(c, '#8a7a4a', X - 3, Y - 17, 7, 3); [-2, 0, 2].forEach(d => R(c, '#c8b070', X + d, Y - 18, 1, 1)); R(c, '#5a5470', X - 2, Y - 12, 5, 1);
      if (o.st && o.st.lock > 0) { art.glow(c, X, Y - 14, 20 + 30 * o.st.lock, '#ffffff', 0.6 * o.st.lock); R(c, '#3aff9a', X - 2, Y - 16, 5, 3); }
      if (o.st && o.st.seal) { const sx = Math.round(o.st.sealX - cx); R(c, '#2a8a5a', sx - 2, Y - 3, 5, 3); R(c, '#7fffc0', sx - 2, Y - 3, 5, 1); art.glow(c, sx, Y - 2, 6, '#3aff9a', 0.3); } }, -0.7);
    return S.props([
      ['pipe', 300, { vert: true, h: 90, z: -1.5, steam: true }], ['pipe', 870, { vert: true, h: 90, z: -1.5 }],
      ['valve', 330, { z: -1 }], ['valve', 846, { z: -1 }], ['vent', 760, { z: -1, burst: true }], ['vent', 380, { z: -1 }],
      ['cable', 286, { w: 130, h: 150, h2: 176, n: 2, sag: 14, z: -2.5 }], ['cable', 790, { w: 110, h: 176, h2: 150, n: 2, sag: 12, z: -2.5 }],
      ['crate', 812, { n: 2, z: -1 }], ['barrel', 232, { col: 'steel', z: 1 }]
    ]);
  };
  // where everyone stands in the Engine room (second number 1 = a step further back)
  const LAY = { kael: [592, 0], nyra: [556, 0], isolde: [522, 1], aldric: [488, 0], sen: [454, 1], ferra: [420, 0], rook: [386, 1], fenn: [352, 0], brakk: [708, 0], pyra: [744, 1], nami: [778, 0] };
  const cast = (S, g, poseOf) => { const H = {}; Object.keys(LAY).forEach(id => { const l = LAY[id]; H[id] = S.add(id, Object.assign({ x: l[0], face: l[0] < 650 ? 1 : -1, pose: (poseOf && poseOf[id]) || 'guard' }, l[1] ? { y: g - 5, flat: true, z: -1 } : {})); }); return H; };

  // ---- the Engine room: the man at the rail counts them
  MV.scene('e11_h_core', function* (S) {
    S.open('enginecore', { fade: 14 }); S.bounds(286, 888); S.music('dread'); const g = S.gy(500), cs = { seal: 0, sealX: 640, lock: 0 }; dressCore(S, g, { st: cs });
    const door = { a: 0.12, rays: 0, beam: 0, cold: 0.7, spin: 0.4 }; hubLight(S, door, 660, g);
    const dir = S.add('director', { sheet: 'director', x: 660, face: 1, pose: 'lookup' });
    const H = cast(S, g, { kael: 'idle' }), order = Object.keys(LAY).sort((a, b) => LAY[b][0] - LAY[a][0]);
    order.forEach((id, i) => { const a = H[id]; a.x = 250 - i * 30; a.face = 1; S.pose(a, 'idle'); a.flat = true; a.y = g - (i % 2 ? 5 : 0); a.z = i % 2 ? -1 : 0; });
    S.camSet(620, 105, 1.4); S.camTo(620, 105, 1.46, 120, 'lin'); S.place('方舟 · 引擎室', '门环'); yield 70;
    // they run in along the back of the room (the far ones first), each to their place
    order.forEach((id, i) => S.fork(function* () { yield i * 4; S.go(H[id], LAY[id][0], 2.2, 'run'); }));
    follow(S, [H.kael, H.fenn], 130, 1.6); yield 130; { let n = 0; while (order.some(id => H[id].pose === 'run') && n++ < 300) yield 1; }
    order.forEach(id => { const a = H[id]; a.face = a.x < 650 ? 1 : -1; if (LAY[id][1] === 0) { a.flat = false; a.z = 0; a.y = g; } else { a.y = g - 5; a.z = -1; } S.pose(a, 'guard'); }); S.pose(H.kael, 'idle');
    // he counts them without turning round
    S.frame([H.kael, dir], { frames: 30, zmax: 2.2 }); yield 30;
    S.fork(function* () { for (let i = 0; i < 8; i++) { S.pose(dir, 'talk', i % 3); dir.hop = 2; S.sfx('blip', 480 + i * 40); yield 8; } S.pose(dir, 'think'); }); yield 66;
    yield* say(S, 'director', '三层之约的九位勇士。我数到八个。', { shot: false, still: true, cps: 10 });
    S.shot(H.kael, 2.8, 0, 12); yield* say(S, 'kael', '少一个。他守楼梯。他数台阶，比你数人准。', { pose: 'cross', shot: false });
    // he turns: the face from the tank, not a line different, except that the eyes are open
    dir.face = -1; S.pose(dir, 'idle'); S.shot(dir, 3.8, 0, -4); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.04, 120, 'lin'); S.sfx('swing'); yield 30;
    S.fork(function* () { yield* upTo(S, MV.tr('按')); tally(S, dir, 3, 20, 'talk2'); });
    yield* say(S, 'director', '按我的账，今晚你们该在彼此的城门底下流血。记了账，算了成本。', { shot: false, pose: 'talk2', keep: true });
    S.shot(H.nyra, 3.4, 0, -10); yield* say(S, 'nyra', '你的账，唱错了一个音。', { pose: 'cross', shot: false, cps: 11 });
    S.shot(dir, 2.6, 0, -12); drift(S, 1.04, 400);
    yield* say(S, 'director', '塞尔总监十年前死在九号冷库，手里攥着他自己印章的一角。这张脸，我穿了十年。比他穿得好。', { shot: false, still: true });
    S.shot(dir, 'xclose', 0, -4); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.04, 200, 'lin');
    yield* say(S, 'director', '他会犹豫。他每道命令之前，都要吸一口气。', { shot: false, still: true });
    yield* say(S, 'director', '……我从来不用。', { shot: false, still: true, cps: 8, hold: 10 });
    // then the face comes apart, the way a ledger opens along its spine; the seal falls from it to the deck
    S.camSet(640, 250, 1.3); S.tween(S.cam, { z: 1.36 }, 300, 'lin');
    S.sfx('awaken'); S.tween(door, { a: 1, rays: 1, beam: 1 }, 50, 'out'); S.tint('#b48cff', 0.14, 60); S.shake(3, 60); dir.glow = '#e8d8ff'; S.pose(dir, 'lookup'); order.forEach(id => S.pose(H[id], 'brace')); yield 44;
    S.pose(dir, 'armsup'); dir.shadow = false; S.tween(dir, { y: g - 92 }, 120, 'in'); yield 60; cs.seal = 1; S.sfx('land'); S.pose(H.kael, 'shock'); S.emote(H.kael, '!', 50); yield 30; S.tween(dir, { alpha: 0 }, 30, 'lin'); yield 36;
    S.music('hit'); S.flash('#fff', 46); S.shake(9, 50); S.sfx('explode'); S.impact(3); S.remove(dir);
    const conv = S.add('convergence', { x: 660, y: g - 96, flat: true, face: -1, glow: VIO, pose: 'jump', shadow: false });
    S.camSet(660, 262, 1.2); S.tween(S.cam, { z: 1.26 }, 200, 'lin'); S.tween(door, { rays: 0.4 }, 60, 'lin'); yield 44;
    S.tween(conv, { y: g }, 50, 'in'); yield 50; conv.flat = false; conv.shadow = true; S.pose(conv, 'idle'); S.blast(660, g - 6, VIO, 90, true); fx.dust(660, g, 4, 1); fx.dust(660, g, 4, -1); S.sfx('land');
    S.tween(door, { beam: 0, a: 0.3, rays: 0 }, 70, 'lin'); S.tint('#b48cff', 0.08, 40); order.forEach(id => S.pose(H[id], 'guard')); yield 56;
    S.shot(conv, 2.4, 0, -10); drift(S, 1.04, 300);
    yield* say(S, 'convergence', '君主维尔有他的战士。我排第二。他的右手——', { pose: 'cast', shot: false, keep: true });
    S.shot(conv, 'xclose', 0, -4); yield* say(S, 'convergence', '交汇。', { shot: false, still: true, cps: 6, hold: 24 });
    S.frame([H.brakk, H.pyra], { frames: 0, zmax: 2.4 }); S.emote(H.pyra, 'anger', 50); S.aura(H.pyra, '#ffffff', 50);
    yield* say(S, 'pyra', '右手？那就剁了。', { pose: 'fist', shot: false, cps: 14 });
    S.shot(conv, 2.4, 0, -14); drift(S, 1.05, 500); S.pose(conv, 'idle');
    S.fork(function* () { yield* upTo(S, MV.tr('卖')); tally(S, conv, 2, 14, 'idle'); });
    yield* say(S, 'convergence', '在卡恩，我是掌账人。赢不了的世界是一笔债，要趁还值钱的时候卖。我卖了。', { shot: false, still: true });
    S.fork(function* () { yield* upTo(S, MV.tr('如今')); S.pose(conv, 'cast'); conv.hop = 4; S.sfx('charge'); });
    yield* say(S, 'convergence', '我曾是个记账的人。如今，我就是总和。', { pose: 'cheer', shot: false, cps: 12 });
    S.pose(conv, 'idle');
    // Kael and the sum
    S.go(H.kael, 600, 0.9, 'walk', 'guard'); S.frame([H.kael, conv], { frames: 50, zmax: 2.4, margin: 30 }); yield 60; H.kael.face = 1;
    S.shot(conv, 2.6, 0, -12); drift(S, 1.05, 200); yield* say(S, 'convergence', '你？你只是我账上的燃料。', { pose: 'cast', shot: false, cps: 12 });
    S.frame([H.kael, conv], { frames: 0, zmax: 2.6, margin: 24 }); S.pose(H.kael, 'charge'); S.aura(H.kael, GOLD, 30); S.pose(conv, 'guard'); S.sfx('charge'); yield 34;
    S.flash('#fff', 8); yield 8;
  });

  // one 100 px stretch of the Engine room's plumbing in the duel (zone pixels; Y = the floor's top)
  const coreSeg = (c, d, cx, cy, fy) => {
    const X = Math.round(d.x - 50 - cx), Y = Math.round(fy - cy), t = SW.frame || 0, rect = (col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
    if (!d.front) {
      rect('#24203a', X, Y - 60, 100, 4); rect('#4a4470', X, Y - 60, 100, 1);
      rect('#2e2a48', X, Y - 40, 100, 8); rect('#5e5690', X, Y - 40, 100, 1); rect('#423c66', X, Y - 39, 100, 2); rect('#16131f', X, Y - 33, 100, 1);
      for (let k = 0; k < 100; k += 50) { rect('#4e4878', X + k + 8, Y - 43, 4, 14); rect('#7a72a8', X + k + 8, Y - 43, 1, 14); }
      rect('#2a2642', X + 70, Y - 32, 6, 32); rect('#4e4878', X + 70, Y - 32, 1, 32); rect('#4e4878', X + 67, Y - 4, 12, 4);
      if (d.i % 2) { const vx = X + 36, vy = Y - 47; c.fillStyle = '#8a3a3a'; for (let a = 0; a < 16; a++) { const an = a * 0.3927 + t * 0.01; c.fillRect(Math.round(vx + Math.cos(an) * 6), Math.round(vy + Math.sin(an) * 6), 1, 1); } rect('#c85a4a', vx - 1, vy - 1, 3, 3); rect('#5a4a6a', vx, vy + 2, 2, 7); }
      const p = 0.5 + 0.5 * Math.sin(t * 0.07 + d.i); c.globalAlpha = 0.5 + 0.5 * p; rect('#b48cff', X + 30, Y - 37, 2, 2); rect('#b48cff', X + 80, Y - 37, 2, 2); c.globalAlpha = 1;
    } else {
      rect('#1d1a2c', X, Y + 14, 100, 10); rect('#3e3860', X, Y + 14, 100, 1); rect('#2c2844', X, Y + 15, 100, 2);
      rect('#191626', X, Y + 30, 100, 7); rect('#36305a', X, Y + 30, 100, 1);
      for (let k = 0; k < 100; k += 25) { rect('#3a3458', X + k + 4, Y + 12, 3, 14); rect('#3a3458', X + k + 16, Y + 28, 3, 11); }
      const p = 0.5 + 0.5 * Math.sin(t * 0.05 + d.i * 1.7); c.globalAlpha = 0.35 + 0.45 * p; rect('#b48cff', X + 12, Y + 19, 10, 1); rect('#e8d8ff', X + 60, Y + 19, 6, 1); rect('#b48cff', X + 40, Y + 33, 8, 1); c.globalAlpha = 1;
    }
  };

  // the ring: two walls of void around the pair, shimmering from the floor up
  const ringDraw = (S, g, ring) => {
    S.addDraw((c, cx, cy, t) => { if (ring.a <= 0.01) return; const Y = Math.round(g - cy);
      [-1, 1].forEach(sd => { const X = Math.round(ring.x + sd * ring.r - cx); c.globalAlpha = 0.16 * ring.a; R(c, VIO, X - 5, Y - 130, 10, 130); c.globalAlpha = 0.75 * ring.a;
        for (let y = 0; y < 130; y += 3) { const w = Math.round(Math.sin(y * 0.3 + t * 0.2 + sd) * 2); R(c, ((y + (t >> 1)) % 9) < 3 ? '#efe2ff' : VIO, X + w, Y - y, 1, 2); } });
      c.globalAlpha = 0.14 * ring.a; R(c, VIO, Math.round(ring.x - ring.r - cx), Y - 2, ring.r * 2, 2); c.globalAlpha = 1; }, 0.8);
  };
  // ---- the duel, staged on the Engine room floor and shot in medium: the sum rings the two of them in void so no one else can
  // come in; Kael is blocked, misses by a hair, lands two clean blows (the sum counts them), then throws the Storm Pierce too
  // early and the sum catches it in an open hand and eats it. His ultimate, The Sum, closes the ring on Kael; the finishing line.
  // Ends where e11_j_sum begins: Kael down at 604, the Convergence standing at 668.
  MV.scene('e11_i1_ring', function* (S) {
    S.use('enginecore'); S.bounds(286, 888); S.bars = 1; S.fadeA = 1; S.fade(0, 16); S.music('boss'); const g = S.gy(500); S.tint('#b48cff', 0.06, 1);
    const cs = { seal: 1, sealX: 640 }; dressCore(S, g, { st: cs });
    const door = { a: 0.3, rays: 0.2, beam: 0, cold: 0.7, spin: 0.6 }; hubLight(S, door, 660, g);
    const H = cast(S, g), K = H.kael, others = Object.keys(H).filter(id => id !== 'kael').map(id => H[id]);
    K.x = 600; K.face = 1; S.pose(K, 'guard');
    const C = S.add('convergence', { x: 668, face: -1, glow: VIO, pose: 'guard' }); C.noAim = true;
    const two2 = (z, m) => S.frame([K, C], { frames: 0, zmax: z || 2.8, margin: m == null ? 22 : m });
    // the ring: two walls of void around the pair, shimmering from the floor up
    const ring = { a: 0, r: 20, x: 634 };
    ringDraw(S, g, ring);
    // a blow that is blocked: the attacker's three frames, sparks at the guard, the defender slides a little
    const blocked = function* (at, df, an, col) { S.pose(at, an, 0); yield 5; S.pose(at, an, 1); S.sfx('swing'); fx.slash((at.x + df.x) / 2, g - 22, at.face, 2, col, 26); S.pose(df, 'guard'); yield 2;
      fx.spark(df.x - at.face * 8, g - 24, '#ffffff', 9, 3); S.sfx('block'); S.shake(2, 6); S.freeze = 3; df.x += at.face * 3; yield 10; S.pose(at, an, 2); yield 5; };
    two2(2.4); S.camTo(S.cam.x, S.cam.y, 2.6, 80, 'lin'); yield 30;
    // he will not fight ten: one sweep of his hand rings the two of them in void, and the others are thrown outside it
    S.pose(C, 'cast', 1); S.sfx('awaken'); S.blast(C.x, g - 22, VIO, 70, true); S.tween(ring, { a: 1, r: 98 }, 24, 'out');
    others.forEach(h => { const sd = h.x < ring.x ? -1 : 1; S.pose(h, 'brace'); S.tween(h, { x: h.x + sd * (Math.abs(h.x - ring.x) < 120 ? 48 : 24) }, 18, 'out'); fx.dust(h.x, g, 2, sd); });
    S.camSet(634, g - 64, 1.5); S.camTo(634, g - 60, 1.6, 60, 'lin'); yield 44; others.forEach(h => S.pose(h, 'guard')); S.pose(C, 'guard');
    // Pyra tries the wall at a run and is thrown off it
    const Py = H.pyra; Py.flat = false; Py.z = 0.4; Py.y = g; S.frame([Py, P(ring.x + ring.r, g)], { frames: 0, zmax: 2.6, margin: 30 }); yield 10;
    yield* dashTo(S, Py, ring.x + ring.r + 12, 7); Py.face = -1; S.pose(Py, 'special', 1); S.blast(ring.x + ring.r, g - 24, '#ff7043', 40, false); fx.spark(ring.x + ring.r, g - 30, '#efe2ff', 14, 2); S.sfx('block');
    S.knock(Py, 30, 16, 22, 'kneel'); yield 34;
    S.shot(C, 2.8, 0, -10); yield* say(S, 'convergence', '一笔一笔算。先算你。', { shot: false, still: true, cps: 10 });
    S.shot(K, 3.0, 0, 8); yield* say(S, 'kael', '一个人？够了。', { shot: false, pose: 'fist', cps: 10 });
    S.pose(K, 'guard');
    yield 10;
  });
  // (played: one entry, two entries, and the third is fuel, js/story/boss-conv.js)
  MV.scene('e11_i2_sum', function* (S) {
    S.use('enginecore'); S.bounds(286, 888); S.bars = 1; S.fadeA = 1; S.fade(0, 8); const g = S.gy(500); S.tint('#b48cff', 0.06, 1);
    const cs = { seal: 1, sealX: 640 }; dressCore(S, g, { st: cs });
    const door = { a: 0.4, rays: 0.3, beam: 0, cold: 0.7, spin: 0.6 }; hubLight(S, door, 660, g);
    const H = cast(S, g), K = H.kael, others = Object.keys(H).filter(id => id !== 'kael').map(id => H[id]);
    const ring = { a: 1, r: 98, x: 634 }; ringDraw(S, g, ring);
    others.forEach(h => { const sd = h.x < ring.x ? -1 : 1; h.x += sd * (Math.abs(h.x - ring.x) < 120 ? 48 : 24); });
    K.x = 646; K.face = 1; S.pose(K, 'kneel');
    const C = S.add('convergence', { x: 698, face: -1, glow: VIO, pose: 'idle' }); C.noAim = true;
    S.frame([K, C], { frames: 0, zmax: 2.8, margin: 26 }); yield 24;
    // 5. his ultimate, THE SUM: the ring closes on the one inside it; void from every side
    S.music('hit'); S.shot(C, 'xclose', 0, -4); S.pose(C, 'armsup'); C.tremble = 0.5; S.tint('#2a0a4a', 0.35, 20); S.sfx('awaken'); S.shake(3, 80);
    S.fork(function* () { yield* S.card([{ text: '总 和', size: 150, col: '#efe2ff', ls: 40, y: 500 }, { text: '交汇 · 奥义', size: 40, col: VIO, ls: 12, y: 640 }], 84, { dim: 0.45, fin: 8, fout: 14 }); });
    S.tween(ring, { r: 40, x: (K.x + C.x) / 2 }, 70, 'in'); yield 84; C.tremble = 0; S.pose(K, 'guard');
    S.frame([K, C], { frames: 0, zmax: 2.5, margin: 40 }); S.speed = 0.5;
    const pts = [[-60, -70], [56, -84], [-84, -22], [74, -34], [-10, -110]];
    for (let i = 0; i < pts.length; i++) { const q = pts[i]; S.bolt(K.x + q[0], g + q[1], K.x, g - 20, i % 2 ? '#efe2ff' : VIO); S.hit(K, { col: VIO, shake: 5, stop: 3 }); K.tremble = 1; S.pose(K, i % 2 ? 'hurt' : 'stagger'); yield 10; }
    S.blast(K.x, g - 20, VIO, 100, true); S.impact(3); S.flash('#ffffff', 16); S.tween(ring, { a: 0 }, 20, 'lin'); K.tremble = 0;
    S.knock(K, 604 - K.x, 30, 40, 'down'); yield 40; S.speed = 1; S.tint('#b48cff', 0.08, 30); yield 30;
    // he walks up to where Kael lies, and says it down to him
    S.music('dread'); others.forEach(h => S.pose(h, 'guard')); S.go(C, 668, 0.6, 'walk'); S.shot(C, 2.6, 0, -10); yield* arrive(C); C.face = -1; S.pose(C, 'idle');
    S.frame([K, C], { frames: 0, zmax: 3.0, margin: 18 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 200, 'lin');
    yield* say(S, 'convergence', '一个人的雷……记不平我的账。', { shot: false, still: true, cps: 9, hold: 20 });
    yield* S.close(20);
  });

  // a two-shot of a and b at zoom z, nudged dx so that nobody standing beside them is cut by the frame's edge
  const two = (S, a, b, z, dx) => { S.frame([a, b], { frames: 0, zmax: z, margin: 16 }); S.cam.x += dx || 0; };

  // ---- the sum reaches for the Engine's fire and it does not come; three layers answer together
  MV.scene('e11_j1_cold', function* (S) {
    S.use('enginecore'); S.bounds(286, 888); S.bars = 1; S.fadeA = 1; S.fade(0, 22); S.music('dread'); const g = S.gy(500); S.tint('#b48cff', 0.08, 1); const cs = { seal: 1, sealX: 640 }; dressCore(S, g, { st: cs });
    const door = { a: 0.3, rays: 0, beam: 0, cold: 0.7, spin: 0.4 }; hubLight(S, door, 650, g);
    const H = cast(S, g, { kael: 'down' }), K = H.kael; K.x = 604; K.face = 1;
    const conv = S.add('convergence', { x: 668, face: -1, glow: VIO, pose: 'idle' });
    // the loser is already down: Kael on the deck, the sum standing over him
    S.camSet(636, g - 34, 2.5); S.camTo(636, g - 36, 2.7, 160, 'lin'); K.tremble = 1; yield 60; S.pose(K, 'kneeldown'); fx.dust(K.x, g, 2, 1); yield 40;
    // up into the ring, arms spread, reaching down the cable for the fire that ran up from the Core Sump for ten years
    conv.flat = true; conv.shadow = false; S.tween(conv, { y: g - 40 }, 60, 'io'); S.pose(conv, 'cheer'); S.camSet(conv.x - 20, g - 80, 1.9); S.sfx('awaken'); S.tween(door, { a: 0.9, rays: 0.6 }, 40, 'out'); yield 40;
    // the Engine Light comes up thin and slow and cold: not a sun, a lantern
    const lamp = { r: 0 }; S.addDraw((c, cx, cy, t) => { if (lamp.r <= 0.5) return; const x = Math.round(conv.x - cx), y = Math.round(conv.y - 50 - cy); art.glow(c, x, y, lamp.r * 2, '#ffb060', 0.5); art.disc(c, '#ffd28a', x, y, Math.max(1, Math.round(lamp.r * 0.4))); }, 2);
    S.tween(lamp, { r: 14 }, 60, 'out'); S.shake(2, 60); yield 60; S.tween(lamp, { r: 5 }, 40, 'in'); S.tween(door, { a: 0.4, rays: 0.1, cold: 1, spin: 0.2 }, 60, 'lin'); S.sfx('blip', 200); yield 30; lamp.r = 6; yield 8; lamp.r = 3; yield 8; lamp.r = 5; yield 20;
    S.shot(conv, 2.6, 0, -10); conv.face = -1; S.pose(conv, 'lookup');
    yield* say(S, 'convergence', '……这一笔，账上没有。', { shot: false, still: true, cps: 9 });
    // from one knee, in close: the best line he has
    S.tween(lamp, { r: 0 }, 20, 'lin'); K.tremble = 0; S.pose(K, 'kneelup'); fc(S, K, 8, 5.4); S.camTo(S.cam.x, S.cam.y, 5.8, 240, 'lin');
    yield* say(S, 'kael', '你的炉子熄了。她让我问声好。', { shot: false, pose: 'kneelup', keep: true });
    // he stops reaching for the light and unravels at the boy on his knee: the Engine Collapse. Nyra's ice gets there first.
    S.tween(conv, { y: g }, 20, 'in'); yield 20; conv.flat = false; conv.shadow = true; S.pose(conv, 'cast'); S.music('boss'); S.sfx('awaken');
    const rift = { a: 0 }; S.addDraw((c, cx, cy, t) => { if (rift.a <= 0) return; const x = Math.round(conv.x - 26 - cx), y = Math.round(g - 30 - cy); c.globalAlpha = rift.a; art.glow(c, x, y, 50, VIO, 0.5); for (let i = 0; i < 18; i++) { const an = t * 0.08 + i * 0.35, r = 6 + (i * 5) % 30; LN(c, i % 3 ? VIO : '#efe2ff', x + Math.cos(an) * r, y + Math.sin(an) * r * 0.7, x + Math.cos(an + 0.5) * (r + 6), y + Math.sin(an + 0.5) * (r + 6) * 0.7); } art.disc(c, '#07040e', x, y, 6); c.globalAlpha = 1; }, 1);
    S.tween(rift, { a: 1 }, 20, 'lin'); S.shake(4, 60); S.frame([K, conv], { frames: 0, zmax: 2.6 }); yield 22;
    const wall = { a: 0, x: 0 }; S.addDraw((c, cx, cy, t) => { if (wall.a <= 0) return; const x = Math.round(wall.x - cx), y = Math.round(g - cy); c.globalAlpha = 0.6 * wall.a; R(c, '#cfefff', x - 3, y - 46, 7, 46); c.globalAlpha = wall.a; for (let i = 0; i < 6; i++) LN(c, '#ffffff', x - 3 + (i % 3) * 3, y - 2, x - 2 + (i % 2) * 4, y - 44 + i * 5); c.globalAlpha = 1; }, 1.2);
    H.nyra.z = 0.6; yield* dashTo(S, H.nyra, K.x + 22, 7); H.nyra.face = 1; S.pose(H.nyra, 'guard'); wall.x = H.nyra.x + 12; wall.a = 1; S.flash('#e8f8ff', 8); S.sfx('perfect'); fx.ring(wall.x, g - 24, ICE, 4, 46, 18); fx.spark(wall.x, g - 24, '#ffffff', 20, 3); S.shake(7, 20); S.freeze = 8;
    S.frame([K, H.nyra, conv], { frames: 0, zmax: 3.0, margin: 12 }); S.tween(rift, { a: 0 }, 30, 'lin'); S.tween(H.nyra, { x: H.nyra.x - 6 }, 14, 'out'); yield 30; S.tween(wall, { a: 0 }, 30, 'lin');
    S.shot(H.nyra, 4.0, 0, -6); yield* say(S, 'nyra', '对。记不平。', { shot: false, cps: 10 });
    S.music('finale_battle'); yield* say(S, 'nyra', '天空。', { shot: false, cps: 8, hold: -6, gap: 6 });
    H.brakk.face = -1; S.shot(H.brakk, 4.0, 0, -8); S.pose(H.brakk, 'guard'); yield* say(S, 'brakk', '地表。', { shot: false, cps: 8, hold: -6, gap: 6 });
    // elbows, knees, feet
    S.shot(K, 3.4, 0, 10); S.pose(K, 'rise', 1); yield 16; S.pose(K, 'guard'); yield 8;
    S.shot(K, 4.2, 0, 6); yield* say(S, 'kael', '深线。', { shot: false, cps: 8, hold: -6, gap: 4 });
    yield 10;
  });
  // (played: the Sky, the Surface, Deepline, and then the narrow storm, js/story/boss-conv.js)
  MV.scene('e11_j2_line', function* (S) {
    S.use('enginecore'); S.bounds(286, 888); S.bars = 1; S.fadeA = 1; S.fade(0, 8); S.music('finale_battle'); const g = S.gy(500); S.tint('#b48cff', 0.08, 1); const cs = { seal: 1, sealX: 640 }; dressCore(S, g, { st: cs });
    const door = { a: 0.4, rays: 0.2, beam: 0, cold: 1, spin: 0.2 }; hubLight(S, door, 650, g);
    const H = cast(S, g), K = H.kael; K.x = 648; K.face = 1; S.pose(K, 'idle');
    const conv = S.add('convergence', { x: 684, face: -1, pose: 'down' });
    S.frame([K, conv], { frames: 0, zmax: 3.2, margin: 10 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 140, 'lin');
    yield* say(S, 'kael', '从垃圾堆里，冲进风暴！', { shot: false, cps: 12, pose: 'cross', hold: 20 });
    S.shot(conv, 3.4, 0, -16); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 260, 'lin'); conv.tremble = 0.6; S.music('dread');
    yield* say(S, 'convergence', '三层……站成了一行。', { shot: false, cps: 9, still: true });
    yield* say(S, 'convergence', '我的账，错在这一行。', { shot: false, cps: 9, still: true, hold: 20 }); conv.tremble = 0;
  });

  // ---- the door: "Hollis" opens it with the re-cut seal; the sum pours himself into the ring; the sky tears; a voice
  MV.scene('e11_k_door', function* (S) {
    S.use('enginecore'); S.bounds(286, 888); S.bars = 1; S.fadeA = 0; S.music('silence'); const g = S.gy(500); S.tint('#b48cff', 0.08, 1); const cs = { seal: 1, sealX: 640, lock: 0 }; dressCore(S, g, { st: cs });
    const door = { a: 0.3, rays: 0.1, beam: 0, foot: LOCKX, cold: 1, spin: 0.2 }; hubLight(S, door, LOCKX, g);
    const H = cast(S, g, { kael: 'idle' }), K = H.kael; K.x = 560; K.face = 1;
    const conv = S.add('convergence', { x: 684, face: -1, pose: 'down' });
    const fake = S.add('hollis', { sheet: HOL, x: 330, face: 1, y: g - 5, flat: true, z: -1.5 });
    // footsteps on the stair: Hollis, slow, white beard on his chest; he nods as if a column had come out right
    S.go(fake, 470, 0.6, 'walk'); S.frame([fake, H.aldric], { frames: 0, zmax: 2.2, margin: 40 }); yield* arrive(fake); fake.face = 1;
    yield* say(S, fake, '楼梯，干净了。', { shot: false, still: true, cps: 10 });
    H.nyra.face = -1; S.shot(H.nyra, 3.4, 0, -8); yield* say(S, 'nyra', '……你没报数。', { pose: 'think', shot: false, cps: 10 });
    S.shot(fake, 2.8, 0, 8); yield* say(S, fake, '数完了。', { shot: false, still: true, cps: 9 });
    H.nyra.face = -1; S.shot(H.nyra, 3.0, 0, -12); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 50, 'lin'); S.emote(H.nyra, '?', 50); yield 44; H.nyra.face = 1;
    // he walks behind them to the rail, and no one stops him: he is one of theirs. He picks up the seal.
    S.go(fake, 640, 1.0, 'walk'); yield 1; for (let i = 0; i < 400 && fake.pose === 'walk'; i++) { S.frame([fake], { frames: 0, zmax: 2.5, margin: 70 }); yield 1; } fake.face = -1;
    S.pose(fake, 'kneel'); S.camSet(640, g - 20, 3.2); yield 30; cs.seal = 0; S.sfx('blip', 700); yield 20; S.pose(fake, 'idle'); fake.flat = false; fake.z = 0; fake.y = g;
    // what is left of the sum turns toward him: the door listens to me. And it lets go.
    conv.tremble = 0.5; S.shot(conv, 2.6, 0, -14); yield* say(S, 'convergence', '门，听我的。', { shot: false, still: true, cps: 8 });
    S.music('dread'); const pour = { a: 0 }; S.addDraw((c, cx, cy, t) => { if (pour.a <= 0) return; const hx = Math.round(300 - 0.25 * cx), hy = 105 - Math.round(30 * clamp01(cy / 98)), x0 = conv.x - cx, y0 = conv.y - 24 - cy; c.globalAlpha = pour.a;
      for (let i = 0; i < 10; i++) { const u = ((t * 0.02 + i * 0.1) % 1), bend = Math.sin(i * 1.7 + t * 0.05) * 30; for (let j = 0; j < 14; j++) { const v = (j / 14 + u) % 1; R(c, j % 2 ? VIO : '#e8d8ff', x0 + (hx - x0) * v + Math.sin(v * Math.PI) * bend, y0 + (hy - y0) * v, 2, 2); } } c.globalAlpha = 1; }, 1);
    S.tween(pour, { a: 1 }, 30, 'lin'); S.tween(conv, { alpha: 0.25 }, 200, 'lin'); S.tween(door, { a: 1, rays: 0.9, cold: 0, spin: 4 }, 200, 'in'); S.shake(3, 200); S.sfx('awaken');
    S.camSet(560, g - 120, 1.4); S.camTo(600, g - 100, 1.55, 160, 'lin'); yield 100; S.sfx('charge'); yield 60; S.tween(pour, { a: 0 }, 30, 'lin');
    // the real one, in the round door, holding the frame with both hands
    const hol = S.add('hollis', { sheet: HOL, x: 300, face: 1, pose: 'stagger' });
    S.frame([hol, P(400, g)], { frames: 0, zmax: 2.2 }); S.go(hol, 360, 0.6, 'walk', 'stagger'); yield* arrive(hol);
    yield* say(S, hol, '别碰它！', { pose: 'reach', shot: false, cps: 16, hold: -20 });
    // before: the real one in the door, bruised, holding the frame
    S.fork(function* () { yield 18; Object.keys(H).forEach(id => { H[id].face = -1; S.emote(H[id], '!', 50); }); S.pose(K, 'shock'); yield 50; Object.keys(H).forEach(id => { H[id].face = H[id].x < 640 ? 1 : -1; }); });
    S.shot(hol, 3.8, 0, 8); S.camTo(S.cam.x, S.cam.y, 4.0, 160, 'lin');
    yield* say(S, hol, '那不是我！那不是我！', { pose: 'reach', shot: false, cps: 12, hold: 30 });
    // the same face twice in one frame: the bruised one in the door, the calm one at the rail
    S.frame([hol, fake], { frames: 0, zmax: 2.2, margin: 20 }); S.pose(hol, 'reach'); fake.face = -1; S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.04, 70, 'lin'); yield 70;
    // after: the same face at the rail, and not the same smile
    S.shot(fake, 3.8, 0, -6); fake.face = -1; S.camTo(S.cam.x, S.cam.y, 4.0, 160, 'lin'); yield 40;
    yield* say(S, fake, '天空的毒，你们查了。深线的脸，你们也查了。', { pose: 'talk2', shot: false });
    S.shot(fake, 4.2, 0, -6); yield 10; mask(S, fake, RUE); fake.id = 'rue'; yield 12; mask(S, fake, HOL); yield 8; mask(S, fake, RUE); yield 30;
    S.shot(fake, 4.0, 0, -6); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 160, 'lin');
    yield* say(S, fake, '自己人的脸……你们没查。', { pose: 'think', shot: false, cps: 11, name: '露' });
    yield* MV.ep11.reach(S, K); S.go(K, 600, 2.6, 'run', 'reach'); S.frame([K, fake], { frames: 0, zmax: 2.4 }); yield 10;
    S.shot(K, 4.0, 0, -10); yield* say(S, 'kael', '露——！', { pose: 'reach', shot: false, cps: 20, hold: -10, gap: 4 });
    S.shot(fake, 3.0, 0, 0); fake.face = -1; yield* say(S, fake, '他答应过我。一张……我自己的脸。', { shot: false, cps: 10, name: '露' });
    // she presses the seal into the lock
    fake.face = -1; S.pose(fake, 'reach'); S.camSet(LOCKX + 10, g - 30, 3.0); yield 20; S.sfx('perfect'); S.tween(cs, { lock: 1 }, 20, 'in', () => S.tween(cs, { lock: 0.2 }, 80, 'lin')); yield 24;
    S.sfx('awaken'); S.tween(door, { beam: 1, rays: 1 }, 40, 'out'); S.shake(8, 70); S.flash('#ffffff', 20); Object.keys(H).forEach(id => S.pose(H[id], 'brace'));
    S.camSet(600, g - 110, 1.4); S.camTo(600, g - 120, 1.5, 100, 'lin'); fake.glow = '#e8d8ff'; S.tween(fake, { alpha: 0 }, 40, 'lin'); yield 50; fake.hidden = true;
    // the same moment, over the Crater: the sky splits like cloth along a seam
    S.music('vael'); S.sfx('roar'); S.shake(10, 50);
    const sky = { done: false }; S.fork(function* () { S.place('陨坑上空', '同一刻', 120); yield* tearSky(S, 260, { z0: 1.24, z1: 1.16, px: 0.6, py: 0.15, wait: 60, fin: 2, fout: 20 }); sky.done = true; });
    yield 12; Object.keys(H).forEach(id => S.pose(H[id], 'idle')); S.pose(K, 'headdown'); K.x = 620; K.face = 1; conv.hidden = true; hol.x = 312; S.pose(hol, 'sit');
    { const left = ['fenn', 'rook', 'ferra', 'sen', 'aldric', 'isolde', 'nyra']; left.forEach((id, i) => { H[id].x = 452 + i * 20; }); H.brakk.x = 708; }
    S.fork(function* () { yield 70; S.flash('#e8d8ff', 12); S.shake(10, 40); S.sfx('explode'); yield 60; S.sfx('roar'); });
    while (!sky.done) yield 1;
    // back in the Engine room: Rue is gone, and the void is gone; only a thin voice left in the air where it was
    S.tween(door, { beam: 0.35, rays: 0.6 }, 1, 'lin'); K.x = 560; S.shot(K, 2.4, 0, 30); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 260, 'lin');
    yield* say(S, 'convergence', '门开了。……账，平了。', { cps: 8, hold: 20 });
    // Kael goes back to the round door, where Hollis has sat down on the top step
    K.face = -1; S.go(K, 352, 1.2, 'walk'); S.frame([hol, P(400, g)], { frames: 60, zmax: 2.2 }); yield* arrive(K); K.face = -1;
    S.frame([hol, K], { frames: 0, zmax: 2.8, margin: 24 }); drift(S, 1.04, 400);
    yield* say(S, hol, '它戴着伊沃的脸。我的学生。……一百一十八。我只数到一百一十八。', { pose: 'sit', keep: true, shot: false });
    yield* MV.ep11.count(S, K); S.pose(K, 'sit'); S.shot(K, 2.9, 0, -6); yield 20; yield* say(S, 'kael', '剩下两级，一起数。', { pose: 'sit', keep: true, shot: false, cps: 11 });
    // the Ark shakes; out of the tear comes a sound that is not thunder
    S.sfx('roar'); S.shake(6, 80); S.flash(VIO, 12); S.tween(door, { rays: 1, beam: 0.5 }, 30, 'out'); Object.keys(H).forEach(id => { const a = H[id]; if (a === K) return; a.face = a.x < 640 ? 1 : -1; S.pose(a, 'brace'); });
    S.frame([hol, K], { frames: 0, zmax: 2.4, margin: 34 }); yield 50; Object.keys(H).forEach(id => { if (H[id] !== K) S.pose(H[id], 'lookup'); }); yield 30;
    S.camSet(620, g - 168, 1.6); S.camTo(620, g - 174, 1.7, 220, 'lin');
    yield* say(S, 'vael', '我听见你了，小引擎。', { cps: 7, hold: 40 });
    S.frame([H.isolde, H.nyra], { frames: 0, zmax: 3.0, margin: 16 }); H.nyra.face = 1; S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.03, 200, 'lin'); yield 50;
    // Kael stands; the lightning in his hands goes out without his asking it to
    S.pose(K, 'rise', 1); yield 12; S.pose(K, 'idle'); K.face = 1; S.shot(K, 2.4, 0, 24); S.go(K, 400, 0.7, 'walk', 'lookup'); yield* arrive(K); S.pose(K, 'lookup'); yield 8;
    S.shot(K, 4.2, 0, 6); S.camTo(S.cam.x, S.cam.y, 4.6, 200, 'lin'); yield* say(S, 'kael', '这不是雷。雷，我认得。', { pose: 'lookup', shot: false, keep: true, cps: 11 });
    const last = { done: false }, T2 = { sh: 0, lamp: 1, eyes: 0, hand: 0 }; S.fork(function* () { yield 150; yield* tearSky(S, 420, { z0: 1.16, z1: 1.3, px: 0.62, py: 0.2, fin: 30, fout: 44, hold: last, fx: T2 }); });
    S.fork(function* () { yield 200; S.tween(T2, { eyes: 1 }, 90, 'in'); });
    S.fork(function* () { yield 170; for (let i = 0; i < 4; i++) { yield 60; T2.sh = 4; S.flash('#d9c2ff', 8); if (i % 2) S.sfx('zap'); } });
    S.frame([H.nyra, K], { frames: 0, zmax: 2.2, margin: 40 }); S.tween(S.cam, { z: S.cam.z * 1.06, y: S.cam.y - 8 }, 300, 'lin');
    yield* say(S, 'vael', '九个世界的灯，都是自己吵灭的。', { cps: 7, hold: 40 });
    // the hand comes down out of the tear while he says it, and closes on the one lit lamp
    S.tween(T2, { hand: 1 }, 200, 'io');
    yield* say(S, 'vael', '这一盏……我亲手来掐。', { cps: 6, hold: 20 });
    while (T2.hand < 0.999) yield 1;
    T2.lamp = 0.4; yield 6; T2.lamp = 0.9; yield 5; T2.lamp = 0.15; yield 8; T2.lamp = 0; S.sfx('land'); S.shake(4, 10); yield 40;
    S.fadeA = 1; last.done = true; S.sub = null; yield 50;
    yield* S.card([{ text: '下一集', size: 60, col: '#cfc4e8', ls: 18, y: 360 }, { text: '维尔降临', size: 190, col: '#ffe27a', ls: 36, y: 545 }, { text: 'NEXT · VAEL DESCENDS', size: 40, col: '#9a8ab8', ls: 10, y: 740 }], 260, { dim: 1, fin: 24, fout: 30 });
  });
  // what the played parts use; the jobs inside the scenes are written in js/story/ch11-stage.js
  const wait = function* () { yield 10; };
  MV.ep11 = Object.assign(MV.ep11 || {}, { seal: wait, empty: wait, road: wait, reach: wait, count: wait }, { sump, AX, cage, dressCore, hubLight, ringDraw, LAY, LOCKX, handStorm, R, LN, VIO, GOLD, ICE });
})();
