'use strict';
// Shattered Worlds - The Hollow Crown story mode, CHAPTER 11: THE CONVERGENCE, as the film tells it (episode 11,
// js/film/ep11.js; the same story as book/chapters/ch11.md). The film's scenes, and between them the parts of it that are
// played, on the film's own sets (js/story/ch11-stage.js): the four pins in the Core Sump, extra time at Aurelia's
// station, and the Convergence in the Ark's Engine room, twice (js/story/boss-conv.js).
(function () {
  const SW = window.SW, T = SW.tale, C = SW.ch2, Y = SW.yard, F = SW.film;
  if (!T || !T.chapter || !C || !F || !T.KINDS.film || !T.KINDS.chains || !T.KINDS.wardens || !T.KINDS.sum || !T.KINDS.line) return;
  const W = Y.W, strip = () => C.strip();
  T.chapter(11, {
    title: 'The Convergence', place: 'Cryo Vault 9, the Core Sump, the Halcyon Ark', zone: 'enginecore', spawn: 'lift', col: '#b48cff',
    get card() { return W('Two nights after the poison. Under Aurelia there is a vault of ninety tanks, and a doctor who has counted them every week for ten years.', '毒后的第二夜。奥蕾莉亚底下有一间冷库，九十个罐；有个大夫每周数一遍，数了十年。'); },
    get after() { return W('The door is open. The sky over the Crater has torn, and something in it has heard the Engine.', '门开了。陨坑上空的天裂了，里面有东西，听见了引擎。'); },
    xp: 360, creds: 140,
    beats: [
      { kind: 'card' },
      { kind: 'film', scenes: ['e11_a_vault'], cast: {} },                                            // a card, and a tank with no number (a job)
      { kind: 'film', scenes: ['e11_b_breath', 'e11_c_oath'] },                                       // the breath that stopped; they come down one by one
      { kind: 'film', scenes: ['e11_d1_sump'] },                                                      // "Cut the pipes off her."
      { kind: 'chains', zone: 'enginecore', spawn: 'lift', goal: () => W('Free Ashka: four pins', '放开阿什卡：四根锁销') },
      { kind: 'film', scenes: ['e11_d2_free'], after: strip },                                        // she stands up; the gate goes cold
      { kind: 'film', scenes: ['e11_e1_lift'] },                                                      // the freight cage; Aurelia's station
      { kind: 'wardens', zone: 'spire', spawn: 'gate', goal: () => W('Extra time: the wardens', '加赛：卫队') },
      { kind: 'film', scenes: ['e11_e2_brakk', 'e11_f_gate'], after: strip },                         // the road is open; nobody at the gate (a job)
      { kind: 'film', scenes: ['e11_g_door'] },                                                       // opened from inside (a job)
      { kind: 'film', scenes: ['e11_h_core', 'e11_i1_ring'] },                                        // the face comes apart; the ring of void
      { kind: 'sum', zone: 'enginecore', spawn: 'lift', goal: () => W('One of you. Enough', '一个人。够了') },
      { kind: 'film', scenes: ['e11_i2_sum', 'e11_j1_cold'], after: strip },                          // THE SUM; the furnace is out; three words
      { kind: 'line', zone: 'enginecore', spawn: 'lift', goal: () => W('Three layers, one line', '三层，站成一行') },
      { kind: 'film', scenes: ['e11_j2_line', 'e11_k_door'], after: strip },                          // the door (two jobs); the sky tears
      { kind: 'end' }
    ]
  });
})();
