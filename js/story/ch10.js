'use strict';
// Shattered Worlds - The Hollow Crown story mode, CHAPTER 10: POISON, as the film tells it (episode 10, js/film/ep10.js;
// the same story as book/chapters/ch10.md). The film's scenes, and between them the parts of it that are played, on the
// film's own sets (js/story/ch10-stage.js): the duel with Isolde in the Deepline square, and Rue's run for the night cage
// (js/story/boss-isolde.js); a walk through the Air Gardens with other people's faces, the anthem's last line, and Rue in
// the night shift (js/story/ch10-rue.js).
(function () {
  const SW = window.SW, T = SW.tale, C = SW.ch2, Y = SW.yard, F = SW.film;
  if (!T || !T.chapter || !C || !F || !T.KINDS.film || !T.KINDS.isolde || !T.KINDS.runs || !T.KINDS.parts || !SW.ch10 || !SW.ch10.sneak) return;
  const W = Y.W, strip = () => C.strip();
  T.chapter(10, {
    title: 'Poison', place: 'Deepline, Aurelia, the bottom of the Skylift', zone: 'slums', spawn: 'start', col: '#b48cff',
    get card() { return W('The champion\'s night: for once the water runs down to Deepline first. By morning seventy-three people in the Sky are sick, and somebody saw his face.', '冠军之夜：水头一回先流到深线。到了早上，天上倒下七十三个人，而有人看见了他的脸。'); },
    get after() { return W('None lost. The face went up the cable, to the one place the cage stops.', '一个没少。那张脸顺着缆绳上去了，去了笼子唯一会停的地方。'); },
    xp: 320, creds: 120,
    beats: [
      { kind: 'card' },
      { kind: 'film', scenes: ['e10_a_party', 'e10_b_sleep'], cast: {} },                             // water runs down first (a job); three bedrolls
      { kind: 'parts', zone: 'noble', spawn: 'start', goal: () => W('The Air Gardens, past midnight', '空中花园，后半夜'), after: strip, parts: [
        { run: next => SW.ch10.sneak(next) },                                                         // somebody walks through the gardens, played
        { film: ['e10_c_garden', 'e10_d_sick'] }                                                      // the mist wheel; seventy-three
      ] },
      { kind: 'film', scenes: ['e10_e_arrest'] },                                                     // a staff over a sleeper (a job)
      { kind: 'isolde', zone: 'slums', spawn: 'start', goal: () => W('Show Isolde how you won', '让伊索德看看你是怎么赢的') },
      { kind: 'parts', zone: 'slums', spawn: 'start', goal: () => W('Prove it was not you', '证明不是你'), after: strip, parts: [
        { film: ['e10_g1_check'] },                                                                   // "Listen first." (a job: the pierce)
        { run: next => SW.ch10.song(next) },                                                          // the anthem's last line, played
        { film: ['e10_g2_note'] }                                                                     // "It went up." (jobs: who never blinked, a hand)
      ] },
      { kind: 'film', scenes: ['e10_h_pit'] },                                                        // Pell and his strings
      { kind: 'film', scenes: ['e10_i1_station'] },                                                   // two of him (a job)
      { kind: 'runs', zone: 'enginecore', spawn: 'lift', goal: () => W('Find Rue in the night shift', '在夜班的人里找出露') },
      { kind: 'film', scenes: ['e10_i2_cage', 'e10_j_ark'], after: strip },                           // the night cage (a job); the needle climbs
      { kind: 'end' }
    ]
  });
})();
