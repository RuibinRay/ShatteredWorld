'use strict';
// Shattered Worlds — The Thorn King, the last file: the drawing layers that load after the heroes (their own strokes, skill
// marks, emblems, ultimate stages, weights, kinds of skill, throws) each keep a table by hero. A hero of the second book
// writes what they need into its own file (def.look), and this puts it where it is read. Loaded after everything else.
//   look: { stage, blow (js/ult-stage.js) | chain, matter (js/strike-plus.js) | form (js/skill-plus.js) | motifs { skill: motif }
//   (js/skillanim.js) | emblem (js/skill-show.js) | own, debris (js/emblems.js) | swing, pose (js/herostyle.js) | weight
//   (js/heft.js) | kinds, throws { slot: throw }, grabs { name: drawing } (js/clash.js, js/grab-show.js) | ultForm (js/ult-grand.js)
//   | bal [damage, health] (js/versus-balance.js), and where long combos would make small hits necessary
//   [damage, health, from, k]: after `from` hits of a combo each further one deals k of its damage (js/dmg-floor.js) }
(function () {
  const SW = window.SW, TH = SW.thorn, G = SW.game, V = SW.versus, HR = SW.data.heroes, K = SW.skillfx, P = SW.Player && SW.Player.prototype; if (!TH || !P) return;
  const put = (o, k, v) => { if (o && v !== undefined) Object.defineProperty(o, k, Object.assign({ configurable: true, enumerable: true }, typeof v === 'function' && v.live ? { get: v } : { value: v, writable: true })); }, at = (o, k) => (o ? o[k] : null);
  // js/clash.js hides whatever belongs to a skill that has become a throw. What the throw itself puts on the stage (dust, cracks,
  // splinters) belongs to no skill, or nobody would see it
  const unbound = fn => function () { const S = (V.zone || G.zone).shots, n = S.length, r = fn.apply(this, arguments); for (let i = n; i < S.length; i++) S[i]._sk = null; return r; };
  const free = o => { if (o && typeof o.catch === 'function') o.catch = unbound(o.catch); return o; }, hold = SW.clash && SW.clash.Hold && SW.clash.Hold.prototype;   // at the catch, and on every frame of the hold
  if (hold) { const up = hold.update, fr = unbound(up); hold.update = function () { return (HR[this.a.hero].thorn ? fr : up).apply(this, arguments); }; }
  const B = SW.versusBalance, HF = SW.heft, W = {};
  TH.IDS.forEach(id => {
    const L = TH.LOOK[id], st = K && K.styleOf ? K.styleOf(id) : null;
    put(at(SW.ultStage, 'STAGE'), id, L.stage); put(at(SW.ultStage, 'BLOW'), id, L.blow); put(at(SW.strikePlus, 'CHAIN'), id, L.chain); if (st) { put(at(SW.strikePlus, 'MATTER'), st, L.matter); put(at(SW.ultGrand, 'FORM'), st, L.ultForm || 'cross'); }
    put(at(SW.skillPlus, 'FORM'), id, L.form); Object.keys(L.motifs || {}).forEach(k => put(at(SW.skillanim, 'MOTIF'), k, L.motifs[k])); put(at(SW.skillShow, 'E'), id, L.emblem); put(at(SW.emblems, 'OWN'), id, L.own); put(at(SW.emblems, 'DEB'), id, L.debris);
    put(at(SW.herostyle, 'SWING'), id, L.swing); put(at(SW.herostyle, 'POSE'), id, L.pose); if (L.weight) W[id] = L.weight;
    if (SW.clash) { put(SW.clash.KIND, id, L.kinds); Object.keys(L.throws || {}).forEach(n => put(SW.clash.THROW, id + n, L.throws[n])); }
    if (SW.grabShow) Object.keys(L.grabs || {}).forEach(n => put(SW.grabShow.LOOK, n, free(L.grabs[n])));
    if (B && L.bal) { B.DMG[id] = L.bal[0]; B.HP[id] = L.bal[1]; if (L.bal[2] && SW.dmgFloor) SW.dmgFloor.PRO[id] = [L.bal[2], L.bal[3]]; }
    if (SW.apex && TH.FILM[id]) { try { SW.apex.reg(id, { ult: TH.FILM[id](SW.apex) }); } catch (e) { console.error('thorn film', id, e); } }
  });
  if (B && B.apply) B.apply();
  // a hero with a second body (Hugo): while it is out, his skills are of other kinds and weights. TH.FORM2[id] = { on(), kinds, weight }
  const two = id => { const q = TH.FORM2 && TH.FORM2[id]; return q && q.on() ? q : null; }, CL = SW.clash;
  if (HF && HF.OF) { const _of = HF.OF; HF.OF = (id, n) => { const q = two(id), w = q ? q.weight : W[id]; return w ? +(w[n] || 0) : _of(id, n); }; }
  if (CL && CL.kindOf) { const _k = CL.kindOf; CL.kindOf = (id, n) => { const q = two(id); return q ? q.kinds[n] || '-' : _k(id, n); }; }
  // the states of js/thorn/thorn-core.js, outermost: a fighter's keys are changed before anything reads them
  const _pu = P.update; P.update = function (g) {
    const f = g && g.scene === 'vs' && V.f ? TH.fOf(this) : null; if (f) TH.keys(f);
    const past = f && HR[f.hero].thorn && f.sk && f.sk.hide ? f.shots.slice() : null;   // (the skill that became the throw goes on being "the last skill" for a while: what the hero does by itself in that time is not part of it either)
    const r = _pu.apply(this, arguments); if (f) TH.clocks(f);
    if (past) f.shots.forEach(s => { if (s && s._sk && s._sk.hide && !past.includes(s)) s._sk = null; });
    // a swarm (feathers, moths, stones): the layers that hang a tail on every shot dress three of them, the others only have their own drawing
    if (f && HR[f.hero].thorn && f.shots.length > 3) { let n = 0; for (const s of f.shots) { if (!s || s.gone) continue; if (s.thBare === undefined) { s.thBare = n >= 3; if (s.thBare) s._kpW = s._shWr = 1; } if (!s.thBare) n++; } }
    return r;
  };
  // the film ends with its last blow, always: the small hits before it leave an almost beaten enemy with 1 health, or he
  // would fall half-way through and the last blow would never come
  const _th = P.takeHit; P.takeHit = function () {
    const f = G.scene === 'vs' && V.f && V.phase === 'fight' ? TH.fOf(this) : null, a = f && V.f.find(x => x && x !== f), q = a && HR[a.hero].thorn ? a.p : null, u = q && q.state === 'ult' && q.ugrand;
    if (!u || q.st >= u.pl.fin || !(f.state.hp > 0 && f.state.hp < 60)) return _th.apply(this, arguments);
    const hp = f.state.hp; f.state.hp = hp + 1000; try { return _th.apply(this, arguments); } finally { f.state.hp = Math.max(1, f.state.hp - 1000); }
  };
  // while a film of these heroes has the camera, the fight's own display stays off the picture: the small marks of the skills
  // (js/clash-ui.js) and of Kael's spear are drawn after the film and would lie on top of it
  const span = pl => { if (!pl.thSpan) { let a = -1, b = -1; for (let i = 0; i <= pl.len; i++) { const z = SW.ultGrand.zoomAt(pl, i); if (z && (z.z > 1.01 || z.bars > 0.01)) { if (a < 0) a = i; b = i; } } pl.thSpan = [a, b]; } return pl.thSpan; };   // the film, from the first picture the camera is in to the last (full screens between them have no zoom of their own)
  const film = f => { const p = f && f.p, u = p && p.state === 'ult' && p.ugrand; if (!u || !HR[f.hero].thorn) return false; const [a, b] = span(u.pl); return a >= 0 && p.st >= a && p.st <= b; };
  const _vd = V.draw; V.draw = function () {
    const U = SW.clashUI; if (!U || G.scene !== 'vs' || V.phase !== 'fight' || !V.f || !V.f.some(film)) return _vd.apply(this, arguments);
    const on = U.on, no = SW.mvNoHud; U.on = false; SW.mvNoHud = true; try { return _vd.apply(this, arguments); } finally { U.on = on; SW.mvNoHud = no; }
  };
  TH.ready = true;
})();
