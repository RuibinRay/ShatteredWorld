// Film sets and shared staging helpers (painted sets, title cards, close-up panels, staged fights).
(function () {
  const MV = window.MV, SW = window.SW, fx = SW.fx, art = SW.art, D = SW.data, SP = MV.Scene.prototype, OW = 1920, OH = 1080;
  const GROUND = { ship_hall: 226, crater: 226 };
  const SRC = { crater: '/assets/source/vs_crater.png' };
  MV.srcOf = name => SRC[name] || 'assets/film/' + name + '.jpg';
  MV.P = (name, extra) => MV.paintSet({ id: name, layers: [{ src: SRC[name] || 'assets/film/' + name + '.jpg' }].concat((extra || []).map(n => ({ src: 'assets/film/' + n + '.jpg', alpha: 0 }))), ground: GROUND[name] || 224 });
  const colOf = id => (D.heroes[id] && D.heroes[id].color) || '#ffffff';
  MV.colOf2 = colOf;

  // ---- opening and closing a scene
  SP.open = function (set, o) { o = o || {}; this.use(set, o.off); this.bars = 1; this.fadeA = 1; this.fadeCol = o.col || '#000'; this.fade(0, o.fade || 45); return this.set; };
  SP.close = function* (frames, col) { this.sub = null; yield this.fade(1, frames || 40, col || '#000'); yield 6; };
  SP.cast = function (list) { const S = this, r = {}; list.forEach(c => { r[c[0]] = S.add(c[0], Object.assign({ x: c[1], face: c[2] == null ? 1 : c[2], pose: c[3] || 'idle' }, c[4] || {})); }); return r; };
  // a place name, top left
  SP.place = function (text, sub, frames) {
    const S = this, c = { a: 0 }; S.tween(c, { a: 1 }, 30, 'lin');
    const f = (cx) => { cx.globalAlpha = Math.max(0, Math.min(1, c.a)); cx.fillStyle = '#ffd98a'; cx.fillRect(96, 150, 6, sub ? 92 : 54); MV.txt(cx, MV.tr(text), 122, 176, 46, '#ffffff', { align: 'left', ls: 6 }); if (sub) MV.txt(cx, MV.tr(sub), 124, 226, 28, '#c9cfee', { align: 'left', weight: '500', ls: 4 }); cx.globalAlpha = 1; };
    S.caps.push(f);
    S.fork(function* () { yield (frames || 200); S.tween(c, { a: 0 }, 30, 'lin'); yield 32; S.caps.splice(S.caps.indexOf(f), 1); });
  };
  // the episode's title card
  // Chinese numerals for episode numbers 1..99 (第七集, 第十集, 第十一集, 第十二集 ...)
  MV.cnNum = n => { const D = '零一二三四五六七八九'; n = Math.max(1, Math.floor(n)); if (n < 10) return D[n]; const t = Math.floor(n / 10), u = n % 10; return (t > 1 ? D[t] : '') + '十' + (u ? D[u] : ''); };
  SP.title = function* (ep, zh, en) {
    yield* this.card([{ text: '碎裂世界 · 空洞王冠', size: 34, col: '#b9a6ff', ls: 14, gap: 90 }, { text: '第' + MV.cnNum(ep) + '集', size: 44, col: '#ffd98a', ls: 16, gap: 130 }, { text: zh, size: 110, col: '#ffffff', ls: 18, gap: 130 }], 250, { dim: 1, fin: 40, fout: 40 });
  };
  SP.toBeContinued = function* (text) { yield* this.card([{ text: text || '未完待续', size: 60, col: '#ffffff', ls: 20 }], 170, { dim: 1, fin: 40, fout: 50 }); };
  // a close-up panel: the hero's painted portrait slides across a slanted band (a beat of anger, resolve, an ultimatum)
  SP.cutin = function (id, frames, o) {
    o = o || {}; const S = this, im = MV.img('/assets/source/' + (o.art || 'hero_' + id) + '.png'), n = frames || 80, st = { t: 0 }, col = o.col || colOf(id);
    const f = (c) => {
      st.t++; const k = st.t < 10 ? st.t / 10 : st.t > n - 10 ? Math.max(0, (n - st.t) / 10) : 1, e = 1 - Math.pow(1 - k, 3), bh = 400 * e, y0 = (o.y || 470) - bh / 2;
      if (bh < 4 || !im.complete || !im.naturalWidth) return;
      c.save(); c.beginPath(); c.moveTo(0, y0 + 46); c.lineTo(OW, y0 - 46); c.lineTo(OW, y0 + bh - 46); c.lineTo(0, y0 + bh + 46); c.closePath(); c.clip();
      c.fillStyle = '#07060f'; c.fillRect(0, 0, OW, OH);
      c.globalAlpha = 0.5; c.fillStyle = col; for (let i = 0; i < 26; i++) { const yy = y0 - 60 + ((i * 97 + st.t * 46) % (bh + 160)); c.fillRect(((i * 211 + st.t * 90) % (OW + 600)) - 300, yy, 220 + (i % 4) * 120, 3 + (i % 3) * 2); }
      c.globalAlpha = 1; c.imageSmoothingEnabled = true;
      const sc = Math.max(1000 / im.naturalWidth, 700 / im.naturalHeight), w = im.naturalWidth * sc, h = im.naturalHeight * sc, side = o.side === 'r' ? 1 : 0;
      const x = (side ? OW - w - 180 : 180) + (side ? 1 : -1) * (1 - e) * 500 + (side ? -1 : 1) * st.t * 0.6;
      c.drawImage(im, x, y0 + bh / 2 - h * (o.fy == null ? 0.36 : o.fy), w, h); c.imageSmoothingEnabled = false;
      c.restore();
      c.strokeStyle = col; c.lineWidth = 6; c.beginPath(); c.moveTo(0, y0 + 46); c.lineTo(OW, y0 - 46); c.moveTo(0, y0 + bh + 46); c.lineTo(OW, y0 + bh - 46); c.stroke();
    };
    S.tops.push(f); S.fork(function* () { yield n; S.tops.splice(S.tops.indexOf(f), 1); });
    return n;
  };
  // a full-screen painting for a moment (memory, vision), with a slow push
  SP.plate = function* (name, frames, o) {
    o = o || {}; const S = this, im = MV.img('assets/film/' + name + '.jpg'), st = { a: 0, t: 0 }, n = frames;
    const f = (c) => { st.t++; if (!im.complete) return; const z = (o.z0 || 1) + ((o.z1 || 1.08) - (o.z0 || 1)) * st.t / n, w = im.naturalWidth / z, h = im.naturalHeight / z, px = (im.naturalWidth - w) * (o.px == null ? 0.5 : o.px), py = (im.naturalHeight - h) * (o.py == null ? 0.5 : (o.py + ((o.py1 == null ? o.py : o.py1) - o.py) * st.t / n)); c.globalAlpha = Math.max(0, Math.min(1, st.a)); c.imageSmoothingEnabled = true; c.drawImage(im, px, py, w, h, 0, 0, OW, OH); c.imageSmoothingEnabled = false; c.globalAlpha = 1; };
    S.overs.push(f); S.tween(st, { a: 1 }, o.fin || 30, 'lin'); yield n - (o.fout || 30); S.tween(st, { a: 0 }, o.fout || 30, 'lin'); yield (o.fout || 30); S.overs.splice(S.overs.indexOf(f), 1);
  };

  // ---- effects in the world
  SP.blast = function (x, y, col, r, heavy) { fx.ring(x, y, col, 6, r || 60, 22); fx.ring(x, y, '#ffffff', 4, (r || 60) * 0.6, 14); fx.spark(x, y, col, 22, 4); fx.debris(x, y, col, 8); this.shake(heavy ? 9 : 5, heavy ? 26 : 14); this.flash(heavy ? '#ffffff' : col, heavy ? 8 : 5); this.sfx(heavy ? 'explode' : 'burst'); };
  SP.bolt = function (x0, y0, x1, y1, col) { fx.bolt(x0, y0, x1, y1, col || '#ffe27a'); fx.spark(x1, y1, col || '#ffe27a', 10, 3); this.sfx('zap'); };
  SP.lightning = function (x, col) { const gy = this.gy(x); this.bolt(x + 20, gy - 260, x, gy, col || '#ffe27a'); fx.ring(x, gy, col || '#ffe27a', 4, 40, 16); this.flash('#fff6c8', 5); this.shake(5, 12); };
  SP.aura = function (a, col, frames) { a = this.who(a); const S = this; return S.fork(function* () { for (let i = 0; i < (frames || 60); i++) { if (i % 3 === 0) fx.list.push({ k: 'p', x: a.x + (Math.random() * 20 - 10), y: a.y - Math.random() * 6, vx: 0, vy: -1.2 - Math.random(), g: 0, life: 22, max: 22, col: col || colOf(a.id), s: 1 + (i % 2), a: 0.9 }); yield 1; } }); };
  // ---- staged fighting (for crowds and beats the live engine cannot show)
  const SWINGS = ['a1', 'a2', 'a3', 'a4'];
  // a hero cuts through a line of foes: foes = actors; each is struck and falls. o: col, speed, last (pose after)
  SP.melee = function* (hero, foes, o) {
    o = o || {}; const S = this, h = S.who(hero), col = o.col || colOf(h.id); let k = 0;
    for (const f of foes) {
      const side = f.x >= h.x ? 1 : -1, tx = f.x - side * 20; h.face = side;
      if (Math.abs(tx - h.x) > 6) { S.pose(h, 'dash'); S.sfx('dash'); const n = Math.max(5, Math.round(Math.abs(tx - h.x) / 9)), x0 = h.x; for (let i = 1; i <= n; i++) { h.x = x0 + (tx - x0) * i / n; h.y = S.gy(h.x, h.y - 40); if (i % 2 === 0) fx.ghost(SW.mvSheet(h.sheet, 'dash') || h.sheet, 'dash', 0, h.x, h.y, h.face < 0); yield 1; } }
      const an = SWINGS[k++ % 4]; S.pose(h, an, 0); yield 5; S.pose(h, an, 1); S.sfx('swing'); fx.slash(f.x - side * 6, f.y - 20, side, 1 + (k % 3), col, 30);
      yield 2; S.hit(f, { col, heavy: o.heavy || k === foes.length, shake: 3 }); S.knock(f, side * (24 + Math.random() * 30), 16 + Math.random() * 14, 26, 'fallen'); f.alphaOut = true;
      yield 7; S.pose(h, an, 2); yield o.gap == null ? 6 : o.gap;
    }
    S.pose(h, o.last || 'idle');
  };
  // two fighters trade blows on the spot (staged): n exchanges, ends with both sliding apart
  SP.clash = function* (a, b, n, o) {
    o = o || {}; const S = this; a = S.who(a); b = S.who(b); const mid = (a.x + b.x) / 2, ca = o.colA || colOf(a.id), cb = o.colB || colOf(b.id);
    a.face = b.x >= a.x ? 1 : -1; b.face = -a.face;
    S.pose(a, 'dash'); S.pose(b, 'dash'); S.sfx('dash');
    const ax0 = a.x, bx0 = b.x, ta = mid - a.face * 13, tb = mid + a.face * 13; for (let i = 1; i <= 10; i++) { a.x = ax0 + (ta - ax0) * i / 10; b.x = bx0 + (tb - bx0) * i / 10; yield 1; }
    for (let i = 0; i < n; i++) {
      const at = i % 2 ? b : a, df = i % 2 ? a : b, col = i % 2 ? cb : ca, an = SWINGS[(i * 3 + 1) % 4];
      S.pose(at, an, 0); S.pose(df, 'guard'); yield 4; S.pose(at, an, 1); S.sfx('swing'); fx.slash(mid, a.y - 22, at.face, 1 + (i % 3), col, 28); yield 2;
      fx.spark(mid, a.y - 22, '#ffffff', 8, 3); fx.ring(mid, a.y - 22, col, 3, 20, 10); S.sfx(i % 3 === 2 ? 'heavy' : 'block'); S.shake(3, 8); S.freeze = 3; df.x += at.face * 2; at.x += at.face * 1;
      yield Math.max(4, 9 - i); S.pose(at, an, 2); yield 3;
    }
    S.blast(mid, a.y - 22, '#ffffff', 46); const ax = a.x, bx = b.x; S.pose(a, 'guard'); S.pose(b, 'guard');
    for (let i = 1; i <= 18; i++) { const t = 1 - Math.pow(1 - i / 18, 2); a.x = ax - a.face * 46 * t; b.x = bx - b.face * 46 * t; if (i % 3 === 0) { fx.dust(a.x, a.y, 1, a.face); fx.dust(b.x, b.y, 1, b.face); } yield 1; }
    S.pose(a, o.endA || 'idle'); S.pose(b, o.endB || 'idle');
  };
  // rows of soldiers (or any sheet) as a crowd; returns the actors
  SP.ranks = function (sheet, x0, x1, n, o) { o = o || {}; const S = this, out = []; for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * (n === 1 ? 0 : i / (n - 1)) + (o.jit ? (Math.random() * 2 - 1) * o.jit : 0); out.push(S.add((Array.isArray(sheet) ? sheet[i % sheet.length] : sheet) + '_' + i, Object.assign({ sheet: Array.isArray(sheet) ? sheet[i % sheet.length] : sheet, x, face: o.face || -1, pose: o.pose || 'idle', scale: o.scale || 1, z: o.z || -1, alpha: o.alpha == null ? 1 : o.alpha }, o.y != null ? { y: o.y } : {}))); } return out; };
  // falling actors fade away after they land
  const _upd = SP.update; SP.update = function () { const r = _upd.call(this); for (const a of this.actors) if (a.alphaOut && (a.pose === 'fallen' || a.pose === 'down')) { a.alpha -= 0.012; if (a.alpha <= 0) a.hidden = true; } return r; };

})();
