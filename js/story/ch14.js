'use strict';
// Shattered Worlds - The Hollow Crown story mode, CHAPTER 14: ITSUKI, as the film tells it (episode 14,
// js/film/ep14.js; the same story as book/chapters/ch14.md). One place: the Crater's rim under the crown-ship, before
// dawn, and the last of Vael's fourteen comes down alone. The film's scenes carry the muster; Kael gets two parts of
// his own on the film's own ring (js/story/ch14-stage.js, js/story/boss-itsuki14.js):
//   alone   "The rest, I count with you alone." The first form, and the move from the dunes taken back
//   two     the second form's five combinations, beside Sen (the film gives Sen that duel alone; its ending is still his)
// and four small jobs inside the film's shots (a hand, a call, the Storm Pierce, and trying to stand).
(function () {
  const SW = window.SW, T = SW.tale, C = SW.ch2, Y = SW.yard, F = SW.film;
  if (!T || !T.chapter || !C || !F || !T.KINDS.film || !T.KINDS.alone || !T.KINDS.two || !SW.ch14) return;
  const W = Y.W, strip = () => C.strip();
  T.chapter(14, {
    title: 'Itsuki', place: 'The Crater\'s rim, under the crown-ship', zone: 'dunes', spawn: 'start', col: '#b48cff',
    get card() { return W('Thirteen warriors, thirteen lines, all struck out. One line in the ledger has nothing through it. He comes down before dawn, alone.', '十三个战士，十三笔，全划掉了。账本上还有一行，什么都没划。天亮之前，他一个人下来了。'); },
    get after() { return W('Vael folded away his own best warrior and threw him into the dark. Fourteen candles, and not one left burning. So he will light them himself.', '维尔把自己最强的战士折起来，扔进了黑暗里。十四根蜡烛，一根也没留下。那就由他，亲手来点。'); },
    xp: 600, creds: 220,
    beats: [
      { kind: 'card' },
      { kind: 'film', scenes: ['e14_a_rim', 'e14_a2_title'], cast: {} },                              // the ledger by the fire; the ship hums; one streak comes down
      { kind: 'film', scenes: ['e14_b_offer'] },                                                      // a way home for two layers out of three. Nobody leaves
      { kind: 'film', scenes: ['e14_c_wave', 'e14_d_rise'] },                                         // one move; the hands (a job)
      { kind: 'film', scenes: ['e14_e_strikes', 'e14_e2_last'] },                                     // five lights, each in its own key (a job); "I count with you alone"
      { kind: 'alone', zone: 'dunes', goal: () => W('Alone: take the dunes back', '一个人：把沙丘那一招收回来') },
      { kind: 'film', scenes: ['e14_k_pierce', 'e14_l_counted'], after: strip },                      // "I'm not alone." Storm Pierce (a job). "That one counted."
      { kind: 'film', scenes: ['e14_g_awaken', 'e14_h_answer'] },                                     // version 2; element for element
      { kind: 'two', zone: 'dunes', goal: () => W('With Sen: be standing after all five', '和森恩一起：五遍之后，还站着') },
      { kind: 'film', scenes: ['e14_i_duel', 'e14_i2_up'], after: strip },                            // a hundred and eight petals; Aldric; one real move
      { kind: 'film', scenes: ['e14_l2_zero', 'e14_m_trap'] },                                        // the hole comes down (a job); Vael folds him away
      { kind: 'film', scenes: ['e14_n_candle', 'e14_o_turn'] },                                       // fourteen candles; and he turns to them
      { kind: 'end' }
    ]
  });
})();
