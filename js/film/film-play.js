'use strict';
// Shattered Worlds - the film inside story mode. The Hollow Crown film was staged on this game's own engine, so its scenes
// are not videos here: they are the film's scene scripts (js/film/epNN.js), played live by the film's director
// (js/film/film-*.js). This file is the projector:
//   { kind: 'film', scenes: ['e1_a_candle', ...] }   a story beat (js/story/tale-core.js): plays those scenes, then moves on
//   J / K / Enter: finish the line, then the next one (the scene is run forward, so nothing falls out of step)   Esc: skip
//   SW.film.lines({ 'film line': 'English line' })   the words. The scenes carry the film's Chinese; with the game in
//   Chinese they are shown as in the film, otherwise in English, in the game's pixel font.
//   SW.film.play([scene, ...], done)                 the same outside a beat
// The canvas is drawn at screen resolution while a film plays (SW.view), because the film's camera zooms in and out.
// SW.film.on is true while one plays. Loaded after the film engine and js/story/tale-scene.js, before the episodes.
(function () {
  const SW = window.SW, MV = window.MV, G = SW.game, I = SW.input, L = SW.i18n, fx = SW.fx, T = SW.tale, D = SW.data, ui = SW.ui;
  if (!MV || !T || !T.KINDS) return;
  const W = 480, H = 270, SP = MV.Scene.prototype;
  const F = SW.film = { on: false, list: [], i: 0, table: {}, ff: false, miss: {} };
  F.lines = o => { Object.assign(F.table, o); };
  const zh = () => L.lang === 'zh', CJK = /[\u3000-\u9fff\uff00-\uffef\u2026]/;

  // ================= words =================
  const NAMES = { sys: '', director: 'THE DIRECTOR', convergence: 'THE CONVERGENCE', vael: 'LORD VAEL', soldier: 'HOLLOW SOLDIER', agent: 'HALCYON AGENT', citizen: 'CITIZEN', crowd: 'EVERYONE', all: 'EVERYONE' };
  const _nm = MV.nameOf, _name = id => { const n = String(_nm(id)); return CJK.test(n) ? n : L.tr(n); };   // the heroes' Chinese names are in the game's own dictionary
  MV.nameOf = id => (zh() ? _name(id) : id in NAMES ? NAMES[id] : D.heroes[id] ? String(D.heroes[id].name).toUpperCase() : id);
  const heroNames = s => s.replace(/\{([a-z0-9]+)\}/g, (m, id) => (zh() ? _name(id === 'hero' ? 'kael' : id) : D.heroes[id === 'hero' ? 'kael' : id] ? D.heroes[id === 'hero' ? 'kael' : id].name : m));
  MV.tr = s => {
    s = String(s);
    if (zh()) return heroNames(s);
    if (s in F.table) return heroNames(F.table[s]);
    if (CJK.test(s)) { const LN = SW.finisherLines || {}; for (const id in LN) for (const l of LN[id]) if (l[3] === s) return (F.table[s] = l[0]); }   // a hero's finishing line: the game has it in English
    if (CJK.test(s)) F.miss[s] = 1; return heroNames(s);
  };
  // big words on the picture (cards, place names, the papers): the pixel font in English
  const _txt = MV.txt, ascii = s => !/[^\x20-\x7e]/.test(s);
  MV.txt = function (c, s, x, y, size, col, o) {
    s = MV.tr(s); if (!s.trim()) return;
    if (!ascii(s)) return _txt(c, s, x, y, size, col, o);
    o = o || {}; const al = o.align || 'center', dark = o.stroke === 0 || /^#[0-4]/.test(col);
    let k = size <= 34 ? 1 : size <= 90 ? 2 : size <= 130 ? 3 : 4; const w = SW.textW ? SW.textW(s) : s.length * 6;
    if (o.stroke === undefined && dark && !o.shadow) k = Math.min(k, 1 + (size >= 60));   // (ink on a paper)
    while (k > 1 && (w * k > 430 || (o.max && w * k * 4 > o.max))) k--;
    c.save(); c.translate(Math.round(x), Math.round(y - 4 * k * 4)); c.scale(k * 4, k * 4); c.imageSmoothingEnabled = false;
    SW.text(c, s, 0, 0, col, { align: al, raw: true, shadow: !dark }); c.restore();
  };
  const _pix = MV.pixText, PC = {};   // painted signs in the yard
  MV.pixText = function (s, fs, col, vert) {
    const t = MV.tr(s); if (t === s && CJK.test(s)) return _pix(s, fs, col, vert);
    if (!ascii(t)) return _pix(t, fs, col, vert);
    const key = t + '|' + col; if (PC[key]) return PC[key];
    const c = document.createElement('canvas'); c.width = (SW.textW ? SW.textW(t) : t.length * 6) + 2; c.height = 9;
    SW.text(c.getContext('2d'), t, 1, 0, col, { raw: true, shadow: false }); return (PC[key] = c);
  };

  // ================= a spoken line =================
  // The timing is the film's (counted on the film's own line, so the English takes the same time and every move under it
  // still fits); there is no typing beep, as in the rest of the game.
  const _pages = MV.paginate;
  function pages(src, sys) {
    const full = MV.tr(src);
    if (zh()) return _pages(full, sys ? 30 : 27).map(p => ({ s: p, n: p.length }));
    const lines = SW.wrap(full, sys ? 400 : 360), out = [], per = 2, N = Math.ceil(lines.length / per);
    for (let i = 0; i < lines.length; i += per) out.push({ s: lines.slice(i, i + per).join(' '), lines: lines.slice(i, i + per), n: Math.max(3, Math.round(src.length / N)) });
    return out;
  }
  SP.say = function* (who, text, o) {
    o = o || {}; const S = this, art = SW.art; let a; if (who && typeof who === 'object') { a = who; who = a.id; } else a = S.who(who); const sys = who === 'sys';
    if (a && o.to) { const b = S.who(o.to); if (b) a.face = b.x >= a.x ? 1 : -1; }
    if (a && o.shot !== false && S.auto && !S.live) { const b = o.to ? S.who(o.to) : (S.lastSp && S.lastSp !== a && S.actors.indexOf(S.lastSp) >= 0 && !S.lastSp.hidden && Math.abs(S.lastSp.x - a.x) < 180 ? S.lastSp : null); if (!o.shot && b) S.frame([a, b], { frames: o.camFrames || 34, zmax: 2.3 }); else S.shot(a, o.shot || 'mid', o.camFrames || 34, o.dx || 0); }
    if (a) S.lastSp = a;
    if (a && o.emote) S.emote(a, o.emote, 80);
    const keep = a ? [a.pose, a.pf] : null, armed = a && art.sheets[a.sheet] && art.sheets[a.sheet].cfg && art.sheets[a.sheet].cfg.weapon;
    if (a && o.pose) S.pose(a, o.pose); else if (a && a.pose === 'idle' && !o.still && !armed) S.pose(a, S.lines % 2 ? 'talk2' : 'talk');
    if (a) a.hop = 5;
    S.lines++;
    for (const pg of pages(text, sys)) {
      const sub = S.sub = { who, name: sys ? '' : (o.name ? MV.tr(o.name) : MV.nameOf(who)), col: sys ? '#cfd6ff' : MV.colOf(who), text: pg.s, lines: pg.lines, n: 0, sys, a: 0 };
      const stops = (text.match(/[，。！？…、：；]/g) || []).length * 3 * 60 / (o.cps || 13) / 2, type = Math.max(8, Math.round(pg.n * 60 / (o.cps || (sys ? 15 : 13)) + Math.min(60, stops)));
      for (let k = 1; k <= type; k++) { sub.n = Math.ceil(pg.s.length * k / type); yield 1; }
      sub.n = pg.s.length; sub.full = true;
      if (a && !o.pose && /^talk/.test(a.pose)) S.pose(a, keep[0], keep[1]);
      yield Math.max(24, Math.round(50 + pg.n * 9 + (o.hold || 0)));
    }
    if (a && o.after) S.pose(a, o.after); else if (a && o.pose && !o.keep && a.pose === o.pose) S.pose(a, keep[0], keep[1]);
    S.sub = null; yield o.gap == null ? 14 : o.gap;
  };
  // the English subtitle, in game pixels
  function drawSub(ctx, sub) {
    const lines = sub.lines || SW.wrap(sub.text, 400), n = lines.length, y0 = 250 - n * 12, wmax = Math.max.apply(null, lines.map(l => SW.textW(l)));
    const g = ctx.createLinearGradient(0, y0 - 34, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, 'rgba(0,0,0,0.6)'); g.addColorStop(1, 'rgba(0,0,0,0.85)'); ctx.fillStyle = g; ctx.fillRect(0, y0 - 34, W, H - y0 + 34);
    const x = Math.round(W / 2 - wmax / 2);
    if (sub.name) { ctx.fillStyle = sub.col; ctx.fillRect(x - 1, y0 - 13, 2, 8); SW.text(ctx, sub.name, x + 4, y0 - 13, sub.col, { raw: true }); }
    let k = sub.n; lines.forEach((l, i) => { const part = l.slice(0, Math.max(0, k)); k -= l.length + 1; if (part) SW.text(ctx, part, x, y0 + i * 12, sub.sys ? '#cfd6ff' : '#ffffff', { raw: true }); });
  }
  MV.drawSub = (c, sub) => { if (sub.lines) return true; return false; };   // (Chinese: the film's own subtitle; English: drawn above)

  // ================= the music: the film's moods on the game's own tracks =================
  const MOOD = { void: 'tether', lore: 'roots', vael: 'crater', dread: 'crater', rain: 'dunes', hit: 'boss', battle: 'boss', threat: 'boss', tension: 'glow', calm: 'slums', home: 'slums', sky: 'underside', arrival: 'dunes', montage: 'glow', resolve: 'roots', ending: 'tether' };
  SP.music = function (mood) {
    this.cues.push({ t: this.t / 60, mood }); const A = SW.audio, id = MOOD[mood];
    if (id && A.tracks[id]) A.music(id); else A.track = null;   // silence
  };
  const _sfx = SP.sfx; SP.sfx = function (n, arg) { if (F.ff && F.on) return; _sfx.call(this, n, arg); };

  // ================= the projector =================
  // while a film plays the canvas is as sharp as the screen allows
  const V = SW.view, _fit = V.fit;
  V.fit = function () {
    const c = G.canvas; if (!c || !F.on) return _fit.apply(this, arguments);
    const css = Math.max(1, Math.floor(Math.min(window.innerWidth / W, window.innerHeight / H))), s = Math.max(1, Math.min(4, Math.round(css * (window.devicePixelRatio || 1))));
    if (s === V.s && c.width === W * s) return;
    V.s = s; c.width = W * s; c.height = H * s;
  };
  let keepFx = null;
  function begin() {
    F.on = true; F.ff = false; keepFx = fx.list; fx.list = []; V.fit();
  }
  function finish() {
    F.on = false; F.ff = false; MV.S = null; if (keepFx) { fx.list = keepFx; keepFx = null; }
    fx.flashT = 0; fx.shakeT = 0; V.fit();
    if (G.zone && SW.audio.track !== G.zone.music) SW.audio.music(G.zone.music);
  }
  function startScene() { try { MV.start(F.list[F.i]); return true; } catch (e) { console.error(e); return false; } }
  function nextScene(o) { F.i++; F.ff = false; while (F.i < F.list.length) { if (startScene()) return; F.i++; } o.over = true; }
  F.play = function (list, done, extra) {
    F.list = [].concat(list); F.i = -1; begin();
    const o = Object.assign({ kind: 'film', done: () => { finish(); if (done) done(); } }, extra || {});
    T.openOv(o); nextScene(T.ov);
    if (T.ov && T.ov.over) T.closeOv();
  };
  function step() { const S = MV.S, main = S.mainCo; S.update(); S.lines2 = S.lineA; MV.frame++; return S.cos.indexOf(main) >= 0; }
  function update(o) {
    if (o.over || !MV.S) { T.closeOv(); return; }
    if (o.t > 20 && I.hit('pause')) { try { SW.audio.sfx('back'); } catch (e) { } nextScene(o); if (o.over) T.closeOv(); return; }   // Esc: skip this scene
    if (o.t > 8 && (I.ok() || I.hit('jump')) && MV.S.sub) { F.ff = MV.S.sub; }
    let n = 1; if (F.ff) n = 14;
    try {
      for (let i = 0; i < n; i++) {
        const was = MV.S.sub;
        if (!step()) { nextScene(o); break; }
        if (F.ff) { const s = MV.S.sub; if (s !== F.ff || (s && s.full && !was.full)) { F.ff = false; break; } }   // the line is whole, or gone
      }
    } catch (e) { console.error(e); G.lastError = String(e && e.stack || e); nextScene(o); }
    if (o.over) T.closeOv();
  }
  function draw(ctx, o) {
    if (!MV.S) { SW.art.rect(ctx, '#000', 0, 0, W, H); return; }
    try { MV.S.render(); } catch (e) { console.error(e); }
    ctx.save(); ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = true; try { ctx.imageSmoothingQuality = 'high'; } catch (e) { }
    ctx.drawImage(MV.out, 0, 0, W, H); ctx.restore(); ctx.imageSmoothingEnabled = false;
    const S = MV.S; if (S.sub && S.sub.lines) drawSub(ctx, S.sub);
    if (o.t < 260) { ctx.globalAlpha = Math.min(1, (260 - o.t) / 40) * 0.8; SW.text(ctx, 'J: next line    Esc: skip the scene', W - 8, 6, '#8a92b8', { align: 'right' }); ctx.globalAlpha = 1; }
  }
  T.OV = T.OV || {}; T.OV.film = { update };   // (js/story/tale-core.js hands the overlay's keys here)
  const _td = T.draw; T.draw = function (ctx, o) { if (o.kind === 'film') return draw(ctx, o); return _td.apply(this, arguments); };
  // the area behind a film is not seen: do not draw it
  const _zd = SW.Zone.prototype.draw; SW.Zone.prototype.draw = function () { if (F.on && !(T.ov && T.ov.kind === 'film')) finish();   // dropped from outside (another slot loaded): stop
    if (F.on && this === G.zone) return; return _zd.apply(this, arguments); };
  const _hud = ui.hud; ui.hud = function () { if (F.on) return; return _hud.apply(this, arguments); };
  const _tt = G.toTitle; G.toTitle = function () { if (F.on) finish(); return _tt.apply(this, arguments); };

  T.KINDS.film = { start(z, b) { T.run.busy = true; F.play(b.scenes, () => { if (b.after) b.after(z); T.next(); }); } };
})();
