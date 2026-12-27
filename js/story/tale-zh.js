'use strict';
// Shattered Worlds - the story mode's own names and headings in Chinese (chapter titles, places, areas, the journal).
// The film's lines are in js/film/ep0N-lines.js; this is what the game itself writes around them.
(function () {
  const SW = window.SW, L = SW.i18n; if (!L || !L.add) return;
  L.add('zh', {
    'Out of the Thunder': '雷落粉碎场', 'Deepline': '深线',
    'J: next line    Esc: skip the scene': 'J：下一句    Esc：跳过这一幕', 'The Surface': '地表', 'Ash Road, the ridge, Mile Zero': '灰烬路、山脊、零里', 'Lost the Race': '跑输了',
    'Under the Sakura': '樱下', 'The end of the old line, the water station': '旧线尽头、深线水站',
    'The Tournament, Part One': '大比·上', 'The Stone Bowl': '石碗',
    'The Tournament, Part Two': '大比·下',
    'Poison': '毒', 'Deepline, Aurelia, the bottom of the Skylift': '深线、奥蕾莉亚、天梯底站',
    'The Convergence': '交汇', 'Cryo Vault 9, the Core Sump, the Halcyon Ark': '九号冷库、核心沉井、哈尔西恩方舟',
    'Vael Descends': '维尔降临', 'The Ark, the three layers, the Ash Dunes': '方舟、三层、灰烬沙丘',
    'The Rescue': '营救', 'Deepline, the Surface, the Sky, the Crater\'s rim': '深线、地表、天空、陨坑边缘',
    'Itsuki': '一树', 'The Crater\'s rim, under the crown-ship': '陨坑边缘，王冠之舰底下',
    'The Hollow Crown': '空洞王冠', 'The Crater, three layers at once, the Crusher Yard': '陨坑、同一刻的三层、粉碎场',
    'The story is finished': '故事讲完了', 'The story is finished. Free roam.': '故事讲完了。可自由探索。', '[ ] The story is finished. Free roam.': '[ ] 故事讲完了。可自由探索。', 'The story is finished. Your game is saved.': '故事讲完了。进度已保存。',
    'The Three-Layer Pact': '三层之约', 'The Skylift fence, Deepline, the Lantern Cell, the old line': '天梯围栏、深线、灯笼组、旧线',
    'The Sky': '天空', 'The Skylift, the Noble Ring, the Proving Hall': '天梯、贵族环、论证厅', 'Paper Cranes': '纸鹤', 'Up the Skylift': '顺着天梯上去', 'The Falcon Will Not Land': '隼不肯落下',
    'The Hidden Village': '隐村', 'The northern rim, the Hidden village, the Glowwild': '北缘、隐村、荧野', 'A Draw in the Snow': '雪地里的平局', 'The Surface Fights for the Surface': '地表为地表而战',
    'Vharra, then the Crusher Yard': '瓦拉，然后是粉碎场', 'Vex\'s yard, the Drowned Line, the Lantern Market': '维克斯废料场、溺线、灯笼市集',
    'Chapter {0}: {1}': '第{0}章：{1}', 'CHAPTER {0}': '第{0}章', 'END OF CHAPTER {0}': '第{0}章 完', 'Next: Chapter {0}, {1}': '下一章：第{0}章 {1}',
    'Chapter {0} comes in a later build. Your game is saved.': '第{0}章会在以后的版本里推出。进度已保存。', 'Chapter {0} comes in a later build. Free roam.': '第{0}章会在以后的版本里推出。可自由探索。',
    'Hero Stories > The Book: the chapter {0} page is open.': '英雄故事 > 原书：第{0}章的书页已开放。',
    'New in Versus: {0}': '对战新角色：{0}', 'Not Your Brother': '不是你哥', 'One Crate, Two Men': '一只箱子，两个人', 'Days Since the Promise': '许诺后的天数',
    'J / Enter: begin': 'J / 回车：开始', 'J / Enter: continue': 'J / 回车：继续',
    '{0}.  {1}  (now)': '{0}.  {1}（进行中）',
    'On the storm steppe of Vharra, a boy finally holds lightning the right way. The sky has other plans.': '在瓦拉的风暴草原上，一个男孩终于握对了闪电。可老天另有打算。',
    'A jacket, a debt, a brother who says he is not one, and a brother who says he is.': '一件夹克，一笔债，一个嘴上说不是哥哥的哥哥，和一个说自己就是的哥哥。',
    'The story of Kael, from the book': '凯尔的故事，来自原书', 'CONTINUE A STORY': '继续故事', 'NEW STORY': '新的故事',
    'SLOT {0}': '存档 {0}', 'SLOT 1': '存档 1', 'SLOT 2': '存档 2', 'SLOT 3': '存档 3', 'Empty': '空', 'Played': '已玩', 'Saved': '保存于', 'J: start the story here': 'J：从这里开始故事',
    'Slot {0} already has a story.': '存档 {0} 里已经有故事了。', 'Start over and erase it?': '重新开始，并清除它吗？', 'Delete the story in slot {0}?': '删除存档 {0} 里的故事吗？',
    'Really delete it? This cannot be undone.': '真的删除吗？删除后无法恢复。', 'J: yes    Esc: no': 'J：是    Esc：否',
    'W / S: slot    J: continue    A / D: new story    I: delete    Esc: back': 'W / S：存档    J：继续    A / D：新的故事    I：删除    Esc：返回',
    'W / S: slot    J: continue    A / D: new story    Esc: back': 'W / S：存档    J：继续    A / D：新的故事    Esc：返回',
    'W / S: slot    J: start here    A / D: continue    I: delete    Esc: back': 'W / S：存档    J：从这里开始    A / D：继续    I：删除    Esc：返回',
    'W / S: slot    J: start here    A / D: continue    Esc: back': 'W / S：存档    J：从这里开始    A / D：继续    Esc：返回',
    'Saved at every step of the story.': '故事的每一步都会自动保存。',
    'THE STORY SO FAR': '目前的故事', 'PAGES': '书页'
  });
  // a chapter that is not built yet
  const M = {}; for (let n = 1; n <= 15; n++) { const c = 'Chapter ' + n, z = '第' + n + '章', later = z + '会在以后的版本里推出。可自由探索。'; M[c] = z; M[c + ' (coming in a later build)'] = z + '（以后的版本推出）'; M['[ ] ' + c + ' comes in a later build. Free roam.'] = '[ ] ' + later; }
  L.add('zh', M);
  // the save slots write the chapter and the place as they are: translate them there
  const T = SW.tale, _si = T && T.slotInfo; if (_si) T.slotInfo = function () { const o = _si.apply(this, arguments); o.chap = L.tr(o.chap); o.place = L.tr(o.place); return o; };
})();
