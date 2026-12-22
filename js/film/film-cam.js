// Director, second pass (after the first review scored the episodes 274-338 / 500). Loaded after sets.js.
//   - framing that keeps whole bodies in frame, feet on a fixed line above the subtitles, inside the stage bounds
//   - S.frame([actors]) and automatic two-shots for dialogue
//   - movements that cancel each other (no actor left hanging in the air)
//   - S.fight: staged takedowns that read one at a time, bodies stay where they fall
//   - S.fog, S.finishBlow, roomier portrait panels
(function () {
  const MV = window.MV, SW = window.SW, fx = SW.fx, art = SW.art, SP = MV.Scene.prototype, W = 480, H = 270, OW = 1920, OH = 1080;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  // the stage: the camera never shows anything left of x0 or right of x1 (walls, pits, the edge of the map)
  SP.bounds = function (x0, x1) { this.bx0 = x0; this.bx1 = x1; };
  function camFor(S, xa, xb, feetY, z, k) {
    z = Math.max((S.set && S.set.minZ) || 1, z); const vw = W / z, vh = H / z; let x = (xa + xb) / 2;
    const lo = (S.bx0 != null ? S.bx0 : 0) + vw / 2, hi = (S.bx1 != null ? S.bx1 : (S.set ? S.set.w : W)) - vw / 2; if (lo <= hi) x = clamp(x, lo, hi);
    if (k == null) k = z >= 3.4 ? 0.33 : z >= 2.5 ? 0.27 : 0.2;   // feet at 70-83% of the frame height: clear of the subtitles
    return { x, y: feetY - k * vh, z };
  }
  // frame a group: everyone's whole body in shot. o: zmax (2.2), margin (46), frames (40; 0 = cut), ease, z (force)
  SP.frame = function (list, o) {
    o = o || {}; const S = this, as = list.map(a => S.who(a)).filter(Boolean); if (!as.length) return 0;
    const x0 = Math.min.apply(null, as.map(a => a.x - 16 * a.scale)), x1 = Math.max.apply(null, as.map(a => a.x + 16 * a.scale)), feet = Math.max.apply(null, as.map(a => a.y)), m = o.margin == null ? 46 : o.margin;
    const z = o.z || clamp(W / ((x1 - x0) + m * 2), 1, o.zmax || 2.2), c = camFor(S, x0, x1, feet, z, o.k);
    if (o.frames === 0) { S.camSet(c.x, c.y, c.z); return 0; } return S.camTo(c.x, c.y, c.z, o.frames || 40, o.ease);
  };
  SP.shot = function (a, shot, frames, dx, ease) {
    a = this.who(a); if (!a) return 0; const z = typeof shot === 'number' ? shot : { wide: 1, full: 1.35, mid: 1.9, close: 2.7, xclose: 3.8 }[shot || 'mid'];
    const low = { kneel: 8, kneeldown: 12, kneelup: 6, sit: 10, prone: 16, fallen: 16, bow: 6 }[a.pose] || 0;   // a low pose: bring the camera down to the face
    const c = camFor(this, a.x + (dx || 0), a.x + (dx || 0), a.y + (z >= 2.5 ? low * a.scale : 0), z);
    if (frames === 0) { this.camSet(c.x, c.y, c.z); return 0; } return this.camTo(c.x, c.y, c.z, frames || 40, ease);
  };
  SP.two = function (a, b, frames, zmax) { return this.frame([a, b], { frames, zmax: zmax || 2.1 }); };
  // cut = an instant change of shot (use between beats instead of a slow drift)
  SP.cut = function (list, o) { return this.frame(Array.isArray(list) ? list : [list], Object.assign({ frames: 0 }, o || {})); };

  // ---- movement with cancellation: a new move on an actor ends the old one
  const tok = a => (a.mv = (a.mv || 0) + 1);
  // walking: the cycle advances with the distance covered, so feet do not slide; a short settle at the end
  const STRIDE = { walk: 2.4, run: 4.4 };
  SP.walk = function* (a, x, speed, pose) { a = this.who(a); const my = tok(a), sp = speed || 0.9, an = pose || (sp > 1.6 ? 'run' : 'walk'), st = STRIDE[an]; a.face = x >= a.x ? 1 : -1; this.pose(a, an); let dist = 0; const n = an === 'walk' && !SW.mvSheet(a.sheet, 'walk') ? 0 : 8; while (Math.abs(x - a.x) > sp && a.mv === my) { const left = Math.abs(x - a.x), v = Math.min(sp, Math.max(0.35, left / 10)); a.x += a.face * v; dist += v; if (st && n) a.pf = Math.floor(dist / st) % n; if (!a.fly && !a.flat) a.y = this.gy(a.x, a.y - 40); if (an === 'run' && (dist % 18) < v) fx.dust(a.x - a.face * 4, a.y, 1, -a.face); yield 1; } if (a.mv !== my) return; a.x = x; this.pose(a, 'idle'); };
  SP.go = function (a, x, speed, pose, then) { return this.fork(function* () { const b = this.who(a), my = (b.mv || 0) + 1; yield* this.walk(b, x, speed, pose); if (then && b.mv === my) this.pose(b, then); }); };
  SP.knock = function (a, dx, h, frames, end) { a = this.who(a); const my = tok(a), x0 = a.x, y0 = a.y, n = frames || 34, S = this, land = a.fly ? y0 : null; S.pose(a, 'fall'); a.face = dx > 0 ? -1 : 1; return S.fork(function* () { for (let i = 1; i <= n; i++) { if (a.mv !== my) return; const t = i / n; a.x = x0 + dx * t; const gy = land == null ? S.gy(a.x, Math.min(y0, S.gy(a.x)) - 60) : land; a.y = lerp(y0, gy, t) - Math.sin(t * Math.PI) * (h || 30); yield 1; } a.y = land == null ? S.gy(a.x, a.y - 30) : land; S.pose(a, end || 'fallen'); for (let k = 0; k < 4; k++) fx.dust(a.x, a.y, 2, k % 2 ? 1 : -1); S.sfx('land'); }); };
  SP.jumpTo = function (a, x, y, h, frames, end) { a = this.who(a); const my = tok(a), x0 = a.x, y0 = a.y, n = frames || 30, S = this; a.face = x >= x0 ? 1 : -1; S.pose(a, 'jump'); return S.fork(function* () { for (let i = 1; i <= n; i++) { if (a.mv !== my) return; const t = i / n; a.x = lerp(x0, x, t); a.y = lerp(y0, y, t) - Math.sin(t * Math.PI) * (h || 40); if (t > 0.55 && a.pose === 'jump') S.pose(a, 'fall'); yield 1; } a.x = x; a.y = y; S.pose(a, end || 'idle'); fx.dust(a.x, a.y, 3, 1); }); };
  const ATK = { a1: 1, a2: 1, a3: 1, a4: 1, launcher: 1, sweep: 1, air: 1, special: 1, cast: 1, point: 1 }, VILL = { itsuki: 1, rue: 1, convergence: 1, vael: 1, vega: 1, noct: 1, mira: 1, corvin: 1, lux: 1, opal: 1, tessa: 1, orin: 1, hex: 1, apis: 1, slick: 1, mika: 1, ryo: 1 };
  const teamOf = a => a.team || (a.crown || VILL[a.id] || !SW.data.heroes[a.id] ? 'e' : 'h');
  const _pose = SP.pose; SP.pose = function (a, pose, pf) { a = _pose.call(this, a, pose, pf); if (a && ATK[pose] && !a.noAim) { const t = teamOf(a); let best = null, bd = 1e9; for (const o of this.actors) { if (o === a || o.hidden || o.alpha < 0.3 || teamOf(o) === t || o.pose === 'fallen' || o.pose === 'prone' || o.pose === 'down') continue; const dd = Math.abs(o.x - a.x) + Math.abs(o.y - a.y) * 0.5; if (dd < bd) { bd = dd; best = o; } } if (best && bd < 400 && Math.abs(best.x - a.x) > 3) a.face = best.x > a.x ? 1 : -1; } return a; };

  // put everyone on the ground where they stand (after a blast), cancelling anything in flight
  SP.ground = function (list, pose) { const S = this; list.forEach(a => { a = S.who(a); if (!a) return; tok(a); if (!a.fly) a.y = S.gy(a.x); if (pose) S.pose(a, pose); }); };
  // spread actors so that no two stand closer than `gap` (keeps order)
  SP.spread = function (list, gap) { const as = list.map(a => this.who(a)).filter(Boolean).sort((p, q) => p.x - q.x); for (let i = 1; i < as.length; i++) if (as[i].x - as[i - 1].x < gap) as[i].x = as[i - 1].x + gap; as.forEach(a => { if (!a.fly) a.y = this.gy(a.x); }); };

  // ---- staged fighting that reads: one takedown at a time
  // S.fight(hero, foes, o): for each foe: (cut to the pair) approach, wind-up, hit with hit-stop, the foe is thrown and
  // stays down. o.cam false = leave the camera (background fighters); o.finisher 'lightning' | 'heavy' on the last foe;
  // o.col; o.zmax; o.pause (frames between takedowns, default 14)
  const MOVES = [['a1', 1, 30, 14], ['a2', 2, 36, 18], ['launcher', 3, 14, 46], ['a4', 2, 44, 20], ['sweep', 1, 28, 10], ['a3', 3, 40, 22]];
  SP.fight = function* (hero, foes, o) {
    o = o || {}; const S = this, h = S.who(hero), col = o.col || MV.colOf2(h.id); let k = o.start || 0;
    if (o.finisher && SW.data.heroes[h.id]) MV.img('/assets/source/ult_' + h.id + '.png');
    for (let n = 0; n < foes.length; n++) {
      const f = foes[n], last = n === foes.length - 1, side = f.x >= h.x ? 1 : -1, tx = f.x - side * 22, mv = MOVES[k++ % MOVES.length];
      h.face = side; f.face = -side; if (f.pose === 'idle' || f.pose === 'walk' || f.pose === 'run') S.pose(f, 'guard');
      if (o.cam !== false) S.frame([h, f], { frames: 18, zmax: o.zmax || 1.8, ease: 'out' });
      if (Math.abs(tx - h.x) > 6) { tok(h); S.pose(h, 'dash'); S.sfx('dash'); const steps = Math.max(6, Math.round(Math.abs(tx - h.x) / 8)), x0 = h.x; for (let i = 1; i <= steps; i++) { h.x = lerp(x0, tx, i / steps); if (!h.fly && !h.flat) h.y = S.gy(h.x, h.y - 40); if (i % 2 === 0) fx.ghost(SW.mvSheet(h.sheet, 'dash') || h.sheet, 'dash', 0, h.x, h.y, h.face < 0); yield 1; } }
      const fin = last && o.finisher;
      if (fin && o.trade !== 0) { for (let q = 0; q < (o.trade || 3); q++) { const at = q % 2 ? f : h, df = q % 2 ? h : f, an = ['a2', 'a1', 'a4'][q % 3]; S.pose(at, an, 0); S.pose(df, 'guard'); yield 6; S.pose(at, an, 1); S.sfx('swing'); fx.slash((h.x + f.x) / 2, h.y - 22, at.face, 1 + q % 3, q % 2 ? '#cfd6ff' : col, 26); yield 2; fx.spark((h.x + f.x) / 2, h.y - 22, '#ffffff', 8, 3); S.sfx(q === 2 ? 'heavy' : 'block'); S.shake(3, 8); S.freeze = 3; df.x += at.face * 3; yield 10 - q * 2; S.pose(at, an, 2); yield 4; } S.pose(f, 'stagger'); }
      if (fin) {   // the finisher: the hero's ultimate art, a charge the whole frame feels, then the blow in slow motion
        if (SW.data.heroes[h.id] && o.art !== false) S.cutin(h.id, 54, { art: 'ult_' + h.id, side: side > 0 ? 'l' : 'r', col });
        S.pose(h, 'charge'); S.aura(h, col, 40); S.sfx('charge'); if (o.cam !== false) S.shot(h, 'close', 16, side * 12, 'out'); S.speed = 0.4; S.speedLines(true, col); yield 16; S.speed = 1; S.speedLines(false);
        if (o.cam !== false) S.frame([h, f], { frames: 8, zmax: 1.5, ease: 'out' }); S.pose(h, 'special', 1); S.impact(3);
        if (fin === 'lightning') { S.lightning(f.x, col); S.lightning(f.x + side * 10, col); }
        S.hit(f, { col, heavy: true, shake: 9, stop: 12 }); S.blast(f.x, f.y - 20, col, 70, true); S.speed = 0.45; S.knock(f, side * 86, 44, 42, 'fallen'); yield 30; S.speed = 1; yield 20; S.pose(h, 'idle');
        const fl = o.line === false ? null : (o.line || MV.finishLine(h.id)); if (fl) yield* S.say(h, fl, { shot: o.cam === false ? false : 'mid', cps: 15, hold: -10 });
      } else {
        // 1. the foe swings first and is parried  2. a quick counter staggers them  3. a different throw each time
        const others = foes.filter(q => q !== f && q.pose !== 'fallen' && q.pose !== 'prone' && q.pose !== 'fall'); others.forEach((q, i) => { q.face = h.x > q.x ? 1 : -1; S.pose(q, i % 2 ? 'guard' : 'a1', 0); });
        S.pose(f, 'a1', 0); S.pose(h, 'guard'); yield 9; S.pose(f, 'a1', 1); S.sfx('swing'); fx.slash(h.x + side * 8, h.y - 22, -side, 1, '#cfd6ff', 22); yield 3;
        fx.spark(h.x + side * 9, h.y - 22, '#ffffff', 7, 3); S.sfx('block'); S.shake(2, 6); S.freeze = 3; h.x -= side * 4; yield 9;
        const m1 = MOVES[(k + 1) % MOVES.length]; S.pose(h, m1[0], 0); yield 5; S.pose(h, m1[0], 1); S.sfx('swing'); fx.slash(f.x - side * 6, f.y - 22, side, m1[1], col, 26); yield 2;
        S.hit(f, { col, shake: 3, stop: 5 }); S.pose(f, 'hurt'); f.x += side * 7; fx.dust(f.x, f.y, 2, side); yield 12; S.pose(h, m1[0], 2); yield 6;
        const style = n % 4; S.pose(h, mv[0], 0); yield 7; S.pose(h, mv[0], 1); S.sfx('swing'); fx.slash(f.x - side * 6, f.y - 18, side, mv[1], col, 34); yield 2;
        S.hit(f, { col, heavy: true, shake: 5, stop: 8 });
        if (style === 0) S.knock(f, side * 52, 22, 34, 'fallen');                       // thrown clear
        else if (style === 1) S.knock(f, side * 10, 58, 46, 'prone');                   // launched straight up, lands face down
        else if (style === 2) { S.knock(f, -side * 44, 40, 40, 'fallen'); }             // thrown back over the hero's shoulder
        else { S.knock(f, side * 26, 8, 22, 'prone'); fx.ring(f.x, f.y, col, 4, 30, 14); }   // swept off their feet
        yield 12; S.pose(h, mv[0], 2); yield 10; S.pose(h, 'idle'); yield o.pause == null ? 18 : o.pause;
      }
    }
  };
  SP.melee = function* (hero, foes, o) { yield* this.fight(hero, foes, Object.assign({ cam: false, pause: 6 }, o || {})); };
  // the end of a duel, staged on the dialogue set: winner's blow throws the loser, who lands and ends on a knee
  SP.finishBlow = function* (winner, loser, o) {
    o = o || {}; const S = this, w = S.who(winner), l = S.who(loser), side = l.x >= w.x ? 1 : -1, col = o.col || MV.colOf2(w.id);
    w.face = side; l.face = -side; S.frame([w, l], { frames: 0, zmax: 1.6 }); S.pose(w, 'special', 1); S.pose(l, 'hurt'); S.impact(3); S.flash('#fff', 10);
    if (o.lightning) S.lightning(l.x, col); S.hit(l, { col, heavy: true, shake: 10, stop: 12 }); S.blast(l.x, l.y - 20, col, 80, true);
    S.knock(l, side * (o.dx || 70), 40, 40, 'prone'); yield 50; S.pose(w, o.winPose || 'idle'); yield 40;
    S.shot(l, 'close', 60); l.tremble = 1; yield 50; S.pose(l, 'kneeldown'); l.face = -side; yield 50; l.tremble = 0;
  };
  // soft drifting fog / gas / smoke. S.fog('#6dff7a', 0.3) ; returns the layer (set .a to fade)
  SP.fog = function (col, a, z) { const st = { a: a || 0.3 }, n = parseInt(col.slice(1), 16), rgb = ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255); this.addDraw((c, cx, cy, t) => { for (let i = 0; i < 14; i++) { const x = ((i * 97 + t * (0.2 + (i % 4) * 0.08)) % 640) - 80, y = 150 + ((i * 53) % 110) + Math.sin(i + t * 0.02) * 10, r = 50 + (i % 5) * 14, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(' + rgb + ',' + (st.a * (0.5 + (i % 3) * 0.2)).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); } }, z == null ? 40 : z); return st; };
  // fire on the ground at x (flicker + glow), for burning streets
  SP.fire = function (x, w, z) { const S = this; return S.addDraw((c, cx, cy, t) => { const gy = S.gy(x) - cy; for (let i = 0; i < w; i += 3) { const hh = 6 + ((i * 7 + (t >> 2) * 13) % 16); c.fillStyle = (i + (t >> 2)) % 3 ? '#ff7a2a' : '#ffd24a'; c.fillRect(Math.round(x + i - cx), Math.round(gy - hh), 2, hh); } art.glow(c, x + w / 2 - cx, gy - 8, w * 0.8, '#ff6a1a', 0.3); }, z == null ? 3 : z); };

  // ---- portrait panel: art fills the band, the hero's colour behind it
  SP.cutin = function (id, frames, o) {
    o = o || {}; const S = this, im = MV.img('/assets/source/' + (o.art || 'hero_' + id) + '.png'), n = frames || 80, st = { t: 0 }, col = o.col || MV.colOf2(id);
    const f = (c) => {
      st.t++; const k = st.t < 10 ? st.t / 10 : st.t > n - 10 ? Math.max(0, (n - st.t) / 10) : 1, e = 1 - Math.pow(1 - k, 3), bh = 430 * e, y0 = (o.y || 470) - bh / 2;
      if (bh < 4 || !im.complete || !im.naturalWidth) return;
      c.save(); c.beginPath(); c.moveTo(0, y0 + 46); c.lineTo(OW, y0 - 46); c.lineTo(OW, y0 + bh - 46); c.lineTo(0, y0 + bh + 46); c.closePath(); c.clip();
      c.fillStyle = '#0b0914'; c.fillRect(0, 0, OW, OH); const g = c.createLinearGradient(0, 0, OW, 0); g.addColorStop(0, col); g.addColorStop(0.5, 'rgba(0,0,0,0)'); g.addColorStop(1, col); c.globalAlpha = 0.45; c.fillStyle = g; c.fillRect(0, 0, OW, OH);
      c.globalAlpha = 0.55; c.fillStyle = '#ffffff'; for (let i = 0; i < 30; i++) { const yy = y0 - 60 + ((i * 97 + st.t * 46) % (bh + 160)); c.fillRect(((i * 211 + st.t * 110) % (OW + 600)) - 300, yy, 220 + (i % 4) * 140, 2 + (i % 3) * 2); }
      c.globalAlpha = 1; c.imageSmoothingEnabled = true;
      const sc = Math.max(1500 / im.naturalWidth, 900 / im.naturalHeight), w = im.naturalWidth * sc, h = im.naturalHeight * sc, side = o.side === 'r' ? 1 : 0;
      const x = (side ? OW - w - 60 : 60) + (side ? 1 : -1) * (1 - e) * 500 + (side ? -1 : 1) * st.t * 0.6;
      c.drawImage(im, x, y0 + bh / 2 - h * (o.fy == null ? 0.34 : o.fy), w, h); c.imageSmoothingEnabled = false; c.restore();
      c.strokeStyle = col; c.lineWidth = 6; c.beginPath(); c.moveTo(0, y0 + 46); c.lineTo(OW, y0 - 46); c.moveTo(0, y0 + bh + 46); c.lineTo(OW, y0 + bh - 46); c.stroke();
    };
    S.tops.push(f); S.fork(function* () { yield n; const i = S.tops.indexOf(f); if (i >= 0) S.tops.splice(i, 1); });
    return n;
  };
  // quicker scene joins
  SP.open = function (set, o) { o = o || {}; this.use(set, o.off); this.bars = 1; this.fadeA = 1; this.fadeCol = o.col || '#000'; this.fade(0, o.fade || 26); return this.set; };
  SP.close = function* (frames, col) { this.sub = null; yield this.fade(1, frames || 24, col || '#000'); yield 2; };
  // crowds: vary idle timing and pose so that nobody is a clone of their neighbour
  const _ranks = SP.ranks; SP.ranks = function (sheet, x0, x1, n, o) { const out = _ranks.call(this, sheet, x0, x1, n, o); out.forEach((a, i) => { a.t = (i * 37) % 60; if (!(o && o.pose) && i % 3 === 1) a.pose = 'guard'; }); return out; };
})();
