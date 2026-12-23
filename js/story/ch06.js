'use strict';
// Shattered Worlds - The Hollow Crown story mode, CHAPTER 6: THE THREE-LAYER PACT, as the film tells it (episode 6,
// js/film/ep06.js; the same story as book/chapters/ch06.md). The film's scenes, and between them the parts of it that
// are played, on the film's own sets: js/story/ch06-stage.js and boss-sable.js.
(function () {
  const SW = window.SW, T = SW.tale, C = SW.ch2, Y = SW.yard, F = SW.film;
  if (!T || !T.chapter || !C || !F || !T.KINDS.film || !T.KINDS.lane || !T.KINDS.sable || !T.KINDS.oldline) return;
  const W = Y.W, strip = () => C.strip();
  T.chapter(6, {
    title: 'The Three-Layer Pact', place: 'The Skylift fence, Deepline, the Lantern Cell, the old line', zone: 'dunes', spawn: 'start', col: '#c08aff',
    get card() { return W('Back down. A crate of wicks nobody paid for, a jug for the way home, half a jug at the tap. The hatred has faces now, and this year Deepline needs three who can stand.', '回到下面。一箱没人付钱的灯芯，一壶买路的水，水站的半壶。恨有了脸；而今年，深线要三个站得住的人。'); },
    get after() { return W('Stand through one stroke. Before sunrise, in a place that has no sunrise.', '站着接一刀。日出之前——在一个没有日出的地方。'); },
    xp: 260, creds: 90,
    beats: [
      { kind: 'card' },
      { kind: 'film', scenes: ['e6_a_gate', 'e6_a_toll', 'e6_a_fire'], cast: {} },                    // Brann's wicks (a job); Hollis's ledger; Ferra's fire
      { kind: 'film', scenes: ['e6_b_queue', 'e6_c_lastyear', 'e6_d_back'] },                         // the red wheel (a job); last year in the Bowl; the faces
      { kind: 'film', scenes: ['e6_d2a_street'] },                                                    // "Road money."
      { kind: 'lane', zone: 'slums', spawn: 'start', goal: () => W('Fish Lane: the collectors', '鱼干巷：收水的人') },
      { kind: 'film', scenes: ['e6_d2b_street', 'e6_e_cell'], after: strip },                         // the whole lane's his witness; the seat (a job); "Show me."
      { kind: 'sable', zone: 'market', spawn: 'west', goal: () => W('Show Sable your thunder', '把你的雷打给萨布尔看') },
      { kind: 'learn', ids: ['tempest', 'skyfall'] },                                                 // he lets the storm in
      { kind: 'sable2', zone: 'market', spawn: 'west', goal: () => W('Let the storm in', '把雷放进来') },
      { kind: 'film', scenes: ['e6_g_name'], after: strip },                                          // Moro lights the lamps; one line on the list; Sen
      { kind: 'oldline', zone: 'metro', spawn: 'west', goal: () => W('Follow the old line to its end', '顺着旧线走到头') },
      { kind: 'film', scenes: ['e6_h_dojo'], after: strip },                                          // the petal; a bow (a job)
      { kind: 'end' }
    ]
  });
})();
