'use strict';
// Shattered Worlds - The Hollow Crown story mode: Versus heroes earned in the story.
// Thirteen heroes were earned in the retired one-campaign story (js/saga/saga-unlocks.js, and before it the first story
// mode). The user (2026-12-04) chose to re-tie each to the chapter of the book where Kael meets them. Anyone who already
// earned one of the old achievements keeps the hero.
// js/story/tale-core.js calls SW.tale.onChapterDone(n) when a chapter is finished; it returns lines for the end card.
(function () {
  const SW = window.SW, G = SW.game, D = SW.data, T = SW.tale;
  if (!T || !G || !D || !D.achievements || !D.heroes || typeof G.unlocked !== 'function' || typeof G.achieve !== 'function') return;
  const prof = SW.profile || {};
  // hero: [chapter, achievement name, the old achievements that already earned them]
  const TIES = {
    fenn:   [1, 'Not Your Brother', ['act1_kael', 'sg_deep']],
    bando:  [2, 'One Crate, Two Men', ['baron_down', 'sg_captain']],
    maren:  [2, 'Days Since the Promise', ['tutorials_6', 'sg_vanguard']],
    tarn:   [3, 'Lost the Race', ['act2_end', 'sg_two']],
    brann:  [4, 'A Draw in the Snow', ['shards_15', 'sg_twelve']],
    brakk:  [4, 'The Surface Fights for the Surface', ['pit_champ', 'sg_land']],
    kiri:   [5, 'Paper Cranes', ['duel_won', 'sg_rival']],
    gale:   [5, 'Up the Skylift', ['shards_3', 'sg_layers']],
    isolde: [5, 'The Falcon Will Not Land', ['act1_nyra', 'sg_sky']],
    mira:   [12, 'Vael Descends', ['secret_1', 'sg_first']],
    tessa:  [12, 'The Hour She Lost', ['tutorials_3', 'sg_three']],
    noct:   [13, 'Two Swordsmen', ['act2_done', 'sg_six']],
    vega:   [13, 'Brightest Thing Left', ['shards_8', 'sg_saviour']]
  };
  const OLD = {};
  Object.keys(TIES).forEach(hero => {
    const [n, name, old] = TIES[hero], h = D.heroes[hero];
    if (!h) return;
    const id = 'tl_' + hero;
    D.achievements[id] = { name, desc: 'Finish chapter ' + n + ' of The Hollow Crown', hero };
    h.need = id; OLD[hero] = old;
  });
  const _u = G.unlocked;
  G.unlocked = function (id) { return _u.apply(this, arguments) || !!(OLD[id] && prof.ach && OLD[id].some(a => prof.ach[a])); };
  // grants every hero whose chapter is finished in any slot; quiet: without the toasts (on load)
  function grant(quiet) {
    const done = (T.meta().done || {}), out = [];
    Object.keys(TIES).forEach(hero => {
      const id = 'tl_' + hero, n = TIES[hero][0];
      if (!D.achievements[id] || !done[n] || (prof.ach && prof.ach[id])) return;
      const had = G.unlocked(hero);
      if (quiet) { prof.ach = prof.ach || {}; prof.ach[id] = true; if (SW.saveProfile) SW.saveProfile(); else try { localStorage.setItem('shattered-worlds-profile-v1', JSON.stringify(prof)); } catch (e) { /* optional */ } }
      else G.achieve(id);
      if (!had) out.push('New in Versus: ' + D.heroes[hero].name);
    });
    return out;
  }
  const _done = T.onChapterDone;
  T.onChapterDone = function (n) { const a = _done ? (_done(n) || []) : []; return a.concat(grant(false)); };
  window.addEventListener('load', () => { try { grant(true); } catch (e) { console.error(e); } });
})();
