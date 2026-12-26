'use strict';
// Shattered Worlds - The Hollow Crown story mode, CHAPTER 12: VAEL DESCENDS, as the film tells it (episode 12,
// js/film/ep12.js; the same story as book/chapters/ch12.md). Most of this chapter happens where Kael is not: the film's
// scenes carry it. He gets one part of his own, on the film's own set (js/story/ch12-stage.js): six blows at Itsuki in
// the Ash Dunes, none of which counts, and then Itsuki's one.
(function () {
  const SW = window.SW, T = SW.tale, C = SW.ch2, Y = SW.yard, F = SW.film;
  if (!T || !T.chapter || !C || !F || !T.KINDS.film || !T.KINDS.six) return;
  const W = Y.W, strip = () => C.strip();
  T.chapter(12, {
    title: 'Vael Descends', place: 'The Ark, the three layers, the Ash Dunes', zone: 'dunes', spawn: 'start', col: '#b48cff',
    get card() { return W('The door is open. On the Ark\'s outer deck twelve people watch something come through the tear, and it is not a ship.', '门开了。方舟的外甲板上，十二个人看着一样东西穿过裂口——那不是船。'); },
    get after() { return W('Three layers fell in one night and woke with crowns on. One boy is on his feet in the Ash Dunes. Dawn. Crusher Yard.', '三层一夜之间倒下，醒来都戴着王冠。灰烬沙丘上，只有一个小子还站着。天亮，粉碎场。'); },
    xp: 380, creds: 140,
    beats: [
      { kind: 'card' },
      { kind: 'film', scenes: ['e12_a_tear'], cast: {} },                                             // the crown comes through; three ways; the Paper Post (a job)
      { kind: 'film', scenes: ['e12_b_hall'] },                                                       // "They asked." Crowns instead
      { kind: 'film', scenes: ['e12_c_sky', 'e12_d_skyduel', 'e12_e_skyfall'] },                      // the Sky falls
      { kind: 'film', scenes: ['e12_f_surface', 'e12_g_surfduel', 'e12_h_surfdown'] },                // the Surface falls
      { kind: 'film', scenes: ['e12_hs_sump'] },                                                      // no crown comes down for these
      { kind: 'film', scenes: ['e12_i_deep', 'e12_j_deepduel', 'e12_k_deepdark'] },                   // Deepline falls
      { kind: 'film', scenes: ['e12_m_dunes'] },                                                      // Brann, crowned; "Then hit me."
      { kind: 'six', zone: 'dunes', goal: () => W('One that counts', '算数的那一下') },
      { kind: 'film', scenes: ['e12_n_one', 'e12_o_kneel'], after: strip },                           // "One." The crown that stops (two jobs)
      { kind: 'end' }
    ]
  });
})();
