'use strict';
// Shattered Worlds - chapter 1 as the film tells it (The Hollow Crown, episode 1). The beats of js/story/ch01.js are
// swapped for the film's scenes and for the parts of it that are played, each in the place of the beat that told the same
// thing, so a game saved anywhere in the chapter goes on from the same moment. Loaded after ch01.js, js/film/* and
// js/story/yard-stage.js + boss-rook.js.
(function () {
  const SW = window.SW, T = SW.tale, F = SW.film, Y = SW.yard, c = T && T.chapters && T.chapters[1];
  if (!c || !F || !Y || !T.KINDS.film || !T.KINDS.rookboss || !c.beats || c.beats.length !== 15) return;
  const W = Y.W, set = (i, b) => { c.beats[i] = b; }, page = c.beats[13];
  set(1, { kind: 'film', scenes: ['e1_a_candle', 'e1_b_hall'] });                       // the candle, and the hall of the Crown-Ship
  set(2, { kind: 'film', scenes: ['e1_c_storm'] });                                     // the ridge on Vharra
  set(3, { kind: 'film', scenes: ['e1_d_trash', 'e1_e_tin'] });                         // the car door, Ferra's hand, the tin
  set(4, { kind: 'glass', cast: {}, goal: () => W('Sort glass: pick up the pieces', '去分玻璃：把碎玻璃捡起来') + ' (' + (Y.got || 0) + '/' + Y.pieces + ')' });
  set(5, { kind: 'doors', scenes: ['e1_f1_drum'], goal: () => W('After the thief: climb the wall of car doors', '追小偷：爬上车门墙') });
  // (6: Spark Dart and Breaker Rush, as before)
  set(7, { kind: 'film', scenes: ['e1_f2_doors'] });                                    // "Which one of you's real?"
  set(8, { kind: 'rookboss', goal: () => W('Beat Rook, all of him', '打赢鲁克，每一个') });
  set(9, { kind: 'film', cast: { rook: { dx: 2 }, fenn: { dx: 5 }, ferra: { dx: -5 } }, scenes: ['e1_g_wolf'] });      // the wolf, the storm-eye, and a debt
  set(10, { kind: 'fight', cast: { rook: { dx: 2 }, fenn: { dx: 5 }, ferra: { dx: -5 } }, waves: [[['rat', 4]], [['rat', 6]]], xp: 30, goal: () => W('Hunt rats. They eat Ferra\'s wiring.', '猎老鼠。它们啃费拉的电线。') });
  set(11, { kind: 'film', scenes: ['e1_h_night'] });                                    // the half-light hour
  set(12, { kind: 'film', scenes: ['e1_i_ledger'] });                                   // the Director's ledger
  set(13, { kind: 'film', scenes: ['e1_j_ark'], after() { const t = SW.game.state.tale; t.pages = t.pages || {}; if (page && page.page) { t.pages[page.page] = true; SW.game.toast(W('A page of the book is in the journal (Esc)', '日志里多了一页书（Esc）'), '#f5c542'); } } });   // dawn on the Ark
})();
