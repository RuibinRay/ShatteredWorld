'use strict';
// Shattered Worlds - The Hollow Crown story mode, CHAPTER 3: THE SURFACE, as the film tells it (episode 3, js/film/ep03.js;
// the same story as book/chapters/ch03.md). The film's scenes, and between them the parts of it that are played, on the
// film's own sets: js/story/ch03-stage.js and boss-tarek.js.
(function () {
  const SW = window.SW, T = SW.tale, C = SW.ch2, Y = SW.yard, F = SW.film;
  if (!T || !T.chapter || !C || !F || !T.KINDS.film || !T.KINDS.rush || !T.KINDS.tarek) return;
  const W = Y.W, strip = () => C.strip();
  T.chapter(3, {
    title: 'The Surface', place: 'Ash Road, the ridge, Mile Zero', zone: 'dunes', spawn: 'start', col: '#ffb040',
    get card() { return W('Up the boiler lift, and into the wind. A boy on the end of a chain, a cask of water, an arrow from a mile away, and a race nobody told Kael he could not win.', '坐锅炉升降笼往上，一头撞进风里。链子那头的孩子，一桶水，一里外射来的箭，还有一场没人告诉凯尔赢不了的赛跑。'); },
    get after() { return W('He asked where the water goes, and he sat down where the maps start. Then we win once.', '他问了水往哪儿去，也在地图开始的地方坐下了。那就赢一次。'); },
    xp: 200, creds: 60,
    beats: [
      { kind: 'card' },
      { kind: 'film', scenes: ['e3_a_lift', 'e3_b_wind', 'e3_c1_lookout'], cast: {} },                 // the boiler lift; the wind; the lookout
      { kind: 'rush', zone: 'dunes', goal: () => W('Reach the boy on the end of the chain', '去救链子那头的孩子') },
      { kind: 'film', scenes: ['e3_c2_chain'] },                                                       // the man with the chain
      { kind: 'gang', zone: 'dunes', goal: () => W('Stand up to the chain gang', '顶住链子帮') },
      { kind: 'film', scenes: ['e3_c3_iron'], after: strip },                                          // iron
      { kind: 'tarek', zone: 'dunes', goal: () => W('Beat Tarek: catch the chain', '打赢塔里克：接住链子') },
      { kind: 'learn', ids: ['magnet_grip'] },
      { kind: 'film', scenes: ['e3_e1_water'], after: strip },                                         // the water in the sand
      { kind: 'cask', zone: 'dunes', goal: () => W('Take a cask to the girl on the ridge', '搬一桶水，给山脊上的女孩') },
      { kind: 'film', scenes: ['e3_e2_two', 'e3_f_arrow', 'e3_g_ridge', 'e3_h1_bet'], after: strip },  // two casks; the arrow (two jobs inside the scene); the ridge; the bet
      { kind: 'race', zone: 'dunes', goal: () => W('First to Jax\'s porch', '先到杰克斯的门廊') },
      { kind: 'film', scenes: ['e3_h2_porch', 'e3_i_bar', 'e3_j_lamp', 'e3_k_shoulder', 'e3_l_forge', 'e3_m_past'], after() { strip(); const t = SW.game.state.tale, pg = (T.pages || []).find(p => p.ch === 3); if (pg) { t.pages = t.pages || {}; t.pages[pg.id] = true; SW.game.toast(W('A page of the book is in the journal (Esc)', '日志里多了一页书（Esc）'), '#f5c542'); } } },
      { kind: 'end' }
    ]
  });
})();
