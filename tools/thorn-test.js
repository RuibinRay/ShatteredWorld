// Shattered Worlds — tests for the heroes of The Thorn King (js/thorn/*). Paste into the console of a running game, or load with:
//   await import('/tools/thorn-test.js')
// Saves of this tab stay in memory and chance is seeded, so reload the page afterwards.
//   await TT.all()              everything below for all eighteen; returns the list of complaints (empty = all right), takes some minutes
//   await TT.check(['jun'])     on paper: locked without the code, texts in three languages, tables, pictures, bot data
//   TT.run('jun')               every move thrown at a dummy: near, far, in the air, awakened; counters, the ultimate, what only this hero does
//   TT.bots('jun', 'nyra', 1500, 3)   two bots fight (level 0-4)
(function () {
  if (window.TT) return; const SW = window.SW, G = SW.game, mem = {}, P = Storage.prototype;
  P.setItem = function (k, v) { mem[k] = String(v); }; P.getItem = (g => function (k) { return k in mem ? mem[k] : g.call(this, k); })(P.getItem); P.removeItem = function (k) { delete mem[k]; }; P.clear = function () {};
  window.requestAnimationFrame = () => 0; G.manual = true; SW.audio.sfx = () => {}; SW.audio.music = () => {}; G.saveGame = () => {}; if (SW.store) SW.store.save = () => {}; SW.profile.all = true; G.unlocked = () => true;
  let seed = 1; Math.random = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  window.X = window.X || { cv: document.querySelector('canvas'), seed(s) { seed = s | 0; } };
})();

