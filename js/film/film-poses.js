// Extra acting poses for the film, baked from each character's own rig (SW.art.bake) into a side sheet '<sheet>~'.
// Angles as in js/art.js: degrees from straight down, positive = toward the way the character faces.
//   P(lean, armFront, elbowFront, armBack, elbowBack, legFront, kneeFront, legBack, kneeBack, opts)
(function () {
  const SW = window.SW, art = SW.art;
  const P = (lean, aF, aFe, aB, aBe, lF, lFk, lB, lBk, o) => Object.assign({ lean, aF, aFe, aB, aBe, lF, lFk, lB, lBk }, o || {});
  const POSES = {
    kneel: [P(10, 42, 28, -6, 12, 80, 80, -15, 75, { tr: 30 }), P(12, 42, 30, -6, 14, 80, 80, -15, 75, { tr: 34 })],       // one knee down, hand on the knee
    kneeldown: [P(36, 18, 4, -24, 14, 80, 80, -15, 75, { tr: 60 }), P(39, 18, 6, -24, 16, 80, 80, -15, 75, { tr: 64 })],   // beaten: head hanging, fist to the ground
    kneelup: [P(-6, 55, 50, -10, 20, 80, 80, -15, 75, { tr: 10 })],                                                          // on one knee, looking up
    rise: [P(22, 30, 40, -30, 30, 62, 70, -22, 40, { tr: 40 }), P(12, 20, 50, -30, 40, 36, 36, -20, 16, { tr: 30 })],          // pushing back up
    angry: [P(9, -24, 72, -42, 60, 22, 10, -22, 4, { tr: 40 }), P(10, -26, 76, -44, 64, 22, 10, -22, 4, { tr: 46 })],          // fists clenched, leaning in
    shout: [P(18, -52, 28, -72, 18, 28, 14, -26, 2, { tr: 70 }), P(20, -56, 30, -76, 20, 28, 14, -26, 2, { tr: 80 })],          // arms thrown back
    point: [P(4, 88, 4, -15, 22, 12, 8, -12, 6)],
    cross: [P(-3, 30, 115, 52, 98, 8, 4, -8, 4), P(-3, 31, 115, 52, 99, 8, 4, -8, 4)],                                           // arms crossed
    think: [P(0, 34, 142, 44, 78, 8, 6, -8, 4)],
    lookup: [P(-12, -4, 6, -10, 6, 8, 6, -8, 4, { tr: 0 })],
    headdown: [P(14, 12, 2, 8, 2, 6, 4, -6, 4, { tr: 30 })],
    shock: [P(-16, 100, 40, -60, -20, 16, 4, -14, 10, { tr: -10 })],
    reach: [P(20, 96, 0, -30, 12, 30, 20, -25, 5, { tr: 50 })],
    talk: [P(2, 55, 50, -12, 15, 10, 8, -10, 6), P(3, 48, 62, -12, 17, 10, 8, -10, 6), P(2, 60, 44, -12, 15, 10, 8, -10, 6)],
    talk2: [P(1, 30, 84, -14, 20, 10, 8, -10, 6), P(2, 26, 92, -14, 22, 10, 8, -10, 6)],
    fist: [P(0, 122, 58, -18, 30, 10, 6, -10, 6), P(0, 124, 60, -18, 32, 10, 6, -10, 6)],                                         // one fist raised: resolve
    command: [P(-2, 140, 10, -14, 18, 12, 6, -12, 6)],                                                                           // arm raised, ordering
    offer: [P(24, 62, 10, -20, 14, 20, 22, -16, 4)],                                                                             // leaning down with a hand out
    bow: [P(52, 20, 10, 10, 10, 6, 4, -6, 4, { tr: 80 })],
    stagger: [P(-12, -40, 12, 60, 40, -6, 22, -26, 2, { tr: -10 }), P(-8, -30, 16, 50, 44, -2, 18, -22, 4, { tr: 0 })],
    sit: [P(-8, 26, 30, 14, 40, 88, 12, 78, 34, { tr: 10 })],                                                                    // on the ground, legs out
    rest: [P(2, -4, 6, -12, 15, 10, 8, -10, 6, { wp: -38 }), P(3, -4, 8, -12, 17, 10, 8, -10, 6, { wp: -36 })],   // weapon lowered, tip to the ground: at ease
    walk: Array.from({ length: 8 }, (_, i) => { const ph = i / 8 * Math.PI * 2, s = Math.sin(ph), c = Math.cos(ph); return P(3, -17 * s, 14 + 6 * Math.max(0, -s), 17 * s, 14 + 6 * Math.max(0, s), 20 * s, 3 + 27 * Math.max(0, c), -20 * s, 3 + 27 * Math.max(0, -c), { tr: 22 + 8 * c }); }),   // 8 frames: contact, pass, contact, pass; arms opposite the legs
    hover: [P(-2, -18, 12, -30, 12, 8, 10, -6, 22, { air: 1, hy: 0, tr: 10 }), P(-2, -20, 14, -32, 14, 9, 12, -5, 24, { air: 1, hy: 1, tr: 14 })],
    hoverarm: [P(-4, 120, 10, -30, 12, 8, 10, -6, 22, { air: 1, hy: 0, tr: 10 })],                                                // floating, one hand raised
    fallen: [P(-78, -110, 14, -84, 12, 86, 6, 78, 10, { air: 1, hy: 11, tr: 80 })],                                               // on the back
    prone: [P(80, 100, 10, 80, 20, -84, 4, -78, 8, { air: 1, hy: 11, tr: 100 })],                                                // face down
    armsup: [P(-4, 165, 8, 150, 12, 10, 4, -10, 4)],
    brace: [P(-8, 70, 100, 50, 110, 26, 30, -24, 6, { tr: -20 })],                                                                // arms up against a blast
    // asleep: curled (knees drawn up, hands folded at the chest, weapon laid along the body). Baked upright like every pose,
    // then turned on its side by sleepify() below (head toward the back, i.e. left when facing right), eyes closed;
    // four frames = one slow breath (the chest rises by a pixel)
    sleep: [0, 3, 6, 3].map(b => P(b, 12 + b, 22, -6, 12, 40, 70, 26, 58, { air: 1, tr: 12, wp: -150 }))
  };
  // weapons hang from the hand at an absolute angle in the film's acting poses (the rig adds wp to the forearm angle; the
  // game's default +30 from a raised forearm points the blade up out of its cell, where it bled into the frame above)
  Object.keys(POSES).forEach(n => POSES[n].forEach(f => { if (f.wp === undefined) f.wp = 18 - (f.aF + f.aFe); }));
  Object.assign(art.POSES, POSES);
  // ---- sleeping: turn the 'sleep' frames of a film side sheet onto their side and close the eyes
  const hexRGB = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  function sleepify(s) {
    const list = s && s.anims && s.anims.sleep; if (!list || !s.cfg) return;
    const C = s.cfg.c || {}, sc = s.cfg.sc || 1, eye = hexRGB(C.eye || '#15121c'), skin = hexRGB(C.skin || '#d8b090'), lash = skin.map(v => Math.round(v * 0.42));
    const x = s.img.getContext('2d'), fw = s.fw, fh = s.fh, done = {};
    for (const f of list) {
      if (done[f]) continue; done[f] = 1;
      const cx = (f % s.cols) * fw, cy = Math.floor(f / s.cols) * fh, im = x.getImageData(cx, cy, fw, fh), d = im.data;
      let bx0 = fw, by0 = fh, bx1 = -1, by1 = -1;
      for (let yy = 0; yy < fh; yy++) for (let xx = 0; xx < fw; xx++) if (d[(yy * fw + xx) * 4 + 3] > 0) { if (xx < bx0) bx0 = xx; if (xx > bx1) bx1 = xx; if (yy < by0) by0 = yy; if (yy > by1) by1 = yy; }
      if (bx1 < 0) continue;
      // closed eyes: eye pixels inside the head (interior ones, so the outline is left alone) become skin with a lash line under
      const op = (xx, yy) => xx >= 0 && yy >= 0 && xx < fw && yy < fh && d[(yy * fw + xx) * 4 + 3] > 0, hy1 = Math.min(fh - 1, by0 + Math.round(11 * sc)), mark = {};
      for (let yy = by0; yy <= hy1; yy++) for (let xx = bx0; xx <= bx1; xx++) { const i = (yy * fw + xx) * 4; if (!d[i + 3] || Math.abs(d[i] - eye[0]) > 3 || Math.abs(d[i + 1] - eye[1]) > 3 || Math.abs(d[i + 2] - eye[2]) > 3) continue; if (op(xx - 1, yy) && op(xx + 1, yy) && op(xx, yy - 1) && op(xx, yy + 1)) mark[yy * fw + xx] = 1; }
      // (a closed lid is a line across the face: the lowest eye pixel and the one behind it, in a dark lash colour; the rest skin)
      for (const k in mark) { const p = +k, xx = p % fw, yy = (p - xx) / fw, low = !mark[p + fw], i = p * 4, c = low ? lash : skin; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; if (low && op(xx - 1, yy) && !mark[p - 1]) { const j = (p - 1) * 4; d[j] = lash[0]; d[j + 1] = lash[1]; d[j + 2] = lash[2]; } }
      // a quarter turn (head toward the back, front up), then laid on the ground line of the cell, centred
      const nw = by1 - by0 + 1, nh = bx1 - bx0 + 1, out = x.createImageData(nw, nh), o = out.data;
      for (let yy = by0; yy <= by1; yy++) for (let xx = bx0; xx <= bx1; xx++) { const i = (yy * fw + xx) * 4, j = ((bx1 - xx) * nw + (yy - by0)) * 4; o[j] = d[i]; o[j + 1] = d[i + 1]; o[j + 2] = d[i + 2]; o[j + 3] = d[i + 3]; }
      x.clearRect(cx, cy, fw, fh);
      x.putImageData(out, cx + Math.round(fw / 2 - nw / 2), cy + (fh - 1 - nh));
    }
    const fl = s.flash; if (fl && fl.getContext) { const fx2 = fl.getContext('2d'); fx2.clearRect(0, 0, fl.width, fl.height); fx2.globalCompositeOperation = 'source-over'; fx2.drawImage(s.img, 0, 0); fx2.globalCompositeOperation = 'source-in'; fx2.fillStyle = '#fff'; fx2.fillRect(0, 0, fl.width, fl.height); fx2.globalCompositeOperation = 'source-over'; }
  }
  SW.mvSleepify = sleepify;
  // every baked frame is clipped to its own cell, so a long weapon can never spill into the next frame of the sheet
  const _bake = art.bake; art.bake = function (id, cfg, setName) {
    if (setName === 'mv') {
      const sc = cfg.sc || 1, fw = Math.round(80 * sc / 2) * 2, fh = Math.round(72 * sc / 2) * 2, keep = SW.canvas;
      SW.canvas = function () { const r = keep.apply(this, arguments), x = r[1], tr = x.translate.bind(x); x.translate = function (dx, dy) { tr(dx, dy); if (Number.isInteger(dx / fw) && Number.isInteger(dy / fh)) { x.beginPath(); x.rect(0, 0, fw, fh); x.clip(); } }; return r; };
      try { const r = _bake.apply(this, arguments); try { sleepify(art.sheets[id]); } catch (e) { } return r; } finally { SW.canvas = keep; }
    }
    const r = _bake.apply(this, arguments); if (setName === 'mv') { try { sleepify(art.sheets[id]); } catch (e) { } } return r; };
  art.SETS.mv = Object.keys(POSES);
  const tried = {};
  // the sheet that holds `anim` for this character: its own, its movie side sheet, or null
  SW.mvSheet = function (sheet, anim) {
    const s = art.sheets[sheet]; if (!s) return null;
    if (!POSES[anim]) return s.anims[anim] ? sheet : null;
    const id = sheet + '~';
    if (art.sheets[id] && art.sheets[id].src === s.img) return id;
    if (!s.cfg || tried[sheet] === s.img || /^sg_/.test(sheet) || s.noSide) return null;   // recoloured sheets would bake back in their old colours
    tried[sheet] = s.img;
    try { art.bake(id, s.cfg, 'mv'); art.sheets[id].src = s.img; return id; } catch (e) { return null; }
  };
  SW.mvPoses = POSES;
})();
