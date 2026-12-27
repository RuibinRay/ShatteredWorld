'use strict';
// Shattered Worlds — LEGEND, the fifth Versus bot level (Easy, Normal, Hard, Nightmare, Legend), 2026-12-27.
(function () {
  const SW = window.SW, V = SW.versus, HC = SW.hardcore, CL = SW.clash, D = SW.data, MD = SW.hardcoreMoves || {}, G = SW.game;
  if (!V || !HC || !HC.runRoute || !HC.hitT) return;
  const LV = 4, abs = Math.abs, max = Math.max, min = Math.min, R = Math.random, C = D.combat;
  const FREE = HC.FREE, QUIET = HC.QUIET, TK = ['U', 'u', 'I', 'i', 'O'], SLOT = ['u', 'su', 'i', 'si', 'wo'];
  // P, the numbers it plays by, all set in test rounds. eSpend, eNear, eAwake: what a point of energy is worth in damage (as a rule,
  // close to powering up, powered up). dashT, guardT: how many frames before the blow it dashes or blocks. calm, push: how long it
  // puts up with someone who does not attack and how fast its patience runs out (calm2, push2: with another Legend). chase: after
  // so many frames of walking in it dashes. ring, solo, out, raw: 0 switches that part off, for comparing
  const LG = HC.legend = SW.legend = { on: true, data: SW.legendData || {}, rec: null, eps: 0,
    P: { eSpend: 0.5, eNear: 0.9, eAwake: 1.9, save: 999, raw: true, rawWait: 40, chgAwake: 64, dashT: 3, guardT: 4, lead: 12, block: 3, fast: 2.5, holdT: 12, calm: 120, push: 0.1, out: 1, outT: 2, ring: 1, chase: 14, calm2: 60, push2: 0.2, solo: 1, horizonD: 60, horizonN: 90 } };
  const lvOf = f => (f.lv !== undefined ? f.lv : V.diff);
  LG.is = f => !!(f && f.bot && LG.on && HC.on && lvOf(f) === LV);

  // ---------- the hero's own moves ----------
  const costOf = (h, n) => { if (n === 3) return 100; if (n === 4) return (SW.signature && SW.signature.COST) || 75; const H = D.heroes[h], a = H && H.kit && D.abilities[H.kit[n]]; return a && a.cost !== undefined ? a.cost : [25, 50, 50][n]; };
  const mv = (h, n) => (MD[h] || {})[TK[n]];
  const ready = (f, n) => !!mv(f.hero, n) && f.state.energy >= costOf(f.hero, n) && !((f.p.cd || {})[SLOT[n]] > 0);
  const lands = (f, n, dx) => { const m = mv(f.hero, n); return m ? HC.hitT(m, dx) : -1; };
  const kindOf = (f, n) => (CL && CL.kindOf ? CL.kindOf(f.hero, n) : '-');
  const kinds = (f, k) => { const r = []; for (let n = 0; n < 5; n++) if (kindOf(f, n) === k) r.push(n); return r; };
  const ringed = f => !!(CL && CL.on && CL.HERO && !CL.HERO[f.hero]);
  function hpMax(f) { const keep = G.state; G.state = f.state; try { return f.p.hpMax(); } finally { G.state = keep; } }
  const share = f => max(0, f.state.hp) / hpMax(f);

  // ---------- memory of this round ----------
  function mem(f) { let g = f.lg; if (!g || g.p !== f.p) g = f.lg = { p: f.p, ev: null, plan: null, opened: false, first: '', pend: [], pf: f.pfT }; return g; }
  const count = (f, k) => { const s = f.lgs || (f.lgs = {}); s[k] = (s[k] || 0) + 1; };

  // ---------- reading the other fighter ----------
  // frames it is stuck in what it is doing (it cannot guard, dodge or hit back until then)
  function busyFor(o) {
    const q = o.p, s = q.state;
    if (s === 'attack' || s === 'airatk') return q.atk ? max(0, q.atk.dur - q.st) : 0;
    if (s === 'dash') return max(0, 11 - q.st);
    if (QUIET[s]) return 0;
    const sk = o.sk, m = sk && mv(o.hero, sk.n);
    if (m && m.rec > 0) return max(0, m.rec - ((q.t || 0) - sk.t0));
    return s === 'cast' ? max(0, 20 - q.st) : 4;
  }
  function moveKey(o, th) {
    const q = o.p, s = q.state, sk = o.sk ? TK[o.sk.n] : '_';
    if (th.src === 'shot') return 's' + sk; if (th.src === 'thing') return 't' + sk;
    if (s === 'attack' && q.atk) { const a = q.atk; if (a.grab) return 'T'; if (a === C.launcher) return 'L'; if (a === C.sweep) return 'W'; return q.comboSet && q.comboSet().indexOf(a) === 3 ? 'H' : 'J'; }
    if (s === 'airatk') return 'A';
    return s === 'ult' ? 'X' : 'b' + sk;
  }
  // when the next blow lands. A swing, an ultimate and anything flying are read off the screen (HC.threat); a skill is read by
  // its own clock: the frames after its start on which it has been seen to land, and how far it reaches (data.hit)
  const still = { state: { value: 'idle' } };
  function danger(f, o) {
    const q = o.p, s = q.state, sk = o.sk, T = LG.data.hit && LG.data.hit[o.hero];
    if (s === 'attack' || s === 'airatk' || s === 'ult' || !T) { const r = HC.threat(f, o); if (r.src === 'body' && q.atk && q.atk.box) r.exit = q.atk.box[0] + q.atk.box[2] + f.p.w / 2 + 9 - abs(q.x - f.p.x); return r; }
    const age = sk ? (q.t || 0) - sk.t0 : 999, W = sk && age >= 0 && age < 140 && !sk.dead && sk.kind !== '*' || (sk && CL.HERO[o.hero] && age < 140) ? T[TK[sk.n]] : null;
    const known = !!W || (sk && age < 60 && T), th = known && !QUIET[s] ? HC.threat(f, { p: Object.create(q, still), shots: o.shots, ents: o.ents, hero: o.hero }) : HC.threat(f, o);
    if (!W) return th;
    const p = f.p, adx = abs(q.x - p.x), front = (p.x - q.x) * q.face > -6;
    for (const w of W) {
      if (w[1] < age + 1 || adx > w[2] || (w[3] && !front) || abs(q.y - p.y) > 90) continue;
      const t = max(0, w[0] - age); if (t < th.t) { th.t = t; th.src = 'body'; th.skill = true; th.end = w[1] - age; th.exit = w[2] - adx; th.ub = th.grab = kindOf(o, sk.n) === 'G' && !sk.landed; } break;
    }
    return th;
  }
  // the first moment the skill it has started can land at this distance (999: none, or it is past)
  function soonest(o, adx) {
    const sk = o.sk, T = LG.data.soon && LG.data.soon[o.hero], r = sk && !sk.dead && T && T[TK[sk.n]]; if (!r) return 999;
    const age = (o.p.t || 0) - sk.t0, b = adx < 40 ? 0 : adx < 80 ? 2 : adx < 140 ? 4 : 6, a0 = r[b], a1 = r[b + 1];
    return a0 < 0 || age < 0 || age > min(a1, a0 + 8) ? 999 : max(0, a0 - age);
  }
  const bucket = x => (x < 30 ? 0 : x < 56 ? 1 : x < 92 ? 2 : x < 150 ? 3 : 4);
  function read(f, o) {
    const p = f.p, q = o.p, S = f.state, dx = q.x - p.x, adx = abs(dx), th = danger(f, o);
    const openT = max(o.stunT > 0 ? o.stunT : 0, q.state === 'hurt' ? (q.hurtLen || 18) - q.st : 0, q.state === 'hurt' && !q.onGround ? 4 : 0);
    if (q.state === 'ult' && S.energy < 1) th.ub = true;
    const reach = HC.reachOf(p), first = HC.firstHit(p), face = (dx > 0 ? 1 : -1) === p.face, gap = adx - reach;
    const walk = gap <= 0 ? 0 : gap / 2.1 + 3, viaDash = p.dashCd <= 0 && adx > 72 ? 12 + max(0, adx - 66 - reach) / 2.1 : 999;   // frames to get into reach, on foot or with a dash
    return { p, q, S, dx, adx, dy: q.y - p.y, th, openT, open: openT > 0 && q.state !== 'slip', busy: busyFor(o), soon: soonest(o, adx), to: dx > 0 ? 'right' : 'left', away: dx > 0 ? 'left' : 'right', face,
      gap, walk, viaDash, need: min(walk, viaDash) + first + (face ? 0 : 1), reach, first, can: FREE[p.state] && p.state !== 'charge', cd: p.cd || {}, wall: dx > 0 ? p.x < 44 : p.x > V.zone.pw - 44, back: dx > 0 ? p.x : V.zone.pw - p.x };
  }

  // ---------- pressing ----------
  const tap = (f, k, key) => { if (!(f.inp.prev || {})[key]) { k[key] = true; return true; } return false; };
  function begin(f, r, mr, wh) { const h = f.hc; h.r = r; h.ri = 0; h.tk = null; h.whiffT = wh || 0; h.mr = mr || 0; }
  function go(f, k, r, mr, wh, why) { begin(f, r, mr, wh); HC.runRoute(f, k); f.hc.why = why + '  ' + HC.notation(r); f.hc.whyT = V.t; struck(f); return true; }
  function struck(f) { const g = f.lg; if (!g.opened) { g.opened = true; if (!g.first) { g.first = 'hit'; count(f, 'openHit'); } } }
  const say = (f, w) => { f.hc.why = w; f.hc.whyT = V.t; };
  function guard(f, k, c) {   // frame-perfect: a fresh guard for each hit
    const p = c.p, th = c.th; if (!f.lg.opened) return false;   // the first thing it does in a round is attack
    if (p.state === 'guard' && !(th.big && th.t <= 2) && ((p.guardT > 5 && (th.t >= 1 || th.src !== 'body')) || (p.guardT > 6 && !(th.t === 0 && th.src === 'body')))) return true;   // let go for a frame: the next one is perfect again
    k.down = true; const g = f.lg; if (p.state !== 'guard') { count(f, 'guard'); if (!g.first) { g.first = 'guard'; count(f, 'openGuard'); } }
    say(f, 'GUARD'); return true;
  }
  function dash(f, k, dir, why) { k[dir] = true; delete k.down; delete k.up; if (tap(f, k, 'dash')) { count(f, 'dash'); if (!f.lg.first) { f.lg.first = 'dodge'; count(f, 'openDodge'); } } say(f, why); return true; }

  // ---------- which combo ----------
  const worth = f => { const S = f.state; return f.p.awakeT > 60 ? LG.P.eAwake : S.energy >= LG.P.save && S.energy < 300 ? 1.6 : S.awaken > 70 ? LG.P.eNear : LG.P.eSpend; };
  const Tcls = T => (T > 26 ? 'l' : T > 12 ? 'm' : 's');
  // the hero's combos (js/hardcore-data.js), and for each one with a jump in it the same combo without its second, airborne half:
  // up there it can neither guard nor step aside, and which of the two pays is learned hero by hero
  const RL = {}, SK = { U: 25, u: 50, I: 50, i: 100, O: 75 }, sum = (r, w) => r.split('').reduce((a, t) => a + w(t), 0);
  function combos(h) {
    if (RL[h]) return RL[h]; const L = (HC.data.routes[h] || []).slice();
    for (const r of L.slice()) { const i = r.r.indexOf('K'), q = r.r.slice(0, i); if (i < 3 || L.some(x => x.r === q)) continue; const hit = t => (t === 'K' ? 0 : SK[t] ? 2 : 1), all = sum(r.r, t => SK[t] || 0); L.push({ r: q, dmg: Math.round(r.dmg * sum(q, hit) / sum(r.r, hit)), cost: all ? Math.round(r.cost * sum(q, t => SK[t] || 0) / all) : 0 }); }
    return (RL[h] = L);
  }
  function route(f, o, T, quiet) {
    const p = f.p, S = f.state, cd = p.cd || {}, list = combos(f.hero); let best = null; const M = LG.data.cmb && (LG.data.cmb[f.hero] || {})[Tcls(T)], pool = [];
    const kill = o.state.hp, lam = worth(f);   // what a point of energy is worth in damage: awake, 100 of them are an ultimate
    for (const r of list) {
      if (r.cost > S.energy + 4) continue;
      let ok = true; for (const t of r.r) { const n = TK.indexOf(t); if (n >= 0 && cd[SLOT[n]] > 4) { ok = false; break; } if (t === 'X') ok = false; } if (!ok) continue;
      const v = M && M[r.r], d = v !== undefined ? v : M && M['*'] !== undefined ? M['*'] : r.dmg * 0.6, s = d >= kill * 1.15 ? 1e4 - r.cost : d - r.cost * lam;   // (in a fight a combo lands about 60% of what it does to a dummy)
      pool.push(r.r); if (!best || s > best.s) best = { s, r: r.r, d, cost: r.cost };
    }
    if (LG.eps && !quiet && pool.length && R() < LG.eps) { const r = pool[R() * pool.length | 0]; if (LG.rec) note(f, o, 'C', f.hero + '|' + Tcls(T), r, 170); return r; }
    if (LG.rec && best && !quiet) note(f, o, 'C', f.hero + '|' + Tcls(T), best.r, 170);
    const x = HC.ultReady(f), ux = 0.47 * hpMax(o);
    if (x && T > 8 && (ux * 0.9 >= kill || f.p.awakeT > 0 || !best || best.d < ux * 0.8)) return 'X';
    return best ? best.r : 'JJJU';
  }

  // ---------- hit: out of the combo ----------
  function pick(f, o, kind, key, opts, dflt, len) {   // a learned choice: the option that has paid best here (or a random one while training)
    let a = null; if (LG.eps && R() < LG.eps) a = opts[R() * opts.length | 0];
    else { const row = (LG.data[kind] || {})[key]; if (row) { let b = null; for (const x of opts) if (row[x] !== undefined && (!b || row[x] > b.v)) b = { x, v: row[x] }; if (b) a = b.x; } }
    if (a === null) a = dflt; if (LG.rec) note(f, o, kind, key, a, len); return a;
  }
  function escape(f, o, k, c) {
    const p = c.p, q = c.q, S = c.S, g = f.lg; f.hc.r = null; f.hc.mr = 0; g.plan = null; g.ev = null;
    if (p.cfLocked) return say(f, 'HIT');
    if (!p.onGround) {   // in the air a recovery is free: which way
      if (p.st < 6) { g.ra = null; return; }
      if (!g.ra) g.ra = pick(f, o, 'air', bucket(c.adx) + (c.busy > 2 ? 'b' : FREE[q.state] ? 'f' : 'x'), ['a', 't', 'n'], 'a', 60);
      if (g.ra === 'n') return; k[g.ra === 'a' ? c.away : c.to] = true; if (tap(f, k, 'dash')) count(f, 'airrec'); say(f, 'AIR RECOVERY'); return;
    }
    if (S.energy < 60 || c.adx > 130) return;
    if (g.hs !== g.hn) { g.hs = g.hn; g.hp = pick(f, o, 'hurt', gen(moveKey(o, { src: '' })) + (S.energy < 120 ? 0 : S.energy < 220 ? 1 : 2) + (S.awaken > 70 || p.awakeT > 0 ? 'w' : '-'), ['s', 'n'], 's', 80); }
    if (g.hp === 's') { k.down = true; if (tap(f, k, 'dash')) count(f, 'slip'); say(f, 'SLIP OUT'); }
  }

  // ---------- a combo in progress ----------
  function running(f, o, k, c) {
    const h = f.hc, p = c.p, q = c.q, th = c.th;
    if (p.state === 'attack' && p.atk && p.connected && p.dashCancel && p.dashCd <= 0 && p.st > p.atk.hitAt + 2 && th.t <= LG.P.outT && (th.src === 'shot' || th.src === 'thing' || (LG.P.out && !c.open))) { h.r = null; h.tk = null; count(f, 'cancel'); return dash(f, k, c.to, 'DASH OUT OF THE SWING'); }
    if (!h.r) return false;
    if (h.whiffT > 0) { h.whiffT--; if (c.open) h.whiffT = 0; }
    const on = c.open || (h.whiffT > 0 && (c.busy > 0 || HC.recovery(q) > 0 || q.state === 'hurt')) || (h.mr > 0 && h.mr-- > 0);
    const aura = o.shots.find(s => s.isHalo && !s.gone && (s.t || 0) < 352);
    if (on && !(th.src === 'shot' && th.t <= 3 && c.can) && !(aura && h.r !== 'T') && HC.runRoute(f, k)) return true;
    h.r = null; h.tk = null; return false;
  }

  // ---------- the other fighter cannot answer: hit it ----------
  function punish(f, o, k, c) {
    const { p, q, S, adx, dy, first, th, need } = c, T = c.open ? c.openT : c.busy;
    if (T <= 0 || !c.can || q.state === 'ult' || q.state === 'awaken' || q.state === 'slip' || q.iframes > T) return false;
    if (!c.open && (th.t <= first || (q.state === 'dash' && q.st < 4))) return false;
    if (dy < -28 && q.onGround && p.onGround && T > 24) { tap(f, k, 'jump'); k[c.to] = true; return true; }
    if (dy > 28 && q.onGround && p.onGround && T > 24) { k.down = true; tap(f, k, 'jump'); if (adx > 20) k[c.to] = true; return true; }
    if (!p.onGround) return false;
    if (need <= T + 1 && (c.open || ((th.t > need || th.t > T) && need < c.soon))) {
      if (c.gap > 0) { k[c.to] = true; if (c.viaDash < c.walk && tap(f, k, 'dash')) count(f, 'dashIn'); say(f, 'RUN IN'); return true; }
      if (!q.onGround && dy < -40) { if (!c.face) k[c.to] = true; say(f, 'WAIT FOR IT TO FALL'); return true; }
      if (!c.face) { k[c.to] = true; return true; }
      return go(f, k, route(f, o, T), 0, first + 5, c.open ? 'PUNISH' : 'CAUGHT');
    }
    // too far to run: a skill that gets there in time, if it is worth its energy
    if (!c.open && c.soon < 14) return false;
    const L = []; for (let n = 0; n < 5; n++) { if (!ready(f, n)) continue; const t = lands(f, n, adx); if (t >= 0 && t <= T - 1) L.push(String(n)); }
    if (HC.ultReady(f) && MD[f.hero] && MD[f.hero].X) { const t = HC.hitT(MD[f.hero].X, adx); if (t >= 0 && t < T - 1) L.push('X'); }
    if (!L.length) return false;
    if (!c.face) { k[c.to] = true; return true; }
    if (f.lg.far === V.t - 1) { f.lg.far = V.t; return false; }   // decided against it a moment ago
    const a = L.indexOf('X') >= 0 ? 'X' : pick(f, o, 'far', f.hero + '|' + (adx < 90 ? 0 : adx < 150 ? 1 : 2) + (S.energy < 100 ? 0 : S.energy < 200 ? 1 : 2), L.concat('-'), best(f, L, adx), 90);
    if (a === '-') { f.lg.far = V.t; return false; }
    return go(f, k, a === 'X' ? 'X' : TK[+a], 8, 0, 'FROM RANGE');
  }
  function best(f, L, adx) { let b = null; for (const a of L) { const n = +a, s = mv(f.hero, n).dmg - lands(f, n, adx) * 0.4; if (!b || s > b.s) b = { a, s }; } return b.a; }

  // ---------- the ring: grab beats counter beats long range beats power beats grab (js/clash.js) ----------
  // it sees which skill the other one has just started and throws the kind that beats it, if one gets there in time: a shot into
  // a power skill while it winds up, a power skill into a grab, a grab through a counter. (A counter against a shot is one of
  // the answers below: it has to wait until the shot arrives.) Whether that pays, and with which skill, is learned
  const BEATS = { P: 'R', G: 'P', C: 'G' };
  function ring(f, o, k, c) {
    const s = o.sk, g = f.lg, want = s && BEATS[s.kind]; if (!LG.P.ring || !want || g.rk === s || !c.can || !c.p.onGround || abs(c.dy) > 30 || !ringed(f) || !ringed(o) || !CL.live(o)) return false;
    const L = []; for (let n = 0; n < 5; n++) { if (kindOf(f, n) !== want || !ready(f, n)) continue; const t = lands(f, n, c.adx); if (s.kind === 'G' ? c.th.t <= 14 : t >= 0 && t < (s.kind === 'C' ? 24 : min(c.th.t, 30))) L.push(String(n)); }
    if (!L.length) return false; if (!c.face) { k[c.to] = true; return true; }
    g.rk = s; const a = pick(f, o, 'ring', f.hero + '|' + s.kind + bucket(c.adx), L.concat('-'), best(f, L, c.adx), 90); if (a === '-') return false;
    g.ev = null; g.plan = null; count(f, 'ring'); return go(f, k, TK[+a], 10, 0, 'RING');
  }

  // ---------- something is coming: get out of its way ----------
  // answers: d dash through it, b dash back, j jump away, o jump over, s slip behind (60 energy), g guard, c hit first,
  //          k the hero's own counter skill, w walk out of reach
  const ANS = 'dbjosgcw';
  function able(f, o, a, c) {
    const { p, S, th } = c;
    if (a === 'd' || a === 'b') return p.dashCd <= max(0, th.t - 1) && (p.onGround || !p.airDash) && !(a === 'b' && c.back < 40);
    if (a === 'j' || a === 'o') return p.onGround && th.t >= 2;
    if (a === 's') return S.energy >= 60;
    if (a === 'g') return p.onGround && !th.grab && !th.ub;
    if (a === 'c') return p.onGround && th.src === 'body' && c.need <= th.t && !(c.q.iframes > 0) && c.q.onGround;
    if (a === 'w') return p.onGround && !c.wall && th.exit > 0 && th.exit < (th.t - 1) * 2 && th.exit < c.back - 14;
    if (a[0] === 'k') return p.onGround && ready(f, +a[1]);
    return false;
  }
  const gen = key => key.replace(/^([bst])[UuIiO_]/, '$1*');
  function defKey(o, c) { return moveKey(o, c.th) + bucket(c.adx); }
  const EARLY = 'dsck';   // before its own first attack: through it, behind it, or first; never a block, never backwards
  function choose(f, o, c) {
    const early = !f.lg.opened, opts = ANS.split('').concat(kinds(f, 'C').map(n => 'k' + n)).filter(a => (!early || EARLY.indexOf(a[0]) >= 0) && able(f, o, a, c)); if (!opts.length) return early ? '' : 'g';
    if (LG.eps && R() < LG.eps) return opts[R() * opts.length | 0];
    const T = LG.data.def, key = defKey(o, c), row = T && ((T[o.hero] || {})[key] || (T['*'] || {})[gen(key)]), K = LG.data.cnt && LG.data.cnt[f.hero];
    if (row) { let b = null; for (const a of opts) { let v = a[0] === 'k' ? K && (K[gen(key)] || {})[a] : row[a]; if (v === undefined) continue; if (a === 'g') v -= LG.P.block; if (!b || v > b.v) b = { a, v }; } if (b) return b.a; }
    for (const a of ['c', 'w', 'd', 'b', 'g', 's', 'j']) if (opts.indexOf(a) >= 0) return a;
    return opts[0];
  }
  function defend(f, o, k, c) {
    const g = f.lg, { p, q, th } = c; let e = g.ev;
    if (e && (V.t > e.until || (e.done && th.t > 40))) e = g.ev = null;
    if (!e) {
      if (th.t > (c.open ? LG.P.dashT : LG.P.lead) || !c.can || (c.open && th.src === 'body')) return false;
      const a = choose(f, o, c); if (!a) return false;
      e = g.ev = { a, t0: V.t, until: V.t + th.t + 12, key: defKey(o, c), st: q.state, done: false };
      count(f, 'a_' + a[0]); if (LG.rec) { if (a[0] === 'k') note(f, o, 'K', f.hero + '|' + gen(e.key), a, LG.P.horizonD); else note(f, o, 'D', o.hero + '|' + e.key, a, LG.P.horizonD); }
    }
    if (e.done) {   // answered already: whatever still comes of it is dashed again if the dash is back, else blocked
      if (th.t > LG.P.guardT || !c.can) return false;
      if (p.dashCd <= 0 && th.t <= LG.P.dashT) return dash(f, k, c.back > 60 ? c.away : c.to, 'OUT');
      return p.onGround && !th.ub && !th.grab ? guard(f, k, c) : false;
    }
    const a = e.a[0], soon = th.t <= LG.P.dashT;
    if (a === 'd' || a === 'b') { if (!soon) { if (!c.face && th.t > 5) k[c.to] = true; say(f, 'READ IT'); return true; } if (p.dashCd > 0) { e.a = 'g'; } else { e.done = true; return dash(f, k, a === 'd' ? c.to : c.away, a === 'd' ? 'DASH THROUGH' : 'DASH BACK'); } }
    if (a === 's') { if (!soon) return true; e.done = true; k.down = true; if (tap(f, k, 'dash')) count(f, 'slip'); say(f, 'SLIP BEHIND'); return true; }
    if (a === 'j' || a === 'o') { e.done = true; k[a === 'j' ? c.away : c.to] = true; if (tap(f, k, 'jump')) count(f, 'jump'); say(f, a === 'j' ? 'JUMP AWAY' : 'JUMP OVER'); return true; }
    if (a === 'w') { if (th.t > 1 && th.exit > -2) { k[c.away] = true; if (!e.w) { e.w = 1; count(f, 'step'); } say(f, 'STEP OUT'); return true; } e.a = p.dashCd <= 0 ? 'd' : 'g'; return e.a === 'd' ? defend(f, o, k, c) : guard(f, k, c); }
    if (a === 'c') { if (c.gap > 0 && th.t >= c.first) { k[c.to] = true; say(f, 'IN BEFORE IT'); return true; } if (!c.face) { k[c.to] = true; return true; } e.done = true; count(f, 'first'); return go(f, k, route(f, o, 6), 0, c.first + 5, 'HIT FIRST'); }
    if (a === 'k') { const n = +e.a[1]; if (th.t > 8) return true; if (!c.face) { k[c.to] = true; return true; } e.done = true; count(f, 'counter'); return go(f, k, TK[n], 10, 0, 'COUNTER'); }
    if (th.t > LG.P.guardT) return true;
    if (!p.onGround || th.ub || th.grab || !g.opened) { if (p.dashCd <= 0) { e.done = true; return dash(f, k, c.to, 'DASH THROUGH'); } if (p.onGround && g.opened) { k[c.away] = true; tap(f, k, 'jump'); return true; } return false; }
    return guard(f, k, c);
  }
  function vsUlt(f, o, k, c) {   // an ultimate: guard each hit fresh; with no energy left a guard does not hold, so get out of it
    const { p, th, S } = c; if (c.q.state !== 'ult') return false;
    if (!c.can) return true; if (th.t > 6) return true;
    if (th.ub || !p.onGround) { if (S.energy >= 60) { k.down = true; tap(f, k, 'dash'); return true; } if (p.dashCd <= 0) return dash(f, k, c.away, 'OUT OF THE ULTIMATE'); return true; }
    return th.t <= LG.P.guardT ? guard(f, k, c) : true;
  }

  // ---------- the ultimate ----------
  // it cannot be hit out of it once it starts, so the best moment is while the other one is committed to something: it cannot
  // guard then. Ready and nothing of the kind in sight, it waits a little and goes anyway
  function ultimate(f, o, k, c) {
    const g = f.lg, { p, q, th } = c;
    if (!LG.P.raw || !HC.ultReady(f) || !c.can || !p.onGround || q.state === 'ult' || q.state === 'awaken' || q.state === 'slip' || q.phaseT > 0) { g.ux = 0; return false; }
    const m = (MD[f.hero] || {}).X, t = m ? HC.hitT(m, c.adx) : 10; if (t < 0 && c.adx > 60) return false;
    g.ux = (g.ux || 0) + 1; const tied = c.busy >= 8 || (q.state === 'dash') || (!q.onGround && q.state !== 'hurt') || (c.open && c.openT > 6), hot = th.t <= 2 && th.t >= 1;
    if (!(tied || hot || g.ux > LG.P.rawWait)) return false;
    if (!c.face) { k[c.to] = true; return true; }
    g.ux = 0; g.plan = null; g.ev = null; count(f, 'ult'); return go(f, k, 'X', 12, 0, 'ULTIMATE');
  }
  function powerUp(f, k, c) { if (!(c.S.awaken >= 100) || c.p.awakeT > 0 || !c.can || !c.p.onGround || c.open) return false; if (tap(f, k, 'awaken')) count(f, 'power'); say(f, 'POWER UP'); return true; }

  // ---------- the plan: what to do next when nothing is happening ----------
  // S go in with a string, T go in and throw, Y jump in, 0-4 that skill from here, X the ultimate, c charge, w wait just
  // out of reach, b step away
  function cls(c) { const s = c.q.state; return !c.q.onGround ? 'a' : s === 'guard' ? 'g' : s === 'charge' ? 'c' : s === 'dash' ? 'd' : 'n'; }
  function plans(f, o, c) {
    const L = ['Y', 'w', 'v', 'n']; if (c.gap <= 8) L.push('S'); if (c.adx <= 40) L.push('T'); if (c.adx > 70 && c.S.energy < 260) L.push('c'); if (!c.wall && c.adx < 120) L.push('b');
    for (let n = 0; n < 5; n++) if (ready(f, n) && lands(f, n, c.adx) >= 0) L.push(String(n));
    if (HC.ultReady(f) && c.adx < 220) L.push('X'); return L;
  }
  function pickPlan(f, o, c) {
    const L = plans(f, o, c), key = bucket(c.adx) + cls(c);
    if (LG.eps && R() < LG.eps) return L[R() * L.length | 0];
    const T = LG.data.neu, row = T && (T[f.hero] || {})[key], save = worth(f) > 1.5 ? 0.03 : 0;
    // waiting is worth what the tables say only against someone who attacks again soon: the longer the other one just stands,
    // blocks, charges or keeps away, the less it is worth, until Legend goes in (two Legends would wait for each other all
    // round: they lose their patience sooner)
    const two = LG.is(o), dull = min(20, max(0, V.t - (f.lg.oa || 0) - (two ? LG.P.calm2 : LG.P.calm)) * (two ? LG.P.push2 : LG.P.push)), idle = a => WAITS[a] || (a === 'n' && c.gap <= 1);   // ('n' within reach is standing there)
    if (row) { let b = null; for (const a of L) { const v = row[a]; if (v === undefined) continue; const s = v + R() * 1.2 - (a >= '0' && a <= '4' ? costOf(f.hero, +a) * save : 0) - (idle(a) ? dull : 0); if (!b || s > b.s) b = { a, s }; } if (b) return b.a; }
    // no table yet: grabs at someone on the ground, a shot from afar, else wait for it to move
    for (let n = 0; n < 5; n++) if (kindOf(f, n) === 'G' && ready(f, n) && c.q.onGround) { const t = lands(f, n, c.adx); if (t >= 0 && t < 28) return String(n); }
    if (c.adx > 150 && c.S.energy < 150) return 'c';
    if (c.adx > 110) { for (const n of [3, 4, 2, 0, 1]) if (ready(f, n) && lands(f, n, c.adx) >= 0 && c.S.energy > costOf(f.hero, n) + 60) return String(n); return 'w'; }
    return R() < 0.7 ? 'w' : R() < 0.5 ? 'S' : 'T';
  }
  const WAITS = { w: 1, v: 1, b: 1, c: 1 }, ACTS = { attack: 1, airatk: 1, cast: 1, rush: 1, throw: 1, ult: 1, wave: 1 };
  const LEN = { n: 40, S: 46, T: 46, Y: 44, c: 40, w: 24, v: 30, b: 14, X: 10 };
  function neutral(f, o, k, c) {
    const g = f.lg, { p, q, S, adx } = c;
    // awake, a hundred points of energy are another ultimate: charge for it whenever there is room
    if (p.awakeT > 90 && S.energy < 100 && adx > LG.P.chgAwake && c.th.t > 14 && p.onGround) { k.attack = true; k.jump = true; g.plan = null; say(f, 'CHARGE'); return; }
    if (p.state === 'charge' && (c.th.t <= 14 || adx < 60)) { g.plan = null; return; }   // let go: it takes a frame to be able to move
    if (q.state === 'guard' && q.guardT > LG.P.holdT && g.opened && p.onGround) {   // sitting behind its guard: that is what grabs are for
      for (let n = 0; n < 5; n++) if (kindOf(f, n) === 'G' && ready(f, n) && lands(f, n, adx) >= 0) { if (!c.face) { k[c.to] = true; return; } count(f, 'grab'); go(f, k, TK[n], 10, 0, 'GRAB'); return; }
      if (adx > 26) { k[c.to] = true; if (adx > 92 && p.dashCd <= 0) tap(f, k, 'dash'); } else if (!c.face) k[c.to] = true; else { count(f, 'grab'); go(f, k, 'T', 8, 0, 'THROW'); } return;
    }
    let pl = g.plan;
    if (!pl || V.t > pl.until) {
      const a = !g.opened ? opening(f, o, c) : pickPlan(f, o, c);
      pl = g.plan = { a, t0: V.t, until: V.t + (LEN[a] || 12) }; count(f, 'p' + a);
      if (LG.rec) note(f, o, g.opened ? 'N' : 'O', g.opened ? f.hero + '|' + bucket(adx) + cls(c) : f.hero + '|open', a, LG.P.horizonN);
    }
    const t = V.t - pl.t0, a = pl.a, near = adx <= c.reach + 1;
    if (!p.onGround) { if (a === 'Y') { k[c.to] = true; if (p.vy > -1 && adx < 60) { if (tap(f, k, 'attack')) struck(f); } } return; }
    if (a >= '0' && a <= '4') { const n = +a; if (!c.face) { k[c.to] = true; return; } pl.until = V.t; if (!ready(f, n)) return; go(f, k, TK[n], 10, 0, 'SKILL'); return; }
    if (a === 'X') { if (!c.face) { k[c.to] = true; return; } pl.until = V.t; go(f, k, 'X', 10, 0, 'ULTIMATE'); return; }
    // (walking after someone who walks away gets nowhere: after a moment it dashes)
    if (a === 'n') { if (!near) { k[c.to] = true; if ((adx > 110 || (LG.P.chase && t > LG.P.chase && adx > 56)) && p.dashCd <= 0 && c.busy < 1) tap(f, k, 'dash'); say(f, 'CLOSE IN'); return; } pl.until = t < 8 ? pl.t0 + 8 : V.t; if (!c.face) k[c.to] = true; return; }
    if (a === 'S') { if (!near) { k[c.to] = true; if (adx > 88 && p.dashCd <= 0) tap(f, k, 'dash'); say(f, 'GO IN'); return; } if (!c.face) { k[c.to] = true; return; } pl.until = V.t; go(f, k, route(f, o, 0), 26, 0, 'STRING'); return; }
    if (a === 'T') { if (adx > 30) { k[c.to] = true; if (adx > 92 && p.dashCd <= 0) tap(f, k, 'dash'); say(f, 'IN FOR A THROW'); return; } if (!c.face) { k[c.to] = true; return; } pl.until = V.t; go(f, k, 'T', 8, 0, 'THROW'); return; }
    if (a === 'Y') { k[c.to] = true; if (adx < 110 && t < 40) tap(f, k, 'jump'); say(f, 'JUMP IN'); return; }
    if (a === 'c') { if (S.energy >= 290 || adx < 60) { pl.until = V.t; return; } k.attack = true; k.jump = true; say(f, 'CHARGE'); return; }
    if (a === 'b') { if (c.wall) { pl.until = V.t; return; } k[c.away] = true; if (t < 2 && p.dashCd <= 0) tap(f, k, 'dash'); say(f, 'STEP AWAY'); return; }
    // wait: hold the distance where its blows fall short and ours do not have far to go
    const want = a === 'v' ? 128 : c.reach + 34; if (adx > want + 10) k[c.to] = true; else if (adx < want - 10 && !c.wall) k[c.away] = true; else if (!c.face) k[c.to] = true; say(f, 'WATCH');
  }
  // the first move of the round is always an attack
  function opening(f, o, c) {
    if (LG.eps && R() < LG.eps) { const L = ['S', 'Y', 'T']; for (let n = 0; n < 5; n++) if (ready(f, n) && lands(f, n, c.adx) >= 0) L.push(String(n)); return L[R() * L.length | 0]; }
    const T = LG.data.open, r = T && T[f.hero]; if (r) { let b = null; for (const a in r) { const far = a >= '0' && a <= '4'; if (far && (!ready(f, +a) || lands(f, +a, c.adx) < 0)) continue; const s = r[a] + (far ? LG.P.fast : 0) + R() * 1.5; if (!b || s > b.s) b = { a, s }; } if (b) return b.a; }
    let b = null; for (let n = 0; n < 5; n++) { if (!ready(f, n)) continue; const t = lands(f, n, c.adx); if (t < 0) continue; const s = mv(f.hero, n).dmg - t * 0.5; if (!b || s > b.s) b = { n, s }; }
    return b ? String(b.n) : 'S';
  }

  // ---------- learning: what each choice was worth, `len` frames later (tools/legend/train.mjs asks for it) ----------
  function note(f, o, kind, key, a, len) { f.lg.pend.push({ kind, key, a, at: V.t + len, m: share(f), y: share(o), e: f.state.energy, oe: o.state.energy, w: aw(f), ow: aw(o) }); }
  const aw = f => (f.p.awakeT > 0 ? 100 + f.p.awakeT / 9 : f.state.awaken);
  function settle(f, o, end) {
    const L = f.lg.pend; for (let i = L.length - 1; i >= 0; i--) { const n = L[i]; if (!end && V.t < n.at) continue; L.splice(i, 1);
      const v = (n.y - share(o)) * 100 - (n.m - share(f)) * 100, id = n.kind + '|' + n.key + '|' + n.a, s = LG.rec[id] || (LG.rec[id] = [0, 0, 0, 0, 0]);
      s[0]++; s[1] += v; s[2] += (f.state.energy - n.e) - (o.state.energy - n.oe); s[3] += (aw(f) - n.w) - (aw(o) - n.ow); s[4] += v * v; }
  }

  // ---------- the brain ----------
  LG.think = function (f, o, k) {
    const p = f.p, q = o.p, h = f.hc || (f.hc = { t: 0 }); h.prm = h.prm || HC.params(f.hero); h.t = (h.t || 0) + 1;
    if (HC.test) return HC.think(f, o, k);
    const g = mem(f); if (LG.rec) settle(f, o, !q || q.dead || p.dead);
    if (!q || q.dead || p.dead) return;
    if (f.pfT !== g.pf) { g.pf = f.pfT; count(f, 'perfect'); }
    if (ACTS[q.state]) g.oa = V.t;   // when the other one last attacked
    const c = read(f, o);
    if (p.state === 'hurt' && !g.hurt) { g.hn = (g.hn || 0) + 1; count(f, 'hurt'); }
    g.hurt = p.state === 'hurt';
    if (p.state === 'hurt') return escape(f, o, k, c);
    if (running(f, o, k, c)) return;
    if (vsUlt(f, o, k, c)) return;
    if (powerUp(f, k, c)) return;
    if (ultimate(f, o, k, c)) return;
    if (ring(f, o, k, c)) return;
    if (defend(f, o, k, c)) return;
    if (punish(f, o, k, c)) return;
    if (!FREE[p.state]) return;
    neutral(f, o, k, c);
  };
  // js/clash-bots.js thinks for every bot before its own brain does. A Legend answers skills in its own way (ring, defend): left
  // on, the other one would drop whatever a Legend had just begun each time a skill starts
  if (CL && CL.think) { const _ct = CL.think; CL.think = function (f) { if (LG.P.solo && LG.is(f)) return; return _ct.apply(this, arguments); }; }
  Object.assign(LG, { read, busyFor, moveKey, bucket, route, share, hpMax, settle });
})();
