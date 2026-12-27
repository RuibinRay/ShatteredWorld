// The film's director: a small cutscene engine on top of the game's own art.
//   world buffer (game pixels) -> camera crop/zoom -> 1920x1080 frame -> overlays (letterbox, subtitles, cards, fades)
// A scene is a generator: function* (S) { ... yield 30; yield* S.say('kael', 'line'); ... }  (yield n = wait n frames)
(function () {
  const SW = window.SW, G = SW.game, art = SW.art, fx = SW.fx, D = SW.data, I = SW.i18n, W = 480, H = 270, OW = 1920, OH = 1080;
  const MV = window.MV = { scenes: {}, order: [], frame: 0 };
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; };
  const [out, ox] = mk(OW, OH); MV.out = out; MV.ox = ox;
  let wb = null, wx = null, wbW = 0, wbH = 0;
  function buf(w, h) { if (w !== wbW || h !== wbH) { [wb, wx] = mk(w, h); wbW = w; wbH = h; } return wx; }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const EASE = { lin: t => t, io: t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, out: t => 1 - Math.pow(1 - t, 3), in: t => t * t * t, back: t => { const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); } };
  const FONT = '"Microsoft YaHei", "Noto Sans SC", "PingFang SC", "SimHei", sans-serif'; MV.FONT = FONT;
  MV.misses = {}; MV.tr = s => { try { const t = I.tr(s) || s; if (t === s && /[A-Za-z]{3}/.test(s) && !/^[A-Z0-9 ·.-]+$/.test(s)) MV.misses[s] = 1; return t; } catch (e) { return s; } };
  const NAMES = { sys: '', agent: '哈尔西恩特工', citizen: '居民', director: '塞尔总监', convergence: '交汇', vael: '君主维尔', kessen: '凯森', soldier: '空洞士兵', crowd: '众人', all: '众英雄' };
  const COLS = { agent: '#9ad8ff', citizen: '#d8c8a8', director: '#e8e8f8', convergence: '#b48cff', vael: '#c79bff', soldier: '#a9a9c0', crowd: '#ffe7a8', all: '#ffe7a8' };
  MV.finishLine = (id, k) => { const L = SW.finisherLines && SW.finisherLines[id]; if (!L || !L.length) return null; const l = L[(k == null ? (id.length + id.charCodeAt(0)) : k) % L.length]; return l[3] || l[0]; };
  MV.nameOf = id => (id in NAMES ? NAMES[id] : D.heroes[id] ? MV.tr(D.heroes[id].name) : id);
  const lift = hex => { const n = parseInt(hex.slice(1), 16); let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255; const l = 0.3 * r + 0.59 * g + 0.11 * b; if (l >= 150) return hex; const k = (150 - l) / 255; r = Math.round(r + (255 - r) * k * 1.4); g = Math.round(g + (255 - g) * k * 1.4); b = Math.round(b + (255 - b) * k * 1.4); return '#' + ((1 << 24) | (Math.min(255, r) << 16) | (Math.min(255, g) << 8) | Math.min(255, b)).toString(16).slice(1); };
  MV.colOf = id => lift(COLS[id] || (D.heroes[id] && D.heroes[id].color) || '#ffffff');

  // ------------------------------------------------------------------ sets
  const SETS = MV.sets = {};
  const zcache = {};
  // a zone of the game as a film set (its people, pickups and triggers removed)
  MV.zoneSet = function (id, off) {
    const key = id + '|' + (off == null ? 'auto' : off); if (zcache[key]) return zcache[key];
    if (!G.state) G.state = G.fresh('kael');
    const keepP = G.player; let z;
    try { z = new SW.Zone(id, G); } finally { G.player = keepP; }
    z.ents = z.ents.filter(e => e && e.constructor && /Thing|SavePoint/.test(e.constructor.name) && false); z.shots = []; z.triggers = []; z.exits = [];
    const sp0 = z.spawns.start || z.spawns[Object.keys(z.spawns)[0]] || { y: z.ph - 32 };
    const set = { kind: 'zone', id, zone: z, w: z.pw, h: z.ph, minZ: 1, base: sp0.y, spawns: z.spawns,
      floor(x, from) { x += this.off; const T = 16, tx = clamp(Math.floor(x / T), 0, z.w - 1); if (from == null) from = this.base - 56; for (let ty = Math.max(0, Math.floor(from / T)); ty < z.h; ty++) { const c = z.grid[ty][tx]; if (c === '#' || c === '=') return ty * T; } return z.ph - 16; },
      draw(ctx, cx, cy) { z.draw(ctx, { x: Math.round(cx + this.off), y: Math.round(cy) }, { player: null, state: G.state, flag: () => false, cam: { x: cx, y: cy } }); if (cy + H > z.ph) { ctx.fillStyle = '#06050b'; ctx.fillRect(0, z.ph - Math.round(cy), W, H); } } };
    set.off = 0;
    if (off == null) { let best = [0, 0], run = 0, start = 0, prev = null; for (let tx = 1; tx < z.w - 1; tx++) { const f = set.floor(tx * 16 + 8); if (f === prev && f === set.base) run++; else { run = 1; start = tx; prev = f; } if (f === set.base && run > best[1]) best = [start, run]; } set.off = Math.max(0, best[0] * 16 - 24); set.flat = best[1] * 16; } else set.off = off;
    set.w = z.pw - set.off; set.over = 30;
    return (zcache[key] = set);
  };
  const imgs = {};
  MV.img = function (src) { src = src.replace(/^\//, ''); if (!imgs[src]) { const im = new Image(); im.src = src; imgs[src] = im; } return imgs[src]; };
  MV.imgReady = () => Object.keys(imgs).every(k => imgs[k].complete);
  // a painted set: full-screen paintings (drawn at film resolution) with the characters standing on `ground`.
  // layers = [{ src, alpha }] are stacked; tween a layer's alpha to dissolve one painting into another.
  MV.paintSet = function (o) {
    o.layers.forEach(l => { l.im = MV.img(l.src); if (l.alpha == null) l.alpha = 1; });
    return Object.assign({ kind: 'paint', w: W, h: H, ground: 236, minZ: 1, floor() { return this.ground; } }, o);
  };
  function drawPaint(set, px, py, cw, ch) {
    ox.imageSmoothingEnabled = true; ox.fillStyle = '#05060c'; ox.fillRect(0, 0, OW, OH);
    for (const l of set.layers) { const im = l.im; if (!im.complete || !im.naturalWidth || l.alpha <= 0) continue; const ky = im.naturalHeight / H, x0 = (im.naturalWidth - W * ky) / 2; ox.globalAlpha = clamp(l.alpha, 0, 1); ox.drawImage(im, x0 + px * ky, py * ky, cw * ky, ch * ky, 0, 0, OW, OH); }
    ox.globalAlpha = 1; if (set.dim) { ox.globalAlpha = set.dim; ox.fillStyle = set.dimCol || '#05060c'; ox.fillRect(0, 0, OW, OH); ox.globalAlpha = 1; }
    ox.imageSmoothingEnabled = false;
  }

  // ------------------------------------------------------------------ scene state
  function Scene(name) {
    const S = this;
    Object.assign(S, { name, t: 0, set: null, actors: [], draws: [], cam: { x: 240, y: 135, z: 1, sx: 0, sy: 0 }, tweens: [], cos: [], speed: 1,
      bars: 0, barsTo: 0, fadeA: 0, fadeCol: '#000', flashA: 0, flashCol: '#fff', flashD: 0, shakeA: 0, shakeT: 0, tintA: 0, tintCol: '#000', vig: 0.35,
      sub: null, cards: [], overs: [], tops: [], caps: [], lines: 0, linesCol: '#fff', invert: 0, live: null, cues: [], auto: true, gray: 0, freeze: 0 });
  }
  const SP = Scene.prototype;
  SP.use = function (set, off) { this.set = typeof set === 'string' ? MV.zoneSet(set, off) : set; return this.set; };
  SP.gy = function (x, from) { return this.set.floor(x, from); };
  // add a character. o: sheet (default the hero's), x, y (feet; default the floor), face, pose, scale, z, crown, alpha
  SP.add = function (id, o) {
    o = o || {};
    const h = D.heroes[id], sheet = o.sheet || (h && h.sheet) || id;
    const a = Object.assign({ id, sheet, x: 0, face: 1, pose: 'idle', pf: -1, scale: 1, z: 0, alpha: 1, t: Math.floor(Math.random() * 40), oy: 0, crown: false, shadow: true, emote: null, emoteT: 0, flash: 0, hop: 0, tremble: 0, glow: null, hidden: false }, o);
    if (a.y == null) a.y = this.gy(a.x, o.from);
    this.actors.push(a); return a;
  };
  SP.remove = function (a) { const i = this.actors.indexOf(a); if (i >= 0) this.actors.splice(i, 1); };
  SP.who = function (id) { return typeof id === 'string' ? this.actors.find(a => a.id === id) : id; };
  SP.pose = function (a, pose, pf) { a = this.who(a); if (a) { a.pose = pose; a.pf = pf == null ? -1 : pf; a.t = 0; } return a; };
  SP.emote = function (a, kind, frames) { a = this.who(a); if (a) { a.emote = kind; a.emoteT = frames || 70; } };
  SP.tween = function (obj, props, frames, ease, done) { const from = {}; for (const k in props) from[k] = obj[k]; this.tweens.push({ obj, from, to: props, n: Math.max(1, frames), t: 0, ease: EASE[ease || 'io'], done }); return frames; };
  SP.camSet = function (x, y, z) { Object.assign(this.cam, { x, y, z: z || this.cam.z }); this.tweens = this.tweens.filter(t => t.obj !== this.cam); };
  SP.camTo = function (x, y, z, frames, ease) { this.tweens = this.tweens.filter(t => t.obj !== this.cam); return this.tween(this.cam, { x, y, z: z || this.cam.z }, frames || 60, ease); };
  // frame a character: shot = 'wide' | 'mid' | 'close' | 'xclose' (or a zoom number); dx shifts toward who they talk to
  SP.shot = function (a, shot, frames, dx, ease) {
    a = this.who(a); const z = typeof shot === 'number' ? shot : { wide: 1, full: 1.35, mid: 1.9, close: 2.7, xclose: 3.8 }[shot || 'mid'];
    const hh = 34 * a.scale, x = a.x + (dx || 0), y = a.y - (z >= 3.4 ? hh * 0.85 : z >= 2.5 ? hh * 0.66 : z >= 1.6 ? hh * 0.52 : 44);
    if (frames === 0) { this.camSet(x, y, z); return 0; }
    return this.camTo(x, y, z, frames || 45, ease);
  };
  SP.two = function (a, b, frames, zmax) { a = this.who(a); b = this.who(b); const d = Math.abs(a.x - b.x), z = clamp(300 / (d + 90), 1, zmax || 2.1), x = (a.x + b.x) / 2, y = Math.min(a.y, b.y) - (z >= 1.6 ? 18 : 40); if (frames === 0) { this.camSet(x, y, z); return 0; } return this.camTo(x, y, z, frames || 50); };
  SP.shake = function (amt, frames) { this.shakeA = amt; this.shakeT = this.shakeN = frames || 12; };
  SP.flash = function (col, frames) { this.flashCol = col || '#fff'; this.flashA = 1; this.flashD = 1 / (frames || 10); };
  SP.fade = function (to, frames, col) { if (col) this.fadeCol = col; return this.tween(this, { fadeA: to }, frames || 40, 'lin'); };
  SP.tint = function (col, a, frames) { this.tintCol = col; return this.tween(this, { tintA: a }, frames || 40, 'lin'); };
  SP.letterbox = function (on, frames) { return this.tween(this, { bars: on ? 1 : 0 }, frames || 40); };
  SP.sfx = function (n, arg) { try { SW.audio.sfx(n, arg); } catch (e) { } };
  SP.music = function (mood, o) { this.cues.push(Object.assign({ t: this.t / 60, mood }, o || {})); };
  SP.impact = function (frames) { this.invert = frames || 3; };   // a black-and-white impact frame
  SP.fork = function (gen) { const co = { g: gen.call(this, this), w: 0 }; this.cos.push(co); return co; };
  SP.kill = function (co) { const i = this.cos.indexOf(co); if (i >= 0) this.cos.splice(i, 1); };
  SP.addDraw = function (fn, z) { const d = { fn, z: z || 0 }; this.draws.push(d); return d; };
  // ---- movement
  SP.walk = function* (a, x, speed, pose) { a = this.who(a); const sp = speed || 0.9; a.face = x >= a.x ? 1 : -1; this.pose(a, pose || (sp > 1.6 ? 'run' : 'walk')); const fl = a.fly; while (Math.abs(x - a.x) > sp) { a.x += a.face * sp; if (!fl && !a.flat) a.y = this.gy(a.x, a.y - 40); yield 1; } a.x = x; this.pose(a, 'idle'); };
  SP.go = function (a, x, speed, pose, then) { return this.fork(function* () { yield* this.walk(a, x, speed, pose); if (then) this.pose(a, then); }); };
  // knocked back in an arc, landing in `end` pose
  SP.knock = function (a, dx, h, frames, end) { a = this.who(a); const x0 = a.x, y0 = a.y, n = frames || 34, S = this; S.pose(a, 'fall'); return S.fork(function* () { for (let i = 1; i <= n; i++) { const t = i / n; a.x = x0 + dx * t; const gy = S.gy(a.x, y0 - 60); a.y = lerp(y0, gy, t) - Math.sin(t * Math.PI) * (h || 30); yield 1; } a.y = S.gy(a.x, y0 - 60); S.pose(a, end || 'fallen'); for (let k = 0; k < 4; k++) fx.dust(a.x, a.y, 2, k % 2 ? 1 : -1); S.sfx('land'); }); };
  SP.jumpTo = function (a, x, y, h, frames) { a = this.who(a); const x0 = a.x, y0 = a.y, n = frames || 30, S = this; a.face = x >= x0 ? 1 : -1; S.pose(a, 'jump'); return S.fork(function* () { for (let i = 1; i <= n; i++) { const t = i / n; a.x = lerp(x0, x, t); a.y = lerp(y0, y, t) - Math.sin(t * Math.PI) * (h || 40); if (t > 0.55 && a.pose === 'jump') S.pose(a, 'fall'); yield 1; } a.x = x; a.y = y; S.pose(a, 'idle'); fx.dust(a.x, a.y, 3, 1); }); };
  // a struck pose: attacker plays `anim` (3 frames: wind, hit, follow) and calls onHit at the contact frame
  SP.strike = function* (a, anim, onHit, hold) { a = this.who(a); this.pose(a, anim, 0); yield 6; this.pose(a, anim, 1); this.sfx('swing'); if (onHit) onHit(); yield hold || 8; this.pose(a, anim, 2); yield 8; this.pose(a, 'idle'); };
  SP.hit = function (v, o) {   // the receiving end of a blow: spark, shake, flash, stop
    v = this.who(v); o = o || {}; const col = o.col || '#fff';
    fx.spark(v.x, v.y - 20 * v.scale, col, o.n || 10, 3); fx.ring(v.x, v.y - 20 * v.scale, col, 4, o.r || 26, 14);
    v.flash = 6; this.shake(o.shake == null ? 4 : o.shake, 12); this.sfx(o.heavy ? 'heavy' : 'hit'); this.freeze = o.stop == null ? (o.heavy ? 9 : 4) : o.stop;
    if (o.heavy) { this.flash('#fff', 6); }
  };
  // ---- words
  // a spoken line. who: character id (or 'sys' for narration); text: an English line of the game (shown in its Chinese
  // translation) or Chinese written for the film. o: pose (speaker's pose while speaking), after (pose afterwards),
  // shot ('mid' ... or false to leave the camera), dx, hold (extra frames), cps, to (who they look at)
  SP.say = function* (who, text, o) {
    o = o || {}; const S = this; let a; if (who && typeof who === 'object') { a = who; who = a.id; } else a = S.who(who); const sys = who === 'sys';
    const full = MV.tr(text).replace(/{hero}/g, MV.nameOf('kael')), pages = paginate(full, sys ? 30 : 27);
    if (a && o.to) { const b = S.who(o.to); if (b) a.face = b.x >= a.x ? 1 : -1; }
    if (a && o.shot !== false && S.auto && !S.live) { const b = o.to ? S.who(o.to) : (S.lastSp && S.lastSp !== a && S.actors.indexOf(S.lastSp) >= 0 && !S.lastSp.hidden && Math.abs(S.lastSp.x - a.x) < 180 ? S.lastSp : null); if (!o.shot && b) S.frame([a, b], { frames: o.camFrames || 34, zmax: 2.3 }); else S.shot(a, o.shot || 'mid', o.camFrames || 34, o.dx || 0); }
    if (a) S.lastSp = a;
    if (a && o.emote) S.emote(a, o.emote, 80);
    const keep = a ? [a.pose, a.pf] : null;
    if (a && o.pose) S.pose(a, o.pose); else if (a && a.pose === 'idle' && !o.still && !(art.sheets[a.sheet] && art.sheets[a.sheet].cfg && art.sheets[a.sheet].cfg.weapon)) S.pose(a, S.lines % 2 ? 'talk2' : 'talk');
    if (a) a.hop = 5;
    S.lines++;
    for (const page of pages) {
      const sub = S.sub = { who, name: sys ? '' : (o.name || MV.nameOf(who)), col: sys ? '#cfd6ff' : MV.colOf(who), text: page, n: 0, sys, a: 0 };
      const cps = o.cps || (sys ? 15 : 13); let acc = 0;
      while (sub.n < page.length) { acc += cps / 60; while (acc >= 1 && sub.n < page.length) { acc--; sub.n++; const ch = page[sub.n - 1]; if (/[，。！？…、：；,.!?]/.test(ch)) acc -= /[。！？…!?.]/.test(ch) ? 5 : 2.5; else if (!sys && sub.n % 3 === 0) S.sfx('blip', 330 + (hash(who) % 5) * 45); } yield 1; }
      if (a && !o.pose && /^talk/.test(a.pose)) S.pose(a, keep[0], keep[1]);
      yield Math.round(50 + page.length * 9 + (o.hold || 0));
    }
    if (a && o.after) S.pose(a, o.after); else if (a && o.pose && !o.keep && a.pose === o.pose) S.pose(a, keep[0], keep[1]);
    S.sub = null; yield o.gap == null ? 14 : o.gap;
  };
  function hash(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  // split at sentence ends into pages of at most two subtitle lines
  function paginate(s, perLine) {
    const max = perLine * 2, parts = s.match(/[^。！？!?…]+[。！？!?…”’」』]*|[。！？!?…]+/g) || [s], pages = []; let cur = '';
    for (const p of parts) { if (cur && (cur + p).length > max) { pages.push(cur.trim()); cur = p; } else cur += p; }
    if (cur.trim()) pages.push(cur.trim());
    const outp = []; pages.forEach(p => { while (p.length > max) { let k = max; for (let i = max; i > max - 12; i--) if (/[，、；：,]/.test(p[i - 1])) { k = i; break; } outp.push(p.slice(0, k)); p = p.slice(k); } outp.push(p); });
    return outp;
  }
  // a text card over the picture. lines: [{ text, size, col, y }] ; blocks for `frames`
  SP.card = function* (lines, frames, o) {
    o = o || {}; const c = { lines: lines.map(l => (typeof l === 'string' ? { text: l } : l)), a: 0, dim: o.dim == null ? 0 : o.dim }; this.cards.push(c);
    const fin = o.fin || 30, fo = o.fout || 30; this.tween(c, { a: 1 }, fin, 'lin'); yield frames - fo; this.tween(c, { a: 0 }, fo, 'lin'); yield fo; this.cards.splice(this.cards.indexOf(c), 1);
  };

  // ------------------------------------------------------------------ a real fight, filmed
  // Two heroes fight with the game's own Versus engine (both driven by its bots), drawn without the HUD and framed by
  // the film camera. o: a, b (hero ids), stage, frames, diff (bot level 0-3), hp (extra health so nobody falls early),
  // keep ([minA, minB]: health floors as a share of max), zmax, crown ('a' | 'b': fights in Vael's colours), energy
  SP.duel = function* (o) {
    const S = this, V = SW.versus;
    SW.mvNoHud = true; G.scene = 'vs'; V.phase = 'menu'; V.f = [];
    const TR = SW.ninja && SW.ninja.TRAITS, marks = {}; if (TR) Object.keys(TR).forEach(k => { if (TR[k] && typeof TR[k].mark === 'function') { marks[k] = TR[k].mark; TR[k].mark = function () { }; } });
    if (o.crown && SW.saga && SW.saga.callLook) try { SW.saga.callLook(o.crown === 'a' ? o.a : o.b, true); } catch (e) { }
    V.duel({ hero: o.a, rival: o.b, stage: o.stage || 'vs_crater', diff: o.diff == null ? 2 : o.diff, canQuit: false, full: true, onEnd() { } }); if (!o.keep) o.keep = [0.3, 0.3];
    V.f[0].bot = true; V.phase = 'fight'; V.t = 0;
    const ST = SW.stages, stOn = ST ? ST.on : null; if (ST) ST.on = false;
    let bgKeep = null; if (o.paint && V.zone) { const th = art.themes[V.zone.theme], im = MV.img(MV.srcOf ? MV.srcOf(o.paint) : '/art/' + o.paint + '.png'); if (th && im.complete && im.naturalWidth) { const [c, x] = mk(W, H); x.imageSmoothingEnabled = true; const k = Math.max(W / im.naturalWidth, H / im.naturalHeight); x.drawImage(im, (W - im.naturalWidth * k) / 2, (H - im.naturalHeight * k) / 2, im.naturalWidth * k, im.naturalHeight * k); bgKeep = { th, key: th.bg, bg: art.bg[th.bg], dim: th.dim }; art.bg[th.bg] = c; th.dim = o.dim == null ? 0.08 : o.dim; } }
    V.f.forEach((f, i) => { f.state.hpBonus = (f.state.hpBonus || 0) + (o.hp == null ? 900 : o.hp); f.state.hp = f.p.hpMax(); f.state.energy = Math.min(o.energy == null ? 100 : o.energy, o.ecap || 110); if (o.awaken) f.state.awaken = o.awaken; });
    const A = V.f[0], B = V.f[1], lv = { cx: 240, cy: 150, z: 1.2 }, fakeG = new Proxy(G, { get(t, p) { return p === "scene" ? "film" : t[p]; }, set(t, p, v) { t[p] = v; return true; } });
    S.live = {
      A, B, lv,
      tick() {
        if (lv.slow && S.t % lv.slow) return;
        const hp0 = [A.state.hp, B.state.hp];
        G.tick();
        // impact: every hit that lands gets a burst in the attacker's colour; the film's hero (Kael) calls lightning on his
        [A, B].forEach((f, i) => { const drop = hp0[i] - f.state.hp; if (drop < 1 || !f.p) return; const at = i ? A : B, col = MV.colOf(at.hero), x = f.p.x, y = f.p.y - 20; fx.spark(x, y, col, drop > 20 ? 14 : 6, 3); if (drop > 12) { fx.ring(x, y, col, 4, 34, 12); if (drop > 30) lv.shake = Math.max(lv.shake || 0, 5); } });
        V.f.forEach((f, i) => { if (f === lv.noFloor) return; const m = f.p.hpMax() * Math.max(0.6, (o.keep && o.keep[i]) || 0); if (f.state.hp < m) f.state.hp = m; });
        if (o.feed) V.f.forEach(f => { if (f.state.energy < Math.min(o.feed, o.ecap || 110)) f.state.energy += 0.25; });
        if (!o.awaken) V.f.forEach(f => { f.state.awaken = 0; });
        const pw = V.zone ? V.zone.pw : 608; V.f.forEach(f => { if (f.p.x < 70) f.p.x = 70; else if (f.p.x > pw - 70) f.p.x = pw - 70; });
        lv.n = (lv.n || 0) + 1; if (!lv.noFloor && lv.n < (o.frames || 600) * 0.5) V.f.forEach(f => { if (f.state.energy > 240) f.state.energy = 240; });
        // variety: a skill just used cannot come back for 5 s, so the bots move through their whole kit
        V.f.forEach(f => { const cd = f.p.cd || (f.p.cd = {}), was = f._cd || (f._cd = {}); for (const k in cd) { if (cd[k] > (was[k] || 0) + 1 && cd[k] < 300) cd[k] = 300; was[k] = cd[k]; } });
        // few skills, many blows: energy is capped low so a duel is mostly combos with a skill now and then (bots would
        // otherwise repeat their best skill); o.mute 'a'|'b' leaves that fighter no skills at all (a one-sided fight)
        // a muted fighter cannot cast at all (some kits, Itsuki's, cast without energy): skills, specials, awakening blocked until the ending
        // casts: [na, nb] limits how many skills each fighter may cast in the whole duel, at most one every 2.5 s, and never the same one twice in a row
        if (o.casts) V.f.forEach((f, i) => { if (f._lim) return; f._lim = { n: 0, max: o.casts[i], last: -1e9, prev: null }; ['useSkill', 'useSpecial'].forEach(k => { const orig = f.p[k]; f.p[k] = function () { const L = f._lim; if (lv.end) return orig.apply(this, arguments); const key = k + (arguments[0] ? 1 : 0) + (SW.input && SW.input.held && SW.input.held('down') ? 'd' : ''); if (L.n >= L.max || S.t - L.last < 150 || key === L.prev) return; const s0 = this.state, a0 = this.atk; const r = orig.apply(this, arguments); if (this.state !== s0 || this.atk !== a0) { L.n++; L.last = S.t; L.prev = key; } return r; }; }); });
        V.f.forEach((f, i) => { const m = (o.mute === 'a' && i === 0) || (o.mute === 'b' && i === 1); if (m && !f._muted) { f._muted = true; ['useSkill', 'useSpecial', 'useAwaken'].forEach(k => { f.p[k] = function () { }; }); } });
        if (!lv.end) V.f.forEach((f, i) => { const cap = (o.mute === 'a' && i === 0) || (o.mute === 'b' && i === 1) ? 0 : (o.ecap || 110); if (f.state.energy > cap) f.state.energy = cap; });
        // no skill twice: the loser gets one ultimate at most, the winner keeps theirs for the ending
        V.f.forEach(f => { const u = f.p.state === 'ult'; if (u && !f._u) f._ults = (f._ults || 0) + 1; f._u = u; });
        if (!lv.end) V.f.forEach(f => { if ((f === wn || (f._ults || 0) >= 1) && f.state.energy > 240) f.state.energy = 240; });
        if (o.each) o.each(S, A, B);
      },
      draw() {
        // drawn at 4x so the game's own Chinese text (ultimate names) is sharp, the way the game does on a real screen
        const K = 4, ctx = buf(W * K, H * K); ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = 1;
        fx.list = fx.list.filter(p => p.k !== 't');
        V.draw(ctx, fakeG);
        const ax = A.p.x - G.cam.x, bx = B.p.x - G.cam.x, d = Math.abs(ax - bx), ult = !lv.endShot && (A.p.state === 'ult' || B.p.state === 'ult');
        // both fighters always inside the frame with room to spare: the crop is as wide as their gap plus margins
        const zt = ult ? 1 : lv.endShot ? clamp(W / (d + 120), 1.3, 2.3) : clamp(W / (d + 125), 1.1, o.zmax || 2.1), tx = ult ? 240 : (ax + bx) / 2, ty = ult ? 135 : (Math.min(A.p.y, B.p.y) + Math.max(A.p.y, B.p.y)) / 2 - G.cam.y - 30;
        if (ult) { lv.z = 1; lv.cx = 240; lv.cy = 135; }
        else { lv.z += (zt - lv.z) * (zt < lv.z ? 0.1 : 0.02); lv.cx += (tx - lv.cx) * 0.12; lv.cy += (ty - lv.cy) * 0.04; }
        { const feet = Math.max(A.p.y, B.p.y) - G.cam.y, room = H - feet; if (room > 0 && !ult) { const zmaxF = H * 0.22 / Math.max(1, room); if (lv.z > zmaxF && (lv.cy + H / lv.z * 0.5) > H) lv.z = Math.max(1, zmaxF); } }
        const cw = W / lv.z, ch = H / lv.z, px = clamp(lv.cx - cw / 2, 0, W - cw), py = clamp(lv.cy - ch * 0.5, 0, H - ch);
        const sk = lv.shake || 0; if (sk > 0) lv.shake = sk * 0.8 < 0.4 ? 0 : sk * 0.8;
        ox.drawImage(wb, clamp(px + (Math.random() * 2 - 1) * sk, 0, W - cw) * K, clamp(py + (Math.random() * 2 - 1) * sk, 0, H - ch) * K, cw * K, ch * K, 0, 0, OW, OH);
      }
    };
    // skip the stand-off: the film joins the fight as the fighters close in
    for (let pre = 0; pre < 150 && Math.abs(A.p.x - B.p.x) > 120; pre++) G.tick();
    fx.clear && 0;
    let n = 0;
    const wn = o.win === 'a' ? A : o.win === 'b' ? B : null, ls = wn === A ? B : wn === B ? A : null; let stage = 0, t2 = 0;
    // the fight, then its ending: the winner is fed a full ultimate; when it starts the loser can fall; the picture slows;
    // the knockout holds with the winner's finishing line (the game's own, SW.finisherLines) as a subtitle
    for (;;) {
      n++; yield 1; if (o.until && o.until(S, A, B, n)) break;
      if (n < (o.frames || 600)) { if (V.phase !== 'fight') break; continue; }
      if (!wn) break;
      t2++;
      if (stage === 0) { lv.end = true; wn.state.energy = 300; ls.state.energy = 0; if (wn.p.state === 'ult' || t2 > 600) { stage = 1; t2 = 0; lv.noFloor = ls; lv.slow = 2; ls.state.hp = Math.min(ls.state.hp, ls.p.hpMax() * 0.3); } }
      else if (stage === 1) { ls.state.energy = 0; if (wn.p.state !== 'ult' && V.phase === 'fight' && t2 > 20) ls.state.hp = Math.min(ls.state.hp, 1); if (V.phase === 'ko' || ls.p.dead) { stage = 2; t2 = 0; lv.slow = 0; S.flash('#fff', 14); const id = o.win === 'a' ? o.a : o.b, line = o.line === false ? null : (o.line || MV.finishLine(id)); lv.pendLine = line ? { who: id, name: MV.nameOf(id), col: MV.colOf(id), text: MV.tr(line), n: 999, sys: false, a: 0 } : null; } else if (t2 > 900) break; }
      else { // the finishing line plays once the ultimate card is over, on a close two-shot of the winner and the fallen
        if (!lv.lineAt && ((wn.p.state !== 'ult' && t2 > 20) || t2 > 60)) { lv.lineAt = t2; lv.endShot = true; if (lv.pendLine) S.sub = lv.pendLine; try { if (SW.finisher && SW.finisher.active && SW.finisher.active()) SW.finisher.stop(); } catch (e) { } if (SW.drawCutin) lv.noCutin = true; fx.list.length = 0; lv.keepT = V.t; if (wn.p.state === 'ult') { wn.p.state = 'idle'; wn.p.st = 0; wn.p.atk = null; } }
        if (lv.lineAt && t2 > lv.lineAt + 150) break; }
    }
    S.sub = null;
    if (o.crown && SW.saga && SW.saga.callLook) try { SW.saga.callLook(o.crown === 'a' ? o.a : o.b, false); } catch (e) { }
    if (TR) Object.keys(marks).forEach(k => { TR[k].mark = marks[k]; });
    if (ST) ST.on = stOn; if (bgKeep) { art.bg[bgKeep.key] = bgKeep.bg; bgKeep.th.dim = bgKeep.dim; }
    S.live = null; V.f = []; V.phase = 'menu'; V.mode = V.modeBefore || 'pvb'; V.duelO = null; G.scene = 'title'; G.hitstop = 0; fx.clear(); SW.mvNoHud = false;
  };

  // ------------------------------------------------------------------ per-frame update
  function runCo(S, co, dt) { co.w -= dt; let guard = 0; while (co.w <= 0 && guard++ < 500) { const r = co.g.next(); if (r.done) return false; co.w += typeof r.value === 'number' ? Math.max(0, r.value) : 1; if (typeof r.value !== 'number' || r.value <= 0) { if (co.w <= 0) co.w = 0; if (r.value === 0) continue; } } return true; }
  let fxAcc = 0;
  SP.update = function () {
    const S = this;
    if (S.freeze > 0) { S.freeze--; S.post(); return true; }
    const dt = S.speed; S.t += 1;
    let alive = true;
    for (let i = 0; i < S.cos.length; i++) { const co = S.cos[i]; if (!runCo(S, co, dt)) { if (i === 0) alive = false; S.cos.splice(i, 1); i--; } }
    for (let i = S.tweens.length - 1; i >= 0; i--) { const t = S.tweens[i]; t.t += dt; const k = t.ease(clamp(t.t / t.n, 0, 1)); for (const p in t.to) t.obj[p] = lerp(t.from[p], t.to[p], k); if (t.t >= t.n) { S.tweens.splice(i, 1); if (t.done) t.done(); } }
    for (const a of S.actors) { a.t += dt; if (a.emoteT > 0) a.emoteT -= dt; if (a.flash > 0) a.flash -= dt; if (a.hop > 0) a.hop -= dt; }
    if (S.live) S.live.tick(S); else { fxAcc += dt; while (fxAcc >= 1) { fxAcc--; fx.update(); } }
    S.post();
    return alive || S.cos.length > 0 && false;
  };
  SP.post = function () { const S = this; if (S.flashA > 0) S.flashA = Math.max(0, S.flashA - S.flashD); if (S.shakeT > 0) S.shakeT--; if (S.invert > 0) S.invert--; };

  // ------------------------------------------------------------------ drawing
  const ANIM_RATE = { idle: 28, run: 5, walk: 9, talk: 16, talk2: 18, kneel: 40, kneeldown: 34, angry: 10, shout: 8, cross: 50, fist: 30, hover: 30, charge: 6, frun: 6, fidle: 30, stagger: 16, cheer: 30, sleep: 52 };
  // the first opaque row of the frame actually drawn: where the head really is (cached per frame)
  const HR = {};
  function headRow(sid, anim, fi) {
    const k = sid + '|' + anim + '|' + fi; if (k in HR) return HR[k];
    const sh = art.sheets[sid]; let r = null;
    // rig-baked sheets: the head's real place from the rig itself (weapons and effects never count)
    try { if (sh && sh.cfg && MV.rigHead && anim !== 'sleep') { const P = art.POSES, src = (sh.cfg.weapon && sh.cfg.armed && P['b' + anim.slice(1)] && /^a[1-4]$/.test(anim)) ? P['b' + anim.slice(1)] : P[anim]; if (src && src.length) { const h = MV.rigHead(sh.cfg, src[fi % src.length], sh.fw, sh.fh); if (h && isFinite(h.y)) return (HR[k] = h.y - 1); } } } catch (e) { }
    if (sh && sh.headY) { const list = sh.anims[anim] || [0], f = list[fi % list.length]; if (sh.headY[f] != null) return (HR[k] = sh.headY[f]); }   // a sheet with something above the head (Vael's horns) says where the head is
    try { const list = sh.anims[anim] || [0], f = list[fi % list.length], col = f % sh.cols, row = Math.floor(f / sh.cols), c = document.createElement('canvas'); c.width = sh.fw; c.height = sh.fh; const x = c.getContext('2d'); x.drawImage(art.frame(sh, f), col * sh.fw, row * sh.fh, sh.fw, sh.fh, 0, 0, sh.fw, sh.fh); const d = x.getImageData(0, 0, sh.fw, sh.fh).data; const sc0 = (sh.cfg && sh.cfg.sc) || (sh.fh / 72), x0 = Math.max(0, Math.round(sh.ox - 7 * sc0)), x1 = Math.min(sh.fw, Math.round(sh.ox + 7 * sc0)); for (let yy = 0; yy < sh.fh && r == null; yy++) for (let xx = x0; xx < x1; xx++) if (d[(yy * sh.fw + xx) * 4 + 3] > 40) { r = yy; break; } } catch (e) { r = null; }
    HR[k] = r; return r;
  }
  function drawActor(S, ctx, a, cx, cy) {
    if (a.hidden || a.alpha <= 0) return;
    let anim = a.pose, sid = SW.mvSheet(a.sheet, anim);
    if (!sid) { anim = art.sheets[a.sheet] && art.sheets[a.sheet].anims[anim] ? anim : ({ kneel: 'hurt', kneeldown: 'hurt', kneelup: 'hurt', fallen: 'down', prone: 'down', hover: 'jump', hoverarm: 'cast', walk: 'run', angry: 'idle', shout: 'cheer', command: 'cast', point: 'cast', fist: 'cheer', armsup: 'cheer', brace: 'guard', stagger: 'hurt', sleep: 'down' }[anim] || 'idle'); sid = a.sheet; }
    const sh = art.sheets[sid]; if (!sh) return;
    const n = (sh.anims[anim] || [0]).length, fi = a.pf >= 0 ? a.pf : Math.floor(a.t / (ANIM_RATE[anim] || 12)) % n;
    let x = a.x - cx, y = a.y - cy + a.oy - (a.hop > 0 ? Math.round(Math.sin(a.hop / 5 * Math.PI) * 2) : 0);
    if (a.tremble) x += Math.round(Math.sin(S.t * 1.9) * a.tremble);
    if (a.fly) y += Math.round(Math.sin((S.t + a.t) * 0.05) * 2);
    if (a.shadow && !a.fly) { ctx.globalAlpha = 0.3 * a.alpha; ctx.fillStyle = '#000'; const sw = 9 * a.scale; ctx.fillRect(Math.round(x - sw), Math.round(a.y - cy - 1), Math.round(sw * 2), 2); ctx.globalAlpha = 1; }
    if (a.glow) art.glow(ctx, x, y - 20 * a.scale, 26 * a.scale, a.glow, 0.35 + 0.1 * Math.sin(S.t * 0.1));
    ctx.save(); ctx.translate(Math.round(x), Math.round(y)); if (a.scale !== 1) ctx.scale(a.scale, a.scale); if (a.rot) ctx.rotate(a.rot);
    const o = {}; if (a.alpha < 1) o.alpha = a.alpha; if (a.flash > 0) o.flash = true;
    art.draw(ctx, sid, anim, fi, 0, 0, a.face < 0, o);
    if (MV.afterActor) { try { MV.afterActor(ctx, sid, sh, (sh.anims[anim] || [0])[Math.max(0, Math.min(n - 1, fi | 0))], a, S); } catch (e) { } }   // director4: eyes on every face, at every scale
    if (sh.after) { try { sh.after(ctx, (sh.anims[anim] || [0])[Math.max(0, Math.min(n - 1, fi | 0))], a, S); } catch (e) { } }   // per-sheet extras (director4/director3: glows), in sheet pixels around the anchor
    if (a.tintCol) { /* reserved */ }
    ctx.restore();
    const HEADY = { prone: 16, fallen: 16, down: 16, kneel: 35, kneeldown: 27, kneelup: 37, sit: 31, bow: 34, rise: 38, headdown: 44, stagger: 44, hurt: 44 }, topG = y - (HEADY[anim] || 46) * a.scale * (sh.fh / 72), hr = headRow(sid, anim, fi), topR = hr != null ? y - (sh.oy - hr) * a.scale : topG, top = (a._topD == null || Math.abs(topR - y - a._topD) > 30) ? topR : y + (a._topD += ((topR - y) - a._topD) * 0.35); if (a._topD == null || Math.abs(topR - y - a._topD) > 30) a._topD = topR - y;
    if (a.crown && anim !== 'prone' && anim !== 'fallen' && anim !== 'down' && anim !== 'fall') { const b = Math.round(Math.sin(S.t * 0.08) * 1), col = a.crownCol || '#b48cff'; art.glow(ctx, x, top + 2, 10, col, 0.4); ctx.fillStyle = col; ctx.fillRect(x - 5, top + b, 10, 2); [[-5, -3], [-1, -4], [3, -3]].forEach(p => ctx.fillRect(x + p[0], top + b + p[1], 2, 3)); ctx.fillStyle = '#efe2ff'; ctx.fillRect(x - 5, top + b, 10, 1); }
    if (a.emoteT > 0 && a.emote) drawEmote(ctx, a.emote, x + a.face * 7, top - 6 + (a.crown ? -6 : 0), a.emoteT, S.t);
  }
  function drawEmote(ctx, kind, x, y, t, T) {
    x = Math.round(x); y = Math.round(y - Math.min(3, (80 - t) * 0.5));
    const r = (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(x + a, y + b, w, h); };
    if (kind === '!') { r('#0a0a12', -2, -8, 4, 10); r('#ffd23a', -1, -7, 2, 5); r('#ffd23a', -1, -1, 2, 2); }
    else if (kind === '?') { r('#0a0a12', -3, -8, 7, 10); r('#9ad8ff', -2, -7, 4, 1); r('#9ad8ff', 1, -6, 2, 2); r('#9ad8ff', -1, -4, 2, 2); r('#9ad8ff', -1, -1, 2, 2); }
    else if (kind === '...') { for (let i = 0; i < 3; i++) if ((T / 14 | 0) % 4 > i || t < 30) r('#e8ecff', -5 + i * 4, -3, 2, 2); }
    else if (kind === 'anger') { const c = '#ff4b4b'; r(c, -4, -7, 3, 1); r(c, -2, -9, 1, 3); r(c, 1, -7, 3, 1); r(c, 1, -9, 1, 3); r(c, -4, -3, 3, 1); r(c, -2, -3, 1, 3); r(c, 1, -3, 3, 1); r(c, 1, -3, 1, 3); }
    else if (kind === 'sweat') { const b = (T / 6 | 0) % 6; r('#7fd4ff', 2, -6 + b, 2, 3); r('#e8fbff', 2, -6 + b, 1, 1); }
    else if (kind === 'spark') { const c = (T / 4 | 0) % 2 ? '#fff' : '#ffe27a'; r(c, -1, -8, 2, 6); r(c, -3, -6, 6, 2); }
  }
  SP.render = function () {
    const S = this, cam = S.cam, set = S.set;
    ox.setTransform(1, 0, 0, 1, 0, 0); ox.imageSmoothingEnabled = false; ox.globalAlpha = 1;
    if (S.live) S.live.draw(S);
    else if (set) {
      const z = Math.max(set.minZ || 1, cam.z), vw = z < 1 ? Math.ceil(W / z) : W, vh = z < 1 ? Math.ceil(H / z) : H, ctx = buf(vw, vh);
      let sx = 0, sy = 0;
      if (S.shakeT > 0) { const k = S.shakeA * S.shakeT / (S.shakeN || 12); sx = (Math.random() * 2 - 1) * k; sy = (Math.random() * 2 - 1) * k; }
      const cwx = clamp(cam.x - vw / 2, 0, Math.max(0, set.w - vw)), cwy = clamp(cam.y - vh / 2, Math.min(0, set.h - vh), Math.max(0, set.h - vh) + (set.over || 0));
      const cx = Math.round(cwx), cy = Math.round(cwy);
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
      const paint = set.kind === 'paint'; if (paint) ctx.clearRect(0, 0, vw, vh); else set.draw(ctx, cx, cy, vw, vh);
      const list = S.actors.map((a, i) => ({ a, k: a.z * 1000 + i })).concat(S.draws.map((d, i) => ({ d, k: d.z * 1000 + i - 0.5 }))).sort((p, q) => p.k - q.k);
      for (const it of list) { if (it.a) drawActor(S, ctx, it.a, cx, cy); else { ctx.save(); it.d.fn(ctx, cx, cy, S.t, S); ctx.restore(); } }
      fx.draw(ctx, { x: cx, y: cy });
      // crop: the camera's window inside the buffer
      const zz = Math.max(1, z), cw = vw / zz, ch = vh / zz;
      const px = clamp(cam.x - cwx + (cwx - cx) - cw / 2 + sx, 0, vw - cw), py = clamp(cam.y - cwy + (cwy - cy) - ch / 2 + sy, 0, vh - ch);
      if (paint) drawPaint(set, px, py, cw, ch);
      ox.drawImage(wb, px, py, cw, ch, 0, 0, OW, OH);
    } else { ox.fillStyle = '#000'; ox.fillRect(0, 0, OW, OH); }
    overlay(S);
  };
  function overlay(S) {
    const c = ox;
    if (S.invert > 0) { c.globalCompositeOperation = 'difference'; c.fillStyle = '#fff'; c.fillRect(0, 0, OW, OH); c.globalCompositeOperation = 'source-over'; }
    if (S.tintA > 0) { c.globalAlpha = S.tintA; c.fillStyle = S.tintCol; c.fillRect(0, 0, OW, OH); c.globalAlpha = 1; }
    if (S.lines2 > 0) speedLines(c, S);
    if (S.vig > 0) { const g = c.createRadialGradient(OW / 2, OH / 2, OH * 0.45, OW / 2, OH / 2, OH * 1.05); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,' + S.vig + ')'); c.fillStyle = g; c.fillRect(0, 0, OW, OH); }
    if (S.flashA > 0) { c.globalAlpha = S.flashA * 0.9; c.fillStyle = S.flashCol; c.fillRect(0, 0, OW, OH); c.globalAlpha = 1; }
    if (S.fadeA > 0) { c.globalAlpha = clamp(S.fadeA, 0, 1); c.fillStyle = S.fadeCol; c.fillRect(0, 0, OW, OH); c.globalAlpha = 1; }
    for (const f of S.overs) f(c, S);
    for (const cd of S.cards) drawCard(c, cd);
    for (const f of S.tops) f(c, S);
    if (S.bars > 0) { const bh = Math.round(118 * S.bars); c.fillStyle = '#000'; c.fillRect(0, 0, OW, bh); c.fillRect(0, OH - bh, OW, bh); }
    for (const f of S.caps) f(c, S);
    if (S.sub && !(MV.drawSub && MV.drawSub(c, S.sub))) drawSub(c, S.sub);
  }
  function speedLines(c, S) {
    c.save(); c.globalAlpha = 0.5 * S.lines2; c.strokeStyle = S.linesCol; c.lineCap = 'butt';
    for (let i = 0; i < 46; i++) { const a = (i * 137.5 + (S.t * 7 % 360) * (i % 3)) * Math.PI / 180, r0 = 430 + ((i * 53 + S.t * 31) % 260), r1 = 1300; c.lineWidth = 2 + (i % 5) * 2; c.beginPath(); c.moveTo(OW / 2 + Math.cos(a) * r0 * 1.5, OH / 2 + Math.sin(a) * r0); c.lineTo(OW / 2 + Math.cos(a) * r1 * 1.5, OH / 2 + Math.sin(a) * r1); c.stroke(); }
    c.restore();
  }
  function txt(c, s, x, y, size, col, o) {
    o = o || {}; c.font = (o.weight || '700') + ' ' + size + 'px ' + MV.FONT; c.textAlign = o.align || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    if (o.ls) { try { c.letterSpacing = o.ls + 'px'; } catch (e) { } }
    c.lineWidth = o.stroke == null ? Math.max(4, size * 0.16) : o.stroke; c.strokeStyle = o.sc || 'rgba(0,0,0,0.9)'; if (c.lineWidth > 0) c.strokeText(s, x, y);
    c.fillStyle = col; c.fillText(s, x, y); try { c.letterSpacing = '0px'; } catch (e) { }
  }
  // two balanced lines, broken at punctuation where possible and never inside a name
  let NAMESET = null;
  function names() { if (!NAMESET) { NAMESET = Object.keys(D.heroes).map(id => MV.nameOf(id)).concat(['哈尔西恩', '奥蕾莉亚', '粉碎场', '空洞军团', '王冠之舰', '君主维尔', '塞尔总监', '灰烬沙丘', '引擎核心']).filter(n => n && n.length > 1); } return NAMESET; }
  function inName(s, k) { for (const n of names()) { let p = s.indexOf(n); while (p >= 0) { if (k > p && k < p + n.length) return true; p = s.indexOf(n, p + 1); } } return false; }
  function wrap(c, s, size, maxW) {
    c.font = '700 ' + size + 'px ' + MV.FONT; if (c.measureText(s).width <= maxW) return [s];
    const mid = Math.round(s.length / 2); let best = -1, bs = 1e9;
    for (let k = 2; k < s.length - 1; k++) { if (inName(s, k) || /[，。！？…、：；,.!?”’」』）)]/.test(s[k]) || /[“‘「『（(]/.test(s[k - 1])) continue; const punct = /[，。！？…、：；,.!?]/.test(s[k - 1]) ? 0 : 6, sc = Math.abs(k - mid) + punct; if (sc < bs && c.measureText(s.slice(0, k)).width <= maxW && c.measureText(s.slice(k)).width <= maxW) { bs = sc; best = k; } }
    if (best < 0) { const lines = []; let cur = ''; for (const ch of s) { if (c.measureText(cur + ch).width > maxW && cur) { lines.push(cur); cur = ch; } else cur += ch; } if (cur) lines.push(cur); return lines; }
    return [s.slice(0, best), s.slice(best)];
  }
  function drawSub(c, sub) {
    const size = sub.sys ? 46 : 50, shown = sub.text.slice(0, sub.n), lines = wrap(c, sub.text, size, 1400), lh = size * 1.32;
    const y0 = OH - 96 - (lines.length - 1) * lh;
    const g = c.createLinearGradient(0, y0 - 150, 0, OH); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.45, 'rgba(0,0,0,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0.82)'); c.fillStyle = g; c.fillRect(0, y0 - 150, OW, OH - y0 + 150);
    c.font = '700 ' + size + 'px ' + MV.FONT; const wmax = Math.max.apply(null, lines.map(l => c.measureText(l).width)), left = OW / 2 - wmax / 2;
    if (sub.name && shown.length) { c.font = '700 38px ' + MV.FONT; const nw = c.measureText(sub.name).width; c.fillStyle = sub.col; c.fillRect(left - 4, y0 - 76, 8, 40); txt(c, sub.name, left + 16, y0 - 55, 38, sub.col, { align: 'left', stroke: 7 }); }
    let k = 0;
    lines.forEach((l, i) => { const part = shown.slice(k, k + l.length); k += l.length; if (part) txt(c, part, left, y0 + i * lh, size, sub.sys ? '#d6dcff' : '#ffffff', { align: 'left', weight: sub.sys ? '500' : '700' }); });
  }
  function drawCard(c, cd) {
    if (cd.dim) { c.globalAlpha = cd.dim * cd.a; c.fillStyle = '#000'; c.fillRect(0, 0, OW, OH); }
    c.globalAlpha = clamp(cd.a, 0, 1);
    const n = cd.lines.length; let y = OH / 2 - (n - 1) * 46;
    cd.lines.forEach(l => { const size = l.size || 64; const yy = l.y != null ? l.y : y; MV.txt(c, MV.tr(l.text), l.x || OW / 2, yy, size, l.col || '#ffffff', { ls: l.ls == null ? size * 0.12 : l.ls, weight: l.weight || '700', stroke: l.stroke }); y += (l.gap || size * 1.6); });
    c.globalAlpha = 1;
  }
  MV.txt = txt; MV.paginate = paginate;

  // ------------------------------------------------------------------ running scenes
  MV.scene = function (name, o, gen) { if (typeof o === 'function') { gen = o; o = {}; } MV.scenes[name] = Object.assign({ name, gen }, o); if (MV.order.indexOf(name) < 0) MV.order.push(name); };
  MV.start = function (name) {
    const def = MV.scenes[name]; if (!def) throw new Error('no scene ' + name);
    fx.clear(); const S = MV.S = new Scene(name); S.def = def;
    S.cos.push({ g: def.gen.call(S, S), w: 0, main: true });
    S.mainCo = S.cos[0];
    return S;
  };
  // advance one frame and draw it; false when the scene's main script has ended
  MV.step = function () { const S = MV.S; if (!S) return false; S.lines2 = S.lines; const main = S.mainCo; S.update(); S.render(); MV.frame++; return S.cos.indexOf(main) >= 0; };
  Scene.prototype.speedLines = function (on, col) { this.linesOn = on; this.linesCol = col || '#fff'; };
  // speed lines use their own fade so they can be switched during a line
  const _upd = SP.update; SP.update = function () { this.lines = this.lines || 0; const r = _upd.call(this); this.lineA = clamp((this.lineA || 0) + (this.linesOn ? 0.12 : -0.12), 0, 1); return r; };
  const _step = MV.step; MV.step = function () { const S = MV.S; if (!S) return false; const main = S.mainCo; S.update(); S.lines2 = S.lineA; S.render(); MV.frame++; return S.cos.indexOf(main) >= 0; };
  MV.preview = function (name, frames) { MV.start(name); for (let i = 0; i < frames; i++) if (!MV.step()) break; return MV.S.t; };
  MV.EASE = EASE; MV.Scene = Scene;
})();
