'use strict';
// Shattered Worlds - THE GUIDING ARROW (story mode). In every played part of every chapter one gold arrow points at what
// comes next: the place to go to, the one to hit, the thing to pick up, with the key and a few words over it.
//   on the screen     it hangs over the target; a danger (jump, hold on, tear loose) is called over Kael's own head
//   off the screen    it waits at the edge, on the side to go to, with the distance in metres
//   hidden            in a talk or a page, when he is down, and when the part is won
//   in a film shot    only while the shot waits for a key: then it hangs over Kael with that key
//   as another hero   the fights of js/story/hero-part.js have it too: hit, block now, awaken, ultimate
//   under the kite    js/story/ch12-kite.js: which way to fly, out of the lines the sparks come down
// It only looks: nothing here changes a fight. It reads each part's own state (T.run.st) and its boss.
//   F[kind] = (s, b, beat) => target or null      one entry for every kind of played part in T.KINDS
//   a new part: add its entry here. Without one it points at the nearest enemy, or at the boss.
// It takes the place of the small arrows some parts of chapters 2 to 6 drew for themselves (C.arrow and s.arrow).
(function () {
  const SW = window.SW, T = SW.tale, G = SW.game, ui = SW.ui, art = SW.art, C = SW.ch2, Y = SW.yard, MV = window.MV || {};
  if (!T || !T.KINDS || !T.run || !ui || !ui.hud || !C || !Y) return;
  const W = Y.W, R = art.rect, GOLD = '#ffe27a', clamp = SW.clamp, F = {}, told = {};
  // Spanish; the Chinese stands beside each English line. Kept here and not in js/lang, where a short line like "Hit him" could be put into other sentences
  const ES = {
    'Hit him': 'Pégale', 'Hit her': 'Pégale', 'Now: hit him': 'Ahora: pégale', 'Now: hit her': 'Ahora: pégale', 'Jump!': '¡Salta!', 'Now!': '¡Ahora!', 'Move!': '¡Muévete!',
    'Beat them': 'Derrótalos', 'Use your fists': 'Usa los puños', 'Storm Pierce': 'Estocada de Tormenta', 'Overcharge': 'Sobrecarga', 'Breaker Rush': 'Embestida rompedora',
    'Skyfall': 'Caída del cielo', 'Tempest Form': 'Forma de tempestad', 'Talk': 'Hablar', 'Catch up': 'Alcánzalo', 'Go here': 'Ve aquí', 'He comes out here': 'Sale por aquí',
    'She comes out here': 'Sale por aquí',  'Lands here': 'Cae aquí', 'Awaken': 'Despertar', 'Your ultimate': 'Tu definitiva', 'Push them back': 'Hazle retroceder', "Gale's wind": 'El viento de Gale',
    'Fly this way': 'Vuela hacia aquí', 'Fly to the crane': 'Vuela hacia la grulla', 'Hold both: climb up': 'Mantén los dos: trepa',
    'Beat the rats': 'Acaba con las ratas', 'Jump for the glass': 'Salta a por el vidrio', 'Pick up the glass': 'Recoge el vidrio', 'Hit Rook': 'Pega a Rook',
    'Hit his copies': 'Pega a sus copias', 'That is him: hit him': 'Es él: pégale', 'Hit the one who sweats': 'Pega al que suda', 'Push the cart': 'Empuja el carro',
    'Push it to here': 'Empújalo hasta aquí', 'Stand in the middle': 'Ponte en el medio', 'Hold: climb up': 'Mantén: trepa', 'Hold: along the arm': 'Mantén: sigue el brazo',
    'Hold: climb the crane': 'Mantén: trepa a la grúa', 'Go to the crane': 'Ve a la grúa', 'Get between them': 'Ponte entre los dos', 'Run to the boy': 'Corre hasta el niño',
    'Tear loose': 'Suéltate', 'Throw a dart': 'Lanza un dardo', 'Jump the chain': 'Salta la cadena', 'Hold: catch the chain': 'Mantén: atrapa la cadena', 'Take a cask': 'Coge un barril',
    'Get behind the cask': 'Ponte detrás del barril', 'Kick it up to her': 'Súbeselo a patadas', 'Run to Mile Zero': 'Corre a la Milla Cero', 'Break loose': 'Libérate',
    'As he comes: Breaker Rush': 'Cuando venga: Embestida rompedora', 'Now: Breaker Rush': 'Ahora: Embestida rompedora', 'Jump at the doors': 'Salta hacia las puertas', 'Keep away from him': 'Aléjate de él', 'Jump the bear': 'Salta el oso', 'Hold: stand your ground': 'Mantén: aguanta',
    'Back to the middle': 'Vuelve al centro', 'Push him back': 'Empújalo', 'Hop up the steps': 'Sube a saltos', 'Stand still: it passes': 'Quieto: ya pasa', 'Follow Ume': 'Sigue a Ume',
    'Jump over it': 'Sáltala', 'Walk under: no jump': 'Pasa por debajo, sin saltar', 'Now: walk through': 'Ahora: pasa', 'Wait till it stops': 'Espera a que pare',
    'Hold: stand against the wind': 'Mantén: resiste el viento', 'Keep holding on': 'No te sueltes', 'Hold: grab the pylon': 'Mantén: agarra la torre',
    'Cross the roof to her': 'Cruza el tejado hasta ella', 'Wait: the wall will fall': 'Espera: el muro caerá', 'Hold: climb': 'Mantén: trepa', 'Kick off at her': 'Impúlsate hacia ella',
    'Keep hitting her': 'Sigue pegándole', 'Stay here': 'Quédate aquí', 'Get in front of Coda': 'Ponte delante de Coda', 'Up the stair': 'Sube la escalera',
    'Jump at the ribs': 'Salta a las costillas', 'Hold: block it': 'Mantén: bloquea', 'Hit back': 'Devuelve el golpe', 'Jump the thrust': 'Salta la estocada',
    'Totem: it drinks the marks': 'Tótem: absorbe las marcas', 'Let go': 'Suéltate', 'Hit her: the storm builds': 'Pégale: la tormenta crece', 'Over the rubble': 'Pasa los escombros',
    'Go to the light': 'Ve hacia la luz', 'Let him strike, and dodge': 'Deja que ataque y esquiva', 'Not yet': 'Aún no', 'It is her': 'Es ella', 'This one?': '¿Este?', 'Whose last note goes down?': '¿Qué última nota baja?', 'Whose feet make no sound?': '¿Quién no hace ruido al andar?', 'Now: your fists': 'Ahora: los puños', 'Let him swing first': 'Deja que ataque primero', 'Closer': 'Más cerca', 'Face him': 'Mírale de frente', 'Wait for his line of light': 'Espera su línea de luz', 'Jump and break it': 'Salta y rómpelo',
    'Break the ice': 'Rompe el hielo', 'Let it come, then J': 'Déjalo llegar, luego J', 'Let it come, then K J': 'Déjalo llegar, luego K J', 'Stand in front of the boy': 'Ponte delante del niño', 'Plant the totem': 'Planta el tótem',
    'Get close to him': 'Acércate a él', 'Jump the bull': 'Salta el toro', 'Out of the mud': 'Sal del barro', 'Breaker Rush: meet her': 'Embestida: ve a por ella',
    'Break the wall': 'Rompe el muro', 'Now: Storm Pierce': 'Ahora: Estocada de Tormenta', 'As he comes: Storm Pierce': 'Cuando venga: Estocada de Tormenta',
    'Away from the falcon': 'Huye del halcón', 'Hold: grab the pipes': 'Mantén: agarra los tubos', 'Jump as it closes': 'Salta cuando se cierre', 'Stay in her way': 'Córtale el paso',
    'Get between her and the cage': 'Ponte entre ella y la jaula', 'Jump the fire': 'Salta el fuego', 'Hold: pull the pin': 'Mantén: saca el perno', 'Wait: fire comes up here': 'Espera: aquí sale fuego', 'Go to her rock': 'Ve a su roca',
    'Stay in the gap': 'Quédate en el hueco', 'Into the gap': 'Métete en el hueco', 'Run from the rift': 'Huye de la grieta', 'Now: hit hard': 'Ahora: pega fuerte',
    'Beat the captor': 'Derrota al captor', 'Get to this half': 'Pasa a esta mitad', 'Stay on this half': 'Quédate en esta mitad', 'Away from the twister': 'Aléjate del tornado',
    'Do not stand still': 'No te quedes quieto', 'Nothing hurts him: last out': 'Nada le hace daño: aguanta', 'Now: all you have': 'Ahora: con todo', 'Jump his hand': 'Salta su mano',
    'Out from under it': 'Sal de debajo',
    'Hold: brace': 'Mantén: aguanta', 'Comes out here': 'Aparecerá aquí', 'Jump over the sun': 'Salta por encima del sol', 'Hold: he hits back': 'Mantén: él contraataca', 'Totem in his way': 'Tótem en su camino', 'As he comes: jump': 'Cuando venga: salta',
  };
  const say = (en, zh) => { const t = SW.i18n && SW.i18n.lang === 'es' && ES[en]; if (!t) return W(en, zh); SW.i18n.done.add(t); return t; };
  let P = null, keep = null;   // Kael this frame; the enemy pointed at (so that two at the same distance do not take turns)

  // ================================================================ what a target is
  // x, y: the arrow's tip, in the area. k: the keys ('K', 'W + U', 'J J J'). en, zh: what to do. now: shown without waiting
  const at = (x, y, k, en, zh, o) => Object.assign({ x, y, k, en, t: say(en, zh) }, o);
  const over = (e, k, en, zh, o) => { const up = (o && o.up) || 62; return at(e.x, e.y - up, k, en, zh, Object.assign({ e, up, feet: e.y }, o)); };
  const me = (k, en, zh) => over(P, k, en, zh, { up: 60, now: 1 });
  const floor = (x, k, en, zh, o) => at(C.cur.X(x), C.cur.g - 62, k, en, zh, o);   // a place in the film's own numbers
  const NOW = { now: 1 };
  const him = b => over(b, 'J', 'Hit him', '打他'), her = b => over(b, 'J', 'Hit her', '打她');
  const himNow = b => over(b, 'J', 'Now: hit him', '就是现在：打他', NOW), herNow = b => over(b, 'J', 'Now: hit her', '就是现在：打她', NOW);
  const jump = () => me('K', 'Jump!', '跳！');
  const pierce = b => over(b, 'W + U', 'Storm Pierce', '雷穿'), charge = b => over(b, 'S + O', 'Overcharge', '过载');
  const full = () => G.state.energy >= 100 && tick % 600 < 300;   // Overcharge is ready: said for five seconds, then five seconds of the plain thing

  const alive = l => (l || []).filter(e => e && !e.dead && !e.gone);
  function near(l) {
    l = alive(l); if (!l.length) return (keep = null);
    const d = e => Math.abs(e.x - P.x) + Math.abs(e.y - P.y) * 0.5, best = l.reduce((a, b) => (d(b) < d(a) ? b : a));
    return (keep = keep && keep !== best && l.includes(keep) && d(keep) < d(best) + 26 ? keep : best);
  }
  const them = l => { const e = near(l); return e && over(e, 'J', 'Beat them', '打倒他们'); };
  const pose = b => (b.forcePose && b.forcePose[0]) || '';
  // something that runs at him and has to be jumped (balls, waves, bulls, blades of light)
  const comes = (...ls) => P.onGround && ls.some(l => (l || []).some(q => { const v = q.vx !== undefined ? q.vx : q.v || 0, d = P.x - q.x; return v && d * v > 0 && !(q.hold > 0) && Math.abs(d) < Math.abs(v) * 24 + 12 && (q.y === undefined || q.y > P.y - 40); }));
  const lowShot = () => P.onGround && G.zone.shots.some(q => q.team === 'enemy' && !q.gone && q.vx && (P.x - q.x) * q.vx > 0 && Math.abs(P.x - q.x) < Math.abs(q.vx) * 24 + 12 && q.y > P.y - 20);
  // something that comes up, or down, where he stands
  const under = (...ls) => { for (const l of ls) { const q = (l || []).find(v => (v.n > 0 || v.t < v.at) && Math.abs(v.x - P.x) < 18); if (q) return q; } return null; };
  // the free side to step to, away from x. Once he is on his way he is not turned round by the next one beside it
  let side = { d: 1, x: 0, n: -99 };
  function away(x, en, zh) {
    const st = C.cur, lo = st.lo + 20, hi = st.hi - 20; let d = tick - side.n < 24 && Math.abs(x - side.x) < 60 ? side.d : P.x >= x ? 1 : -1; if (d > 0 ? P.x > hi - 34 : P.x < lo + 34) d = -d; side = { d, x, n: tick };
    return at(clamp(P.x + d * 62, lo, hi), st.g - 34, d < 0 ? 'A' : 'D', en, zh, NOW);
  }
  const move = x => away(x, 'Move!', '快躲开！');
  // what Itsuki, the captors, the Convergence and Lord Vael throw
  function dodge(b) { if (comes(b.bolts, b.rolls, b.waves, b.shards)) return jump(); const q = under(b.spots, b.lances, b.blades); return q ? move(q.x) : null; }
  // he goes out of sight and comes out behind him, already swinging: the guard is up before he is there
  const outOf = (q, any) => (P.onGround && Math.abs(q.x - P.x) < 64 ? block() : any ? at(q.x, C.cur.g - 62, '', 'Comes out here', '会从这里出来', NOW) : at(q.x, C.cur.g - 62, '', 'He comes out here', '他会从这里出来', NOW));

  // ================================================================ a blow on its way
  // Every swing of a story boss goes through one function (js/story/boss-vex.js). It is noted here how far it reaches, when it
  // lands and when it is over. A guard takes four fifths off any blow, and one raised just before it lands takes all of it, but
  // he cannot raise it in the middle of a punch. So "block it" is said only if there is time for it, and if the blow is worth it
  const block = () => me('S', 'Hold: block it', '按住：挡住'), FB = C.FilmBoss.prototype, _swing = FB.swing, opt = { lead: 12, min: 5, off: '' };
  const blows = new WeakMap();   // boss -> his last blow. Not written on him: the Convergence has a move of the name "blow"
  FB.swing = function (pose, wind, reach, dmg, ex) { blows.set(this, { r: reach + 14 + (ex && ex.step > 1 ? ex.step * 5 : 0), hit: this.t + wind, end: this.t + wind + 17, dmg }); return _swing.apply(this, arguments); };
  // ... and the blows that do not: in which mission, the pose, how far, and: 0 while he winds up, 1 the whole move, 2 the whole move, but only if there is time
  const PALMS = ['cast', 'a1', 'a2', 'a3', 'special'].map(k => [k, 60, 1]), LORD = [['sweep', 96, 0], ['dash', 120, 2]];
  const OWN = { rookboss: [['a1', 44, 2], ['a2', 46, 2], ['launcher', 46, 2]], vexbout: [['cast', 240, 1], ['a2', 60, 0]], vexboss: [['a2', 60, 0]], roof: PALMS, nyra: [['cast', 72, 0]], nyra9: [['cast', 72, 0]],
    sen: [['launcher', 54, 0], ['sweep', 60, 0]], spar: [['launcher', 54, 0], ['sweep', 60, 0]], pyra: [['charge', 66, 0], ['cast', 62, 0]], alone: [['cast', 50, 0]], vael: LORD, three: LORD };
  let up = false;   // told for the blow that is coming: said until it is over
  function struck(b, kind) {
    if (opt.off === kind) return false; const d = Math.abs(P.x - b.x), k = pose(b); let n = -1, any = 0;   // frames until it lands
    if ((P.onGround || (up && P.state === 'hurt')) && !b.over && !b.changing && !b.up && Math.abs(P.y - b.y) <= 30) {
      const w = blows.get(b), left = w ? Math.max(0, w.hit - b.t) : 0, near = up ? 30 : Math.max(0, (P.x > b.x ? -1 : 1) * P.vx) * left;   // near: how far he walks into it himself
      if (w && b.t < w.end && w.dmg >= opt.min && d - near < w.r && (P.x - b.x) * b.face > -14) n = left;
      else { const q = (OWN[kind] || []).find(q => q[0] === k && d < q[1] && (q[2] || b.tele > 0)); if (q) { n = Math.max(0, b.tele || 0); any = q[2] === 1; } }
    }
    if (n < 0 || (P.state !== 'guard' && P.invuln > n + 8)) return (up = false);   // just hit: nothing can hurt him for a moment, and that is the moment to hit back
    return (up = up || any || n >= (P.state === 'guard' ? 0 : opt.lead + (P.state === 'attack' && P.atk ? Math.max(0, P.atk.dur - P.st) : 0)));
  }
  // Thunder to spare: the shoulder-rush hits five times as hard as a fist, and nothing can touch him in it. Said from so much
  // energy on, and not where the story keeps it for one moment (Pyra, the captors, Itsuki) or asks for bare hands (Vex, Isolde).
  // On the wall of doors it is the dart: a rush would take him over the edge
  const SPARE = { rookboss: 50, vesper: 50, tarek: 100, brann: 50, roof: 50, hollis: 100, sum: 150, line: 150, vael: 50, three: 50 };
  function strong(b, n) {
    const S = G.state, wall = P.y < Y.floor - 20 && G.zone._film && G.zone._film.solid; if (T.run.st.numb > 0 || !(P.onGround || P.state === 'rush') || Math.abs(P.y - b.y) > 16 || Math.abs(P.x - b.x) > 110) return null;
    if (wall) return S.energy >= n && G.has('spark_dart') ? over(b, 'U', 'Throw a dart', '掷雷镖') : null; return (S.energy >= n || P.state === 'rush') && G.has('breaker_rush') ? over(b, 'I', 'Breaker Rush', '破阵冲') : null;
  }
  // something thrown that will be at him within a third of a second
  const shot = () => P.onGround && G.zone.shots.some(q => { if (q.team !== 'enemy' || q.gone || !q.vx) return false; const n = (P.x - q.x) / q.vx, y = q.y + (q.vy || 0) * n; return n > 0 && n < 22 && y > P.y - 40 && y < P.y + 4; });

  // ================================================================ chapter 1: the yard
  // The wall of doors is climbed out of a jump: on the ground D and W do nothing. From either side
  const TOP = () => Y.floor - Y.SH, onTop = e => e.y <= TOP() + 6;
  const climb = () => {
    const a = Y.X(Y.SX0), b = Y.X(Y.SX1), l = P.x < (a + b) / 2, x = l ? a : b, k = l ? 'D' : 'A', X = l ? a + 4 : b - 4;
    return !P.onGround && Math.abs(P.x - x) < 16 ? at(X, TOP() - 12, k + ' + W', 'Hold both: climb up', '一起按住：爬上去', NOW) : at(X, TOP() - 12, k + ' + K', 'Jump at the doors', '朝车门跳');
  };
  // t is up there, or behind the wall, and he is on the ground (or already on the wall): the way there comes first
  const reach = t => {
    if (!t || onTop(P) || !(P.onGround || P.wallT > 0) || !G.zone._film || !G.zone._film.solid) return t; const a = Y.X(Y.SX0), b = Y.X(Y.SX1), y = t.feet === undefined ? t.y : t.feet;
    return (y <= TOP() + 10 && t.x > a - 8 && t.x < b + 8) || (P.x < a + 8 && t.x > b) || (P.x > b - 8 && t.x < a) ? climb() : t;
  };
  const rats = l => { const e = near(l); return e && over(e, 'J', 'Beat the rats', '打老鼠', { up: 32 }); };
  F.glass = () => {
    const e = near(G.zone.ents.filter(q => q.constructor.name === 'Glass'));
    if (e) return e.y <= Y.floor - 40 ? over(e, 'K', 'Jump for the glass', '跳起来捡玻璃', { up: 16 }) : over(e, '', 'Pick up the glass', '捡玻璃', { up: 16 });
    return rats(G.zone.ents.filter(q => q.type === 'rat'));
  };
  F.fight = () => { const l = T.run.foes; return reach(l && l.some(e => e.type === 'rat') ? rats(l) : them(l)); };
  F.doors = () => climb();
  let marks = []; const _under = Y.under; Y.under = e => { if (e && e.tl && e.t === 0) marks = marks.filter(q => !q.gone && q.t < 30).concat([e]); return _under(e); };
  const mark = () => P.onGround && marks.find(e => !e.gone && e.t < 30 && Math.abs(e.x - P.x) < 34 && Math.abs(e.y - P.y) < 12);
  F.rookboss = (s, b) => {
    const q = mark(); if (q && b.part < 3) {   // to the side where there is room: the wall of doors is in the way, unless he is on top of it
      const w0 = Y.X(Y.SX0) - 10, w1 = Y.X(Y.SX1) + 10, low = P.y > TOP() + 10, hi = low && P.x < w1 ? w0 : b.hi, lo = low && P.x > w1 - 8 ? w1 : b.lo, r = P.x >= q.x ? P.x < hi - 34 : P.x < lo + 34;
      return at(r ? Math.min(q.x + 60, hi) : Math.max(q.x - 60, lo), P.y - 34, r ? 'D' : 'A', 'Move!', '快躲开！', NOW);
    }
    if (b.part === 1) return reach(over(b, 'J', 'Hit Rook', '打鲁克'));
    if (b.part === 2) { if (!b.up) return reach(over(b, 'J', 'Hit Rook', '打鲁克')); const c = near(b.copies); return c && reach(over(c, 'J', 'Hit his copies', '打他的分身')); }
    if (b.real) return reach(over(b, 'J', 'That is him: hit him', '就是他：打', NOW));
    return reach(Object.assign(at(Y.X(1172), TOP() - 62, 'J', 'Hit the one who sweats', '打冒汗的那一个'), { feet: TOP() }));   // which one it is stays the player's to find
  };

  // ================================================================ chapter 2: the tin jacket, the crane, the night
  F.cart = s => { const st = s.st, cx = st.X(st.h.ct.x); return P.x < cx - 44 ? at(cx, st.g - 66, 'D', 'Push the cart', '推车') : at(st.X(852), st.g - 62, 'D', 'Push it to here', '推到这里'); };
  F.middle = s => (lowShot() ? jump() : at(s.st.X(MV.ep2.CRX + 16), s.st.g - 62, '', 'Stand in the middle', '站到中间'));
  const punch = b => (lowShot() ? jump() : over(b, 'J', 'Use your fists', '用拳头打'));
  F.vexbout = (s, b) => punch(b);
  F.vexboss = (s, b) => {
    if (b.part !== 2) return punch(b);
    const st = b.stg, V = MV.ep2.VXC, lx = st.X(V.x), ay = V.top + 34;   // the iron storm: only the crane gets past it
    if (P.onCrane === 1) return at(lx, ay - 6, 'W', 'Hold: climb up', '按住：往上爬');
    if (P.onCrane) return at(st.X(V.ax), ay - 44, 'A', 'Hold: along the arm', '按住：沿着吊臂走');
    if (Math.abs(P.x - lx) < 15) return over(P, 'W', 'Hold: climb the crane', '按住：爬吊车', { up: 60 });
    return lowShot() ? jump() : at(lx, st.g - 62, '', 'Go to the crane', '去吊车那里');
  };
  F.squad = s => them(s.men);
  F.vesper = (s, b) => {
    if (b.forRook) return over(b.stg.who.rook, '', 'Get between them', '挡在他们中间', NOW);
    if (b.alpha < 0.3) return at(b.x, b.y - 62, '', 'She comes out here', '她会从这里出来', NOW);
    return her(b);
  };

  // ================================================================ chapter 3: the chain gang, the cask, the race
  F.rush = s => (s.won ? null : Math.abs(s.pull.x - P.x) > 210 ? over(s.pull, 'D', 'Run to the boy', '跑到那孩子身边') : over(s.pull, 'I', 'Breaker Rush', '破阵冲'));
  F.gang = s => them(s.men);
  F.tarek = (s, b) => {
    if (b.dragging) return me('J J J', 'Tear loose', '挣脱');
    if (b.held) return me('J', 'Now!', '就是现在！');
    if (b.m === 'wheel') return over(b, 'U', 'Throw a dart', '掷雷镖', NOW);
    if (b.m === 'spin' || b.m === 'fly') return b.low ? me('K', 'Jump the chain', '跳过链子') : me('S', 'Hold: catch the chain', '按住：接住链子');
    return b.last ? me('S', 'Hold: catch the chain', '按住：接住链子') : him(b);
  };
  F.cask = s => {
    const st = s.st, k = s.k; if (s.done) return null;
    if (!k) return at(st.X(966), st.g - 62, 'E', 'Take a cask', '搬一桶水');
    const kx = st.X(k.x), d = P.x - kx; if (d > -4 || d < -44) return at(kx - 16, k.y - 34, '', 'Get behind the cask', '到桶的后面去');
    return at(kx, k.y - 34, 'J', 'Kick it up to her', '踢上去给她');
  };
  const ROCKS = [372, 452, 560, 628, 742, 790, 866, 968];
  F.race = s => {
    const st = s.st, kx = P.x - st.off; if (s.done) return null;
    if (P.onGround && ROCKS.some(x => x - kx > 6 && x - kx < 52)) return jump();
    const X = MV.ep3.PX0; return at(st.X(X), st.hy(X) - 62, 'D', 'Run to Mile Zero', '跑到零里');
  };

  // ================================================================ chapter 4: the north, the ring, the steps, the Glowwild
  F.brann = (s, b) => {
    if (b.held) return me('J J J', 'Break loose', '挣脱');
    if (b.last) return pose(b) === 'dash' && !(b.tele > 8) ? over(b, 'I', 'Now: Breaker Rush', '就是现在：破阵冲', NOW) : over(b, 'I', 'As he comes: Breaker Rush', '他冲来时：破阵冲');
    if (pose(b) === 'armsup') return away(b.x, 'Keep away from him', '离他远点');
    if (pose(b) === 'guard' && b.tele > 0) return me('S', 'Hold: brace', '按住：撑住');   // his roar locks the legs of whoever does not
    if (b.bear && b.bear.to > 0.8 && pose(b) === 'dash') {   // on all fours: a second to set the totem in his way, then over him
      const d = (P.x - b.x) * b.face - 9, v = b.part === 2 ? 5 : 4.4, n = (b.tele > 0 ? b.tele + (d < 29 ? d / 2.9 : 10 + (d - 29) / v) : d / v), laid = G.zone.ents.some(e => SW.Totem && e instanceof SW.Totem && !e.gone);
      if (d < -20) return laid || b.zapped ? null : him(b); if (n < 23) return me('K', 'Jump the bear', '跳过那头熊');
      return laid || b.tele < 24 || P.state === 'cast' ? me('K', 'As he comes: jump', '他冲来时：跳') : me('S + U', 'Totem in his way', '在他路上立图腾');
    }
    return b.open > 0 ? himNow(b) : him(b);
  };
  F.ring = (s, b) => {
    const mid = 950; if (s.wait || b.calm) return null;
    if (b.tele > 0 || b.stamping) return me('S', 'Hold: stand your ground', '按住：顶住');
    return Math.abs(P.x - mid) > 38 ? at(mid, b.stg.g - 62, '', 'Back to the middle', '回到中间') : over(b, 'J', 'Push him back', '把他推回去');
  };
  F.steps = s => (s.done ? null : at(s.st.X(1080), 100, 'K', 'Hop up the steps', '跳着上台阶'));
  F.glow = s => {
    const st = s.st, kx = P.x - st.off; if (s.done || s.sleep > 0) return null;   // asleep: the screen itself says J, J, J
    if (s.blind > 0) return me('', 'Stand still: it passes', '站着别动，会过去的');
    // which one is next: behind a hanging one and in the air over a low one, the arrow is on its way already
    const l = SW.ch4.FLOWERS, i = l.findIndex(f => f[2] > kx - (f[0] === 'high' ? 4 : f[0] === 'puff' ? 2 : 12) && !(f[0] === 'low' && !P.onGround && kx > f[2] - 16)), f = l[i]; if (!f || f[2] - kx > 66) return over(s.ume, '', 'Follow Ume', '跟着梅走');
    const x = st.X(f[2]), d = f[2] - kx; if (f[0] === 'low') return at(x, st.g - 28, 'K', 'Jump over it', '跳过去', NOW);
    if (f[0] === 'high') return at(x, st.g - 34, 'D', 'Walk under: no jump', '从下面走，别跳', NOW);
    // it blows from 128 to 220 of its round. Will he be out from under it in time, if he sees this now and walks?
    const c = (s.t + i * 70) % 220, late = Math.abs(P.vx) > 1 ? 6 : 16, go = d < 14 || (c + (d - 16) / 2 >= 220 ? 1 : c < 128 && c + (d + 16) / 2 + late < 126);
    return go ? at(st.X(d < 16 ? f[2] + 40 : f[2]), st.g - 34, 'D', 'Now: walk through', '就是现在：走过去', NOW) : at(st.X(f[2] - 34), st.g - 34, '', 'Wait till it stops', '等它喷完', NOW);
  };

  // ================================================================ chapter 5: the roof, the song, the wave, the window
  const windy = () => me('S', 'Hold: stand against the wind', '按住：顶住风');
  F.roof = (s, b) => {
    const st = s.st;
    if (s.part === 1) {
      if (s.hang) return s.wind > 0 ? me('W', 'Keep holding on', '抓稳，别松手') : null;
      if (s.wind < 0 ? !s.gusts : s.wind > 0 && s.first) return at(st.X(56), st.g - 50, 'W', 'Hold: grab the pylon', '按住：抓住铁架', NOW);
      if (s.wind) return windy(); return shot() ? block() : at(st.X(380), st.g - 62, 'D', 'Cross the roof to her', '穿过屋顶，去她那里');
    }
    if (s.wind) return windy(); if (shot()) return block(); if (b.wall > 0) return over(b, '', 'Wait: the wall will fall', '等一等：墙会塌'); return b.open > 0 ? herNow(b) : her(b);
  };
  F.nyra = (s, b) => {
    if (s.hang) return me(P.y > s.st.g - 34 ? 'W' : 'K', P.y > s.st.g - 34 ? 'Hold: climb' : 'Kick off at her', P.y > s.st.g - 34 ? '按住：往上爬' : '蹬出去踢她');
    if (b.open > 0 || b.deaf()) return herNow(b);
    if (comes(b.forks)) return jump();
    return full() ? charge(b) : over(b, 'J', 'Keep hitting her', '接着打她');
  };
  F.shield = s => (s.back || s.done ? null : P.x - s.st.off > 706 ? me('', 'Stay here', '就站在这里') : at(s.st.X(728), s.st.g - 58, 'I', 'Get in front of Coda', '挡在寇妲前面'));
  F.window = s => {
    const st = s.st, H = MV.ep5.HG, x = st.X(H.win), y = st.g - H.winY - 20; if (s.done) return null;
    if (P.x - st.off < 868) return at(x, y, 'D', 'Up the stair', '上台阶');
    return P.onGround ? at(x, y, 'K', 'Jump at the ribs', '朝铁肋跳') : at(x, y, 'D + W', 'Hold both: climb up', '一起按住：爬上去');
  };

  // ================================================================ chapter 6: the lane, the lanterns, the old line
  F.lane = s => { const e = near(s.men); return e && (e.state === 'windup' ? me('S', 'Hold: block it', '按住：挡住') : over(e, 'J', 'Hit back', '还手')); };
  F.sable = (s, b) => {
    if (b.hum > 34 && P.onGround) return me('K', 'Jump the thrust', '跳过这一刺');
    if (b.open > 0) return herNow(b);
    // the dash through him, the knives in the air, and the ones stuck beside him just before they go off again
    if (b.line || pose(b) === 'a1' || b.knives.some(k => (k.st === 0 ? (P.x - k.x) * k.vx > 0 : k.st === 1 && k.fuse < 20 && Math.abs(k.x - P.x) < 38))) return P.onGround ? block() : her(b);
    const q = under(b.bolts); if (q) return move(q.x);
    return s.marks >= 3 && !(P.cd && P.cd.su > 0) && G.state.energy >= 50 ? me('S + U', 'Totem: it drinks the marks', '图腾：吸掉雷印') : her(b);
  };
  F.sable2 = (s, b) => {
    if (s.hang != null) return me('K', 'Let go', '松手');
    if (!(P.awakeT > 0)) return G.state.awaken >= 100 ? over(b, 'O', 'Tempest Form', '风暴形态') : over(b, 'J', 'Hit her: the storm builds', '打她：雷会越攒越多');
    return G.state.energy >= 100 ? over(b, 'W + I', 'Skyfall', '天坠') : over(b, 'J', 'Hit her: the storm builds', '打她：雷会越攒越多');
  };
  F.oldline = s => {
    const st = s.st, kx = P.x - st.off; if (s.done) return null;
    if (kx < 252) return at(st.X(264), st.g - 44, 'K', 'Over the rubble', '翻过碎石'); if (kx < 382) return at(st.X(394), st.g - 64, 'K', 'Over the rubble', '翻过碎石');
    return at(st.X(540), st.g - 50, 'D', 'Go to the light', '往有光的地方走');
  };

  // ================================================================ chapter 7: under the sakura
  // Three Breaths: S, S, then jump. The draw out of the stillness is jumped as the line of light goes out
  function petals(b) { const c = b.cres.find(q => (P.x - q.x) * q.vx > 0 && Math.abs(P.x - q.x) < Math.abs(q.vx) * 24 + 12); return !P.onGround ? null : c ? (c.big ? jump() : block()) : b.line ? (b.tele > 25 ? me('', 'Not yet', '再等等') : jump()) : null; }
  // The first time there is nothing to hit: his stroke is let past. The second time he is hit after it. The third time once,
  // with the storm, while his line of light is there
  F.sen = (s, b) => (s.down > 0 ? null : petals(b) || over(b, '', 'Let him strike, and dodge', '等他出刀，躲开'));
  F.spar = (s, b) => (s.down > 0 ? null : petals(b) || (b.openN > 0 ? over(b, 'J', 'Now: your fists', '就是现在：用拳头', NOW) : over(b, '', 'Let him swing first', '让他先出手')));
  F.spar2 = (s, b) => { if (s.t < 80 || P._kPierce) return null; const d = Math.abs(b.x - P.x), f = Math.sign(b.x - P.x) === P.face; if (d > 150) return over(b, '', 'Closer', '近一点'); if (!f) return me(b.x > P.x ? 'D' : 'A', 'Face him', '面向他'); return b.win > 0 && b.line ? over(b, 'W + U', 'Now: Storm Pierce', '就是现在：雷穿', NOW) : over(b, '', 'Wait for his line of light', '等他的光线'); };

  // ================================================================ chapter 8: the boy at the rail
  // Right in front of the boy nothing gets past him: the ice comes down there, onto his fist or onto his body.
  // He is told just in time. If three in a row still hit him he is slower than that, and is told sooner from then on
  let early = 18, hurt = 0, body = 0, hand = 0;   // frames before the ice is in reach; pieces he took in a row
  F.shards = s => {
    if (s.byHand > hand) hurt = 0; if (s.body > body && ++hurt > 2) { hurt = 0; early = early > 36 ? 18 : early + 8; } hand = s.byHand; body = s.body;
    const st = s.st, l = alive(G.zone.ents.filter(e => e instanceof SW.ch8.Shard)); if (s.won || s.done) return null;
    if (Math.abs(P.x - st.X(82)) > 16) return at(st.X(82), st.g - 62, '', 'Stand in front of the boy', '站到孩子前面');
    if (!l.length) return me('', 'Stay here', '就站在这里');
    const e = l.reduce((a, b) => (b.x < a.x ? b : a)), v = (e.x0 - e.x1) / e.N, d = e.x - P.x;   // the first to arrive
    if (e.big) return d < 24 + (early + 8) * v ? over(e, 'K J', 'Jump and break it', '跳起来打碎它', { up: 20, now: 1 }) : over(e, '', 'Let it come, then K J', '等它飞近，再按 K J', { up: 18 });
    return d < 28 + early * v ? over(e, 'J', 'Break the ice', '打碎冰碴', { up: 18, now: 1 }) : over(e, '', 'Let it come, then J', '等它飞近，再按 J', { up: 18 });
  };

  // ================================================================ chapter 9: four in a row
  F.hollis = (s, b) => {
    if (b.rooted) return Math.abs(P.x - b.x) < 44 ? over(b, 'S + U', 'Plant the totem', '立雷图腾') : over(b, '', 'Get close to him', '靠近他');
    if (comes(b.bulls)) return me('K', 'Jump the bull', '跳过那头牛');
    return b.mud > 0 && Math.abs(P.x - b.mudX) < 42 ? away(b.mudX, 'Out of the mud', '离开泥潭') : him(b);
  };
  F.pyra = (s, b) => {
    if (b.lastT) return over(b, 'I', 'Breaker Rush: meet her', '破阵冲：迎上去');
    const q = b.sun, d = q ? q.x - P.x : 0;   // slow, and as wide as a cart: straight up he would come down in it
    if (q && d * q.vx < 0 && Math.abs(d) < 84) return at(q.x, b.stg.g - 38, (d > 0 ? 'D' : 'A') + ' + K', 'Jump over the sun', '从太阳上面跳过去', NOW);
    return comes(b.birds) ? jump() : her(b);
  };
  F.nyra9 = (s, b) => (b.open > 0 || (b.deaf && b.deaf()) ? herNow(b) : comes(b.forks) ? jump() : full() ? charge(b) : over(b, 'J', 'Keep hitting her', '接着打她'));
  let seal = -99;
  F.aldric = (s, b) => {
    if (b.sigil > 0) seal = tick; if (b.sigil > 0 || (tick - seal < 40 && pose(b) === 'a3')) return me('S', 'Hold: he hits back', '按住：现在打他会被反击');
    if (comes(b.waves)) return jump(); const q = under(b.blades); if (q) return move(q.x);
    if (b.wall && !b.wall.gone && !b.wall.dead) return over(b.wall, 'J', 'Break the wall', '打破海墙', NOW);
    return !(P.modeT > 0) && full() ? charge(b) : him(b);
  };
  F.pierce = (s, b) => (b.coming ? over(b, 'W + U', 'Now: Storm Pierce', '就是现在：雷穿', NOW) : over(b, 'W + U', 'As he comes: Storm Pierce', '他冲来时：雷穿'));

  // ================================================================ chapter 10: the falcon, the cage
  F.isolde = (s, b) => {
    if (b.coldT) return b.coldT > 2100 ? her(b) : b.coldT < 100 ? null : P.awakeT > 0 ? over(b, 'W + I', 'Skyfall', '天坠') : me('O', 'Tempest Form', '风暴形态');
    if (s.hang) return b.big ? away(b.big.x, 'Away from the falcon', '躲开猎鹰') : me('S', 'Let go', '松手');
    if (b.ice) return me('W', 'Hold: grab the pipes', '按住：抓住管子');
    // the ring freezes the ground ten frames after it is seen: told while she winds up
    if (P.onGround && (b.rings.some(q => q.t < 10) || (pose(b) === 'special' && b.tele > 0 && b.tele < 13)) && Math.abs(P.x - b.x) < 170) return me('K', 'Jump as it closes', '冰环合上时跳');
    const q = under(b.spires); if (q) return move(q.x);
    // three feathers at three heights: the guard. The spire starts with the same pose, and shows after twelve frames
    return comes(b.shards) || (P.onGround && pose(b) === 'cast' && b.tele > 0 && b.tele < 10 && Math.abs(P.x - b.x) < 96) ? block() : her(b);
  };
  F.runs = s => { const q = s.crowd; if (q) { if (q.wait) return null; const h = q.list.find(e => e.rue); if (h && h.help) return over(h, 'J', 'It is her', '就是她', NOW); return q.near ? over(q.near, 'J', 'This one?', '是这个吗？') : me('', q.n === 2 ? 'Whose last note goes down?' : 'Whose feet make no sound?', q.n === 2 ? '谁的最后一个音往下掉？' : '谁的脚下没有声音？'); } const r = s.rue; if (s.leap || s.done) return null; return (P.x - r.x) * r.face > 0 ? over(r, '', 'Stay in her way', '挡住她的路') : at((r.x + s.CX) / 2, s.st.g - 62, '', 'Get between her and the cage', '站到她和笼子中间'); };

  // ================================================================ chapter 11: the chains, the wardens, the Convergence
  // Three spouts of fire on the way (js/story/ch11-stage.js): each burns from 126 to 140 of its round of 150, half a second
  // after the one behind it. He is let through when he will be past in time, and stopped before the first, not between them
  const SPOUTS = [250, 280, 310];
  const burns = (s, x, i, r, lag) => { const k = (s.t + i * 50) % 150, a = k + (x - r - 12) / 2 + lag, b = k + (x - r + 12) / 2 + lag; return (a < 142 && b > 123) || (a < 292 && b > 273); };
  F.chains = s => {
    const X = SW.ch11, st = s.st, ax = st.X(X.SX + X.AX), w = s.wave; if (s.done || s.pin > 3) return null;
    if (w && P.onGround && w.x > P.x - 8 && Math.max(0, -w.t) + (w.x - P.x - 14) / 2.3 < 22.5) return me('K', 'Jump the fire', '跳过火浪');   // told a third of a second before it is at him: at the rock that is before it starts
    if (P.x > ax - 44 && P.x < ax - 22) return over(P, 'W', 'Hold: pull the pin', '按住：把销子拔出来', { up: 60 });
    const r = P.x - st.X(X.SX), lag = P.vx > 1 ? 0 : 14, f = r < 236 ? (r > 188 && SPOUTS.some((x, i) => burns(s, x, i, r, lag)) ? 0 : -1) : SPOUTS.findIndex((x, i) => x - r > 8 && x - r < 42 && burns(s, x, i, r, lag));
    if (f >= 0) return at(st.X(X.SX + SPOUTS[f]), st.g - 44, '', 'Wait: fire comes up here', '等一等：这里要喷火', NOW);
    return at(ax - 34, st.g - 62, P.x < ax - 34 ? 'D' : 'A', 'Go to her rock', '到她的石头边', NOW);
  };
  F.wardens = s => them(s.men);
  // black columns, 44 apart: a step into the nearest gap
  let free = { x: 0, n: -99 };
  function gap(cols) {
    const l = (cols || []).filter(q => q.n > 0), st = C.cur, hit = x => l.some(q => Math.abs(q.x - x) < 15); if (!l.length) return null; if (!hit(P.x)) return me('', 'Stay in the gap', '站在空当里别动');
    const go = x => { free = { x, n: tick }; return at(x, st.g - 34, x < P.x ? 'A' : 'D', 'Into the gap', '站进空当', NOW); };
    if (tick - free.n < 24 && !hit(free.x) && Math.abs(free.x - P.x) < 44) return go(free.x);   // the same one till he is in it
    for (let d = 2; d < 40; d += 2) for (const x of [P.x - d, P.x + d]) if (!hit(x) && x > st.lo && x < st.hi) return go(x + Math.sign(x - P.x) * 6);
    return null;
  }
  F.sum = (s, b) => (b.phase === 3 ? (b.fuel ? null : pierce(b)) : gap(b.cols) || dodge(b) || (b.mark ? outOf(b.mark) : him(b)));
  F.line = (s, b) => (b.iced === 1 ? pierce(b) : b.iced ? null : b.pull > 0 ? away(b.x, 'Run from the rift', '往外跑，别被吸住') : gap(b.cols) || dodge(b) || (b.mark ? outOf(b.mark) : him(b)));

  // ================================================================ chapter 12: one that counts
  F.six = (s, b) => (b.six ? null : b.cnt === 5 ? pierce(b) : him(b));

  // ================================================================ chapter 13: the thirteen doors
  F.door = (s, b) => {
    if (b.done13) return null;
    if (b.stance > 0) return me('S', 'Hold: he hits back', '按住：现在打他会被反击');
    if (b.up) { const q = under(b.spots), z = q || (b.spots || []).find(v => v.n > 0); return q ? move(q.x) : z ? at(z.x, b.stg.g - 62, '', 'Lands here', '会落在这里') : null; }   // in the air
    const d = dodge(b); if (d) return d; if (b.glint) return outOf(b.glint, 1);
    if (pose(b) === 'hurt') return over(b, 'J', 'Now: hit hard', '就是现在：用力打', NOW);
    return b.door && b.door.mirror ? over(b, 'J', 'Use your fists', '用拳头打') : over(b, 'J', 'Beat the captor', '打倒看守的人');
  };

  // ================================================================ chapter 14: Itsuki, twice
  F.alone = (s, b) => {
    if (b.part === 2 || b.resting) return null; if (b.part === 1) return over(b, 'I', 'Breaker Rush', '破阵冲');
    return dodge(b) || (b.glint ? outOf(b.glint) : him(b));
  };
  F.two = (s, b) => {
    const c = b.cloud, st = b.stg; if (b.endT) return null;
    if (c) { const mid = (b.lo + b.hi) / 2, left = c.x0 < mid - 4; if (P.x > c.x0 - 4 && P.x < c.x1 + 4) return at(left ? mid + 54 : mid - 54, st.g - 62, left ? 'D' : 'A', 'Get to this half', '到这半边来', NOW); return me('', 'Stay on this half', '留在这半边'); }
    if (b.tw && Math.abs(P.x - b.tw.x) < 80) return away(b.tw.x, 'Away from the twister', '离旋风远点');
    if (b.bird) return away(b.bird.tx, 'Do not stand still', '别站着不动');
    return dodge(b) || (b.glint ? outOf(b.glint) : over(b, '', 'Nothing hurts him: last out', '什么都伤不了他：撑住'));
  };

  // ================================================================ chapter 15: the Legion, Lord Vael
  F.legion = s => them(s.men);
  const TALL = 116;
  F.vael = (s, b) => {
    if (b.endT) return null; if (b.iced > 0) return over(b, 'J', 'Now: all you have', '就是现在：全力打', { up: TALL, now: 1 });
    if (b.grab && b.grab.n > 0 && P.onGround && Math.abs(P.x - b.x) < 90) return me('K', 'Jump his hand', '跳过他的手');
    const r = b.ringT; if (r && r.n > 0 && Math.abs(P.x - r.x) < r.w / 2 + 6) return away(r.x, 'Out from under it', '快从底下出来');
    return dodge(b) || over(b, 'J', 'Hit him', '打他', { up: TALL });
  };
  F.three = F.vael;

  // ================================================================ the plain kinds, and anything new
  F.talk = (s, b, q) => { const e = T.npc && T.npc(q.who); return e && over(e, 'E', 'Talk', '说话'); };
  F.chase = (s, b, q) => { const e = T.npc && T.npc(q.who); return e && over(e, '', 'Catch up', '追上去'); };
  F.goto = s => (s.tx === undefined ? null : at(s.tx, P.y - 62, '', 'Go here', '去这里'));
  const NOPLAY = { film: 1, card: 1, scene: 1, page: 1, say: 1, learn: 1, end: 1, duel: 1 };
  function any(b) { const l = alive(G.zone.ents.filter(e => SW.Enemy && e instanceof SW.Enemy)); return b && !b.gone && !b.dead ? over(b, 'J', 'Beat them', '打倒他们') : them(l); }

  // ================================================================ a fight as somebody else (js/story/hero-part.js)
  // Whoever it is, the task is the same: stay up until the clock stops, or push the rival back. What is about to land is
  // read by the function the strongest bots defend with (js/hardcore.js).
  function lent() {
    const V = SW.versus, o = V && V.duelO && V.duelO.part; if (!o || V.phase !== 'fight' || V.paused || o.brief >= 0 || o.held || !V.f[1]) return null;
    const a = V.f[0], q = V.f[1].p, S = a.state, HC = SW.hardcore; P = a.p; if (!P || !q || P.dead || P.state === 'ult') return null;
    const th = HC && HC.threat ? HC.threat(a, V.f[1]) : { t: 99 }, on = P.awakeT > 0;
    const t = th.t < 30 && P.onGround ? (th.ub || th.grab ? jump() : me('S', 'Hold: block it', '按住：挡住')) : !on && S.awaken >= 100 ? me('O', 'Awaken', '觉醒')
      : S.energy >= (on ? 100 : 300) ? over(q, 'W + I', 'Your ultimate', '放大招') : over(q, 'J', 'Push them back', '把对手逼退');
    t.beat = 'vs'; return t;
  }

  // ================================================================ the flight under the kite (js/story/ch12-kite.js)
  // A place is clear when no spark will come down through it. What can be hit is 12 wide, from 42 over him to 12 under. The
  // numbers below were tried out on sixty flights with a player who sees a sign after 0.2 s: 2 tears a flight (45 without)
  const crosses = (q, x, y, m) => { const r = q.r + m, top = y - 42 - r, low = y + 12 + r; if (q.y > low) return false; const k = q.dx / q.dy, a = q.x + k * (Math.max(top, q.y) - q.y), b = q.x + k * (low - q.y); return Math.max(a, b) > x - 6 - r && Math.min(a, b) < x + 6 + r; };
  const wet = (o, x, y, m) => o.sp.some(q => crosses(q, x, y, m)), frames = (o, x, y) => Math.max(Math.abs(x - o.x) / 2.7, Math.abs(y - o.y) / 2.4);
  // the key for a way; the second one only when it matters
  const lean = (dx, dy) => { const X = Math.abs(dx), Yy = Math.abs(dy); return [X > 5 && (X >= Yy || X > 14) ? (dx > 0 ? 'D' : 'A') : '', Yy > 5 && (Yy > X || Yy > 14) ? (dy > 0 ? 'S' : 'W') : ''].filter(Boolean).join(' + '); };
  let to = null;   // the clear place he is on his way to, with its keys: kept until he is there, or until it is not clear any more
  function flight(o) {
    if (o.stop || o.k < 40 || o.k >= 2420) return (to = null);
    const go = (x, y, k, en, zh, i) => Object.assign({ x, y, k, en, t: say(en, zh), beat: 'kite', kite: o }, i);
    if (!wet(o, o.x, o.y, to ? 16 : 12)) {
      to = null; const c = o.tears && o.cr.find(v => v.x > o.x - 20 && v.x < 470 && !wet(o, clamp(v.x, 30, 450), v.y + 17, 14));   // torn, and time for it: a crane mends
      return c ? go(c.x, c.y, lean(c.x - o.x, c.y + 17 - o.y), 'Fly to the crane', '去接纸鹤', { crane: 1 }) : o.sp.length ? go(o.x, o.y, '', 'Stay here', '就待在这里', NOW) : null;
    }
    if (!to || wet(o, to.x, to.y, 12)) {   // the nearest one; sooner a wide one, and sooner the way he is flying already
      to = null; let best = 1e9; for (let i = -24; i <= 24; i++) for (let j = -4; j <= 4; j++) { const x = clamp(o.x + i * 8, 30, 450), y = clamp(o.y + j * 16, 70, 218); if (wet(o, x, y, 14)) continue; const n = frames(o, x, y) + Math.abs(j) * 2 + (wet(o, x, y, 40) ? 14 : 0) + ((x - o.x) * o.vx < -8 ? 8 : 0); if (n < best) { best = n; to = { x, y, k: lean(x - o.x, y - o.y) }; } }
    }
    const x = to ? to.x : o.x, y = to ? to.y : o.y, off = { D: x - o.x, A: o.x - x, S: y - o.y, W: o.y - y }, k = (to && to.k.split(' + ').filter(v => off[v] > 3).join(' + ')) || lean(x - o.x, y - o.y);
    const left = Math.min(1e3, ...o.sp.filter(q => crosses(q, o.x, o.y, 12)).map(q => Math.max(0, q.w) + Math.max(0, o.y - 42 - q.y) / (q.dy * q.v)));
    if (to && !k) return go(o.x, o.y, '', 'Stay here', '就待在这里', NOW);
    return !to || (left < frames(o, x, y) + 7 && left < 16 && o.cd <= 0) ? go(x, y, (k ? k[0] : 'D') + ' + K', "Gale's wind", '借盖尔的风', NOW) : go(x, y, k, 'Fly this way', '往这边飞', NOW);
  }

  function find() {
    if (T.ov && T.ov.kind === 'kite12') return flight(T.ov); if (G.scene === 'vs') return lent();
    const r = T.run, S = G.state; if (!T.on() || G.scene !== 'play' || T.ov || r.busy || !S || !S.tale || G.busy() || (SW.film && SW.film.on)) return null;
    P = G.player; if (!P || P.dead || P.state === 'ult') return null;
    const q = T.beat(); if (!q || NOPLAY[q.kind] || !T.KINDS[q.kind] || r.started !== S.tale.beat) return null;
    const s = r.st || {}, b = s.boss || s.taro || G.boss; let t = null; if (b && b.over) return null;
    try { t = F[q.kind] ? F[q.kind](s, b, q) : any(b); } catch (e) { if (!told[q.kind]) { told[q.kind] = 1; console.error('guide-arrow', q.kind, e); } t = any(b); }
    if (t && b && (t.k === 'J' || !t.k || !t.now) && struck(b, q.kind)) t = block(); else if (t && t.k === 'J' && t.e === b && SPARE[q.kind]) t = strong(b, SPARE[q.kind]) || t;
    if (!t || !isFinite(t.x) || !isFinite(t.y)) return null; t.beat = S.tale.ch * 100 + S.tale.beat; return t;
  }

  // ================================================================ from one frame to the next
  // new words wait a moment before they take over (a danger does not), and stay long enough to be read
  let cur = null, age = 0, pend = 0, born = 0, tick = 0;
  function step() {
    const w = find(); tick++; if (!w) { cur = null; age = pend = born = 0; return null; }
    if (!cur || cur.beat !== w.beat) { cur = w; age = pend = born = 0; }
    else if (cur.en === w.en && cur.k === w.k) { const go = (a, b) => (Math.abs(b - a) > 70 ? b : a + (b - a) * 0.45); w.x = go(cur.x, w.x); w.y = go(cur.y, w.y); cur = w; pend = 0; age++; }
    else if (++pend > (w.now ? 1 : cur.k === 'S' ? 4 : 8) && (w.now || age > (cur.k === 'S' ? 10 : 18))) { cur = w; age = pend = 0; }
    else { age++; if (cur.e && !cur.e.gone && !cur.e.dead) { cur.x = cur.e.x; cur.y = cur.e.y - cur.up; cur.feet = cur.e.y; } }
    born++; return cur;
  }

  // ================================================================ drawn
  // where people are speaking in this frame: the arrow hangs above their words
  const talkAt = [], _bub = Y.bubble;
  Y.bubble = function (c, e, cam) { if (e.bub) { const w = SW.textW(e.bub.s) + 10; talkAt.push([clamp(e.x - cam.x - w / 2, 2, SW.W - w - 2), Math.max(23, e.y - cam.y - 59), w]); } return _bub.apply(this, arguments); };
  // the arrow: 11 x 11 with a dark edge, light from the upper left whichever way it points
  const pics = {};
  function pic(dir) {
    if (pics[dir]) return pics[dir];
    const body = (x, y) => { if (dir === 'up') y = 10 - y; else if (dir === 'right') [x, y] = [y, x]; else if (dir === 'left') [x, y] = [y, 10 - x]; return y >= 0 && y <= 4 ? x >= 3 && x <= 7 : y >= 5 && y <= 10 && x >= y - 5 && x <= 15 - y; };
    const [cv, c] = SW.canvas(13, 13);
    for (let y = -1; y <= 11; y++) for (let x = -1; x <= 11; x++) {
      if (body(x, y)) { const lit = !body(x - 1, y) || !body(x, y - 1), dim = !body(x + 1, y) || !body(x, y + 1); c.fillStyle = lit ? '#fffbe0' : dim ? '#d8963a' : GOLD; }
      else { let edge = false; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if (body(x + i, y + j)) edge = true; if (!edge) continue; c.fillStyle = '#05060c'; }
      c.fillRect(x + 1, y + 1, 1, 1);
    }
    return (pics[dir] = cv);
  }
  // the words: [key] what to do  (12 m)
  const capW = q => (q === '+' || q === '/' ? 7 : SW.textW(q) + 7);
  function cap(ctx, q, X, y) {
    const cw = capW(q); if (q === '+' || q === '/') SW.text(ctx, q, X + 1, y + 3, '#c8cce0', { raw: true }); else { R(ctx, '#8a7a4a', X, y + 2, cw - 1, 10); R(ctx, '#fff6d8', X, y + 2, cw - 1, 8); SW.text(ctx, q, X + 3, y + 3, '#1a1408', { raw: true, shadow: false }); }
    return cw + 1;
  }
  const wide = L => { const caps = L.k ? L.k.split(' ') : []; return 8 + caps.reduce((a, q) => a + capW(q) + 1, 0) + (caps.length ? 2 : 0) + SW.textW(L.t); };
  function words(ctx, L, x, y, far, side) {
    const caps = L.k ? L.k.split(' ') : [], m = far ? far + (SW.i18n && SW.i18n.lang === 'zh' ? ' 米' : ' m') : '', kw = caps.reduce((a, q) => a + capW(q) + 1, 0), tw = SW.textW(L.t), w = wide(L) + (m ? SW.textW(m) + 6 : 0);
    let X = Math.round(side > 0 ? x - w : side < 0 ? x : clamp(x - w / 2, 2, SW.W - w - 2)); ui.panel(ctx, X, y, w, 13, age < 10 && age % 4 < 2 ? '#ffffff' : '#f5c542', 0.85); X += 4;
    for (const q of caps) X += cap(ctx, q, X, y);
    if (kw) X += 2; SW.text(ctx, L.t, X, y + 3, '#ffffff'); if (m) SW.text(ctx, m, X + tw + 6, y + 3, GOLD, { raw: true });
  }
  // a boss's name goes across the picture as he steps in (js/bossfx.js: 110 frames, y 72 to 118): the arrow keeps out of that band
  let met = null, band = 0;
  function meet(g) { const b = g.boss, live = b && !b.dormant && !b.gone && !b.dead; if (live && b !== met && !g.busy()) { met = b; band = 110; } if (!b) met = null; if (band > 0 && b) band--; }
  // under the kite: the arrow beside him, on the side to lean to; over a paper crane, over the crane
  let upper = true;   // the words: over the cloth, or under his feet
  function aloft(ctx, c) {
    const o = c.kite, b = Math.round(Math.abs(Math.sin(tick * 0.09)) * 4), x = Math.round(o.x), y = Math.round(o.y), put = (dir, X, Yy) => { art.glow(ctx, X + 6, Yy + 6, 13, GOLD, 0.3); ctx.drawImage(pic(dir), X, Yy); };
    if (c.crane) { const X = Math.round(c.x), Yy = Math.round(c.y); put('down', X - 6, Yy - 24 - b); words(ctx, c, X, Yy - 42, 0, 0); return; }
    const dx = c.x - o.x, dy = c.y - o.y, dir = { D: 'right', A: 'left', W: 'up', S: 'down' }[c.k[0]], lim = (o.k < 330 ? 130 : 112) + (c.k ? 0 : 18); if (Math.abs(y - lim) > 6) upper = y > lim;   // (its first hint is written across the top)
    if (!c.k) { if (upper) put('down', x - 6, y - 72 - b); else put('up', x - 6, y + 28 + b); words(ctx, c, x, upper ? y - 92 : y + 44, 0, 0); return; }
    if (dir === 'right') put('right', x + 26 + b, y - 22); else if (dir === 'left') put('left', x - 39 - b, y - 22); else put(dir, x + 26, y - 22 + (dir === 'up' ? -b : b));
    if (Math.abs(dx) + Math.abs(dy) > 12) { ctx.globalAlpha = 0.5; for (let i = -1; i <= 1; i += 2) { R(ctx, GOLD, Math.round(c.x) + i * 13 - (i > 0 ? 3 : 0), Math.round(c.y) - 42, 4, 1); R(ctx, GOLD, Math.round(c.x) + i * 13, Math.round(c.y) - 42, 1, 5); R(ctx, GOLD, Math.round(c.x) + i * 13 - (i > 0 ? 3 : 0), Math.round(c.y) + 22, 4, 1); R(ctx, GOLD, Math.round(c.x) + i * 13, Math.round(c.y) + 18, 1, 5); } ctx.globalAlpha = 1; }   // four corners around the clear place
    words(ctx, c, x, upper ? y - 74 : y + 30, 0, 0);
  }
  function draw(ctx) {
    const c = step(); if (!c) return; if (c.kite) return aloft(ctx, c);
    const sx = Math.round(c.x - Math.round(G.cam.x)), sy = Math.round(c.y - Math.round(G.cam.y)), b = Math.round(Math.abs(Math.sin(tick * 0.09)) * 4), side = sx < 10 ? -1 : sx > SW.W - 10 ? 1 : 0, glow = 0.22 + 0.1 * Math.sin(tick * 0.12);
    ctx.globalAlpha = Math.min(1, born / 8);
    if (side) {   // off to one side
      const y = clamp(sy + 28, band ? 128 : 108, 184), x = side > 0 ? SW.W - 17 - b : 4 + b, far = Math.max(1, Math.round(Math.abs(c.x - P.x) / 16));
      art.glow(ctx, x + 6, y, 13, GOLD, glow); ctx.drawImage(pic(side > 0 ? 'right' : 'left'), x, y - 6); words(ctx, c, side > 0 ? SW.W - 24 : 24, y - 6, far, side);
    } else if (sy < 92) {   // above the picture
      const y = band ? 122 : 80; art.glow(ctx, sx, y + 8, 13, GOLD, glow); ctx.drawImage(pic('up'), sx - 6, y + b); words(ctx, c, sx, y + 18, 0, 0);
    } else {
      const feet = c.feet === undefined ? 999 : Math.round(c.feet - Math.round(G.cam.y));
      if (band && sy < 151 && feet < 195) { art.glow(ctx, sx, feet + 10, 13, GOLD, glow); ctx.drawImage(pic('up'), sx - 6, feet + 3 + b); words(ctx, c, sx, feet + 20, 0, 0); ctx.globalAlpha = 1; return; }   // from under the feet
      let y = Math.min(band ? Math.max(sy, 151) : sy, 238); const w = wide(c), x0 = clamp(sx - w / 2, 2, SW.W - w - 2);
      for (const [bx, by, bw] of talkAt) if (bx < x0 + w && bx + bw > x0 && by < y + 2 && by + 15 > y - 32) y = Math.max(92, Math.min(y, by - 2));
      art.glow(ctx, sx, y - 8, 13, GOLD, glow); ctx.drawImage(pic('down'), sx - 6, y - 13 - b); words(ctx, c, sx, y - 32, 0, 0);
    }
    ctx.globalAlpha = 1;
  }
  const _hud = ui.hud;
  const show = ctx => { try { draw(ctx); } catch (e) { ctx.globalAlpha = 1; if (!told.draw) { told.draw = 1; console.error('guide-arrow', e); } } talkAt.length = 0; };
  ui.hud = function (ctx, g) {   // under the bars and the messages; but over the name of the place, which is a black band across the picture
    const play = g && g.scene === 'play' && !(T.ov && T.ov.kind === 'kite12'), name = play && g.banner && g.banner.t > 0; if (play) meet(g); if (play && !name) show(ctx);
    const r = _hud.apply(this, arguments); if (name) show(ctx); return r;
  };

  // the fights as another hero, and the flight, are drawn by their own screens
  const V = SW.versus; if (V && V.draw) { const _vd = V.draw; V.draw = function (ctx) { const r = _vd.apply(this, arguments); if (G.scene === 'vs' && V.duelO && V.duelO.part) { band = 0; show(ctx); } return r; }; }
  if (T.draw) { const _td = T.draw; T.draw = function (ctx, o) { const r = _td.apply(this, arguments); if (o && o.kind === 'kite12') show(ctx); return r; }; }

  // ================================================================ the moments inside the film's own shots
  // Each of them writes its line ("J: pull him up") at the same place of the 1920 x 1080 picture: 960, 190 (the ride on the
  // cable: 860). The key is read from that line, so a new one needs nothing here.
  const KEY = /(?:^|[^A-Za-z])([WASDJKLUIO](?: [+/] [WASDJKLUIO])?)(?=\s*(?:[:\uff1a,\uff0c]|when\b|$))/;
  function moment(c, line) {
    const S = MV.S, m = KEY.exec(line); if (!S || S.live || !S.set || !m) return;
    const q = m[1], caps = /([WASDJKLUIO]), \1|连按/.test(line) ? [q, q, q] : q.split(' '), w = caps.reduce((a, v) => a + capW(v) + 1, 0);
    // from the set to the picture, as the director's render does it
    const cam = S.cam, set = S.set, z = Math.max(set.minZ || 1, cam.z), vw = z < 1 ? Math.ceil(SW.W / z) : SW.W, vh = z < 1 ? Math.ceil(SW.H / z) : SW.H, zz = Math.max(1, z), cw = vw / zz, ch = vh / zz;
    const wx = clamp(cam.x - vw / 2, 0, Math.max(0, set.w - vw)), wy = clamp(cam.y - vh / 2, Math.min(0, set.h - vh), Math.max(0, set.h - vh) + (set.over || 0));
    const k = S.job7 || S.who('kael') || { x: -999, y: 0 }, u = 1920 / cw, X = (k.x - wx - clamp(cam.x - wx - cw / 2, 0, vw - cw)) * u, Yf = (k.y - wy - clamp(cam.y - wy - ch / 2, 0, vh - ch)) * u, top = Yf - 36 * u;   // his feet, and the top of his hair
    const N = 6, b = Math.round(Math.abs(Math.sin(tick++ * 0.09)) * 4), put = (dir, x, y, kx, ky) => { SW.guide.film = { dir, x: Math.round(x), y: Math.round(y) }; c.save(); c.globalAlpha = 1; c.imageSmoothingEnabled = false; c.translate(Math.round(x), Math.round(y)); c.scale(N, N); c.drawImage(pic(dir), 0, 0); let a = kx; for (const v of caps) a += cap(c, v, a, ky); c.restore(); };
    const LINE = 232, mid = k => clamp(Yf - k * u, LINE + 8 * N, 940) - 6 * N, off = 15 * u, over = Math.min(top, 940) - (17 + b) * N;
    if (X < 40 || X > 1880 || Yf < 260 || top > 990) {                                                  // he is not in this picture
      if (q === 'D') put('right', 90 + (w + 2 + b) * N, 560, -w - 2 - b, 0); else if (q === 'A') put('left', 1830 - (15 + w + b) * N, 560, 15 + b, 0);   // in from the side
      else put('up', 960 - (15 + w) * N / 2, LINE + b * N, 15, 1);                                      // at the line itself
    } else if (q === 'D') put('right', X + off + (w + 2 + b) * N, mid(24), -w - 2 - b, 0);
    else if (q === 'A') put('left', X - off - (15 + w + b) * N, mid(24), 15 + b, 0);
    else if (over - 16 * N > LINE) put('down', X - 6 * N, over, 7 - w / 2, -15);                        // the key over the arrow, over his head
    else if (over > LINE) put('down', X - 6 * N, over, X + (16 + w) * N < 1890 ? 16 : -w - 3, 0);       // no room for both: the key beside it
    else if (X < 1300) put('left', X + off + b * N, mid(30), 15, 0);                                    // his hair is at the line above: from the side
    else put('right', X - off - (13 + b) * N, mid(30), -w - 2, 0);
  }
  // "Which one? A / D, J" (chapter 5, at 905): one arrow to each side, and not a word about the right one
  function either(c) { const b = Math.round(Math.abs(Math.sin(tick++ * 0.09)) * 4) * 6; c.save(); c.globalAlpha = 1; c.imageSmoothingEnabled = false; c.drawImage(pic('left'), 270 - b, 872, 78, 78); c.drawImage(pic('right'), 1572 + b, 872, 78, 78); c.restore(); SW.guide.film = { dir: 'both', x: 270, y: 872 }; }
  if (MV.txt) {
    const _txt = MV.txt;
    MV.txt = function (c, s, x, y) { const r = _txt.apply(this, arguments); if (x === 960 && (y === 190 || y === 860 || y === 905) && SW.film && SW.film.on) try { if (y !== 905) moment(c, String(s)); else if (/A \/ D/.test(s)) either(c); } catch (e) { if (!told.film) { told.film = 1; console.error('guide-arrow film', e); } } return r; };
  }

  // the small arrows of chapters 2 to 6 make room for this one
  C.arrow = st => C.add(st, { x: 0, y: 0, front: true, update() { }, draw() { } });
  for (const k of ['rush', 'cask']) { const K = T.KINDS[k], f = K && K.start; if (f) K.start = function () { const r = f.apply(this, arguments), a = T.run.st && T.run.st.arrow; if (a) a.draw = () => { }; return r; }; }

  SW.guide = { F, opt, SPARE, find, step, get cur() { return cur; } };   // for the tests
})();
