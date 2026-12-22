'use strict';
// Shattered Worlds - The Hollow Crown story mode, CHAPTER 2: DEEPLINE, as the film tells it (episode 2, js/film/ep02.js;
// the same story as book/chapters/ch02.md). The film's scenes, and between them the parts of it that are played, on the
// film's own sets: js/story/ch02-stage.js, boss-vex.js and boss-vesper.js.
(function () {
  const SW = window.SW, T = SW.tale, C = SW.ch2, Y = SW.yard, F = SW.film;
  if (!T || !T.chapter || !C || !F || !T.KINDS.film || !T.KINDS.vexboss || !T.KINDS.vesper) return;
  const W = Y.W, strip = () => C.strip();
  T.chapter(2, {
    title: 'Deepline', place: 'Vex\'s yard, the Drowned Line, the Lantern Market', zone: 'yard', spawn: 'start', col: '#5aa0ff',
    get card() { return W('A cart, a bet, and a man who can call every tin plate on you. Two brothers show Kael the whole of Deepline in one day.', '一辆车，一个赌，和一个能把你身上每块铁皮都叫过去的人。两个哥哥，用一天带凯尔走遍深线。'); },
    get after() { return W('He held the storm in, and he stood still. And somebody in a crimson scarf let him go.', '他攥住了雷，也站稳了脚。还有一个系着红围巾的人，放他走了。'); },
    xp: 180, creds: 60,
    beats: [
      { kind: 'card' },
      { kind: 'film', scenes: ['e2_a_rules'], cast: {} },                                              // the rules, and the cart
      { kind: 'cart', zone: 'yard', goal: () => W('Push the cart to the tunnel (D)', '把车推到隧道口（D）') },
      { kind: 'film', scenes: ['e2_a2_title', 'e2_b1_bet'], after: strip },                            // the title; the bet in Vex's yard
      { kind: 'vexbout', zone: 'yard', goal: () => W('Get Vex off the ground', '把维克斯打离地面') },
      { kind: 'film', scenes: ['e2_b2_minus', 'e2_c1_docks'], after: strip },                          // against the wall; Dock Four
      { kind: 'middle', zone: 'slums', goal: () => W('Get in the middle', '站到他们中间去') },
      { kind: 'film', scenes: ['e2_c2_middle', 'e2_d_ledger', 'e2_e_dyna'], after: strip },            // the box; the ledger; Dyna
      { kind: 'film', scenes: ['e2_f_furnace', 'e2_g_thorne'] },                                       // the furnace; Thorne
      { kind: 'film', scenes: ['e2_h_nami', 'e2_i_sen'] },                                             // hold it in; stand still (both played inside the scene)
      { kind: 'film', scenes: ['e2_j1_rules'] },                                                       // no tin, no charging
      { kind: 'vexboss', zone: 'yard', goal: () => (SW.game.state.tale.vex === 2 ? W('Climb the crane (W at its leg), out to the cable', '爬上吊车（贴着铁架按 W），去抓钢索') : W('Beat Vex. No charging.', '打赢维克斯。别冲。')) },
      { kind: 'film', scenes: ['e2_j2_cable', 'e2_k_lantern', 'e2_l1_raid'], after: strip },           // the storm in the magnet; the market; the raid
      { kind: 'squad', zone: 'market', spawn: 'west', goal: () => W('Hold off the Night Ward', '挡住夜巡队') },
      { kind: 'film', scenes: ['e2_l2_between'] },                                                     // "Move." "No."
      { kind: 'vesper', zone: 'market', spawn: 'west', goal: () => W('Stand between Vesper and Rook', '挡在韦斯帕和鲁克中间') },
      { kind: 'film', scenes: ['e2_l3_lamps', 'e2_m_gate', 'e2_n_vesper', 'e2_o_maren'], after() { strip(); const t = SW.game.state.tale, pg = (T.pages || []).find(p => p.ch === 2); if (pg) { t.pages = t.pages || {}; t.pages[pg.id] = true; SW.game.toast(W('A page of the book is in the journal (Esc)', '日志里多了一页书（Esc）'), '#f5c542'); } } },
      { kind: 'end' }
    ]
  });
})();
