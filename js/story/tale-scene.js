'use strict';
// Shattered Worlds - The Hollow Crown story mode: drawing the overlay (js/story/tale-core.js opens it as T.ov).
//   card   a chapter's title card               end    the end of a chapter (what opened, what comes next)
//   page   a reading page (an interlude)         scene  a drawn scene: a painted stage, the heroes' own sprites, a dialogue box
// Stages are painted in code, in the game's palette: T.STAGES[name](ctx, o, f) draws the backdrop and who is in it.
// A scene line's fx (tale-core enterLine) sets o.fx flags (e.g. seam, bolt, lampsOut) and o.cue; the stages read them.
// Sprites are the original hero sprites (the user keeps them as they are); nothing here changes a hero's look.
(function () {
  const SW = window.SW, T = SW.tale, D = SW.data, art = SW.art, ui = SW.ui, W = SW.W, H = SW.H;
  if (!T || !art || !ui) return;
  const HR = D.heroes;
  const txt = (ctx, s, x, y, c, o) => SW.text(ctx, s, x, y, c, o);
  const R = (ctx, c, x, y, w, h) => art.rect(ctx, c, Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  const sheetOf = id => (HR[id] ? HR[id].sheet : (T.PEOPLE[id] && art.sheets[T.PEOPLE[id].sheet] ? T.PEOPLE[id].sheet : id));
  // a sprite standing at (x, y = feet), scaled
  function sprite(ctx, id, x, y, o) {
    o = o || {};
    const sh = sheetOf(id); if (!art.sheets[sh]) return;
    ctx.save(); ctx.translate(Math.round(x), Math.round(y)); const k = o.scale || 2; ctx.scale(k, k);
    if (o.alpha !== undefined) ctx.globalAlpha = o.alpha;
    if (o.rot) ctx.rotate(o.rot);
    art.draw(ctx, sh, o.anim || 'idle', o.frame !== undefined ? o.frame : Math.floor(SW.frame / 28) % 2, 0, 0, !!o.flip);
    ctx.restore();
  }
  function grad(ctx, top, bot, y0, y1) {
    const g = ctx.createLinearGradient(0, y0 || 0, 0, y1 || H); g.addColorStop(0, top); g.addColorStop(1, bot);
    ctx.fillStyle = g; ctx.fillRect(0, y0 || 0, W, (y1 || H) - (y0 || 0));
  }
  const rnd = (i, s) => { const x = Math.sin(i * 127.1 + (s || 0) * 311.7) * 43758.5453; return x - Math.floor(x); };

  // ================= the stages =================
  const ST = T.STAGES = T.STAGES || {};
  // the crown-ship: a dark hall, one candle, the king; the worlds he ate, in the flame
  const WORLDS = {
    w1: (ctx, x, y) => { for (let i = 0; i < 5; i++) { R(ctx, '#6a6a5a', x - 20 + i * 9, y - 2, 2, 8); R(ctx, '#8a8a7a', x - 23 + i * 9, y - 8, 8, 6); R(ctx, '#3a3530', x - 21 + i * 9, y + 6, 5, 3); } R(ctx, '#ff7a30', x - 14, y + 4, 3, 3); R(ctx, '#ff7a30', x + 9, y + 5, 3, 2); },
    w2: (ctx, x, y) => { for (let i = 0; i < 6; i++) R(ctx, i % 2 ? '#2a8a9a' : '#3ab0c0', x - 24, y - 4 + i * 3, 48, 2); R(ctx, '#8a6a40', x - 6, y - 6, 12, 2); },
    w3: (ctx, x, y) => { for (let i = 0; i < 7; i++) { const a = i * 0.9; R(ctx, '#e0b030', x + Math.cos(a) * 14 - 3, y + Math.sin(a) * 9 - 2, 6, 4); } R(ctx, '#ffe080', x - 2, y - 2, 4, 4); },
    w4: (ctx, x, y) => { R(ctx, '#d8f0ff', x - 24, y + 2, 48, 4); R(ctx, '#ffffff', x - 3, y - 4, 6, 6); R(ctx, '#ffd0f0', x - 1, y - 7, 2, 3); },
    w5: (ctx, x, y) => { art.glow(ctx, x - 10, y - 2, 8, '#e0e8ff', 0.6); art.glow(ctx, x + 11, y + 1, 7, '#ffd0a0', 0.6); R(ctx, '#e0e8ff', x - 13, y - 5, 6, 6); R(ctx, '#ffd0a0', x + 8, y - 2, 6, 6); },
    w6: (ctx, x, y) => { for (let i = -1; i <= 1; i++) { R(ctx, '#c8a040', x + i * 13 - 4, y - 6, 8, 8); R(ctx, '#8a6a20', x + i * 13 - 1, y + 2, 2, 3); } },
    w7: (ctx, x, y) => { R(ctx, '#ffe8a0', x - 24, y - 8, 24, 16); R(ctx, '#20204a', x, y - 8, 24, 16); R(ctx, '#ff5a5a', x - 1, y - 8, 2, 16); },
    w8: (ctx, x, y) => { R(ctx, '#b8c8e0', x - 10, y - 10, 20, 20); ctx.strokeStyle = '#2a2a3a'; ctx.beginPath(); ctx.moveTo(x - 8, y - 9); ctx.lineTo(x + 2, y); ctx.lineTo(x - 3, y + 9); ctx.moveTo(x + 2, y); ctx.lineTo(x + 9, y - 4); ctx.stroke(); },
    w9: (ctx, x, y) => { for (let i = 0; i < 5; i++) R(ctx, i === 2 ? '#ffe080' : '#7a5a3a', x - 22 + i * 9, y - 8, 6, 14); },
    w10: (ctx, x, y) => { R(ctx, '#e8c060', x - 12, y - 10, 24, 5); R(ctx, '#a08060', x - 22, y - 1, 44, 4); R(ctx, '#3fc6d8', x - 18, y + 6, 36, 3); art.glow(ctx, x, y + 10, 8, '#ff7a30', 0.5); }
  };
  ST.crownship = function (ctx, o, f) {
    grad(ctx, '#07050e', '#0e0a18');
    for (let i = 0; i < 6; i++) { R(ctx, '#140f22', 30 + i * 80, 0, 14, H); R(ctx, '#1c1530', 30 + i * 80, 0, 2, H); }
    R(ctx, '#1a1428', 0, 40, W, 6);
    // the one window, and the girl in its sill
    R(ctx, '#1c1830', 356, 52, 70, 90); R(ctx, '#05040a', 360, 56, 62, 82);
    for (let i = 0; i < 14; i++) R(ctx, '#8a7ab8', 362 + rnd(i) * 58, 58 + rnd(i, 1) * 78, 1, 1);
    R(ctx, '#2a2240', 352, 140, 78, 5);
    // the floor and the candle table
    R(ctx, '#0b0814', 0, 196, W, H - 196); R(ctx, '#221a34', 0, 196, W, 2);
    R(ctx, '#2a2036', 150, 170, 40, 4); R(ctx, '#1a1426', 166, 174, 8, 22);
    const fl = 1 + 0.12 * Math.sin(f * 0.21) + 0.05 * Math.sin(f * 0.73), lean = o.fx.lean ? 2 : 0;
    art.glow(ctx, 170, 158, 60 * fl, '#ffb050', 0.16);
    R(ctx, '#e8e0c8', 167, 160, 6, 10); R(ctx, '#ffd070', 168 + lean, 152, 4, 8); R(ctx, '#fff0c0', 169 + lean, 155, 2, 4);
    // the worlds in the flame
    if (o.cue && WORLDS[o.cue]) { ctx.save(); ctx.globalAlpha = 0.85; art.glow(ctx, 170, 100, 46, '#ffb050', 0.12); WORLDS[o.cue](ctx, 170, 100); ctx.restore(); }
    // who is in the hall
    if (!o.fx.gone) {
      if (o.fx.conv) sprite(ctx, 'convergence', 250, 196, { scale: 2, alpha: 0.85 + 0.1 * Math.sin(f * 0.1) });
      if (o.fx.rue) sprite(ctx, 'rue', 392, 140, { scale: 1.6, flip: true });
    }
    sprite(ctx, 'vael', 96, 198, { scale: 1.6 });
    if (o.fx.itsuki) {
      sprite(ctx, 'itsuki', 448, 196, { scale: 2, flip: true });
      for (let i = 0; i < 5; i++) { const a = f * 0.03 + i * 1.256; art.glow(ctx, 448 + Math.cos(a) * 16, 160 + Math.sin(a) * 6, 3, ['#4ab8ff', '#ff7a30', '#c8ffc8', '#c8a060', '#ffe040'][i], 0.9); }
    }
  };
  // Vharra: the storm on the ridge, the kite, the old man in the hollow
  ST.ridge = function (ctx, o, f) {
    grad(ctx, '#141824', '#2a3040', 0, 190);
    for (let i = 0; i < 10; i++) { const x = (rnd(i) * 560 + f * 0.2 * (1 + rnd(i, 2))) % 560 - 40; ctx.globalAlpha = 0.5; R(ctx, '#3a4256', x, 10 + rnd(i, 3) * 70, 90 + rnd(i, 4) * 60, 18); ctx.globalAlpha = 1; }
    if (!o.fx.seam && (f % 140 < 4 || f % 230 < 3)) { const x = 40 + (Math.floor(f / 140) * 97) % 400; ctx.strokeStyle = '#e8f0ff'; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 8, 40); ctx.lineTo(x - 4, 60); ctx.lineTo(x + 6, 100); ctx.stroke(); }
    // the seam
    if (o.fx.seam) {
      const g = Math.min(1, (o.seamT = (o.seamT || 0) + 1) / 60);
      art.glow(ctx, 260, 50, 60 * g, '#b48cff', 0.25);
      R(ctx, '#d8c8ff', 258, 50 - 40 * g, 4, 80 * g); R(ctx, '#8a6ab8', 255, 50 - 34 * g, 2, 68 * g); R(ctx, '#8a6ab8', 263, 50 - 30 * g, 2, 60 * g);
    }
    // the land: the ridge, the hollow and the tents
    ctx.fillStyle = '#10141c'; ctx.beginPath(); ctx.moveTo(0, 196); ctx.lineTo(150, 196); ctx.lineTo(220, 150); ctx.lineTo(300, 140); ctx.lineTo(330, 150); ctx.lineTo(W, 200); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
    R(ctx, '#0a0d14', 0, 196, 150, H - 196);
    for (let i = 0; i < 4; i++) { const x = 20 + i * 30; ctx.fillStyle = i % 2 ? '#4a3424' : '#3a2a20'; ctx.beginPath(); ctx.moveTo(x, 196); ctx.lineTo(x + 10, 182); ctx.lineTo(x + 20, 196); ctx.fill(); }
    sprite(ctx, 'granddad', 138, 197, { scale: 1, flip: true });
    // rain
    ctx.globalAlpha = 0.35; for (let i = 0; i < 70; i++) { const x = (rnd(i) * W + f * 3) % W, y = (rnd(i, 1) * H + f * 9) % H; R(ctx, '#a8b8d0', x, y, 1, 5); } ctx.globalAlpha = 1;
    // Kael on the ridge, the kite above him
    const pull = o.fx.pull ? Math.min(1, (o.pullT = (o.pullT || 0) + 1) / 70) : 0;
    const kx = 290 - pull * 30, ky = 142 - pull * 90;
    if (!o.fx.gone) {
      if (!o.fx.seam || pull < 0.2) { ctx.strokeStyle = '#c8c8c8'; ctx.beginPath(); ctx.moveTo(kx + 4, ky - 30); ctx.lineTo(o.fx.seam ? 262 : 330, o.fx.seam ? 60 : 40); ctx.stroke(); R(ctx, '#d8303a', (o.fx.seam ? 256 : 324), (o.fx.seam ? 54 : 34), 12, 10); }
      sprite(ctx, 'kael', kx, ky, { scale: 2, alpha: 1 - pull * 0.8, rot: pull * 0.6 });
      if (o.fx.bolt) { const b = ((o.boltT = (o.boltT || 0) + 1) % 60) / 60; R(ctx, '#ffd070', 330 - (330 - kx - 4) * b - 2, 40 + (ky - 70) * b - 2, 5, 5); art.glow(ctx, 330 - (330 - kx - 4) * b, 40 + (ky - 70) * b, 10, '#ffb030', 0.5); }
      if (o.fx.fist) { for (let i = 0; i < 6; i++) { const a = f * 0.3 + i; R(ctx, '#ffc040', kx + 6 + Math.cos(a) * 7, ky - 34 + Math.sin(a) * 7, 2, 2); } art.glow(ctx, kx + 6, ky - 34, 14, '#ffb030', 0.4); }
    }
  };
  // the Crusher Yard at the half-light hour: the oil drum fire, the tunnel mouth, the lamps down the line
  ST.camp = function (ctx, o, f) {
    grad(ctx, '#07080c', '#12100e');
    for (let i = 0; i < 9; i++) { ctx.fillStyle = '#16140f'; ctx.beginPath(); ctx.moveTo(i * 60 - 20, 200); ctx.lineTo(i * 60 + 10 + rnd(i) * 20, 120 + rnd(i, 1) * 50); ctx.lineTo(i * 60 + 50, 200); ctx.fill(); }
    // wires and half-lit lamps
    ctx.strokeStyle = '#2a2620'; ctx.beginPath(); ctx.moveTo(0, 40); ctx.quadraticCurveTo(160, 70, 330, 44); ctx.stroke();
    for (let i = 0; i < 5; i++) { const x = 30 + i * 62, y = 44 + Math.sin(i) * 8; R(ctx, '#e0b040', x, y, 3, 3); art.glow(ctx, x + 1, y + 1, 10, '#e0b040', 0.12); }
    // the tunnel and its station lamps far down
    R(ctx, '#020203', 360, 110, 120, 96); R(ctx, '#1a1812', 356, 104, 124, 6);
    for (let i = 0; i < 4; i++) { const out = o.fx.lampsOut && !o.fx.lampsBack && i >= 2; const x = 470 - i * 14, y = 150 + i * 2; if (!out) { R(ctx, '#f0c050', x, y, 2, 2); art.glow(ctx, x, y, 5, '#f0c050', 0.3); } }
    R(ctx, '#0e0c0a', 0, 206, W, H - 206); R(ctx, '#2a241c', 0, 206, W, 2);
    // the fire
    R(ctx, '#3a3a40', 200, 186, 22, 20); R(ctx, '#2a2a30', 200, 190, 22, 2);
    const fl = 1 + 0.15 * Math.sin(f * 0.3);
    art.glow(ctx, 211, 180, 70 * fl, '#ff8030', 0.14);
    for (let i = 0; i < 6; i++) { const h = 6 + ((f * 0.7 + i * 13) % 10); R(ctx, i % 2 ? '#ffb040' : '#ff6020', 202 + i * 3, 186 - h, 3, h); }
    sprite(ctx, 'kael', 160, 207, { scale: 2, anim: 'idle' });
    sprite(ctx, 'rook', 262, 207, { scale: 2, flip: true });
    sprite(ctx, 'fenn', 380, 207, { scale: 2, flip: false });
    // Fenn's wolf, lying across his feet
    const wa = 0.55 + 0.1 * Math.sin(f * 0.2);
    ctx.globalAlpha = wa; R(ctx, '#a070ff', 388, 198, 22, 7); R(ctx, '#c8a0ff', 406, 194, 7, 6); R(ctx, '#ffffff', 410, 196, 1, 1); ctx.globalAlpha = 1;
  };
  // the Ark: the Director's quiet room, the gold city far below the window
  ST.office = function (ctx, o, f) {
    grad(ctx, '#0c1018', '#161c28');
    R(ctx, '#1a2230', 0, 0, W, 8); for (let i = 0; i < 8; i++) R(ctx, '#121820', i * 64, 8, 2, 190);
    // the window and Aurelia under it
    R(ctx, '#2a3444', 300, 34, 150, 110); R(ctx, '#05070e', 304, 38, 142, 102);
    for (let i = 0; i < 40; i++) R(ctx, rnd(i, 5) > 0.5 ? '#e8c060' : '#a08040', 306 + rnd(i) * 138, 100 + rnd(i, 1) * 38, 1, 1);
    for (let i = 0; i < 12; i++) R(ctx, '#c8d0ff', 306 + rnd(i, 7) * 138, 40 + rnd(i, 8) * 40, 1, 1);
    R(ctx, '#3a4456', 296, 144, 158, 5);
    // the desk and the grey ledger
    R(ctx, '#0a0c12', 0, 200, W, H - 200); R(ctx, '#2a3040', 0, 200, W, 2);
    sprite(ctx, 'director', 150, 196, { scale: 2 });
    R(ctx, '#3a3028', 90, 168, 130, 8); R(ctx, '#2a2018', 100, 176, 8, 24); R(ctx, '#2a2018', 200, 176, 8, 24);
    R(ctx, '#8a8a90', 136, 162, 26, 6); R(ctx, '#c8c8d0', 138, 163, 22, 1);
    if (o.fx.clerk) sprite(ctx, 'clerk', 360, 198, { scale: 2, flip: true });
    if (o.cue === 'log' || o.cue === 'ledger') {
      ui.panel(ctx, 40, 40, 240, 70, '#c8ccd8', 0.97);
      if (o.cue === 'log') { txt(ctx, 'GATE TEST 41. FULL POWER.', 50, 48, '#1a1a22', { shadow: false }); txt(ctx, 'LOCATION: VHARRA, STORM STEPPE.', 50, 60, '#1a1a22', { shadow: false }); txt(ctx, 'MATTER RECEIVED: 1 KITE, CANVAS;', 50, 72, '#1a1a22', { shadow: false }); txt(ctx, '1 BOY, LIVING.', 50, 84, '#a01010', { shadow: false }); }
      else { txt(ctx, 'ESCAPED SUBJECT, THUNDER TEAR.', 50, 52, '#1a1a22', { shadow: false }); txt(ctx, 'DANGEROUS.', 50, 64, '#a01010', { shadow: false }); txt(ctx, 'Number to follow.', 50, 80, '#4a4a58', { shadow: false }); }
    }
  };

  // ================= the dialogue box of a scene =================
  function box(ctx, o) {
    const ln = o.lines[o.i]; if (!ln || !o.wrapped) return;
    const sp = o.sp || {}, sys = o.sys, bx = 16, by = 196, bw = W - 32, bh = 66;
    ui.panel(ctx, bx, by, bw, bh, sys ? '#5a7a9a' : (sp.col || '#8a92b8'), 0.95);
    let shown = Math.floor(o.chars), tx = sys ? bx + 12 : bx + 52, ty = sys ? by + 12 : by + 20;
    if (!sys) {
      if (sp.sheet && art.sheets[sp.sheet] && art.portrait) {
        art.portrait(ctx, sp.sheet, bx + 8, by + 8);
        const c = sp.col || '#8a92b8'; R(ctx, c, bx + 7, by + 7, 38, 1); R(ctx, c, bx + 7, by + 44, 38, 1); R(ctx, c, bx + 7, by + 7, 1, 38); R(ctx, c, bx + 44, by + 7, 1, 38);
      }
      txt(ctx, sp.name || '', tx, by + 7, sp.col || '#f5c542', { raw: true });
    }
    for (const row of o.wrapped) { if (shown <= 0) break; txt(ctx, row.slice(0, shown), tx, ty, sys ? '#bfe8ff' : '#ffffff', { raw: true }); shown -= row.length + 1; ty += 10; }
    const full = o.wrapped.join('').length + o.wrapped.length;
    if (o.chars >= full && SW.frame % 40 < 26) txt(ctx, 'v', bx + bw - 12, by + bh - 12, '#ffffff');
    txt(ctx, 'Esc: skip scene', W - 8, 4, '#5a6078', { align: 'right' });
  }

  // ================= cards and pages =================
  function backdrop(ctx, col) { const L = SW.lore; if (L && L.ui) L.ui.backdrop(ctx, col); else R(ctx, '#05060c', 0, 0, W, H); }
  function drawCard(ctx, o) {
    const c = o.chap, n = c.n;
    backdrop(ctx, c.col || '#b48cff');
    txt(ctx, 'THE HOLLOW CROWN', W / 2, 30, '#8a92b8', { align: 'center' });
    txt(ctx, 'CHAPTER ' + n, W / 2, 50, '#e8d8ff', { align: 'center', scale: 2 });
    const t = c.title.toUpperCase(); txt(ctx, t, W / 2, 74, '#f5c542', { align: 'center', scale: SW.textW(t) * 3 > 440 ? 2 : 3 });
    if (c.place) txt(ctx, c.place, W / 2, 104, '#c8ccd8', { align: 'center' });
    let y = 126; SW.wrap(c.card || '', 380).forEach(l => { txt(ctx, l, W / 2, y, '#ffffff', { align: 'center', raw: true }); y += 12; });
    if (o.t > 20 && SW.frame % 40 < 26) txt(ctx, 'J / Enter: begin', W / 2, 240, '#8a92b8', { align: 'center' });
  }
  function drawEnd(ctx, o) {
    const c = o.chap, n = o.n, nx = T.chapters[n + 1];
    backdrop(ctx, '#7dffa0');
    txt(ctx, 'END OF CHAPTER ' + n, W / 2, 40, '#7dffa0', { align: 'center', scale: 2 });
    txt(ctx, c.title.toUpperCase(), W / 2, 62, '#ffffff', { align: 'center' });
    let y = 92;
    if (c.after) { SW.wrap(c.after, 380).forEach(l => { txt(ctx, l, W / 2, y, '#c8ccd8', { align: 'center', raw: true }); y += 11; }); y += 8; }
    (o.opened || []).forEach(s => { txt(ctx, s, W / 2, y, '#f5c542', { align: 'center' }); y += 12; });
    txt(ctx, 'Hero Stories > The Book: the chapter ' + n + ' page is open.', W / 2, y + 4, '#8fd3ff', { align: 'center' }); y += 24;
    txt(ctx, nx ? 'Next: Chapter ' + (n + 1) + ', ' + nx.title : n >= 15 ? 'The story is finished. Your game is saved.' : 'Chapter ' + (n + 1) + ' comes in a later build. Your game is saved.', W / 2, y, '#e8d8ff', { align: 'center' });
    if (o.t > 30 && SW.frame % 40 < 26) txt(ctx, 'J / Enter: continue', W / 2, 240, '#8a92b8', { align: 'center' });
  }
  function drawPage(ctx, o) {
    const p = o.page, L = SW.lore, col = (p.pov && HR[p.pov] && HR[p.pov].color) || '#8fd3ff';
    backdrop(ctx, col);
    if (!o.rows) { o.rows = []; p.text.forEach((s, k) => { if (k) o.rows.push(null); if (s === '* * *') { o.rows.push({ t: '*  *  *', c: '#5a6078', center: true }); return; } SW.wrap(s, 380).forEach(l => o.rows.push({ t: l, c: '#ffffff' })); }); }
    ui.panel(ctx, 10, 8, W - 20, 24, col, 0.9);
    if (L && L.ui && p.pov && (HR[p.pov] || (L.heroes && L.heroes[p.pov]))) { L.ui.face(ctx, p.pov, 14, 10, 20, 20); }
    txt(ctx, p.title, 40, 12, '#ffffff', { raw: true });
    txt(ctx, 'From the book', W - 16, 12, '#8a92b8', { align: 'right' });
    const top = 40, view = 196, total = o.rows.reduce((a, r) => a + (r ? 10 : 6), 0);
    o.max = Math.max(0, total - view);
    ctx.save(); ctx.beginPath(); ctx.rect(40, top - 2, 400, view + 2); ctx.clip();
    let y = top - (o.scroll || 0);
    o.rows.forEach(r => { if (!r) { y += 6; return; } if (y > top - 12 && y < top + view) txt(ctx, r.t, r.center ? W / 2 : 50, y, r.c, { raw: true, align: r.center ? 'center' : undefined }); y += 10; });
    ctx.restore();
    if (total > view) { R(ctx, '#1c1e2e', 446, top, 2, view); const bh = Math.max(10, Math.round(view * view / total)); R(ctx, col, 446, top + Math.round((view - bh) * (o.scroll || 0) / Math.max(1, o.max)), 2, bh); }
    txt(ctx, 'W / S: scroll    A / D: page up / down    J or Esc: done', W / 2, 250, '#8a92b8', { align: 'center' });
  }
  T.draw = function (ctx, o) {
    if (o.kind === 'card') return drawCard(ctx, o);
    if (o.kind === 'end') return drawEnd(ctx, o);
    if (o.kind === 'page') return drawPage(ctx, o);
    if (o.kind === 'scene') {
      o.f = (o.f || 0) + 1;   // (the stage's own frame counter, for its motion)
      ctx.save();
      if (o.shakeT > 0) { o.shakeT--; ctx.translate(Math.round(Math.random() * 4 - 2), Math.round(Math.random() * 4 - 2)); }
      ctx.translate(0, -14);   // (the stage sits a little higher, so the dialogue box does not cover everyone's feet)
      (ST[o.stage] || ST.crownship)(ctx, o, o.f);
      ctx.restore();
      if (o.flashT > 0) { ctx.globalAlpha = o.flashT / 14; R(ctx, o.flashCol || '#ffffff', 0, 0, W, H); ctx.globalAlpha = 1; o.flashT--; }
      box(ctx, o);
    }
  };
})();
