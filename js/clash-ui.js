'use strict';
// Shattered Worlds — the four kinds of skill on the screen (js/clash.js, 2026-12-26): a mark beside every skill in the move
// list, in the Training list, on the hero select screen and under the bars during a fight, and the ring of what beats what on
// the pause screen. Drawing and words only. Loaded after js/grab-show.js (it draws the marks). SW.clashUI.on = false hides it.
(function () {
  const SW = window.SW, CL = SW.clash, V = SW.versus, G = SW.game, D = SW.data, W = SW.W, H = SW.H, GS = SW.grabShow, text = SW.text;
  if (!CL || !V || !V.draw || !CL.icon || !GS) return;
  const UI = SW.clashUI = { on: true, seen: 0 }, round = Math.round;
  const WORD = UI.WORD = { G: 'GRAB', C: 'COUNTER', R: 'LONG RANGE', P: 'POWER', '*': 'NEUTRAL', X: 'COPY' };
  const TINT = Object.assign({ X: ['#2c2808', '#ffe066', '#fff8d0'] }, GS.TINT), RING = ['G', 'C', 'R', 'P'];

  // the same marks, seven pixels high, for the small places
  const BITS = {
    G: ['#.#.#..', '#.#.#..', '#.#.#.#', '#####.#', '.######', '.#####.', '..###..'],
    C: ['..#....', '.##....', '######.', '.##..##', '..#...#', '.....##', '..####.'],
    R: ['.......', '#...#..', '.#..##.', '.######', '.#..##.', '#...#..', '.......'],
    P: ['.#####.', '#######', '#######', '.#####.', '...#...', '...#...', '..###..'],
    '*': ['...#...', '...#...', '#######', '.#####.', '..###..', '.##.##.', '.#...#.'],
    X: ['#####..', '#...#..', '#.#####', '#.#...#', '###...#', '..#...#', '..#####']
  }, KEEP = {};
  const mini = UI.mini = (k, dim) => {
    const key = k + (dim ? 'd' : ''); if (KEEP[key]) return KEEP[key]; const b = BITS[k]; if (!b) return null; const c = document.createElement('canvas'); c.width = c.height = 9; const x = c.getContext('2d'), T = TINT[k], on = (i, j) => !!b[j] && b[j][i] === '#';
    for (let j = -1; j < 8; j++) for (let i = -1; i < 8; i++) if (on(i, j)) { x.fillStyle = dim ? '#5a6078' : !on(i, j - 1) ? T[2] : T[1]; x.fillRect(i + 1, j + 1, 1, 1); } else if (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1)) { x.fillStyle = '#05060c'; x.fillRect(i + 1, j + 1, 1, 1); }
    return (KEEP[key] = c);
  };
  // the copied skill's mark in the large size: two frames, one over the other
  const COPY = (() => { const c = document.createElement('canvas'); c.width = c.height = 13; const x = c.getContext('2d'), T = TINT.X; [[1, 0, 8, 8], [4, 4, 8, 8]].forEach(([a, b, w, h]) => { x.fillStyle = T[0]; x.fillRect(a - 1, b, w + 2, h + 1); x.fillStyle = T[1]; x.fillRect(a, b, w, h); x.fillStyle = T[2]; x.fillRect(a, b, w, 1); x.fillStyle = T[0]; x.fillRect(a + 1, b + 1, w - 2, h - 2); }); return c; })();
  const big = k => (k === 'X' ? COPY : CL.icon(k));

  // which of the five slots an ability is on (U, S+U, I, S+I, W+O), or -1
  const slotOf = UI.slotOf = (hero, id) => { const h = D.heroes[hero], B = SW.moves && SW.moves.BURST[hero], S = SW.signature && SW.signature.SIG[hero]; const n = h.kit.slice(0, 3).indexOf(id); return n >= 0 ? n : B && B.id === id ? 3 : S && S.id === id ? 4 : -1; };
  const kind = (hero, n) => { const k = n < 0 ? '-' : CL.kindOf(hero, n); return WORD[k] ? k : ''; };
  const rowsOf = hero => { const h = D.heroes[hero]; return h.kit.filter((id, i) => D.abilities[id] && !(h.kit.length >= 7 && i === 3)); };   // (the rows of the move list, as js/versus.js lists them)
  const put = (ctx, c, x, y) => { if (c) ctx.drawImage(c, round(x), round(y)); };

  // GRAB > COUNTER > LONG RANGE > POWER > back to GRAB
  function ring(ctx, x, y, words) {
    const gap = 5; let X = x; RING.concat('G').forEach((k, i) => { put(ctx, big(k), X, y - 3); X += 13; if (words && i < 4) { text(ctx, WORD[k], X + 2, y, TINT[k][1]); X += 2 + SW.textW(WORD[k]); } if (i < 4) { X += gap; ctx.fillStyle = '#8a92b8'; for (let j = 0; j < 3; j++) ctx.fillRect(round(X + j), y + j, 2, 7 - j * 2 > 0 ? 7 - j * 2 : 1); X += 4 + gap; } });
    return X - x;
  }
  const ringW = words => 65 + RING.reduce((s, k) => s + 14 + (words ? 2 + SW.textW(WORD[k]) : 0), 0);

  function moves(ctx, f) {
    const h = D.heroes[f.hero]; let y = 50;
    rowsOf(f.hero).forEach(id => {
      const a = D.abilities[id], k = kind(f.hero, slotOf(f.hero, id)); if (k) { put(ctx, big(k), 54, y - 3); text(ctx, WORD[k], 74 + SW.textW(a.name) + 8, y, TINT[k][1]); }
      y += 9 + SW.wrap(V.moveDesc(id), W - 74 - 12).length * 8 + 3;
    });
    const name = h.name.toUpperCase(), who = 'PLAYER 1   -   ' + h.title + '   -   ' + h.element, w = ringW(false); if (22 + SW.textW(name) * 2 + SW.textW(who) < W - 24 - w) ring(ctx, W - 12 - w, 12, false);
  }
  function pause(ctx) {
    const y = 192; text(ctx, 'When two skills meet, each kind beats the next one in the ring.', W / 2, y, '#ffffff', { align: 'center' });
    ring(ctx, (W - ringW(true)) / 2, y + 15, true);
    text(ctx, 'A grab also goes straight through a guard: jump, step away or answer with power.', W / 2, y + 32, '#8a92b8', { align: 'center' });
  }
  function train(ctx) { const f = V.f[0]; rowsOf(f.hero).forEach((id, i) => { const k = kind(f.hero, slotOf(f.hero, id)); if (k) put(ctx, mini(k), 43, 52 + i * 9); }); }
  const KEYW = ['U', 'S+U', 'I', 'S+I', 'W+O'], SLOT = ['u', 'su', 'i', 'si', 'wo'];
  function fight(ctx) {
    V.f.forEach((f, i) => { if (!f.p || !D.heroes[f.hero]) return; const own = { has: id => !G.has || hasFor(f, id) }; for (let n = 0; n < 5; n++) { const k = kind(f.hero, n); if (!k || !own.has(idAt(f.hero, n))) continue; const x = n < 4 ? (i ? W - 10 - (4 - n) * 30 : 10 + n * 30) : i ? W - 166 : 130; put(ctx, mini(k, ((f.p.cd || {})[SLOT[n]] || 0) > 0), x + SW.textW(KEYW[n]) + 1, H - 39); } });
  }
  const idAt = (hero, n) => { const h = D.heroes[hero]; return n < 3 ? h.kit[n] : n === 3 ? (SW.moves.BURST[hero] || {}).id : (SW.signature.SIG[hero] || {}).id; };
  const hasFor = (f, id) => { const keep = G.state; G.state = f.state; const r = !!id && G.has(id); G.state = keep; return r; };
  function pick(ctx) { const id = D.heroOrder[V.pick[V.step]]; if (!CL.KIND[id]) return; for (let n = 0; n < 5; n++) put(ctx, big(kind(id, n)), W - 10 - (5 - n) * 16 + 3, 254); }

  const _vd = V.draw; V.draw = function (ctx) {
    const r = _vd.apply(this, arguments); if (!UI.on || !CL.on || V.mode === 'duel') return r;
    ctx.save(); ctx.globalAlpha = 1;
    try {
      if (V.phase === 'pick') { if (!(SW.stories && SW.stories.open)) pick(ctx); }   // (a page of Hero Stories, opened with M, lies over hero select)
      else if (V.f && V.f.length === 2 && V.f[0] && V.f[1] && G.scene === 'vs' && ['intro', 'fight', 'ko'].indexOf(V.phase) >= 0) {
        if (V.paused) { if (V.pPage === 'moves') moves(ctx, V.f[V.pWho]); else if (!V.pPage) pause(ctx); }
        else { if (!SW.mvNoHud) fight(ctx); if (V.mode === 'train' && V.showMoves) train(ctx); }
      }
    } catch (e) { UI.on = false; console.error('clash-ui', e); }
    ctx.restore(); return r;
  };

  // ================= words =================
  const I = SW.i18n; if (!I || !I.add) return;
  const add = (l, m) => { const d = I.dict[l], o = {}; for (const k in m) if (!d || !d.has(k)) o[k] = m[k]; I.add(l, o); };   // (never over a line that is there already)
  add('es', {
    GRAB: 'AGARRE', COUNTER: 'CONTRA', 'LONG RANGE': 'DISTANCIA', POWER: 'POTENCIA', NEUTRAL: 'NEUTRAL', COPY: 'COPIA', CAUGHT: 'ATRAPADO', TURNED: 'DEVUELTO', BROKEN: 'ROTO', READ: 'LEÍDO',
    'When two skills meet, each kind beats the next one in the ring.': 'Cuando dos habilidades chocan, cada tipo vence al siguiente del anillo.',
    'A grab also goes straight through a guard: jump, step away or answer with power.': 'Un agarre también atraviesa la guardia: salta, aléjate o responde con potencia.'
  });
  add('zh', {
    GRAB: '擒拿', COUNTER: '反击', 'LONG RANGE': '远程', POWER: '重击', NEUTRAL: '中立', COPY: '复制', CAUGHT: '抓住', TURNED: '反弹', BROKEN: '打断', READ: '看穿',
    'When two skills meet, each kind beats the next one in the ring.': '两个技能相遇时，每一类克制圈中的下一类。',
    'A grab also goes straight through a guard: jump, step away or answer with power.': '擒拿还能直接突破防御：跳开、拉开距离，或用重击回应。'
  });
})();
