'use strict';
// Shattered Worlds - The Hollow Crown story mode, CHAPTER 7: UNDER THE SAKURA, as the film tells it (episode 7,
// js/film/ep07.js; the same story as book/chapters/ch07.md). The film's scenes, and between them the parts of it that
// are played, on the film's own set: js/story/ch07-stage.js and boss-sen.js.
(function () {
  const SW = window.SW, T = SW.tale, C = SW.ch2, Y = SW.yard, F = SW.film;
  if (!T || !T.chapter || !C || !F || !T.KINDS.film || !T.KINDS.sen || !T.KINDS.spar || !T.KINDS.spar2 || !T.KINDS.parts || !SW.ch7 || !SW.ch7.post || !SW.ch7.glass) return;
  const W = Y.W, strip = () => C.strip();
  T.chapter(7, {
    title: 'Under the Sakura', place: 'The end of the old line, the water station', zone: 'dunes', spawn: 'start', col: '#ffa0c0',
    get card() { return W('Before sunrise, in a place that has no sunrise. One tree, one swordsman, nine years of petals. Win against him once.', '日出之前，在一个没有日出的地方。一棵树，一个剑客，九年的落花。赢他一次。'); },
    get after() { return W('Three lines on the list, and three names. Tomorrow, the Bowl.', '名单上三行，三个名字。明天，石碗。'); },
    xp: 280, creds: 100,
    beats: [
      { kind: 'card' },
      { kind: 'film', scenes: ['e7_a_petal', 'e7_a2_glass'], cast: {} },                              // the lamp that is sunrise; the third piece of glass (a job)
      { kind: 'film', scenes: ['e7_b_terms'] },                                                       // "Win against me once."
      { kind: 'sen', zone: 'metro', spawn: 'west', goal: () => W('Dodge Sen until the petal lands', '躲开森恩，直到花落地') },
      { kind: 'parts', zone: 'metro', spawn: 'west', goal: () => W('Training under the tree', '树下的训练'), after: strip, parts: [   // "Come."; the days under the tree
        { film: ['e7_d_lamp', 'e7_e1_post'] },                                                        // one target: he hits four things (a job)
        { run: next => SW.ch7.post(next) },                                                           // day two: the post, played
        { film: ['e7_e2_count'] },                                                                    // day four: hold it in (a job)
        { run: next => SW.ch7.glass(next) },                                                          // day six: the broken glass, played
        { film: ['e7_e3_point'] }                                                                     // days seven and nine: one point (jobs)
      ] },
      { kind: 'film', scenes: ['e7_f1_spar'] },                                                       // the old rule
      { kind: 'spar', zone: 'metro', spawn: 'west', goal: () => W('The spar: fists only', '对练：只用拳头') },
      { kind: 'learn', ids: ['storm_pierce'] },                                                       // all of it, in one point
      { kind: 'spar2', zone: 'metro', spawn: 'west', goal: () => W('All of it, into one point: W + U', '全部，放进一个尖里：W + U') },
      { kind: 'film', scenes: ['e7_f2_name', 'e7_g_water'], after: strip },                           // "Storm Pierce."; Nami and the tax men (jobs: Kael offers, Nami answers)
      { kind: 'film', scenes: ['e7_h_night'] },                                                       // three bedrolls (a job)
      { kind: 'end' }
    ]
  });
})();
