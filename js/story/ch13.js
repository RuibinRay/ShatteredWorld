'use strict';
// Shattered Worlds - The Hollow Crown story mode, CHAPTER 13: THE RESCUE, as the film tells it (episode 13,
// js/film/ep13.js; the same story as book/chapters/ch13.md). One door at a time, each freed hero helping free the next.
// In the film each freed hero beats their own captor; here Kael fights beside them (js/story/boss-door.js), on the
// film's own set for that door (js/story/ch13-stage.js), and the hero lands the film's finishing move.
// Thirteen doors, thirteen fights: Hex, Orin, Noct, Slick, Mira, Mika; Apis, Opal; Tessa, Corvin, Ryo, Vega, Lux.
(function () {
  const SW = window.SW, T = SW.tale, C = SW.ch2, Y = SW.yard, F = SW.film;
  if (!T || !T.chapter || !C || !F || !T.KINDS.film || !T.KINDS.door || !SW.ch13) return;
  const W = Y.W, strip = () => C.strip(), N = id => (window.MV && MV.nameOf ? MV.nameOf(id) : id);
  const door = (who, zone, hero) => ({ kind: 'door', who, zone, goal: () => W('With ' + N(hero) + ': bring ' + N(who) + ' down', '和' + N(hero) + '一起：打倒' + N(who)) });
  T.chapter(13, {
    title: 'The Rescue', place: 'Deepline, the Surface, the Sky, the Crater\'s rim', zone: 'dunes', spawn: 'start', col: '#ffe27a',
    get card() { return W('One move, and he was down. In the Crusher Yard that is called scrap. Scrap he knows: take it apart, and it still works.', '一招，他就趴下了。在粉碎场，这叫废品。废品他熟：拆开，还能用。'); },
    get after() { return W('Thirteen went down. Thirteen ran back. Nobody is missing, and on the Crater\'s rim three layers sit round one fire.', '下去了十三个，跑回去十三个。一个人都没少。陨坑边上，三层人围着一堆火。'); },
    xp: 520, creds: 200,
    beats: [
      { kind: 'card' },
      { kind: 'film', scenes: ['e13_a_dunes'], cast: {} },                                            // one move; scrap he knows
      { kind: 'film', scenes: ['e13_b_yard'] },                                                       // door one: Ferra's wrench (a job), the crown, Hex
      door('hex', 'yard', 'ferra'),
      { kind: 'film', scenes: ['e13_b2_hex'], after: strip },                                         // "What I break, I keep."
      { kind: 'film', scenes: ['e13_c_slums'] },                                                      // door two: Rook, counted
      door('orin', 'slums', 'rook'),
      { kind: 'film', scenes: ['e13_c3_after'], after: strip },                                       // "There is never just one of me."
      { kind: 'film', scenes: ['e13_d_pit'] },                                                        // door three: Sen (a job: Storm Pierce)
      door('noct', 'pit', 'sen'),
      { kind: 'film', scenes: ['e13_d2_noct'], after: strip },                                        // the one stroke
      { kind: 'film', scenes: ['e13_e_metro'] },                                                      // door four: Nami
      door('slick', 'metro', 'nami'),
      { kind: 'film', scenes: ['e13_e2_slick'], after: strip },                                       // the tide she waited for
      { kind: 'film', scenes: ['e13_f_mirror'] },                                                     // door five: Fenn and the mirrors
      door('mira', 'dunes', 'fenn'),
      { kind: 'film', scenes: ['e13_f2_fennduel', 'e13_f3_after'], after: strip },                    // "The hunt is over."
      { kind: 'film', scenes: ['e13_g_brann'] },                                                      // door six: Brann, alone
      door('mika', 'dunes', 'brann'),
      { kind: 'film', scenes: ['e13_g2_mika'], after: strip },                                        // "The bear is awake."
      { kind: 'film', scenes: ['e13_ra_ship'] },                                                      // six came back
      { kind: 'film', scenes: ['e13_rb_toll'] },                                                      // the Surface: Hollis's toll
      door('apis', 'dunes', 'hollis'),
      { kind: 'film', scenes: ['e13_rb2_apis'], after: strip },                                       // "Principal and interest."
      { kind: 'film', scenes: ['e13_re_pass'] },                                                      // the north pass: Pyra, Brakk
      door('opal', 'dunes', 'brakk'),
      { kind: 'film', scenes: ['e13_re2_opal'], after: strip },                                       // "Crystal breaks. Mountains don't."
      { kind: 'film', scenes: ['e13_rh_port', 'e13_ri_tessa'] },                                      // the Sky: Sora; Tessa stops the clock
      door('tessa', 'skyport', 'pyra'),
      { kind: 'film', scenes: ['e13_ri2_tessa'], after: strip },                                      // "Time stopped. The fire kept burning."
      { kind: 'film', scenes: ['e13_rj_corvin'] },                                                    // the crow-eye
      door('corvin', 'skyport', 'sora'),
      { kind: 'film', scenes: ['e13_rj2_corvin'], after: strip },                                     // "The wind is on my side."
      { kind: 'film', scenes: ['e13_rk_ryo'] },                                                       // one more comes up the lift
      door('ryo', 'skyport', 'isolde'),
      { kind: 'film', scenes: ['e13_rl_ryo', 'e13_rm_port'], after: strip },                          // "That one was for the Surface."
      { kind: 'film', scenes: ['e13_rn_gate'] },                                                      // Aldric at the opera house door
      door('vega', 'noble', 'aldric'),
      { kind: 'film', scenes: ['e13_rn2_vega'], after: strip },                                       // an oath does not bend
      { kind: 'film', scenes: ['e13_rp_song'] },                                                      // Nyra, singing it wrong
      door('lux', 'noble', 'nyra'),
      { kind: 'film', scenes: ['e13_rq_lux', 'e13_rr_oath'], after: strip },                          // "Not one note in tune."
      { kind: 'film', scenes: ['e13_rs_muster', 'e13_rt_count'], after() { const t = SW.game.state.tale, pg = (T.pages || []).find(p => p.ch === 13); if (pg) { t.pages = t.pages || {}; t.pages[pg.id] = true; SW.game.toast(W('A page of the book is in the journal (Esc)', '日志里多了一页书（Esc）'), '#f5c542'); } } },   // the Crater's rim; thirteen came back; Interlude G
      { kind: 'end' }
    ]
  });
})();
