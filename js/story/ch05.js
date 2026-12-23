'use strict';
// Shattered Worlds - The Hollow Crown story mode, CHAPTER 5: THE SKY, as the film tells it (episode 5, js/film/ep05.js; the
// same story as book/chapters/ch05.md and Interlude E). The film's scenes, and between them the parts of it that are
// played, on the film's own sets: js/story/ch05-stage.js, boss-roof.js and boss-nyra.js.
(function () {
  const SW = window.SW, T = SW.tale, C = SW.ch2, Y = SW.yard, F = SW.film;
  if (!T || !T.chapter || !C || !F || !T.KINDS.film || !T.KINDS.shield || !T.KINDS.roof || !T.KINDS.nyra) return;
  const W = Y.W, strip = () => C.strip();
  T.chapter(5, {
    title: 'The Sky', place: 'The Skylift, the Noble Ring, the Proving Hall', zone: 'dunes', spawn: 'start', col: '#9ad0f4',
    get card() { return W('Up the cable as a letter. A seat won by losing, a song that goes the wrong way at the end, a seal with a scar on it, and a girl who hears lightning.', '当成一封信，顺着缆绳上天。一个输来的座位，一首结尾走错方向的歌，一枚带疤的印，还有一个听得见雷的姑娘。'); },
    get after() { return W('She had him. And she stopped.', '她都把他按住了。然后，她停了。'); },
    xp: 240, creds: 80,
    beats: [
      { kind: 'card' },
      { kind: 'film', scenes: ['e5_a_lift', 'e5_b_climb'], cast: {} },                                 // the Paper Post; up the cable (a job); the Ark
      { kind: 'film', scenes: ['e5_c_cards', 'e5_d_opera', 'e5_e_archive'] },                          // the two of wells (a job); the anthem (a job); the seal (a job)
      { kind: 'film', scenes: ['e5_f1_roof'] },                                                        // not the scarf
      { kind: 'roof', zone: 'skyport', spawn: 'east', goal: () => W('Cross the roofs', '穿过屋顶') },
      { kind: 'film', scenes: ['e5_f2_wheel', 'e5_g_under', 'e5_h_voice', 'e5_i_noted'], after: strip },   // the fifth touch, the Fire Wheel (a job); 44; the voice
      { kind: 'film', scenes: ['e5_j_hall'] },                                                         // "It is now."
      { kind: 'nyra', zone: 'noble', spawn: 'west', goal: () => W('Get past Nyra', '过妮拉这一关') },
      { kind: 'film', scenes: ['e5_l1_key'], after: strip },                                           // a key the Engine does not have
      { kind: 'shield', zone: 'noble', spawn: 'west', goal: () => W('Get between the wave and Coda', '挡在石浪和寇妲中间') },
      { kind: 'film', scenes: ['e5_l2_up'], after: strip },                                            // it goes up; one breath
      { kind: 'window', zone: 'noble', spawn: 'west', goal: () => W('Out through the round window', '从圆窗出去') },
      { kind: 'film', scenes: ['e5_l3_glass', 'e5_m_fall', 'e5_n_ark'], after() { strip(); const t = SW.game.state.tale, pg = (T.pages || []).find(p => p.ch === 5); if (pg) { t.pages = t.pages || {}; t.pages[pg.id] = true; SW.game.toast(W('A page of the book is in the journal (Esc)', '日志里多了一页书（Esc）'), '#f5c542'); } } },
      { kind: 'end' }
    ]
  });
})();
