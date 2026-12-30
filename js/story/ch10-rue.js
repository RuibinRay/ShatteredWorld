'use strict';
// Shattered Worlds - chapter 10, what is played besides the duel and the cage (the user, 2026-12-29: "Build chapter 10"; the
// plan: something to do in the middle of the long proof scene, a longer chase after Rue, who changes faces in a crowd, and a
// short sneak through the Air Gardens as Rue on her way to the mist wheel).
//   SW.ch10.sneak(done)  THE AIR GARDENS, PAST MIDNIGHT. Somebody (nobody says who) walks through the gardens. The watchers
//                        look at the face and at nothing else: a gardener lets a gardener by, a guard a guard. U changes the
//                        face, in the dark only. Seen: back to the last dark place. At the end the last face goes on, and it
//                        is the champion's. It stops before the wheel: what she does there is the film's.
//   SW.ch10.song(done)   THE ANTHEM'S LAST LINE, for Nyra: W, J, S as the notes reach him, and the last one up, W held.
//                        Badly sung is sung too: once more if hardly a note was hit, and then it is good enough.
//   { kind: 'runs' }     before the run for the cage (js/story/boss-isolde.js) she is one of the night shift, three times:
//                        her feet make no sound; her feet make no sound, and they all have one face; her last note goes down.
//                        J takes hold of somebody. The wrong one goes off, so every mistake makes it easier.
//   Esc pauses the first two and lets them be skipped. The kid who did not blink is a job inside the film (E10.who).
// Loaded after js/story/boss-isolde.js, js/story/hero-part.js and js/story/ch07-train.js (SW.partKit), before ch10.js.
(function () {
  const SW = window.SW, MV = window.MV, C = SW.ch2, X3 = SW.ch3, X4 = SW.ch4, X6 = SW.ch6, X10 = SW.ch10, T = SW.tale, G = SW.game, art = SW.art, fx = SW.fx, I = SW.input, K = SW.partKit;
  if (!K || !C || !X3 || !X4 || !X6 || !X10 || !T || !T.KINDS.runs || !MV || !MV.ep10) return;
  const E10 = MV.ep10, W = 480, L = SW.yard.W, R = art.rect, GOLD = '#ffe27a', VIO = '#b48cff', clamp = SW.clamp, { txt, sfx, common, say, over, banner, cue } = K;

  // ================= the Air Gardens =================
  // where the lamps are, right to left: x, half its width, who stands in it, and how far they walk
  const X0 = 1330, X1 = 872, POSTS = [{ x: 1250, w: 36, kind: 'gardener' }, { x: 1128, w: 30, kind: 'guard', go: 34 }, { x: 1012, w: 28, kind: 'guard' }, { x: 934, w: 30, kind: 'gardener' }];
  const SHEET = { hand: 'ganger', gardener: 'tapcrew', guard: 'guard', champion: 'kael' }, DARK = [1330, 1188, 1064, 973];
  C.SETS.garden = { zone: 'noble', ref: 1100, lo: 640, hi: 1350, tint: ['#2a3a8a', 0.12], build(S, g) {
    S.addDraw(c => { c.fillStyle = 'rgba(8,10,46,0.5)'; c.fillRect(0, 0, 480, 270); }, -60);
    S.props([['sakura', 1310, { h: 104, petals: 12, wind: 0.4, z: -2 }], ['sakura', 1072, { h: 112, petals: 14, z: -2, v: 3 }], ['sakura', 830, { h: 110, petals: 16, z: -2, v: 3 }],
      ['lantern', 1262, { h: 50, col: 'gold' }], ['lantern', 1024, { h: 50, col: 'gold' }], ['lantern', 922, { h: 50, col: 'gold' }], ['banner', 1180, { col: 'sky', sym: 'sky', h: 100, z: -2.5 }], ['banner', 800, { col: 'sky', sym: 'sky', h: 100, z: -2.5 }],
      ['pipe', 1090, { w: 80, h: 18, r: 5, col: 'cream', z: -1.6 }], ['rock', 1200, { w: 18, h: 9, moss: true, z: -0.6 }], ['rock', 966, { w: 14, h: 8, moss: true, z: -0.6 }], ['sign', 1346, { text: '空中花园', col: '#e8dcb0', tc: '#5a4a2a', h: 66, z: -1.6 }]]);
    if (E10.wheel) E10.wheel(S, 600, g); return {}; } };
  X10.sneak = done => {
    const z = G.zone, p = G.player; if (!z || z.id !== 'noble' || !p || p.dead) { done(); return; }
    const st = C.stage(z, 'garden'); X3.clear(z); C.place(st, X0, -1); p.state = 'idle'; p.invuln = 0;
    T.openOv({ kind: 'sneak10', done: () => { p.x = st.X(X1); p.y = st.g; p.vx = p.vy = 0; done(); }, st, p, k: 0, stop: 0, say: null, white: 14, camX: X0 - 80, x: X0, face: -1, who: 'hand', turn: 0, seen: 0, falls: 0, back: 0, end: 0, walk: 0, told: 0, posts: POSTS.map(q => Object.assign({ at: q.x, f: 1, hi: 0 }, q)) });
    K.view(T.ov, 1); SW.audio.music('dread'); p.y = -400;   // (he sleeps; the body in the picture is not his)
    say(T.ov, '?', 'They look at the face. They never look at anything else.', '他们只看脸。别的，从来不看。', 170);
  };
  const lit = o => o.posts.find(q => Math.abs(o.x - q.at) < q.w), next = o => o.posts.filter(q => q.at - q.w < o.x).sort((a, b) => b.at - a.at)[0];
  T.OV.sneak10 = { update(o) {
    if (common(o)) return; o.camX = clamp(o.x - 60, 860, X0 - 60); const st = o.st, help = o.falls > 5 || o.k > 6600;
    o.posts.forEach((q, i) => { if (q.go) { const a = o.k * (o.falls > 1 ? 0.011 : 0.015); q.at = q.x + Math.sin(a) * q.go; q.f = Math.cos(a) > 0 ? 1 : -1; } else q.f = i ? 1 : o.k % 400 < 330 ? 1 : -1; if (q.hi > 0) q.hi--; });
    if (o.turn > 0) o.turn--;
    if (o.end) { o.end++; if (o.end === 40) { o.who = 'champion'; o.turn = 18; sfx('tele'); fx.flash(VIO, 8); fx.ring(st.X(o.x), st.g - 22, VIO, 4, 40, 18); } if (o.end === 60) say(o, '?', 'And now the one they all looked at today.', '现在，换上今天所有人都看着的那一张。', 150); if (o.end > 210) T.closeOv(); return; }
    if (o.back) { if (++o.back === 46) { o.back = 0; o.falls++; o.seen = 0; o.white = 14; const d = DARK.filter(x => x > o.x + 6).sort((a, b) => a - b)[0]; o.x = d === undefined ? X0 : d; o.y = 0; } return; }
    const q = lit(o), dir = (I.held('right') ? 1 : 0) - (I.held('left') ? 1 : 0), x0 = o.x; if (o.turn <= 0) { if (dir) o.face = dir; o.x = clamp(o.x + dir * 0.95, X1 - 4, X0 + 12); } o.moved = o.x !== x0; if (o.moved) o.walk++;
    const caught = () => { if (help) return; o.back = 1; q.hi = 70; q.f = o.x > q.at ? 1 : -1; sfx('back'); fx.flash('#fff2c8', 8); if (q.kind === 'guard') say(o, '!', 'You there! That is not one of ours.', '那边那个！不是我们的人。', 90); else say(o, '!', 'Who are you? You don\'t work here.', '你是谁？你不是这儿的。', 90); };
    if (I.hit('skill') && o.turn <= 0) { o.who = o.who === 'gardener' ? 'guard' : 'gardener'; o.turn = 16; sfx('tele'); fx.ring(st.X(o.x), st.g - 22, VIO, 3, 26, 14); fx.spark(st.X(o.x), st.g - 24, VIO, 8, 1.6); if (q) { caught(); return; } }
    if (q && q.kind !== o.who) { if (++o.seen > 12) caught(); } else { o.seen = Math.max(0, o.seen - 1); if (q && !q.told) { q.told = 1; if (q.kind === 'guard') say(o, '!', q.go ? 'All quiet?' : 'Cold night. Go on.', q.go ? '没事吧？' : '夜里冷。过去吧。', 80); else say(o, '!', o.told++ ? 'Late again, are we?' : 'Watering, at this hour? Go on, then.', o.told > 1 ? '又这么晚？' : '这个钟点还浇水？去吧。', 90); } }
    if (o.x <= X1) { o.end = 1; sfx('perfect'); }
  } };
  function drawSneak(c, o) {
    const st = o.st, cx = Math.round(G.cam.x), g = Math.round(st.g - G.cam.y), X = x => Math.round(st.X(x) - cx);
    o.posts.forEach(q => { const x = X(q.at), top = g - 64, on = q.hi > 0; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.17; c.fillStyle = on ? '#ff6a4a' : q.kind === 'guard' ? '#9ad0ff' : '#ffd98a'; c.beginPath(); c.moveTo(x - 7, top); c.lineTo(x + 7, top); c.lineTo(x + q.w, g); c.lineTo(x - q.w, g); c.fill(); c.globalAlpha = 0.5; c.fillRect(x - q.w, g - 1, q.w * 2, 2); c.restore();
      C.pic(c, SHEET[q.kind], q.go ? 'walk' : 'idle', q.go ? (o.k >> 3) % C.frames(SHEET[q.kind], 'walk') : (o.k >> 5) % 2, x - (q.go ? 0 : 14), g, q.f < 0); if (q.kind === 'gardener') { const h = x + (q.f > 0 ? 0 : -28); for (let i = 0; i < 4; i++) R(c, '#9adcff', h + i * 2, g - 16 + ((o.k + i * 5) % 14), 1, 2); }
      if (on) txt(c, '!', x - (q.go ? 0 : 14), g - 60, '#ff6a4a', { align: 'center', scale: 2 }); });
    const x = X(o.x), sh = SHEET[o.who], pose = o.back ? 'idle' : o.moved && !o.end ? 'walk' : 'idle'; if (!(o.back > 14)) { art.glow(c, x, g - 22, 12, VIO, 0.18); C.pic(c, sh, pose, pose === 'walk' ? (o.walk >> 3) % C.frames(sh, 'walk') : (o.k >> 5) % 2, x, g, o.face < 0, { flash: o.turn > 8 }); } else if (o.back < 26) fx.spark(st.X(o.x), st.g - 20, VIO, 3, 1.4);
    if (o.seen > 0 && !o.back) { R(c, '#05060c', x - 13, g - 50, 26, 4); R(c, '#ff6a4a', x - 12, g - 49, Math.round(24 * o.seen / 13), 2); }
    if (o.k < 460) banner(c, L('A gardener lets a gardener by, a guard a guard. U: change your face, in the dark', '园丁放园丁过，守卫放守卫过。U：在暗处换脸'));
    if (!o.end && !o.back && o.turn <= 0) { const q = lit(o), n = next(o); if (q) cue(c, o, x, g - 50, 'A', L('Keep walking', '继续走')); else if (n && n.kind !== o.who) cue(c, o, x, g - 50, 'U', n.kind === 'guard' ? L('A guard\'s face', '守卫的脸') : L('A gardener\'s face', '园丁的脸')); else cue(c, o, x, g - 50, 'A', L('Walk on', '往前走')); }
    over(c, o);
  }

  // ================= the last line of the anthem =================
  const LANE = [['up', 'W', '#8fe0ff'], ['attack', 'J', '#ffe27a'], ['down', 'S', '#ff9ab8']], TUNE = [1, 1, 0, 1, 2, 2, 1, 0], STEP = 44, FIRST = 170, WIN = 10, HX = 150, LY = [92, 108, 124], FREQ = [660, 520, 415];
  const due = (o, i) => o.t0 + FIRST + i * STEP;
  X10.song = done => {
    const z = G.zone, p = G.player; if (!z || z.id !== 'slums' || !p || p.dead) { done(); return; }
    const st = C.stage(z, 'square'); X3.clear(z); const ko = MV.e6ko, d = ko && ko[0] > ko[1] ? -1 : 1, M = d > 0 ? 400 : 225, O = st.off; C.place(st, M - 74 * d - O, d); p.state = 'idle'; p.invuln = 0;
    const who = {}; [['nyra', 8, 'cross', -1], ['isolde', 40, 'cross', -1], ['aldric', 88, 'cross', -1], ['ferra', -180, 'idle', 1], ['rook', -208, 'idle', 1], ['sen', -235, 'cross', 1], ['nami', -262, 'cross', 1]].forEach(a => { who[a[0]] = X4.behind(st, X4.stand(st, a[0], M + a[1] * d - O, { face: a[3] * d, pose: a[2] })); });
    T.openOv({ kind: 'song10', done, st, p, d, who, k: 0, stop: 0, say: null, white: 14, camX: M - 74 * d - O, t0: 0, res: [], hits: 0, round: 0, last: 0, hold: 0, end: 0, bad: 0, sung: 0 }); K.view(T.ov, 1); SW.audio.music('silence');
  };
  T.OV.song10 = { update(o) {
    if (common(o)) return; const st = o.st, p = o.p; p.face = o.d; if (o.bad > 0) o.bad--; if (o.sung > 0) o.sung--;
    const note = (f, lane) => { o.sung = 14; sfx('blip', f); fx.spark(p.x + o.d * 8, p.y - 40, LANE[lane][2], 5, 1.2); };
    const wince = () => { o.bad = 26; sfx('back'); const a = [o.who.rook, o.who.nami, o.who.aldric, o.who.ferra][o.k % 4]; if (a) { a.pose = 'shock'; a.f = 0; o.win = { a, n: 40, was: a === o.who.rook || a === o.who.ferra ? 'idle' : 'cross' }; } };
    if (o.win && --o.win.n <= 0) { o.win.a.pose = o.win.was; o.win = null; }
    X4.pose(p, o.end ? 'lookup' : o.sung > 0 ? 'talk2' : o.last ? 'lookup' : 'idle', 0);
    if (o.end) { o.end++; if (o.end === 4) Object.keys(o.who).forEach(n => { o.who[n].pose = 'shock'; }); if (o.end % 5 === 0 && o.end < 60 && fx.debris) fx.debris(p.x - 120 + ((o.end * 53) % 240), st.g - 165, '#8a7a66', 2); if (o.end > 110) T.closeOv(); return; }
    if (o.last) {   // up, and up
      o.last++; if (I.held('up') || o.last > 540) { o.hold++; o.sung = 4; if (o.hold % 9 === 0) { sfx('blip', 700 + o.hold * 9); fx.spark(p.x + o.d * 8, p.y - 44, GOLD, 3, 1.6); } } else if (o.hold > 0) o.hold -= 0.5;
      if (o.hold >= 80) { o.end = 1; sfx('explode'); fx.shake(4, 26); fx.flash('#fff6c8', 6); fx.ring(p.x, p.y - 44, GOLD, 4, 90, 26); } return;
    }
    // the note that is nearest the line now; the wrong key, or none, and it is lost
    const n = TUNE.findIndex((q, i) => o.res[i] === undefined && o.k <= due(o, i) + WIN);
    TUNE.forEach((q, i) => { if (o.res[i] === undefined && o.k > due(o, i) + WIN) { o.res[i] = 0; wince(); } });
    const hit = LANE.map((q, i) => (I.hit(q[0]) ? i : -1)).filter(i => i >= 0);
    if (hit.length && n >= 0 && o.k > o.t0 + 60) { if (Math.abs(o.k - due(o, n)) <= WIN + 4) { const ok = hit.length === 1 && hit[0] === TUNE[n] && Math.abs(o.k - due(o, n)) <= WIN; o.res[n] = ok ? 1 : 0; if (ok) { o.hits++; note(FREQ[TUNE[n]], TUNE[n]); } else wince(); } else if (!o.bad) { o.bad = 16; sfx('back'); } }
    if (o.k > due(o, TUNE.length - 1) + 40) {
      if (o.hits < 4 && !o.round) { o.round = 1; o.hits = 0; o.res = []; o.t0 = o.k - 40; say(o, 'nyra', 'Again. The last line. Never mind the words.', '再来一遍。最后一句。别管词。', 130); } else { o.last = 1; say(o, 'nyra', 'And the last note?', '最后一个音呢？', 110); }
    }
  } };
  function drawSong(c, o) {
    const st = o.st, cx = Math.round(G.cam.x), px = Math.round(o.p.x - cx), g = Math.round(st.g - G.cam.y); R(c, '#05060c', 0, 53, W, 87);
    txt(c, L('~ One bread... one bell in the... ~', '♪ 一样的饼……夜里，同一口—— ♪'), W / 2, 64, o.last ? '#8a92b8' : '#ffffff', { align: 'center' });
    if (!o.last) {
      LANE.forEach((q, i) => { R(c, '#2a3048', HX - 30, LY[i], W - HX + 30, 1); R(c, '#05060c', HX - 50, LY[i] - 7, 18, 14); R(c, '#f4ecd8', HX - 49, LY[i] - 6, 16, 12); txt(c, q[1], HX - 41, LY[i] - 3, '#1a1420', { align: 'center' }); });
      R(c, o.bad > 0 ? '#ff6a4a' : o.sung > 0 ? '#ffffff' : GOLD, HX - 1, 84, 3, 50); c.globalAlpha = 0.14; R(c, GOLD, HX - Math.round(WIN * 1.7), 84, Math.round(WIN * 3.4), 50); c.globalAlpha = 1;
      TUNE.forEach((q, i) => { const x = Math.round(HX + (due(o, i) - o.k) * 1.7), y = LY[q]; if (x > W + 8 || x < HX - 40) return; const r = o.res[i]; if (r === 1) return; const col = r === 0 ? '#5a4a58' : LANE[q][2]; R(c, '#05060c', x - 5, y - 4, 11, 9); R(c, col, x - 4, y - 3, 9, 7); R(c, col, x + 4, y - 12, 1, 12); R(c, '#ffffff', x - 3, y - 3, 3, 1); });
      if (o.k < o.t0 + FIRST + 200) cue(c, o, px, g - 48, '', L('W, J or S, as each note reaches the line', '音符到线上时，按 W、J 或 S'));
    } else {
      const k = clamp(o.hold / 80, 0, 1), y = 132 - Math.round(k * 46); for (let i = 0; i < 6; i++) R(c, i / 6 < k ? GOLD : '#2a3048', W / 2 - 40, 132 - i * 9, 80, 1); art.glow(c, W / 2, y, 14, GOLD, 0.4 + 0.3 * k); R(c, GOLD, W / 2 - 4, y - 3, 9, 7); R(c, GOLD, W / 2 + 4, y - 12, 1, 12);
      if (o.end || k > 0.75) txt(c, L('LIGHT!', '光——！'), W / 2 + 60, 92, GOLD, { scale: 2 }); if (!o.end) cue(c, o, px, g - 48, 'W', L('Hold it: up, as loud as you like', '按住：往上，多响都行'));
    }
    over(c, o);
  }
  const _td = T.draw; T.draw = function (ctx, o) { if (o.kind === 'sneak10') return drawSneak(ctx, o); if (o.kind === 'song10') return drawSong(ctx, o); return _td.apply(this, arguments); };

  // ================= the kid who did not blink (inside the film) =================
  const heads = {}; const head = id => { if (heads[id]) return heads[id]; const s = art.sheets[id], f = s.anims.idle[0], ed = MV.eyeData(id), e = (ed && ed.f[f]) || [], q = SW.canvas(s.fw, s.fh); art.draw(q[1], id, 'idle', 0, s.ox, s.oy, false, {}); const ex = e.length ? e[0].x : s.fw >> 1, ey = e.length ? e[0].y : s.fh >> 1, px = q[1].getImageData(Math.max(0, ex - 2), ey, 1, 1).data; return (heads[id] = { cv: q[0], e, ex, ey, skin: 'rgb(' + px[0] + ',' + px[1] + ',' + px[2] + ')' }); };
  E10.who = function* (S) {
    const ids = ['noble1', 'kid', 'bookie'], q = S.q10 = { i: 0, t: 0, bad: 0, red: 0, ok: 0, right: 1 }, off = c => {
      MV.txt(c, L('A / D, then J: which of them never blinks?', 'A / D 选，J 定：哪一个从来不眨眼？'), 960, 190, 40, GOLD); c.save(); c.imageSmoothingEnabled = false;
      ids.forEach((id, n) => { const h = head(id), x = 480 + n * 480, y = 320, z = 24, w = 14 * z, on = q.i === n, shut = n !== q.right && ((q.t + n * 41) % (n ? 97 : 118)) < 11; c.fillStyle = on ? (q.red > 0 ? '#ff6a4a' : q.ok && n === q.right ? '#8fe0a0' : GOLD) : '#3a3444'; c.fillRect(x - w / 2 - 12, y - 12, w + 24, w + 24); c.fillStyle = '#6a5034'; c.fillRect(x - w / 2, y, w, w);
        const sx = h.ex - 9, sy = h.ey - 6; c.drawImage(h.cv, sx, sy, 14, 14, x - w / 2, y, w, w); if (shut) { c.fillStyle = h.skin; h.e.forEach(e => c.fillRect(x - w / 2 + (e.x - sx) * z, y + (e.y - sy) * z, e.w * z, e.h * z)); const e = h.e[h.e.length - 1]; if (e) { c.fillStyle = '#3a2018'; c.fillRect(x - w / 2 + (e.x - sx) * z, y + (e.y - sy) * z + z * 0.7, e.w * z, z * 0.3); } } }); c.restore(); };
    S.overs.push(off);
    while (!q.ok) { q.t++; if (q.red > 0) q.red--; if (I.hit('left')) { q.i = (q.i + 2) % 3; S.sfx('move'); } if (I.hit('right')) { q.i = (q.i + 1) % 3; S.sfx('move'); } if (I.hit('attack')) { I.consume('attack'); if (q.i === q.right) q.ok = 1; else if (!q.red) { q.bad++; q.red = 40; S.sfx('back'); S.shake(1, 8); } } if (q.bad > 2 || q.t > 1200) { q.i = q.right; q.ok = 1; } yield 1; }
    S.sfx('perfect'); yield 30; const i = S.overs.indexOf(off); if (i >= 0) S.overs.splice(i, 1); S.q10 = null;
  };

  // ================= she is one of them =================
  const CREW = ['digcrew', 'lineman', 'scavenger', 'digger', 'brawler', 'hazmat'], { start: runStart, tick: runTick } = T.KINDS.runs;
  const HEY = [['Hey! Hands off!', '喂！松手！'], ['What did I do?', '我怎么了？'], ['I only work here!', '我就是个干活的！'], ['Easy, champion!', '冠军，别急！']];
  class Hand {   // one of the night shift; the one with rue is her
    constructor(st, sheet, x, rue, sing) { Object.assign(this, { st, sheet, b: st.X(x), x: st.X(x), y: st.g, rue, sing, face: Math.random() < 0.5 ? 1 : -1, t: Math.floor(Math.random() * 90), sp: 0.42 + Math.random() * 0.16, tl: true, _3: 1, off: 0, marks: [], out: 0 }); }
    update() {
      this.t++; this.marks = this.marks.filter(m => ++m.t < 34);
      if (this.out) { this.out++; this.x -= 1.5; this.face = -1; if (this.out > 90) this.gone = true; if (this.out % 14 === 0) this.marks.push({ x: this.x, t: 0 }); return; }
      if (this.sing) { const k = (this.t + this.off) % 230; if (k === 0 || k === 26) this.marks.push({ x: this.x, t: -30, dir: 1, col: '#cfd8ee' }); if (k === 52) this.marks.push({ x: this.x, t: -60, dir: this.rue ? -1 : 1, col: GOLD, big: 1 }); return; }
      this.x += this.face * this.sp; if (this.x > this.b + 15) this.face = -1; else if (this.x < this.b - 15) this.face = 1; if (this.t % 24 === 0 && !this.rue) this.marks.push({ x: this.x, t: 0 });   // (hers make no sound)
    }
    draw(c, cam) {
      const X = Math.round(this.x - cam.x), Yy = Math.round(this.y - cam.y); C.pic(c, this.sheet, this.sing ? 'idle' : 'walk', this.sing ? (this.t >> 5) % 2 : (this.t >> 3) % C.frames(this.sheet, 'walk'), X, Yy, this.face < 0); if (this.rue && this.help) art.glow(c, X, Yy - 22, 16, VIO, 0.35);
      this.marks.forEach(m => { const mx = Math.round(m.x - cam.x); if (!m.dir) { c.globalAlpha = 1 - m.t / 34; txt(c, L('tap', '嗒'), mx, Yy + 5 + (m.t >> 3), '#ffffff', { align: 'center' }); c.globalAlpha = 1; return; } const n = m.big ? 94 : 64, k = (m.t + (m.big ? 60 : 30)) / n, y = Yy - 50 - Math.round(m.dir * k * 22); c.globalAlpha = Math.max(0, Math.min(1, (1 - k) * 3)); R(c, m.col, mx + 4 + Math.round(k * 6), y, m.big ? 6 : 3, m.big ? 4 : 2); R(c, m.col, mx + (m.big ? 9 : 6) + Math.round(k * 6), y - (m.big ? 10 : 7), 1, m.big ? 11 : 8); c.globalAlpha = 1; });
    }
  }
  const HINT = [['Every step makes a sound. Hers do not', '每一步都有声音。她没有'], ['One face, all of them. Whose feet are silent?', '全是一张脸。谁的脚下没有声音？'], ['They hum the anthem. Whose last note goes down?', '他们都在哼国歌。谁的最后一个音往下掉？']];
  function round(s) {   // a new crowd, and she is in it
    const q = s.crowd, st = s.st, n = q.n; q.list.forEach(e => { e.gone = true; }); const N = n === 2 ? 5 : 6, me = 1 + Math.floor(Math.random() * (N - 1)), gap = 280 / (N - 1); q.list = []; q.wrong = 0; q.t = 0; q.wait = 0;
    const far = Math.abs(G.player.x - st.X(320 + me * gap)) < 40 ? (me + 2) % N : me;   // (not the one he already stands beside)
    for (let i = 0; i < N; i++) { const h = new Hand(st, n === 0 ? CREW[i === far ? (i + 1) % N : i] : n === 1 ? 'lineman' : CREW[(i * 2 + 1) % 6], 318 + i * gap, i === far, n === 2); h.off = i * 46; q.list.push(C.add(st, h)); }
  }
  T.KINDS.runs = {
    start(z) {
      const st = C.stage(z, 'station'), s = T.run.st, p = G.player; X3.clear(z); C.full(); C.place(st, 470, -1); C.check(st, 470); p.invuln = 40; SW.audio.music('tension'); const cage = st.h.cage; cage.y = st.g; cage.lamp = 1;
      [['isolde', 192, 'guard'], ['aldric', 218, 'guard'], ['nyra', 244, 'guard'], ['nami', 268, 'cross'], ['sen', 290, 'guard']].forEach(a => X4.behind(st, X4.stand(st, a[0], a[1], { face: 1, pose: a[2], dy: -2 })));
      Object.assign(s, { st, t: 0, rue: null, kb: null, cap: null, crowd: { n: 0, list: [], wrong: 0, t: 0, wait: 0, cool: 0, found: 0, miss: 0 } }); X6.voice(st); round(s);
      C.add(st, { x: 0, y: 0, _3: 1, front: true, update() { if (!s.crowd) this.gone = true; }, draw(c) { const q = s.crowd; if (!q || q.wait) return; const h = HINT[q.n], t = L(h[0], h[1]) + '   ' + (q.n + 1) + ' / 3', w = SW.textW(t) + 16; R(c, '#05060c', 240 - (w >> 1), 78, w, 15); txt(c, t, 240, 82, GOLD, { align: 'center' }); } }); X6.kael('The night shift. She\'s one of them.', '夜班的人。她就在里面。', 130);
    },
    tick() {
      const s = T.run.st, q = s.crowd; if (!q) return runTick.apply(this, arguments); const p = G.player, st = s.st; if (!st || p.dead) return; q.t++; if (q.cool > 0) q.cool--; G.state.hp = Math.max(G.state.hp, 40);
      if (q.wait) { if (++q.wait < 80) return; if (++q.n < 3) { fx.flash('#efe2ff', 8); round(s); return; } q.list.forEach(e => { e.gone = true; }); s.crowd = null; fx.flash('#efe2ff', 14); runStart.call(this, G.zone); return; }
      const her = q.list.find(e => e.rue), near = q.list.filter(e => !e.out && !e.gone && Math.abs(e.x - p.x) < 24 && Math.abs(p.y - e.y) < 30).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0]; q.near = q.cool ? null : near || null;
      if (!her.help && (q.wrong >= 3 || q.t > 1300)) her.help = 1;
      const got = q.t > 2700 || (near && near.rue && !q.cool && I.hit('attack'));
      if (got) { q.wait = 1; q.found++; her.gone = true; sfx('tele'); sfx('perfect'); fx.flash(VIO, 8); fx.ring(her.x, st.g - 22, VIO, 4, 50, 20); fx.spark(her.x, st.g - 24, VIO, 20, 2.6); fx.text(her.x, st.g - 56, L('a face that is not there', '抓到的，是一张不在的脸'), VIO); X6.kael(...[['Got you!', '抓到了！', 70], ['Again? Stand still!', '又换？站住！', 80], ['That one I know.', '这个调子，我认得。', 90]][q.n]); return; }
      if (near && !q.cool && I.hit('attack')) { q.cool = 100; q.wrong++; q.miss++; near.out = 1; near.marks.length = 0; sfx('back'); const h = HEY[(q.miss - 1) % 4]; fx.text(near.x, st.g - 54, L(h[0], h[1]), '#ffb0a0'); }
    }
  };
  X10.rue = { POSTS, X0, X1, lit, next, TUNE, due, LANE };   // (for the tests)
})();
