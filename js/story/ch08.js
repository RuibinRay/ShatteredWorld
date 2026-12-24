'use strict';
// Shattered Worlds - The Hollow Crown story mode, CHAPTER 8: THE TOURNAMENT, PART ONE, as the film tells it (episode 8,
// js/film/ep08.js; the same story as book/chapters/ch08.md). Kael does not fight in this chapter: he is Deepline's last
// card, and four bouts are fought in front of him. The film's scenes, with the things Kael himself does in them played
// (js/story/ch08-stage.js): the token, the ice that flies at the boy, the hand for Sen, the walk out into the laugh.
(function () {
  const SW = window.SW, T = SW.tale, C = SW.ch2, Y = SW.yard, F = SW.film;
  if (!T || !T.chapter || !C || !F || !T.KINDS.film || !T.KINDS.shards) return;
  const W = Y.W, strip = () => C.strip();
  T.chapter(8, {
    title: 'The Tournament, Part One', place: 'The Stone Bowl', zone: 'pit', spawn: 'door', col: '#ffd98a',
    get card() { return W('The Stone Bowl. Three layers, nine warriors, first to five. Deepline has three of them, and the loud one goes last.', '石碗。三层，九名选手，先得五分者胜。深线有三个人，吵的那个，最后上。'); },
    get after() { return W('The Sky, two. The Surface, one. Deepline, one, and one warrior left. The whole Bowl is laughing.', '天空层，两分。地表，一分。深线，一分，只剩一个人。整个石碗都在笑。'); },
    xp: 240, creds: 100,
    beats: [
      { kind: 'card' },
      { kind: 'film', scenes: ['e8_a_tunnel'], cast: {} },                                            // the boy and the anthem; the token (a job)
      { kind: 'film', scenes: ['e8_b_arena', 'e8_c_rules'] },                                         // the Bowl; the truce; first to five
      { kind: 'film', scenes: ['e8_d_bout1', 'e8_e_after1'] },                                        // Aldric and Nami; "Don't." (a job)
      { kind: 'film', scenes: ['e8_f1_fight2'] },                                                     // fire and ice; the wall goes up
      { kind: 'shards', zone: 'pit', spawn: 'door', goal: () => W('Break the ice before it reaches the boy', '在冰碴打到那孩子之前，把它打碎') },
      { kind: 'film', scenes: ['e8_f2_fight2', 'e8_g_box'], after: strip },                           // "There's a kid here!"; Pyra's point; the Ark's box
      { kind: 'film', scenes: ['e8_h_pick3', 'e8_i_bout3'] },                                         // the last card (a job); one stroke
      { kind: 'film', scenes: ['e8_j_after3', 'e8_k_bout4'] },                                        // the tired man (a job); the verse is over
      { kind: 'film', scenes: ['e8_l_end'] },                                                         // a hand, taken (a job); the walk out (jobs)
      { kind: 'end' }
    ]
  });
})();
