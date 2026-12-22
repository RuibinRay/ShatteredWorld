// Director, third pass (second draft). Loaded after director2.js.
//   - armed heroes stand at ease (weapon lowered) when they have not fought for 3 s: no more blades aimed at friends
//   - Vael drawn from the game's own rig at full size (crisp), in the Crown's violet, instead of a 1.5x enlarged recolour
//   - S.fire draws a pixel flame with tongues and embers
(function () {
  const MV = window.MV, SW = window.SW, art = SW.art, fx = SW.fx, SP = MV.Scene.prototype;
  const FIGHT = { a1: 1, a2: 1, a3: 1, a4: 1, b1: 1, b2: 1, b3: 1, b4: 1, launcher: 1, sweep: 1, air: 1, special: 1, cast: 1, dash: 1, charge: 1, guard: 1, hurt: 1, stagger: 1, fall: 1, jump: 1 };
  const armed = a => { const s = art.sheets[a.sheet]; return !!(s && s.cfg && s.cfg.weapon); };
  const _pose = SP.pose; SP.pose = function (a, pose, pf) { const r = _pose.call(this, a, pose, pf); if (r && FIGHT[pose]) r.lastAtk = this.t; return r; };
  const _render = SP.render; SP.render = function () {
    const S = this, swapped = [];
    if (!S.live) for (const a of S.actors) if (a.pose === 'idle' && !a.noRest && S.t - (a.lastAtk == null ? -1e9 : a.lastAtk) > 180 && armed(a) && SW.mvSheet(a.sheet, 'rest')) { a.pose = 'rest'; swapped.push(a); }
    try { return _render.call(this); } finally { swapped.forEach(a => { a.pose = 'idle'; }); }
  };

  // ---- Vael, crisp
  const VOID = [14, 8, 24], LIGHT = [201, 170, 255], KEEP = 0.08, K = 2.4;
  function tint(cv) {
    const pair = SW.canvas(cv.width, cv.height), c = pair[0], x = pair[1]; x.drawImage(cv, 0, 0);
    const im = x.getImageData(0, 0, c.width, c.height), d = im.data;
    for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const l = (0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]) / 255, t = Math.pow(l, 0.8); for (let k = 0; k < 3; k++) d[i + k] = Math.round((VOID[k] + (LIGHT[k] - VOID[k]) * t) * (1 - KEEP) + d[i + k] * KEEP); }
    x.putImageData(im, 0, 0); return c;
  }
  function whiten(c) { const [f, x] = SW.canvas(c.width, c.height); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); return f; }
  function bakeTinted(id, cfg, set) { art.bake(id, cfg, set); const s = art.sheets[id]; s.img = tint(s.img); s.flash = whiten(s.img); if (s.head) s.head = tint(s.head); s.noSide = true; return s; }
  // ---- Vael's devil look (third series): two big curved horns, glowing eyes, a dark cape edge, drawn onto every frame of
  // his sheets at sheet resolution. The head of each frame is found from the rig itself (same maths as js/art.js drawRig),
  // so the horns sit on the head in every pose; sheet.headY tells the director where the head starts (crown, emotes) and
  // sheet.after adds the pulsing violet glow at the horn tips and the eyes.
  const RAD = Math.PI / 180;
  function rigHead(cfg, p, fw, fh) {
    const sc = cfg.sc || 1, TH = 7 * sc, SH = 7 * sc, TO = 12 * sc;
    const leg = (t, k) => { const kx = Math.sin(t * RAD) * TH, ky = Math.cos(t * RAD) * TH, a = (t - k) * RAD; return [kx, ky, kx + Math.sin(a) * SH, ky + Math.cos(a) * SH]; };
    const LF = leg(p.lF, p.lFk), LB = leg(p.lB, p.lBk), gy = fh - 4, hipY = p.air ? gy - (TH + SH) + (p.hy || 0) * sc : gy - Math.max(LF[3], LB[3]), hipX = fw / 2 + (p.hx || 0) * sc;
    const sl = Math.sin(p.lean * RAD), cl = Math.cos(p.lean * RAD), sx = hipX + sl * TO, sy = hipY - cl * TO, hx = sx + sl * 6 * sc + sc, hy = sy - cl * 6 * sc;
    return { x: Math.round(hx - 5.5 * sc), y: Math.round(hy - 5 * sc), u: sc };
  }
  MV.rigHead = rigHead;
  function framePoses(cfg, setName) {   // the pose of every frame, in the order art.bake lays them out
    const out = []; (art.SETS[setName] || []).forEach(n => { const src = (cfg.weapon && cfg.armed && art.POSES['b' + n.slice(1)] && /^a[1-4]$/.test(n)) ? art.POSES['b' + n.slice(1)] : art.POSES[n]; (src || []).forEach(p => out.push({ n, p })); }); return out;
  }
  // horn colours: outline, shadow, body, rim light; then the glow ramp toward the tip
  const HORN = { ol: '#06030b', sh: '#120a1e', bo: '#1f1233', hi: '#3a2560', g1: '#4b2386', g2: '#7a3ee0', g3: '#b98cff', g4: '#f1e4ff', dir: 1 };
  const FAR = { ol: '#06030b', sh: '#0b0614', bo: '#150c24', hi: '#26173f', g1: '#341864', g2: '#5a2db0', g3: '#8f66e0', g4: '#cdb8ff', dir: -1 };
  const hexA = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  // one horn as pixels: a tapered cubic curve from the base (bx, by), in head units u; returns the tip
  function horn(d, W, Hh, bx, by, u, pal, scaleK) {
    // dir 1: sweeps forward (toward the face) then up; dir -1: sweeps back then up — the pair reads as two horns even in profile
    const dir = pal.dir || 1, P = [[0, 0], [3.6 * dir * scaleK, -2.2 * scaleK], [5.4 * dir * scaleK, -7.4 * scaleK], [2.6 * dir * scaleK, -12.2 * scaleK]], N = 70, pts = [];
    for (let i = 0; i <= N; i++) { const t = i / N, m = 1 - t, X = m * m * m * P[0][0] + 3 * m * m * t * P[1][0] + 3 * m * t * t * P[2][0] + t * t * t * P[3][0], Y = m * m * m * P[0][1] + 3 * m * m * t * P[1][1] + 3 * m * t * t * P[2][1] + t * t * t * P[3][1]; pts.push({ t, x: bx + X * u, y: by + Y * u, r: (1.35 * Math.pow(1 - t, 0.85) + 0.32) * u * scaleK }); }
    for (let i = 0; i <= N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N, i + 1)], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1; pts[i].nx = dy / l; pts[i].ny = -dx / l; if (pts[i].nx + pts[i].ny * 0.6 < 0) { pts[i].nx *= -1; pts[i].ny *= -1; } }   // normal toward the light (front, up)
    const x0 = Math.max(0, Math.floor(Math.min.apply(null, pts.map(q => q.x - q.r)) - 2)), x1 = Math.min(W - 1, Math.ceil(Math.max.apply(null, pts.map(q => q.x + q.r)) + 2));
    const y0 = Math.max(0, Math.floor(Math.min.apply(null, pts.map(q => q.y - q.r)) - 2)), y1 = Math.min(Hh - 1, Math.ceil(Math.max.apply(null, pts.map(q => q.y + q.r)) + 2));
    const mask = {};
    for (let yy = y0; yy <= y1; yy++) for (let xx = x0; xx <= x1; xx++) {
      let best = null, bd = 1e9; for (const q of pts) { const dd = (xx + 0.5 - q.x) ** 2 + (yy + 0.5 - q.y) ** 2; if (dd < bd) { bd = dd; best = q; } }
      if (Math.sqrt(bd) > best.r) continue;
      const s = ((xx + 0.5 - best.x) * best.nx + (yy + 0.5 - best.y) * best.ny) / best.r, t = best.t;
      const col = t > 0.93 ? pal.g4 : t > 0.82 ? pal.g3 : t > 0.7 ? pal.g2 : t > 0.6 ? (s > 0 ? pal.g2 : pal.g1) : s > 0.45 ? pal.hi : s < -0.35 ? pal.sh : (t < 0.12 && s < 0 ? pal.sh : pal.bo);
      mask[yy * W + xx] = hexA(col);
    }
    // ring bands on the horn body (two dark grooves near the base)
    for (const k in mask) { const p = +k, xx = p % W, yy = (p - xx) / W; let best = null, bd = 1e9; for (const q of pts) { const dd = (xx + 0.5 - q.x) ** 2 + (yy + 0.5 - q.y) ** 2; if (dd < bd) { bd = dd; best = q; } } if ((Math.abs(best.t - 0.2) < 0.018 || Math.abs(best.t - 0.38) < 0.016) && best.r > 1.2 * u) mask[p] = hexA(pal.sh); }
    const ol = hexA(pal.ol);
    for (const k in mask) { const p = +k; d[p * 4] = mask[p][0]; d[p * 4 + 1] = mask[p][1]; d[p * 4 + 2] = mask[p][2]; d[p * 4 + 3] = 255; }
    // outline only where the frame is still empty (never over the face)
    for (const k in mask) { const p = +k, xx = p % W; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(o => { const q = p + o[0] + o[1] * W, qx = xx + o[0]; if (qx < 0 || qx >= W || q < 0 || q >= W * Hh || mask[q]) return; if (!d[q * 4 + 3]) { d[q * 4] = ol[0]; d[q * 4 + 1] = ol[1]; d[q * 4 + 2] = ol[2]; d[q * 4 + 3] = 255; } }); }
    const tp = pts[N]; return [tp.x, tp.y];
  }
  function devilize(s, cfg, setName) {
    const list = framePoses(cfg, setName), x = s.img.getContext('2d'), fw = s.fw, fh = s.fh, HEADS = art.HEADS || {}, tmpl = HEADS[cfg.head] || [];
    const eyes = []; tmpl.forEach((row, yy) => { for (let i = 0; i < row.length; i++) if (row[i] === 'e') eyes.push([i, yy]); });
    s.headY = {}; s.tips = {}; s.eyesAt = {};
    list.forEach((fp, f) => {
      if (fp.n === 'sleep') return;
      const cx = (f % s.cols) * fw, cy = Math.floor(f / s.cols) * fh, h = rigHead(cfg, fp.p, fw, fh), u = h.u, im = x.getImageData(cx, cy, fw, fh), d = im.data;
      const t1 = horn(d, fw, fh, h.x + 3.4 * u, h.y + 1.8 * u, u, FAR, 0.9), t2 = horn(d, fw, fh, h.x + 7.2 * u, h.y + 1.5 * u, u, HORN, 1);
      // glowing eyes: the eye cells of his head, lit
      const ec = [];
      eyes.forEach(e => { const ux = Math.round(11 * u) / 11, uy = Math.round(10 * u) / 10, ex = Math.round(h.x + e[0] * ux), ey = Math.round(h.y + e[1] * uy), ew = Math.max(1, Math.round(ux)); for (let yy = ey; yy < ey + ew; yy++) for (let xx = ex; xx < ex + ew; xx++) { if (xx < 0 || yy < 0 || xx >= fw || yy >= fh) continue; const i = (yy * fw + xx) * 4; if (!d[i + 3]) continue; const c = hexA(yy === ey && xx === ex ? '#ffffff' : '#e7a6ff'); d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; } ec.push([ex + ew / 2, ey + ew / 2]); });
      x.putImageData(im, cx, cy);
      s.headY[f] = h.y; s.tips[f] = [t1, t2]; s.eyesAt[f] = ec;
    });
    s.flash = whiten(s.img);
    s.after = function (ctx, f, a, S) {
      const tips = s.tips[f]; if (!tips || a.alpha < 0.3) return;
      const m = ctx.getTransform(), k = a.scale || 1, mir = a.face < 0 ? -1 : 1, pulse = 0.5 + 0.5 * Math.sin(S.t * 0.09 + (a.x || 0));
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      const at = (px, py) => [Math.round(m.e + (px - s.ox) * mir * m.a), Math.round(m.f + (py - s.oy) * m.d)];
      tips.forEach((tp, i) => { const q = at(tp[0], tp[1]); art.glow(ctx, q[0], q[1], Math.max(2, Math.round(2.6 * s.cfg.sc * k * (i ? 1 : 0.8))), '#a66bff', (0.26 + 0.2 * pulse) * a.alpha); ctx.globalAlpha = a.alpha * (0.6 + 0.4 * pulse); ctx.fillStyle = '#f4ecff'; ctx.fillRect(q[0], q[1], 1, 1); });
      (s.eyesAt[f] || []).forEach(e => { const q = at(e[0], e[1]); art.glow(ctx, q[0], q[1], Math.max(1, Math.round(0.9 * s.cfg.sc * k)), '#d07cff', (0.14 + 0.1 * pulse) * a.alpha); });
      ctx.restore();
    };
  }
  // the cape: its pixels are found by baking once with marker colours, then given a near-black edge and a violet lining
  function capeMask(cfg, setName) {
    if (!cfg.c || !cfg.c.trail) return null;
    const mk = Object.assign({}, cfg, { c: Object.assign({}, cfg.c, { trail: '#ff00fe', trailD: '#00fffe' }) }); art.bake('mv_cape_tmp', mk, setName);
    const t = art.sheets.mv_cape_tmp, im = t.img.getContext('2d').getImageData(0, 0, t.img.width, t.img.height); delete art.sheets.mv_cape_tmp; return im;
  }
  function capeEdge(s, mask) {
    if (!mask) return; const x = s.img.getContext('2d'), w = s.img.width, h = s.img.height, im = x.getImageData(0, 0, w, h), d = im.data, m = mask.data;
    const isC = p => p >= 0 && p < w * h && ((m[p * 4] === 255 && m[p * 4 + 1] === 0 && m[p * 4 + 2] === 254) || (m[p * 4] === 0 && m[p * 4 + 1] === 255 && m[p * 4 + 2] === 254)) && d[p * 4 + 3] > 0;
    const E = hexA('#07040d'), L = hexA('#3b1d66');
    for (let p = 0; p < w * h; p++) { if (!isC(p)) continue; const xx = p % w, edge = (xx > 0 && !isC(p - 1)) || (xx < w - 1 && !isC(p + 1)) || !isC(p - w) || !isC(p + w), dark = m[p * 4] === 0; const c = edge ? E : dark ? L : null; if (!c) continue; const k = edge ? 0.85 : 0.45; for (let j = 0; j < 3; j++) d[p * 4 + j] = Math.round(d[p * 4 + j] * (1 - k) + c[j] * k); }
    x.putImageData(im, 0, 0);
  }
  function bakeVael(id, cfg, setName) {
    const mask = capeMask(cfg, setName); const s = bakeTinted(id, cfg, setName);
    try { capeEdge(s, mask); } catch (e) { }
    try { devilize(s, cfg, setName); } catch (e) { MV.log && MV.log('devilize failed ' + (e && e.message)); }
    return s;
  }
  let vaelOk = null;
  MV.crispVael = function () {
    if (vaelOk !== null) return vaelOk;
    const d = art.sheets.director; if (!d || !d.cfg) return (vaelOk = false);
    try {
      const cfg = Object.assign({}, d.cfg, { sc: (d.cfg.sc || 1) * K });
      bakeVael('mv_vael', cfg, 'hero');
      // his acting poses, tinted the same way
      bakeVael('mv_vael~', Object.assign({}, cfg), 'mv'); art.sheets['mv_vael~'].src = art.sheets.mv_vael.img;
      return (vaelOk = true);
    } catch (e) { return (vaelOk = false); }
  };
  const _mvSheet = SW.mvSheet; SW.mvSheet = function (sheet, anim) { if (sheet === 'mv_vael' && SW.mvPoses[anim] && art.sheets['mv_vael~']) { art.sheets['mv_vael~'].src = art.sheets.mv_vael.img; return art.sheets['mv_vael~'].anims[anim] ? 'mv_vael~' : null; } return _mvSheet(sheet, anim); };
  const _add = SP.add; SP.add = function (id, o) {
    if (o && o.sheet === 'sg_vael' && MV.crispVael()) { o = Object.assign({}, o, { sheet: 'mv_vael', scale: (o.scale || 1) * 1.5 / K }); }
    return _add.call(this, id, o);
  };

  // ---- fire: a pixel flame (tongues that taper and flicker, a white-yellow core, embers rising)
  SP.fire = function (x, w, z) {
    const S = this; w = w || 16;
    return S.addDraw((c, cx, cy, t) => {
      const gy = Math.round(S.gy(x) - cy), x0 = Math.round(x - cx);
      art.glow(c, x0 + w / 2, gy - 8, w * 1.2, '#ff6a1a', 0.28 + 0.05 * Math.sin(t * 0.3));
      c.fillStyle = '#3a2618'; c.fillRect(x0 - 2, gy - 2, w + 4, 2); c.fillStyle = '#5a3a20'; c.fillRect(x0, gy - 3, w, 1);
      const n = Math.max(3, Math.round(w / 4));
      for (let i = 0; i < n; i++) {
        const cxi = x0 + 2 + i * (w - 4) / Math.max(1, n - 1), ph = t * 0.21 + i * 1.7, hgt = Math.round(7 + (w / 3) * (0.6 + 0.4 * Math.sin(ph)) * (1 - Math.abs(i - (n - 1) / 2) / n));
        for (let yy = 0; yy < hgt; yy++) {
          const k = yy / hgt, half = Math.max(0, Math.round((1 - k) * 2.2 + 0.4)), sway = Math.round(Math.sin(ph * 1.3 + yy * 0.5) * k * 1.6);
          c.fillStyle = k < 0.25 ? '#fff3b0' : k < 0.55 ? '#ffc23a' : k < 0.85 ? '#ff7a1a' : '#c8401a';
          c.fillRect(Math.round(cxi - half + sway), gy - 3 - yy, half * 2 + 1, 1);
        }
      }
      for (let e = 0; e < 4; e++) { const life = (t * 0.6 + e * 23) % 40, ex = x0 + w / 2 + Math.sin(e * 7 + life * 0.2) * w * 0.4, ey = gy - 10 - life * 0.7; c.globalAlpha = Math.max(0, 1 - life / 40); c.fillStyle = '#ffb040'; c.fillRect(Math.round(ex), Math.round(ey), 1, 1); }
      c.globalAlpha = 1;
    }, z == null ? 3 : z);
  };
})();