(function () {
  const SW = window.SW, G = SW.game, V = SW.versus, I = SW.input, D = SW.data, HR = D.heroes, A = D.abilities, N = SW.ninja, fx = SW.fx;
  const ALL = ['jun', 'ying', 'mu', 'ten', 'shizu', 'aster', 'vector', 'sala', 'wick', 'glitch', 'hither', 'yon', 'audra', 'rowan', 'gilda', 'somni', 'hugo', 'motley'];
  const TT = window.TT = { ALL, chance: [] };
  // a fight on the Pit Arena against a dummy that stands still, both ready
  TT.fight = function (a, b, o) {
    o = o || {}; const ix = h => { const k = D.heroOrder.indexOf(h); if (k < 0) throw new Error('no hero ' + h); return k; };
    if (SW.trainPin) SW.trainPin.on = false;   // the dummy may fly: the pin holds it 110 px away
    for (let i = 0; i < 1500 && G.scene === 'vs' && V.f && V.f.length && V.phase === 'ko'; i++) G.tick();   // the finisher of the last fight holds everything until it is over
    N.view(false); V.open(G); V.mode = o.mode || 'train'; V.fmt = 0; V.speed = 0; V.gain = 1; V.dummy = 0; V.endless = false; V.paused = false; V.diff = V.diff2 = o.diff === undefined ? 2 : o.diff;
    V.stage = o.stage === undefined ? 1 : V.STAGES.findIndex(s => s[0] === o.stage); V.f = []; V.pick = [ix(a), ix(b)]; V.phase = 'pick'; V.step = 1;
    const ok0 = I.ok; I.ok = () => true; try { for (let i = 0; i < 40 && V.phase === 'pick'; i++) G.tick(); } finally { I.ok = ok0; }
    let n = 0; while (V.phase !== 'fight' && n++ < 400) G.tick();
    if (V.phase !== 'fight') throw new Error('no fight: ' + V.phase);
    return V.f.map(f => f.hero).join(' v ');
  };
  TT.ready = function (gap, o) {
    o = o || {}; const [a, b] = V.f, mid = V.zone.pw / 2, L = o.x === undefined ? mid - gap / 2 : o.x;
    I.raw = {}; [a, b].forEach((f, i) => {
      const p = f.p; f.state.energy = G.enMax(); f.state.awaken = 100; p.vsUlts = 0; f.thrownT = undefined; if (f.heldBy) { f.heldBy.gone = true; f.heldBy = null; } p.cd = {}; p.modeT = 0; if (!(o.awake && !i)) p.awakeT = 0; p.dead = false; p.enter('idle'); p.pose = null; p.castFn = null; p.atk = null; p.iframes = 0; p.invuln = 0; p.juggle = 0; p.combo = 0; p.vx = p.vy = 0; p.y = 14 * 16; p.onGround = true;
      p.x = i ? L + gap : L; p.face = i ? -1 : 1; f.shots.length = 0; f.stunT = 0; f.frozen = 0; f.burnT = 0; f.sk = null; ['thSwap', 'thMute', 'thSleep', 'thSlow', 'thRead'].forEach(k => { f[k] = 0; });
      G.state = f.state; f.state.hp = p.hpMax(); });
    if (o.awake) { const p = a.p; p.awakeT = p.awakeMax = 900; }
    fx.list.length = 0; G.hitstop = 0; G.cam.x = Math.max(0, mid - SW.W / 2); for (let i = 0; i < 6; i++) G.tick();
    a.state.energy = b.state.energy = G.enMax(); a.p.cd = {};
  };
  // one blow from fighter b on fighter a, thrown in b's own turn as a real blow is
  TT.strike = (b, a, dmg, o) => b.shots.push({ calm: true, x: b.p.x, y: b.p.y, update() { this.gone = true; N.hit(a.p.x - 8, a.p.y - 28, 16, 24, dmg, Object.assign({ kx: b.p.face * 2, ky: 0, stun: 20, srcX: b.p.x }, o)); }, draw() {} });
  TT.KEYS = { U: ['KeyU'], SU: ['KeyS', 'KeyU'], I: ['KeyI'], SI: ['KeyS', 'KeyI'], WO: ['KeyW', 'KeyO'], WU: ['KeyW', 'KeyU'], SO: ['KeyS', 'KeyO'], O: ['KeyO'], WI: ['KeyW', 'KeyI'], J: ['KeyJ'], K: ['KeyK'], L: ['KeyL'], WJ: ['KeyW', 'KeyJ'], SJ: ['KeyS', 'KeyJ'] };
  // hold: the first key a frame earlier, so that a direction counts before the button
  TT.press = function (name, f) { const k = TT.KEYS[name], r = {}; if (f < 1) k.slice(0, -1).forEach(c => { r[c] = true; }); else if (f < 4) k.forEach(c => { r[c] = true; }); I.raw = r; };
  // one move from a ready stand: what it did in n frames
  TT.cast = function (name, gap, n, o) {
    o = o || {}; TT.ready(gap, o); const [a, b] = V.f, keep = SW.Player.prototype.takeHit; let lost = 0, hits = 0, last = b.state.hp, en0 = a.state.energy; const st = {}; let maxShots = 0, far = 0, foeSt = {};
    if (o.air) { a.p.y -= 60; a.p.onGround = false; a.p.enter('fall'); }
    if (o.foe) o.foe(a, b); void keep;
    for (let f = 0; f < n; f++) {
      TT.press(name, f); if (o.each) o.each(f, a, b); G.tick(); if (o.draw !== false && f % 3 === 0) G.render();
      if (b.state.hp < last) { lost += last - b.state.hp; hits++; } last = b.state.hp; st[a.p.state] = (st[a.p.state] || 0) + 1; foeSt[b.p.state] = (foeSt[b.p.state] || 0) + 1; maxShots = Math.max(maxShots, a.shots.length); far = Math.max(far, Math.abs(a.p.x - (V.zone.pw / 2 - gap / 2)));
      if (V.phase !== 'fight') break;
    }
    I.raw = {}; return { lost: Math.round(lost), hits, cost: Math.round(en0 - a.state.energy), st, foeSt, shots: maxShots, end: a.p.state, hero: a.hero, awake: a.p.awakeT, mode: a.p.modeT, move: Math.round(far) };
  };
  // drawing may not use chance: seeded fights would stop matching. Counted is who asked for it (js/core.js only passes it on): the game's own
  // awakened sparks (js/actors.js) have always done so
  const _r = G.render; let drawing = false; const _m = Math.random; Math.random = function () { if (drawing && TT.chance.length < 40) { const by = new Error().stack.split('\n').slice(1).filter(l => /\/js\//.test(l) && !/\/js\/core\.js/.test(l))[0] || ''; if (by.indexOf('/thorn/') >= 0) { const l = (by.match(/thorn\/[a-z-]+\.js[^)\s]*/) || [''])[0]; if (TT.chance.indexOf(l) < 0) TT.chance.push(l); } } return _m.call(Math); };
  G.render = function () { drawing = true; try { return _r.apply(this, arguments); } finally { drawing = false; } };

  // ---------- the paper check: registration, lock, words, tables, pictures ----------
  TT.check = async function (ids) {
    const bad = [], no = (id, w) => bad.push(id + ': ' + w), T = SW.i18n.dict, big = {}; for (const l of ['es', 'zh']) big[l] = await (await fetch('js/lang/' + l + '.js')).text(); const inn = (l, s) => (T[l] && T[l].has(s)) || big[l].includes(JSON.stringify(s) + ':'), has = s => inn('es', s) && inn('zh', s);   // (the big dictionaries load only with their language)
    N.view(false);
    const pics = [].concat(...ids.map(id => ['hero_' + id, 'ult_' + id])).filter(k => HR[k.slice(k.indexOf('_') + 1)]);   // (their pictures are fetched when somebody looks at them)
    for (let i = 0; i < 60 && pics.some(k => !SW.art.bg[k]); i++) await new Promise(r => setTimeout(r, 100));
    for (const id of ids) {
      const h = HR[id]; if (!h) { no(id, 'not registered'); continue; }
      if (!h.clan || !h.thorn) no(id, 'not a locked Versus-only hero');
      const all = SW.profile.all; SW.profile.all = false; if (!SW.lockedVs(id)) no(id, 'open without the code'); SW.profile.all = true; if (SW.lockedVs(id)) no(id, 'still locked after the code'); SW.profile.all = all;
      if (h.need) no(id, 'can be earned (' + h.need + ')');
      N.view(true); if (D.heroOrder.indexOf(id) >= 0) no(id, 'shown in the story select'); N.view(false); if (D.heroOrder.indexOf(id) < 65) no(id, 'not after the older heroes');
      if (h.kit.length < 9) no(id, 'kit has ' + h.kit.length);
      const words = [h.alias, h.title, h.energy, h.element, h.sig].concat(String(h.blurb).split('\n'));
      h.kit.forEach((k, i) => { if (i === 3) return; const a = A[k]; if (!a) { no(id, 'no ability ' + k); return; } words.push(a.name); if (a.desc) words.push(a.desc); else no(id, 'no text for ' + k); });
      if (!SW.finisherLines[id] || SW.finisherLines[id].length !== 3 || SW.finisherLines[id].some(l => l.length !== 4)) no(id, 'finisher lines');
      words.push(...(SW.thorn.LOOK[id].words || [])); [...new Set(words)].forEach(w => { if (w && !has(w)) no(id, 'not translated: ' + w); });
      if (!SW.casts[h.kit[0]] || !SW.casts[h.kit[1]] || !SW.casts[h.kit[2]] || !SW.moves.BURST[id] || !SW.signature.SIG[id] || !N.ULT[h.ultimate]) no(id, 'a move without code');
      const C = SW.clash; if (!/^[RPGC-]{5}$/.test(C.KIND[id] || '')) no(id, 'no kinds of skill'); else [...C.KIND[id]].forEach((k, n) => { if (k === 'G' && !C.THROW[id + n]) no(id, 'grab without a throw ' + n); });
      const need = { stage: SW.ultStage.STAGE[id], blow: SW.ultStage.BLOW[id], emblem: SW.skillShow.E[id], chain: SW.strikePlus.CHAIN[id], form: SW.skillPlus.FORM[id], own: SW.emblems.OWN[id], debris: SW.emblems.DEB[id], swing: SW.herostyle.SWING[id], pose: SW.herostyle.POSE[id], film: SW.apex.defs[id] && SW.apex.defs[id].ult, dmg: SW.versusBalance.DMG[id], hp: SW.versusBalance.HP[id] };
      Object.keys(need).forEach(k => { if (need[k] === undefined || need[k] === null) no(id, 'nothing in table ' + k); });
      if (!SW.hardcoreData.routes[id]) no(id, 'no bot routes'); if (!SW.hardcoreMoves[id]) no(id, 'no bot move data');
      for (const k of ['hero_', 'ult_']) { const r = await fetch('assets/bg/' + k + id + '.png'); if (!r.ok) no(id, 'no picture ' + k + id); else if (!SW.art.bg[k + id]) no(id, 'picture not loaded ' + k + id); }
      const L = SW.art.LIST; if (L && L.indexOf('hero_' + id) < 0) no(id, 'picture list');
      if (!SW.art.sheets[id] || SW.art.sheets[id] === SW.art.sheets.kael) no(id, 'borrowed sprite');
    }
    return bad;
  };
  // ---------- the live check: every move thrown, near and far, small and awakened ----------
  TT.run = function (id, foe) {
    const out = {}, bad = []; X.seed(5); TT.fight(id, foe || 'kael');
    const t = (name, gap, n, o, key) => { const r = TT.cast(name, gap, n, o); out[key || name] = r; return r; };
    for (const m of ['J', 'WJ', 'SJ']) { t(m, 24, 60, null, m + '@24'); t(m, 34, 60, { awake: true }, m + '@34aw'); if (!out[m + '@24'].lost) bad.push(m + ' does not reach'); } for (const m of ['U', 'SU', 'I', 'SI', 'WO']) t(m, 40, 110, null, m + '@40');
    for (const m of ['U', 'SU', 'I', 'SI', 'WO']) { t(m, 130, 130, null, m + '@130'); t(m, 40, m === 'WO' ? 140 : 110, { awake: true }, m + '@40aw'); t(m, 130, 130, { awake: true }, m + '@130aw'); t(m, 70, 90, { air: true }, m + '@70air'); }
    const mode = t('SO', 90, 30, null, 'mode'), aw = t('O', 90, 60, null, 'awaken'), ul = t('WI', 90, 300, null, 'ult'), ul2 = t('WI', 120, 300, { awake: true }, 'ult awake');
    if (!(mode.mode > 0)) bad.push('the mode does not start'); if (!(aw.awake > 0)) bad.push('the awakening does not start');
    // the small marks of the skills (js/clash-ui.js) may not lie on a picture that fills the screen: with and without them, the same
    { TT.ready(110); const U = SW.clashUI, a = V.f[0], g = X.cv.getContext('2d'), K = X.cv.width / SW.W, px = () => g.getImageData(0, Math.round(229 * K), X.cv.width, Math.round(13 * K)).data; let marked = []; for (let f = 0; f < 320; f++) { TT.press('WI', f); G.tick(); if (a.p.state !== 'ult' || !a.p.ugrand) { if (f > 60) break; continue; } const z = SW.ultGrand.zoomAt(a.p.ugrand.pl, a.p.st); if (f % 7 || a.p.st < 4 || !(z.z > 1.01 || a.p.st < a.p.ugrand.pl.fin)) continue; const keep = Math.random; let q = 1; Math.random = () => (q = q * 16807 % 2147483647) / 2147483647; G.render(); const A0 = px(); q = 1; G.render(); const A = px(); q = 1; U.on = false; G.render(); U.on = true; const B = px(); Math.random = keep; let n = 0; for (let i = 0; i < A.length; i += 16) if (A0[i] === A[i] && A0[i + 1] === A[i + 1] && (A[i] !== B[i] || A[i + 1] !== B[i + 1])) n++;   // (the row in which they stand; what changes by itself from one painting to the next does not count)
      if (n > 120) marked.push(a.p.st); }   // (ten marks are some 600 points, a stray spark a dozen)
      I.raw = {}; for (let i = 0; i < 40; i++) G.tick(); if (marked.length > 1) bad.push('marks of the skills lie on the film at ' + marked.slice(0, 12)); }
    [ul, ul2].forEach((u, i) => { const hp = 0.47 * (() => { const k = G.state; G.state = V.f[1].state; try { return V.f[1].p.hpMax(); } finally { G.state = k; } })(); if (Math.abs(u.lost - hp) > hp * 0.12) bad.push('ultimate ' + (i ? 'awake ' : '') + 'dealt ' + u.lost + ' of ' + Math.round(hp)); if (u.end === 'ult') bad.push('the ultimate does not end'); });
    for (const m of ['U', 'SU', 'I', 'SI', 'WO']) { const near = out[m + '@40'], far = out[m + '@130']; if (!near.cost && !far.cost) bad.push(m + ' was not paid for'); if (/^(cast|hurt)$/.test(near.end)) bad.push(m + ' never ends (' + near.end + ')'); }
    Object.keys(out).forEach(k => { const r = out[k]; if (V.f[0].p.y > 14 * 16 + 40) bad.push(k + ' fell out of the arena'); void r; });
    for (const aw of [false, true]) ['U', 'SU', 'I', 'SI', 'WO'].forEach((m, n) => {   // every counter: struck while it stands, he is not hurt and the other one is
      if (SW.clash.kindOf(id, n) !== 'C') return; TT.ready(46, { awake: aw }); if (SW.clash.kindOf(id, n) !== 'C') return; const [a, b] = V.f, h0 = b.state.hp, a0 = a.state.hp;
      for (let f = 0; f < 90; f++) { TT.press(m, f); if (f === 17) TT.strike(b, a, 20); G.tick(); if (f % 3 === 0) G.render(); }
      I.raw = {}; if (a.state.hp < a0 - 1) bad.push(m + (aw ? ' awake' : '') + ': the counter does not hold'); if (!(b.state.hp < h0 - 3)) bad.push(m + (aw ? ' awake' : '') + ': the counter does not answer'); out[m + ' counter' + (aw ? ' aw' : '')] = { lost: Math.round(h0 - b.state.hp), hits: 1, cost: 0, end: a.p.state };
    });
    if (TT.own[id]) bad.push(...TT.own[id](out, t));
    return { bad, moves: Object.keys(out).map(k => k + ' ' + out[k].lost + '/' + out[k].hits + (out[k].cost ? ' (-' + out[k].cost + ')' : '')).join(' | ') };
  };
  // ---------- what only one hero does ----------
  TT.own = {
    // Sala: the bike carries every skill. It comes from behind, she is harder to hurt on it, and it rolls away without her
    sala(out) {
      const bad = [], [a, b] = V.f, p = a.p, q = b.p, GY = 14 * 16, no = w => bad.push('sala: ' + w), bike = () => a.shots.some(s => s && s.isBike && !s.gone);
      const go = (k, gap, n, o) => { TT.ready(gap, o); const r = { x0: p.x, e0: q.x, top: p.y, h: [], far: 0 }; let last = b.state.hp; for (let f = 0; f < n; f++) { TT.press(k, f); G.tick(); if (f % 3 === 0) G.render(); r.top = Math.min(r.top, p.y); r.far = Math.max(r.far, Math.abs(q.x - r.e0)); if (b.state.hp < last) r.h.push(f); last = b.state.hp; } I.raw = {}; r.x1 = p.x; return r; };
      let r = go('U', 40, 70); if (r.h.length !== 1) no('Front Wheel comes down once, hits at ' + r.h); if (!(out['U@40'].foeSt.hurt >= 40)) no('Front Wheel does not hold them down'); if (!go('U', 60, 70).h.length) no('Front Wheel does not reach 60');
      r = go('U', 40, 80, { awake: true }); if (r.h.length < 2) no('the awakened Front Wheel comes down twice, got ' + r.h.length);
      r = go('SU', 60, 80); if (r.h.length < 4) no('Burnout is a fan of at least four hits, got ' + r.h.length); if (!go('SU', 108, 80).h.length) no('Burnout does not reach 108');
      r = go('I', 90, 100); if (!(r.x1 > r.e0 + 40)) no('Full Throttle goes straight through, she stands ' + Math.round(r.x1 - r.e0) + ' behind them'); if (!(r.h[0] >= 24)) no('Full Throttle gives no warning: first hit at ' + r.h[0]);
      r = go('I', 90, 130, { awake: true }); if (!(r.x1 < r.e0)) no('the awakened Full Throttle comes back'); { let last = 0; TT.ready(90, { awake: true }); for (let f = 0; f < 90; f++) { TT.press('I', f); G.tick(); } I.raw = {}; q.x = (r.x0 + r.e0) / 2; q.y = GY; q.vx = q.vy = 0; q.iframes = 0; q.enter('idle'); b.stunT = 0; last = b.state.hp; for (let f = 0; f < 50; f++) G.tick(); if (!(b.state.hp < last)) no('her awakened tracks do not burn'); }
      r = go('SI', 130, 100); if (!(r.top < GY - 80)) no('Jump is not high: ' + Math.round(GY - r.top)); if (!r.h.length) no('Jump does not come down on them');
      r = go('WO', 90, 120); if (!(r.far > 110)) no('Road Drag moves them only ' + Math.round(r.far)); TT.ready(40, { x: V.zone.pw - 70 }); { const e0 = q.x; let far = 0; for (let f = 0; f < 120; f++) { TT.press('WO', f); G.tick(); far = Math.max(far, Math.abs(q.x - e0)); } I.raw = {}; if (!(far > 110)) no('Road Drag in the corner moves them only ' + Math.round(far)); }
      const struck = k => { TT.ready(60); const h = a.state.hp; for (let f = 0; f < 34; f++) { if (k) TT.press(k, f); if (f === 24) TT.strike(b, a, 20); G.tick(); } I.raw = {}; return h - a.state.hp; }, foot = struck(null), on = struck('I'); if (!(on > 0 && on < foot * 0.8)) no('she is no harder to hurt on the bike: ' + on + ' of ' + foot);
      if (!bike()) no('knocked off, the bike does not roll on without her'); for (let f = 0; f < 60; f++) G.tick(); if (bike() || p.thB && p.thB.on) no('the bike never leaves');
      TT.ready(26); let came = false; for (let f = 0; f < 110; f++) { I.raw = f % 9 < 4 ? { KeyJ: true } : {}; G.tick(); came = came || bike(); } I.raw = {}; if (!came) no('the last blow of J does not call the bike');
      return bad;
    },
    // Hugo: O gives him another body, other blows and five other skills (names, kinds, effects); when it ends he is the small man again
    hugo(out, t) {
      const bad = [], C = SW.clash, kit = HR.hugo.kit, ids = [kit[0], 'so_sorry', kit[1], 'deep_breath', 'dont_make_me'], names = () => ids.map(k => A[k].name).join(), kinds = () => [0, 1, 2, 3, 4].map(n => C.kindOf('hugo', n)).join(''); TT.ready(60); const p = V.f[0].p, f = V.f[0];
      const at = fn => { const k = G.state; G.state = f.state; try { return fn(); } finally { G.state = k; } }, small = { n: names(), k: kinds(), s: at(() => p.sheet()), w: p.w, h: p.h };
      t('U', 90, 4, null, 'x'); for (let i = 0; i < 40; i++) G.tick(); if (!p.cd.u) bad.push('hugo: no cooldown to clear'); f.state.awaken = 100; for (let i = 0; i < 50; i++) { TT.press('O', i); G.tick(); }
      if (!(p.awakeT > 0)) { bad.push('hugo: O does not turn him'); return bad; } const big = { n: names(), k: kinds(), s: at(() => p.sheet()), w: p.w, h: p.h };
      if (small.n === big.n || small.n.split(',').some(x => big.n.split(',').includes(x))) bad.push('hugo: the big one has the same skill names: ' + big.n); if (small.k === big.k) bad.push('hugo: same kinds ' + big.k); if (big.s !== 'hugo_aw' || small.s === big.s) bad.push('hugo: sheet ' + big.s); if (!(big.h > small.h + 10)) bad.push('hugo: he is no larger'); if (Object.keys(p.cd).some(k => p.cd[k] > 0)) bad.push('hugo: the new skills are not ready');
      for (const m of ['U', 'SU', 'I', 'SI', 'WO']) { const a = out[m + '@40'], b = out[m + '@40aw']; if (!b.lost) bad.push('hugo: big ' + m + ' does nothing at 40'); if (a.lost === b.lost) bad.push('hugo: ' + m + ' is the same small and big'); } if (!out['SU@130aw'].lost || !out['I@130aw'].lost || !out['WO@130aw'].lost) bad.push('hugo: clap, leap and uproot must reach 130');
      p.awakeT = 2; for (let i = 0; i < 6; i++) G.tick(); if (names() !== small.n || kinds() !== small.k || p.w !== small.w || p.h !== small.h || at(() => p.sheet()) !== small.s) bad.push('hugo: he does not come back: ' + [names(), kinds(), p.w, p.h].join(' '));
      TT.ready(60); f.state.hp = 50; const h0 = f.state.hp; for (let i = 0; i < 80; i++) { TT.press('SI', i); G.tick(); } if (!(f.state.hp > h0 + 5)) bad.push('hugo: Deep Breath heals nothing');
      TT.ready(60); f.state.awaken = 10; at(() => p.takeHit({ team: "enemy", x: p.x - 5, y: p.y - 20, w: 10, h: 10, dmg: 20, kx: 1, ky: 0, srcX: p.x + 20 }, G)); if (!(f.state.awaken > 10 + 20 * 0.8 + 5)) bad.push('hugo: blows do not raise his pulse faster (' + f.state.awaken + ')');
      return bad;
    }
  };
  // two bots at a level fight it out: nothing may break
  TT.bots = function (a, b, n, lv, seed) { X.seed(seed || 3); TT.fight(a, b, { mode: 'bvb', diff: lv === undefined ? 3 : lv }); let f = 0; const used = {}; for (; f < n && V.phase !== 'result' && V.phase !== 'menu'; f++) { G.tick(); if (f % 3 === 0) G.render(); V.f.forEach(q => { const s = q.sk; if (s && !s.seen) { s.seen = 1; const k = q.hero + ' ' + s.n; used[k] = (used[k] || 0) + 1; } }); } return { frames: f, phase: V.phase, hp: V.f.map(q => Math.round(q.state.hp)), used }; };
})();

(function () {
  const SW = window.SW, TT = window.TT, G = SW.game, V = SW.versus, I = SW.input, HR = SW.data.heroes, N = SW.ninja;
  const A = () => V.f[0], B = () => V.f[1], tick = (n, draw) => { for (let i = 0; i < n; i++) { G.tick(); if (draw !== false && i % 3 === 0) G.render(); } };
  // press a move and let n ticks go by; each(f) before every tick
  const go = (name, n, each) => { for (let f = 0; f < n; f++) { TT.press(name, f); if (each) each(f); G.tick(); if (f % 3 === 0) G.render(); } I.raw = {}; };
  const lostBy = (f, fn) => { const h = f.state.hp; fn(); return Math.round(h - f.state.hp); };
  // the damage bands of the build guide (all hits together at 40 px) and what the awakening may make of them
  const bands = (out, no, list, awMax) => Object.keys(list).forEach(m => {
    const [lo, hi] = list[m], r = out[m + '@40'], w = out[m + '@40aw']; if (!r) return; if (r.lost < lo || r.lost > hi) no(m + ' deals ' + r.lost + ' at 40, wanted ' + lo + '-' + hi);
    if (w) { const q = w.lost / Math.max(1, r.lost); if (q < 1.3 || q > (awMax || 2.25)) no(m + ' awakened is ' + q.toFixed(2) + ' times the small one (' + r.lost + ' -> ' + w.lost + ')'); }
  });

  // a counter struck by a blow of 20 while it stands: [what he loses, what the other one loses]
  const counter = (name, gap, aw, dmg) => { A().p.vsUlts = 0; TT.ready(gap, { awake: aw }); if (A().p.thY) A().p.thY.reel = 0; const a = A().state.hp, b = B().state.hp, on = A().p.awakeT > 0; go(name, 100, f => { if (f === 17) TT.strike(B(), A(), dmg || 20); }); return [Math.round(a - A().state.hp), Math.round(b - B().state.hp), on]; };
  const counters = (no, name, lo, hi) => { lo = lo || 12; hi = hi || 34; const s = counter(name, 46, false), w = counter(name, 46, true), q = w[1] / Math.max(1, s[1]); if (!w[2]) no('the test could not wake him'); if (s[0] > 1 || w[0] > 1) no(name + ' does not hold: he loses ' + s[0] + ' and ' + w[0]); if (s[1] < lo || s[1] > hi) no(name + ' answers with ' + s[1] + ', wanted ' + lo + '-' + hi); if (q < 1.3 || q > 2.25) no(name + ' awakened answers ' + w[1] + ', small ' + s[1]); return [s, w]; };

  // ---------- JUN: the load, the pour, the seam, the stair, the two halves ----------
  TT.own.jun = (out, t) => {
    const bad = [], no = w => bad.push('jun: ' + w), J = () => A().p.thJ, col = HR.kael.color; void t;
    TT.ready(60); tick(3); if (!J()) { no('he has no load'); return bad; }
    // blows taken, guarded and caught fill the pails, in the colour of the one who struck
    J().load = 0; J().col = null; TT.strike(B(), A(), 20); tick(4); if (!(J().load >= 12)) no('a blow of 20 that lands leaves ' + J().load + ' in the pails'); if (J().col !== col) no('the pails are filled with ' + J().col + ', not ' + col);
    TT.ready(60); J().load = 0; for (let i = 0; i < 16; i++) { I.raw = { KeyS: true }; G.tick(); } if (A().p.state !== 'guard') no('the test could not make him guard'); TT.strike(B(), A(), 20); I.raw = { KeyS: true }; tick(3); I.raw = {}; if (!(J().load >= 12)) no('a guarded blow leaves ' + J().load);
    TT.ready(46); J().load = 0; go('SU', 70, f => { if (f === 17) TT.strike(B(), A(), 20); }); if (!(J().load >= 12)) no('a caught blow leaves ' + J().load);
    // full pails hit harder (up to a quarter)
    const u = l => { TT.ready(40); J().load = l; return lostBy(B(), () => go('U', 70)); }, u0 = u(0), u1 = u(100); if (!(u1 / u0 > 1.12 && u1 / u0 < 1.36)) no('Pail Swing ' + u0 + ' empty, ' + u1 + ' full');
    // Set Down: the fuller, the wider; and it spends the load
    const sd = (l, gap) => { TT.ready(gap); J().load = l; return lostBy(B(), () => go('SI', 80)); }; if (!sd(0, 40)) no('Set Down empty does not reach 40'); if (sd(0, 90)) no('Set Down empty reaches 90'); if (!sd(100, 90)) no('Set Down full does not reach 90'); if (J().load > 8) no('Set Down leaves ' + J().load + ' in the pails');
    // Long Stair: up, over them, down on them
    let top = 0; TT.ready(130); const y0 = A().p.y, x0 = B().p.x; go('I', 90, () => { top = Math.max(top, y0 - A().p.y); }); if (top < 50) no('Long Stair lifts him only ' + Math.round(top)); if (Math.abs(A().p.x - x0) > 60) no('Long Stair does not take him to the enemy'); if (!out['I@130'].lost) no('Long Stair does not reach 130');
    // Even Split: the seam lies there three seconds; the next blow over it is halved and half goes back
    if (!out['WO@130'].lost) no('Even Split does not cross the ring');
    const seam = (wait, dmg, how) => { TT.ready(150); B().p.iframes = 90; go('WO', 60); tick(wait); B().p.iframes = 0; const a = A().state.hp, b = B().state.hp; how(dmg); tick(50); return [Math.round(a - A().state.hp), Math.round(b - B().state.hp)]; };
    TT.ready(150); J().seam = null; const bare = lostBy(A(), () => { TT.strike(B(), A(), 40); tick(20); }), half = q => q[0] >= bare * 0.42 && q[0] <= bare * 0.58;
    const s1 = seam(10, 40, d => TT.strike(B(), A(), d)); if (!half(s1)) no('a blow over the seam costs him ' + s1[0] + ', without it ' + bare); if (s1[1] < 8) no('the half that flies back deals ' + s1[1]);
    const s2 = seam(230, 40, d => TT.strike(B(), A(), d)); if (s2[0] < bare * 0.9) no('the seam is still there after five seconds (' + s2[0] + ' of ' + bare + ')'); if (s2[1]) no('it gives back after it has gone');
    const s3 = seam(10, 40, d => B().shots.push({ calm: true, update() { this.gone = true; N.shot(B().p, V.zone, 'fire', { x: B().p.x - 20, y: B().p.y - 20, vx: -6, vy: 0, dmg: d, life: 60 }); }, draw() {} })); if (!half(s3)) no('a shot over the seam costs him ' + s3[0] + ', without it ' + bare); if (s3[1] < 8) no('the cut shot gives back ' + s3[1]);
    // Even Form: every second blow pours
    const jj = mode => { TT.ready(22); if (mode) go('SO', 20); A().p.x = B().p.x - 22; A().p.face = 1; J().load = 80; J().pours = 0; for (let f = 0; f < 90; f++) { TT.press('J', f % 14); G.tick(); if (f % 3 === 0) G.render(); } I.raw = {}; return [J().pours, J().load]; }; const e1 = jj(true), e0 = jj(false); if (!(e1[0] >= 1)) no('Even Form never pours'); if (e0[0]) no('he pours without Even Form'); if (!(e1[1] < 80)) no('pouring costs no load');
    // Threshold: he floats
    const air = aw => { TT.ready(150, { awake: aw }); let n = 0; for (let f = 0; f < 140; f++) { I.raw = f < 14 ? { KeyK: true } : {}; G.tick(); if (!A().p.onGround) n++; } I.raw = {}; return n; }; const a0 = air(false), a1 = air(true); if (!(a1 > a0 * 1.25)) no('awakened he is in the air for ' + a1 + ' ticks, small ' + a0);
    counters(no, 'SU'); bands(out, no, { U: [14, 20], I: [28, 42], SI: [40, 58], WO: [44, 62] });
    return bad;
  };
  // ---------- YING: the lash pulls, one frame is missing, the train takes them along, the general, the tiger, the reel ----------
  TT.own.ying = (out, t) => {
    const bad = [], no = w => bad.push('ying: ' + w), Y = () => A().p.thY, dx = () => B().p.x - A().p.x; void t;
    TT.ready(60); tick(3); if (!Y()) { no('she has no projector'); return bad; }
    // Film Lash: round the wrist, and here you come
    TT.ready(90); let l = lostBy(B(), () => go('U', 60)); if (!l) no('Film Lash does not reach 90'); if (Math.abs(dx()) > 50) no('Film Lash leaves them ' + Math.round(Math.abs(dx())) + ' away');
    // Jump Cut: she is behind them, looks at them, and nothing was seen in between
    for (const gap of [40, 100, 150]) { TT.ready(gap); const s0 = Math.sign(dx()); let far = 0, x = A().p.x; l = lostBy(B(), () => go('SU', 50, () => { far = Math.max(far, Math.abs(A().p.x - x)); x = A().p.x; })); if (Math.sign(dx()) === s0) no('Jump Cut from ' + gap + ' does not end behind them'); if (A().p.face !== Math.sign(dx())) no('after Jump Cut from ' + gap + ' she looks away'); if (!l) no('Jump Cut from ' + gap + ' does not hurt'); if (far < 30) no('Jump Cut is a walk (' + Math.round(far) + ' in one tick)'); }
    // The Train: across the ring, and it takes them along
    for (const gap of [130, 200]) { TT.ready(gap); l = lostBy(B(), () => go('I', 90)); if (l < 24) no('The Train deals ' + l + ' at ' + gap); }
    TT.ready(60); const x0 = B().p.x; let run = 0; go('I', 90, () => { run = Math.max(run, Math.abs(B().p.x - x0)); }); if (run < 50) no('The Train moves them only ' + Math.round(run));
    // The General: only when struck, one blow for one blow
    if (out['SI@40'].lost) no('The General strikes without having been struck'); counters(no, 'SI', 40, 58);
    // The Tiger: a real throw, high in its jaws
    TT.ready(40); let held = 0, top = 0; const y0 = B().p.y; go('WO', 100, () => { if (B().heldBy) { held++; top = Math.max(top, y0 - B().p.y); } }); if (held < 25) no('The Tiger holds them for ' + held + ' ticks'); if (top < 18) no('The Tiger lifts them only ' + Math.round(top));
    TT.ready(90); B().thrownT = undefined; held = 0; go('WO', 100, () => { if (B().heldBy) held++; }); if (!held) no('The Tiger does not reach 90');
    // the reel: every blow is filmed; when it is full the next picture is a close-up, and the reel is empty again
    TT.ready(24); tick(130); TT.ready(24); Y().reel = 0; go('J', 24); if (!(Y().reel >= 1)) no('a blow of hers is not on the reel'); const r1 = Y().reel; TT.strike(B(), A(), 5); tick(3); if (!(Y().reel > r1)) no('a blow she takes is not on the reel');
    const one = full => { TT.ready(40); Y().reel = full ? 99 : 0; tick(2); return lostBy(B(), () => go('I', 90)); }, c0 = one(false), c1 = one(true); if (!(c1 / c0 > 1.12 && c1 / c0 < 1.45)) no('the close-up deals ' + c1 + ', the plain picture ' + c0); if (Y().reel > 6) no('the close-up leaves ' + Y().reel + ' on the reel');
    // Double Feature: every picture comes twice. Premiere: every skill brings a second picture with it
    for (const m of ['U', 'SU', 'I', 'WO']) {
      const n = (mode, aw) => { A().p.vsUlts = 0; TT.ready(40, { awake: aw }); Y().reel = 0; if (mode) { go('SO', 24); TT.ready(40, { awake: aw }); A().p.modeT = 500; } Y().shown = 0; Y().guests = 0; B().thrownT = undefined; const q = lostBy(B(), () => go(m, m === 'WO' ? 150 : 110)); return [Y().shown, Y().guests, q]; }, a = n(false, false), b = n(true, false), w = n(false, true);
      if (a[0] !== 1) no(m + ' shows ' + a[0] + ' pictures'); if (b[0] !== 2) no(m + ' in Double Feature shows ' + b[0] + ' pictures'); if (!(w[1] >= 1)) no(m + ' in Premiere brings nobody'); if (a[1]) no(m + ' brings a guest without Premiere'); if (!(b[2] > a[2] * 1.35)) no(m + ' in Double Feature deals ' + b[2] + ', plain ' + a[2]);
    }
    A().p.modeT = 0; bands(out, no, { U: [14, 20], SU: [12, 22], I: [28, 42], WO: [44, 62] });
    return bad;
  };
  // ---------- MU: through the guard, up behind them, nothing to hit, the hole, the mill, what he has learned, iron, another matter every time ----------
  TT.own.mu = (out, t) => {
    const bad = [], no = w => bad.push('mu: ' + w), M = () => A().p.thM, dx = () => B().p.x - A().p.x, rest = () => { TT.ready(60); tick(100); }; void t;
    TT.ready(60); tick(3); if (!M()) { no('he has no matter'); return bad; }
    // Steel Arm: a raised guard does not stop it
    const wall = fn => { TT.ready(60); V.dummy = 1; tick(20); let q = 0; try { q = lostBy(B(), fn); } finally { V.dummy = 0; } return q; };
    const soft = wall(() => { TT.strike(A(), B(), 20); tick(8); }), hard = wall(() => go('U', 50)); if (soft > 8) no('the test could not raise his guard (' + soft + ')'); if (hard < 12) no('Steel Arm deals ' + hard + ' through a guard');
    // Quicksilver: over the whole ring, and it comes from behind: they are knocked towards him
    for (const gap of [60, 130, 200]) { rest(); TT.ready(gap); const x = B().p.x, s = Math.sign(dx()); let back = 0; const l = lostBy(B(), () => go('SU', 80, () => { back = Math.max(back, (x - B().p.x) * s); })); if (l < 12) no('Quicksilver deals ' + l + ' at ' + gap); if (back < 8) no('Quicksilver at ' + gap + ' does not strike from behind (' + Math.round(back) + ')'); }
    // Smoke Step: three blows go through him, and he stands at their back, looking at them
    for (const gap of [40, 130]) { rest(); TT.ready(gap); const s = Math.sign(dx()); let l = 0; const m = lostBy(A(), () => { l = lostBy(B(), () => go('I', 80, f => { if (f === 18 || f === 23 || f === 28) TT.strike(B(), A(), 20); })); }); if (m > 0) no('Smoke Step from ' + gap + ' was hit for ' + m); if (Math.sign(dx()) === s) no('Smoke Step from ' + gap + ' does not end behind them'); if (A().p.face !== Math.sign(dx())) no('after Smoke Step from ' + gap + ' he looks away'); if (l < 28) no('Smoke Step from ' + gap + ' deals ' + l); }
    // Lead Drop: up, down like lead, and a hole that stays, trips whoever steps in, and is gone after a while
    rest(); TT.ready(70); const y0 = A().p.y; let top = 0; go('SI', 90, () => { top = Math.max(top, y0 - A().p.y); }); if (top < 60) no('Lead Drop rises only ' + Math.round(top)); const h = () => A().shots.find(v => v && v.thHole && !v.gone);
    if (!h()) no('Lead Drop leaves no hole'); else { const X = h().x; tick(60); if (!h()) no('the hole is gone after a second'); else { B().p.invuln = 0; B().p.x = X; B().p.y = y0; const l = lostBy(B(), () => tick(20)); if (l < 4) no('nobody trips over the hole'); } tick(240); if (h()) no('the hole never closes'); }
    // Millstone: a real throw
    for (const gap of [40, 80]) { rest(); TT.ready(gap); B().thrownT = undefined; let held = 0; go('WO', 100, () => { if (B().heldBy) held++; }); if (held < 25) no('Millstone from ' + gap + ' holds them for ' + held + ' ticks'); }
    // what hits him he learns: the same kind of skill a second time does a quarter less, another kind does not, and he forgets
    let at = 1e6; const blow = k => { TT.ready(60); tick(80); return lostBy(A(), () => { B().sk = { n: 0, kind: k, t0: ++at, id: 'kael', m: 0 }; TT.strike(B(), A(), 20); G.tick(); G.tick(); B().sk = null; tick(3); }); };
    tick(600); const b1 = blow('P'), b2 = blow('P'), b3 = blow('R'); tick(600); const b4 = blow('P'); if (!(b1 > 10)) no('the test blow deals ' + b1); if (b2 / b1 < 0.68 || b2 / b1 > 0.82) no('the second blow of a kind deals ' + b2 + ' after ' + b1); if (b3 < b1 * 0.95) no('another kind deals ' + b3 + ' after ' + b1); if (b4 < b1 * 0.95) no('he never forgets (' + b4 + ' of ' + b1 + ')');
    // Iron Blood: the skin is iron as long as it lasts, and blows do less to it
    tick(600); TT.ready(60); go('SO', 40); if (!(A().p.modeT > 0) || !A().p.thCoat) no('Iron Blood does not cover him'); const i1 = (() => { TT.ready(60); A().p.modeT = 500; tick(60); return lostBy(A(), () => { TT.strike(B(), A(), 20); tick(5); }); })(); if (!(i1 < b1 * 0.92 && i1 > b1 * 0.6)) no('iron takes ' + i1 + ' of ' + b1); A().p.modeT = 1; tick(30); if (A().p.thCoat) no('the iron does not leave him');
    // Thousandfold: every blow and every skill another matter, and each of them does something more
    A().p.vsUlts = 0; TT.ready(26, { awake: true }); tick(4); const seen = new Set(), did = {}; M().did = did; for (let k = 0; k < 3; k++) { TT.ready(26, { awake: true }); for (let f = 0; f < 90; f++) { I.raw = f % 7 < 3 ? { KeyJ: true } : {}; G.tick(); seen.add(M().mat); } } I.raw = {}; if (seen.size < 4) no('in Thousandfold his blows have ' + seen.size + ' matters'); if (Object.keys(did).length < 3) no('in Thousandfold ' + Object.keys(did).length + ' second effects were seen');
    const two = new Set(); for (const m of ['U', 'SU', 'I', 'SI']) { TT.ready(50, { awake: true }); go(m, 70, () => two.add(M().mat)); } if (two.size < 4) no('in Thousandfold his skills have ' + two.size + ' matters');
    // coal flares up once more after the blow, brick walls the feet in and slows, wood takes their skills away, iron that runs burns
    const of = k => { rest(); TT.ready(40, { awake: true }); tick(3); Object.assign(B(), { thSlow: 0, thMute: 0, burnT: 0 }); M().cyc = k; const s = { slow: 0, mute: 0, burn: 0 }; s.lost = lostBy(B(), () => go('U', 45, () => { s.slow = Math.max(s.slow, B().thSlow || 0); s.mute = Math.max(s.mute, B().thMute || 0); s.burn = Math.max(s.burn, B().burnT || 0); })); return s; };
    const brick = of(0), coal = of(1), wood = of(3), hot = of(4); if (coal.lost < brick.lost * 1.15) no('coal does not flare up (' + coal.lost + ' against ' + brick.lost + ')'); if (brick.slow < 60) no('brick does not slow (' + brick.slow + ')'); if (wood.mute < 40) no('wood does not bind (' + wood.mute + ')'); if (hot.burn < 60) no('running iron does not burn (' + hot.burn + ')'); if (coal.slow || coal.mute || coal.burn) no('coal does more than it should');
    A().p.modeT = 0; bands(out, no, { U: [14, 20], SU: [12, 22], I: [28, 42], SI: [40, 58], WO: [44, 62] }); if (out['WO@40aw'] && out['WO@40aw'].lost > 105) no('WO awakened deals ' + out['WO@40aw'].lost);
    return bad;
  };
  TT.ownTools = { A, B, tick, go, lostBy, bands, counter, counters };
})();

(function () {
  const SW = window.SW, G = SW.game, V = SW.versus, I = SW.input, N = SW.ninja, FLOOR = 14 * 16;
  // n frames with these keys held (or keys(i) for each frame). Drawn only while they fight: when a round is won, js/anim2.js throws its sparks (by chance) from inside the drawing
  const seen = i => { if (i % 3 === 0 && V.phase === 'fight') G.render(); };
  const go = (n, keys, each) => { for (let i = 0; i < n; i++) { const r = {}; ((typeof keys === 'function' ? keys(i) : keys) || []).forEach(c => { r[c] = true; }); I.raw = r; G.tick(); seen(i); if (each) each(i); } I.raw = {}; };
  const press = (m, n, each) => { for (let i = 0; i < n; i++) { TT.press(m, i); G.tick(); seen(i); if (each) each(i); } I.raw = {}; };
  const as = (f, fn) => { const k = G.state; G.state = f.state; try { return fn(); } finally { G.state = k; } };
  // awake, with no ultimate of this awakening used yet (js/vsawaken.js ends it after the last one)
  const up = (gap, x) => { V.f[0].p.vsUlts = 0; TT.ready(gap, { awake: true, x }); V.f[0].p.vsUlts = 0; };
  const free = p => !/^(cast|hurt|ult|awaken)$/.test(p.state);

  // ================= TEN =================
  TT.own.ten = (out, t) => {
    const bad = [], no = w => bad.push('ten: ' + w), A = () => V.f[0], B = () => V.f[1], P = () => V.f[0].p, onTop = () => P().y > 140 && P().y < 158 && !P().onGround && Math.abs(P().vy) < 0.01;
    const lift = (gap, x) => { up(gap, x); go(5, ['KeyK']); go(9); go(3, ['KeyK']); go(22); };
    // 1. the ceiling: he gets there, stays there, rides there
    lift(60); if (!onTop()) { no('No Down: a second jump does not take him to the ceiling (y ' + Math.round(P().y) + ', ' + P().state + ')'); return bad; }
    go(60); if (!onTop()) no('he does not stay on the ceiling'); let x0 = P().x; go(30, ['KeyD']); if (!(P().x - x0 > 40)) no('he does not ride along the ceiling (' + Math.round(P().x - x0) + ')'); x0 = P().x; go(30, ['KeyA']); if (!(x0 - P().x > 40)) no('he does not ride back'); if (!onTop()) no('riding takes him off the ceiling');
    // 2. everything he has comes down from there
    for (const m of ['U', 'SU', 'I', 'SI', 'WO', 'J']) { lift(40); const h0 = B().state.hp; let least = h0; press(m, 120, () => { least = Math.min(least, B().state.hp); }); const l = Math.round(h0 - least);   /* (left alone for 90 frames a dummy heals) */ if (l < 4) no(m + ' from the ceiling does nothing (' + l + ')'); if (!free(P())) no(m + ' from the ceiling never ends'); if (P().y > FLOOR + 1) no(m + ' from the ceiling: below the floor'); out['up ' + m] = { lost: l, hits: 1, cost: 0 }; }
    // 3. down again, by jump and by S, with a blow
    for (const [k, w] of [['KeyK', 'jump'], ['KeyS', 'S']]) { lift(60); P().x = B().p.x - 4; const h0 = B().state.hp; go(k === 'KeyK' ? 3 : 14, [k]); go(50); if (P().y !== FLOOR || !P().onGround) no(w + ' does not bring him down'); if (!(B().state.hp < h0 - 3)) no(w + ': the drop does not hit'); if (!free(P())) no(w + ': the drop never ends'); }
    // 4. it ends by itself and safely
    const down = (w, fn, n) => { lift(90); if (!onTop()) { no(w + ': not up there'); return; } fn(); go(n || 80); if (Math.abs(P().y - FLOOR) > 1 || !P().onGround) no(w + ' leaves him up there (y ' + Math.round(P().y) + ' ' + P().state + ')'); if (/^(cast|ult)$/.test(P().state)) no(w + ' leaves him in ' + P().state); };
    down('a blow', () => TT.strike(B(), A(), 10)); down('a heavy blow', () => TT.strike(B(), A(), 20, { heavy: true, ky: -3 })); down('a stun', () => { A().stunT = 50; }); down('the end of the awakening', () => { P().awakeT = 2; });
    down('a throw', () => { P().held = true; }, 80); P().held = false;
    { lift(90); const h0 = B().state.hp; let least = h0; press('WI', 330, () => { least = Math.min(least, B().state.hp); }); if (!(h0 - least > 100)) no('the ultimate from the ceiling deals ' + Math.round(h0 - least)); if (P().state === 'ult' || Math.abs(P().y - FLOOR) > 1) no('the ultimate from the ceiling does not end on the floor'); }
    // 5. only awakened
    TT.ready(90); go(5, ['KeyK']); go(9); go(3, ['KeyK']); let still = 0; go(120, null, () => { if (onTop()) still++; }); if (still > 6) no('the ceiling holds him without the awakening'); if (!P().onGround) no('a double jump does not land');
    // 6. Board Out: slower on foot, and the board comes home
    { const run = () => { const x = P().x; go(16, ['KeyA']); return Math.abs(P().x - x); }; TT.ready(150, { x: 330 }); const quick = run(); TT.ready(150, { x: 330 }); press('WO', 30); const slow = run(); go(90); TT.ready(150, { x: 330 }); const again = run(); if (!(slow < quick * 0.85)) no('no slower without the board (' + slow.toFixed(0) + ' of ' + quick.toFixed(0) + ')'); if (!(again > quick * 0.95)) no('still slow after the board is back'); }
    // 7. the skills are what they say
    TT.ready(40); press('I', 60); if (!(P().x > B().p.x + 10)) no('Grind does not come out on the other side');
    { TT.ready(30); let top = FLOOR; press('SU', 60, () => { top = Math.min(top, B().p.y); }); if (!(top < FLOOR - 30)) no('Pop Up does not lift (' + Math.round(FLOOR - top) + ')'); }
    if (!out['SI@130'].lost) no('Drop In does not find somebody 130 away'); if (out['WO@130'].hits < 2) no('Board Out hits only ' + out['WO@130'].hits + ' times'); if (out['U@40'].hits < 2) no('Kickflip hits only ' + out['U@40'].hits + ' times');
    // 8. a new trick each time is worth more; a bail loses it
    { TT.ready(200); TT.strike(B(), A(), 10); go(40); TT.ready(200); const m0 = as(A(), () => P().dmgMul()); for (const m of ['U', 'SU', 'I']) { A().state.energy = 300; press(m, 70); } const m1 = as(A(), () => P().dmgMul()); TT.strike(B(), A(), 10); go(60); const m2 = as(A(), () => P().dmgMul()); if (!(m1 > m0 * 1.08)) no('three different tricks are worth no more (' + m0.toFixed(2) + ' ' + m1.toFixed(2) + ')'); if (!(m2 < m1 * 0.95)) no('a bail loses nothing'); }
    // 9. Full Tilt: the dash rams
    { TT.ready(50); P().modeT = 600; const h0 = B().state.hp; press('L', 30); if (!(B().state.hp < h0 - 3)) no('Full Tilt: the dash does not ram'); P().modeT = 0; }
    // 10. somebody dies while he is up there; then a bot plays him
    { X.seed(6); TT.fight('ten', 'kael', { mode: 'pvp' }); lift(60); if (!onTop()) no('not up there before the last blow'); B().state.hp = 1; A().shots.push({ calm: true, update(g, z) { this.gone = true; N.hurt(z.ents[0], 60, {}); }, draw() {} }); let low = false; go(240, null, () => { if (P().onGround && P().y === FLOOR) low = true; }); if (!low) no('the round ends and he stays up there'); }
    { X.seed(7); TT.fight('ten', 'kael', { mode: 'bvb', diff: 3 }); let run = 0, most = 0, ups = 0; for (let i = 0; i < 1500 && V.phase !== 'result' && V.phase !== 'menu'; i++) { if (V.phase === 'fight' && i % 300 === 10 && !P().dead) P().awakeT = P().awakeMax = 900; G.tick(); seen(i); if (V.phase === 'fight' && onTop()) { if (!run) ups++; run++; most = Math.max(most, run); } else run = 0; } out['bot on the ceiling'] = { lost: most, hits: ups, cost: 0 }; if (most > 170) no('a bot stays on the ceiling for ' + most + ' frames'); TT.fight('ten', 'kael'); }
    return bad;
  };
  // ================= SHIZU =================
  TT.own.shizu = (out, t) => {
    const bad = [], no = w => bad.push('shizu: ' + w), A = () => V.f[0], B = () => V.f[1], P = () => V.f[0].p, Q = () => V.f[1].p, q = () => P().thS, hid = () => P().thHide > 0;
    // the most a move takes from the dummy in n frames (left alone it heals), with its hits
    const deal = (m, n, each) => { const h0 = B().state.hp; let least = h0, last = h0, hits = 0; press(m, n, i => { const h = B().state.hp; if (h < last) hits++; last = h; least = Math.min(least, h); if (each) each(i); }); return { lost: h0 - least, hits }; };
    // one skill with the given number of quiet frames behind her
    const shot = (m, gap, quiet, n, o) => { if (o && o.awake) up(gap); else TT.ready(gap); if (o && o.mode) P().modeT = 600; q().quiet = quiet; q().load = 0; return deal(m, n || 100); };
    // 1. the longer she waits, the harder it hits; one shot spends it
    { const a = shot('U', 90, 0), b = shot('U', 90, 600), r = b.lost / a.lost; if (!(r > 1.2 && r < 1.42)) no('waiting makes a shot ' + r.toFixed(2) + ' times as hard (' + a.lost + ' ' + b.lost + ')'); TT.ready(90); q().quiet = 600; let least = 999; press('U', 60, () => { least = Math.min(least, q().quiet); }); if (least > 4) no('a shot does not spend the quiet (' + least + ')'); out['U quiet'] = { lost: Math.round(b.lost), hits: b.hits, cost: 0 }; }
    // 2. Snap Shot goes from one end of the ring to the other, and finds somebody in the air
    { for (const g of [130, 300, 480]) { TT.ready(g, { x: 60 }); if (!(deal('U', 60).lost > 6)) no('Snap Shot does not reach ' + g); if (!free(P())) no('Snap Shot never ends'); } TT.ready(120); Q().y -= 50; Q().onGround = false; Q().vy = -3; if (!(deal('U', 60).lost > 6)) no('Snap Shot misses somebody in the air'); TT.ready(120); Q().x = P().x - 90; const r = deal('U', 60); out['U behind'] = { lost: Math.round(r.lost), hits: r.hits, cost: 0 }; }
    // 3. Stock: ten steps back
    { TT.ready(36); const x0 = Q().x; let far = 0; const r = deal('SU', 80, () => { far = Math.max(far, Math.abs(Q().x - x0)); }); if (!(far >= 70)) no('Stock moves them only ' + Math.round(far)); if (!(r.lost > 6)) no('Stock hardly hurts'); }
    // 4. Listen: struck, she is somewhere else and the shot is on its way
    for (const aw of [false, true]) { if (aw) up(46); else TT.ready(46); q().quiet = 0; const x0 = P().x, h0 = B().state.hp, a0 = A().state.hp; let least = h0, side = 0; for (let f = 0; f < 90; f++) { TT.press('I', f); if (f === 20) TT.strike(B(), A(), 25); G.tick(); seen(f); least = Math.min(least, B().state.hp); if (f > 24) side = Math.max(side, Math.abs(P().x - x0)); } I.raw = {}; if (A().state.hp < a0 - 1) no('Listen' + (aw ? ' awake' : '') + ': the blow reaches her'); if (side < 70) no('Listen: she is still there (' + Math.round(side) + ')'); if (!(h0 - least > 24)) no('Listen answers with only ' + Math.round(h0 - least)); if (!free(P())) no('Listen never ends'); }
    { TT.ready(60); q().quiet = 0; press('I', 70); if (!free(P())) no('Listen, not struck, never ends'); if (!(q().quiet > 100)) no('Listen, not struck, gives her nothing (' + q().quiet + ')'); }
    // 5. Whiteout: gone, free to walk, and the next shot is heavier and goes through a guard
    { TT.ready(200); let n = 0, x0 = P().x, x1 = x0; for (let i = 0; i < 150; i++) { TT.press('SI', i); if (i > 40 && i < 70) I.raw = { KeyD: true }; G.tick(); seen(i); if (hid()) { n++; x1 = P().x; } } I.raw = {}; if (n < 55 || n > 110) no('Whiteout hides her for ' + n + ' frames'); if (!(x1 - x0 > 25)) no('she cannot walk while she is gone (' + Math.round(x1 - x0) + ')'); if (hid() || !free(P())) no('she does not come back out of the snow (' + P().state + ')'); if (!(q().load > 0)) no('no heavier shot after Whiteout'); out['SI gone'] = { lost: n, hits: 1, cost: 0 }; }
    { const a = shot('U', 120, 0).lost; TT.ready(120); q().quiet = 0; press('SI', 130); Q().x = P().x + 120; Q().face = -1; q().quiet = 0; A().state.energy = 300; P().cd = {}; const b = deal('U', 60).lost; if (!(b > a * 1.35)) no('the shot after Whiteout is no heavier (' + a + ' ' + b + ')'); if (q().load > 0) no('the heavier shot is not spent'); }
    { TT.ready(200); press('SI', 60); if (!hid()) no('not gone after 60 frames'); TT.strike(B(), A(), 10); go(6); if (hid()) no('a blow does not end Whiteout'); go(60); if (!free(P())) no('hit in the snow she never gets up'); }
    { TT.ready(200); press('SI', 55); press('U', 12); if (hid()) no('she shoots and is still gone'); go(60); if (!free(P())) no('after a shot out of the snow she is stuck'); }
    // 6. One Breath: held long it is much harder; never more than 105
    { const hold = (n, o) => { if (o) up(120); else TT.ready(120); q().quiet = 0; q().load = 0; const h0 = B().state.hp; let least = h0, at = 0; for (let i = 0; i < n + 90; i++) { I.raw = i < 1 ? { KeyW: true } : i < n ? { KeyW: true, KeyO: true } : {}; G.tick(); seen(i); if (B().state.hp < least) { least = B().state.hp; if (!at) at = i; } } I.raw = {}; if (!free(P())) no('One Breath never ends'); return [h0 - least, at]; };
      const a = hold(4), b = hold(90), c = hold(90, true); if (!(b[0] > a[0] * 1.45)) no('a long breath is hardly worth it (' + a[0] + ' ' + b[0] + ')'); if (a[1] > 48) no('a tap fires only after ' + a[1]); if (b[1] < 70) no('the long breath is not long (' + b[1] + ')'); if (c[0] > 106) no('awake a long breath deals ' + c[0]); const d = hold(4, true); if (!(c[0] > d[0] * 1.25 && c[0] > b[0] * 1.08)) no('awake a long breath is worth no more (tap ' + d[0] + ', long ' + c[0] + ', long not awake ' + b[0] + ')'); out['WO held'] = { lost: Math.round(b[0]), hits: 1, cost: b[1] }; out['WO held aw'] = { lost: Math.round(c[0]), hits: 1, cost: c[1] };
      TT.ready(120); q().quiet = 0; for (let i = 0; i < 45; i++) { I.raw = i < 1 ? { KeyW: true } : { KeyW: true, KeyO: true }; if (i === 30) TT.strike(B(), A(), 10); G.tick(); } I.raw = {}; go(70); if (!free(P())) no('hit while she breathes in she never recovers'); }
    // 7. Cold Barrel holds them for a moment; Hush sends a second shot
    { TT.ready(120); P().modeT = 600; q().quiet = 0; let cold = 0; deal('U', 60, () => { cold = Math.max(cold, B().frozen || 0, B().thSlow || 0); }); if (!(cold > 10)) no('Cold Barrel does not hold them (' + cold + ')'); P().modeT = 0; }
    { const r = shot('U', 120, 0, 80, { awake: true }), s = shot('U', 120, 0, 80); if (r.hits < 2 || s.hits !== 1) no('Hush: ' + r.hits + ' hits, without it ' + s.hits); }
    // 8. the round ends while she is gone in the snow; then a bot plays her
    { X.seed(6); TT.fight('shizu', 'kael', { mode: 'pvp' }); TT.ready(160); press('SI', 60); if (!hid()) no('not gone before the last blow'); B().state.hp = 1; A().shots.push({ calm: true, update(g, z) { this.gone = true; N.hurt(z.ents[0], 60, {}); }, draw() {} }); let back = false; go(200, null, () => { if (!hid()) back = true; }); if (!back) no('the round ends and she stays gone'); }
    { X.seed(7); TT.fight('shizu', 'kael', { mode: 'bvb', diff: 3 }); let run = 0, most = 0, times = 0; for (let i = 0; i < 1500 && V.phase !== 'result' && V.phase !== 'menu'; i++) { G.tick(); seen(i); if (V.phase === 'fight' && hid()) { if (!run) times++; run++; most = Math.max(most, run); } else run = 0; } out['bot gone'] = { lost: most, hits: times, cost: 0 }; if (most > 130) no('a bot stays gone for ' + most + ' frames'); TT.fight('shizu', 'kael'); }
    return bad;
  };
})();

(function () {
  const SW = window.SW, G = SW.game, V = SW.versus, I = SW.input, N = SW.ninja, D = SW.data, HR = D.heroes, TT = window.TT, SLOT = ['u', 'su', 'i', 'si', 'wo'];
  const as = (f, fn) => { const k = G.state, p = G.player; G.state = f.state; G.player = f.p; try { return fn(); } finally { G.state = k; G.player = p; } };
  // n frames with these keys held (codes); each(i) before every tick
  const go = (n, keys, each) => { for (let i = 0; i < n; i++) { I.raw = {}; (keys || []).forEach(c => { I.raw[c] = true; }); if (each) each(i); G.tick(); if (i % 3 === 0) G.render(); } I.raw = {}; };
  // one move: a list of what every frame looked like. see(a, b, f) -> anything
  const film = (name, gap, n, o, see) => { TT.ready(gap, o); const [a, b] = V.f, L = []; if (o && o.pre) o.pre(a, b); for (let f = 0; f < n; f++) { TT.press(name, f); if (o && o.each) o.each(f, a, b); G.tick(); if (f % 3 === 0) G.render(); L.push(see(a, b, f)); } I.raw = {}; return L; };
  const first = (L, ok) => { const i = L.findIndex(ok); return i < 0 ? 9999 : i; }, drops = L => L.filter((h, i) => i && h < L[i - 1] - 0.5).length;
  // his foe answers the keys of the second player for a while
  const awakeFoe = (n, keys, each) => { const b = V.f[1], was = b.bot; b.bot = false; try { go(n, keys, each); } finally { b.bot = was; } };

  // ---------- Wick: faster than anybody; what he does hurts after he has gone; when he is Too Fast the others are slow ----------
  TT.own.wick = (out, t) => {
    const bad = [], no = s => bad.push('wick: ' + s), [a, b] = V.f; void t;
    a.p.vsUlts = 0; TT.ready(200); const s0 = as(a, () => a.p.speed()), s1 = as(b, () => b.p.speed()); if (!(s0 >= s1 * 1.2)) no('not faster than ' + b.hero + ' (' + s0.toFixed(2) + ' / ' + s1.toFixed(2) + ')');
    { const L = film('SU', 60, 60, null, (p, q) => ({ d: p.p.x - q.p.x, h: q.state.hp })), past = first(L, q => q.d > 24), hit = first(L, (q, i) => i && q.h < L[i - 1].h - 0.5); if (past > 40) no('Run Through does not run through'); if (!(hit >= past + 6)) no('Run Through hurts at ' + hit + ', he is past at ' + past); if (drops(L.map(q => q.h)) > 2) no('Run Through does not land all at once'); }
    { const L = film('I', 230, 90, null, (p, q) => ({ x: p.p.x, h: q.state.hp })); if (!drops(L.map(q => q.h))) no('Boom does not cross the ring'); if (Math.abs(L[60].x - L[0].x) > 90) no('Boom: he does not stop'); }
    { const near = film('WO', 40, 100, null, (p, q) => q.state.hp), far = film('WO', 230, 100, null, (p, q) => q.state.hp), d = L => L[0] - Math.min(...L); if (!(d(near) > 20)) no('Run-Up misses at 40'); if (!(d(far) > d(near) + 3)) no('Run-Up is not harder with a longer run: ' + d(near).toFixed(0) + ' at 40, ' + d(far).toFixed(0) + ' at 230'); }
    { const L = film('WO', 90, 80, { each(f, p, q) { if (f === 9) TT.strike(q, p, 10); } }, p => ({ s: p.p.state, h: p.p.thHide || 0 })), e = L[79]; if (e.h > 0 || e.s === 'cast') no('struck before he has gone, he stays away (' + e.s + ' ' + e.h + ')'); }
    // footprints: only in Red Boots do they burn somebody else
    for (const red of [false, true]) { TT.ready(300); if (red) a.p.modeT = 600; go(46, ['KeyD']); const x = a.p.x; a.p.x = x + 60; b.p.x = x - 24; b.p.y = a.p.y; const h = b.state.hp; go(40); const lost = h - b.state.hp; if (red && !(lost >= 3)) no('Red Boots: the footprints do not burn (' + lost + ')'); if (!red && lost > 0) no('footprints burn without Red Boots (' + lost + ')'); }
    // Too Fast: the foe walks at half speed and so do his shots; Wick does not
    const walk = aw => { TT.ready(150, { awake: aw }); const x = b.p.x, w = a.p.x, s = { n: 0, x: 0, y: 0, calm: true, update() { this.n++; }, draw() {} }; b.shots.push(s); awakeFoe(40, ['ArrowRight']); const foe = b.p.x - x; TT.ready(150, { awake: aw }); go(40, ['KeyA']); void w; return { foe, shot: s.n, own: Math.abs(a.p.x - w) }; }, n0 = walk(false), n1 = walk(true);
    if (!(n0.foe > 40)) no('the foe does not walk in this test (' + n0.foe.toFixed(0) + ')'); if (!(n1.foe > n0.foe * 0.3 && n1.foe < n0.foe * 0.68)) no('Too Fast: the foe walks ' + n1.foe.toFixed(0) + ', else ' + n0.foe.toFixed(0)); if (!(n1.shot >= 16 && n1.shot <= 24)) no('Too Fast: the foe\'s shots move ' + n1.shot + ' of 40 frames'); if (n0.shot !== 40) no('the foe is slow without Too Fast (' + n0.shot + ')'); if (!(n1.own > n0.own)) no('Too Fast makes him slower (' + n1.own.toFixed(0) + ' / ' + n0.own.toFixed(0) + ')');
    const stun = aw => film('J', 24, 70, { awake: aw }, (p, q) => q.p.state).filter(s => s === 'hurt').length, u0 = stun(false), u1 = stun(true); if (u1 > u0 + 6) no('Too Fast stretches the stun: ' + u0 + ' -> ' + u1);
    ['U', 'SU', 'I', 'SI', 'WO'].forEach(m => { const x = out[m + '@40'].lost, y = out[m + '@40aw'].lost; if (!(y >= x * 1.25 && y <= x * 2.3)) no(m + ' awake does ' + y + ', small ' + x); }); if (out['WO@40aw'].lost > 105 || out['WO@130aw'].lost > 105) no('Run-Up awake does over 105');
    { const L = film('WI', 100, 240, null, (p, q) => ({ h: q.state.hp, st: p.p.state === 'ult' ? p.p.st : -1 })), i = first(L, (q, j) => j && q.h < L[j - 1].h - 0.5); if (!(L[i] && L[i].st > 120)) no('the ultimate hurts before he snaps his fingers (at ' + (L[i] ? L[i].st : 'never') + ')'); }
    return bad;
  };
  // ---------- Glitch: a window crosses the ring, a picture takes the blow, an arrow carries them off, a skill breaks, a hit is pasted five times ----------
  TT.own.glitch = (out, t) => {
    const bad = [], no = s => bad.push('glitch: ' + s), [a, b] = V.f, max = as(a, () => a.p.hpMax()); void t; a.p.vsUlts = 0; const lost = L => L[0] - Math.min(...L);
    { const L = film('U', 230, 80, null, (p, q) => q.state.hp); if (!drops(L)) no('Error does not cross the ring'); const L2 = film('U', 130, 80, { awake: true }, (p, q) => q.state.hp); if (drops(L2) < 2) no('awakened, the window opens no second one (' + drops(L2) + ')'); }
    { const L = film('SU', 46, 110, { each(f, p, q) { if (f === 17) TT.strike(q, p, 20); } }, (p, q) => ({ x: p.p.x, h: q.state.hp, own: p.state.hp })), xs = L.map(q => q.x); if (Math.max(...xs) - Math.min(...xs) < 40) no('Lag: she is still where she was'); if (L[0].h - L[109].h < 8) no('Lag: no answer (' + (L[0].h - L[109].h).toFixed(0) + ')'); if (L[109].own < L[0].own - 1) no('Lag: the picture does not take the blow'); }
    { let held = 0, top = 999; const L = film('I', 70, 130, null, (p, q) => { if (p.shots.some(s => s && s.isHold)) held++; top = Math.min(top, q.p.y); return q.state.hp; }); if (held < 20) no('Drag and Drop holds nobody (' + held + ')'); if (top > 224 - 50) no('Drag and Drop does not lift them (' + top.toFixed(0) + ')'); if (lost(L) < 24) no('Drag and Drop does ' + lost(L).toFixed(0)); }
    // Corrupt: the last skill the enemy has used does not work for five seconds, the others do
    for (const [keys, slot, other] of [[['Numpad5'], 'i', 'u'], [['Numpad4'], 'u', 'i']]) {
      TT.ready(190); a.p.iframes = 400; awakeFoe(4, keys); awakeFoe(90, []); a.p.iframes = 0; b.p.iframes = 0; b.p.cd = {}; b.clCd = {}; const h = b.state.hp; for (let f = 0; f < 90; f++) { TT.press('SI', f); G.tick(); if (f % 3 === 0) G.render(); } I.raw = {}; const cd = Object.assign({}, b.p.cd);
      if (!(h - b.state.hp > 20)) no('Corrupt does ' + (h - b.state.hp).toFixed(0)); if (!(cd[slot] > 180 && cd[slot] <= 300)) no('Corrupt does not break ' + slot + ' (' + JSON.stringify(cd) + ', last ' + JSON.stringify(b.sk && b.sk.n) + ')'); if (cd[other] > 60) no('Corrupt breaks ' + other + ' too');
      go(50); b.state.energy = 300; const e0 = b.state.energy; awakeFoe(12, keys); if (b.state.energy < e0 - 5) no('the broken skill ' + slot + ' still works');
    }
    { const L = film('WO', 40, 120, null, (p, q) => q.state.hp); if (drops(L) < 5) no('Copy, Paste hits ' + drops(L) + ' times'); }
    // Overwrite: every second hit is written twice
    { const two = red => film('J', 24, 60, { pre(p) { if (red) p.p.modeT = 600; }, each(f) { if (f > 11 && f < 15) I.raw = { KeyJ: true }; } }, (p, q) => q.state.hp), n0 = drops(two(false)), n1 = drops(two(true)); if (!(n1 > n0)) no('Overwrite writes nothing twice (' + n0 + ', ' + n1 + ')'); }
    // the lower her health, the more blows go through her
    const thru = share => { let n = 0; for (let k = 0; k < 12; k++) { TT.ready(60); a.state.hp = max * share; if (k === 0) a.p.glN = 0; const h = a.state.hp; TT.strike(b, a, 6); go(3); if (a.state.hp > h - 1) n++; } return n; }, t1 = thru(1), t2 = thru(0.2); if (t1 > 0) no('whole, ' + t1 + ' of 12 blows go through her'); if (t2 < 2 || t2 > 5) no('nearly gone, ' + t2 + ' of 12 blows go through her');
    // from the air, and at somebody in the air
    ['U', 'I', 'SI', 'WO'].forEach(m => { const L = film(m, 80, 100, { pre(p) { p.p.y = 162; p.p.vy = 0; p.p.onGround = false; } }, (p, q) => q.state.hp); if (!drops(L)) no(m + ' from the air misses somebody on the ground'); });
    { const L = film('U', 110, 70, { each(f, p, q) { if (f < 40) { q.p.y = 160; q.p.vy = 0; } } }, (p, q) => q.state.hp); if (!drops(L)) no('Error does not fly up at somebody in the air'); }
    { const L = film('SU', 46, 120, { awake: true, each(f, p, q) { if (f === 17) TT.strike(q, p, 20); } }, (p, q) => q.state.hp); if (drops(L) < 2) no('awakened, Lag answers ' + drops(L) + ' times'); }
    ['U', 'I', 'SI', 'WO'].forEach(m => { const x = out[m + '@40'].lost, y = out[m + '@40aw'].lost; if (!(y >= x * 1.25 && y <= x * 2.3)) no(m + ' awake does ' + y + ', small ' + x); }); if (out['WO@40aw'].lost > 105 || out['WO@130aw'].lost > 105) no('Copy, Paste awake does over 105');
    { const L = film('WI', 100, 240, null, (p, q) => ({ h: q.state.hp, st: p.p.state === 'ult' ? p.p.st : -1 })), i = first(L, (q, j) => j && q.h < L[j - 1].h - 0.5); if (!(L[i] && L[i].st > 70)) no('the ultimate hurts before the crash (at ' + (L[i] ? L[i].st : 'never') + ')'); }
    return bad;
  };
  // ---------- Hither: through a seam and out behind you, feet sewn to the floor, guards and shots in threads, a square of the world with you in it ----------
  TT.own.hither = (out, t) => {
    const bad = [], no = s => bad.push('hither: ' + s), [a, b] = V.f; void t; a.p.vsUlts = 0; const lost = L => L[0] - Math.min(...L);
    // Seam: out behind them, facing them, also from far and when they stand at the wall
    for (const gap of [60, 200]) { const L = film('SU', gap, 80, null, (p, q) => ({ d: p.p.x - q.p.x, face: p.p.face, h: q.state.hp, s: p.p.state })), past = first(L, q => q.d > 12); if (past > 40) no('Seam: not behind them (gap ' + gap + ')'); else { if (L[past].face !== -1) no('Seam: she comes out with her back to them'); if (lost(L.map(q => q.h)) < 8) no('Seam does ' + lost(L.map(q => q.h)).toFixed(0) + ' (gap ' + gap + ')'); } if (L[79].s === 'cast') no('Seam never ends'); }
    { TT.ready(60); const pw = V.zone ? V.zone.pw : 608; b.p.x = pw - 22; a.p.x = pw - 110; for (let f = 0; f < 70; f++) { TT.press('SU', f); G.tick(); if (f % 3 === 0) G.render(); } I.raw = {}; if (!(a.p.x > 16 && a.p.x < pw - 16)) no('Seam: she comes out in the wall (' + a.p.x.toFixed(0) + ')'); }
    // Stitch: crosses the ring; whoever is hit stays where they are for about a second, although they may strike; then they are free
    { TT.ready(220); const was = b.bot; b.bot = false; const L = []; let h0 = b.state.hp, hit = -1, x0 = 0, up = 0, free = 0, act = false; try { for (let f = 0; f < 210; f++) { TT.press('I', f); I.raw = Object.assign({}, I.raw, hit >= 0 ? { ArrowRight: true, Numpad2: f % 12 < 2 } : {}); G.tick(); if (f % 3 === 0) G.render(); if (hit < 0 && b.state.hp < h0 - 0.5) { hit = f; x0 = b.p.x; } if (hit >= 0) { const s = f - hit; if (s > 3 && s < 54) { L.push(Math.abs(b.p.x - x0)); up = Math.max(up, 224 - b.p.y); } if (s > 3 && s < 96 && b.p.state !== 'hurt' && Math.abs(b.p.x - x0) <= 14) act = true; if (s > 90) free = Math.max(free, Math.abs(b.p.x - x0)); } } } finally { b.bot = was; I.raw = {}; }
      if (hit < 0) no('Stitch does not cross the ring'); else { if (Math.max(...L) > 14) no('Stitch: they walk away (' + Math.max(...L).toFixed(0) + ')'); if (up > 4) no('Stitch: they jump (' + up.toFixed(0) + ')'); if (!act) no('Stitch: they can do nothing at all'); if (free < 30) no('Stitch never lets go (' + free.toFixed(0) + ')'); } }
    // Unpick: a guard is no use against it, and shots near by come apart; far away they do not
    { TT.ready(220, { awake: true }); a.p.vsUlts = 0; const h = b.state.hp; for (let f = 0; f < 150; f++) { TT.press('WO', f); G.tick(); if (f % 3 === 0) G.render(); } I.raw = {}; const n = h - b.state.hp; if (n < 38 || n > 105) no('awakened Cut Out at 220 does ' + n.toFixed(0)); }
    { TT.ready(60); const was = V.dummy; V.dummy = 1; let h = 0, g = ''; try { go(14); g = b.p.state; h = b.state.hp; for (let f = 0; f < 80; f++) { TT.press('SI', f); G.tick(); if (f % 3 === 0) G.render(); } } finally { V.dummy = was; I.raw = {}; } if (g !== 'guard') no('the foe does not guard in this test (' + g + ')'); if (h - b.state.hp < 25) no('Unpick does ' + (h - b.state.hp).toFixed(0) + ' to a guard'); }
    for (const [dx, wipe] of [[90, true], [380, false]]) { TT.ready(420); a.p.x = 60; b.p.x = 560; const s = as(b, () => { const m = b.shots.length; N.shot(b.p, G.zone, 'spark', { x: a.p.x + dx, y: a.p.y - 60, vx: 0, vy: 0, g: 0, life: 200, w: 6, h: 6, dmg: 1 }); return b.shots[m]; }) || a.shots.find(q => q && q.life > 150); if (!s) { no('no shot in this test'); break; } for (let f = 0; f < 60; f++) { TT.press('SI', f); G.tick(); if (f % 3 === 0) G.render(); } I.raw = {}; const there = !s.gone && (b.shots.includes(s) || a.shots.includes(s)); if (wipe && there) no('Unpick leaves a shot near by'); if (!wipe && !there) no('Unpick wipes a shot far away'); s.gone = true; }
    // Cut Out: a square with them in it goes out at the top and comes down
    { let held = 0, top = 999; const L = film('WO', 40, 150, null, (p, q) => { if (p.shots.some(s => s && s.isHold)) held++; top = Math.min(top, q.p.y); return q.state.hp; }); if (held < 24) no('Cut Out holds nobody (' + held + ')'); if (top > 224 - 120) no('Cut Out does not lift them out of the picture (' + top.toFixed(0) + ')'); if (lost(L) < 38) no('Cut Out does ' + lost(L).toFixed(0)); }
    // Measure Twice: every cut a second time
    ['U', 'J'].forEach(m => { const two = on => film(m, m === 'J' ? 24 : 40, 80, { pre(p) { if (on) p.p.modeT = 600; } }, (p, q) => q.state.hp), n0 = drops(two(false)), n1 = drops(two(true)); if (!(n1 > n0)) no('Measure Twice: ' + m + ' is made once (' + n0 + ', ' + n1 + ')'); });
    // Tailor's Eye: the cuts reach across the ring, in pairs
    { const s = film('U', 300, 80, null, (p, q) => q.state.hp), L = film('U', 300, 80, { awake: true }, (p, q) => q.state.hp); if (drops(s)) no('Snip reaches across the ring without the Eye'); if (drops(L) < 2) no('awakened, Snip cuts ' + drops(L) + ' times across the ring'); const L2 = film('SI', 280, 110, { awake: true }, (p, q) => q.state.hp); if (!drops(L2)) no('awakened, Unpick does not reach across the ring'); }
    // from the air, and at somebody in the air
    ['U', 'SU', 'I', 'SI'].forEach(m => { const L = film(m, 64, 100, { pre(p) { p.p.y = 162; p.p.vy = 0; p.p.onGround = false; } }, (p, q) => q.state.hp); if (!drops(L)) no(m + ' from the air misses somebody on the ground'); });
    ['SU', 'I'].forEach(m => { const L = film(m, 90, 90, { each(f, p, q) { if (f < 34) { q.p.y = 164; q.p.vy = 0; } } }, (p, q) => q.state.hp); if (!drops(L)) no(m + ' misses somebody in the air'); });
    ['U', 'SU', 'I', 'SI', 'WO'].forEach(m => { const x = out[m + '@40'].lost, y = out[m + '@40aw'].lost; if (!(y >= x * 1.25 && y <= x * 2.3)) no(m + ' awake does ' + y + ', small ' + x); }); if (out['WO@40aw'].lost > 105 || out['WO@130aw'].lost > 105) no('Cut Out awake does over 105');
    { const L = film('WI', 100, 240, null, (p, q) => ({ h: q.state.hp, st: p.p.state === 'ult' ? p.p.st : -1 })), i = first(L, (q, j) => j && q.h < L[j - 1].h - 0.5); if (!(L[i] && L[i].st > 40)) no('the ultimate hurts before the first cut (at ' + (L[i] ? L[i].st : 'never') + ')'); }
    return bad;
  };
  void N; void HR; void SLOT;
})();

(function () {
  const TT = window.TT; if (!TT) return;
  const SW = window.SW, G = SW.game, V = SW.versus, I = SW.input, N = SW.ninja;
  // an awakening ends after one ultimate (js/vsawaken.js counts them): forget the ones thrown before
  const _rd = TT.ready; TT.ready = function (gap, o) { if (o && o.awake && V.f[0]) V.f[0].p.vsUlts = 0; return _rd.apply(this, arguments); };
  // press a move (or nothing) and let n frames go by; each(f, a, b) before every one. lost: what the other one lost, by blows
  const run = TT.go = (name, n, each) => { const b = V.f[1], r = { lost: 0, hits: 0 }; let last = b.state.hp; for (let f = 0; f < n; f++) { if (name) TT.press(name, f); else I.raw = {}; if (each) each(f, V.f[0], b); G.tick(); if (f % 3 === 0) G.render(); if (b.state.hp < last) { r.lost += last - b.state.hp; r.hits++; } last = b.state.hp; } I.raw = {}; return r; };
  // a shot of the other one's, as if one of his long range skills had thrown it
  const shoot = TT.shoot = (b, a, o) => { o = o || {}; if (o.skill) b.sk = { n: 0, kind: 'R', t0: b.p.t || 0, id: b.hero, m: 0, f: b }; const d = Math.sign(a.p.x - b.p.x) || 1; b.shots.push({ calm: true, x: 0, y: 0, update(g, z) { this.gone = true; N.shot(b.p, z, 'x', Object.assign({ x: a.p.x - d * 44, y: a.p.y - 22, vx: d * 6, vy: 0, life: 60, w: 10, h: 10, dmg: 20, kx: 2, ky: -1, stun: 20, paint(ctx, x, y) { ctx.fillStyle = '#fff'; ctx.fillRect(x - 3, y - 3, 6, 6); } }, o.shot)); }, draw() {} }); };

  // ================= YON =================
  TT.own.yon = out => {
    const bad = [], [a, b] = V.f, p = a.p, no = s => bad.push('yon: ' + s), got = [], small = {};
    // the parcels come in one fixed order, four different ones
    for (let k = 0; k < 5; k++) { TT.ready(90); let what = null; const r = run('U', 90, () => { a.shots.forEach(s => { if (s && s.yon && !what) what = s.yon; }); }); got.push(what); if (what && !small[what]) small[what] = r.lost; if (!(r.lost > 3)) no('parcel ' + what + ' does not arrive'); }
    if (new Set(got.slice(0, 4)).size !== 4 || got[4] !== got[0] || !got[0]) no('the order of the parcels: ' + got.join());
    // what flies into the lid comes back out with the next parcel, bigger; once
    for (const way of ['blow', 'shot', 'long range skill']) {
      TT.ready(46); const h0 = a.state.hp; run('SU', 80, f => { if (f === 15) { if (way === 'blow') TT.strike(b, a, 20); else shoot(b, a, { skill: way !== 'shot' }); } }); if (a.state.hp < h0 - 1) no(way + ': he is hurt behind the lid'); if (!(p.thY && p.thY.big)) { no(way + ' is not kept'); continue; }
      TT.ready(90); let what = null; const r = run('U', 90, () => { a.shots.forEach(s => { if (s && s.yon && !what) what = s.yon; }); }); if (!(r.lost > small[what] * 1.25)) no(way + ': the next parcel is no bigger (' + what + ' ' + Math.round(r.lost) + ' to ' + Math.round(small[what]) + ')'); if (p.thY.big) no(way + ': it stays big');
    }
    // put away: hidden inside, and out again somewhere else
    { TT.ready(50); const x0 = b.p.x; let held = 0, hid = 0; const r = run('WO', 120, () => { if (a.shots.some(s => s && s.isHold && !s.gone)) held++; if (p.thY && p.thY.inside) hid++; }); if (!held) no('Put Away holds nobody'); if (hid < 12) no('Put Away: never inside (' + hid + ')'); if (Math.abs(b.p.x - x0) < 40) no('Put Away: out at the same place (' + Math.round(b.p.x - x0) + ')'); if (!(r.lost > 15)) no('Put Away does ' + r.lost); }
    // Heavy Load: nothing moves him
    const push = mode => { TT.ready(60); if (mode) { p.modeT = 600; p.modeMax = 600; } const x0 = p.x; let up = 0; run(null, 40, f => { if (f === 2) TT.strike(b, a, 20, { kx: -8, ky: -5, heavy: true }); up = Math.max(up, 224 - p.y); }); p.modeT = 0; return [Math.abs(p.x - x0), up]; }, n0 = push(false), n1 = push(true); if (n0[0] < 8) no('the test blow does not push (' + n0 + ')'); if (n1[0] > 3 || n1[1] > 2) no('pushed in Heavy Load (' + n1.map(Math.round) + ')');
    // blows from behind land on the trunk
    const hurt = face => { TT.ready(60); p.face = face; const h0 = a.state.hp; run(null, 8, f => { if (f === 1) TT.strike(b, a, 20); p.face = f < 2 ? face : p.face; }); return h0 - a.state.hp; }, h1 = hurt(1), h2 = hurt(-1); if (!(h2 < h1 * 0.7)) no('the trunk does not cover his back (' + h1 + ' / ' + h2 + ')');
    // broken off in the middle, nothing is left behind
    for (const m of ['U', 'I', 'SI', 'WO']) { TT.ready(70); run(m, 100, f => { if (f === 13) TT.strike(b, a, 20, { heavy: true, ky: -3 }); }); if (p.thY && p.thY.hold) no(m + ': the trunk stays in the air after a blow'); if (a.shots.filter(s => s && !s.gone && !s.calm).length) no(m + ': something is left after a blow'); }
    // the swing goes all the way round
    TT.ready(-52); if (!(run('SI', 70).lost > 3)) no('the swing does not reach behind him');
    // Unpacked: a second thing with every skill
    { TT.ready(110, { awake: true }); const n = new Set(); run('U', 70, () => { a.shots.forEach(s => { if (s && s.yon) n.add(s.yon); }); }); if (n.size < 2) no('Unpacked: only one parcel'); }
    if (!(out['I@40aw'].hits > out['I@40'].hits)) no('Unpacked: nothing falls after the piano'); if (!(out['SI@40aw'].hits > out['SI@40'].hits)) no('Unpacked: nothing flies out of the swing'); if (!(out['WO@40aw'].hits > out['WO@40'].hits)) no('Unpacked: nothing follows Put Away');
    { TT.ready(46, { awake: true }); const n = new Set(); run('SU', 80, f => { if (f === 15) TT.strike(b, a, 20); a.shots.forEach(s => { if (s && s.yon) n.add(s.yon); }); }); if (!n.size) no('Unpacked: the lid sends nothing back at once'); }
    return bad;
  };

  // ================= AUDRA =================
  TT.own.audra = out => {
    const bad = [], [a, b] = V.f, p = a.p, no = s => bad.push('audra: ' + s), held = f => f.shots.some(s => s && s.isHold && !s.gone);
    // Push: the air shoves you across the ring, from near and from far
    for (const gap of [40, 180]) { TT.ready(gap); const x0 = b.p.x, r = run('U', 100); if (!(r.lost > 3)) no('Push does nothing at ' + gap); if (b.p.x - x0 < 80) no('Push at ' + gap + ' moves nobody (' + Math.round(b.p.x - x0) + ')'); }
    // Lift: you hang there, and then you do not
    { TT.ready(60); let top = 0, still = 0; const r = run('SU', 110, () => { const h = 224 - b.p.y; top = Math.max(top, h); if (held(a) && h > 44) still++; }); if (!(r.lost > 8)) no('Lift does not hurt (' + r.lost + ')'); if (top < 50) no('Lift is no higher than ' + Math.round(top)); if (still < 14) no('Lift: no still moment (' + still + ')'); }
    // Rubble: four slabs, one after another
    { TT.ready(120); const r = run('I', 130); if (r.hits < 4) no('Rubble: ' + r.hits + ' of four slabs arrive'); }
    // Wrong Way: for two seconds left is right
    for (const gap of [40, 170]) { TT.ready(gap); let most = 0, n = 0; run('SI', 200, () => { most = Math.max(most, b.thSwap || 0); if (b.thSwap > 0) n++; }); if (most < 100 || most > 130) no('Wrong Way at ' + gap + ': left is right for ' + most + ' frames'); if (n < 90) no('Wrong Way at ' + gap + ' is felt for ' + n + ' frames'); }
    // Her Hand: he strikes himself, three blows and more; she never comes near him
    { TT.ready(60); let near = 999; const x0 = p.x, r = run('WO', 120, () => { near = Math.min(near, Math.abs(p.x - b.p.x)); }); if (r.hits < 4) no('Her Hand: ' + r.hits + ' blows'); if (Math.abs(p.x - x0) > 6) no('Her Hand: she goes there herself'); }
    // one shot is stopped, the next one is not, and after a while one is stopped again; a blow never is
    { const hp = () => a.state.hp, one = () => { const h0 = hp(); shoot(b, a); run(null, 40); return h0 - hp(); }; TT.ready(150); if (p.thA) p.thA.stop = 0; const r1 = one(), r2 = one(); if (r1 > 0) no('the first shot is not stopped (' + r1 + ')'); if (!(r2 > 0)) no('the second shot is stopped as well'); TT.ready(150); run(null, 260); const r3 = one(); if (r3 > 0) no('after a while no shot is stopped'); TT.ready(40); if (p.thA) p.thA.stop = 0; const h0 = hp(); run(null, 10, f => { if (f === 2) TT.strike(b, a, 20); }); if (!(hp() < h0)) no('a blow is stopped'); }
    // Deep Quiet: not one sound before a skill lands
    { const AU = SW.audio, _s = AU.sfx, heard = mode => { TT.ready(180); if (mode) { p.modeT = 600; p.modeMax = 600; } let n = 0, on = true; const w = AU.sfx; AU.sfx = function () { return w.apply(this, arguments); }; const h0 = b.state.hp; run('U', 60, () => { if (b.state.hp < h0) on = false; n = on ? (p.thA ? p.thA.said : 0) : n; }); AU.sfx = _s; p.modeT = 0; return n; }; if (p.thA) { p.thA.said = 0; const n0 = heard(false); p.thA.said = 0; const n1 = heard(true); if (!(n0 > 0)) no('the test hears nothing without Deep Quiet'); if (n1 > 0) no('Deep Quiet: ' + n1 + ' sounds before the blow'); } }
    // broken off in the middle, nothing of hers goes on hurting
    for (const m of ['U', 'I', 'SI', 'WO', 'SU']) { TT.ready(70); run(m, 130, f => { if (f === 13) TT.strike(b, a, 20, { heavy: true, ky: -3 }); }); if (a.shots.filter(s => s && !s.gone && !s.calm).length) no(m + ': something is left after a blow'); }
    // Open Eyes: every skill takes hold twice
    for (const m of ['U', 'SU', 'I', 'SI', 'WO']) { const q = out[m + '@40']; let w = out[m + '@40aw']; if (!(w.hits > q.hits)) { TT.ready(60); run(null, 90); TT.ready(50, { awake: true }); w = run(m, 110); } if (!(w.hits > q.hits)) no('Open Eyes: ' + m + ' takes hold only once (' + w.hits + ' / ' + q.hits + ')'); }
    return bad;
  };

  // ================= ROWAN =================
  TT.own.rowan = out => {
    const bad = [], [a, b] = V.f, p = a.p, no = s => bad.push('rowan: ' + s), held = f => f.shots.some(s => s && s.isHold && !s.gone), Y = () => p.thR || {}, full = () => { a.state.hp = p.hpMax(); };
    // Gauntlet: the fist leaves her arm, reaches right across the ring, and comes home
    for (const gap of [40, 230]) { TT.ready(gap); let off = 0; const r = run('U', 130, () => { if (Y().hand) off++; }); if (!(r.lost > 3)) no('Gauntlet does nothing at ' + gap); if (off < 14) no('Gauntlet at ' + gap + ': she is without her hand for ' + off + ' frames'); if (Y().hand) no('Gauntlet at ' + gap + ': the fist never comes home'); }
    // Fall Apart: the blow goes through, she stands up behind him and strikes
    for (const way of ['blow', 'shot']) { TT.ready(46); const h0 = a.state.hp, side = Math.sign(b.p.x - p.x), r = run('SU', 110, f => { if (f === 17) { if (way === 'blow') TT.strike(b, a, 20); else shoot(b, a); } }); if (a.state.hp < h0) no('Fall Apart: the ' + way + ' hurts her'); if (Math.sign(b.p.x - p.x) === side) no('Fall Apart (' + way + '): she is not behind him'); if (!(r.lost > 3)) no('Fall Apart (' + way + ') does not strike'); if (p.thHide > 0) no('Fall Apart (' + way + '): she stays away'); }
    // and in the corner there is still room behind him
    { TT.ready(46, { x: SW.versus.zone.pw - 70 }); const r = run('SU', 110, f => { if (f === 17) TT.strike(b, a, 20); }); if (!(r.lost > 3)) no('Fall Apart in the corner does not strike'); if (p.x > SW.versus.zone.pw - 12) no('Fall Apart puts her into the wall'); }
    // Halberd: slow, heavy, and the ground splits farther than the blade reaches
    { TT.ready(40); let first = 0; const h0 = b.state.hp; run('I', 100, f => { if (!first && b.state.hp < h0) first = f; }); if (first < 26) no('Halberd is not slow (' + first + ')'); TT.ready(125); if (!(run('I', 100).lost > 3)) no('the ground does not split as far as 125'); }
    // Helm: it strikes, comes back through him, and lands on her neck; no head meanwhile
    for (const gap of [40, 170]) { TT.ready(gap); let off = 0; const r = run('SI', 150, () => { if (Y().helm) off++; }); if (r.hits < 2) no('Helm at ' + gap + ' strikes ' + r.hits + ' times'); if (off < 20) no('Helm at ' + gap + ': she is without it for ' + off + ' frames'); if (Y().helm) no('Helm at ' + gap + ' never comes home'); }
    // Open Armour: shut in, and thrown out
    { TT.ready(50); let n = 0, hid = 0; const r = run('WO', 120, () => { if (held(a)) n++; if (Y().shut) hid++; }); if (!n) no('Open Armour holds nobody'); if (hid < 12) no('Open Armour: never shut in (' + hid + ')'); if (!(r.lost > 15)) no('Open Armour does ' + r.lost); }
    // Second Oath: nothing makes her step back; knocked down, the pieces come home with a blow
    { const push = mode => { TT.ready(60); if (mode) { p.modeT = 600; p.modeMax = 600; } const x0 = p.x; let up = 0; run(null, 40, f => { if (f === 2) TT.strike(b, a, 20, { kx: -8, ky: -3 }); up = Math.max(up, 224 - p.y); }); p.modeT = 0; full(); return [Math.abs(p.x - x0), up]; }, n0 = push(false), n1 = push(true); if (n0[0] < 8) no('the test blow does not push (' + n0 + ')'); if (n1[0] > 3 || n1[1] > 2) no('pushed in Second Oath (' + n1.map(Math.round) + ')');
      TT.ready(40); p.modeT = 600; p.modeMax = 600; const h0 = b.state.hp; run(null, 80, f => { if (f === 2) TT.strike(b, a, 20, { heavy: true, launch: true, ky: -7 }); }); if (!(b.state.hp < h0)) no('Second Oath: the pieces come home without a blow'); if (p.thHide > 0) no('Second Oath: she stays in pieces'); p.modeT = 0; full(); }
    // what is broken stands up again: once
    { TT.ready(120); full(); a.state.hp = 1; p.die(); if (p.dead) no('a fatal blow kills her the first time'); else { run(null, 150, () => { a.hitT = SW.versus.t; }); /* (practice heals whoever is left alone: not here) */ if (p.dead || !(a.state.hp > 1)) no('she does not stand up again (' + a.state.hp + ')'); if (a.state.hp > p.hpMax() * 0.3) no('she stands up with ' + Math.round(a.state.hp / p.hpMax() * 100) + ' per cent'); if (p.thHide > 0 || p.state === 'cast') no('she stays on the floor'); p.die(); if (!p.dead) no('she stands up a second time'); } p.dead = false; p.deadT = 0; p.enter('idle'); full(); }
    // Nobody Home: every piece she throws comes back a second time
    for (const m of ['U', 'I', 'SI', 'WO']) { const q = out[m + '@40'], w = out[m + '@40aw']; if (!(w.hits > q.hits)) no('Nobody Home: ' + m + ' strikes no more often (' + w.hits + ' / ' + q.hits + ')'); }
    { const n = aw => { TT.ready(46, { awake: aw }); return run('SU', 110, f => { if (f === 17) TT.strike(b, a, 20); }).hits; }, n0 = n(false), n1 = n(true); if (!(n1 > n0)) no('Nobody Home: Fall Apart strikes no more often (' + n1 + ' / ' + n0 + ')'); }
    // broken off in the middle: nothing of hers goes on hurting, and nothing stays lost
    for (const m of ['U', 'I', 'SI', 'WO', 'SU']) { TT.ready(70); run(m, 150, f => { if (f === 13) TT.strike(b, a, 20, { heavy: true, ky: -3, unblockable: true }); }); full(); if (a.shots.filter(s => s && !s.gone && !s.calm).length) no(m + ': something is left after a blow'); if (Y().hand || Y().helm || p.thHide > 0 || (p.thSt && p.thSt.live)) no(m + ': a piece stays lost after a blow'); }
    return bad;
  };
})();

(function () {
  const SW = window.SW, G = SW.game, V = SW.versus, D = SW.data, TT = window.TT, FL = 14 * 16;
  const at = (f, fn) => { const k = G.state; G.state = f.state; try { return fn(); } finally { G.state = k; } };
  // press a move and watch n frames; each(f, a, b) after every frame
  const run = (name, n, each) => { const [a, b] = V.f; for (let f = 0; f < n; f++) { if (name) TT.press(name, f); G.tick(); if (f % 3 === 0) G.render(); if (each) each(f, a, b); } SW.input.raw = {}; };
  const has = (f, k) => f.shots.filter(s => s && s.gd === k && !s.gone).length;
  // a plain shot of fighter b that flies at a's chest from 60 px away
  const fire = (b, a, dmg) => { const d = b.p.x > a.p.x ? -1 : 1, s = new SW.Proj({ x: a.p.x - d * 60, y: a.p.y - 20, vx: d * 6, dmg, w: 12, h: 12, life: 40, kx: 2, stun: 20, render() {} }); b.shots.push(s); return s; };

  // (an awakening ends with its one ultimate, js/vsawaken.js: the move tests have used it up)
  const _ready = TT.ready; TT.ready = function () { V.f.forEach(f => { f.p.vsUlts = 0; f.thrownT = undefined; }); return _ready.apply(this, arguments); };

  TT.own.gilda = (out, t) => {
    const bad = [], no = w => bad.push('gilda: ' + w);
    // U: three needles in the air, more awakened
    for (const [aw, n] of [[false, 3], [true, 5]]) { TT.ready(200, { awake: aw }); let m = 0; run('U', 46, (f, a) => { m = Math.max(m, has(a, 'needle')); }); if (m < n) no('U sets ' + m + ' needles, not ' + n + (aw ? ' (awake)' : '')); }
    // S+U: whoever stands in it cannot walk away for about a second; whoever is in the air is not caught
    TT.ready(60); let x0 = null, off = 0, held = 0; run('SU', 120, (f, a, b) => { const s = a.shots.find(q => q && q.gd === 'floor' && q.held); if (s) { held++; if (x0 === null) x0 = b.p.x; off = Math.max(off, Math.abs(b.p.x - x0)); b.p.vx = 2.4; } });
    if (held < 45 || held > 80) no('S+U holds the feet for ' + held + ' frames'); if (off > 5) no('S+U: he walks ' + off.toFixed(1) + ' px in it');
    TT.ready(60); { const h0 = V.f[1].state.hp; run('SU', 50, (f, a, b) => { b.p.y = FL - 44; b.p.vy = 0; b.p.onGround = false; }); if (V.f[1].state.hp < h0) no('S+U catches somebody in the air'); }
    // I: seen coming, then two blows. S+I: lands, sets, breaks: two blows as well
    const first = (name, gap) => { TT.ready(gap); const b = V.f[1], h0 = b.state.hp; let one = -1; run(name, 110, f => { if (one < 0 && b.state.hp < h0) one = f; }); return one; };
    const fi = first('I', 100); if (fi < 24) no('I hits without a warning (frame ' + fi + ')'); if (out['I@130'].hits < 2 || out['I@40'].hits < 2) no('the hand must strike and close'); if (out['SI@130'].hits < 2) no('the lash must land and break');
    // W+O: a statue while she holds him, and nobody at 130
    TT.ready(40); { let coat = 0, hold = 0; run('WO', 110, (f, a, b) => { const h = a.shots.find(s => s && s.isHold && !s.gone); if (h) { hold++; if (h.d.look === 'gdStatue') coat++; } }); if (hold < 25 || coat < 25) no('Touch: held ' + hold + ' frames, a statue for ' + coat); } if (out['WO@130'].lost) no('Touch reaches 130');
    // Fine Gold slows, and only then
    TT.ready(24); run('J', 40); const s0 = V.f[1].thSlow; TT.ready(24); V.f[0].p.modeT = 300; let s1 = 0; run('J', 40, (f, a, b) => { s1 = Math.max(s1, b.thSlow || 0); }); if (s0 > 0) no('her blows slow without the form'); if (!(s1 > 20)) no('Fine Gold does not slow');
    // bare hands: another body, more of everything
    TT.ready(60, { awake: true }); { const [a] = V.f, s = at(a, () => a.p.sheet()); if (s !== 'gilda_aw') no('sheet awake: ' + s); } for (const m of ['U', 'SU', 'I', 'SI', 'WO']) { const a = out[m + '@40'].lost, b = out[m + '@40aw'].lost; if (!(b >= a * 1.35 && b <= a * 2.15)) no(m + ' awake ' + b + ' against ' + a); }
    // the passive: one shot becomes a lump at her feet, the next one right after does not; a blow by hand never does
    TT.ready(160); run(null, 4); { const [a, b] = V.f; a.p.gdT = 0; let h0 = a.state.hp; fire(b, a, 20); let m = 0; run(null, 24, () => { m = Math.max(m, has(a, 'lump')); }); if (a.state.hp < h0) no('the first shot hurts her'); if (!m) no('no lump falls'); h0 = a.state.hp; fire(b, a, 20); run(null, 24); if (!(a.state.hp < h0)) no('the second shot does not hurt'); }
    TT.ready(40); { const [a, b] = V.f; a.p.gdT = 0; const h0 = a.state.hp; TT.strike(b, a, 20); run(null, 6); if (!(a.state.hp < h0)) no('a blow by hand turns to gold'); }
    // after the ultimate nobody is left gold or hidden
    TT.ready(100); run('WI', 330); { const b = V.f[1].p; if (b.thCoat || b.thHide > 0) no('he stays a statue'); }
    void t; void D; return bad;
  };
  // what a hero leaves on the zone: Somni's things carry sd ('moth' | 'maw' | 'cold' | 'ring' | 'hole' | 'bite')
  const sd = (f, k) => f.shots.filter(s => s && s.sd === k && !s.gone && !(s._sk && s._sk.hide));   // there, and not hidden by the engine
  TT.own.somni = (out, t) => {
    const bad = [], no = w => bad.push('somni: ' + w);
    // U: a handful, on curved paths: they leave the straight line to him by a good way, up and down, and arrive all the same
    for (const [aw, n] of [[false, 5], [true, 8]]) { TT.ready(170, { awake: aw }); let m = 0, hi = 0, lo = 0; run('U', 70, (f, a) => { const q = sd(a, 'moth'); m = Math.max(m, q.length); q.forEach(s => { const o = s.y - (a.p.y - 22); hi = Math.min(hi, o); lo = Math.max(lo, o); }); }); if (m < n) no('U wakes ' + m + ' moths, not ' + n + (aw ? ' (awake)' : '')); if (hi > -20 || lo - hi < 34) no('U flies straight (' + hi.toFixed(0) + '..' + lo.toFixed(0) + ')'); } if (out['U@130'].hits < 3) no('U@130 lands only ' + out['U@130'].hits);
    // S+U: through him and out behind; nothing touches him on the way; it stays cold there
    TT.ready(60); { const [a, b] = V.f, side = Math.sign(b.p.x - a.p.x), h0 = a.state.hp; let cold = 0, struck = 0; run('SU', 90, (f, x, y) => { if (sd(x, 'cold').length) cold++; if (f > 10 && f < 24 && x.p.state === 'cast') { TT.strike(y, x, 20, { unblockable: true }); struck++; } }); if (Math.sign(b.p.x - a.p.x) === side) no('S+U does not pass through him'); if (Math.abs(a.p.x - b.p.x) < 20) no('S+U stops inside him'); if (a.state.hp < h0 || struck < 5) no('S+U: he can be hit while he drifts (' + struck + ')'); if (cold < 40) no('S+U: it is cold for only ' + cold + ' frames'); }
    // I: seen coming, two blows, and whoever steps out of it is not bitten
    { TT.ready(100); const b = V.f[1], h0 = b.state.hp; let one = -1, maw = 0; run('I', 110, (f, a) => { if (one < 0 && b.state.hp < h0) one = f; if (sd(a, 'maw').length) maw++; }); if (one < 26) no('I bites without a warning (frame ' + one + ')'); if (!maw) no('I: nothing comes up'); if (out['I@130'].hits < 2 || out['I@40'].hits < 2) no('I must bite and shake'); }
    { TT.ready(100); const b = V.f[1], h0 = b.state.hp; run('I', 80, f => { if (f > 22) { b.p.x += 3.4; } }); if (b.state.hp < h0) no('I cannot be walked out of'); }
    // S+I: the floor opens a little way off; he goes under and comes down from the top of the screen
    for (const gap of [40, 90]) { TT.ready(gap); let under = 0, high = 0, hold = 0, gone = 0; run('SI', 120, (f, a, b) => { const h = a.shots.find(s => s && s.isHold && !s.gone); if (!h) return; hold++; if (b.p.y > FL + 8) under++; if (b.p.y < FL - 120) high++; if (b.p.y > FL + 30) gone++; }); if (hold < 25 || !under || !high) no('S+I at ' + gap + ': held ' + hold + ', under the floor ' + under + ', from above ' + high); void gone; }
    TT.ready(170); { const b = V.f[1], h0 = b.state.hp; run('SI', 100); if (b.state.hp < h0) no('S+I reaches 170'); } TT.ready(70); { const b = V.f[1], h0 = b.state.hp; run('SI', 60, f => { if (f < 40) { b.p.y = FL - 46; b.p.vy = 0; b.p.onGround = false; } }); if (b.state.hp < h0) no('S+I takes somebody out of the air'); }
    // W+O: asleep, and it hurts a little to wake; over the rings nobody sleeps; the first blow counts double and is the last of it
    for (const gap of [60, 130]) { TT.ready(gap); const b = V.f[1]; let sl = 0, hw = -1, h1 = 0; run('WO', 170, f => { if (b.thSleep > 0) { sl++; h1 = b.state.hp; } else if (sl && hw < 0) hw = h1 - b.state.hp; }); if (sl < 60 || sl > 90) no('W+O at ' + gap + ': asleep for ' + sl + ' frames'); run(null, 6); if (!(b.state.hp < h1)) no('W+O at ' + gap + ': waking up does not hurt'); }
    TT.ready(90); { const b = V.f[1]; let sl = 0; run('WO', 110, f => { b.p.y = FL - 58; b.p.vy = 0; b.p.onGround = false; if (b.thSleep > 0) sl++; }); if (sl) no('W+O reaches somebody who has jumped over it'); }
    TT.ready(60); { const [a, b] = V.f; let done = 0, h0 = 0, h1 = 0; run('WO', 150, f => { if (b.thSleep > 0 && !done && b.thSleep < 60) { h0 = b.state.hp; TT.strike(a, b, 20); done = f; } if (done && f === done + 3) h1 = b.state.hp; }); if (!done || h0 - h1 < 36) no('the first blow on a sleeper: ' + (h0 - h1)); if (done && b.state.hp < h1) no('it hurts again after somebody else woke him'); }
    // Drowse: near him the enemy is slow; far away and without the form he is not
    const slow = (gap, m) => { TT.ready(gap); V.f[0].p.modeT = m; let s = 0; run(null, 20, (f, a, b) => { s = Math.max(s, b.thSlow || 0); }); return s; }; if (slow(60, 0)) no('slow without the form'); if (!slow(60, 200)) no('Drowse does not slow'); if (slow(220, 200)) no('Drowse slows from far away');
    // Wide Awake: other eyes, and the thing with the teeth joins every one of the five
    TT.ready(60, { awake: true }); { const [a] = V.f, s = at(a, () => a.p.sheet()); if (s !== 'somni_aw') no('sheet awake: ' + s); }
    for (const m of ['U', 'SU', 'I', 'SI', 'WO']) { const a = out[m + '@40'].lost, b = out[m + '@40aw'].lost; if (!(b >= a * 1.3 && b <= a * 2.3)) no(m + ' awake ' + b + ' against ' + a); TT.ready(60, { awake: true }); let n = 0; run(m, 150, (f, x) => { n = Math.max(n, sd(x, 'bite').length); }); if (!n) no(m + ' awake: the thing does not bite'); TT.ready(60); n = 0; run(m, 100, (f, x) => { n = Math.max(n, sd(x, 'bite').length); }); if (n) no(m + ': it bites while he sleeps'); }
    // the passive: he has dozed off: the first blow goes through him, the next one does not; while he moves none does
    TT.ready(40); { const [a, b] = V.f; run(null, 70); let h0 = a.state.hp; TT.strike(b, a, 20); run(null, 3); if (a.state.hp < h0) no('a blow wakes him while he dozes'); run(null, 30); h0 = a.state.hp; TT.strike(b, a, 20); run(null, 3); if (!(a.state.hp < h0)) no('the second blow does not hurt either'); }
    TT.ready(40); { const [a, b] = V.f; run('J', 20); const h0 = a.state.hp; TT.strike(b, a, 20); run(null, 3); if (!(a.state.hp < h0)) no('he cannot be hit while he is busy'); }
    // after the ultimate nobody is hidden or asleep
    TT.ready(100); run('WI', 330); V.f.forEach((f, i) => { if (f.p.thHide > 0 || f.thSleep > 0 || f.p.thCoat) no('after the ultimate fighter ' + i + ' is not himself'); });
    void t; return bad;
  };
  // Motley's things carry mt: 'ball' (flying) 'up' (it hangs in the air) 'boot' 'box' 'glove' 'mallet' 'mask' 'fit' 'husk' 'ghost' and 'second' (what was hidden in the trick)
  const mt = (f, k) => f.shots.filter(s => s && s.mt === k && !s.gone && !(s._sk && s._sk.hide));
  TT.own.motley = (out, t) => {
    const bad = [], no = w => bad.push('motley: ' + w), CAST = ['U', 'SU', 'I', 'SI', 'WO'];
    // press a move, note every loss of the enemy: [frame, how much]
    const watch = (name, n, each) => { const b = V.f[1]; let h = b.state.hp; const L = []; run(name, n, (f, a, q) => { if (b.state.hp < h) { L.push([f, h - b.state.hp]); } h = b.state.hp; if (each) each(f, a, q); }); return L; };
    // U: three balls, each of them touches the floor on its way; three quick knocks, a pause, and then all of them at once
    { TT.ready(130); let m = 0; const low = new Set(); const L = watch('U', 130, (f, a) => { const q = mt(a, 'ball'); m = Math.max(m, q.length); q.forEach(s => { if (s.y > FL - 14) low.add(s); }); }); if (m < 3) no('U throws ' + m + ' balls'); if (low.size < 3) no('U: only ' + low.size + ' balls bounce'); const z = L.length; if (z < 4) no('U@130 lands ' + z + ' times'); else { if (L[z - 1][0] - L[z - 2][0] < 10) no('U: no pause before the last knock (' + L.map(q => q[0]) + ')'); if (L[2][0] - L[0][0] > 20) no('U: the first three are too slow (' + L.map(q => q[0]) + ')'); if (L[z - 1][1] <= L[0][1]) no('U: the last knock is no heavier'); } }
    // ... and once more than you think: whoever jumps over the first pass still has them behind him
    { TT.ready(110); const L = watch('U', 150, (f, a, b) => { if (f > 14 && f < 52) { b.p.y = FL - 62; b.p.vy = 0; b.p.onGround = false; } }); if (!L.length) no('U: a ball he has jumped over does not come back'); }
    // S+U: he lies flat, the blow goes over him, the foot does not miss, not even far away; nothing happens if nobody strikes
    for (const gap of [30, 86]) { TT.ready(gap); const [a, b] = V.f, h0 = a.state.hp, h1 = b.state.hp; let top = 0, boot = 0; run('SU', 100, f => { if (f === 17) TT.strike(b, a, 20); top = Math.max(top, FL - b.p.y); if (mt(a, 'boot').length) boot++; }); if (a.state.hp < h0) no('S+U at ' + gap + ': the blow lands'); if (!(b.state.hp < h1 - 3)) no('S+U at ' + gap + ': the foot misses'); if (top < 45) no('S+U at ' + gap + ': he flies only ' + Math.round(top) + ' px'); if (boot < 12) no('S+U: the boot is there for ' + boot + ' frames'); }
    { TT.ready(40); const [a, b] = V.f, h1 = b.state.hp; run('SU', 70); if (b.state.hp < h1) no('S+U hurts without having been struck'); if (a.p.state === 'cast') no('S+U: he does not get up'); }
    // I: a box that stands there and waits; nobody is hurt; whoever comes near gets it; after five seconds it is gone; never more than two
    { TT.ready(190); const [a, b] = V.f, h1 = b.state.hp; run('I', 40); let n = 0; run(null, 190, () => { n += mt(a, 'box').length ? 1 : 0; }); if (n < 185) no('I: the box stands for only ' + n + ' of 190 frames'); if (b.state.hp < h1) no('I: it goes off with nobody near'); const q = mt(a, 'box')[0]; if (q) { b.p.x = q.x + 24; b.p.y = FL; const L = watch(null, 34); if (!L.length) no('I: he stands next to it and nothing happens'); else if (L[0][0] < 3) no('I: it gives no sign before it opens'); } }
    { TT.ready(190); const [a] = V.f; run('I', 40); run(null, 330); if (mt(a, 'box').length) no('I: the box stays for ever'); }
    { TT.ready(200); const [a] = V.f; let m = 0; for (let i = 0; i < 3; i++) { a.state.energy = 300; Object.keys(a.p.cd || {}).forEach(k => { a.p.cd[k] = 0; }); a.p.x -= 14; run('I', 50, () => { m = Math.max(m, mt(a, 'box').length); }); } if (m !== 2) no('I: ' + m + ' boxes at once'); }
    { TT.ready(40); const L = watch('I', 110); if (!L.length || L[0][0] < 26) no('I at his feet hits at frame ' + (L[0] || [])[0]); }
    // S+I: slow, seen for a long time, and it can be walked away from
    { TT.ready(60); let m = 0; const L = watch('SI', 110, (f, a) => { if (mt(a, 'mallet').length) m++; }); if (!L.length || L[0][0] < 30) no('S+I comes down at frame ' + (L[0] || [])[0]); if (m < 34) no('S+I: the mallet is there for ' + m + ' frames'); }
    { TT.ready(100); const L = watch('SI', 90, (f, a, b) => { if (f > 14) b.p.x += 3.2; }); if (L.length) no('S+I cannot be walked away from'); }
    // W+O: the mask sits on him; two seconds without skills; he is shaken several times; over it nothing happens
    for (const gap of [60, 130]) { TT.ready(gap); let mu = 0, fit = 0; const L = watch('WO', 190, (f, a, b) => { if (b.thMute > 0 && !G.hitstop) mu++; if (mt(a, 'fit').length) fit++; }); /* in the fight's own time: while a blow freezes the picture, nothing counts down */ if (mu < 100 || mu > 130) no('W+O at ' + gap + ': no skills for ' + mu + ' frames'); if (fit < 90) no('W+O at ' + gap + ': he laughs for ' + fit + ' frames'); if (L.length < 4) no('W+O at ' + gap + ': he is shaken ' + L.length + ' times'); }
    { TT.ready(90); let mu = 0; run('WO', 90, (f, a, b) => { b.p.y = FL - 62; b.p.vy = 0; b.p.onGround = false; if (b.thMute > 0) mu++; }); if (mu) no('W+O reaches somebody who has jumped over it'); }
    // Encore: the last trick comes again by itself, once, thrown by somebody who is not there; and only in the form
    const act = (m, o) => { TT.ready(m === 'SU' ? 46 : 60, o); if (o && o.mode) V.f[0].p.modeT = 300; let g = 0, two = 0; const L = watch(m, 170, (f, a, b) => { if (m === 'SU' && f === 17) TT.strike(b, a, 20); if (m === 'I' && o && o.mode && f === 112) { const q = mt(a, 'box')[0]; if (q) { b.p.x = q.x + 20; b.p.y = FL; b.p.vx = 0; } } g = Math.max(g, mt(a, 'ghost').length); /* a trap: the second one waits until he comes near */ two = Math.max(two, mt(a, 'second').length); }); return { g, two, L, sum: L.reduce((q, r) => q + r[1], 0) }; };
    for (const m of CAST) { const p = act(m), e = act(m, { mode: true }), w = act(m, { awake: true }); if (p.g) no(m + ' comes again without the form'); if (e.g !== 1) no('Encore ' + m + ': ' + e.g + ' ghosts'); if (!(e.sum > p.sum * 1.45)) no('Encore ' + m + ': ' + e.sum.toFixed(0) + ' against ' + p.sum.toFixed(0)); if (p.two) no(m + ': the second trick without the awakening'); if (!w.two) no(m + ' awake: no second trick in it'); if (!(w.sum >= p.sum * 1.3 && w.sum <= p.sum * 2.3)) no(m + ' awake ' + w.sum.toFixed(0) + ' against ' + p.sum.toFixed(0)); }
    TT.ready(60, { awake: true }); { const [a] = V.f, s = at(a, () => a.p.sheet()); if (s !== 'motley_aw') no('sheet awake: ' + s); }
    // the passive: the first blow finds an empty costume, and he stands behind the one who struck it; the next one hurts; so does one in the middle of a trick
    TT.ready(40); { const [a, b] = V.f, side = Math.sign(b.p.x - a.p.x); a.p.mtT = 0; run(null, 3); let h0 = a.state.hp, m = 0; TT.strike(b, a, 20); run(null, 10, () => { m = Math.max(m, mt(a, 'husk').length); }); if (a.state.hp < h0) no('the first blow hurts him'); if (Math.sign(b.p.x - a.p.x) === side) no('he is not behind him'); if (!m) no('no costume is left'); if (a.p.face !== Math.sign(b.p.x - a.p.x)) no('he looks the wrong way'); run(null, 26); h0 = a.state.hp; TT.strike(b, a, 20); run(null, 4); if (!(a.state.hp < h0)) no('the second blow does not hurt'); }
    TT.ready(60); { const [a, b] = V.f; a.p.mtT = 0; const h0 = a.state.hp; run('SI', 24, f => { if (f === 18) TT.strike(b, a, 20); }); if (!(a.state.hp < h0)) no('he cannot be hit in the middle of a trick'); }
    // after the ultimate everybody is himself, and the marks of the fight are back
    TT.ready(100); run('WI', 330); V.f.forEach((f, i) => { if (f.p.thHide > 0 || f.thMute > 0 || f.p.thCoat) no('after the ultimate fighter ' + i + ' is not himself'); }); if ((SW.clashUI && !SW.clashUI.on) || SW.mvNoHud) no('the marks of the fight stay hidden');
    void t; return bad;
  };
})();

// the checks know what every move deals by itself: a hero's balance number (js/thorn/<id>.js, look.bal) is set aside while they measure
(function () {
  const SW = window.SW, B = SW.versusBalance, F = SW.dmgFloor, run = TT.run;
  TT.run = function (id) {
    const d = B.DMG[id], h = B.HP[id], p = F && F.PRO[id]; B.DMG[id] = B.HP[id] = 1; if (p) delete F.PRO[id]; B.apply();
    try { return run.apply(this, arguments); } finally { B.DMG[id] = d; B.HP[id] = h; if (p) F.PRO[id] = p; B.apply(); }
  };
})();
TT.all = async function (ids) {
  ids = ids || TT.ALL; const bad = await TT.check(ids), say = (id, w) => { bad.push(id + ': ' + w); };
  for (const id of ids) {
    try { TT.run(id).bad.forEach(w => say(id, w)); } catch (e) { say(id, 'stopped: ' + e.message); }
    for (const [foe, lv] of [['nyra', 3], ['brakk', 1], ['kael', 4]]) { try { TT.bots(id, foe, 1200, lv); } catch (e) { say(id, 'bots v ' + foe + ' stopped: ' + e.message); } }
    console.log(id, bad.filter(w => w.indexOf(id) === 0).length || 'ok'); await new Promise(r => setTimeout(r, 0));
  }
  TT.chance.forEach(w => bad.push('chance used while drawing: ' + w)); return bad;
};
