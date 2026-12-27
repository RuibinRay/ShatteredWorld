'use strict';
// Shattered Worlds - The Hollow Crown story mode, CHAPTER 12: VAEL DESCENDS, as the film tells it (episode 12,
// js/film/ep12.js; the same story as book/chapters/ch12.md). Most of this chapter happens where Kael is not: the film's
// scenes carry it, and where the film fights, you do: as Sora on the bridge, Brakk in the hidden village and Sen in
// Deepline (js/story/hero-part.js; the story loses all three, so you hold out until the clock stops). Kael's own parts are
// the flight down to the Ash Dunes under a paper kite (js/story/ch12-kite.js) and, on the film's own set
// (js/story/ch12-stage.js), six blows at Itsuki, none of which counts, and then Itsuki's one.
(function () {
  const SW = window.SW, T = SW.tale, C = SW.ch2, Y = SW.yard, F = SW.film;
  if (!T || !T.chapter || !C || !F || !T.KINDS.film || !T.KINDS.six || !T.KINDS.parts || !SW.ch12 || !SW.ch12.flight) return;
  const W = Y.W, strip = () => C.strip();
  // the three fights of the night: who you are, against whom, and what is asked of you
  const SKY = { hero: 'sora', rival: 'corvin', paint: 'aurelia_fall', stage: 'vs_spire', secs: 40, hp: 170, rivalHp: 200, xp: 60, task: () => W('Hold the bridge until the time is up.', '守住天梯桥，撑到时间结束。'),
    held: () => W('The bridge is still hers. The ravens have started counting again.', '桥还在她手里。乌鸦又开始数了。'), pushed: () => W('He steps back, and stops counting for show.', '他退了一步，不再装模作样地数了。') };
  const SURF = { hero: 'brakk', rival: 'opal', paint: 'surface_fire', stage: 'surface', secs: 40, hp: 170, rivalHp: 400, xp: 60, task: () => W('Stand in her way until the village is clear.', '挡在她前面，等村里的人撤完。'),
    held: () => W('The last of the village is out. He has not moved.', '村里最后一个人也撤了。他一步没退。'), pushed: () => W('She laughs, and puts both hands on the ground.', '她笑了，把两只手都按在了地上。') };
  const DEEP = { hero: 'sen', rival: 'orin', paint: 'deep_violet', stage: 'arena', dim: 0.24, secs: 40, hp: 60, rivalHp: 750, xp: 60, task: () => W('Keep the light off the others until the time is up.', '别让那道光落到别人身上，撑到时间结束。'),
    held: () => W('Not one of them behind him has been touched.', '他身后的人，一个都没被碰到。'), pushed: () => W('The light goes up over his head.', '那道光升到了他头顶上。') };
  T.chapter(12, {
    title: 'Vael Descends', place: 'The Ark, the three layers, the Ash Dunes', zone: 'dunes', spawn: 'start', col: '#b48cff',
    get card() { return W('The door is open. On the Ark\'s outer deck twelve people watch something come through the tear, and it is not a ship.', '门开了。方舟的外甲板上，十二个人看着一样东西穿过裂口——那不是船。'); },
    get after() { return W('Three layers fell in one night and woke with crowns on. One boy is on his feet in the Ash Dunes. Dawn. Crusher Yard.', '三层一夜之间倒下，醒来都戴着王冠。灰烬沙丘上，只有一个小子还站着。天亮，粉碎场。'); },
    xp: 380, creds: 140,
    beats: [
      { kind: 'card' },
      { kind: 'parts', cast: {}, goal: () => W('Down to the Ash Dunes', '下到灰烬沙丘'), parts: [{ film: ['e12_a_tear'] }, { run: next => SW.ch12.flight(next) }] },                                             // the crown comes through; three ways; the Paper Post (a job)
      { kind: 'film', scenes: ['e12_b_hall'] },                                                       // "They asked." Crowns instead
      { kind: 'parts', goal: SKY.task, parts: [{ film: ['e12_c_sky'] }, { play: SKY }, { film: ['e12_d_skyduel_end', 'e12_e_skyfall'] }] },                      // the Sky falls
      { kind: 'parts', goal: SURF.task, parts: [{ film: ['e12_f_surface'] }, { play: SURF }, { film: ['e12_g_surfduel_end', 'e12_h_surfdown'] }] },                // the Surface falls
      { kind: 'film', scenes: ['e12_hs_sump'] },                                                      // no crown comes down for these
      { kind: 'parts', goal: DEEP.task, parts: [{ film: ['e12_i_deep'] }, { play: DEEP }, { film: ['e12_j_deepduel_end', 'e12_k_deepdark'] }] },                   // Deepline falls
      { kind: 'film', scenes: ['e12_m_dunes'] },                                                      // Brann, crowned; "Then hit me."
      { kind: 'six', zone: 'dunes', goal: () => W('One that counts', '算数的那一下') },
      { kind: 'film', scenes: ['e12_n_one', 'e12_o_kneel'], after: strip },                           // "One." The crown that stops (two jobs)
      { kind: 'end' }
    ]
  });
})();
