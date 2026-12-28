'use strict';
// Shattered Worlds — THE THORN KING: the eighteen heroes of the second book, in Versus (2026-12-27, the user: "build ...
// add them live and they can't be unlocked, only with the code", "make them different from others ... like a smart guy in
// a cyborg suit or a girl that can fly and shoot laser or a guy that after using O turns into [a giant] and each skill
// becomes different"). None of them repeats somebody who is already here.
//
// This is the part they share; each hero has a file of its own in js/thorn/ (moves, drawing, words in three languages):
//   TH.hero(id, def)   registers a hero: everything N.clan does (js/ninja-kit.js), plus
//                        def.draw { before, after, skip }  what is drawn behind and in front of the fighter (wings, a board)
//                        def.film(AP)                      the film of the ultimate (js/apex/apex-core.js runs it)
//                        def.look                          what the drawing layers need to know (js/thorn/thorn-late.js)
//   states             a fighter can be put into: swap (left is right), mute (no skills), sleep (the first blow wakes and
//                      counts twice), slow. Shown over the head.
//   TH.stance          a counter stance: the first blow that finds the hero in it is answered instead of landing
//   drawing            real pixels only, made once and kept: pictures, sculptures, beams, strokes, bursts, limbs
//   hero select        a second page of nine by two for them; the first page stays as it was (L turns the page)
// Locked until the unlock code is typed (js/heroes4.js lockedVs): not by the story, not by feats, not by playing.
// Nothing here uses chance while drawing: seeded fights must stay the same. TH.on = false hides the drawing.
(function () {
  const SW = window.SW, N = SW.ninja, G = SW.game, D = SW.data, V = SW.versus, I = SW.input, art = SW.art, fx = SW.fx, ui = SW.ui, K = SW.skillfx, W = SW.W, H = SW.H, text = SW.text;
  const P = SW.Player && SW.Player.prototype, HR = D.heroes, A = D.abilities;
  if (!N || !N.clan || !P || !V) return;
  const PI = Math.PI, R = Math.round, sin = Math.sin, cos = Math.cos, max = Math.max, min = Math.min, abs = Math.abs, floor = Math.floor, hyp = Math.hypot, atan = Math.atan2;
  const c1 = v => (v < 0 ? 0 : v > 1 ? 1 : v), ease = t => { t = c1(t); return t * t * (3 - 2 * t); }, out = t => { t = 1 - c1(t); return 1 - t * t * t; }, inn = t => { t = c1(t); return t * t * t; }, lerp = (a, b, t) => a + (b - a) * t;
  const h2 = (x, y) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };   // always the same "chance" for the same two numbers
  const sfx = n => SW.audio.sfx(n);
  const TH = SW.thorn = { on: true, IDS: [], LOOK: {}, FILM: {}, DRAW: {}, sheets: [], c1, ease, out, inn, lerp, h2, sfx };
  const inVs = () => G.scene === 'vs' && V.f && V.f.length === 2 && V.f[0].p && V.f[1].p;
  const fOf = TH.fOf = p => (V.f ? V.f.find(f => f && f.p === p) || null : null);           // the fighter a body belongs to
  const foe = TH.foe = p => (inVs() ? V.f.find(f => f.p !== p) || null : null);             // the other one
  const asF = e => (e && e.p && e.state ? e : e && e.isProxy ? N.fighterOf(e) : null);

  // ================= registering =================
  // their pictures (two each) are fetched when somebody looks at them, not with the page: most players never open these heroes
  const onLook = name => {
    let asked = false; if (art.bg[name]) return;
    Object.defineProperty(art.bg, name, { configurable: true, get() { if (!asked) { asked = true; art.load(name); } }, set(im) { Object.defineProperty(art.bg, name, { configurable: true, enumerable: true, writable: true, value: im }); } });
  };
  TH.hero = function (id, def) {
    const now = N.portraits; N.portraits = ids => ids.forEach(q => { onLook('hero_' + q); onLook('ult_' + q); });
    try { N.clan(id, def); } finally { N.portraits = now; }
    const h = HR[id]; h.thorn = true; h.wing = 'THE THORN KING  -  VERSUS ONLY';
    TH.IDS.push(id); TH.LOOK[id] = def.look || {}; if (def.draw) TH.DRAW[id] = def.draw; if (def.film) TH.FILM[id] = def.film;
    if (def.mode[2]) A[h.mode].desc = def.mode[2]; if (def.awaken[2]) A[h.awaken].desc = def.awaken[2];
  };
  N.tr('es', { 'THE THORN KING  -  VERSUS ONLY': 'EL REY ESPINO  -  SOLO VERSUS', 'THE THORN KING': 'EL REY ESPINO', 'THE THORN KING - LOCKED': 'EL REY ESPINO - BLOQUEADO', 'These heroes open only with the unlock code.': 'Estos héroes solo se abren con el código de desbloqueo.', 'L: THE THORN KING': 'L: EL REY ESPINO', 'L: OTHER HEROES': 'L: OTROS HÉROES', 'NO SKILLS': 'SIN HABILIDADES', 'LEFT IS RIGHT': 'IZQUIERDA ES DERECHA', 'ASLEEP': 'DORMIDO', 'ANSWERED': 'RESPONDIDO' });
  N.tr('zh', { 'THE THORN KING  -  VERSUS ONLY': '荆棘之王  -  仅限对战', 'THE THORN KING': '荆棘之王', 'THE THORN KING - LOCKED': '荆棘之王 - 未解锁', 'These heroes open only with the unlock code.': '这些英雄只能用解锁码开启。', 'L: THE THORN KING': 'L：荆棘之王', 'L: OTHER HEROES': 'L：其他英雄', 'NO SKILLS': '技能封锁', 'LEFT IS RIGHT': '左右颠倒', 'ASLEEP': '睡着了', 'ANSWERED': '已有答案' });
  // their names: the same in Spanish; without an entry a line such as "JUN  -  Water-Bearer of the Long Stair" would stay English as a whole
  const NAMES = { Jun: '浚', Ying: '影', Mu: '穆', Ten: '腾', Shizu: '静', Aster: '阿斯特', Vector: '维克托', Sala: '萨拉', Wick: '威克', Glitch: '格利奇', Hither: '希瑟', Yon: '约恩', Audra: '奥德拉', Rowan: '罗文', Gilda: '吉尔达', Somni: '索姆尼', Hugo: '雨果', Motley: '莫特利' }, same = {}; for (const k in NAMES) same[k] = k; N.tr('es', same); N.tr('zh', NAMES); N.tr('es', { ' Mu': ' Mu', 'Mu ': 'Mu ' }); N.tr('zh', { ' Mu': ' 穆', 'Mu ': '穆 ', 'BOT MU': '电脑 穆', 'DUMMY MU': '木桩 穆', 'MU WINS!': '穆 获胜!' });   // (a piece of a line must have three characters to be looked up: with its space, his name has them)
  // sheets a hero paints for itself (a giant's body), after everybody else's are made
  const runSheets = () => TH.sheets.forEach(f => { try { f(); } catch (e) { console.error('thorn sheet', e); } });
  const _init = art.init; art.init = function () { const r = _init.apply(this, arguments); runSheets(); return r; };
  TH.sheet = f => { TH.sheets.push(f); if (art.sheets && art.sheets.kael) f(); };

  // ================= colours and matter =================
  const hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }, hx = a => '#' + a.map(v => ('0' + R(max(0, min(255, v))).toString(16)).slice(-2)).join('');
  const mix = TH.mix = (a, b, t) => { const p = hex(a), q = hex(b); return hx(p.map((v, i) => lerp(v, q[i], t))); };
  // a colour darker (k < 1: it leans to blue) or lighter (k > 1: it leans to warm white)
  const tone = TH.tone = (c, k) => (k < 1 ? hx(hex(c).map((v, i) => v * k + (i === 2 ? 14 : i === 0 ? 4 : 2) * (1 - k))) : mix(c, '#fffaf0', min(1, k - 1)));
  const MATS = new Map();
  // what a thing is made of, from one colour: kind (js/sculpt.js: plain fur skin scale stone metal ice wood bone cloth glass glow)
  const mat = TH.mat = (kind, c, o) => { const k = kind + c + JSON.stringify(o || 0); let m = MATS.get(k); if (!m) { m = Object.assign({ kind, len: 4, amp: 1, ramp: kind === 'glow' ? [tone(c, 0.35), tone(c, 0.7), c, tone(c, 1.35), tone(c, 1.7), '#ffffff'] : [tone(c, 0.14), tone(c, 0.34), tone(c, 0.58), tone(c, 0.82), tone(c, 1.06), tone(c, 1.34), tone(c, 1.7)] }, o); MATS.set(k, m); } return m; };

  // ================= pictures made once =================
  const PIC = new Map(), HOLD = 4 << 20; let held = 0, swept = 0;   // at most about 16 MB of them: above that, those not drawn for ten seconds are dropped (and made again when needed)
  const sweep = now => { swept = now; PIC.forEach((c, k) => { if (now - c.thUse > 600 || c.thUse > now) { held -= c.width * c.height; PIC.delete(k); } }); };
  TH.picHeld = () => held;
  // pic(key, w, h, draw(c), { outline }): drawn with (0, 0) in its middle, every pixel solid or empty, one dark line round it
  const pic = TH.pic = (key, w, h, draw, o) => { let c = PIC.get(key); if (!c) { c = document.createElement('canvas'); c.width = w; c.height = h; SW.pix.sprite(c.getContext('2d'), floor(w / 2), floor(h / 2), w, h, draw, Object.assign({ keepThin: true, outline: '#0a0a12' }, o)); PIC.set(key, c); held += w * h; if (held > HOLD && (SW.frame - swept > 120 || SW.frame < swept)) { c.thUse = SW.frame; sweep(SW.frame); } } c.thUse = SW.frame; return c; };
  // put(ctx, picture, x, y, d, { a alpha, r turn, s size, sy }): its middle at (x, y), facing d
  const put = TH.put = (ctx, c, x, y, d, o) => {
    o = o || {}; const a0 = ctx.globalAlpha; if (o.a !== undefined) ctx.globalAlpha = a0 * c1(o.a); const w = floor(c.width / 2), h = floor(c.height / 2);
    if (!(d < 0) && !o.r && (o.s === undefined || o.s === 1) && o.sy === undefined) ctx.drawImage(c, R(x) - w, R(y) - h);
    else { ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(R(x), R(y)); if (d < 0) ctx.scale(-1, 1); if (o.r) ctx.rotate(o.r); const s = o.s === undefined ? 1 : o.s; ctx.scale(s, o.sy === undefined ? s : o.sy); ctx.drawImage(c, -w, -h); ctx.restore(); }
    ctx.globalAlpha = a0;
  };
  // sculptures: sc(key, w, h, ox, oy, build(S)) -> picture kept by js/sculpt.js, (ox, oy) its anchor; blit draws it with the anchor at (x, y)
  const S = () => SW.sculpt, sc = TH.sc = (key, w, h, ox, oy, fn, o) => S().get('TH' + key, w, h, ox, oy, () => fn(S()), o);
  const blit = TH.blit = (ctx, c, x, y, d, a, sx, sy) => S().blit(ctx, c, x, y, d || 1, a, sx, sy);
  // a turning thing: n pictures of one turn
  TH.turn = (key, n, w, h, a, draw, o) => { const i = ((R(a / (PI * 2) * n) % n) + n) % n; return pic(key + '@' + i, w, h, c => { c.rotate(i / n * PI * 2); draw(c); }, o); };

  // ================= strokes =================
  const rect = (ctx, c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(R(x), R(y), R(w), R(h)); };
  TH.rect = rect;
  // dots along a line, w wide; cols from the outside in; o { gap, from, to (0-1), taper }
  const line = TH.line = (ctx, x0, y0, x1, y1, w, cols, o) => {
    o = o || {}; const L = hyp(x1 - x0, y1 - y0), n = max(1, R(L)), a = o.from || 0, b = o.to === undefined ? 1 : o.to;
    (typeof cols === 'string' ? [cols] : cols).forEach((c, k, all) => { const ww = w * (1 - k / all.length); ctx.fillStyle = c; for (let i = floor(n * a); i <= n * b; i++) { if (o.gap && i % o.gap >= o.gap / 2) continue; const u = i / n, q = max(1, R(o.taper ? ww * (o.taper < 0 ? u : 1 - u) : ww)); ctx.fillRect(R(lerp(x0, x1, u) - q / 2), R(lerp(y0, y1, u) - q / 2), q, q); } });
  };
  // a beam of light: dark edge, colour, white heart, its width trembling with t
  TH.beam = (ctx, x0, y0, x1, y1, w, cols, t) => { const f = 1 + 0.18 * sin((t || 0) * 2.1); line(ctx, x0, y0, x1, y1, w * f, cols); const n = 5, dx = x1 - x0, dy = y1 - y0, L = hyp(dx, dy) || 1; for (let i = 0; i < n; i++) { const u = (h2(i, 7) + (t || 0) * 0.09) % 1, s = (h2(i, 3) - 0.5) * w * 1.9; rect(ctx, cols[cols.length - 1], x0 + dx * u - dy / L * s, y0 + dy * u + dx / L * s, 2, 1); } };
  // a stroke bent round (cx, cy): from angle a0 to a1, r away, w thick in its middle; cols from the outside in. d mirrors it
  TH.arc = (ctx, cx, cy, r, a0, a1, w, cols, d, sq) => { const n = max(4, R(abs(a1 - a0) * r / 1.6)); cols.forEach((c, k) => { ctx.fillStyle = c; const ww = w * (1 - k / cols.length); for (let i = 0; i <= n; i++) { const u = i / n, a = lerp(a0, a1, u), q = max(1, R(ww * sin(PI * min(1, u * 1.15)))); if (u > 0.985 && k) continue; ctx.fillRect(R(cx + cos(a) * r * (d || 1) - q / 2), R(cy + sin(a) * r * (sq || 1) - q / 2), q, q); } }); };
  // an oval ring of dots; from, to: how much of it (0-1); sk leaves out every sk-th
  TH.oval = (ctx, x, y, rx, ry, c, w, o) => { o = o || {}; const n = max(8, R((rx + ry) * 3.4)); ctx.fillStyle = c; for (let i = 0; i < n; i++) { const u = i / n; if (o.to !== undefined && u > o.to) break; if (o.sk && i % o.sk >= o.sk / 2) continue; const a = u * PI * 2 + (o.a || 0); if (o.half && (sin(a) > 0) !== (o.half > 0)) continue; ctx.fillRect(R(x + cos(a) * rx - w / 2), R(y + sin(a) * ry - w / 2), w, w); } };
  // a jagged star of n points, turned by a
  TH.star = (ctx, x, y, r0, r1, n, a, c) => { ctx.fillStyle = c; ctx.beginPath(); for (let i = 0; i < n * 2; i++) { const r = i % 2 ? r0 : r1 * (0.7 + 0.3 * h2(i, n)), q = (a || 0) + i * PI / n; ctx[i ? 'lineTo' : 'moveTo'](R(x + cos(q) * r), R(y + sin(q) * r)); } ctx.closePath(); ctx.fill(); };
  // round puffs of smoke or dust: k 0-1 its age. o { n, r, rise, seed, flat }
  TH.puffs = (ctx, x, y, r, k, cols, o) => { o = o || {}; const n = o.n || 8, a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * (1 - ease((k - 0.35) / 0.65)); for (let p = 0; p < cols.length; p++) for (let i = 0; i < n; i++) { const a = i / n * PI * 2 + (o.seed || 0), q = r * (0.35 + 0.65 * out(k * 1.6)) * (0.7 + 0.3 * h2(i, 5)), s = max(1, R((r * 0.24 + h2(i, 9) * r * 0.12) * (1 - k * 0.4) - p * 1.4)); art.disc(ctx, cols[p], R(x + cos(a) * q - p), R(y + sin(a) * q * (o.flat || 0.7) - k * (o.rise || 8) - p), s); } ctx.globalAlpha = a0; };
  // cracks running out over the floor from (x, y): k 0-1 how far
  TH.cracks = (ctx, x, y, len, k, c, c2) => { for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, L = len * (0.5 + h2(i, 11) * 0.5) * k; let px = x, py = y; for (let j = 0; j < 6; j++) { const nx = x + s * L * (j + 1) / 6, ny = y - 1 + R((h2(i * 7 + j, 3) - 0.5) * 4) - (i > 3 ? 1 : 0); line(ctx, px, py, nx, ny, 1, c2 && j < 3 ? c2 : c); px = nx; py = ny; } } };
  // lines of speed behind something running in direction d
  TH.rush = (ctx, x, y, d, t, n, c, o) => { o = o || {}; ctx.fillStyle = c; for (let i = 0; i < n; i++) { const k = (h2(i, 5) + t * 0.09 * (0.7 + h2(i, 8))) % 1, l = (o.len || 26) * (0.4 + h2(i, 13) * 0.8) * (1 - k), yy = y - h2(i, 11) * (o.h || 32); ctx.fillRect(R(x - d * (8 + k * (o.far || 44)) - (d > 0 ? l : 0)), R(yy), R(l), 1); } };
  // a limb, a rope, a hose along points [[x, y], ...]: r0 -> r1 thick, carved from matter m
  const N16 = 16, dirOf = a => ((R(a / (PI * 2) * N16) % N16) + N16) % N16; let mid = 0;
  const seg = (m, r2, i, k, e) => { const r = r2 / 2, w = r * 5 + 8; if (!m._id) m._id = ++mid; return sc(['seg', m._id, r2, i, k, e].join(), w, w, w / 2, w / 2, q => { q.rotate(i / N16 * PI * 2); q.group(m, { sm: 0, sd: 3 + k * 9, cast: false, lines: false }, () => q.cap(-0.9 * r, 0, r, 0.9 * r, 0, r)); }, { edge: e ? undefined : false }); };
  TH.limb = (ctx, pts, r0, r1, m, a) => { let L = 0; const Q = [0]; for (let i = 1; i < pts.length; i++) { L += hyp(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); Q.push(L); } if (L < 1) return; const B = []; let i = 1; for (let d = 0; d <= L;) { while (i < pts.length - 1 && Q[i] < d) i++; const u = c1((d - Q[i - 1]) / max(0.01, Q[i] - Q[i - 1])), p = pts[i - 1], q = pts[i], r = lerp(r0, r1, d / L); B.push([lerp(p[0], q[0], u), lerp(p[1], q[1], u), atan(q[1] - p[1], q[0] - p[0]), max(1, R(r * 2))]); d += max(1.4, r * 0.95); } for (let e = 1; e >= 0; e--) B.forEach((q, j) => blit(ctx, seg(m, q[3], dirOf(q[2]), (j >> 1) % 3, e), q[0], q[1], 1, a)); };
  TH.bez = (a, b, c, d, n) => { const L = []; for (let i = 0; i <= n; i++) { const t = i / n, s = 1 - t; L.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0], s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]]); } return L; };
  // the outline of an emblem for the skill marks: 'x,y x,y ...'
  TH.po = s => s.split(' ').map(q => q.split(',').map(Number));
  TH.di = (r, x, y, ry) => { const p = []; for (let i = 0; i < 18; i++) p.push([(x || 0) + cos(i * PI / 9) * r, (y || 0) + sin(i * PI / 9) * (ry || r)]); return p; };

  // ================= things in the air for a while =================
  // show(z, x, y, life, draw(ctx, sx, sy, t, v), o): o.on a body to stay with, o.tick(v, g, z), o.hz where and when it will hurt (bots read it)
  const show = TH.show = (z, x, y, life, draw, o) => {
    o = o || {}; const v = new N.Vis(x, y, life, TH.guard(draw), o.on || o.tick ? (q, g, zz) => { if (o.on) { q.x = o.on.x; q.y = o.on.y; } if (o.tick) o.tick(q, g, zz); } : null);
    if (o.hz) v.hz = o.hz; else if (!o.hurts) v.calm = true; if (o.while) { const u = v.tick; v.tick = (q, g, zz) => { if (!o.while(q)) { q.gone = true; return; } if (u) u(q, g, zz); }; } z.shots.push(v); return v;
  };
  const wrong = new Set(); TH.guard = fn => fn && function (ctx) { if (!TH.on) return; ctx.save(); try { return fn.apply(this, arguments); } catch (e) { const k = String(e); if (!wrong.has(k)) { wrong.add(k); console.error('thorn drawing', e); } } finally { ctx.restore(); } };
  const later = TH.later = (z, n, fn) => z.shots.push(new N.Later(n, fn));
  // a hit seen: a white flash, a star in the hero's colours, a ring, chips. o { r size, n chips, cols [dark, main, light], chip 'bit'|'line', up }
  TH.burst = (z, x, y, o) => {
    const r = o.r || 18, c = o.cols, n = o.n === undefined ? 9 : o.n, sd = o.seed === undefined ? R(x * 7 + y) : o.seed, life = o.life || 18;
    return show(z, x, y, life, (ctx, sx, sy, t) => {
      const k = t / life; if (t < 3) { TH.star(ctx, sx, sy, r * 0.5, r * 1.25, 8, sd, c[0]); TH.star(ctx, sx, sy, r * 0.36, r, 8, sd, '#ffffff'); } else if (t < 7) { TH.star(ctx, sx, sy, r * 0.3, r * 1.3, 8, sd + 0.2, c[1]); TH.star(ctx, sx, sy, r * 0.18, r * 0.95, 8, sd + 0.2, c[2]); }
      if (k < 0.75) { const q = r * (0.7 + out(k * 1.5) * 1.1), a = ctx.globalAlpha; ctx.globalAlpha = a * (1 - k); TH.oval(ctx, sx, sy, q, q * (o.flat || 0.86), c[1], 2, { sk: k > 0.35 ? 5 : 0 }); TH.oval(ctx, sx, sy, q - 2, (q - 2) * (o.flat || 0.86), c[2], 1); ctx.globalAlpha = a; }
      for (let i = 0; i < n; i++) { const a = h2(i, sd) * PI * 2, v = r * (0.8 + h2(i, sd + 3) * 1.5), q = out(k), px = sx + cos(a) * v * q, py = sy + sin(a) * v * q * 0.8 + k * k * 18 - (o.up || 0) * q, s = k < 0.6 ? 2 : 1; if (k > 0.55 + h2(i, 5) * 0.45) continue; if (o.chip === 'line') line(ctx, px, py, px - cos(a) * 6 * (1 - k), py - sin(a) * 6 * (1 - k), 1, c[1 + (i & 1)]); else { rect(ctx, c[0], px - 1, py - 1, s + 2, s + 2); rect(ctx, c[1 + (i & 1)], px, py, s, s); } }
    });
  };
  // the same damage along a line, once for each foe on it. atk as for N.hit
  TH.hitLine = (x0, y0, x1, y1, w, dmg, atk) => { const L = hyp(x1 - x0, y1 - y0), n = max(1, Math.ceil(L / (w * 0.8))), hs = (atk && atk.hitSet) || new Set(), o = Object.assign({ srcX: x0 }, atk, { hitSet: hs }); let r = false; for (let i = 0; i <= n; i++) { if (N.hit(lerp(x0, x1, i / n) - w / 2, lerp(y0, y1, i / n) - w / 2, w, w, dmg, o)) r = true; } return r; };
  // the angle (as if facing right) from (ox, oy) beside the hero to the chest of the nearest foe ahead, kept between lo and hi
  TH.aim = (p, z, ox, oy, lo, hi, far) => { const e = N.ahead(p, z, far || 320) || null; if (!e) return p.onGround ? c1(0) : hi * 0.7; const a = atan(e.y - e.h * 0.55 - (p.y + oy), max(8, (e.x - (p.x + p.face * ox)) * p.face)); return max(lo, min(hi, a)); };
  TH.near = (p, z, r) => N.ahead(p, z, r) || N.nearest(z, p.x, p.y - 16, r);

  // ================= what a fighter can be put into =================
  // n frames; e: the foe as a hit gives it, or a fighter. They do nothing to somebody in the middle of an ultimate.
  const state = (key, word, col) => (e, n) => { const f = asF(e); if (!f || !f.p || f.p.dead || f.p.state === 'ult') return false; if (!(f[key] > 0) && word) fx.text(f.p.x, f.p.y - 58, word, col); f[key] = max(f[key] || 0, n); return true; };
  TH.swap = state('thSwap', 'LEFT IS RIGHT', '#d58cff'); TH.mute = state('thMute', 'NO SKILLS', '#ff9ae0'); TH.slow = state('thSlow');
  const slp = state('thSleep', 'ASLEEP', '#b0a0ff'); TH.sleep = (e, n) => { const f = asF(e); if (!slp(e, n)) return false; const p = f.p; p.enter('hurt'); p.hurtLen = n; p.atk = null; p.castFn = null; p.vx = 0; f.stunT = max(f.stunT || 0, n); return true; };
  const wake = f => { f.thSleep = 0; f.stunT = 0; };
  const _sp = P.speed; P.speed = function () { const f = inVs() ? fOf(this) : null; return _sp.call(this) * (f && f.thSlow > 0 ? 0.5 : 1); };
  // js/thorn/thorn-late.js calls these two around each fighter's frame: the keys as they are felt, and the clocks
  TH.keys = f => {
    const n = I.now; if (f.thSwap > 0) { const l = n.left, r = n.right; if (r) n.left = true; else delete n.left; if (l) n.right = true; else delete n.right; }
    if (f.thMute > 0) { let any = false; ['skill', 'special', 'awaken'].forEach(k => { if (n[k]) { any = true; delete n[k]; } I.lastHit[k] = -99; }); if (any && !(f.thDeny > 0)) { f.thDeny = 24; sfx('deny'); } }
  };
  TH.clocks = f => { ['thSwap', 'thMute', 'thSlow', 'thSleep', 'thDeny', 'thRead'].forEach(k => { if (f[k] > 0) f[k]--; }); if (f.p.dead) ['thSwap', 'thMute', 'thSlow', 'thSleep', 'thRead'].forEach(k => { f[k] = 0; }); };

  // ================= the counter stance =================
  // o: { n frames, pose, tick(t, p, z), answer(p, z, foe, atk) three frames after a blow was caught, miss(p, z) when none came, safe }
  TH.stance = function (p, z, o) {
    const s = { live: true, o }; p.thSt = s;
    z.shots.push(new N.Drive(p, o.n || 26, (t, q, zz, g) => { if (!s.live) return false; p.vx *= 0.6; p.pose = o.pose || ['guard', 0]; if (o.tick) o.tick(t, p, zz, g); }, (q, zz) => { if (p.thSt === s) p.thSt = null; if (s.live) { s.live = false; if (o.miss) o.miss(p, zz); } }));
    return s;
  };
  const _th = P.takeHit; P.takeHit = function (atk, g) {
    const s = this.thSt, f = inVs() ? fOf(this) : null;
    if (s && s.live && f && !this.dead && atk && !atk.unblockable && !(this.iframes > 0)) {
      s.live = false; this.thSt = null; this.iframes = max(this.iframes, s.o.safe || 22); G.hitstop = max(G.hitstop, 5); sfx('perfect'); const z = G.zone, a = foe(this); if (a) this.face = a.p.x >= this.x ? 1 : -1;
      later(z, 3, (gg, zz) => { if (!this.dead) s.o.answer(this, zz, zz.ents[0], atk); }); return 'none';
    }
    if (f && f.thSleep > 0 && atk) { atk = Object.assign({}, atk, { dmg: R(atk.dmg * 2) }); wake(f); fx.text(this.x, this.y - 58, 'x2', '#ffffff'); }
    return _th.call(this, atk, g);
  };

  // ================= a fighter in another matter =================
  // TH.snap(p): the frame that is drawn of him right now. TH.stamp(ctx, snap, x, y, how, o): that frame again, feet at (x, y);
  // how = '#colour' (flat) or [dark, ..., light] (his own light and shade in those colours: a gold statue, a ghost, a steel man).
  // o { a alpha, sx, sy, rot, d facing, k 0-1 only this much of him, from the feet up, edge colour of that line }
  // TH.coat(p, n, ramp, { grow, edge }): for n frames he is drawn in it; grow: it climbs from his feet in so many frames
  let cap = null; const _fr = art.frame; art.frame = function (s, f, w) { if (cap && s && s.fw) { cap.s = s; cap.f = f; } return _fr.apply(this, arguments); };
  const COATS = new Map(), sid = new WeakMap(); let nid = 0;
  const coated = (s, f, how) => {
    if (!sid.has(s)) sid.set(s, ++nid); const k = [sid.get(s), f, how].join(), o = COATS.get(k); if (o) return o;
    const c = document.createElement('canvas'); c.width = s.fw; c.height = s.fh; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(_fr.call(art, s, f, false), (f % s.cols) * s.fw, floor(f / s.cols) * s.fh, s.fw, s.fh, 0, 0, s.fw, s.fh);
    const im = x.getImageData(0, 0, c.width, c.height), d = im.data, L = (typeof how === 'string' ? [how] : how).map(hex), n = L.length; for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const l = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255, q = L[n === 1 ? 0 : min(n - 1, floor(Math.pow(l, 0.72) * n * 1.08))]; d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; }
    x.putImageData(im, 0, 0); if (COATS.size > 140) COATS.delete(COATS.keys().next().value); COATS.set(k, c); return c;
  };
  TH.snap = p => (p && p.thFrame ? { s: p.thFrame.s, f: p.thFrame.f, d: p.face } : null);
  TH.stamp = (ctx, q, x, y, how, o) => {
    if (!q || !q.s) return; o = o || {}; const s = q.s, c = how ? coated(s, q.f, how) : null, k = o.k === undefined ? 1 : c1(o.k); if (k <= 0) return; ctx.save(); ctx.imageSmoothingEnabled = false; if (o.a !== undefined) ctx.globalAlpha *= c1(o.a); ctx.translate(R(x), R(y)); if (o.rot) ctx.rotate(o.rot); ctx.scale((o.d || q.d) * (o.sx || 1), o.sy || 1);
    const top = k < 1 ? R(s.oy - (s.oy - 8) * k) : 0; if (c) ctx.drawImage(c, 0, top, s.fw, s.fh - top, -s.ox, top - s.oy, s.fw, s.fh - top); else ctx.drawImage(_fr.call(art, s, q.f, false), (q.f % s.cols) * s.fw, floor(q.f / s.cols) * s.fh + top, s.fw, s.fh - top, -s.ox, top - s.oy, s.fw, s.fh - top);
    if (k < 1 && o.edge) ctx.drawImage(coated(s, q.f, o.edge), 0, top, s.fw, 2, -s.ox, top - s.oy, s.fw, 2); ctx.restore();
  };
  TH.coat = (p, n, ramp, o) => { p.thCoat = ramp ? Object.assign({ n, t: 0, ramp }, o) : null; };

  // ================= what is drawn with a fighter =================
  const ICON = {
    swap(ctx, x, y, t) { const o = t % 16 < 8 ? 1 : 0; [[-1, '#d58cff', 0], [1, '#f0d8ff', 5]].forEach(([d, c, dy]) => { const X = x + d * o; rect(ctx, '#14061c', X - 7, y + dy - 1, 14, 4); rect(ctx, c, X - 6, y + dy, 12, 2); for (let i = 0; i < 3; i++) rect(ctx, c, X + d * (6 - i) - (d < 0 ? 0 : 1), y + dy - i, 1, 2 + i * 2); }); },
    mute(ctx, x, y, t) { rect(ctx, '#1c0616', x - 6, y - 2, 12, 9); rect(ctx, '#f4ecff', x - 5, y - 1, 10, 7); rect(ctx, '#7a2a8a', x - 3, y + 1, 2, 2); rect(ctx, '#7a2a8a', x + 1, y + 1, 2, 2); rect(ctx, '#7a2a8a', x - 3, y + 4, 6, 1); if (t % 12 < 6) { rect(ctx, '#ff9ae0', x - 9, y, 1, 2); rect(ctx, '#ff9ae0', x + 8, y, 1, 2); } },
    sleep(ctx, x, y, t) { for (let i = 0; i < 3; i++) { const k = ((t * 0.02 + i / 3) % 1), s = 2 + i, X = R(x + 4 + k * 10 + sin(k * 7 + i) * 2), Y = R(y + 4 - k * 20), a = ctx.globalAlpha; ctx.globalAlpha = a * (1 - k); for (const [q, c] of [[1, '#120c2a'], [0, '#d0c4ff']]) { ctx.fillStyle = c; ctx.fillRect(X + q, Y + q, s + 2, 1); for (let j = 1; j <= s; j++) ctx.fillRect(X + q + s + 1 - j, Y + q + j, 1, 1); ctx.fillRect(X + q, Y + q + s + 1, s + 2, 1); } ctx.globalAlpha = a; } },
    slow(ctx, x, y, t) { const k = (t % 30) / 30; for (let i = 0; i < 3; i++) { const q = (k + i / 3) % 1; rect(ctx, '#1a3a2a', x - 6 + i * 5, y + q * 10 - 1, 4, 5); rect(ctx, '#9affc0', x - 5 + i * 5, y + q * 10, 2, 3); } }
  };
  TH.ICON = ICON;
  const _pd = P.draw; P.draw = function (ctx, cam, g) {
    if (!TH.on) return _pd.apply(this, arguments);
    const id = g && g.state && g.state.hero, d = id && TH.DRAW[id], sx = R(this.x - cam.x), sy = R(this.y - cam.y);
    const own = d && inVs() ? fOf(this) : null, h = own && own.shots.find(s => s && s.isHold && !s.gone); if (h && h.d.pose) { const q = h.d.pose(h.t, h); this.pose = q; this.face = h.dir * (q[2] || 1); }   // a throw with its own poses: pose(t) -> [anim, frame, -1 = turned round]
    if (d && d.before && !this.dead) TH.guard(d.before)(ctx, this, sx, sy, g);
    const gone = this.thHide > 0 || (d && d.skip && d.skip(this, g)), C = this.thCoat; let r; if (!gone) { cap = {}; try { r = _pd.apply(this, arguments); } finally { if (cap.s) this.thFrame = cap; const seen = cap.s; cap = null; if (C && C.n > 0 && seen && !this.dead) TH.guard(TH.stamp)(ctx, TH.snap(this), sx, sy, C.ramp, { k: C.grow ? C.t / C.grow : 1, edge: C.edge }); } }
    if (d && d.after && !this.dead) TH.guard(d.after)(ctx, this, sx, sy, g);
    const f = inVs() ? fOf(this) : null;
    if (f && !this.dead) { const on = [['thSwap', 'swap'], ['thMute', 'mute'], ['thSleep', 'sleep'], ['thSlow', 'slow']].filter(q => f[q[0]] > 0); on.forEach((q, i) => { ctx.save(); if (f[q[0]] < 30) ctx.globalAlpha = f[q[0]] / 30; ICON[q[1]](ctx, sx + (i - (on.length - 1) / 2) * 16, sy - 58, f[q[0]]); ctx.restore(); }); }
    return r;
  };
  const _pu = P.update; P.update = function (g, z) { if (this.thHide > 0) this.thHide--; const C = this.thCoat; if (C) { C.t++; if (--C.n <= 0) this.thCoat = null; } return _pu.apply(this, arguments); };

  // ================= hero select: the second page =================
  // the eighteen stand at the end of D.heroOrder; the first page is drawn by the old code from a list without them
  const COLS = 9, CWD = 51, PX0 = 10, CHT = 99, C13 = 13;
  const FACE = { ying: 20, shizu: 14, sala: 34, glitch: 16, hither: 22, motley: 36 };   // where in the picture the face is, if not in the middle
  const count = () => { let n = 0; for (let i = D.heroOrder.length - 1; i >= 0 && HR[D.heroOrder[i]] && HR[D.heroOrder[i]].thorn; i--) n++; return n; };
  const trimmed = (m, fn) => { const a = D.heroOrder, cut = a.splice(a.length - m, m); try { return fn(); } finally { cut.forEach(id => a.push(id)); } };
  const turnTo = i => { const n = D.heroOrder.length, m = count(), b = n - m; return i < b ? b + min(m - 1, floor((i % C13) * COLS / C13)) : min(b - 1, floor(((i - b) % COLS) * C13 / COLS)); };
  const _gm = ui.gridMove; ui.gridMove = function (i, l, r, u, d) {
    const n = D.heroOrder.length, m = count(), b = n - m; if (!m) return _gm.apply(this, arguments);
    if (l) i = (i + n - 1) % n; if (r) i = (i + 1) % n; if (!u && !d) return i;
    const rows1 = Math.ceil(b / C13), rows2 = Math.ceil(m / COLS);
    if (i < b) { const row = floor(i / C13), c = i % C13; if (d) return row < rows1 - 1 ? min(b - 1, i + C13) : b + min(m - 1, floor(c * COLS / C13)); return row > 0 ? i - C13 : min(n - 1, b + (rows2 - 1) * COLS + floor(c * COLS / C13)); }
    const j = i - b, row = floor(j / COLS), c = j % COLS, back = floor((c + 0.5) * C13 / COLS);
    if (d) return row < rows2 - 1 ? min(n - 1, i + COLS) : back; return row > 0 ? i - COLS : min(b - 1, (rows1 - 1) * C13 + back);
  };
  function page2(ctx, o, b) {
    const bg = art.bg.title, locked = SW.lockedVs || (() => false);
    if (bg) ctx.drawImage(bg, 0, 0); ctx.globalAlpha = 0.86; rect(ctx, '#08050c', 0, 0, W, H); ctx.globalAlpha = 1;
    text(ctx, o.title, W / 2, 7, '#ffffff', { align: 'center', scale: 2 });
    for (let i = b; i < D.heroOrder.length; i++) {
      const id = D.heroOrder[i], h = HR[id], j = i - b, x = PX0 + (j % COLS) * CWD, y = 28 + floor(j / COLS) * (CHT + 2), open = o.open(id) && !locked(id), img = art.bg['hero_' + id], w = CWD - 2;
      const who = o.cursors.map((c, k) => (c === i ? k : -1)).filter(k => k >= 0), on = who.length > 0;
      ui.panel(ctx, x, y, w, CHT, on ? o.colors[who[0]] : '#3a3d55', 0.85);
      ctx.save(); ctx.beginPath(); ctx.rect(x + 1, y + 1, w - 2, CHT - 2); ctx.clip(); ctx.globalAlpha = open ? (on ? 1 : 0.62) : 0.17;
      if (img) ctx.drawImage(img, FACE[id] === undefined ? 24 : FACE[id], 6, w - 2, CHT - 2, x + 1, y + 1, w - 2, CHT - 2);
      else { rect(ctx, art.shade(h.color, 0.22), x + 1, y + 1, w - 2, CHT - 2); ctx.translate(x + w / 2, y + CHT - 18); ctx.scale(1.6, 1.6); art.draw(ctx, h.sheet, on ? 'run' : 'idle', on ? floor(SW.frame / 5) % 8 : floor(SW.frame / 28) % 2, 0, 0, false); }
      ctx.restore(); ctx.globalAlpha = 0.8; rect(ctx, '#05060c', x + 1, y + CHT - 11, w - 2, 10); ctx.globalAlpha = 1;
      // a locked card says LOCKED, or shows a padlock when the translated word is wider than the card (Spanish BLOQUEADO)
      if (open || SW.textW('LOCKED') <= w - 2) text(ctx, open ? h.name.toUpperCase() : 'LOCKED', x + w / 2, y + CHT - 9, open ? (on ? h.color : '#c8ccd8') : '#ff5a5a', { align: 'center' });
      else { const px = floor(x + w / 2) - 3, py = y + CHT - 10; rect(ctx, '#ff5a5a', px + 1, py, 5, 1); rect(ctx, '#ff5a5a', px + 1, py, 1, 4); rect(ctx, '#ff5a5a', px + 5, py, 1, 4); rect(ctx, '#ff5a5a', px, py + 4, 7, 5); rect(ctx, '#05060c', px + 3, py + 5, 1, 2); }
      rect(ctx, '#05060c', x + w - 11, y + 2, 9, 7); [0, 3, 6].forEach((q, k) => { rect(ctx, h.color, x + w - 10 + q, y + (k === 1 ? 3 : 4), 1, k === 1 ? 5 : 4); }); rect(ctx, h.color, x + w - 10, y + 7, 7, 1);   // a small crown of thorns
      who.forEach(k => { if (o.tags[k]) { ui.panel(ctx, x + 2, y + 2 + k * 12, 22, 11, o.colors[k], 0.9); text(ctx, o.tags[k], x + 13, y + 4 + k * 12, '#ffffff', { align: 'center' }); } });
    }
  }
  const _grid = ui.heroGrid; ui.heroGrid = function (ctx, o) {
    const m = count(); if (!m) return _grid.apply(this, arguments);
    const b = D.heroOrder.length - m, act = G.scene === 'vs' && V.pick && V.pick[V.step] !== undefined ? V.pick[V.step] : o.cursors[o.cursors.length - 1], two = act >= b;
    if (two) page2(ctx, o, b); else trimmed(m, () => _grid.call(this, ctx, Object.assign({}, o, { cursors: o.cursors.map(c => (c >= b ? -1 : c)) })));
    text(ctx, two ? 'L: OTHER HEROES' : 'L: THE THORN KING', W - 10, 19, two ? '#c8ccd8' : '#ff8a7a', { align: 'right' });
  };
  // L turns the page (not while the unlock code is being typed)
  let codeT = -9; const _dc = ui.drawCode; if (_dc) ui.drawCode = function () { codeT = SW.frame; return _dc.apply(this, arguments); };
  const _vu = V.update; V.update = function () {
    if (V.f) for (const f of V.f) if (f && !f.thSeen && HR[f.hero]) { f.thSeen = true; if (HR[f.hero].thorn) void art.bg['ult_' + f.hero]; }   // from the entrance on, so that it is there when the ultimate needs it
    if (V.phase === 'pick' && count() && SW.frame - codeT > 3 && I.hit('dash') && V.pick) { V.pick[V.step] = turnTo(V.pick[V.step]); sfx('move'); }
    return _vu.apply(this, arguments);
  };
})();
