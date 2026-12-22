'use strict';
// Shattered Worlds - The Hollow Crown story mode, CHAPTER 4: THE HIDDEN VILLAGE, as the film tells it (episode 4,
// js/film/ep04.js; the same story as book/chapters/ch04.md and Interlude D). The film's scenes, and between them the parts
// of it that are played, on the film's own sets: js/story/ch04-stage.js and boss-brann.js.
(function () {
  const SW = window.SW, T = SW.tale, C = SW.ch2, Y = SW.yard, F = SW.film;
  if (!T || !T.chapter || !C || !F || !T.KINDS.film || !T.KINDS.glow || !T.KINDS.brann) return;
  const W = Y.W, strip = () => C.strip();
  T.chapter(4, {
    title: 'The Hidden Village', place: 'The northern rim, the Hidden village, the Glowwild', zone: 'dunes', spawn: 'start', col: '#cfe0f4',
    get card() { return W('Five days north, where the maps quit. A man the size of a door who does not talk, a ring nobody has been pushed out of, a wood that bites, and an old man who writes everything down.', '往北五天，地图到头的地方。一个像门板一样、不说话的男人，一个没人被推出过的石圈，一片会咬人的林子，还有一个什么都记下来的老人。'); },
    get after() { return W('The Surface fights for the Surface. Then Deepline fights for Deepline. But first: up.', '地表为地表而战。那就深线自己打。不过先上去。'); },
    xp: 220, creds: 70,
    beats: [
      { kind: 'card' },
      { kind: 'film', scenes: ['e4_a_snow', 'e4_b1_roar'], cast: {} },                                 // the notch in the rocks; the roar; the totem
      { kind: 'learn', ids: ['thunder_totem'] },
      { kind: 'brann', zone: 'dunes', goal: () => W('Find out what you weigh', '称称你有多重') },
      { kind: 'learn', ids: ['overcharge'] },
      { kind: 'film', scenes: ['e4_b2_draw', 'e4_c_fire', 'e4_d_path', 'e4_e_gate', 'e4_f_forge', 'e4_g1_ring'], after: strip },   // a draw; his fire; the gate; the forge; the ring
      { kind: 'ring', zone: 'dunes', goal: () => W('Taro, without lightning', '不用雷，对太郎') },
      { kind: 'film', scenes: ['e4_g2_out', 'e4_h_brakk'], after: strip },                             // out of the ring; Brakk; two errands
      { kind: 'steps', zone: 'dunes', goal: () => W('Up the 212 steps, before it gets light', '天亮前，爬上那 212 级台阶') },
      { kind: 'film', scenes: ['e4_i_dawn', 'e4_j1_glow'], after: strip },                             // the bell; Ume and Kova
      { kind: 'glow', zone: 'dunes', goal: () => W('Follow Ume, and touch nothing', '跟着梅走，什么都别碰') },
      { kind: 'film', scenes: ['e4_j2_bank', 'e4_k_dune', 'e4_l_pyra', 'e4_m_ledger', 'e4_n_guard', 'e4_o_bell', 'e4_p_wall', 'e4_q_heard'], after() { strip(); const t = SW.game.state.tale, pg = (T.pages || []).find(p => p.ch === 4); if (pg) { t.pages = t.pages || {}; t.pages[pg.id] = true; SW.game.toast(W('A page of the book is in the journal (Esc)', '日志里多了一页书（Esc）'), '#f5c542'); } } },   // the gully; Dune (a job); a warm cat; the ledger; the arm guard (a job); the bell at night
      { kind: 'end' }
    ]
  });
})();
