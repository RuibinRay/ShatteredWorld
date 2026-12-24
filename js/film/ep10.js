'use strict';
// Shattered Worlds - The Hollow Crown, episode 10: POISON, as scenes for story mode (chapter 10). The film's own scene
// scripts. The duel with Isolde in the Deepline square is played (js/story/boss-isolde.js), so the film's live duel is cut
// out; and the moment Rue runs for the night cage is played between the two halves of the station scene.
// The words are the film's Chinese; the English is in js/film/ep10-lines.js.
(function () {
  const MV = window.MV, SW = window.SW, fx = SW.fx, art = SW.art;

  // ---- shared staging helpers (as in the earlier episodes)
  const push = (S, k, n) => S.fork(function* () { yield 40; if (S.tweens.some(t => t.obj === S.cam)) return; S.tween(S.cam, { z: S.cam.z * (k || 1.05) }, n || 520, 'lin'); });
  const jfit = (text, o, base) => { o = Object.assign({}, o || {}); const n = MV.tr(text).length; let nz = n; if (MV.LANG === 'ja') { MV.LANG = 'zh'; try { nz = MV.tr(text).length; } finally { MV.LANG = 'ja'; } } if (n > nz && nz > 0) { o.cps = (o.cps || base || 13) * n / nz; o.hold = (o.hold || 0) - (n - nz) * 9 + Math.round(nz * 1.5); } o.nz = nz; return o; };
  const say = function* (S, who, text, o) { o = jfit(text, o); const n = o.nz; o.hold = (o.hold || 0) - 10 - Math.max(0, n - 8) * 2; if (o.gap == null) o.gap = 6; push(S, o.k); yield* S.say(who, text, o); };
  const P = (x, y) => ({ x, y, scale: 1 });
  const rgba = (hex, a) => 'rgba(' + parseInt(hex.slice(1, 3), 16) + ',' + parseInt(hex.slice(3, 5), 16) + ',' + parseInt(hex.slice(5, 7), 16) + ',' + Math.max(0, a) + ')';
  const soft = (c, x, y, r, hex, a) => { const gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(hex, a)); gr.addColorStop(0.5, rgba(hex, a * 0.45)); gr.addColorStop(1, rgba(hex, 0)); c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2); };
  const night = (S, col) => S.addDraw((c) => { c.fillStyle = col; c.fillRect(0, 0, 480, 270); }, -60);
  const glowAt = (S, x, y, r, hex, a, z) => S.addDraw((c, cx, cy, t) => { c.globalCompositeOperation = 'lighter'; soft(c, x - cx, y - cy, r, hex, a * (0.85 + 0.15 * Math.sin(t * 0.13 + x))); c.globalCompositeOperation = 'source-over'; }, z == null ? -4 : z);
  const rise = function* (S, a, then) { S.pose(a, 'kneelup'); yield 22; S.pose(a, 'rise', 0); yield 12; S.pose(a, 'rise', 1); yield 12; S.pose(a, then || 'idle'); };
  const arrive = function* (a) { yield 3; while (a.pose === 'walk' || a.pose === 'run') yield 1; };
  const capFx = () => { if (fx.flashT > fx.flashMax * 0.42) fx.flashT = fx.flashMax * 0.42; };
  // faces that read: Pell's mask gets dark sockets with a light in them and a brow; Rue's mask gets eye slits with a violet
  // glint and a flush of the face under it (drawn over the eyes the film already finds, only on actors with a.faceFix)
  const FACE = { pell: { sock: '#2a1408', glint: '#fff2c8', brow: '#6a3e0c' }, rue: { sock: '#160a20', glint: '#d0a8ff', blush: 'rgba(255,120,150,0.5)', line: '#3a1838' } };
  const faceFix = () => { if (MV._e10face || !MV.afterActor) return; MV._e10face = 1; const f0 = MV.afterActor;
    MV.afterActor = function (ctx, sid, sh, f, a, S) { f0.apply(this, arguments); const F = FACE[a.faceFix]; if (!F || a.alpha < 0.25 || a.pose === 'sleep') return;
      const ed = MV.eyeData && MV.eyeData(sid), list = ed && ed.f[f]; if (!list || !list.length) return;
      const m = ctx.getTransform(), mir = a.face < 0, ox = sh.ox, oy = sh.oy; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      const ex = list.map(e => ({ x: m.e + (mir ? (ox - e.x - e.w) : (e.x - ox)) * m.a, y: m.f + (e.y - oy) * m.d, w: Math.max(1, e.w * m.a), h: Math.max(1, e.h * m.d) }));
      const u = ex[0].w, y = Math.min.apply(null, ex.map(e => e.y)), x0 = Math.min.apply(null, ex.map(e => e.x)), x1 = Math.max.apply(null, ex.map(e => e.x + e.w)), fw = a.face < 0 ? -1 : 1;
      const r = (col, x, yy, w, h) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(yy), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
      if (F.blush) { r(F.blush, x0 - u * 0.6, y + u * 1.6, u * 1.4, u * 0.8); r(F.blush, x1 - u * 0.8, y + u * 1.6, u * 1.4, u * 0.8); }
      if (F.brow) r(F.brow, x0 - u * 0.5, y - u * 1.1, x1 - x0 + u, u * 0.5);
      if (F.line) { r(F.line, x0 - u * 0.9, y + u * 0.1, x1 - x0 + u * 1.8, u * 0.7); ex.forEach((e, i) => { const sx = i === 0 ? -1 : 1; r(F.line, e.x - u * 0.3, e.y - u * 1.1 + (sx * fw > 0 ? u * 0.4 : 0), u * 1.6, u * 0.5); });
        const mx = (x0 + x1) / 2 + fw * u * 0.4; r(F.line, mx - u * 0.9, y + u * 2.4, u * 1.8, u * 0.45); r(F.line, mx + fw * u * 1.2, y - u * 0.6, u * 0.4, u * 2.6); }
      ex.forEach(e => { r(F.sock, e.x - u * 0.5, e.y - u * 0.15, u * 2, u * 1.1); r(F.glint, e.x + (fw > 0 ? u * 0.5 : 0), e.y + u * 0.1, u * 0.6, u * 0.55); });
      ctx.restore(); };
  };
  // a memory, as a sepia band across the frame: o.back(c, t) draws the place (game pixels, origin at the floor's centre),
  // o.figs = [{ sheet, pose, x, face, fix }] stand in it. Returns st: tween st.a 0..1.
  const memory = (S, o) => { const st = { a: 0 }; const fn = (c) => { if (st.a <= 0.01) return; const w = c.canvas.width, h = c.canvas.height, k = w / 480, y0 = Math.round(h * 0.13), bh = Math.round(h * 0.58);
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = st.a; c.imageSmoothingEnabled = false; c.fillStyle = '#100804'; c.fillRect(0, y0 - 4 * k, w, bh + 8 * k);
      c.beginPath(); c.rect(0, y0, w, bh); c.clip(); c.fillStyle = '#6a5034'; c.fillRect(0, y0, w, bh);
      c.save(); const Z = 2.3 * k; c.translate(Math.round(w / 2), Math.round(y0 + bh - 12 * k)); c.scale(Z, Z); if (o.back) o.back(c, S.t);
      (o.figs || []).forEach((fg, i) => { let anim = fg.pose || 'idle', sid = SW.mvSheet(fg.sheet, anim); if (!sid) { anim = art.sheets[fg.sheet] && art.sheets[fg.sheet].anims[anim] ? anim : 'idle'; sid = fg.sheet; }
        const sh = art.sheets[sid]; if (!sh) return; const L = sh.anims[anim] || [0], fi = Math.floor((S.t + i * 7) / 16) % L.length;
        c.save(); c.translate(fg.x, 0); art.draw(c, sid, anim, fi, 0, 0, fg.face < 0, {}); if (MV.afterActor) { try { MV.afterActor(c, sid, sh, L[fi], { face: fg.face, scale: 1, alpha: 1, pose: anim, faceFix: fg.fix }, S); } catch (e) { } } c.restore(); });
      c.restore();
      c.globalAlpha = 1; c.globalCompositeOperation = 'saturation'; c.fillStyle = 'rgba(0,0,0,0.85)'; c.fillRect(0, y0, w, bh); c.globalCompositeOperation = 'color'; c.fillStyle = 'rgba(160,112,60,0.7)'; c.fillRect(0, y0, w, bh);
      c.globalCompositeOperation = 'source-over'; const gr = c.createRadialGradient(w / 2, y0 + bh / 2, bh * 0.35, w / 2, y0 + bh / 2, w * 0.6); gr.addColorStop(0, 'rgba(20,10,4,0)'); gr.addColorStop(1, 'rgba(20,10,4,0.7)'); c.fillStyle = gr; c.fillRect(0, y0, w, bh);
      c.restore();
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = st.a; c.fillStyle = '#c8a46a'; c.fillRect(0, y0 - 2 * k, w, k); c.fillRect(0, y0 + bh + k, w, k); c.restore(); };
    S.tops.push(fn); return st; };
  const scene = (id, fn) => MV.scene(id, function* (S) { const f0 = S.flash; S.flash = function (col, frames) { f0.call(this, col, frames); this.flashA = Math.min(this.flashA, 0.34); }; S.impact = function () { }; S.fork(function* () { for (; ;) { capFx(); yield 1; } });
    // a close-up is a close-up: the film's own 'close' (2.7x) still holds three people at this spacing
    const sh0 = S.shot; S.shot = function (a, shot, frames, dx, ease) { if (shot === 'close') shot = 4.7; else if (shot === 'xclose') shot = 5.6; const who = this.who(a); if (who && (who.id === 'aldric' || who.sheet === 'aldric') && typeof shot === 'number') shot = Math.min(shot, 3.8); const r = sh0.call(this, a, shot, frames, dx, ease);
      // tall heroes: lift a cut-in close-up so the head stays in frame (head near the top fifth)
      if (who && typeof shot === 'number' && shot >= 3.4 && frames === 0) { const sh = art.sheets[who.sheet], HY = { kneel: 35, kneeldown: 27, kneelup: 37, sit: 31, bow: 34, headdown: 44, stagger: 44, hurt: 44 }; if (sh) { const H = (HY[who.pose] || 46) * (sh.fh / 72) * (who.scale || 1), vh = 270 / this.cam.z, y = who.y - H + 0.32 * vh; if (y < this.cam.y) this.cam.y = y; } }
      return r; };
    faceFix(); yield* fn(S); });
  const VIO = '#b48cff', THUN = '#ffe27a', DOCK = 'ganger';
  const R = (c, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  // a hummed note drifting off a singer: dir 1 floats up, -1 sinks (the anthem's last note)
  const note = (S, x, y, dir, col, n) => { const st = { t: 0 }; n = n || 90; S.addDraw((c, cx, cy) => { if (st.t > n) return; st.t++; const k = st.t / n, X = Math.round(x - cx + k * 7), Y = Math.round(y - cy - dir * k * 16);
    c.globalAlpha = k < 0.75 ? 1 : Math.max(0, (1 - k) / 0.25); R(c, col, X, Y, 3, 2); R(c, col, X + 2, Y - 6, 1, 7); R(c, col, X + 3, Y - 6, 2, 1); R(c, col, X + 4, Y - 5, 1, 1); c.globalAlpha = 1; }, 3); };
  const hum = (S, a, last, col) => S.fork(function* () { const hx = () => a.x + a.face * 5, hy = () => a.y - 40 * (a.scale || 1); note(S, hx(), hy(), 1, '#e8ecf4', 80); yield 30; note(S, hx() + 2, hy() - 3, 1, '#e8ecf4', 80); yield 34; note(S, hx() + 4, hy() - 8, last, col || (last < 0 ? VIO : THUN), last < 0 ? 110 : 130); });
  // the Skylift cable: braided, black, humming (off scrolls the braid)
  const cableDraw = (c, X, y0, y1, off, w) => { w = w || 14; X = Math.round(X); y0 = Math.max(-4, Math.round(y0)); y1 = Math.min(280, Math.round(y1)); if (y1 <= y0) return;
    R(c, '#08060c', X - (w >> 1) - 1, y0, w + 2, y1 - y0); R(c, '#1e1826', X - (w >> 1), y0, w, y1 - y0);
    for (let y = y0; y < y1; y++) { const k = (((y + Math.round(off)) % 10) + 10) % 10; R(c, '#3a3248', X - (w >> 1) + Math.round(k * (w - 2) / 10), y, 2, 1); R(c, '#2c2638', X + (w >> 1) - 2 - Math.round(((k + 5) % 10) * (w - 2) / 10), y, 2, 1); }
    R(c, '#5e5478', X - (w >> 1), y0, 1, y1 - y0); R(c, '#100c16', X + (w >> 1) - 1, y0, 1, y1 - y0); };
  // Pell wears his mask in gold, so he never reads as the faceless spy he names
  const recol = (img) => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), p = d.data; for (let i = 0; i < p.length; i += 4) { if (p[i + 3] > 200 && Math.abs(p[i] - 0xf0) < 5 && Math.abs(p[i + 1] - 0xe6) < 5 && Math.abs(p[i + 2] - 0xd8) < 5) { p[i] = 0xe0; p[i + 1] = 0xa8; p[i + 2] = 0x38; } } x.putImageData(d, 0, 0); return c; };
  const pellSheet = () => { try { const s = art.sheets.pell; if (!s) return 'pell'; SW.mvSheet('pell', 'kneel'); const t = art.sheets['pell~']; if (!art.sheets.pellg || art.sheets.pellg.base !== s.img) { art.sheets.pellg = Object.assign({}, s, { img: recol(s.img), base: s.img }); if (t) art.sheets['pellg~'] = Object.assign({}, t, { img: recol(t.img), src: art.sheets.pellg.img }); } return 'pellg'; } catch (e) { return 'pell'; } };
  // a crackle of lightning held in a hand (Storm Pierce charging): st.on
  const handCharge = (S, a, st) => S.addDraw((c, cx, cy, t) => {
    if (!st.on || a.hidden) return; const hx = a.x + a.face * 11 - cx, hy = a.y - 24 * a.scale - cy;
    c.globalCompositeOperation = 'lighter'; soft(c, hx, hy, 16 + 4 * Math.sin(t * 0.7), THUN, 0.6); c.globalCompositeOperation = 'source-over';
    c.fillStyle = '#fff6c8'; for (let i = 0; i < 6; i++) { const an = (t * 0.9 + i * 1.7) % 6.28, r = 3 + ((t * 3 + i * 5) % 9); let x = hx, y = hy; for (let k = 0; k < 4; k++) { x += Math.cos(an + k * 0.9 * (i % 2 ? 1 : -1)) * r / 3; y += Math.sin(an + k * 0.7) * r / 3; c.fillRect(Math.round(x), Math.round(y), 1, 1); } }
    c.fillStyle = THUN; c.fillRect(Math.round(hx) - 1, Math.round(hy) - 1, 3, 3);
  }, 3);
  // the Engine at the top of the Spire, over the Crater: st.g = how loud it is
  const engine = (S, st) => S.addDraw((c, cx, cy, t) => { const a = st.g * (0.6 + 0.4 * Math.sin(t * 0.16)); if (a <= 0.01) return; art.glow(c, 240 - cx, 46 - cy, 14 + 20 * st.g, VIO, 0.4 * a); art.glow(c, 240 - cx, 46 - cy, 4 + 3 * st.g, '#f3e6ff', 0.8 * a); }, -50);
  // Deepline is dark: lift the set a little with work-lamp light so the faces read
  const lift = (S, a, lamps, gy) => S.addDraw((c, cx, cy) => { c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(64,104,140,' + a + ')'; c.fillRect(0, 0, 480, 270); (lamps || []).forEach(x => { soft(c, x - cx, gy - 34 - cy, 96, '#ffd9a0', 0.2); soft(c, x - cx, gy - 4 - cy, 60, '#ffe6c0', 0.1); }); c.globalCompositeOperation = 'source-over'; }, -59);
  // the Deepline square (slums, raw map coordinates): the same place for the party, the night, the arrest and the duel
  const square = (S, mode, dx) => {
    const L = S.props(([
      ['banner', 196, { col: 'teal', sym: 'deep', h: 92, z: -2.5 }], ['banner', 604, { col: 'teal', sym: 'deep', h: 96, z: -2.5 }],
      ['lights', 186, { w: 430, h: 86, h2: 80, sag: 16, gap: 9 }],
      ['pipe', 560, { w: 74, h: 30, r: 4, valve: 20, steam: mode === 'party', leak: true, z: -1.5 }], ['barrel', 598, { col: 'blue', z: -1 }],
      ['sign', 520, { text: '深线水站', neon: true, tc: '#7ff0ff', col: '#1e2a3a', h: 74, post: false, z: -2 }],
      ['crate', 22, { n: 2, z: -1 }], ['crate', 40, { n: 1, mark: 'X', z: -1 }], ['scrap', mode === 'party' ? 160 : 118, { w: 46, h: 20, z: -1.2 }],
      ['car', mode === 'party' ? 104 : 622, { col: '#6a7f5a', w: 60, z: -1.4 }], ['rubble', mode === 'party' ? 372 : 560, { w: 26, z: 1 }], ['puddle', 590, { w: 40, col: 'sky' }],
      ['lantern', 284, { h: 50, col: 'gold' }], ['cable', 40, { w: 160, h: 120, h2: 104, n: 2 }], ['crate', 628, { n: 3, z: 1 }]
    ]).map(d => { d[1] += dx || 0; return d; }));
    return L;
  };

  // =====================================================================================================================
  // ---- cold open: the champion's night. Deepline drinks first.
  scene('e10_a_party', function* (S) {
    S.open('slums', { off: 0, fade: 40 }); S.bounds(16, 640); S.music('home'); const g = S.gy(300), F = { y: g, flat: true };
    lift(S, 0.12, [300, 520], g); S.tint('#ff9a4a', 0.06, 1);
    const props = square(S, 'party'), car = props[9];
    // the prize: water running down to Deepline, from the station's pipe into a barrel
    const wat = { on: 0, a: 0 };
    S.addDraw((c, cx, cy, t) => { if (!wat.on) return; const x = 597 - cx, y0 = g - 30 - cy; for (let y = 0; y < 18; y++) { const w = 2 + ((y + (t >> 1)) % 3 === 0 ? 1 : 0); c.fillStyle = (y + (t >> 1)) % 4 ? '#7fd4ff' : '#d8f4ff'; c.fillRect(Math.round(x - w / 2 + Math.sin((y + t) * 0.6) * 0.6), y0 + y, w, 1); } if (t % 5 === 0) fx.spark(597, g - 12, '#bfe8ff', 2, 1.4); }, -0.5);
    glowAt(S, 597, g - 20, 30, '#7fd4ff', 0.18, -0.6);
    const ferra = S.add('ferra', { x: 572, face: 1, pose: 'idle', z: 1 }), rook = S.add('rook', { x: 520, face: 1, pose: 'idle' });
    const kael = S.add('kael', { x: 392, face: 1, pose: 'idle', z: 1 }), sen = S.add('sen', { x: 344, face: 1, pose: 'cross' }), nami = S.add('nami', { x: 432, face: -1, pose: 'idle' });
    const sable = S.add('sable', { x: 478, face: -1, pose: 'cross', z: -0.5 }), fenn = S.add('fenn', { x: 296, face: 1, pose: 'cross', z: -0.5 });
    const crowd = MV.crowd(S, ['moro', 'dyna', 'bando', 'vesna'], 318, 612, { y: g, flat: true, z: -1.6 }); [318, 455, 546, 612].forEach((x, i) => { crowd[i].x = x; });
    crowd.forEach((a, i) => { a.face = a.x < 420 ? 1 : -1; a.pose = ['cheer', 'idle', 'cheer', 'idle', 'cheer', 'idle'][i]; a.t = i * 17; });
    // one guest at the back who never cheers: a Deepline face, too still (the face is borrowed)
    const still = S.add('stranger', { sheet: DOCK, x: 222, y: g, flat: true, face: 1, pose: 'cross', z: -2.2, noAim: true });
    S.prop('lantern', 238, { h: 52, col: 'gold', z: -2.4 }); glowAt(S, 238, g - 48, 46, '#ffd98a', 0.22, -2.3);
    const cheer = S.fork(function* () { for (let i = 0; ; i++) { yield 50 + (i % 3) * 14; const a = crowd[(i * 5) % crowd.length]; S.pose(a, a.pose === 'cheer' ? 'idle' : 'cheer'); } });
    // the valve: Ferra's hand on the wheel, the pipe coughs, and water comes
    S.camSet(578, g - 30, 3.1); S.place('深线', '大比之夜 · 冠军回家'); yield 40;
    S.pose(ferra, 'reach'); S.sfx('charge'); S.shake(1, 30); yield 40; S.sfx('land'); fx.spark(590, g - 30, '#bfe8ff', 14, 2); wat.on = 1; S.pose(ferra, 'cheer'); S.camTo(570, g - 34, 2.6, 60, 'out'); yield 24;
    rook.face = 1; S.pose(rook, 'cheer');
    yield* say(S, 'rook', '我们数过了——三十年！今晚，水头一回先往下流！', { pose: 'cheer', shot: false, keep: true, cps: 15 });
    // the champion lifts his bottle to it; the sea-girl grins at him
    S.frame([kael, nami], { frames: 0, zmax: 3.0 }); S.pose(kael, 'idle'); yield 12; yield* MV.ep10.cup(S, kael); S.pose(kael, 'cheer'); fx.spark(kael.x + 6, kael.y - 46, '#bfe8ff', 6, 1); yield 20;
    S.pose(nami, 'talk2'); S.emote(nami, 'spark', 30); S.camTo(S.cam.x + 6, S.cam.y, S.cam.z * 1.05, 40, 'lin'); yield 36; S.pose(nami, 'idle');
    S.frame([crowd[0], rook], { frames: 0, zmax: 2.4, margin: 24 });
    yield* say(S, crowd[0], '九十六年。', { shot: false, cps: 8 });
    yield* say(S, 'rook', '九十六！更好！', { pose: 'cheer', shot: false, keep: true, cps: 14 });
    // the square: the leader steps into the middle
    S.frame([sen, nami, sable], { frames: 0, zmax: 2.1 }); S.camTo(S.cam.x - 4, S.cam.y, S.cam.z * 1.04, 200, 'lin'); sable.face = -1; yield 20;
    yield* say(S, 'sable', '从今年起，深线不喝剩下的。', { pose: 'command', shot: false, after: 'cross', k: 1.0001 });
    S.music('hit'); crowd.forEach((a, i) => S.pose(a, 'cheer')); S.pose(rook, 'cheer'); S.camSet(410, g - 50, 1.45); S.camTo(420, g - 52, 1.52, 110, 'lin'); yield 70;
    // Ferra comes over from the water to the boy she pulled out of the Yard
    S.pose(ferra, 'idle'); ferra.face = -1; S.go(ferra, 470, 0.9, 'walk'); S.frame([kael, nami, P(470, g)], { frames: 60, zmax: 2.3 }); yield* arrive(ferra); kael.face = 1; S.pose(sable, 'cross'); yield 6;
    yield* say(S, 'ferra', '粉碎场捡回来的废铁，今晚比金子还亮。', { pose: 'talk', to: kael, shot: false, k: 1.0001 });
    S.frame([kael, ferra], { frames: 0, zmax: 3.2 }); S.pose(kael, 'cheer'); yield 10;
    yield* say(S, 'kael', '废铁本来就亮。只是以前没人擦。', { pose: 'talk', shot: false, k: 1.04 });
    S.frame([kael, nami], { frames: 0, zmax: 2.6 }); nami.face = -1;
    yield* say(S, 'nami', '浪头最高的时候，船最容易翻。笑吧，冠军，趁现在。', { pose: 'talk2', shot: false, after: 'idle', k: 1.04 });
    S.frame([fenn, sen, kael], { frames: 0, zmax: 2.6 }); sen.face = 1;
    yield* say(S, 'sen', '……今晚，先睡个好觉。', { pose: 'cross', shot: false, keep: true, k: 1.04 });
    // the camera drifts along the cheering back row and stops on the one face that does not move
    S.frame([P(296, g), P(370, g)], { frames: 0, z: 2.6 }); S.frame([P(214, g), P(296, g)], { frames: 100, z: 2.7, ease: 'io' }); yield 100;
    // alone in the frame: the one face that does not move, and a slow violet light in its eyes
    const gl = { a: 0 }; S.addDraw((c, cx, cy) => { if (gl.a <= 0.01) return; c.globalCompositeOperation = 'lighter'; soft(c, still.x + still.face * 3 - cx, still.y - 38 - cy, 3, VIO, gl.a); soft(c, still.x + still.face * 3 - cx, still.y - 38 - cy, 14, VIO, gl.a * 0.12); c.globalCompositeOperation = 'source-over'; }, -2);
    S.music('silence'); S.shot(still, 3.4, 0, 0); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.06, 150, 'lin'); yield 30;
    S.sfx('tele'); S.tween(gl, { a: 0.9 }, 24, 'out'); yield 40;
    // under the lantern the face slips: it flickers to the champion's own, twice, and then it STAYS his while the camera pushes in
    S.flash(VIO, 6); still.sheet = 'kael'; still.glow = VIO; S.sfx('tele'); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.14, 24, 'out'); yield 8; still.sheet = DOCK; still.glow = null; yield 10;
    S.flash(VIO, 6); still.sheet = 'kael'; still.glow = VIO; S.sfx('tele'); yield 8; still.sheet = DOCK; still.glow = null; yield 12;
    S.flash(VIO, 8); still.sheet = 'kael'; still.glow = VIO; S.sfx('tele'); S.camTo(S.cam.x, S.cam.y - 2, S.cam.z * 1.08, 150, 'lin'); yield 30; still.glow = null; yield 100;
    // the two of them in one picture: the champion in front with his back to him, lifting his cup to the square; behind him,
    // under the lantern, his own face lifts a cup exactly the same way
    S.frame([still, kael], { frames: 0, zmax: 2.4, margin: 20 }); S.camTo(S.cam.x - 4, S.cam.y, S.cam.z * 1.04, 200, 'lin'); kael.face = 1; S.pose(kael, 'cheer'); yield 24; S.pose(still, 'cheer'); yield 70;
    S.pose(kael, 'idle'); yield 20; S.pose(still, 'idle'); yield 20;
    // the face slips back to the dock hand's, and he goes
    S.shot(still, 3.4, 0, 0); S.flash(VIO, 6); still.sheet = DOCK; S.sfx('tele'); S.tween(gl, { a: 0 }, 30, 'lin'); yield 30; S.pose(still, 'cross'); still.face = -1; yield 16; S.go(still, 150, 0.7, 'walk'); S.tween(still, { alpha: 0 }, 70, 'lin'); yield 66;
    S.kill(cheer);
    yield* S.close(24);
    yield* S.title(10, '毒', 'EPISODE 10 · POISON');
  });

  // ---- after midnight: three bedrolls by the fire
  scene('e10_b_sleep', function* (S) {
    S.open('slums', { off: 0, fade: 30 }); S.bounds(16, 640); S.music('calm'); const g = S.gy(300);
    night(S, 'rgba(6,8,30,0.34)'); square(S, 'night');
    S.prop('campfire', 300, { w: 12, smoke: true, z: 0.5 }); glowAt(S, 300, g - 14, 70, '#ff8a3a', 0.26, -0.5);
    const nami = S.add('nami', { x: 244, face: 1, pose: 'sit' }), kael = S.add('kael', { x: 352, face: -1, pose: 'sleep' }), sen = S.add('sen', { x: 412, face: -1, pose: 'sit' });
    S.bedroll(244, { col: '#2f6a8a', mat: '#bfb698', len: 46, face: 1, cover: 0.86 }); S.bedroll(352, { col: '#7a5a3a', zz: true });
    S.bedroll(412, { col: '#8a3a4a', len: 46, face: -1, cover: 0.86 });
    S.camSet(330, g - 30, 1.7); S.camTo(330, g - 26, 1.9, 300, 'lin'); S.place('深线', '后半夜'); yield 80;
    // he went out in the middle of a sentence
    S.frame([nami, kael], { frames: 0, zmax: 2.8 }); nami.face = 1; yield 30;
    yield* say(S, 'nami', '……他说着话，就睡着了。', { pose: 'sit', shot: false, keep: true, cps: 11 });
    S.shot(kael, 3.4, 0, 0); yield 50;
    S.frame([nami, sen], { frames: 0, zmax: 2.3 });
    yield* say(S, 'nami', '谁守夜？', { pose: 'sit', to: sen, shot: false, keep: true });
    S.shot(sen, 'close', 0, 0);
    yield* say(S, 'sen', '今夜，深线不用守。', { pose: 'sit', shot: false, keep: true, hold: 14 });
    // they lie down too: three in a row by the fire
    S.frame([nami, kael, sen], { frames: 0, zmax: 2.3 }); yield 20; S.pose(nami, 'sleep'); nami.face = 1; yield 24; S.pose(sen, 'sleep'); sen.face = -1; S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 90, 'lin'); yield 70;
    S.shot(kael, 3.6, 0, 0); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 140, 'lin'); yield 100;
    // behind the fire, the guest who never laughed walks past the sleepers; under the lantern his face slips to the champion's
    const walker = S.add('stranger', { sheet: DOCK, x: 150, y: g, flat: true, face: 1, pose: 'idle', z: 1.2, noAim: true });
    S.frame([P(200, g), P(330, g)], { frames: 0, zmax: 2.2 }); S.go(walker, 284, 0.7, 'walk', 'idle'); S.fork(function* () { for (let i = 0; i < 150; i++) { S.cam.x += (walker.x + 20 - S.cam.x) * 0.04; yield 1; } }); yield* arrive(walker);
    walker.face = -1; S.shot(walker, 4.0, 0, 0); S.music('silence'); yield 40; walker.face = 1; yield 20;
    S.flash(VIO, 8); walker.sheet = 'kael'; walker.glow = VIO; S.sfx('tele'); yield 9; walker.sheet = DOCK; walker.glow = null; yield 6; walker.sheet = 'kael'; walker.glow = VIO; yield 30; walker.glow = null; yield 30;
    // two of him in one frame: the champion asleep on his bedroll, and his own face standing over him, looking down
    S.go(walker, kael.x - 32, 0.6, 'walk', 'idle'); S.frame([walker, kael], { frames: 30, zmax: 2.8, margin: 18 }); yield* arrive(walker); walker.face = 1; S.pose(walker, 'headdown');
    S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.06, 150, 'lin'); yield 90; S.pose(walker, 'idle'); S.emote(walker, '...', 40); yield 40;
    // now it is Kael's face that walks out of Deepline, up toward the Sky: the camera walks with him to the edge of the lamps
    S.go(walker, 560, 0.8, 'walk'); const tk = S.fork(function* () { for (; ;) { S.shot(walker, 2.4, 0, -18); yield 1; } }); yield 110; S.kill(tk);
    S.camTo(S.cam.x + 40, S.cam.y - 30, S.cam.z * 0.9, 70, 'io'); yield 50;
    yield* S.close(30);
  });

  // ---- Aurelia, the same hour: the Sky's water garden
  scene('e10_c_garden', function* (S) {
    S.open('noble', { fade: 30 }); const X0 = 600; S.bounds(X0 - 280, X0 + 360); S.music('dread'); const g = S.gy(X0), F = { y: g, flat: true };
    night(S, 'rgba(8,10,46,0.5)'); S.tint('#2a3a8a', 0.12, 1);
    S.props([
      ['sakura', X0 - 170, { h: 96, petals: 14, wind: 0.4, z: -2 }], ['sakura', X0 + 230, { h: 110, petals: 16, z: -2, v: 3 }],
      ['lantern', X0 - 110, { h: 50, col: 'gold' }], ['lantern', X0 + 150, { h: 50, col: 'gold' }],
      ['pipe', X0 - 10, { w: 110, h: 20, r: 6, valve: 72, vcol: 'gold', col: 'cream', z: -1.4 }], ['pipe', X0 + 100, { vert: true, h: 40, r: 5, col: 'cream', z: -1.5 }],
      ['sign', X0 - 40, { text: '空中花园', col: '#e8dcb0', tc: '#5a4a2a', h: 66, z: -1.6 }], ['banner', X0 + 190, { col: 'sky', sym: 'sky', h: 100, z: -2.5 }],
      ['rock', X0 + 128, { w: 18, h: 9, moss: true, z: 1 }], ['flag', X0 - 230, { col: 'sky', sym: 'sky', z: -2.4 }]
    ]);
    // the channel of the Sky's water: a long bright strip at the foot of the cistern; st.p = how far the violet has run
    const ch = { p: 0 };
    S.addDraw((c, cx, cy, t) => { const x0 = X0 - 20 - cx, y = g - 2 - cy; for (let x = 0; x < 200; x++) { const v = x < ch.p * 200; c.fillStyle = v ? ((x + (t >> 2)) % 7 ? '#8a5ad8' : '#d8b8ff') : ((x + (t >> 2)) % 9 ? '#5a9ad8' : '#cfeaff'); c.fillRect(Math.round(x0 + x), y, 1, 2); } if (ch.p > 0) { c.globalCompositeOperation = 'lighter'; soft(c, x0 + ch.p * 100, y, 30 + ch.p * 60, VIO, 0.22); c.globalCompositeOperation = 'source-over'; } }, -0.8);
    glowAt(S, X0 - 110, g - 50, 40, '#ffd98a', 0.18); glowAt(S, X0 + 150, g - 50, 40, '#ffd98a', 0.18);
    // the garden's wooden water bucket at the channel head: bk.p = how much of its water has turned violet (a curl from the middle)
    const bk = { x: X0 + 47, p: 0 };
    S.addDraw((c, cx, cy, t) => { const X = Math.round(bk.x - cx), Y = Math.round(g - cy), w = 14, h = 12;
      R(c, '#2a1a0c', X - (w >> 1) - 1, Y - h - 1, w + 2, h + 1); R(c, '#7a5230', X - (w >> 1), Y - h, w, h); R(c, '#9a6a3e', X - (w >> 1), Y - h, 2, h);
      for (let k = 1; k < 5; k++) R(c, '#5a3a20', X - (w >> 1) + k * 3, Y - h + 2, 1, h - 2);
      R(c, '#3a3a44', X - (w >> 1), Y - h + 2, w, 1); R(c, '#3a3a44', X - (w >> 1), Y - 3, w, 1);
      // the water: blue, with a violet curl spreading out from the middle as p grows
      const ww = w - 2, cxm = X, r = bk.p * (ww / 2 + 1);
      for (let i = 0; i < ww; i++) { const xx = X - (ww >> 1) + i, d = Math.abs(xx - cxm + Math.sin(t * 0.2 + i) * 1.2), v = d < r; R(c, v ? ((i + (t >> 3)) % 4 ? '#8a5ad8' : '#e0c8ff') : ((i + (t >> 3)) % 5 ? '#4a8ad0' : '#cfeaff'), xx, Y - h + 1, 1, 2); }
      if (bk.p > 0.02) { c.globalCompositeOperation = 'lighter'; soft(c, X, Y - h, 6 + 10 * bk.p, VIO, 0.35 * bk.p); c.globalCompositeOperation = 'source-over'; }
      if (bk.p > 0.98) for (let k = 0; k < 3; k++) R(c, (k + (t >> 2)) % 2 ? '#b48cff' : '#e0c8ff', X + (w >> 1), Y - h + 2 + ((k * 4 + (t >> 1)) % (h - 1)), 1, 1); }, -0.7);
    // the mist wheel at the cistern head: a great bronze wheel that turns at dawn and makes the fountains breathe
    S.addDraw((c, cx, cy, t) => { const x = Math.round(X0 + 100 - cx), y = Math.round(g - 54 - cy), r = 20, a0 = t * 0.004;
      c.strokeStyle = '#5a3e1a'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.stroke(); c.strokeStyle = '#c8963a'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.stroke();
      c.strokeStyle = '#a87a2a'; c.lineWidth = 1; for (let k = 0; k < 8; k++) { const a = a0 + k * 0.785; c.beginPath(); c.moveTo(x, y); c.lineTo(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r)); c.stroke(); R(c, '#ffe08a', Math.round(x + Math.cos(a) * r) - 1, Math.round(y + Math.sin(a) * r) - 1, 2, 2); }
      R(c, '#ffe08a', x - 2, y - 2, 4, 4); c.lineWidth = 1; }, -1.45);
    const fake = S.add('double', Object.assign({ sheet: 'kael', x: X0 + 236, face: -1, pose: 'idle', team: 'e', noAim: true }, F));
    // the violet ampoule in his hand
    const amp = { on: 0 }; S.addDraw((c, cx, cy, t) => { if (!amp.on || fake.hidden) return; const x = Math.round(fake.x + fake.face * 10 - cx), y = Math.round(fake.y - 22 - cy);
      R(c, '#2a2a34', x - 1, y - 5, 3, 7); R(c, VIO, x, y - 3, 1, 4); c.globalCompositeOperation = 'lighter'; soft(c, x, y - 1, 7, VIO, 0.5 + 0.2 * Math.sin(t * 0.2)); c.globalCompositeOperation = 'source-over'; }, 1.2);
    const nyra = S.add('nyra', Object.assign({ x: X0 - 222, face: 1, pose: 'idle' }, F));
    S.camSet(X0 + 40, g - 70, 1.25); S.camTo(X0 + 30, g - 60, 1.32, 200, 'lin'); S.place('奥蕾莉亚 · 空中花园', '同一时刻 · 雾轮旁'); yield 70;
    // he walks in like he owns the place, and goes straight to the wheel: the camera walks with him in a mid shot
    S.go(fake, X0 + 62, 0.75, 'walk'); const trk = S.fork(function* () { for (; ;) { S.shot(fake, 2.4, 0, -22); yield 1; } }); yield* arrive(fake); S.kill(trk); fake.face = -1; yield 20;
    amp.on = 1; S.pose(fake, 'reach'); S.shot(fake, 2.8, 0, -10); yield 30;
    // violet from the hand, into the water: no sound at all
    const drip = S.fork(function* () { for (; ;) { fx.spark(fake.x - 12, g - 20, VIO, 3, 1.2); yield 4; } });
    S.camTo(S.cam.x - 10, S.cam.y + 6, S.cam.z * 1.05, 120, 'lin'); yield 30;
    // close on the garden's water bucket under his hand: clear blue, and the violet curling through it until it is all violet;
    // then it brims over into the channel
    S.camSet(X0 + 50, g - 16, 5.0); S.camTo(X0 + 48, g - 15, 5.4, 130, 'lin'); S.tween(bk, { p: 1 }, 110, 'lin'); yield 112;
    S.tween(ch, { p: 1 }, 260, 'lin'); fx.spark(bk.x, g - 13, VIO, 8, 1); yield 30;
    // his face slips for a blink: the dock hand from the champion's party looks out of it, then the champion again
    S.shot(fake, 3.4, 0, -2); yield 12; S.flash(VIO, 6); fake.sheet = DOCK; fake.glow = VIO; S.sfx('tele'); yield 10; fake.sheet = 'kael'; fake.glow = null; yield 22;
    // he hums while it runs: soft, not very good, and the last note goes down
    hum(S, fake, -1);
    yield* say(S, fake, '♪ 三层，同一天，同一片光……夜里，同一口——钟。 ♪', { name: '？？？', shot: false, cps: 8, hold: 10 });
    amp.on = 0;
    // Nyra, who could not sleep after the final, on the avenue
    S.frame([nyra, P(X0 - 104, g)], { frames: 0, zmax: 2.3 }); yield* S.walk(nyra, X0 - 128, 0.8); S.emote(nyra, '?', 50); yield 30;
    S.frame([nyra, fake], { frames: 30, zmax: 1.9 }); yield 30; S.go(nyra, X0 - 70, 0.8, 'walk'); yield* arrive(nyra);
    yield* say(S, 'nyra', '……凯尔？', { pose: 'talk', to: fake, shot: false, cps: 9 });
    S.kill(drip); fake.face = -1; S.pose(fake, 'idle'); S.shot(fake, 'close', 0, -6); yield 50;
    S.frame([nyra, fake], { frames: 0, zmax: 2.4 });
    yield* say(S, 'nyra', '深线的冠军，半夜跑到天上来喝水？', { pose: 'cross', shot: false, keep: true });
    // he lifts a hand: a violet flash, and not a sound with it
    S.shot(fake, 'close', 0, -8); S.music('silence'); yield 30; S.pose(fake, 'cast'); yield 10;
    S.flash(VIO, 26); fx.ring(fake.x - 10, g - 26, VIO, 4, 90, 30); fx.spark(fake.x - 10, g - 26, '#efe2ff', 24, 3);
    S.frame([nyra, fake], { frames: 0, zmax: 2.4 }); S.pose(nyra, 'guard'); nyra.tremble = 1; yield 8; fake.hidden = true; yield 40; nyra.tremble = 0;
    S.pose(nyra, 'shock'); S.emote(nyra, '!', 40); S.frame([nyra, P(X0 + 60, g)], { frames: 0, zmax: 2.2 }); yield 50;
    // she kneels by the water; it is the wrong colour
    S.go(nyra, X0 + 30, 0.8, 'walk', 'kneel'); yield* arrive(nyra); S.pose(nyra, 'kneel'); S.shot(nyra, 3, 0, 0); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 160, 'lin'); yield 40;
    yield* say(S, 'nyra', '……没有声音。', { pose: 'kneel', shot: false, keep: true, cps: 8, hold: 20 });
    // she fills her flask from the channel without letting the water touch her skin
    S.pose(nyra, 'reach'); fx.spark(nyra.x + nyra.face * 10, g - 6, VIO, 4, 0.6); yield 50; S.pose(nyra, 'kneel'); yield 20;
    // the channel runs on, down into the gardens of the city
    S.music('dread'); S.camSet(X0 + 60, g - 30, 2); S.camTo(X0 + 200, g - 20, 2.2, 120, 'io'); yield 110;
    yield* S.close(30);
  });

  // ---- Aurelia, morning: the sick on the terrace
  scene('e10_d_sick', function* (S) {
    S.open(MV.P('aurelia'), { fade: 30 }); S.music('lore'); const g = S.set.ground + 7, F = { y: g, flat: true };
    S.tint('#6a8aff', 0.08, 1);
    S.props([['awning', 120, { w: 120, h: 58, col: 'white', col2: 'sky', y: g, z: -1.5 }], ['crate', 12, { n: 2, y: g, z: -1 }], ['lantern', 270, { h: 46, col: 'gold', y: g, z: -1.2 }],
      ['banner', 452, { col: 'sky', sym: 'sky', h: 100, y: g, z: -2 }], ['barrel', 472, { col: 'steel', y: g, z: -1 }]]);
    // the sick lie on mats under the awning, spread out in a row; the healer kneels at the head of the last
    const sick = [['kestra', 54, 1], ['child', 126, -1, 'kid'], ['zara', 198, -1]].map(d => S.add(d[0], Object.assign({ x: d[1], face: d[2], pose: 'sleep' }, d[3] ? { sheet: d[3] } : {}, F)));
    sick.forEach((a, i) => { S.bedroll(a.x, { col: ['#3b66ad', '#5a7aa8', '#4a5a9a'][i], mat: '#e8e2d0' }); });
    S.fork(function* () { for (let i = 0; ; i++) { yield 70; const a = sick[i % 3]; S.emote(a, 'sweat', 40); a.tremble = 1; yield 20; a.tremble = 0; } });
    const maren = S.add('maren', Object.assign({ x: 244, face: -1, pose: 'kneeldown', z: 0.2 }, F));
    // Halcyon's chief alchemist has set up between the mats: red into blue, a cloud of green smoke
    const elixa = S.add('elixa', Object.assign({ x: 296, face: -1, pose: 'cast', z: -0.6 }, F)); elixa.noAim = true;
    const flask = { on: 1, who: null }; S.addDraw((c, cx, cy, t) => { if (!flask.on || !flask.who) return; const a = flask.who, x = Math.round(a.x + a.face * 9 - cx), y = Math.round(a.y - 24 - cy);
      R(c, '#2a2a34', x - 1, y - 6, 4, 8); R(c, VIO, x, y - 4, 2, 5); c.globalCompositeOperation = 'lighter'; soft(c, x + 1, y - 2, 8, VIO, 0.45 + 0.2 * Math.sin(t * 0.25)); c.globalCompositeOperation = 'source-over'; }, 1.2);
    S.fork(function* () { for (let i = 0; ; i++) { yield 40; if (elixa.pose === 'cast') fx.spark(elixa.x - 8, elixa.y - 26, i % 2 ? '#7aff9a' : '#c8ffd8', 2, 0.5); } });
    const aldric = S.add('aldric', Object.assign({ x: 338, face: -1, pose: 'cross' }, F)), isolde = S.add('isolde', Object.assign({ x: 384, face: -1, pose: 'cross' }, F)), nyra = S.add('nyra', Object.assign({ x: 436, face: -1, pose: 'headdown' }, F));
    S.camSet(240, 128, 1.04); S.camTo(244, 150, 1.12, 200, 'io'); S.place('奥蕾莉亚 · 医者露台', '第二天清晨'); yield 70;
    S.frame([sick[0], maren], { frames: 0, zmax: 3.2, margin: 16 }); S.aura(maren, '#8affc8', 80); yield 30;
    yield* say(S, 'maren', '清早在空中花园吸过水雾的，全倒下了。雾里，有紫光。', { pose: 'kneeldown', shot: false, keep: true });
    S.shot(aldric, 3.4, 0, 0); S.pose(aldric, 'headdown'); yield 20;
    yield* say(S, 'aldric', '七十三个人。我发过誓，护着这城里的每一口水。', { pose: 'headdown', shot: false, after: 'cross' });
    isolde.face = 1; S.shot(isolde, 3.4, 0, 6);
    yield* say(S, 'isolde', '妮拉看见他了。昨天才戴上花环的冠军。', { pose: 'point', to: nyra, shot: false, after: 'cross' });
    S.shot(nyra, 'close', 0, -4); yield 20;
    yield* say(S, 'nyra', '我看见的，是他的脸。', { pose: 'headdown', shot: false, keep: true });
    S.pose(nyra, 'lookup'); S.frame([isolde, nyra], { frames: 0, zmax: 3.0 });
    yield* say(S, 'nyra', '……可他抬手的时候，没有雷声。', { pose: 'lookup', shot: false, keep: true, hold: 10 });
    S.shot(isolde, 'close', 0, 4); S.pose(isolde, 'cross');
    yield* say(S, 'isolde', '下毒，从来不出声。', { pose: 'cross', shot: false, keep: true, hold: 8 });
    S.frame([aldric, isolde, nyra], { frames: 0, zmax: 2.2 }); aldric.face = 1; yield 14;
    yield* say(S, 'aldric', '总监天一亮就签了逮捕令。下去，把冠军带上来受审。', { pose: 'command', shot: false, after: 'idle' });
    yield* say(S, 'aldric', '按誓言来。不按怒气。', { shot: false, cps: 9 });
    // the two knights go; she stays a beat, then follows
    aldric.face = 1; isolde.face = 1; isolde.z = 1; S.go(isolde, 560, 1.1, 'walk'); yield 20; S.go(aldric, 560, 1.1, 'walk'); yield 50;
    nyra.face = 1; S.shot(nyra, 'close', 0, -4); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 90, 'lin'); yield 40;
    yield* say(S, 'nyra', '你们先下去。我随后到。有样东西，我想再听一遍。', { pose: 'cross', shot: false, keep: true, cps: 11 });
    // she crosses the terrace to the alchemist's table with the flask from the channel
    nyra.face = -1; S.pose(nyra, 'idle'); S.go(nyra, 334, 0.8, 'walk', 'idle'); const nt0 = S.fork(function* () { for (; ;) { S.frame([nyra, elixa], { frames: 0, zmax: 2.6, margin: 20 }); yield 1; } }); yield* arrive(nyra); S.kill(nt0); nyra.face = -1; elixa.face = 1; S.pose(elixa, 'idle');
    flask.who = nyra; S.pose(nyra, 'offer'); S.frame([nyra, elixa], { frames: 0, zmax: 3.4, margin: 12 });
    yield* say(S, 'nyra', '雾轮边的水渠里打的。昨晚，天亮前。', { pose: 'offer', shot: false, keep: true });
    S.pose(nyra, 'idle'); flask.who = elixa; S.pose(elixa, 'reach'); S.shot(elixa, 3.2, 0, 6); yield 50;
    yield* say(S, 'elixa', '这是……拿火血清做的底子。我的。', { pose: 'reach', shot: false, keep: true });
    yield* say(S, 'elixa', '有人把我的东西，整个翻了个里朝外。', { pose: 'reach', shot: false, keep: true });
    S.frame([elixa, nyra], { frames: 0, zmax: 2.6 });
    yield* say(S, 'nyra', '能翻回来吗？', { pose: 'cross', shot: false, keep: true, cps: 9 });
    // she looks down the rows of mats, at the child
    S.shot(sick[1], 3.4, 0, 0); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 70, 'lin'); yield 50;
    S.shot(elixa, 3.2, 0, 6); S.pose(elixa, 'cast'); flask.on = 0;
    yield* say(S, 'elixa', '给我到黄昏。', { pose: 'cast', shot: false, keep: true, cps: 8, hold: 10 });
    yield* S.close(24);
  });

  // ---- Deepline, morning: a blade over a sleeper
  scene('e10_e_arrest', function* (S) {
    S.open('slums', { off: 0, fade: 26 }); S.bounds(16, 640); S.music('tension'); const g = S.gy(300), F = { y: g, flat: true };
    lift(S, 0.14, [300, 520], g); square(S, 'day');
    S.prop('campfire', 300, { w: 6, smoke: true, z: 0.5 });
    const nami = S.add('nami', { x: 244, face: 1, pose: 'sleep' }), kael = S.add('kael', { x: 352, face: -1, pose: 'sleep' }), sen = S.add('sen', { x: 412, face: -1, pose: 'sleep' });
    const up = a => { a.oy = 0; a.shadow = true; a.z = 0.6; };
    S.bedroll(244, { col: '#2f6a8a', mat: '#bfb698', len: 46, face: 1, cover: 0.86 }); S.bedroll(352, { col: '#7a5a3a', zz: true }); S.bedroll(412, { col: '#8a3a4a', len: 46, face: -1, cover: 0.86 });
    const isolde = S.add('isolde', Object.assign({ x: 720, face: -1 }, F)), aldric = S.add('aldric', Object.assign({ x: 760, face: -1 }, F));
    // a small bird of glittering ice on the edge of his bedroll, by his head, reading his face
    const fal = { x: 372, y: g - 4, on: 'perch', dir: -1 };
    S.addDraw((c, cx, cy, t) => { if (!SW.isoldeFalcon || !SW.isoldeFalcon.falcon) return; if (fal.on === 'wrist') { fal.x = isolde.x + isolde.face * 9; fal.y = isolde.y - 24; fal.dir = isolde.face; }
      SW.isoldeFalcon.falcon(c, Math.round(fal.x - cx), Math.round(fal.y - cy), 10, fal.dir, fal.on === 'fly' ? { flap: (t % 16) / 16 } : { perch: true }); }, 1);
    const ferra = S.add('ferra', Object.assign({ x: -30, face: 1 }, F)), rook = S.add('rook', Object.assign({ x: -60, face: 1 }, F)), fenn = S.add('fenn', Object.assign({ x: -90, face: 1 }, F)), sable = S.add('sable', Object.assign({ x: -120, face: 1 }, F));
    S.camSet(330, g - 18, 2.4); S.camTo(336, g - 18, 2.6, 150, 'lin'); S.place('深线', '同一个早晨'); yield 80;
    // boots in the square: the Sky has come down. The swordsman is up before they reach the fire.
    S.go(isolde, 462, 1, 'walk'); S.go(aldric, 530, 1, 'walk'); S.frame([sen, P(560, g)], { frames: 0, zmax: 2 }); yield 50;
    S.emote(sen, '!', 40); yield 20; yield* rise(S, sen, 'guard'); up(sen); sen.face = 1; S.sfx('swing');
    S.frame([kael, sen, isolde], { frames: 60, zmax: 2.4 }); yield* arrive(isolde); isolde.face = -1; S.pose(isolde, 'point'); yield 30;
    S.shot(isolde, 'close', 0, -6);
    yield* say(S, 'isolde', '让开，剑客。我找的是你们的冠军。', { pose: 'point', shot: false, keep: true });
    // the champion opens his eyes on the point of a staff
    S.shot(kael, 3.4, 0, 6); yield 30; S.pose(kael, 'kneelup'); S.emote(kael, '?', 40); S.pose(nami, 'kneelup'); yield 30;
    yield* say(S, 'kael', '……天上的人，送早饭来了？', { pose: 'kneelup', shot: false, keep: true });
    S.frame([kael, sen, isolde], { frames: 0, zmax: 2.4 });
    yield* say(S, 'isolde', '七十三个人，今早吸了你下的毒。', { pose: 'point', shot: false, keep: true });
    yield* MV.ep10.wake(S, kael); yield* rise(S, kael, 'idle'); up(kael); kael.face = 1; S.frame([kael, isolde], { frames: 0, zmax: 2.6 });
    fal.on = 'fly'; fal.dir = 1; S.sfx('swing'); S.tween(fal, { x: isolde.x + isolde.face * 9, y: isolde.y - 24 }, 30, 'io', () => { fal.on = 'wrist'; });
    yield* say(S, 'kael', '我昨晚在这儿。睡觉。', { pose: 'cross', shot: false, keep: true });
    S.pose(nami, 'idle'); up(nami); nami.face = 1; S.frame([nami, kael], { frames: 0, zmax: 2.5 });
    yield* say(S, 'nami', '他打呼噜，像漏气的泵。我一夜没睡好——我作证。', { pose: 'talk2', shot: false, after: 'cross' });
    S.frame([kael, sen], { frames: 0, zmax: 2.6 }); sen.face = -1; S.pose(sen, 'cross');
    yield* say(S, 'sen', '他睡在我们两人中间。整夜。', { pose: 'cross', shot: false, keep: true });
    sen.face = 1; S.shot(isolde, 'close', 0, -6);
    yield* say(S, 'isolde', '深线的人，替深线作证。', { pose: 'cross', shot: false, keep: true });
    // Deepline wakes up behind its champion
    S.music('threat'); S.go(ferra, 196, 1.8, 'run', 'angry'); S.go(rook, 160, 1.8, 'run', 'angry'); S.go(fenn, 128, 1.8, 'run', 'guard'); S.go(sable, 92, 1.8, 'run', 'cross');
    S.frame([P(80, g), P(270, g)], { frames: 30, zmax: 1.8 }); yield 70; S.emote(ferra, 'anger', 50);
    S.frame([aldric, isolde], { frames: 0, zmax: 2.2 }); S.pose(aldric, 'guard'); S.emote(aldric, '...', 40); yield 40;
    // he moves the swordsman aside with one hand: this one is his
    S.frame([kael, sen, isolde], { frames: 0, zmax: 2.4 }); sen.z = -0.6; sen.face = -1; S.go(sen, 326, 0.9, 'walk', 'cross'); yield 30; S.go(kael, 418, 0.8, 'walk', 'idle'); yield* arrive(sen); sen.face = 1; yield* arrive(kael); kael.face = 1;
    S.frame([kael, isolde], { frames: 0, zmax: 2.6 });
    yield* say(S, 'isolde', '冠军。让我看看，你是怎么赢的。', { pose: 'command', shot: false, after: 'guard' });
    S.shot(kael, 'close', 0, 8); S.pose(kael, 'guard'); S.aura(kael, THUN, 40); S.sfx('charge');
    yield* say(S, 'kael', '好。看清楚。', { pose: 'guard', shot: false, keep: true, cps: 10 });
    S.frame([kael, isolde], { frames: 0, zmax: 1.8 }); S.pose(isolde, 'guard'); S.speedLines(true, '#ffffff'); yield 24; S.speedLines(false);
    S.pose(kael, 'dash'); S.pose(isolde, 'dash'); S.sfx('dash'); for (let i = 0; i < 6; i++) { kael.x += 2; isolde.x -= 2; yield 1; }
    S.flash('#fff', 8); S.shake(6, 10); S.sfx('heavy'); yield 6;
  });
  // ---- one step from war: Nyra checks
  scene('e10_g_check', function* (S) {
    S.open('slums', { off: 0, fade: 18, col: '#fff' }); S.bounds(16, 640); S.music('threat'); const g = S.gy(300), F = { y: g, flat: true };
    lift(S, 0.14, [300, 520], g); const props = square(S, 'day'), car = props[9];
    const ko = MV.e6ko, d = ko && ko[0] > ko[1] ? -1 : 1;   // d = 1: Kael on the left of her
    // C = the middle of the stand-off, chosen so Deepline's line stands in open floor (clear of the water station and the car)
    const C = d > 0 ? 400 : 225;
    // a rusted pillar of the square, behind the champion: the target for the thunder Nyra asks to hear
    const pillar = S.prop('pipe', C - 95 * d, { vert: true, h: 64, r: 6, col: 'rust', valve: false, z: -0.4 });
    const kael = S.add('kael', Object.assign({ x: C - 40 * d, face: d, pose: 'idle' }, F)), isolde = S.add('isolde', Object.assign({ x: C + 40 * d, face: -d, pose: 'kneeldown' }, F));
    const aldric = S.add('aldric', Object.assign({ x: C + 112 * d, face: -d, pose: 'guard' }, F));
    const ferra = S.add('ferra', Object.assign({ x: C - 180 * d, face: d, pose: 'angry' }, F)), rook = S.add('rook', Object.assign({ x: C - 208 * d, face: d, pose: 'angry', z: -0.5 }, F)), fenn = S.add('fenn', Object.assign({ x: C - 288 * d, face: d, pose: 'guard', z: -0.5 }, F)), sable = S.add('sable', Object.assign({ x: C - 315 * d, face: d, pose: 'cross', z: -0.8 }, F));
    const sen = S.add('sen', Object.assign({ x: C - 235 * d, face: d, pose: 'guard', z: -1 }, F)), nami = S.add('nami', Object.assign({ x: C - 262 * d, face: d, pose: 'cross', z: -1.1 }, F));
    const nyra = S.add('nyra', Object.assign({ x: C + 330 * d, face: -d, pose: 'run' }, F));
    S.shot(isolde, 'close', 0, 0); isolde.tremble = 1; yield 40; isolde.tremble = 0;
    S.frame([kael, isolde, aldric], { frames: 0, zmax: 2.4 }); yield 20;
    // the knight takes the step his comrade could not
    S.sfx('swing'); S.go(aldric, C + 88 * d, 0.8, 'walk', 'guard'); yield* arrive(aldric); S.pose(aldric, 'guard');
    yield* say(S, 'aldric', '够了。下一个，是我。', { pose: 'guard', shot: 'close', dx: 0, keep: true });
    // the beaten knight lifts her head at her comrade's voice
    S.shot(isolde, 3.2, 0, 0); S.pose(isolde, 'kneelup'); yield 34;
    // and Deepline answers as one
    S.frame([rook, ferra, kael], { frames: 0, zmax: 2.5 }); S.pose(ferra, 'angry'); S.pose(rook, 'guard'); S.pose(sable, 'guard');
    yield* say(S, 'ferra', '天上的剑，在深线的地上拔？', { pose: 'point', shot: false, after: 'angry' });
    S.frame([ferra, sable], { frames: 0, zmax: 2.4, margin: 30 });
    yield* say(S, 'rook', '我们一个都没睡醒——可我们全都在！', { pose: 'shout', shot: false, after: 'guard', cps: 15 });
    S.frame([ferra, aldric], { frames: 0, zmax: 1.6 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.06, 60, 'lin'); [kael, aldric, ferra, rook, fenn].forEach(a => { a.tremble = 1; }); S.sfx('charge'); yield 46; [kael, aldric, ferra, rook, fenn].forEach(a => { a.tremble = 0; });
    // a voice from the stair: she runs in between the two lines
    S.music('hit'); S.sfx('dash');
    yield* S.say('nyra', '住手——！', { shot: false, cps: 20, hold: -24 });
    S.frame([kael, P(C + 260 * d, g)], { frames: 0, zmax: 1.5 }); S.go(nyra, C, 2.8, 'run', 'command'); S.frame([kael, aldric], { frames: 60, zmax: 2.1 }); yield* arrive(nyra); nyra.face = -d; S.pose(nyra, 'command'); S.pose(aldric, 'idle'); yield 20;
    S.music('tension');
    S.frame([nyra, aldric], { frames: 0, zmax: 2.6 });
    yield* say(S, 'nyra', '先听。', { pose: 'command', to: aldric, shot: false, keep: true, cps: 8 });
    // the old knight lowers his sword: he will listen
    S.shot(aldric, 2.8, 0, 0); S.pose(aldric, 'cross'); S.sfx('swing'); yield 34;
    nyra.face = -d; S.frame([kael, nyra], { frames: 0, zmax: 3.3 });
    yield* say(S, 'nyra', '你的雷，我在台阶上就听见了。再打一次——我要看清它的颜色。', { pose: 'talk2', to: kael, shot: false, after: 'idle' });
    S.shot(kael, 4.4, 0, 0);
    yield* say(S, 'kael', '……颜色？', { pose: 'think', shot: false, keep: true });
    S.shot(nyra, 4.6, 0, 0);
    yield* say(S, 'nyra', '就一次。', { pose: 'cross', shot: false, keep: true, cps: 8 });
    // Storm Pierce, straight up into the rock roof of Deepline: the loudest thing a cave can do is echo
    const st = { on: 0 }; handCharge(S, kael, st); kael.noAim = true;
    // he turns his back on the knights and squares up to the old pillar
    S.pose(nyra, 'idle'); kael.face = -d; S.frame([kael, P(pillar.x, g)], { frames: 0, zmax: 2.6 }); yield 20;
    S.pose(kael, 'charge'); st.on = 1; S.sfx('charge'); S.shot(kael, 3.2, 0, -d * 10); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.08, 60, 'lin'); kael.tremble = 1;
    S.fork(function* () { for (let i = 0; i < 6; i++) { S.sfx('zap'); fx.spark(kael.x + kael.face * 11, kael.y - 24, THUN, 5, 2); yield 10; } }); yield 50; kael.tremble = 0;
    yield* MV.ep10.pierce(S, kael); S.cutin('kael', 64, { side: d > 0 ? 'r' : 'l' }); S.tint('#05040a', 0.7, 8); S.fork(function* () { yield 58; S.tint('#05040a', 0, 8); }); yield 30;
    yield* S.say('kael', '雷穿！', { shot: false, cps: 20, hold: -26, gap: 0 }); S.tint('#05040a', 0, 6);
    // the dash: low and straight, the charged hand first
    S.frame([kael, P(pillar.x, g)], { frames: 0, zmax: 2.5 }); S.pose(kael, 'dash'); S.sfx('dash'); S.speedLines(true, THUN); fx.dust(kael.x, g, 4, d);
    { const sh = SW.mvSheet('kael', 'dash') || 'kael', x0 = kael.x, x1 = pillar.x + d * 16; for (let i = 1; i <= 8; i++) { kael.x = x0 + (x1 - x0) * i / 8; if (i % 2 === 0) fx.ghost(sh, 'dash', 0, kael.x, kael.y, kael.face < 0); yield 1; } }
    // the pierce: the hand goes into the iron, the lightning comes out of the other side
    st.on = 0; S.pose(kael, 'special', 1); S.speed = 0.4; pillar.wob = 40;
    { const hx = kael.x + kael.face * 12, hy = g - 26; S.bolt(hx, hy, hx + kael.face * 34, hy - 4, THUN); S.bolt(hx, hy - 4, hx + kael.face * 26, hy - 34, '#fff6c8'); S.bolt(hx, hy + 2, hx + kael.face * 22, hy + 20, THUN);
      S.flash('#fff6c8', 8); S.shake(10, 40); S.sfx('explode'); fx.ring(pillar.x, hy, THUN, 4, 26, 16); fx.spark(pillar.x, hy, THUN, 26, 4); fx.spark(pillar.x, hy, '#c9b48a', 12, 3); }
    yield 14; S.speed = 1; S.speedLines(false);
    // the echo: the cave roof of Deepline answers, grit falling all over the square
    S.fork(function* () { for (let i = 0; i < 16; i++) { fx.debris(C - 120 + ((i * 53) % 240), g - 170, '#8a7a66', 2); if (i % 4 === 0) S.sfx('land'); yield 5; } });
    yield 24; S.pose(kael, 'guard');
    [ferra, rook, fenn, sable, aldric, sen, nami].forEach(a => { S.pose(a, 'shock'); }); S.pose(isolde, 'kneelup'); S.frame([kael, nyra, aldric], { frames: 0, zmax: 2 }); S.camTo(S.cam.x, S.cam.y - 6, S.cam.z, 60, 'lin'); yield 40;
    S.pose(kael, 'idle'); kael.face = d; S.go(kael, C - 74 * d, 0.8, 'walk', 'idle');
    // Deepline has never seen its champion's hand from this close: the fists come down
    S.frame([ferra, sen, rook], { frames: 0, zmax: 2.6 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.04, 60, 'lin'); yield 30; S.pose(ferra, 'idle'); S.pose(rook, 'idle'); S.pose(sen, 'cross'); yield 26;
    // she has her eyes shut, listening to the echo
    S.shot(nyra, 5.0, 0, -12 * d); S.pose(nyra, 'headdown'); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 120, 'lin'); yield 30;
    // while she names it, the people who heard it: the beaten knight lifts her head, the old knight looks at the champion's hand
    S.fork(function* () { yield 70; S.shot(isolde, 4.4, 0, 0); S.pose(isolde, 'kneelup'); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 80, 'lin'); yield 64; S.shot(aldric, 4.2, 0, 0); S.pose(aldric, 'think'); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 80, 'lin'); yield 70; S.shot(nyra, 5.2, 0, -12 * d); S.pose(nyra, 'lookup'); });
    yield* say(S, 'nyra', '……金的。这么响。大比那天，我输给的，就是它。', { pose: 'headdown', shot: false, keep: true });
    // she crosses to the knights with it
    S.pose(nyra, 'idle'); nyra.face = d; [fenn, sable, nami].forEach(a => S.pose(a, 'idle')); S.pose(aldric, 'cross'); S.go(nyra, C + 8 * d, 0.6, 'walk', 'talk2');
    const ntk = S.fork(function* () { for (let i = 0; i < 60; i++) { S.frame([nyra, aldric, isolde], { frames: 0, zmax: 2.6 }); yield 1; } });
    yield* say(S, 'nyra', '昨晚雾轮边那只手，是紫的。一点声音都没有。', { pose: 'talk2', to: aldric, shot: false, after: 'cross' }); S.kill(ntk);
    // one more test: the anthem's last line. She turns round on the champion: the two of them in one frame
    nyra.face = -d; S.frame([kael, nyra], { frames: 0, zmax: 3.2 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 90, 'lin');
    yield* say(S, 'nyra', '现在，唱国歌。', { pose: 'point', to: kael, shot: false, after: 'cross', cps: 9 });
    S.shot(kael, 5.0, 0, 0); S.emote(kael, '?', 40);
    yield* say(S, 'kael', '啊？现在？', { pose: 'shock', shot: false, cps: 10 });
    // over her answer, Deepline's swordsman and the sea-girl trade a look
    nami.face = d; sen.face = d; S.frame([nami, sen], { frames: 0, zmax: 3.2, margin: 26 }); S.emote(nami, '?', 50); S.fork(function* () { yield 30; sen.face = -d; S.pose(sen, 'cross'); });
    yield* say(S, 'nyra', '最后一句。', { shot: false, cps: 8 });
    S.shot(kael, 5.4, 0, 0); S.shake(1, 10);
    yield* say(S, 'kael', '我不会词！', { pose: 'shout', shot: false, cps: 10 });
    // the beaten knight gets up off her knee to hear this
    S.frame([nyra, isolde], { frames: 0, zmax: 3.4 }); S.fork(function* () { yield 24; yield* rise(S, isolde, 'cross'); isolde.face = -d; });
    yield* say(S, 'nyra', '那就哼调子。最后一句，多响都行。', { pose: 'cross', shot: false, keep: true });
    // he fills his chest (a breath you can see), and sings it loud and flat to the cave roof; the square winces; the last
    // note goes up so hard it cracks: three angles on one line
    const br = { n: 0 }; S.addDraw((c, cx, cy, t) => { if (br.n <= 0) return; br.n--; const k = 1 - br.n / 40, x = kael.x + kael.face * (7 + k * 10) - cx, y = kael.y - 41 - k * 6 - cy; c.globalAlpha = 0.7 * (1 - k); c.fillStyle = '#e8eef8'; c.fillRect(Math.round(x), Math.round(y), 3, 2); c.fillRect(Math.round(x + kael.face * 3), Math.round(y - 2), 2, 2); c.globalAlpha = 1; }, 4);
    S.shot(kael, 3.6, 0, -8 * d); S.pose(kael, 'idle'); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.04, 60, 'lin'); yield 10; yield* MV.ep10.sing(S, kael); kael.oy = -1; S.sfx('swing'); yield 26; kael.oy = 0; br.n = 40; S.pose(kael, 'lookup'); yield 14; hum(S, kael, 1);
    S.fork(function* () { yield 80; S.frame([rook, ferra, fenn], { frames: 0, zmax: 2.6 }); S.pose(rook, 'shock'); S.emote(rook, 'sweat', 50); S.emote(ferra, 'anger', 40); yield 70; S.pose(rook, 'idle'); S.shot(kael, 6.0, 0, 0); S.cam.y += 4; S.tween(S.cam, { z: S.cam.z * 1.12, y: S.cam.y - 6 }, 160, 'io'); hum(S, kael, 1);
      // and the last note: low behind him, the camera follows the gold note up toward the rock roof
      yield 120; S.camSet(kael.x - 10 * d, kael.y - 40, 2.8); S.camTo(kael.x - 10 * d, kael.y - 64, 2.5, 140, 'io'); note(S, kael.x + kael.face * 5, kael.y - 42, 1, THUN, 150); S.fork(function* () { yield 40; note(S, kael.x + kael.face * 8, kael.y - 60, 1, THUN, 150); }); });
    yield* say(S, 'kael', '♪ 一样的饼……夜里，同一口——光——！ ♪', { pose: 'lookup', shot: false, keep: true, cps: 8, hold: 10 });
    S.pose(kael, 'idle'); nami.face = d; S.frame([nami, sen], { frames: 0, zmax: 3.2, margin: 30 });
    yield* say(S, 'nami', '……这是对耳朵犯罪。', { pose: 'cross', shot: false, keep: true });
    // her head comes up on it: one look
    S.shot(nyra, 6.4, 0, -12 * d); S.pose(nyra, 'headdown'); S.fork(function* () { yield 30; S.pose(nyra, 'lookup'); S.emote(nyra, '!', 30); });
    yield* say(S, 'nyra', '……往上走了。', { pose: 'headdown', shot: false, keep: true, cps: 8, hold: 10 });
    // her reasoning: on her, then the knight's face, then the champion's as it lands
    // she paces as she works it out, a few steps along the line; the camera walks with her
    nyra.face = -d; S.go(nyra, nyra.x - 18 * d, 0.45, 'walk', 'talk2'); S.fork(function* () { for (let i = 0; i < 100; i++) { S.shot(nyra, 4.2 + i * 0.006, 0, -10 * d); yield 1; } yield 10; S.shot(isolde, 5.0, 0, 0); S.pose(isolde, 'think'); });
    yield* say(S, 'nyra', '雾轮边那个人，转身前哼过。最后一个音往下掉，差半个音。', { pose: 'talk2', shot: false, after: 'cross' });
    S.shot(nyra, 5.8, 0, -12 * d); S.tween(S.cam, { z: S.cam.z * 1.08 }, 260, 'lin');
    S.fork(function* () { yield 150; S.shot(kael, 5.8, 0, 0); S.pose(kael, 'think'); S.tween(S.cam, { z: S.cam.z * 1.06 }, 200, 'lin'); });
    yield* say(S, 'nyra', '那个声音我听过。候场通道，发号牌的桌子后面。还有昨天国歌的最后一个音，记分牌旁边。', { pose: 'cross', shot: false, keep: true });
    S.shot(kael, 6.4, 0, 0); S.pose(kael, 'shock');
    yield* say(S, 'kael', '那孩子。那个不眨眼的孩子。', { pose: 'shock', shot: false, keep: true });
    S.pose(kael, 'idle');
    // the swordsman and the sea-girl trade a look; behind them the leader steps out of the line
    sen.face = -d; nami.face = d; sable.z = 0.8; sable.face = d; S.go(sable, C - 118 * d, 1.1, 'walk', 'cross');
    S.frame([nami, sen], { frames: 0, zmax: 3.2, margin: 30 }); S.emote(nami, '...', 40); yield 34; sen.face = d; nami.face = d;
    S.shot(isolde, 5.0, 0, 0); S.pose(isolde, 'cross'); isolde.face = -d;
    yield* say(S, 'isolde', '……脸，是可以偷的？', { pose: 'think', shot: false, keep: true });
    yield* arrive(sable); sable.face = d; S.shot(sable, 4.4, 0, 4 * d); S.pose(fenn, 'idle');
    S.fork(function* () { yield 110; S.frame([kael, nyra], { frames: 0, zmax: 3.2 }); kael.face = -d; S.pose(kael, 'think'); S.emote(nyra, '...', 40); yield 90; S.shot(sable, 5.2, 0, 4 * d); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.06, 160, 'lin'); });
    yield* say(S, 'sable', '十年前，灯笼小组有个人，教过一个女孩一百张脸。我们的老师——佩尔。', { pose: 'cross', shot: false, keep: true });
    S.pose(kael, 'idle'); kael.face = d; S.shot(aldric, 'close', 0, 0); S.pose(aldric, 'shock'); S.emote(aldric, '!', 30); yield 24; S.pose(aldric, 'cross');
    yield* say(S, 'aldric', '佩尔是总监自己的密探头子。', { pose: 'point', shot: false, after: 'cross' });
    S.frame([sable, ferra], { frames: 0, zmax: 3.0 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.08, 200, 'lin');
    yield* say(S, 'sable', '他先是我们的，后来才是别人的。', { pose: 'cross', shot: false, keep: true });
    S.shot(aldric, 'close', 0, 0); yield 10;
    yield* say(S, 'aldric', '那就一起去问。剑，先欠着。', { pose: 'talk', shot: false, after: 'cross' });
    yield* arrive(kael); S.frame([kael, nyra], { frames: 0, zmax: 2.6 }); kael.face = d; yield 8; S.shot(kael, 4.6, 0, 0); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.1, 90, 'io');
    yield* say(S, 'kael', '天上的人，也会说"一起"？', { pose: 'cross', to: nyra, shot: false, keep: true });
    S.shot(nyra, 'close', 0, 0);
    yield* say(S, 'nyra', '大比上刚学的。', { pose: 'cross', shot: false, keep: true, hold: 10 });
    // Kael gives Isolde a hand up; Deepline lowers its fists
    S.frame([kael, aldric], { frames: 0, zmax: 2.4 }); kael.face = d; nyra.z = -0.8; S.go(nyra, C - 28 * d, 0.6, 'walk', 'idle'); S.go(kael, isolde.x - 34 * d, 0.8, 'walk', 'offer'); S.fork(function* () { yield* arrive(nyra); nyra.face = d; }); yield* arrive(kael); S.pose(kael, 'offer'); isolde.face = -d; yield 26;
    S.frame([kael, isolde], { frames: 0, zmax: 3.2 }); yield* MV.ep10.hand(S, kael); S.pose(isolde, 'offer'); S.sfx('land'); yield 40; S.pose(isolde, 'cross'); S.pose(kael, 'idle'); yield 30;
    yield* S.close(24);
  });

  // ---- the Pit: Pell and his strings
  scene('e10_h_pit', function* (S) {
    S.open('pit'); S.bounds(24, 462); S.music('battle'); const g = S.gy(240), F = { y: g, flat: true }, PX = 424;
    S.props([['torch', 40, { z: -1 }], ['torch', 456, { z: -1 }], ['barrier', 240, { w: 420, h: 18, z: -2, col: 'rust' }], ['crate', 60, { n: 2, z: 1 }], ['rubble', 300, { w: 22, z: 1.5 }], ['rack', 110, { w: 30, z: -1.5 }]]);
    const kael = S.add('kael', Object.assign({ x: -20, face: 1, z: 2 }, F)), aldric = S.add('aldric', Object.assign({ x: -60, face: 1, z: 1 }, F)), nyra = S.add('nyra', Object.assign({ x: -100, face: 1 }, F)), sable = S.add('sable', Object.assign({ x: -140, face: 1 }, F));
    const pell = S.add('pell', { sheet: pellSheet(), x: PX, face: -1, pose: 'command', faceFix: 'pell' });
    const th = [['thug', 330], ['brawler', 372]].map((d, i) => S.add('pit' + i, Object.assign({ sheet: d[0], x: d[1], face: -1, pose: 'guard', noAim: true, t: i * 11 }, F)));
    [kael, aldric, nyra, sable].forEach(a => { a.noAim = true; });
    const up = t => !t.hidden && !/fall|fallen|prone|down/.test(t.pose), cut = { on: 1 };
    S.addDraw((c, cx, cy, t) => { if (!cut.on) return; c.lineWidth = 1; th.forEach((f, i) => { if (!up(f)) return; c.strokeStyle = 'rgba(225,205,255,' + (0.5 + 0.25 * Math.sin(t * 0.2 + i)) + ')'; c.beginPath(); c.moveTo(pell.x - 8 - cx, pell.y - 40 - cy); c.quadraticCurveTo((pell.x + f.x) / 2 - cx, pell.y - 96 - cy, f.x - cx, f.y - 38 - cy); c.stroke(); }); }, 3);
    S.frame([th[0], pell], { frames: 0, zmax: 2.2, margin: 30 }); S.camTo(S.cam.x - 6, S.cam.y, S.cam.z * 1.05, 90, 'lin'); S.place('深坑竞技场', '佩尔的线'); yield 50;
    S.frame([P(80, g), P(240, g)], { frames: 0, zmax: 1.9 }); S.go(aldric, 140, 1.6, 'walk', 'idle'); S.go(nyra, 104, 1.6, 'walk', 'idle'); S.go(sable, 70, 1.6, 'walk', 'cross'); yield* S.walk(kael, 180, 1.7, 'walk'); yield* arrive(aldric);
    S.shot(pell, 'mid', 0, -10);
    yield* say(S, 'pell', '深线的冠军，带着天上的骑士下坑。稀客。', { pose: 'command', shot: false, keep: true });
    S.frame([kael, aldric], { frames: 0, zmax: 2.4 });
    yield* say(S, 'kael', '佩尔。谁在穿我的脸？', { pose: 'point', to: pell, shot: false, after: 'guard' });
    S.shot(pell, 'close', 0, -8); S.pose(pell, 'command'); S.sfx('charge'); S.emote(pell, 'sweat', 40); yield 30;
    // he answers with his strings: one dancer for each of them
    S.go(th[0], 252, 2.4, 'run', 'guard'); S.go(th[1], 300, 2.2, 'run', 'guard'); S.frame([kael, th[1]], { frames: 20, zmax: 1.9 }); S.pose(kael, 'guard'); yield* arrive(th[0]); yield* arrive(th[1]);
    // the knight steps past the champion: these strings are his to cut
    aldric.face = 1; aldric.z = 2.5; S.go(aldric, 212, 1.2, 'walk', 'guard'); S.frame([aldric, th[0], th[1]], { frames: 30, zmax: 2.1 }); yield* arrive(aldric); yield 6;
    yield* say(S, 'aldric', '这两根，我来剪。', { pose: 'guard', to: th[0], shot: false, keep: true });
    yield* S.fight(aldric, [th[0], th[1]], { zmax: 2.6, finisher: 'heavy', line: false });
    // the last dancer gets to one knee; the blade comes down and stops a finger from the throat. Then the oath.
    { const vic = th[1]; S.pose(vic, 'kneelup'); aldric.face = vic.x > aldric.x ? 1 : -1; S.go(aldric, vic.x - aldric.face * 54, 1.6, 'walk', 'guard'); yield* arrive(aldric); vic.face = -aldric.face;
      S.frame([aldric, vic], { frames: 0, zmax: 3.2 }); S.pose(aldric, 'a1', 0); yield 10; S.pose(aldric, 'a1', 1); S.sfx('swing'); yield 3; S.sfx('perfect'); S.freeze = 10; yield 1;
      S.frame([aldric, vic], { frames: 0, zmax: 3.6, margin: 8 }); fx.spark(vic.x - aldric.face * 7, vic.y - 34, '#e8f4ff', 6, 0.8); vic.tremble = 1; S.emote(vic, 'sweat', 50); yield 34;
      const hold = S.fork(function* () { for (; ;) { S.pose(aldric, 'a1', 1); yield 1; } });
      yield* say(S, 'aldric', '誓言在上。线，断了。', { pose: 'a1', shot: false, keep: true, cps: 9 });
      S.kill(hold); vic.tremble = 0; S.pose(aldric, 'cross'); S.sfx('land'); yield 12; }
    cut.on = 0; S.music('calm'); fx.spark(pell.x - 8, pell.y - 40, '#e1cdff', 14, 2); S.sfx('perfect');
    th.forEach((f, i) => S.fork(function* () { yield 10 + i * 14; f.tremble = 0; S.pose(f, 'hurt'); yield 22; f.face = -1; f.face = 1; yield* S.walk(f, 540, 2.6, 'run'); f.hidden = true; }));
    S.frame([aldric, pell], { frames: 0, zmax: 2.3 }); S.pose(pell, 'stagger'); S.emote(pell, 'sweat', 80); yield 40;
    // the old spy comes down off his place into the light; they close in round him
    pell.face = -1; S.go(pell, 340, 0.6, 'walk', 'idle'); S.go(kael, 292, 1.1, 'walk', 'angry'); S.go(nyra, 254, 1.1, 'walk', 'cross'); S.go(aldric, 214, 1, 'walk', 'cross'); S.go(sable, 176, 1, 'walk', 'cross');
    S.frame([kael, P(340, g)], { frames: 70, zmax: 2.6 }); yield* arrive(pell); yield* arrive(kael); kael.face = 1; pell.face = -1; S.pose(pell, 'bow'); yield 10;
    pell.noAim = true; S.pose(pell, 'think');
    S.shot(aldric, 5.8, 0, 0);
    yield* say(S, 'aldric', '你是总监的人。为什么在这儿，不在方舟上？', { shot: false });
    S.shot(pell, 6.0, 0, 0);
    yield* say(S, 'pell', '总监没派我来。天亮我听到消息。听了十年，我认得出自己的手艺。', { pose: 'think', shot: false, keep: true });
    S.shot(pell, 6.4, 0, 0);
    // the Bowl, in memory: a girl at the scoreboard; her hand turns one peg, and no one looks at her
    const peg = { k: 0 }, board = memory(S, { back: (c, t) => { c.fillStyle = '#3a2a1a'; c.fillRect(-120, -90, 240, 90); c.fillStyle = '#1a1008'; c.fillRect(-14, -78, 64, 50); c.fillStyle = '#c8a060'; c.fillRect(-12, -76, 60, 46);
        for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) { const on = k < [4, 3, 2][r] || (r === 2 && k === 2 && peg.k > 0.5); c.fillStyle = on ? '#2a1a0a' : '#8a6a40'; c.fillRect(-6 + k * 10, -70 + r * 13, 5, 6); }
        if (peg.k > 0.5) { c.fillStyle = '#fff2c8'; c.fillRect(15, -45, 2, 2); } c.fillStyle = '#2a1a0a'; c.fillRect(16, -28, 5, 28); },
      figs: [{ sheet: 'rue', pose: 'reach', x: -30, face: 1, fix: 'rue' }] });
    S.fork(function* () { yield 10; S.tween(board, { a: 1 }, 14, 'lin'); yield 90; peg.k = 1; S.sfx('land'); yield 130; S.tween(board, { a: 0 }, 12, 'lin'); yield 14; S.shot(kael, 6.0, 0, 0); S.pose(kael, 'cross'); });
    yield* say(S, 'pell', '她叫露。我教了她一百张脸——原来，我只是她的衣柜。', { pose: 'think', shot: false, keep: true, hold: 90 });
    // what he names, we see: the attendant at the Bowl, the guest at the fire who never laughed
    S.frame([kael, pell], { frames: 0, zmax: 2.8 }); S.pose(pell, 'talk');
    const bowl = memory(S, { back: (c, t) => { c.fillStyle = '#3a2a1a'; c.fillRect(-120, -80, 240, 46); c.fillStyle = '#2a1c10'; for (let r = 0; r < 3; r++) for (let x = -116 + r * 4; x < 120; x += 8) c.fillRect(x, -76 + r * 14 + ((x + r) % 3), 5, 6);
        c.fillStyle = '#5a4026'; c.fillRect(-120, -34, 240, 34); c.fillStyle = '#1a1008'; c.fillRect(8, -62, 44, 34); c.fillStyle = '#c8a060'; c.fillRect(10, -60, 40, 30);
        for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) { c.fillStyle = k < [5, 3, 4][r] ? '#2a1a0a' : '#8a6a40'; c.fillRect(14 + k * 7, -55 + r * 9, 3, 4); } c.fillStyle = '#2a1a0a'; c.fillRect(28, -28, 4, 28); },
      figs: [{ sheet: 'rue', pose: 'reach', x: -8, face: 1, fix: 'rue' }, { sheet: 'kid', pose: 'idle', x: -60, face: 1 }] });
    S.tween(bowl, { a: 1 }, 14, 'lin');
    yield* say(S, 'pell', '大比那天，发号牌、翻记分牌、一眼没眨的侍者——', { pose: 'talk', shot: false, keep: true });
    S.tween(bowl, { a: 0 }, 10, 'lin');
    const fire = memory(S, { back: (c, t) => { c.fillStyle = '#2a1a10'; c.fillRect(-120, -90, 240, 90); for (let x = -110; x < 120; x += 12) { c.fillStyle = (x / 12 + (t >> 4)) % 2 ? '#e8c890' : '#8a6a40'; c.fillRect(x, -78 + Math.round(Math.sin(x * 0.05) * 4), 3, 3); }
        c.fillStyle = '#1a1008'; for (let x = -116; x < 120; x += 22) { if (x > -40 && x < 40) continue; c.fillRect(x, -44 - ((x + (t >> 3)) % 5 === 0 ? 4 : 0), 10, 44); c.fillRect(x + 2, -52 - ((x + (t >> 3)) % 5 === 0 ? 4 : 0), 6, 8); } },
      figs: [{ sheet: DOCK, pose: 'cross', x: 0, face: 1 }] });
    S.tween(fire, { a: 1 }, 10, 'lin');
    yield* say(S, 'pell', '昨晚你们的酒边，那个从头到尾没笑的人——', { pose: 'point', shot: false, keep: true });
    S.tween(fire, { a: 0 }, 10, 'lin');
    S.shot(pell, 6.2, 0, 0);
    yield* say(S, 'pell', '都是她。', { pose: 'headdown', shot: false, keep: true, cps: 8, hold: 10 });
    S.shot(kael, 6.2, 0, 0); S.pose(kael, 'cross');
    yield* say(S, 'kael', '她要我的脸，干什么用？', { pose: 'angry', shot: false, keep: true });
    // down on one knee, an ear to the floor, the way she did it
    pell.face = -1; S.pose(pell, 'kneel'); S.shot(pell, 5.0, 0, 0); S.tween(S.cam, { z: S.cam.z * 1.12 }, 300, 'lin'); yield 20;
    // in memory: the girl in the dark, an ear to the floor, and the floor glowing under her from far below
    const ear = memory(S, { back: (c, t) => { c.fillStyle = '#1a1008'; c.fillRect(-120, -90, 240, 90); c.fillStyle = '#3a2a18'; c.fillRect(-120, -4, 240, 4);
        for (let i = 0; i < 5; i++) { const k = ((t * 0.6 + i * 18) % 90) / 90; c.globalAlpha = 0.7 * (1 - k); c.fillStyle = '#e8c890'; c.fillRect(-10 - k * 60, -1 - i % 2, 3 + k * 4, 1); c.fillRect(8 + k * 60, -1 - i % 2, 3 + k * 4, 1); } c.globalAlpha = 1; },
      figs: [{ sheet: 'rue', pose: 'kneeldown', x: 0, face: -1, fix: 'rue' }] });
    S.fork(function* () { yield 30; S.tween(ear, { a: 1 }, 14, 'lin'); });
    yield* say(S, 'pell', '让你们打起来。她每晚贴着地听引擎，听完，总说同一句——', { pose: 'kneel', shot: false, keep: true }); S.tween(ear, { a: 0 }, 12, 'lin');
    S.shot(pell, 6.2, 0, 0); S.pose(pell, 'kneelup'); S.music('silence'); S.sfx('roar'); S.shake(2, 60); yield 24;
    S.fork(function* () { yield 40; S.shot(kael, 6.4, 0, 0); S.pose(kael, 'shock'); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.08, 60, 'io'); });
    yield* say(S, 'pell', '「再响一点。」', { pose: 'kneelup', shot: false, keep: true, cps: 6, hold: 20 });
    S.pose(kael, 'angry');
    S.music('dread'); S.shot(nyra, 6.2, 0, 0); S.pose(nyra, 'lookup'); S.shake(1, 50); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 80, 'lin'); yield 80;
    S.frame([kael, pell], { frames: 0, zmax: 2.8 }); yield* rise(S, pell, 'idle');
    // what she cannot take: the champion looks down at his own hand, and it crackles gold
    const hc = { on: 0 }; handCharge(S, kael, hc); kael.noAim = true;
    S.fork(function* () { yield 40; kael.face = 1; S.pose(kael, 'charge'); hc.on = 1; S.sfx('zap'); S.shot(kael, 4.6, 0, 6); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.06, 120, 'lin'); });
    yield* say(S, 'pell', '她拿得走脸，拿不走手里的东西。', { pose: 'think', shot: false });
    hc.on = 0; S.pose(kael, 'idle'); S.shot(pell, 5.0, 0, 0);
    // and where she goes after: a cage climbing the Skylift cable into the dark
    const upm = memory(S, { back: (c, t) => { c.fillStyle = '#1a1008'; c.fillRect(-120, -90, 240, 90); c.fillStyle = '#0a0604'; c.fillRect(-4, -90, 8, 90); c.fillStyle = '#4a3420'; for (let y = -90; y < 0; y += 3) c.fillRect(-3 + ((y + Math.round(t * 0.6)) % 6 + 6) % 6, y, 2, 1);
        const cy = -((t * 0.2) % 16) - 12; c.fillStyle = '#c8a060'; c.fillRect(-12, cy - 17, 24, 18); c.fillStyle = '#3a2410'; c.fillRect(-10, cy - 14, 20, 13); c.fillStyle = '#c8a060'; for (let k = 0; k < 4; k++) c.fillRect(-7 + k * 5, cy - 14, 1, 13);
        c.fillStyle = '#fff0c8'; c.fillRect(-2, cy - 24, 4, 7); c.fillRect(-2, cy - 28, 4, 4); c.fillRect(8, cy - 21, 2, 2); } });
    S.fork(function* () { yield 30; S.tween(upm, { a: 1 }, 14, 'lin'); });
    yield* say(S, 'pell', '事后她总是往上走——今晚黄昏，天梯的夜笼从底站发车。', { pose: 'point', shot: false }); S.tween(upm, { a: 0 }, 12, 'lin');
    S.shot(aldric, 6.0, 0, 0); S.pose(aldric, 'lookup');
    yield* say(S, 'aldric', '天梯……只通一个地方。', { shot: false, cps: 10, pose: 'lookup', after: 'cross' });
    S.shot(pell, 6.2, 0, 0);
    yield* say(S, 'pell', '对。', { shot: false, cps: 6, hold: 10 });
    S.shot(kael, 6.2, 0, 0); S.pose(kael, 'angry');
    yield* say(S, 'kael', '那就在底站，等她。', { pose: 'angry', shot: false, keep: true });
    S.camSet(250, g - 34, 1.8); S.camTo(214, g - 34, 1.8, 60, 'lin'); [kael, nyra, aldric, sable].forEach(a => { a.face = -1; S.go(a, -80, 2.6, 'run'); }); yield 46; S.pose(pell, 'sit'); S.shot(pell, 2.4, 0, -10); yield 34;
    yield* S.close(22);
  });

  const stationSet = (S, g, cage) => { const CX = 556;
    // the great cable comes up out of a shaft in the floor and goes straight up into the dark; cage = the night cargo cage on it
    S.addDraw((c, cx, cy, t) => { const X = Math.round(CX - cx), y = Math.round(g - cy);
      R(c, '#040306', X - 22, y - 1, 44, 3); cableDraw(c, X, -4, y, cage.off + t * 0.2, 16); art.glow(c, X, y - 40, 40, '#ff8a3a', 0.08); }, -1.6);
    // the loading platform: riveted iron along the floor
    S.addDraw((c, cx, cy) => { const y = Math.round(g - cy); R(c, '#2a2226', Math.round(440 - cx), y - 3, 200, 3); R(c, '#5a4a4a', Math.round(440 - cx), y - 3, 200, 1); for (let x = 444; x < 640; x += 10) R(c, '#8a7a6a', Math.round(x - cx), y - 2, 1, 1); }, -0.9);
    S.addDraw((c, cx, cy, t) => { const X = Math.round(CX - cx), yb = Math.round(cage.y - cy), w = 40, h = 34;
      R(c, '#1a1416', X - (w >> 1) - 1, yb - h - 1, w + 2, h + 2); R(c, '#4a3e3a', X - (w >> 1), yb - h, w, 3); R(c, '#4a3e3a', X - (w >> 1), yb - 3, w, 3);
      for (let k = 0; k <= 8; k++) R(c, k % 4 ? '#3a3230' : '#6a5a52', X - (w >> 1) + k * 5, yb - h, 1, h);
      R(c, '#6a5a52', X - (w >> 1), yb - h, 1, h); R(c, '#6a5a52', X + (w >> 1) - 1, yb - h, 1, h); R(c, '#2a2224', X - 3, yb - h - 8, 6, 8);
      if (cage.lamp) { R(c, '#ffd98a', X + 10, yb - h - 5, 3, 3); art.glow(c, X + 11, yb - h - 4, 14, '#ffd98a', 0.4 + 0.1 * Math.sin(t * 0.3)); } }, 0.8);
    S.props([['sign', 470, { text: '天梯底站', neon: true, tc: '#ffd98a', col: '#2a1a14', h: 78, post: false, z: -2 }], ['crate', 620, { n: 2, z: -1.2, mark: '货' }], ['barrel', 640, { col: 'rust', z: -1.1 }],
      ['hanglight', 500, { top: 170, h: 96, flicker: true }], ['crate', 290, { n: 1, z: -1.3 }], ['pipe', 330, { w: 70, h: 36, r: 5, valve: 24, steam: true, z: -1.8 }], ['rubble', 400, { w: 20, z: 1 }]]);
  };
  // ---- the Skylift's bottom station at dusk: two of him, and the night cage
  scene('e10_i1_station', function* (S) {
    S.open('enginecore', { fade: 30 }); S.bounds(200, 700); S.music('tension'); const g = S.gy(480), F = { y: g, flat: true }; S.tint('#1a0804', 0.22, 1);
    const CX = 556, cage = { y: g, off: 0, lamp: 1 }; stationSet(S, g, cage);
    const fake = S.add('double', Object.assign({ sheet: 'kael', x: 168, face: 1, pose: 'idle', team: 'e', noAim: true, z: 0.2 }, F));
    const kael = S.add('kael', Object.assign({ x: CX, face: -1, z: 0.4 }, F)); kael.hidden = true;
    const sen = S.add('sen', Object.assign({ x: 180, face: 1, pose: 'guard', z: -0.4 }, F)), nami = S.add('nami', Object.assign({ x: 150, face: 1, pose: 'cross', z: -0.6 }, F)), nyra = S.add('nyra', Object.assign({ x: 120, face: 1, pose: 'cross', z: -0.5 }, F));
    const aldric = S.add('aldric', Object.assign({ x: 90, face: 1, pose: 'guard', z: -0.7 }, F)), isolde = S.add('isolde', Object.assign({ x: 60, face: 1, pose: 'cross', z: -0.8 }, F));
    const fal = { x: 0, y: 0, on: 'wrist', dir: 1 };
    S.addDraw((c, cx, cy, t) => { if (!SW.isoldeFalcon || !SW.isoldeFalcon.falcon || fal.on === 'gone') return; if (fal.on === 'wrist') { fal.x = isolde.x + isolde.face * 9; fal.y = isolde.y - 24; fal.dir = isolde.face; }
      SW.isoldeFalcon.falcon(c, Math.round(fal.x - cx), Math.round(fal.y - cy), 10, fal.dir, fal.on === 'fly' ? { flap: (t % 16) / 16 } : { perch: true }); }, 1);
    S.camSet(CX - 20, g - 90, 1.6); S.camTo(CX - 40, g - 60, 1.8, 200, 'io'); S.place('天梯底站', '深线最深处 · 黄昏', 150); yield 70;
    // he comes down the long ramp at an easy pace, hands in his jacket, humming
    S.go(fake, 440, 0.8, 'walk'); const trk = S.fork(function* () { for (; ;) { S.camSet(Math.max(300, fake.x + 30), g - 40, 2.4); yield 1; } }); yield 90;
    hum(S, fake, -1);
    yield* say(S, fake, '♪ ……夜里，同一口——钟。 ♪', { name: '？？？', shot: false, cps: 7, hold: 0 });
    yield* arrive(fake); S.kill(trk); S.pose(fake, 'idle');
    // the real one steps out from behind the cage
    yield* MV.ep10.step(S, kael); kael.hidden = false; S.go(kael, 482, 0.9, 'walk'); S.frame([fake, P(500, g)], { frames: 30, zmax: 2.4 }); yield* arrive(kael); kael.face = -1; fake.face = 1;
    S.frame([fake, kael], { frames: 0, z: 3.4 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 110, 'lin'); yield 30;
    yield* say(S, 'kael', '那是我的脸。你自己的呢？', { pose: 'point', shot: false, k: 1.0001 });
    // behind him, the way back up the ramp closes
    S.go(sen, 392, 1.3, 'walk', 'guard'); S.go(nami, 362, 1.3, 'walk', 'cross'); S.go(nyra, 330, 1.3, 'walk', 'cross'); S.go(aldric, 298, 1.3, 'walk', 'guard'); S.go(isolde, 266, 1.3, 'walk', 'cross');
    S.frame([P(270, g), P(500, g)], { frames: 30, zmax: 1.6 }); fake.face = -1; S.emote(fake, '!', 30); yield 90; fake.face = 1; yield* arrive(isolde); yield 10;
    // the face slips like rain down a window: the boy in grey, the dock hand from the fire, then nobody at all
    S.shot(fake, 'close', 0, 4); fake.tremble = 1; fake.glow = VIO; S.sfx('charge'); yield 40;
    S.flash(VIO, 10); fake.sheet = 'kid'; fake.flash = 6; S.sfx('tele'); fx.ring(fake.x, g - 22, VIO, 4, 26, 14); yield 36;
    S.flash(VIO, 10); fake.sheet = DOCK; fake.flash = 6; S.sfx('tele'); fx.ring(fake.x, g - 22, VIO, 4, 30, 14); yield 36;
    S.flash(VIO, 12); fake.sheet = 'rue'; fake.id = 'rue'; fake.faceFix = 'rue'; fake.tremble = 0; fake.glow = null; S.pose(fake, 'headdown'); S.sfx('tele'); fx.ring(fake.x, g - 22, VIO, 4, 40, 18); S.music('dread'); yield 50;
    yield* say(S, fake, '都不是我的。', { pose: 'headdown', shot: false, keep: true, cps: 9, name: '露' });
    S.frame([fake, nyra], { frames: 0, zmax: 2.2 }); S.pose(nyra, 'point');
    yield* say(S, nyra, '为了一张脸，往七十三个人的雾里下毒？', { pose: 'point', to: fake, shot: false, after: 'cross' });
    S.shot(fake, 5.0, 0, 8); fake.face = -1; S.pose(fake, 'lookup');
    // halfway through she turns her back on them, the mask to the wall
    S.fork(function* () { yield 70; fake.face = 1; S.pose(fake, 'headdown'); S.camTo(S.cam.x + 6, S.cam.y, S.cam.z * 1.05, 60, 'io'); });
    yield* say(S, fake, '你们本来就互相恨。我只是……递了一张脸。', { pose: 'lookup', shot: false, keep: true, name: '露' });
    fake.face = 1; S.frame([fake, kael], { frames: 0, zmax: 2.6 }); S.pose(kael, 'cross'); S.go(kael, kael.x - 8, 0.5, 'walk', 'cross');
    S.fork(function* () { yield 100; S.shot(fake, 5.4, 0, 0); S.pose(fake, 'lookup'); fake.face = 1; fake.tremble = 1; yield 30; fake.tremble = 0; });
    yield* say(S, kael, '可惜。架是打了一场——可第二场之前，有人停下来问了。', { pose: 'cross', shot: false, keep: true });
    // that is the one thing she has never seen
    const rl = { a: 0 }; S.addDraw((c, cx, cy) => { if (rl.a <= 0.01 || fake.hidden) return; c.globalCompositeOperation = 'lighter'; soft(c, fake.x + fake.face * 3 - cx, fake.y - 40 - cy, 16, '#ffd9a0', 0.35 * rl.a); c.globalCompositeOperation = 'source-over'; }, 2);
    S.shot(fake, 6.4, 0, 0); S.pose(fake, 'idle'); S.tween(rl, { a: 1 }, 30, 'lin'); fake.tremble = 1; S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.08, 200, 'lin'); yield 40; fake.tremble = 0;
    yield* say(S, fake, '……以前，从来没有人停下来问。', { pose: 'headdown', shot: false, keep: true, cps: 9, hold: 12, name: '露' });
    S.tween(rl, { a: 0 }, 20, 'lin');
    // violet without a sound: Sen's draw cuts nothing; when they can see, the cage is moving and she is on its roof
    S.frame([P(300, g), P(560, g)], { frames: 0, zmax: 1.7 }); [kael, nyra, aldric, isolde, sen].forEach(a => S.pose(a, 'guard')); yield 12;
    S.flash('#efe2ff', 26); fx.ring(fake.x, g - 22, VIO, 4, 70, 24); S.pose(sen, 'a1', 1); S.sfx('swing'); fx.slash(sen.x + 20, g - 22, 1, 2, '#ffd0e0', 30); yield 6; S.pose(sen, 'guard');
    yield 10; yield* S.close(6);
  });
  // (played: she runs for the cage, js/story/boss-isolde.js)
  scene('e10_i2_cage', function* (S) {
    S.open('enginecore', { fade: 8 }); S.bounds(200, 700); S.music('dread'); const g = S.gy(480), F = { y: g, flat: true }; S.tint('#1a0804', 0.22, 1);
    const CX = 556, cage = { y: g, off: 0, lamp: 1 }; stationSet(S, g, cage);
    const fake = S.add('double', Object.assign({ sheet: 'kael', x: 168, face: 1, pose: 'idle', team: 'e', noAim: true, z: 0.2 }, F));
    const kael = S.add('kael', Object.assign({ x: CX, face: -1, z: 0.4 }, F)); kael.hidden = true;
    const sen = S.add('sen', Object.assign({ x: 180, face: 1, pose: 'guard', z: -0.4 }, F)), nami = S.add('nami', Object.assign({ x: 150, face: 1, pose: 'cross', z: -0.6 }, F)), nyra = S.add('nyra', Object.assign({ x: 120, face: 1, pose: 'cross', z: -0.5 }, F));
    const aldric = S.add('aldric', Object.assign({ x: 90, face: 1, pose: 'guard', z: -0.7 }, F)), isolde = S.add('isolde', Object.assign({ x: 60, face: 1, pose: 'cross', z: -0.8 }, F));
    const fal = { x: 0, y: 0, on: 'wrist', dir: 1 };
    S.addDraw((c, cx, cy, t) => { if (!SW.isoldeFalcon || !SW.isoldeFalcon.falcon || fal.on === 'gone') return; if (fal.on === 'wrist') { fal.x = isolde.x + isolde.face * 9; fal.y = isolde.y - 24; fal.dir = isolde.face; }
      SW.isoldeFalcon.falcon(c, Math.round(fal.x - cx), Math.round(fal.y - cy), 10, fal.dir, fal.on === 'fly' ? { flap: (t % 16) / 16 } : { perch: true }); }, 1);
    kael.hidden = false; kael.x = 500; kael.face = 1; S.pose(kael, 'lookup');
    [[sen, 392, 'guard'], [nami, 362, 'cross'], [nyra, 330, 'guard'], [aldric, 298, 'guard'], [isolde, 266, 'guard']].forEach(q => { q[0].x = q[1]; S.pose(q[0], q[2]); });
    fake.sheet = 'rue'; fake.id = 'rue'; fake.faceFix = 'rue'; fake.x = CX; fake.y = g - 34; fake.scale = 0.9; fake.face = -1; fake.z = 0.9; S.pose(fake, 'kneel');
    // crouched on the roof, she looks back at them once
    S.frame([kael, fake], { frames: 0, zmax: 2.6 }); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.05, 70, 'lin'); yield 50;
    S.sfx('heavy'); S.shake(2, 20); S.tween(cage, { y: g - 330 }, 1000, 'in'); S.fork(function* () { while (cage.y > g - 330) { fake.y = cage.y - 34; cage.off += 2; yield 1; } fake.hidden = true; });
    S.frame([kael, P(CX, g - 60)], { frames: 0, zmax: 1.8 }); S.go(kael, CX - 30, 2.4, 'run', 'lookup');
    // the camera rides up with the cage: she stays in the picture, small, crouched on its roof
    const ride = S.fork(function* () { for (; ;) { if (!fake.hidden) { S.cam.x += (CX - S.cam.x) * 0.1; S.cam.y += (fake.y - 24 - S.cam.y) * 0.08; S.cam.z += (2.2 - S.cam.z) * 0.05; } yield 1; } }); yield 50;
    // from up the shaft, very faint: humming, and the last note going down
    hum(S, fake, -1);
    yield* say(S, fake, '♪ ……同一口——钟。 ♪', { name: '露', shot: false, cps: 6, hold: 0 });
    // low and wide: the champion small at the foot of the shaft, shouting up; the cage and the girl on it above him
    S.kill(ride); yield* arrive(kael); kael.face = 1; yield* MV.ep10.shout(S, kael); S.pose(kael, 'shout');
    const up2 = S.fork(function* () { for (; ;) { const top = Math.min(fake.hidden ? g - 190 : fake.y - 34, g - 70), z = Math.max(1.2, Math.min(2.2, 200 / (g + 10 - top))); S.camSet((kael.x + CX) / 2, (top + g + 10) / 2 + 6, z); yield 1; } });
    yield* say(S, 'kael', '跑吧！跑啊！那些脸，我一张一张讨回来！听见没有？', { pose: 'shout', shot: false, keep: true, cps: 12 }); S.kill(up2);
    S.pose(kael, 'idle'); cage.lamp = 0; S.music('calm'); yield 16;
    // wings in the shaft, coming down: the falcon with a slip of paper on its leg
    [sen, nyra, aldric, nami].forEach(a => S.pose(a, 'idle')); S.pose(isolde, 'reach');
    fal.on = 'fly'; fal.x = CX + 10; fal.y = g - 200; fal.dir = -1; S.frame([isolde, P(CX - 120, g)], { frames: 0, zmax: 1.7 }); S.sfx('swing');
    S.tween(fal, { x: isolde.x + isolde.face * 9, y: isolde.y - 24 }, 60, 'io', () => { fal.on = 'wrist'; }); yield 66; S.pose(isolde, 'idle');
    // she reads it walking, unrolling the slip as she comes; the others turn to her
    S.pose(isolde, 'reach'); S.go(isolde, isolde.x + 18, 0.4, 'walk', 'reach'); const rd = S.fork(function* () { for (; ;) { S.frame([isolde, nyra], { frames: 0, zmax: 3.0 }); yield 1; } });
    S.fork(function* () { yield 90; nyra.face = -1; S.pose(nyra, 'lookup'); S.emote(nyra, '!', 30); });
    yield* say(S, isolde, '玛伦来的信。伊莱莎的解药撑住了。七十三个，都醒了。', { shot: false }); S.kill(rd);
    S.shot(isolde, 4.4, 0, 0); S.pose(isolde, 'headdown');
    yield* say(S, isolde, '……一个没少。', { shot: false, cps: 8, hold: 10, pose: 'headdown', after: 'idle' });
    S.shot(nyra, 4.6, 0, 0); S.pose(nyra, 'headdown'); S.tween(S.cam, { z: S.cam.z * 1.06 }, 44, 'lin'); yield 44; S.pose(nyra, 'idle');
    // the bill for one morning: she says it on the way over to him, and stops in front of him on the last word
    S.go(isolde, kael.x - 36, 0.6, 'walk', 'headdown'); kael.face = -1; const wk = S.fork(function* () { for (; ;) { S.frame([isolde, kael], { frames: 0, zmax: 2.9 }); yield 1; } });
    yield* say(S, isolde, '……我欠你一个早晨。', { pose: 'walk', shot: false, keep: true }); yield* arrive(isolde); S.kill(wk); isolde.face = 1; S.pose(isolde, 'headdown');
    S.shot(kael, 4.4, 0, 0);
    yield* say(S, kael, '还有一顿早饭。', { pose: 'cross', shot: false, keep: true });
    // Nyra at the cable, closer than is safe, her head tilted; she lays her palm on it and it hums under her hand
    S.go(nyra, CX + 32, 0.8, 'walk', 'lookup'); S.frame([nyra, P(CX, g)], { frames: 40, zmax: 2.4 }); yield* arrive(nyra); nyra.face = -1; S.pose(nyra, 'reach'); S.shake(1, 160); S.sfx('charge');
    S.shot(nyra, 3.6, 0, -16); const hm2 = S.fork(function* () { for (; ;) { cage.off += 3; if (S.t % 6 === 0) fx.spark(CX + (S.t % 12 ? 7 : -7), g - 40 - (S.t % 50), '#d8c8ff', 1, 0.5); yield 1; } });
    yield* say(S, nyra, '听。', { pose: 'reach', shot: false, keep: true, cps: 6 });
    S.pose(nyra, 'lookup'); S.emote(nyra, '!', 30); S.tween(S.cam, { z: S.cam.z * 1.15, y: S.cam.y - 6 }, 120, 'io');
    yield* say(S, nyra, '……更响了。', { pose: 'lookup', shot: false, keep: true, cps: 7, hold: 10 }); S.kill(hm2);
    S.shot(aldric, 'close', 0, 0); S.pose(aldric, 'lookup'); S.music('dread'); yield 30;
    yield* say(S, aldric, '那个笼子，只停一个地方。', { pose: 'lookup', shot: false, keep: true, cps: 9, hold: 20 });
    S.camSet(CX, g - 80, 1.6); S.camTo(CX, g - 150, 1.6, 120, 'io'); yield 90;
    yield* S.close(26);
  });

  // ---- the Halcyon Ark at dusk: the needle on the brass dial is climbing
  scene('e10_j_ark', function* (S) {
    S.open('spire', { fade: 30 }); S.bounds(1150, 1520); S.music('vael'); const g = S.gy(1340), F = { y: g, flat: true }; S.tint('#060a24', 0.3, 1);
    S.props([['hanglight', 1250, { top: 170, h: 96, z: -1 }], ['hanglight', 1440, { top: 170, h: 92, z: -1 }], ['crate', 1226, { n: 2, mark: '账', z: -1.5, col: 'steel' }], ['crate', 1478, { n: 1, mark: '账', z: -1.5, col: 'steel' }], ['cable', 1180, { w: 320, h: 150, h2: 140, n: 2, z: -4 }]]);
    // the brass dial the size of a dinner plate, wired to the cable: the Engine as a needle
    const gauge = { v: 0.4 }, GX = 1420, GY = g - 62;
    S.addDraw((c, cx, cy, t) => { const x = GX - cx, y = GY - cy; R(c, '#3a2a10', x - 16, y - 14, 32, 24); R(c, '#c8962a', x - 15, y - 13, 30, 22); R(c, '#1a1408', x - 13, y - 11, 26, 18);
      for (let i = 0; i <= 8; i++) { const a = Math.PI * (1 + i / 8), r = 10; R(c, i > 5 ? '#ff5a4a' : '#ffd98a', Math.round(x + Math.cos(a) * r), Math.round(y + 4 + Math.sin(a) * r), 1, 1); }
      const v = Math.min(1, gauge.v + Math.sin(t * 0.21) * 0.02), a = Math.PI * (1 + v); for (let r = 0; r < 9; r++) R(c, v > 0.72 ? '#ff5a4a' : '#fff0c0', Math.round(x + Math.cos(a) * r), Math.round(y + 4 + Math.sin(a) * r), 1, 1);
      art.glow(c, x, y, 18, v > 0.72 ? '#ff5a4a' : '#ffd98a', 0.22); }, -1.2);
    const dir = S.add('dir', Object.assign({ sheet: 'director', x: 1380, face: 1, pose: 'idle', noAim: true }, F));
    const rue = S.add('rue', Object.assign({ x: 1190, face: 1, pose: 'walk', noAim: true, faceFix: 'rue' }, F));
    // the Director's mouth: a dark line under the eye that opens and shuts while he talks (mo.on), so the face reads as speaking
    const mo = { on: 0, dx: 4, dy: 35 }; S.addDraw((c, cx, cy, t) => { if (dir.hidden || dir.sheet !== 'director') return; const X = Math.round(dir.x + dir.face * mo.dx - cx), Y = Math.round(dir.y - mo.dy - cy), open = mo.on && ((t >> 3) % 3 !== 0);
      R(c, '#3a1c1a', X - 1, Y, 3, 1); if (open) { R(c, '#1a0808', X - 1, Y + 1, 3, 1); R(c, '#7a3a34', X, Y + 1, 1, 1); } }, 4);
    S.camSet(1390, g - 60, 1.6); S.camTo(1380, g - 50, 1.75, 200, 'lin'); S.place('哈尔西恩方舟', '同一夜 · 总监室'); yield 70;
    S.tween(gauge, { v: 0.62 }, 400, 'lin');
    S.go(rue, 1320, 0.8, 'walk', 'kneeldown'); S.frame([rue, dir], { frames: 120, zmax: 2.4, ease: 'io' }); yield* arrive(rue); S.pose(rue, 'kneeldown'); yield 20;
    yield* say(S, 'rue', '他们没有打起来。', { pose: 'kneeldown', shot: false, keep: true, name: '露' });
    // he does not turn round from the dial
    S.shot(dir, 'close', 0, 16); yield 30; mo.on = 1;
    yield* say(S, 'dir', '一层恨一层，向来不用教。这一笔……没对上。', { name: '塞尔总监', shot: false, keep: true }); mo.on = 0;
    S.frame([rue, dir], { frames: 0, zmax: 2.2, margin: 44 }); yield 16; dir.face = -1; S.sfx('swing'); yield 30;
    // close on him as he says it: for a blink the face is not the Director's at all
    S.fork(function* () { yield 40; S.shot(dir, 5.6, 0, 0); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.08, 150, 'io'); yield 70; S.flash(VIO, 8); S.sfx('tele'); dir.sheet = 'convergence'; dir.glow = VIO; yield 10; dir.sheet = 'director'; dir.glow = null; yield 8; dir.sheet = 'convergence'; dir.glow = VIO; yield 6; dir.sheet = 'director'; dir.glow = null; });
    mo.on = 1; S.fork(function* () { yield 150; mo.on = 0; });
    yield* say(S, 'dir', '那就换一张脸。换他们最信的那一张。', { name: '塞尔总监', shot: false, keep: true, hold: 30 }); mo.on = 0;
    S.frame([rue, dir], { frames: 0, zmax: 2.4, margin: 44 }); S.pose(rue, 'kneelup'); yield 50;
    // she lifts her masked face to him: the one thing she wants, asked once
    S.shot(rue, 4.6, 0, 0); S.pose(rue, 'kneelup'); S.camTo(S.cam.x, S.cam.y, S.cam.z * 1.06, 200, 'lin'); yield 20;
    yield* say(S, 'rue', '……那我自己的那一张，什么时候还我？', { pose: 'kneelup', shot: false, keep: true, cps: 9, hold: 20, name: '露' });
    S.shot(dir, 'close', 0, 16); dir.face = 1; yield 50;
    // the needle climbs
    S.tween(gauge, { v: 0.86 }, 160, 'io'); S.camSet(GX, GY - 2, 4.0); S.camTo(GX, GY - 2, 4.4, 200, 'lin'); S.sfx('charge'); yield 150;
    yield* S.close(30);
    yield* S.card([{ text: '下一集', size: 60, col: '#cfc4e8', ls: 18, y: 360 }, { text: '交 汇', size: 210, col: '#ffe27a', ls: 40, y: 540 }, { text: 'NEXT · CONVERGENCE', size: 40, col: '#9a8ab8', ls: 10, y: 730 }], 260, { dim: 1, fin: 24, fout: 30 });
  });
  // what the played parts use; the jobs inside the scenes are written in js/story/ch10-stage.js
  const wait = function* () { yield 10; };
  MV.ep10 = Object.assign(MV.ep10 || {}, { cup: wait, wake: wait, pierce: wait, sing: wait, hand: wait, step: wait, shout: wait }, { square, lift, stationSet, R, soft, VIO, DOCK });
})();
