'use strict';
// Shattered Worlds - The Hollow Crown story mode, CHAPTER 8: THE TOURNAMENT, PART ONE, as the film tells it (episode 8,
// js/film/ep08.js; the same story as book/chapters/ch08.md). Kael does not fight in this chapter: he is Deepline's last
// card, and four bouts are fought in front of him. You fight them, as Nami, Pyra and Sen (js/story/hero-part.js; Sen's
// one stroke is js/story/ch08-stroke.js), and the film's last blows follow, so they end as the film ends them. What Kael
// himself does is played too (js/story/ch08-stage.js): the token, the ice that flies at the boy, the hand for Sen, the walk
// out into the laugh.
(function () {
  const SW = window.SW, T = SW.tale, C = SW.ch2, Y = SW.yard, F = SW.film;
  if (!T || !T.chapter || !C || !F || !T.KINDS.film || !T.KINDS.shards || !T.KINDS.parts || !SW.ch8 || !SW.ch8.stroke) return;
  const W = Y.W, strip = () => C.strip();
  // the bouts: who you are, against whom, and what is asked of you
  const BOWL = { paint: 'bowl', stage: 'arena', dim: 0.16, xp: 50 };
  const WALL = Object.assign({}, BOWL, { hero: 'nami', rival: 'aldric', secs: 40, hp: 580, rivalHp: 200, task: () => W('Stay on your feet until the time is up.', '站稳了，撑到时间结束。'),
    held: () => W('She is still standing, and the wall has started to turn.', '她还站着。那面墙，开始转了。'), pushed: () => W('One step. The knight took one step back.', '一步。骑士退了一步。') });
  const FIRE = Object.assign({}, BOWL, { hero: 'pyra', rival: 'isolde', win: true, hp: 220, rivalHp: 140, task: () => W('Burn through her guard. The Surface needs this point.', '烧穿她的守势。地表要拿下这一分。'),
    big: () => W('HER GUARD IS OPEN', '守势破了'), pushed: () => W('Then the floor goes white under Pyra\'s boots.', '紧接着，派拉脚下的地面白了。') });
  const VERSE = Object.assign({}, BOWL, { hero: 'sen', rival: 'nyra', secs: 40, from: 0.7, hp: 350, rivalHp: 600, task: () => W('You have already fought today. Last until the time is up.', '今天你已经打过一场了。撑到时间结束。'),
    held: () => W('He met every note. Now his hand is shaking.', '每一个音他都接住了。可他的手在抖。'), pushed: () => W('For one breath, she stops singing.', '有那么一口气的工夫，她没有唱。') });
  T.chapter(8, {
    title: 'The Tournament, Part One', place: 'The Stone Bowl', zone: 'pit', spawn: 'door', col: '#ffd98a',
    get card() { return W('The Stone Bowl. Three layers, nine warriors, first to five. Deepline has three of them, and the loud one goes last.', '石碗。三层，九名选手，先得五分者胜。深线有三个人，吵的那个，最后上。'); },
    get after() { return W('The Sky, two. The Surface, one. Deepline, one, and one warrior left. The whole Bowl is laughing.', '天空层，两分。地表，一分。深线，一分，只剩一个人。整个石碗都在笑。'); },
    xp: 240, creds: 100,
    beats: [
      { kind: 'card' },
      { kind: 'film', scenes: ['e8_a_tunnel'], cast: {} },                                            // the boy and the anthem; the token (a job)
      { kind: 'film', scenes: ['e8_b_arena', 'e8_c_rules'] },                                         // the Bowl; the truce; first to five
      { kind: 'parts', goal: WALL.task, parts: [{ play: WALL }, { film: ['e8_d_bout1_end', 'e8_e_after1'] }] },            // Aldric and Nami; "Don't." (a job)
      { kind: 'film', scenes: ['e8_f1_fight2'] },                                                     // fire and ice; the wall goes up
      { kind: 'shards', zone: 'pit', spawn: 'door', goal: () => W('Break the ice before it reaches the boy', '在冰碴打到那孩子之前，把它打碎') },
      { kind: 'parts', goal: FIRE.task, parts: [{ film: ['e8_f2_fight2'] }, { run: next => { strip(); next(); } }, { play: FIRE }, { film: ['e8_f3_fight2', 'e8_g_box'] }], after: strip },   // "There's a kid here!"; Pyra's point; the Ark's box
      { kind: 'parts', goal: () => W('One stroke', '一刀'), parts: [{ film: ['e8_h_pick3'] }, { paint: 'bowl', run: next => SW.ch8.stroke(next) }, { film: ['e8_i_bout3_end'] }] },   // the last card (a job); one stroke
      { kind: 'parts', goal: VERSE.task, parts: [{ film: ['e8_j_after3'] }, { play: VERSE }, { film: ['e8_k_bout4_end'] }] },   // the tired man (a job); the verse is over
      { kind: 'film', scenes: ['e8_l_end'] },                                                         // a hand, taken (a job); the walk out (jobs)
      { kind: 'end' }
    ]
  });
})();
