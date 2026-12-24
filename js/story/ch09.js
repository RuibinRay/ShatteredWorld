'use strict';
// Shattered Worlds - The Hollow Crown story mode, CHAPTER 9: THE TOURNAMENT, PART TWO, as the film tells it (episode 9,
// js/film/ep09.js; the same story as book/chapters/ch09.md). Deepline has one warrior left and needs four wins in a row:
// Hollis, Pyra, Nyra, Aldric. The four bouts are played (js/story/boss-bowl.js) on the film's own floor
// (js/story/ch09-stage.js), each ending in the film's own ending of it; then the champion, and Interlude F.
(function () {
  const SW = window.SW, T = SW.tale, C = SW.ch2, Y = SW.yard, F = SW.film;
  if (!T || !T.chapter || !C || !F || !T.KINDS.film || !T.KINDS.hollis || !T.KINDS.pyra || !T.KINDS.nyra9 || !T.KINDS.aldric || !T.KINDS.pierce) return;
  const W = Y.W, strip = () => C.strip();
  T.chapter(9, {
    title: 'The Tournament, Part Two', place: 'The Stone Bowl', zone: 'pit', spawn: 'door', col: '#ffe27a',
    get card() { return W('One warrior left, and the whole Bowl laughing. Two of the Surface, two of the Sky. In ninety-six years Deepline has never won two bouts in a row.', '只剩一个人，整个石碗都在笑。地表两个，天上两个。九十六年里，深线从没连赢过两场。'); },
    get after() { return W('Champion. By tomorrow the whole city will know his face.', '冠军。明天，全城都会认得这张脸。'); },
    xp: 420, creds: 160,
    beats: [
      { kind: 'card' },
      { kind: 'film', scenes: ['e9_a_open'], cast: {} },                                              // four of them, one of you; the ledger
      { kind: 'hollis', zone: 'pit', spawn: 'door', goal: () => W('Round five: Hollis', '第五轮：霍利斯') },
      { kind: 'film', scenes: ['e9_b2_floor', 'e9_c_pick6'] },                                        // the totem; "Write this one down to Deepline."; he chooses Pyra
      { kind: 'pyra', zone: 'pit', spawn: 'door', goal: () => W('Round six: Pyra', '第六轮：派拉') },
      { kind: 'film', scenes: ['e9_e_surfout', 'e9_f_box', 'e9_g_nyra'] },                            // the Surface is out; the needle climbs; "Then shout."
      { kind: 'nyra9', zone: 'pit', spawn: 'door', goal: () => W('Round seven: Nyra', '第七轮：妮拉') },
      { kind: 'film', scenes: ['e9_i_nyrafin', 'e9_j_corner'] },                                      // the last note, and the sky (a job); the corner (jobs)
      { kind: 'aldric', zone: 'pit', spawn: 'door', goal: () => W('Round eight: Aldric', '第八轮：奥德瑞') },
      { kind: 'film', scenes: ['e9_l1_down'] },                                                       // "The oath does not cut a kneeling man." (a job)
      { kind: 'pierce', zone: 'pit', spawn: 'door', goal: () => W('All of it, into one point: W + U', '全部，放进一个尖里：W + U') },
      { kind: 'film', scenes: ['e9_l2_pierce', 'e9_m_champion', 'e9_n_face'], after: strip },         // Storm Pierce; the champion (a job); the needle falls
      { kind: 'film', scenes: ['e9_o_mirror'], after() { const t = SW.game.state.tale, pg = (T.pages || []).find(p => p.ch === 9); if (pg) { t.pages = t.pages || {}; t.pages[pg.id] = true; SW.game.toast(W('A page of the book is in the journal (Esc)', '日志里多了一页书（Esc）'), '#f5c542'); } } },   // Interlude F: a face of one's own
      { kind: 'end' }
    ]
  });
})();
