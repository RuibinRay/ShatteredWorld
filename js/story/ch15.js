'use strict';
// Shattered Worlds - The Hollow Crown story mode, CHAPTER 15: THE HOLLOW CROWN, the last one, as the film tells it
// (episode 15, js/film/ep15.js; the same story as book/chapters/ch15.md). The war goes out across three layers to a song,
// Isolde looks at the hand first, and Vael comes down himself. Kael's own parts, on the film's ring
// (js/story/ch15-stage.js, js/story/boss-vael.js):
//   legion  the middle of the line, beside Nyra, when the last note goes up
//   vael    Lord Vael, with the heroes striking in one after another, until the weight of the Crown
//   three   extra time: one score for each layer; then the film's Storm Pierce (a job) cracks the Crown
// and four small jobs inside the film's shots. The last beats are the morning in the Crusher Yard and the epilogue;
// finishing it finishes the story (js/story/tale-core.js: "The story is finished").
(function () {
  const SW = window.SW, T = SW.tale, C = SW.ch2, Y = SW.yard, F = SW.film;
  if (!T || !T.chapter || !C || !F || !T.KINDS.film || !T.KINDS.legion || !T.KINDS.vael || !T.KINDS.three || !SW.ch15) return;
  const W = Y.W, strip = () => C.strip();
  T.chapter(15, {
    title: 'The Hollow Crown', place: 'The Crater, three layers at once, the Crusher Yard', zone: 'dunes', spawn: 'start', col: '#b48cff',
    get card() { return W('He has thrown away his own best warrior, and there is nobody left at his side but soldiers. And them. He turns round.', '他把自己最强的战士扔掉了，身边只剩下兵。还有他们。他转过身来。'); },
    get after() { return W('The Sky\'s water came down this morning. The first line is struck out: ninety-five years, three hundred and sixty-four days to go. On the sharp pile there is a piece of a crown.', '天空层的水，今早送下来了。第一笔划掉了：还剩九十五年，零三百六十四天。尖的那堆里，多了一片王冠。'); },
    xp: 800, creds: 300,
    beats: [
      { kind: 'card' },
      { kind: 'film', scenes: ['e15_a_field', 'e15_b_line'], cast: {} },                              // "And you." Up first (a job). The Legion; the plan that is one sentence
      { kind: 'film', scenes: ['e15_b2_horns', 'e15_b2_bridge', 'e15_b2_ring', 'e15_b2_wall', 'e15_b2_spire', 'e15_b2_gate', 'e15_b2_hall', 'e15_b2_dark', 'e15_b2_furnace', 'e15_b2_yard', 'e15_b2_rim', 'e15_b2_verse'] },   // the anthem; every post holds; the last note
      { kind: 'legion', zone: 'dunes', goal: () => W('With Nyra: hold the middle of the line', '和妮拉一起：守住中间') },
      { kind: 'film', scenes: ['e15_c_legion'], after: strip },                                       // Brakk; Sen; Nyra's ice and Pyra's fire
      { kind: 'film', scenes: ['e15_d_face', 'e15_e_duel'] },                                         // the stolen face on the bridge; Isolde looks at the hand
      { kind: 'film', scenes: ['e15_f_turn', 'e15_g_vael'] },                                         // why it fails here; he comes down himself
      { kind: 'vael', zone: 'dunes', goal: () => W('Lord Vael: keep him busy, they strike in', '君主维尔：缠住他，他们会杀进来') },
      { kind: 'film', scenes: ['e15_g2_weight', 'e15_h_rise'], after: strip },                        // the weight of the Crown; hands (a job); "This one, we score."
      { kind: 'three', zone: 'dunes', goal: () => W('Extra time: one score for each layer', '加赛：每一层，记一分') },
      { kind: 'film', scenes: ['e15_h2_pierce', 'e15_i_escape'], after: strip },                      // the Storm Pierce on the last note (a job); the Crown cracks; an open hand (a job)
      { kind: 'film', scenes: ['e15_j_morning'], zone: 'yard' },                                      // morning in the Crusher Yard
      { kind: 'film', scenes: ['e15_l_trap', 'e15_m_mirror', 'e15_k_end'] },                          // epilogue: counting; the end
      { kind: 'end' }
    ]
  });
})();
