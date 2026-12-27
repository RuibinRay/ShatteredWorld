'use strict';
// Shattered Worlds - the doors of the film's thirteenth episode as places to play in (chapter 13), on the film's own sets
// (MV.ep13 in js/film/ep13.js), and the small jobs inside the film's own shots.
// Each door is one of the film's scenes: its dressing (MV.ep13.pre[scene]) is stood on the same area, and everybody
// stands where the film left them when it was cut (MV.ep13.snap[key]). The fights themselves are in js/story/boss-door.js.
//   SW.ch13.DOORS[key] = { hero, scene, zone | paint, col (the captor's colour), hcol (the hero's), moves, ... }
//   jobs: catch Ferra's wrench (S), the Storm Pierce past Sen's head (W + U)
(function () {
  const SW = window.SW, MV = window.MV, C = SW.ch2, X3 = SW.ch3, X4 = SW.ch4, X6 = SW.ch6, T = SW.tale, G = SW.game, art = SW.art, I = SW.input, Y = SW.yard;
  if (!MV || !MV.ep13 || !MV.ep13.pre || !MV.ep13.snap || !C || !C.SETS || !X3 || !X4 || !X6 || !T.KINDS || !SW.film) return;
  const E13 = MV.ep13, W = Y.W, GOLD = '#ffe27a', R = art.rect, PX = 700;   // PX: where a painted door stands on the Ash Road's floor
  // the thirteen who came down, in the order the film opens their doors
  const DOORS = {
    hex: { hero: 'ferra', scene: 'e13_b_yard', zone: 'yard', col: '#80ffdb', hcol: '#ff9a4a', hp: 250, moves: ['marks', 'blink', 'melee'],
      sub: ['Copper with copper, bone with bone', '铜归铜，骨头归骨头'], tip: ['Keep moving: her marks close where you stood', '别站着：咒印落在你刚站过的地方'] },
    orin: { hero: 'rook', scene: 'e13_c_slums', zone: 'slums', col: '#e04dff', hcol: '#2ec4b6', hp: 260, moves: ['blink', 'shot', 'melee'],
      sub: ['Wrong door', '走错门了'], tip: ['He comes out of the door behind you: turn round', '他从你身后的门里出来：回头'] },
    noct: { hero: 'sen', scene: 'e13_d_pit', zone: 'pit', col: '#b48cff', hcol: '#ffa0c0', hp: 250, moves: ['dark', 'melee', 'blink'],
      sub: ['Lights out', '熄灯'], tip: ['In the dark, watch for the glint: that is where he comes out', '黑下来以后，盯着那一点亮：他从那儿出来'] },
    slick: { hero: 'nami', scene: 'e13_e_metro', zone: 'metro', col: '#52b788', hcol: '#6ac8ff', hp: 260, moves: ['wave', 'marks', 'melee'],
      sub: ['Slickest thing in the water', '水里他最滑'], tip: ['Jump the wave. The puddles spit: do not stand on one', '浪来了就跳。水洼会喷：别站在上面'] },
    mira: { hero: 'fenn', scene: 'e13_f_mirror', zone: 'dunes', col: '#cfd8ff', hcol: '#b07cff', hp: 250, moves: ['shot', 'blink', 'melee'], mirror: 1,
      sub: ['In the mirror you kneel forever', '镜子里，你永远跪着'], tip: ['She sends your darts back. Use your hands', '你的电镖会被照回来。用拳头'] },
    mika: { hero: 'brann', scene: 'e13_g_brann', paint: 'surface_fire', zone: 'dunes', col: '#ffd9a0', hcol: '#c1121f', hp: 270, moves: ['twin', 'dive', 'melee'],
      sub: ['Two moons', '两个月亮'], tip: ['Two crescents: jump the low one. When she dives, do not be under her', '两道月牙：跳过低的那道。她俯冲时，别站在她底下'] },
    apis: { hero: 'hollis', scene: 'e13_rb_toll', zone: 'dunes', col: '#ffd23a', hcol: '#6a994e', hp: 260, moves: ['shot', 'marks', 'melee'],
      sub: ['Her children only look for cracks', '她的孩子们，专找缝'], tip: ['Bee stings from range, and the swarm settles where you stand', '蜂针从远处来；蜂群落在你站的地方'] },
    opal: { hero: 'brakk', scene: 'e13_re_pass', zone: 'dunes', col: '#ff99c8', hcol: '#c8a05a', hp: 270, moves: ['marks', 'shot', 'melee'],
      sub: ['Everything she touches turns to crystal', '碰过的，都成水晶'], tip: ['Crystal grows where you stand: keep moving', '水晶从你脚下长出来：别停'] },
    tessa: { hero: 'pyra', scene: 'e13_ri_tessa', zone: 'skyport', col: '#f4d0c0', hcol: '#ff7043', hp: 260, moves: ['hold', 'blink', 'melee'],
      sub: ['Four minutes seventeen seconds', '四分十七秒'], tip: ['Her bolts hang in stopped time, then all go at once: jump', '她的光弹停在半空，然后一起走：跳'] },
    corvin: { hero: 'sora', scene: 'e13_rj_corvin', zone: 'skyport', col: '#8a6adf', hcol: '#90e0ef', hp: 260, moves: ['counter', 'shot', 'melee'],
      sub: ['The crows saw it long ago', '乌鸦早看见了'], tip: ['When he folds his arms he is waiting to counter: do not hit him', '他抱起胳膊，是在等着反击：别打他'] },
    ryo: { hero: 'isolde', scene: 'e13_rk_ryo', zone: 'skyport', col: '#e8e8f8', hcol: '#bfefff', hp: 260, moves: ['twin', 'melee', 'blink'],
      sub: ['The bright hand and the dark hand', '光的手，暗的手'], tip: ['You see the bright hand. Watch for the dark one behind you', '光的那只手你看得见。小心身后暗的那只'] },
    vega: { hero: 'aldric', scene: 'e13_rn_gate', zone: 'noble', col: '#9d6cff', hcol: '#f0e0a0', hp: 280, moves: ['stars', 'marks', 'melee'], kx: 640,
      sub: ['The weight of stars', '星辰的重量'], tip: ['Stars come down where you stand: do not look up, move', '星星落在你站的地方：别抬头，挪开'] },
    lux: { hero: 'nyra', scene: 'e13_rp_song', zone: 'noble', col: '#fff0b0', hcol: '#9ad8ff', hp: 280, moves: ['dark', 'shot', 'melee'], glare: '#fff8e0',
      sub: ['Light always finds a way', '光总能找到路'], tip: ['When the light is too bright to see, watch for the dark mark', '亮得看不见的时候，盯着那一点黑'] }
  };
  const X13 = SW.ch13 = { DOORS, PX };

  // ---------- a painted door stood on the area's floor (as chapters 4, 11 and 12 do it) ----------
  const on = (S, st, x0, gr) => { const P = Object.create(S); P.set = { ground: gr, floor: () => gr }; P.gy = () => gr;
    P.addDraw = (fn, z) => S.addDraw((c, cx, cy, t, s) => fn(c, cx - x0, cy - (st.g - gr), t, s), z); return P; };
  const lock = (st, x0, gr) => {
    const z = st.zone; z._lock = { x: x0 + st.off, y: st.g - gr }; if (z._lockDraw) return; z._lockDraw = 1;
    z.draw = function (c, cam, g) { const L = this._lock; if (L) { cam.x = L.x + cam.x - Math.round(g.cam.x); cam.y = L.y + cam.y - Math.round(g.cam.y); g.cam.x = L.x; g.cam.y = L.y; } return Object.getPrototypeOf(this).draw.call(this, c, cam, g); };
  };
  const _strip = C.strip; C.strip = function () { const st = C.cur; if (st && st.c13) { const z = st.zone; if (st.decor) { z.decor = st.decor; st.decor = null; } if (st.c13 === 2) { z._lock = null; delete z.draw; z._lockDraw = 0; } } return _strip.apply(this, arguments); };
  // the film's own opening lines of a scene, run on a stage: what belongs to the film's camera and sound does nothing here
  const dress = (P, scene) => { ['bounds', 'music', 'tint', 'place', 'cut', 'camSet', 'camTo', 'frame', 'fork', 'fog'].forEach(k => { P[k] = () => null; }); P.open = P.use = () => P.set; E13.pre[scene](P); };
  Object.keys(DOORS).forEach(key => {
    const d = DOORS[key], sn = E13.snap[key] || [], xs = ['kael', d.hero, key].map(id => (sn.find(a => a.id === id) || { x: 300 }).x), off = d.paint ? PX : 0;
    if (d.kx) xs[0] = d.kx; d.x = { kael: xs[0] + off, hero: xs[1] + off, foe: xs[2] + off }; d.cast = sn.filter(a => !a.hidden && a.id !== 'kael' && a.id !== d.hero && a.id !== key).map(a => Object.assign({}, a, { x: a.x + off }));
    const lo = d.paint ? PX + 24 : Math.min(...xs) - 90, hi = d.paint ? PX + 456 : Math.max(...xs) + 90;
    C.SETS['door_' + key] = { zone: d.zone, ref: d.paint ? 900 : xs[1], lo, hi, build(S, g, st) {
      st.decor = st.zone.decor; st.zone.decor = d.paint ? [] : st.zone.decor;
      if (d.paint) { st.c13 = 2; const im = MV.img(MV.srcOf(d.paint));
        S.addDraw(c => { R(c, '#05060c', 0, 0, SW.W, SW.H); if (im.complete && im.naturalWidth) { const ky = im.naturalHeight / SW.H, x0 = (im.naturalWidth - SW.W * ky) / 2; c.imageSmoothingEnabled = true; c.drawImage(im, x0, 0, SW.W * ky, SW.H * ky, 0, 0, SW.W, SW.H); c.imageSmoothingEnabled = false; } }, -90);
        dress(on(S, st, PX, 224), d.scene); lock(st, PX, 224); }
      else { st.c13 = 1; dress(Object.create(S), d.scene); }
      return {}; } };
  });
  const now = () => { const b = T.beat && T.beat(); return (b && b.who && DOORS[b.who]) ? b.who : 'hex'; };
  C.AT.door = { get 0() { return 'door_' + now(); }, get 1() { return DOORS[now()].x.kael; } };

  // ---------------------------------------------------------------- jobs inside the film's own shots
  const say2 = (c, t, y, col, size, x) => MV.txt(c, t, x || 960, y, size || 40, col || '#ffffff');
  const over = (S, f) => { S.overs.push(f); return () => { const i = S.overs.indexOf(f); if (i >= 0) S.overs.splice(i, 1); }; };
  const tap = a => { if (!I.hit(a)) return false; I.consume(a); return true; };
  const prompt = function* (S, en, zh, ok, lim) { const off2 = over(S, c => say2(c, W(en, zh), 190, GOLD)); let r = 0; for (let i = 0; i < (lim || 1500) && !(r = ok()); i++) yield 1; off2(); return r; };
  E13.wrench = function* (S, kael) { yield* prompt(S, 'S: catch the wrench', 'S：接住扳手', () => I.held('down') || tap('down')); };
  E13.pierce = function* (S, kael) { yield* prompt(S, 'W + U: Storm Pierce. Past his head', 'W + U：雷穿。擦着他的头过去', () => I.held('up') && (tap('skill') || I.held('skill'))); };
})();
