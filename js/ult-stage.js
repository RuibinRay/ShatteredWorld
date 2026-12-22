'use strict';
// Shattered Worlds — every ultimate gets a stage (the user, 2026-12-22: "improve all heros skills and melee fighting
// animations and ult"). Draw-only: lengths, hits, damage and the finishing blow's frame are those of js/ult-cinema.js,
// js/ult-grand.js, js/sen-stroke.js and js/apex/*; the fight never reads anything from here. Loaded after skill-plus.js.
// What the sixty-four had in common was the plumbing: the plain arena behind them, the same small title, the same white
// flash, and one of six finishing blows shared by everyone. Now, for each hero:
//   STAGE     the arena falls away and the hero's own world opens behind the fight (STAGE below: the thing in the sky, the
//             skyline, what drifts through the air and two sky colours; no two heroes share all of them). It opens and closes in a way
//             of the hero's own (an iris, blinds, a slant, a tear, a rise)
//   TITLE     the ultimate's name, large, on a slanted plate in the hero's colours (an apex hero keeps his own card)
//   GATHER    before the blow the hero's matter closes in on the target, in the form they draw on their power (skill-plus)
//   BLOW      the finishing blow in the hero's own matter, screen-high (BLOW below); the hero's creature or weapon from
//             their look file is drawn on top of it. The shared columns, beams and crosses are gone
//   IMPACT    the first frames of the blow are printed in the hero's two colours
// The apex heroes (js/apex/*) and Sen have films of their own: they get the stage and nothing in front of it.
// SW.ultStage.on = false turns it off.
(function () {
  const SW = window.SW, G = SW.game, D = SW.data, art = SW.art, fx = SW.fx, V = SW.versus, SP = SW.strikePlus, KP = SW.skillPlus, W = SW.W, H = SW.H, text = SW.text;
  const Z = SW.Zone && SW.Zone.prototype;
  if (!SP || !SP.makePainter || !KP || !Z || !Z.draw) return;
  const US = SW.ultStage = { on: true };
  const PI = Math.PI, R = Math.round, abs = Math.abs, sin = Math.sin, cos = Math.cos, h2 = SP.h2, RAD = PI / 180;
  const cl = v => (v < 0 ? 0 : v > 1 ? 1 : v), ease = t => { t = cl(t); return t * t * (3 - 2 * t); }, out = t => { t = cl(t); return 1 - (1 - t) * (1 - t) * (1 - t); };
  const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return '#' + [0, 1, 2].map(i => ('0' + R(x[i] + (y[i] - x[i]) * t).toString(16)).slice(-2)).join(''); };

  // ================= the sixty-five stages: in the sky | skyline | in the air | sky top | horizon | how it opens =================
  const STAGE = {};
  `kael bolt pylons rain #0a0a24 #7a3a10 slant
nyra flake shards snow #06122e #2a6ea0 iris
fenn moon pines spark #0d0a2a #4a3a9a tear
isolde star glacier snow #04182a #2f8fae rise
brakk sun mesas dust #1a0e0a #8a5a24 blinds
pyra flare spires ember #1c0610 #b0401a iris
gale spiral reeds leaf #03201c #1f8a5a slant
ashka crater volcano ash #160606 #a02a08 rise
dyna rocket rooftops spark #100a24 #9a6a14 tear
vesper lantern alleys feather #12040f #7a1838 blinds
orin door doors spark #14041c #7a1c94 iris
mira shard mirrors glint #0c0f1e #5a6a92 tear
noct eclipse columns mote #020a0c #135a54 iris
bando hands ropes dust #0c1408 #5a7a1c slant
aldric halo cathedral glint #12100c #9a864a rise
sen sun2 hills petal #1c0818 #b04a70 slant
vega hole rocks star #080414 #4a2a9a iris
tessa clock towers glint #170c12 #8a4a40 blinds
jax sun saloon dust #1a0c08 #a04a1c blinds
ferra gear scrap spark #0a0e18 #3a5478 slant
kiri fold cranes paper #1c060e #a02440 tear
tarn road pylons rain #060c22 #1c4a9a slant
maren wave waves bubble #02161a #14685e rise
yara sun2 dunes glint #1a1204 #b0800a iris
brann paw pines snow #14060a #7a1018 tear
rook wing rooftops feather #04141a #146a66 slant
sable bolt cliffs rain #0a0820 #4a3aa0 tear
dune sunken dunes sand #160c08 #a0701c rise
moro moon graves mote #06070f #2e3260 blinds
pell mask curtains petal #16041a #86107a rise
hollis eye pines leaf #08140c #3c6a2a iris
kestra fan pagodas ember #1a0606 #b04414 blinds
ivo dawn mesas dust #160e08 #a8700a rise
nami whirl waves bubble #020c1c #085a90 iris
lin lotus bamboo leaf #04161c #24808e slant
corvin eclipse graves feather #0a0414 #4a1078 tear
thorne ribs ribs ash #100f0a #6e6a48 rise
ume flower thicket spore #08140a #4e8a10 iris
tarek chainring dungeon spark #120e06 #7e6214 blinds
isa inkblot scrolls inkdrop #1a060c #98203e tear
garo wheel mill spark #0c0e14 #4a566a slant
mika moons cliffs star #0a0c20 #5a62a8 rise
oda bell pagodas ash #140a06 #74400e rise
convergence crack rocks star #0c0820 #5a3cae tear
vex poles scrap glint #16060a #8a1a26 slant
zara cardsuit towers card #120a14 #a07818 blinds
coda ribbons curtains petal #18061a #a02878 slant
vesna eclipse cathedral drop #120204 #7e0408 iris
apis comb thicket spore #161004 #a8680a tear
hex curseeye graves mote #04140f #2a8a68 iris
lux prism shards glint #08101e #2878a0 slant
fumi gauge factory steam #0c1016 #5a6470 rise
slick blob swamp bubble #04140c #246a48 iris
kova paw reeds leaf #160a08 #9a3e20 slant
hart spearring banners dust #14080a #842a2e blinds
elixa flask alchemy bubble #0e0820 #6632ac rise
tor shield ramparts spark #0a0e16 #34506a blinds
opal gem shards glint #170c18 #a85a86 tear
taro ringrope arena sand #140e08 #9a7a26 rise
rue masks curtains card #180a0e #a05a60 tear
mako gauge hangar spark #120a06 #98500a slant
sora kite hills paper #04141e #3c90a8 rise
ryo taiji bamboo mote #0e0e10 #6a645c iris
itsuki five towers ember #16040c #96142e tear
itsuki2 hole spires star #0c0418 #5c24a0 iris`.split('\n').forEach(l => { const a = l.trim().split(' '); STAGE[a[0]] = { em: a[1], sk: a[2], dr: a[3], top: a[4], hor: a[5], open: a[6] }; });
  US.STAGE = STAGE;

  // ================= drawing a stage: vector shapes, cut to hard pixels and printed in fourteen colours =================
  const VW = W + 40, vcv = document.createElement('canvas'); vcv.width = VW; vcv.height = H;
  const g = vcv.getContext('2d', { willReadFrequently: true });
  // colour numbers: 1-6 the sky, 7-9 the thing in the sky (dark, middle, light), 10-11 skyline far and near, 12-14 the ground
  const ink = n => { const c = 'rgb(' + n * 16 + ',0,0)'; g.fillStyle = c; g.strokeStyle = c; };
  const poly = p => { g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.fill(); };
  const disc = (x, y, r, ry, rot) => { g.beginPath(); g.ellipse(x, y, Math.max(0.1, r), Math.max(0.1, ry === undefined ? r : ry), rot || 0, 0, PI * 2); g.fill(); };
  const hoop = (x, y, r, w, ry) => { g.lineWidth = w; g.beginPath(); g.ellipse(x, y, r, ry === undefined ? r : ry, 0, 0, PI * 2); g.stroke(); };
  const bar = (x0, y0, x1, y1, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  const pol = (a, r) => [cos(a) * r, sin(a) * r];
  const star = (n, r0, r1, a0) => { const p = []; for (let i = 0; i < n * 2; i++) p.push(pol(a0 + i * PI / n, i % 2 ? r0 : r1)); poly(p); };
  const clip = (f, dr) => { g.save(); g.beginPath(); f(); g.clip(); dr(); g.restore(); };
  // the thing in the sky, about 60 across from its middle at (0, 0)
  const EM = {
    bolt() { ink(7); poly([[8, -66], [-34, 6], [-8, 6], [-22, 64], [36, -12], [8, -12], [28, -66]]); ink(8); poly([[12, -62], [-24, 2], [0, 2], [-12, 48], [28, -8], [2, -8], [22, -62]]); ink(9); poly([[14, -58], [-8, -10], [4, -10], [18, -58]]); },
    flake() { for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * PI / 3); ink(8); g.fillRect(-3, 0, 6, 62); poly([[0, 30], [20, 46], [17, 50], [0, 38], [-17, 50], [-20, 46]]); ink(7); poly([[0, 14], [14, 26], [0, 24], [-14, 26]]); ink(9); g.fillRect(-1, 6, 2, 50); g.restore(); } },
    moon() { ink(7); disc(0, 0, 58); ink(8); disc(-3, -3, 53); ink(9); disc(-8, -9, 42); ink(8); disc(-18, -16, 9); disc(8, 4, 7); disc(-8, 18, 5); disc(14, -20, 4); },
    star() { ink(7); star(4, 14, 66, 0); ink(8); star(4, 9, 48, PI / 4); star(4, 9, 54, 0); ink(9); star(4, 5, 34, 0); },
    sun() { ink(7); disc(0, 0, 58); ink(8); disc(0, 0, 50); ink(9); disc(0, 0, 38); ink(7); for (let i = 0; i < 4; i++) g.fillRect(-60, 14 + i * 11, 120, 3 + i); },
    sun2() { ink(7); for (let i = 0; i < 16; i++) { g.save(); g.rotate(i * PI / 8); poly([[-5, 46], [5, 46], [0, 72 - (i % 2) * 12]]); g.restore(); } ink(8); disc(0, 0, 45); ink(9); disc(0, 0, 36); },
    flare() { ink(7); for (let i = 0; i < 11; i++) { const a = i * 0.571; poly([pol(a - 0.22, 40), pol(a + 0.12, 74 - (i % 3) * 9), pol(a + 0.26, 40)]); } ink(8); disc(0, 0, 45); for (let i = 0; i < 9; i++) { const a = i * 0.698 + 0.3; poly([pol(a - 0.2, 40), pol(a + 0.14, 58), pol(a + 0.24, 40)]); } ink(9); disc(0, 2, 32); },
    spiral() { for (let k = 0; k < 3; k++) for (let i = 0; i < 46; i++) { const u = i / 46, a = u * 5 + k * PI * 2 / 3, r = 6 + u * 60; ink(u > 0.72 ? 7 : u > 0.36 ? 8 : 9); disc(cos(a) * r, sin(a) * r * 0.8, 6.5 * (1 - u * 0.55)); } },
    whirl() { for (let i = 5; i > 0; i--) { ink(i % 2 ? 7 : 8); disc(i * 1.4, i * 2, i * 13, i * 9.4); } ink(9); hoop(2, 3, 34, 2, 24); hoop(-1, 1, 16, 2, 10); ink(1); disc(0, 0, 8, 5); },
    crater() { ink(7); disc(0, 0, 60); ink(1); disc(0, 0, 50); ink(8); for (let i = 0; i < 7; i++) { const a = i * 0.9; bar(...pol(a, 50), ...pol(a + 0.5, 22), 4); bar(...pol(a + 0.5, 22), ...pol(a + 0.2, 0), 3); } ink(9); disc(0, 0, 15); },
    rocket() { ink(7); for (let i = 0; i < 18; i++) { const a = i * PI / 9; bar(...pol(a, 18), ...pol(a, 62), 3); } ink(8); for (let i = 0; i < 18; i++) disc(...pol(i * PI / 9, 64), 4); for (let i = 0; i < 12; i++) disc(...pol(i * PI / 6 + 0.2, 40), 3); ink(9); disc(0, 0, 13); },
    lantern() { ink(7); disc(0, 0, 44, 52); ink(8); disc(0, 0, 34, 50); ink(9); disc(0, 0, 17, 48); ink(7); g.fillRect(-24, -60, 48, 12); g.fillRect(-24, 48, 48, 10); for (let i = -2; i < 3; i++) g.fillRect(-42 + abs(i) * 4, i * 17 - 1, 84 - abs(i) * 8, 2); },
    door() { ink(7); g.fillRect(-38, -66, 76, 128); ink(9); g.fillRect(-28, -56, 56, 118); ink(8); poly([[-28, -56], [6, -44], [6, 74], [-28, 62]]); ink(7); poly([[-22, -46], [0, -38], [0, 4], [-22, 0]]); poly([[-22, 12], [0, 16], [0, 60], [-22, 54]]); ink(9); disc(1, 14, 3); },
    shard() { ink(7); poly([[-46, -40], [6, -66], [50, -18], [38, 46], [-14, 64], [-54, 20]]); ink(8); poly([[-40, -36], [4, -58], [2, 6], [-46, 16]]); poly([[8, -54], [44, -16], [8, 6]]); ink(9); poly([[-8, 12], [34, 14], [30, 40], [-10, 56]]); ink(1); bar(4, -62, 4, 8, 2); bar(4, 8, 48, -14, 2); bar(4, 8, -52, 18, 2); bar(4, 8, -14, 62, 2); },
    eclipse() { ink(7); for (let i = 0; i < 20; i++) { const a = i * PI / 10, r = 62 + (i % 3) * 7; poly([pol(a - 0.13, 48), pol(a, r), pol(a + 0.13, 48)]); } ink(9); disc(0, 0, 51); ink(1); disc(2, 2, 46); },
    hands() { for (let i = 0; i < 5; i++) { const a = -PI / 2 + (i - 2) * 0.62; g.save(); g.rotate(a); ink(i % 2 ? 7 : 8); g.fillRect(16, -8, 30, 16); disc(54, 0, 14); ink(9); for (let k = 0; k < 4; k++) g.fillRect(56, -11 + k * 6, 11, 4); g.restore(); } ink(7); disc(0, 0, 18); },
    halo() { ink(7); hoop(0, 0, 58, 7); ink(8); hoop(0, 0, 47, 4); ink(9); g.fillRect(-4, -72, 8, 130); g.fillRect(-26, -30, 52, 8); ink(8); poly([[-4, 58], [4, 58], [0, 76]]); },
    hole() { ink(7); disc(0, 0, 72, 17, -0.3); ink(8); disc(0, 0, 58, 11, -0.3); ink(9); disc(0, 0, 38); ink(1); disc(0, 0, 33); ink(9); g.lineWidth = 4; g.beginPath(); g.ellipse(0, 0, 58, 10, -0.3, 0.05, PI - 0.05); g.stroke(); },
    clock() { ink(7); disc(0, 0, 60); ink(8); disc(0, 0, 53); ink(7); disc(0, 0, 47); ink(9); for (let i = 0; i < 12; i++) { const a = i * PI / 6; bar(...pol(a, i % 3 ? 40 : 34), ...pol(a, 45), i % 3 ? 2 : 4); } bar(0, 0, 0, -36, 4); bar(0, 0, 24, 12, 4); disc(0, 0, 5); },
    gear() { ink(7); for (let i = 0; i < 10; i++) { g.save(); g.rotate(i * PI / 5); g.fillRect(-9, -66, 18, 22); g.restore(); } disc(0, 0, 53); ink(8); disc(0, 0, 45); ink(1); disc(0, 0, 21); ink(9); hoop(0, 0, 25, 4); for (let i = 0; i < 5; i++) disc(...pol(i * 1.257, 35), 4); },
    fold() { ink(7); poly([[-70, -10], [-10, -14], [6, 40]]); poly([[70, -34], [4, -8], [8, 40]]); ink(8); poly([[-70, -10], [-6, -18], [-14, 14]]); poly([[4, -8], [48, -20], [8, 40]]); ink(9); poly([[-10, -14], [2, -60], [8, -8], [6, 40]]); poly([[2, -60], [-14, -50], [0, -46]]); },
    road() { ink(7); disc(0, -4, 54); ink(9); disc(0, -4, 40); ink(1); poly([[-3, -4], [3, -4], [54, 70], [-54, 70]]); ink(9); for (let i = 0; i < 5; i++) { const y = 2 + i * i * 3.6, w = 1 + i * 1.6; g.fillRect(-w / 2, y, w, 2 + i * 2); } },
    wave() { ink(7); poly([[-74, 50], [-60, 0], [-20, -44], [30, -52], [60, -24], [44, -8], [28, -26], [2, -22], [-4, 10], [30, 36], [74, 50]]); ink(8); poly([[-60, 46], [-46, 6], [-14, -34], [26, -42], [46, -26], [24, -34], [-10, -20], [-18, 14], [8, 42]]); ink(9); for (let i = 0; i < 8; i++) disc(-14 + i * 10, -46 + sin(i) * 7 + (i > 5 ? 10 : 0), 5); },
    paw() { ink(7); disc(0, 20, 34, 28); disc(-38, -12, 14, 18, -0.4); disc(-14, -36, 14, 19); disc(16, -36, 14, 19); disc(40, -12, 14, 18, 0.4); ink(8); disc(0, 20, 27, 21); disc(-38, -12, 9, 13, -0.4); disc(-14, -36, 9, 14); disc(16, -36, 9, 14); disc(40, -12, 9, 13, 0.4); ink(9);[[-46, -36], [-17, -66], [19, -66], [48, -36]].forEach(q => poly([[q[0] - 5, q[1] + 10], [q[0], q[1] - 10], [q[0] + 5, q[1] + 10]])); },
    wing() { for (let s = -1; s < 2; s += 2) for (let i = 0; i < 7; i++) { ink(i % 2 ? 7 : 8); const a = -0.15 - i * 0.2; poly([[s * 4, 8], [s * (cos(a) * (78 - i * 5)), sin(a) * (78 - i * 3)], [s * (cos(a + 0.2) * (66 - i * 5)), sin(a + 0.2) * (62 - i * 2)]]); } ink(9); poly([[-7, 24], [0, -22], [7, 24]]); },
    sunken() { ink(7); disc(0, 24, 62); ink(8); disc(0, 24, 54); ink(9); disc(0, 24, 42); ink(1); poly([[-22, 70], [0, -30], [22, 70]]); ink(8); poly([[0, -30], [22, 70], [6, 70]]); },
    mask() { ink(7); poly([[-40, -48], [0, -58], [40, -48], [36, 14], [0, 60], [-36, 14]]); ink(9); poly([[-32, -40], [0, -48], [0, 48], [-29, 12]]); ink(8); poly([[32, -40], [0, -48], [0, 48], [29, 12]]); ink(1); poly([[-26, -16], [-6, -10], [-10, 0], [-24, -4]]); poly([[26, -16], [6, -10], [10, 0], [24, -4]]); poly([[-16, 18], [16, 18], [0, 32]]); },
    masks() { ink(7); disc(-26, 8, 32, 40, 0.2); ink(9); disc(-28, 6, 26, 34, 0.2); ink(1); poly([[-44, -6], [-32, -10], [-32, 0]]); poly([[-22, -10], [-10, -6], [-22, 0]]); g.lineWidth = 4; g.beginPath(); g.arc(-27, 12, 13, 0.2, PI - 0.2); g.stroke(); ink(7); disc(30, -8, 32, 40, -0.2); ink(8); disc(31, -10, 26, 34, -0.2); ink(1); poly([[16, -22], [28, -18], [16, -12]]); poly([[48, -22], [36, -18], [48, -12]]); g.beginPath(); g.arc(32, 16, 12, PI + 0.2, -0.2); g.stroke(); },
    eye() { ink(7); poly([[-70, 0], [-30, -34], [20, -38], [70, 0], [24, 32], [-30, 30]]); ink(9); poly([[-58, 0], [-26, -26], [18, -29], [56, 0], [20, 24], [-26, 22]]); ink(8); disc(0, -2, 24); ink(1); disc(0, -2, 7, 21); ink(9); disc(-8, -12, 5); },
    curseeye() { EM.eye(); ink(8); for (let i = 0; i < 7; i++) { const x = -48 + i * 16; poly([[x - 4, 30 - abs(i - 3) * 6], [x + 4, 30 - abs(i - 3) * 6], [x, 58 - abs(i - 3) * 4]]); } },
    fan() { ink(7); g.beginPath(); g.moveTo(0, 46); g.arc(0, 46, 98, -PI + 0.42, -0.42); g.fill(); for (let i = 0; i < 9; i++) { ink(i % 2 ? 8 : 7); const a = -PI + 0.42 + i * 0.256; g.beginPath(); g.moveTo(0, 46); g.arc(0, 46, 90, a, a + 0.256); g.fill(); } ink(9); g.lineWidth = 5; g.beginPath(); g.arc(0, 46, 80, -PI + 0.42, -0.42); g.stroke(); ink(1); g.beginPath(); g.moveTo(0, 46); g.arc(0, 46, 26, -PI + 0.42, -0.42); g.fill(); },
    dawn() { ink(7); for (let i = 0; i < 13; i++) { const a = -PI + i * PI / 12; poly([[0, 30], pol(a - 0.05, 92).map((v, k) => v + (k ? 30 : 0)), pol(a + 0.05, 92).map((v, k) => v + (k ? 30 : 0))]); } ink(8); disc(0, 30, 50); ink(9); disc(0, 30, 38); },
    lotus() { for (let i = -3; i <= 3; i++) { ink(abs(i) % 2 ? 7 : 8); g.save(); g.translate(0, 34); g.rotate(i * 0.42); poly([[0, 0], [-15, -40], [0, -84 + abs(i) * 7], [15, -40]]); g.restore(); } ink(9); poly([[0, 34], [-10, 2], [0, -30], [10, 2]]); },
    ribs() { ink(8); g.fillRect(-4, -60, 8, 118); for (let i = 0; i < 5; i++) { const y = -44 + i * 20, r = 50 - abs(i - 1.5) * 7; ink(i % 2 ? 7 : 8); for (const s of [-1, 1]) { g.lineWidth = 6; g.beginPath(); g.ellipse(0, y, r, 26, 0, s > 0 ? -PI / 2 : PI / 2 + 0.5, s > 0 ? PI / 2 - 0.5 : PI * 1.5); g.stroke(); } } ink(9); for (let i = 0; i < 9; i++) g.fillRect(-6, -58 + i * 13, 12, 5); },
    flower() { for (let i = 0; i < 8; i++) { ink(i % 2 ? 7 : 8); disc(...pol(i * PI / 4, 38), 26, 15, i * PI / 4); } ink(7); disc(0, 0, 22); ink(9); disc(0, 0, 15); ink(8); for (let i = 0; i < 6; i++) disc(...pol(i * 1.05, 9), 2); },
    chainring() { for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * PI / 6); g.translate(0, -50); ink(i % 2 ? 7 : 8); if (i % 2) hoop(0, 0, 14, 5, 8); else g.fillRect(-13, -4, 26, 8); g.restore(); } ink(9); disc(0, 6, 14); g.fillRect(-22, 0, 44, 32); ink(1); disc(0, 12, 4); g.fillRect(-2, 12, 4, 12); },
    inkblot() { ink(7); disc(0, 0, 46, 42); for (let i = 0; i < 14; i++) { const a = i * 0.449, r = 40 + h2(i, 3) * 34; bar(...pol(a, 30), ...pol(a, r), 3 + h2(i, 5) * 5); disc(...pol(a, r), 3 + h2(i, 9) * 6); } ink(8); disc(-6, -8, 32, 28); ink(9); bar(-26, 18, 24, -26, 7); bar(-18, -22, 20, 22, 4); },
    wheel() { ink(7); hoop(0, 0, 58, 10); ink(8); hoop(0, 0, 52, 3); for (let i = 0; i < 8; i++) bar(0, 0, ...pol(i * PI / 4, 54), 5); ink(9); for (let i = 0; i < 16; i++) disc(...pol(i * PI / 8, 58), 2.6); disc(0, 0, 13); },
    moons() { ink(7); disc(0, 0, 44); ink(9); disc(-3, -3, 39); ink(8); disc(-12, -8, 8); disc(8, 10, 6); ink(8); disc(-62, 20, 16); ink(1); disc(-56, 16, 14); ink(8); disc(60, -26, 20); ink(1); disc(52, -30, 18); },
    bell() { ink(7); poly([[-14, -58], [14, -58], [30, -34], [36, 26], [50, 46], [-50, 46], [-36, 26], [-30, -34]]); ink(8); poly([[-10, -52], [4, -52], [10, -30], [12, 28], [18, 40], [-40, 40], [-30, 26], [-24, -32]]); ink(9); poly([[-14, -46], [-8, -46], [-14, 26], [-24, 26]]); g.fillRect(-46, 44, 92, 5); disc(0, 56, 10); ink(7); hoop(0, -64, 8, 5); },
    crack() { ink(7); poly([[-6, -80], [10, -30], [-8, -4], [18, 26], [2, 80], [-10, 28], [-28, -2], [-12, -32]]); ink(9); poly([[-4, -70], [4, -30], [-14, -2], [8, 26], [0, 66], [-6, 26], [-22, -2], [-8, -30]]); ink(8); bar(-22, 0, -62, -22, 4); bar(-62, -22, -70, -44, 2); bar(16, 24, 58, 40, 4); bar(6, -30, 46, -54, 3); bar(-8, 28, -40, 56, 3); },
    poles() { ink(7); g.lineWidth = 22; g.beginPath(); g.arc(0, -4, 40, 0, PI); g.stroke(); ink(8); g.fillRect(-51, -50, 22, 48); ink(9); g.fillRect(29, -50, 22, 48); ink(7); for (let i = 1; i < 4; i++) { g.lineWidth = 2; g.beginPath(); g.ellipse(0, -50, 14 + i * 12, 8 + i * 9, 0, PI, PI * 2); g.stroke(); } },
    cardsuit() { [[-0.42, 7], [0, 8], [0.42, 7]].forEach((q, i) => { g.save(); g.translate((i - 1) * 40, abs(i - 1) * 10); g.rotate(q[0]); ink(q[1]); g.fillRect(-25, -46, 50, 84); ink(9); g.fillRect(-21, -42, 42, 76); ink(i === 1 ? 7 : 1); if (i === 1) poly([[0, -28], [14, -4], [0, 20], [-14, -4]]); else { poly([[0, -22], [15, 2], [-15, 2]]); disc(-7, 4, 8); disc(7, 4, 8); g.fillRect(-2, 6, 4, 14); } g.restore(); }); },
    ribbons() { for (let k = 0; k < 3; k++) for (let i = 0; i < 60; i++) { const u = i / 59, x = -84 + u * 168, y = sin(u * 7 + k * 2.1) * (18 + k * 12), w = 5 + 5 * abs(cos(u * 7 + k * 2.1)); ink(cos(u * 7 + k * 2.1) > 0 ? (k === 1 ? 9 : 8) : 7); g.fillRect(x, y - w, 4, w * 2); } },
    comb() { for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) { if (abs(x) + abs(y) > 3) continue; const cx = x * 27 + (y & 1 ? 13 : 0), cy = y * 24, p = r => { const q = []; for (let i = 0; i < 6; i++) q.push([cx + sin(i * PI / 3) * r, cy + cos(i * PI / 3) * r]); return q; }; ink(7); poly(p(15)); ink((x * 3 + y * 5 + 20) % 3 ? 8 : 9); poly(p(11)); if ((x + y * 2 + 9) % 4 === 0) { ink(1); poly(p(8)); } } },
    prism() { ink(7); poly([[0, -58], [58, 42], [-58, 42]]); ink(8); poly([[0, -46], [46, 36], [-46, 36]]); ink(1); poly([[0, -28], [30, 27], [-30, 27]]); ink(9); poly([[-96, 16], [-20, 2], [-20, 6], [-96, 22]]); for (let i = 0; i < 5; i++) { ink(7 + i % 3); poly([[18, 2 + i * 3], [100, -18 + i * 13], [100, -8 + i * 13], [18, 5 + i * 3]]); } },
    gauge() { ink(7); disc(0, 0, 60); ink(1); disc(0, 0, 51); ink(8); for (let i = 0; i < 9; i++) { const a = PI * 0.8 + i * PI * 0.175; ink(i > 6 ? 9 : 8); bar(...pol(a, 34), ...pol(a, 47), 5); } ink(9); bar(0, 0, ...pol(PI * 2.12, 40), 5); disc(0, 0, 9); },
    blob() { ink(7); disc(0, 8, 58, 44); disc(-30, -20, 22); disc(26, -26, 26); ink(8); disc(-4, 10, 46, 32); disc(26, -26, 18); disc(-30, -20, 15); ink(9); disc(-20, 0, 13, 9); disc(20, -34, 8, 5); disc(-36, -26, 6, 4); ink(7); for (let i = 0; i < 4; i++) { g.fillRect(-40 + i * 24, 40, 9, 16 + (i % 2) * 16); disc(-35.5 + i * 24, 58 + (i % 2) * 16, 6); } },
    spearring() { for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * PI / 6); ink(i % 2 ? 7 : 8); g.fillRect(-2, 16, 4, 38); ink(9); poly([[-7, 50], [0, 78], [7, 50]]); g.restore(); } ink(7); hoop(0, 0, 22, 5); },
    flask() { ink(7); poly([[-12, -62], [12, -62], [12, -22], [50, 46], [40, 58], [-40, 58], [-50, 46], [-12, -22]]); ink(1); poly([[-7, -58], [7, -58], [7, -20], [40, 44], [34, 52], [-34, 52], [-40, 44], [-7, -20]]); ink(8); poly([[-26, 18], [26, 18], [40, 44], [34, 52], [-34, 52], [-40, 44]]); ink(9); disc(-10, 34, 6); disc(12, 28, 4); disc(6, 44, 5); disc(0, 2, 4); disc(5, -14, 3); g.fillRect(-17, -68, 34, 7); },
    shield() { ink(7); poly([[-48, -54], [0, -66], [48, -54], [44, 14], [0, 66], [-44, 14]]); ink(8); poly([[-39, -46], [0, -56], [39, -46], [36, 10], [0, 54], [-36, 10]]); ink(9); g.fillRect(-5, -52, 10, 100); g.fillRect(-36, -18, 72, 10); ink(7); disc(0, -13, 14); ink(9); disc(0, -13, 8); },
    gem() { ink(7); poly([[-60, -16], [-34, -46], [34, -46], [60, -16], [0, 62]]); ink(8); poly([[-34, -46], [0, -16], [-52, -16]]); poly([[34, -46], [52, -16], [0, -16]]); poly([[-22, -12], [22, -12], [0, 54]]); ink(9); poly([[-28, -44], [28, -44], [0, -20]]); poly([[-50, -12], [-28, -12], [-6, 44]]); },
    ringrope() { ink(7); disc(0, 6, 70, 30); ink(1); disc(0, 4, 60, 22); ink(9); disc(0, 2, 50, 16); ink(8); for (let i = 0; i < 18; i++) disc(...pol(i * PI / 9, 1).map((v, k) => v * (k ? 26 : 66) + (k ? 5 : 0)), 5, 4); ink(8); poly([[-60, -58], [60, -58], [40, -34], [-40, -34]]); ink(7); poly([[-60, -58], [0, -74], [60, -58]]); },
    kite() { ink(7); poly([[0, -66], [44, -14], [0, 48], [-44, -14]]); ink(8); poly([[0, -58], [0, -14], [-36, -14]]); poly([[0, 40], [0, -14], [36, -14]]); ink(9); poly([[0, -58], [36, -14], [0, -14]]); poly([[0, 40], [-36, -14], [0, -14]]); ink(8); for (let i = 0; i < 5; i++) { const x = sin(i * 1.3) * 9, y = 54 + i * 9; poly([[x - 7, y - 3], [x, y], [x - 7, y + 4]]); poly([[x + 7, y - 3], [x, y], [x + 7, y + 4]]); } },
    taiji() { ink(9); disc(0, 0, 58); ink(1); g.beginPath(); g.arc(0, 0, 54, -PI / 2, PI / 2); g.fill(); disc(0, 27, 27); ink(9); disc(0, -27, 27); ink(1); disc(0, -27, 8); ink(9); disc(0, 27, 8); ink(7); hoop(0, 0, 66, 3); },
    five() { ink(7); hoop(0, 0, 54, 4); for (let i = 0; i < 5; i++) { const q = pol(-PI / 2 + i * PI * 0.4, 54); ink(8); disc(q[0], q[1], 15); ink(9); disc(q[0], q[1], 9); } ink(8); for (let i = 0; i < 5; i++) bar(...pol(-PI / 2 + i * PI * 0.4, 40), ...pol(-PI / 2 + (i + 2) * PI * 0.4, 40), 2); }
  };
  // the skylines: a far row (10) and a near row (11), standing on y = gy
  const row = (n, f, a) => { for (let i = 0; i < n; i++) f((i + 0.5) / n * VW + (h2(i, a) - 0.5) * VW / n * 0.7, h2(i, a + 7), h2(i, a + 13), i); };
  const two = (gy, n, f) => { ink(10); row(n, (x, u, v, i) => f(x, gy, u, v, i, 1), 3); ink(11); row(R(n * 0.7), (x, u, v, i) => { if (x > VW * 0.24 && x < VW * 0.76 && i % 2) return; f(x, gy + 1, u, v, i, 1.25); }, 29); };
  const SK = {
    pylons: y => two(y, 6, (x, b, u, v, i, s) => { const h = (60 + u * 50) * s; for (const k of [-1, 1]) bar(x + k * 11 * s, b, x + k * 2, b - h, 2); for (let j = 1; j < 5; j++) bar(x - (11 - j * 2) * s, b - h * j / 5, x + (9 - j * 2) * s, b - h * (j + 1) / 5, 1); g.fillRect(x - 15 * s, b - h * 0.86, 30 * s, 2); g.fillRect(x - 10 * s, b - h * 0.97, 20 * s, 2); }),
    shards: y => two(y, 13, (x, b, u, v, i, s) => { const h = (24 + u * 70) * s, w = 6 + v * 9, l = (v - 0.5) * 34; poly([[x - w, b], [x + l - 3, b - h * 0.86], [x + l, b - h], [x + w, b]]); }),
    pines: y => two(y, 18, (x, b, u, v, i, s) => { const h = (34 + u * 44) * s; for (let j = 0; j < 4; j++) poly([[x - (12 - j * 2.4) * s, b - h * (0.12 + j * 0.2)], [x, b - h * (0.42 + j * 0.2)], [x + (12 - j * 2.4) * s, b - h * (0.12 + j * 0.2)]]); g.fillRect(x - 2, b - h * 0.2, 4, h * 0.2); }),
    glacier: y => two(y, 7, (x, b, u, v, i, s) => { const h = (50 + u * 56) * s, w = 40 + v * 26; poly([[x - w, b], [x - w * 0.8, b - h * 0.7], [x - w * 0.2, b - h], [x + w * 0.5, b - h * 0.84], [x + w * 0.7, b - h * 0.3], [x + w, b]]); }),
    mesas: y => two(y, 6, (x, b, u, v, i, s) => { const h = (34 + u * 58) * s, w = 26 + v * 30; poly([[x - w - 12, b], [x - w, b - h * 0.6], [x - w + 5, b - h], [x + w - 5, b - h], [x + w, b - h * 0.5], [x + w + 14, b]]); }),
    spires: y => two(y, 12, (x, b, u, v, i, s) => { const h = (40 + u * 74) * s, w = 6 + v * 6; poly([[x - w, b], [x - w * 0.4, b - h * 0.6], [x + (v - 0.5) * 12, b - h], [x + w * 0.5, b - h * 0.5], [x + w, b]]); }),
    reeds: y => two(y, 60, (x, b, u, v, i, s) => { const h = (18 + u * 40) * s; bar(x, b, x + 6 + v * 14, b - h, 2); disc(x + 6 + v * 14, b - h, 2, 6, 0.4); }),
    volcano: y => { ink(10); poly([[20, y], [150, y - 96], [186, y - 92], [214, y - 98], [350, y]]); poly([[300, y], [400, y - 62], [430, y - 60], [VW, y - 8], [VW, y]]); ink(8); poly([[170, y - 93], [178, y - 60], [170, y - 30], [182, y], [190, y], [184, y - 34], [190, y - 62], [188, y - 92]]); ink(11); SKn(y, 9); },
    rooftops: y => two(y, 9, (x, b, u, v, i, s) => { const h = (26 + u * 56) * s, w = 18 + v * 14; g.fillRect(x - w, b - h, w * 2, h); poly([[x - w - 5, b - h], [x, b - h - 14 * s], [x + w + 5, b - h]]); if (i % 2) g.fillRect(x + w * 0.4, b - h - 18 * s, 5, 16); }),
    alleys: y => two(y, 9, (x, b, u, v, i, s) => { const h = (44 + u * 74) * s, w = 15 + v * 10; g.fillRect(x - w, b - h, w * 2, h); const k = g.fillStyle; ink(i % 3 ? 7 : 8); for (let j = 0; j < 4; j++) if (h2(i, j + 60) > 0.45) g.fillRect(x - w + 5 + (j % 2) * w, b - h + 9 + j * 13, 4, 6); g.fillStyle = k; }),
    doors: y => two(y, 9, (x, b, u, v, i, s) => { const h = (36 + u * 44) * s, w = 11 * s, f = (v - 0.5) * 26; g.fillRect(x - w, b - h - f * 0.4, w * 2, h); disc(x, b - h - f * 0.4, w); const k = g.fillStyle; ink(i % 2 ? 7 : 8); g.fillRect(x - w + 3, b - h * 0.92 - f * 0.4, (w - 3) * 2 * (i % 3 ? 1 : 0.4), h * 0.86); g.fillStyle = k; }),
    mirrors: y => two(y, 9, (x, b, u, v, i, s) => { const h = (30 + u * 34) * s, w = 12 * s; disc(x, b - h, w, h * 0.62); g.fillRect(x - 2, b - h * 0.5, 4, h * 0.5); g.fillRect(x - 9, b - 4, 18, 4); const k = g.fillStyle; ink(7); disc(x, b - h, w - 3, h * 0.62 - 4); ink(8); poly([[x - 5, b - h - 9], [x + 1, b - h - 13], [x - 2, b - h + 8]]); g.fillStyle = k; }),
    columns: y => two(y, 8, (x, b, u, v, i, s) => { const h = (50 + (i % 3 ? u * 70 : 10)) * s, w = 8 * s; g.fillRect(x - w, b - h, w * 2, h); g.fillRect(x - w - 4, b - 6, w * 2 + 8, 6); if (i % 3) g.fillRect(x - w - 4, b - h, w * 2 + 8, 6); else poly([[x - w, b - h], [x - 2, b - h - 12], [x + w, b - h]]); }),
    ropes: y => two(y, 7, (x, b, u, v, i, s) => { g.fillRect(x - 4, b - 84 * s, 8, 84 * s); disc(x, b - 84 * s, 6); g.lineWidth = 3; for (let j = 0; j < 3; j++) { g.beginPath(); g.moveTo(x, b - (76 - j * 22) * s); g.quadraticCurveTo(x + 38, b - (58 - j * 22) * s, x + 82, b - (76 - j * 22) * s); g.stroke(); } }),
    cathedral: y => two(y, 6, (x, b, u, v, i, s) => { const h = (62 + u * 44) * s, w = 16 * s; g.fillRect(x - w, b - h * 0.62, w * 2, h * 0.62); poly([[x - w, b - h * 0.62], [x, b - h * 1.05], [x + w, b - h * 0.62]]); for (const k of [-1, 1]) { g.fillRect(x + k * w * 1.5 - 5, b - h * 0.5, 10, h * 0.5); poly([[x + k * w * 1.5 - 6, b - h * 0.5], [x + k * w * 1.5, b - h * 0.72], [x + k * w * 1.5 + 6, b - h * 0.5]]); } const k = g.fillStyle; ink(8); disc(x, b - h * 0.55, 4, 6); g.fillStyle = k; }),
    hills: y => two(y, 7, (x, b, u, v, i, s) => { disc(x, b, 62 + v * 24, (24 + u * 34) * s); const k = g.fillStyle; if (i % 2) { g.fillRect(x - 2, b - (24 + u * 34) * s - 18, 4, 20); disc(x, b - (24 + u * 34) * s - 22, 17, 10); } g.fillStyle = k; }),
    rocks: y => { for (let p = 0; p < 2; p++) { ink(10 + p); row(9, (x, u, v, i) => { const h = 20 + u * (p ? 50 : 96), w = 12 + v * 18; poly([[x - w, y - h], [x - w * 0.4, y - h - 9], [x + w * 0.7, y - h - 6], [x + w, y - h + 2], [x + w * 0.2, y - h + 20], [x - w * 0.3, y - h + 15]]); }, 40 + p * 20); } SKn(y, 10); },
    towers: y => two(y, 10, (x, b, u, v, i, s) => { const h = (42 + u * 74) * s, w = 8 + v * 5; g.fillRect(x - w, b - h, w * 2, h); poly([[x - w - 3, b - h], [x, b - h - 20 * s], [x + w + 3, b - h]]); const k = g.fillStyle; ink(i % 2 ? 7 : 8); disc(x, b - h + 9, 4); g.fillStyle = k; }),
    saloon: y => two(y, 7, (x, b, u, v, i, s) => { const h = (28 + u * 22) * s, w = 26 + v * 10; g.fillRect(x - w, b - h, w * 2, h); g.fillRect(x - w - 4, b - h - 12, w * 2 + 8, 14); g.fillRect(x - w * 0.5, b - h - 19, w, 9); if (i % 3 === 0) { g.fillRect(x + w + 14, b - 56, 7, 56); g.fillRect(x + w + 4, b - 40, 12, 5); g.fillRect(x + w + 4, b - 50, 5, 14); } }),
    scrap: y => two(y, 9, (x, b, u, v, i, s) => { const h = (18 + u * 52) * s; for (let j = 0; j < 5; j++) { g.save(); g.translate(x + (h2(i, j) - 0.5) * 40, b - h * j / 5); g.rotate((h2(j, i) - 0.5) * 1.2); if (j % 2) g.fillRect(-15, -7, 30, 14); else { disc(0, 0, 10); g.fillRect(-14, -3, 28, 6); g.fillRect(-3, -14, 6, 28); } g.restore(); } poly([[x - 40, b], [x, b - h * 0.8], [x + 40, b]]); }),
    cranes: y => { ink(10); row(12, (x, u, v) => { const Y = y - 40 - u * 86, s = 0.6 + v * 0.7; poly([[x - 20 * s, Y - 9 * s], [x, Y], [x + 20 * s, Y - 12 * s], [x + 3 * s, Y + 7 * s], [x - 14 * s, Y + 9 * s]]); }, 51); ink(11); SKn(y, 12); },
    waves: y => { for (let p = 0; p < 2; p++) { ink(10 + p); for (let i = -1; i < 9; i++) { const x = i * 66 + p * 30, h = (p ? 26 : 52) + h2(i + 1, p) * 18; poly([[x - 40, y], [x - 12, y - h * 0.7], [x + 14, y - h], [x + 34, y - h * 0.8], [x + 24, y - h * 0.62], [x + 14, y - h * 0.6], [x + 26, y - h * 0.25], [x + 56, y]]); } g.fillRect(0, y - 8, VW, 9); } },
    dunes: y => { ink(10); for (let i = 0; i < 5; i++) { const x = i * 120 - 20, h = 34 + h2(i, 2) * 34; poly([[x - 60, y], [x + 30, y - h], [x + 50, y - h + 6], [x + 150, y]]); } ink(11); for (let i = 0; i < 4; i++) { const x = i * 160 - 40, h = 14 + h2(i, 9) * 14; poly([[x - 60, y + 1], [x + 50, y - h], [x + 64, y - h + 3], [x + 180, y + 1]]); } },
    cliffs: y => { ink(10); poly([[0, y - 118], [70, y - 108], [92, y - 66], [118, y - 58], [134, y], [0, y]]); poly([[VW, y - 128], [VW - 84, y - 112], [VW - 98, y - 74], [VW - 130, y - 52], [VW - 146, y], [VW, y]]); ink(11); poly([[0, y - 58], [40, y - 52], [58, y - 18], [84, y], [0, y]]); poly([[VW, y - 64], [VW - 46, y - 50], [VW - 66, y - 16], [VW - 92, y], [VW, y]]); },
    graves: y => two(y, 13, (x, b, u, v, i, s) => { const h = (20 + u * 22) * s, w = 8 * s; g.save(); g.translate(x, b); g.rotate((v - 0.5) * 0.4); if (i % 3) { g.fillRect(-w, -h, w * 2, h + 3); disc(0, -h, w); } else { g.fillRect(-2.5, -h - 14, 5, h + 16); g.fillRect(-10, -h - 4, 20, 5); } g.restore(); }),
    curtains: y => { ink(10); for (let i = 0; i < 13; i++) { const x = i * VW / 12, c = abs(i - 6) / 6, b = y * (0.26 + 0.74 * c * c); g.fillRect(x - 22, 0, 44, b); disc(x, b, 22, 9); } ink(7); for (let i = 0; i < 26; i++) { const x = i * VW / 25, c = abs(i - 12.5) / 12.5; g.fillRect(x, 0, 3, y * (0.24 + 0.74 * c * c)); } ink(11); g.fillRect(0, y - 6, VW, 7); for (let i = 0; i < 16; i++) disc(i * 34 + 10, y - 6, 9, 8); },
    pagodas: y => two(y, 6, (x, b, u, v, i, s) => { const n = 2 + R(u * 2.4), w = 22 * s; for (let j = 0; j < n; j++) { const yy = b - j * 24 * s, ww = w * (1 - j * 0.18); g.fillRect(x - ww * 0.7, yy - 18 * s, ww * 1.4, 18 * s + 1); poly([[x - ww - 9, yy - 14 * s], [x - ww * 0.6, yy - 24 * s], [x + ww * 0.6, yy - 24 * s], [x + ww + 9, yy - 14 * s]]); } g.fillRect(x - 1, b - n * 24 * s - 12, 3, 14); }),
    bamboo: y => two(y, 26, (x, b, u, v, i, s) => { const h = (92 + u * 60) * s, l = (v - 0.5) * 18; bar(x, b, x + l, b - h, 4 * s); const k = g.fillStyle; ink(1); for (let j = 1; j < 6; j++) g.fillRect(x + l * j / 6 - 4, b - h * j / 6, 8, 1.4); g.fillStyle = k; if (i % 2) for (let j = 0; j < 3; j++) poly([[x + l * 0.8, b - h * (0.7 + j * 0.1)], [x + l * 0.8 + 18, b - h * (0.7 + j * 0.1) + 5], [x + l * 0.8 + 5, b - h * (0.7 + j * 0.1) + 5]]); }),
    ribs: y => two(y, 9, (x, b, u, v, i, s) => { const h = (46 + u * 50) * s, d = x < VW / 2 ? 1 : -1; g.lineWidth = 7 * s; g.beginPath(); g.moveTo(x, b + 4); g.quadraticCurveTo(x - d * 16, b - h * 0.8, x + d * 26, b - h); g.stroke(); poly([[x + d * 20, b - h - 4], [x + d * 40, b - h + 4], [x + d * 20, b - h + 5]]); }),
    thicket: y => two(y, 15, (x, b, u, v, i, s) => { const h = (26 + u * 46) * s; g.lineWidth = 3; g.beginPath(); g.moveTo(x, b); g.quadraticCurveTo(x + (v - 0.5) * 40, b - h * 0.6, x + (v - 0.5) * 18, b - h); g.stroke(); const X = x + (v - 0.5) * 18; if (i % 2) for (let k = 0; k < 5; k++) disc(X + cos(k * 1.257) * 7 * s, b - h + sin(k * 1.257) * 7 * s, 5 * s); else { disc(X, b - h, 15 * s, 8 * s); g.fillRect(X - 15 * s, b - h, 30 * s, 2); } }),
    dungeon: y => { ink(10); for (let i = 0; i < 9; i++) { const x = i * VW / 8; g.fillRect(x - 5, 0, 10, y); } for (let i = 0; i < 4; i++) g.fillRect(0, 26 + i * 44, VW, 4); ink(11); for (let i = 0; i < 9; i++) { const x = i * 62 + 20, L = 40 + h2(i, 4) * 80; for (let j = 0; j < L / 9; j++) if (j % 2) g.fillRect(x - 2, j * 9, 4, 9); else hoop(x, j * 9 + 4, 4, 2.4, 6); } SKn(y, 10); },
    scrolls: y => two(y, 7, (x, b, u, v, i, s) => { const h = (62 + u * 60) * s, w = 13 * s; g.fillRect(x - w, b - h, w * 2, h - 8); g.fillRect(x - w - 5, b - h - 5, w * 2 + 10, 7); g.fillRect(x - w - 5, b - 10, w * 2 + 10, 7); const k = g.fillStyle; ink(7); for (let j = 0; j < 4; j++) { bar(x - 6, b - h + 14 + j * 14, x + 6, b - h + 10 + j * 14, 3); bar(x, b - h + 8 + j * 14, x - 3, b - h + 18 + j * 14, 2); } g.fillStyle = k; }),
    mill: y => two(y, 5, (x, b, u, v, i, s) => { const h = (50 + u * 34) * s; poly([[x - 16 * s, b], [x - 9 * s, b - h], [x + 9 * s, b - h], [x + 16 * s, b]]); hoop(x, b - h, 26 * s, 4); for (let j = 0; j < 6; j++) bar(x, b - h, x + cos(j * 1.047 + u) * 26 * s, b - h + sin(j * 1.047 + u) * 26 * s, 3); }),
    factory: y => two(y, 8, (x, b, u, v, i, s) => { const h = (30 + u * 30) * s, w = 24; g.fillRect(x - w, b - h, w * 2, h); for (let j = 0; j < 2; j++) { g.fillRect(x - 14 + j * 20, b - h - (30 + v * 34) * s, 9, (34 + v * 34) * s); g.fillRect(x - 16 + j * 20, b - h - (30 + v * 34) * s, 13, 4); } }),
    swamp: y => two(y, 11, (x, b, u, v, i, s) => { const h = (44 + u * 60) * s; g.lineWidth = 5; g.beginPath(); g.moveTo(x, b); g.quadraticCurveTo(x + 9, b - h * 0.5, x + (v - 0.5) * 24, b - h); g.stroke(); disc(x + (v - 0.5) * 24, b - h, 26 * s, 9 * s); for (let j = 0; j < 4; j++) g.fillRect(x + (v - 0.5) * 24 - 18 + j * 12, b - h, 2, 10 + h2(i, j) * 22); }),
    banners: y => two(y, 14, (x, b, u, v, i, s) => { const h = (58 + u * 50) * s; g.fillRect(x - 1.5, b - h, 3, h); poly([[x - 5, b - h], [x, b - h - 13], [x + 5, b - h]]); if (i % 2) poly([[x + 2, b - h + 6], [x + 24 * s, b - h + 10], [x + 18 * s, b - h + 19], [x + 24 * s, b - h + 29], [x + 2, b - h + 30]]); }),
    alchemy: y => two(y, 9, (x, b, u, v, i, s) => { const h = (30 + u * 30) * s; if (i % 2) { disc(x, b - 16 * s, 17 * s); g.fillRect(x - 4 * s, b - h - 24 * s, 8 * s, h); g.fillRect(x - 7 * s, b - h - 27 * s, 14 * s, 4); } else { g.fillRect(x - 9 * s, b - h, 18 * s, h); disc(x, b - h, 9 * s); g.lineWidth = 3; g.beginPath(); g.arc(x + 16 * s, b - h, 16 * s, PI, PI * 2); g.stroke(); } const k = g.fillStyle; ink(7); if (i % 2) disc(x, b - 13 * s, 10 * s, 8 * s); g.fillStyle = k; }),
    ramparts: y => { ink(10); for (let i = 0; i < 5; i++) { const x = i * 130 + 4, h = 78 + h2(i, 1) * 34; g.fillRect(x - 24, y - h, 48, h); for (let j = 0; j < 4; j++) g.fillRect(x - 28 + j * 16, y - h - 10, 9, 14); } g.fillRect(0, y - 44, VW, 44); for (let j = 0; j < 34; j++) g.fillRect(j * 16, y - 52, 9, 10); ink(11); g.fillRect(0, y - 14, VW, 14); for (let j = 0; j < 24; j++) g.fillRect(j * 22, y - 22, 12, 9); },
    arena: y => { for (let p = 0; p < 3; p++) { ink(p % 2 ? 11 : 10); g.fillRect(0, y - 66 + p * 22, VW, 23); ink(p % 2 ? 10 : 11); for (let i = 0; i < 44; i++) { const x = i * 12 + p * 5; disc(x, y - 66 + p * 22 - 1 - h2(i, p) * 4, 4.4); } } ink(11); g.fillRect(0, y - 6, VW, 7); },
    hangar: y => { ink(10); for (let i = 0; i < 6; i++) { g.lineWidth = 6; g.beginPath(); g.ellipse(VW / 2, y, 90 + i * 40, 60 + i * 30, 0, PI, PI * 2); g.stroke(); } ink(11); row(7, (x, u, v) => { g.fillRect(x - 12, y - 30 - u * 30, 24, 30 + u * 30); g.fillRect(x - 17, y - 34 - u * 30, 34, 5); }, 61); }
  };
  const SKn = (y, n) => { ink(11); for (let i = 0; i < n; i++) { const x = (i + 0.5) * VW / n + (h2(i, 71) - 0.5) * 30, h = 8 + h2(i, 72) * 16; poly([[x - 34, y + 1], [x - 12, y - h], [x + 8, y - h * 0.8], [x + 36, y + 1]]); } };
  US.EM = EM; US.SK = SK;

  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], cache = {};
  function paint(id, gy, side) {   // the stage of a hero, standing on y = gy
    const s = STAGE[id], h = D.heroes[id], key = id + '|' + gy + '|' + side; if (cache[key] && !cache[key].lost) return cache[key];
    const ks = Object.keys(cache); if (ks.length > 3) delete cache[ks[0]];
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, VW, H); g.lineCap = 'butt'; g.lineJoin = 'miter';
    const cx = R(VW * (side < 0 ? 0.62 : 0.38)), cy = R(Math.max(74, gy - 112));
    g.save(); g.translate(cx, cy); g.scale(1.12, 1.12); EM[s.em](); g.restore();
    SK[s.sk](gy);
    const src = g.getImageData(0, 0, VW, H), a = src.data, d = new Uint32Array(a.buffer), hc = h.color || '#ffffff', hi = h.colorHi || '#ffffff';
    const pal = ['#000000'], sky = [0, 0.14, 0.34, 0.56, 0.78, 1]; sky.forEach(t => pal.push(mix(s.top, s.hor, t * 0.86)));
    pal.push(mix(s.hor, hc, 0.25), mix(s.hor, hc, 0.62), mix(mix(s.hor, hc, 0.8), hi, 0.42), mix(s.top, s.hor, 0.3), mix(s.top, '#000000', 0.35), mix(s.top, s.hor, 0.12), mix(s.hor, hc, 0.55), mix(s.top, s.hor, 0.42));
    const p32 = pal.map(c => { const q = rgb(c); return (255 << 24 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0; }), sd = id.length * 7 + id.charCodeAt(0);
    for (let y = 0; y < H; y++) for (let x = 0; x < VW; x++) {
      const j = y * VW + x, al = a[j * 4 + 3], by = BAY[(y & 3) * 4 + (x & 3)] / 16; let n = al > 127 ? R(a[j * 4] / 16) : 0;
      if (y >= gy) { const e = y - gy, r = e === 0 ? 13 : e < 3 ? 14 : 12; n = r === 12 && (h2(x >> 3, (y >> 1) + sd) > 0.93 || (e % 13 === 5 && h2(x >> 5, y) > 0.4)) ? 14 : r; }
      else if (!n) { const v = Math.pow(y / gy, 1.5) * 5, dx = (x - cx) / 150, dy = (y - cy) / 105, gl = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy)) * 1.5; n = 1 + Math.min(5, Math.floor(v + gl + by)); }   // the glow round the thing in the sky
      else if (n === 10 && y > gy - 26 && (gy - y) / 26 < by * 0.8) n = 14;   // haze at the feet of the far row
      d[j] = p32[n];
    }
    const cv = document.createElement('canvas'); cv.width = VW; cv.height = H; cv.getContext('2d').putImageData(src, 0, 0);
    const o = cache[key] = { cv, pal, cx, cy, lost: false }; cv.addEventListener && cv.addEventListener('contextlost', () => { o.lost = true; });
    return o;
  }
  US.paint = paint;

  // ================= what drifts through the air (over the stage, behind the fighters) =================
  const r1 = (ctx, c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(R(x), R(y), w, h || w); };
  const DR = {   // [how many, sideways, down, wave, how it is drawn (ctx, x, y, t, u 0-1, colours light dark)]
    rain: [70, -2.2, 9, 0, (c, x, y, t, u, a, b) => { for (let i = 0; i < 4; i++) r1(c, i ? b : a, x + i * 0.9, y - i * 3, 1, 3); }], snow: [60, -0.7, 1.3, 9, (c, x, y, t, u, a) => r1(c, a, x, y, u > 0.6 ? 2 : 1)],
    spark: [34, 1.2, -2.4, 4, (c, x, y, t, u, a, b) => { r1(c, b, x, y + 1, 1, 3); r1(c, a, x, y, 1, 2); }], dust: [46, 3.2, 0.2, 5, (c, x, y, t, u, a, b) => { r1(c, b, x - 4, y, 4, 1); r1(c, a, x, y, u > 0.6 ? 3 : 2, 1); }],
    ember: [46, 0.6, -1.7, 7, (c, x, y, t, u, a, b) => { r1(c, b, x, y, 2); if ((t >> 2) + R(u * 9) & 1) r1(c, a, x, y, 1); }], leaf: [30, 3.4, 1.1, 12, (c, x, y, t, u, a, b) => { const k = (t >> 2) + R(u * 9) & 1; r1(c, u > 0.5 ? a : b, x, y, k ? 4 : 2, k ? 1 : 3); r1(c, b, x + 1, y + 1, 2, 1); }],
    ash: [56, 0.5, 0.9, 8, (c, x, y, t, u, a, b) => r1(c, u > 0.75 ? a : b, x, y, u > 0.4 ? 2 : 1)], feather: [22, 1.1, 1.3, 16, (c, x, y, t, u, a, b) => { const k = sin(t * 0.09 + u * 9) * 3; for (let i = -4; i < 5; i++) r1(c, i % 2 ? a : b, x + i, y + i * k / 4, 1, 4 - abs(i) >> 1 || 1); }],
    glint: [30, 0, -0.35, 3, (c, x, y, t, u, a, b) => { const k = (t + R(u * 60)) % 44; if (k < 12) { const l = k < 4 || k > 8 ? 1 : 3; r1(c, b, x - l, y, l * 2 + 1, 1); r1(c, b, x, y - l, 1, l * 2 + 1); r1(c, a, x, y, 1); } }], mote: [40, 0.3, -0.6, 10, (c, x, y, t, u, a, b) => { r1(c, b, x - 1, y, 3, 1); r1(c, b, x, y - 1, 1, 3); r1(c, a, x, y, 1); }],
    petal: [44, 1.9, 1.2, 14, (c, x, y, t, u, a, b) => { const k = (t >> 3) + R(u * 9) & 3; r1(c, a, x, y, k === 1 ? 1 : 3, k === 1 ? 3 : 2); r1(c, b, x + 1, y + 1, k === 1 ? 1 : 2, 1); }], star: [60, -0.25, 0, 0, (c, x, y, t, u, a, b) => { r1(c, (t >> 3) + R(u * 40) & 7 ? b : a, x, y, 1); if (u > 0.85) { r1(c, b, x - 1, y, 3, 1); r1(c, b, x, y - 1, 1, 3); } }],
    paper: [26, 2.3, 0.7, 13, (c, x, y, t, u, a, b) => { const k = (t >> 2) + R(u * 9) & 3; r1(c, a, x, y, k ? 5 : 2, k === 2 ? 2 : 4); r1(c, b, x, y + (k === 2 ? 2 : 4), k ? 5 : 2, 1); }], bubble: [34, 0.2, -1, 8, (c, x, y, t, u, a, b) => { const s = 2 + R(u * 3); r1(c, b, x, y - 1, s, 1); r1(c, b, x, y + s, s, 1); r1(c, b, x - 1, y, 1, s); r1(c, b, x + s, y, 1, s); r1(c, a, x, y, 1); }],
    sand: [90, 6, 0.5, 5, (c, x, y, t, u, a, b) => { r1(c, u > 0.5 ? a : b, x, y, 3 + R(u * 6), 1); }], spore: [50, 0.5, -0.6, 13, (c, x, y, t, u, a, b) => { r1(c, b, x, y, 2); if ((t + R(u * 50)) % 30 < 12) r1(c, a, x, y, 1); }],
    inkdrop: [28, 0.2, 2.6, 0, (c, x, y, t, u, a, b) => { r1(c, b, x, y - 7, 1, 7); r1(c, b, x - 1, y, 3, 3); r1(c, a, x, y, 1); }], card: [20, 1.6, 1.6, 12, (c, x, y, t, u, a, b) => { const k = [7, 5, 2, 5][(t >> 2) + R(u * 9) & 3]; r1(c, a, x - (k >> 1), y, k, 9); if (k > 3) r1(c, b, x - (k >> 1) + 2, y + 3, k - 4, 3); }],
    drop: [52, 0, 4.6, 0, (c, x, y, t, u, a, b) => { r1(c, b, x, y - 4, 1, 5); r1(c, a, x, y, 1, 2); }], steam: [22, 0.5, -1.3, 10, (c, x, y, t, u, a, b) => { const s = 4 + R(u * 7); c.globalAlpha *= 0.4; r1(c, b, x, y, s * 2, s); r1(c, a, x + 2, y - 2, s, s); c.globalAlpha /= 0.4; }]
  };
  US.DR = DR;
  function drift(ctx, id, cols, st, rush, floor) {
    const d = DR[STAGE[id].dr], n = d[0], T = st + rush * 3.2, w = W + 40, hh = floor + 20;
    for (let i = 0; i < n; i++) {
      const u = h2(i, 5), k = 0.6 + u * 0.8; let x = h2(i, 11) * w + d[1] * T * k + sin(st * 0.06 + i) * d[3], y = h2(i, 17) * hh + d[2] * T * k;
      x = ((x % w) + w) % w - 20; y = ((y % hh) + hh) % hh - 10; if (y > floor - 2) continue;
      d[4](ctx, x, y, st, u, cols[0], cols[1]);
    }
  }

  // ================= who is casting, and where the ultimate stands =================
  function plan(id, p) {
    if (p.ugrand) { const q = p.ugrand.pl; return { len: q.len, fin: q.fin, cu0: q.cu0, cu1: q.cu1, apex: !!q.apex, bu: Math.max(74, q.fin - 30) }; }
    if (p.ucine && SW.ultCinema) return { len: SW.ultCinema.LEN, fin: SW.ultCinema.FIN, cu0: 30, cu1: 62, bu: 74 };
    if (id === 'sen') return { len: 230, fin: 196, cu0: 0, cu1: 0, apex: true, bu: 999 };
    return null;
  }
  function caster() {
    if (G.scene === 'vs') { if (!V || !V.f || V.phase !== 'fight') return null; for (const f of V.f) if (f && f.p && f.p.state === 'ult' && !f.p.dead && STAGE[f.hero]) { const pl = plan(f.hero, f.p); if (pl) return { p: f.p, id: f.hero, pl, foe: (V.f.find(o => o !== f) || {}).p }; } return null; }
    if (G.scene === 'play' && G.state && G.player && G.player.state === 'ult' && !G.player.dead && STAGE[G.state.hero]) { const pl = plan(G.state.hero, G.player); return pl && { p: G.player, id: G.state.hero, pl }; }
    return null;
  }
  US.caster = caster;

  // ================= the stage opens and closes =================
  function mask(ctx, kind, k, x, y) {   // k 0 shut - 1 open
    if (k >= 1) return; ctx.beginPath();
    if (kind === 'iris') { const r = k * 520; for (let j = 0; j < H; j += 3) { const v = r * r - (j - y) * (j - y) * 1.4; if (v > 0) { const s = R(Math.sqrt(v)); ctx.rect(R(x) - s, j, s * 2, 3); } } }
    else if (kind === 'blinds') { for (let i = 0; i < 16; i++) { const l = cl(k * 1.8 - abs(i * 30 + 15 - x) / W * 0.8); if (l > 0) ctx.rect(i * 30, 0, Math.ceil(30 * l), H); } }
    else if (kind === 'slant') { for (let j = 0; j < H; j += 3) { const s = R(k * (W + 200) * 0.6); ctx.rect(R(x + (y - j) * 0.55) - s, j, s * 2, 3); } }
    else if (kind === 'tear') { for (let j = 0; j < H; j += 6) { const s = R(k * W * (0.7 + 0.6 * h2(j, 3)) + (k > 0 ? h2(j, 8) * 14 : 0)); ctx.rect(R(x) - s, j, s * 2, 6); } }
    else { for (let i = 0; i < W; i += 8) { const s = R(cl(k * 1.5 - h2(i, 2) * 0.35 - abs(i - x) / W * 0.2) * H); ctx.rect(i, H - s, 8, s); } }   // rise
    ctx.clip();
  }
  let holdGy = null, holdP = null, holdQ = 0;
  function backdrop(ctx, cam) {
    const c = caster(); if (!c) { holdP = null; return; }
    const { p, id, pl } = c, st = p.st, s = STAGE[id]; if (st < 6) return;
    if (holdP !== p || holdGy === null) { holdP = p; holdQ = 0; holdGy = Math.max(p.y, c.foe && c.foe.onGround ? c.foe.y : p.y); }
    if (p.onGround && abs(p.y - holdGy) < 40) holdGy = Math.max(holdGy, p.y);
    const k0 = ease((st - 6) / 14), k1 = 1 - ease((st - (pl.len - 16)) / 14), k = Math.min(k0, k1); if (k <= 0.01) return;
    const floor = SW.clamp(R(holdGy), 120, 4000), gy = SW.clamp(floor - cam.y, 130, H + 30), qy = holdQ || (holdQ = SW.clamp(R(gy / 6) * 6, 132, H - 6)), o = paint(id, qy, p.face || 1);
    const px = R((cam.x * 0.06) % 20) + 10, dy = R(gy - qy), rush = st > pl.fin ? (st - pl.fin) * 1.5 : st > pl.bu ? (st - pl.bu) * 0.5 : 0;
    ctx.save(); mask(ctx, s.open, k, p.x - cam.x, p.y - 22 - cam.y);
    ctx.imageSmoothingEnabled = false; if (dy > 0) r1(ctx, o.pal[1], 0, 0, W, dy + 1); ctx.drawImage(o.cv, -px, dy); if (dy < 0) r1(ctx, o.pal[12], 0, H + dy, W, -dy);
    if (st >= pl.fin && st < pl.fin + 7) { ctx.globalAlpha = 0.5 * (1 - (st - pl.fin) / 7); r1(ctx, o.pal[9], 0, 0, W, gy); ctx.globalAlpha = 1; }   // the blow lights the sky
    drift(ctx, id, [o.pal[9], o.pal[8]], st, rush, gy);
    ctx.restore();
  }
  const _zd = Z.draw;
  Z.draw = function () {   // drawn as the first of the zone's things: over the arena, behind everyone
    if (!US.on || !caster()) { holdP = null; return _zd.apply(this, arguments); }
    const keep = this.ents; this.ents = [{ draw(ctx, cam) { try { backdrop(ctx, cam); } catch (e) { console.error('ult-stage', e); US.on = false; } } }].concat(keep);
    try { return _zd.apply(this, arguments); } finally { this.ents = keep; }
  };

  // ================= the finishing blows: what the hero's matter does, screen-high =================
  const big = SP.makePainter(480, 300), S = big.SHAPE, CX = 240, GY = 236;   // the target's feet
  const BLOWS = {   // (q, t age 0-1, e eased, z size, r(i) numbers of the hero's own)
    spires(q, t, e, z, r) { for (let i = -5; i <= 5; i++) { const u = out(t * 3 - abs(i) * 0.12); if (u <= 0) continue; S.lance(q, CX + i * 21 * z, GY, -90 + i * 4 + (r(i + 9) - 0.5) * 14, (i ? 150 - abs(i) * 19 + r(i + 30) * 30 : 196) * z * u, (i ? 8 : 14) * z * (1 - t * 0.5), 1); } },
    fall(q, t, e, z, r) { for (let i = 0; i < 9; i++) { const u = cl(t * 3.4 - i * 0.1), x = CX + (i - 4) * 24 * z + (r(i) - 0.5) * 16, L = (120 + r(i + 5) * 60) * z; if (u <= 0) continue; const y = GY - 6 - (1 - u) * 210; S.lance(q, x - 0.26 * L, y - 0.96 * L, 75, L, (i === 4 ? 12 : 6.5) * z * (1 - t * 0.55), 1); } },
    comet(q, t, e, z) { const L = 250; S.lance(q, CX - 0.72 * L * (1 - t * 0.3), GY - 24 - 0.7 * L * (1 - t * 0.3), 44, L * (1 - t * 0.3), 24 * z * (1 - t * 0.8), 1); S.burst(q, CX, GY - 24, 74 * z, 13, 0.3, 0.7 + 0.5 * e); },
    cross(q, t, e, z) { for (const s of [1, -1]) { const L = 260 * z * out(t * 3), a = 45 * s; S.lance(q, CX - cos(a * RAD) * L / 2, GY - 26 - sin(a * RAD) * L / 2, a, L, 15 * z * (1 - t * 0.75) + 1, 1); } S.burst(q, CX, GY - 26, 46 * z, 9, 0, 0.8 + 0.4 * e); },
    claws(q, t, e, z) { for (let i = -2; i <= 2; i++) S.arc(q, CX - 130 * z + i * 26, GY - 54 + i * 6, 150 * z, -62, 58, 10 * z * (1 - t * 0.8) + 1, 0.86, out(t * 2.8 - (i + 2) * 0.05 + 0.2)); },
    lotus(q, t, e, z) { for (let i = 0; i < 12; i++) { const a = i * 30 + 15, L = (72 + (i % 2) * 34) * z * out(t * 2.4); S.lance(q, CX + cos(a * RAD) * 12, GY - 30 + sin(a * RAD) * 12, a, L, (i % 2 ? 10 : 14) * z * (1 - t * 0.55), 1); } S.hoop(q, CX, GY - 30, 20 + 70 * z * e, 6 * (1 - t) + 1, 0.9); },
    whirl(q, t, e, z) { for (let i = 0; i < 4; i++) { const a = i * 90 + t * 260; S.arc(q, CX, GY - 40, (34 + 74 * e) * z, a, a + 100, 13 * z * (1 - t * 0.7), 0.7, 1, 2.4); S.arc(q, CX, GY - 40, (14 + 40 * e) * z, a + 40, a + 170, 8 * z * (1 - t * 0.7), 0.7, 1, 2.6); } },
    tower(q, t, e, z) { for (let i = 0; i < 7; i++) { const y = GY - 8 - i * 30 * z, u = out(t * 3 - i * 0.14); if (u > 0) S.arc(q, CX, y, (24 + i * 9) * z * u, t * 500 + i * 70, t * 500 + i * 70 + 290, 9 * z * (1 - t * 0.6), 0.34, 1, 5); } S.lance(q, CX, GY, -90, 200 * z * out(t * 2.4), 9 * z * (1 - t * 0.6), 1); },
    quake(q, t, e, z, r) { S.ground(q, CX, GY, 190 * z, 74 * z, out(t * 1.9 + 0.15)); const n = 9; for (let i = 0; i < n; i++) { const a = -150 + i * 120 / (n - 1), d = 20 + 120 * e * (0.6 + r(i) * 0.5), x = CX + cos(a * RAD) * d, y = GY - 12 + sin(a * RAD) * d + t * t * 90; S.lance(q, x, y, a + t * 300, 26 * z, 9 * z * (1 - t * 0.4), 1); } S.hoop(q, CX, GY - 3, 160 * z * e, 7 * (1 - t) + 1, 0.2); },
    cage(q, t, e, z) { for (let i = 0; i < 8; i++) { const a = i * 45 + 10, x = CX + cos(a * RAD) * 62 * z, y = GY + sin(a * RAD) * 12; S.lance(q, x, y + 6, -90 + cos(a * RAD) * -7, 150 * z * out(t * 3.4 - i * 0.05), 6.5 * z * (1 - t * 0.5), 1); } S.hoop(q, CX, GY - 60, 62 * z * (1 - 0.3 * e), 6 * (1 - t) + 1.4, 0.3); S.hoop(q, CX, GY - 110, 50 * z * (1 - 0.3 * e), 6 * (1 - t) + 1.4, 0.3); },
    rays(q, t, e, z, r) { const n = 14; for (let i = 0; i < n; i++) { const a = i * 360 / n + r(1) * 40, d = 16 + 60 * e; S.lance(q, CX + cos(a * RAD) * d, GY - 34 + sin(a * RAD) * d, a, (60 + (i % 3) * 38) * z * out(t * 3 + 0.2), 7 * z * (1 - t * 0.7), 1); } S.burst(q, CX, GY - 34, 40 * z, 10, 0, 1); },
    slits(q, t, e, z, r) { for (let i = 0; i < 9; i++) { const u = out(t * 4 - i * 0.16); if (u <= 0) continue; const a = -78 + i * 41 + r(i) * 20, L = (130 + r(i + 20) * 110) * z * u; S.lance(q, CX - cos(a * RAD) * L / 2, GY - 34 - sin(a * RAD) * L / 2, a, L, 6 * z * (1 - t * 0.8) + 0.8, 1); } },
    wave(q, t, e, z) { S.arc(q, CX - 30, GY - 6, 100 * z, -170 + t * 40, 0 + t * 40, 24 * z * (1 - t * 0.5), 0.94, out(t * 2 + 0.3)); S.ground(q, CX - 130, GY, 260 * z, 44 * z, out(t * 2 + 0.2)); S.arc(q, CX - 20, GY - 4, 60 * z, -170 + t * 40, 0, 12 * z * (1 - t * 0.5), 0.9, out(t * 2 + 0.1)); },
    pillar(q, t, e, z) { const L = 230 * out(t * 3 + 0.1); S.lance(q, CX, GY + 34, -90, L + 40, 30 * z * (1 - t * 0.75) + 1, 1); for (const s of [-1, 1]) S.arc(q, CX + s * 34, GY - 8, 44 * z * out(t * 2 + 0.2), s > 0 ? 180 : 0, s > 0 ? 330 : -150, 10 * z * (1 - t * 0.6), 1, 1, 5); S.hoop(q, CX, GY - 2, 130 * z * e, 7 * (1 - t) + 1, 0.22); },
    crown(q, t, e, z) { for (let i = -3; i <= 3; i++) S.lance(q, CX + i * 13 * z, GY - 14, -90 + i * 21, (150 - abs(i) * 17) * z * out(t * 2.8 + 0.1), 11 * z * (1 - t * 0.6), 1); S.hoop(q, CX, GY - 14, 52 * z, 7 * (1 - t) + 1.4, 0.3); },
    rings(q, t, e, z) { for (let i = 0; i < 4; i++) { const u = cl(t * 1.7 - i * 0.16); if (u > 0) S.hoop(q, CX, GY - 38, (14 + 150 * out(u)) * z, 10 * z * (1 - u) + 1, i % 2 ? 0.34 : 0.92); } S.burst(q, CX, GY - 38, 42 * z, 8, 0, 1); }
  };
  US.BLOWS = BLOWS;
  // each hero's two: the main one, and one a little later and smaller | size
  const BLOW = {};
  `kael fall crown 1.05|nyra lotus spires 1|fenn claws rays .95|isolde spires cage .9|brakk quake spires 1.05|pyra rays pillar 1|gale tower whirl 1|ashka spires quake 1.1|dyna rings rays 1.05|vesper slits lotus 1|aldric pillar crown 1|kiri lotus slits .95|tarn comet wave 1|yara crown rays 1.05|brann claws quake 1.05|sable fall rings 1|dune wave quake 1|moro whirl slits 1|pell fall cage .85|hollis quake claws .95|kestra lotus pillar 1.05|ivo comet quake 1|nami wave whirl 1.05|lin rings lotus .95|thorne cage spires 1.05|ume lotus quake .95|tarek cage cross .95|isa slits wave 1|garo whirl cross 1|mika rings comet 1|oda rings pillar 1.1|convergence cross rings 1.05|zara fall lotus .95|coda whirl rings .9|vesna spires slits 1|lux rays cross 1|fumi pillar rings 1|slick wave crown .95|kova claws comet .95|hart fall spires .95|elixa crown rings .95|tor quake cross .95|opal rays spires .9|taro quake rings 1|rue cross lotus .95|mako comet rays 1.05|sora fall whirl .9|ryo whirl rings 1`.split('|').forEach(l => { const a = l.split(' '); BLOW[a[0]] = { a: a[1], b: a[2], z: +a[3] }; });
  US.BLOW = BLOW;
  const SHARED = { pillar: 1, orb: 1, shard: 1, beam: 1, cross: 1, wave: 1 };
  const _uf = SW.ultFx;
  SW.ultFx = function (p, gm) {
    const id = gm && gm.state && gm.state.hero, on = US.on && BLOW[id], l0 = fx.list, n0 = l0.length, r = _uf.apply(this, arguments);
    if (!on) return r;
    try {
      const pl = plan(id, p), st = p.st; if (!pl) return r;
      const f = G.scene === 'vs' && V && V.f ? V.f.find(o => o && o.p !== p) : null, T = f ? f.p : arguments[3] && arguments[3].filter(e => !e.dead).sort((a, b) => abs(a.x - p.x) - abs(b.x - p.x))[0], x = T ? T.x : p.x + (p.face || 1) * 60, y = T ? T.y : p.y, L = SP.lookOf(id, 3);
      if (fx.list === l0 && st >= pl.bu) for (let i = l0.length - 1; i >= n0; i--) { const q = l0[i]; if (q.k === 'UGX' ? SHARED[q.kind] : q.k === 'ring' || q.k === 'r' || q.k === 'bolt' && st === pl.fin) l0.splice(i, 1); }   // the blows everyone shared
      const add = o => fx.list.push(Object.assign({ vx: 0, vy: 0, g: 0, L, id, face: p.face || 1 }, o));
      if (st === pl.cu1) add({ k: 'USC', x: p.x, y: p.y, own: p, z: 1.35, life: 22, max: 22 });
      if (st === pl.bu) add({ k: 'USG', x, y, own: T, life: pl.fin - pl.bu, max: pl.fin - pl.bu });
      if (st === pl.bu + 4) add({ k: 'USC', x: p.x, y: p.y, own: p, z: 1.15, life: 20, max: 20 });
      if (st === pl.fin) { const y0 = Math.max(y, holdGy !== null && holdGy - y < 60 ? holdGy : y); add({ k: 'USB', w: 'a', x, y: y0, life: 24, max: 24 }); add({ k: 'USB', w: 'b', x, y: y0, wait: 5, life: 27, max: 27 }); }
    } catch (e) { console.error('ult-stage', e); US.on = false; }
    return r;
  };
  const last = { a: {}, b: {} }, keepCv = {};
  function blow(ctx, q, cam) {   // painted on twos: every second frame, kept in between
    const B = BLOW[q.id], age = q.max - q.life - (q.wait || 0), dur = q.max - (q.wait || 0); if (age < 0) return;
    const t = (age >> 1) * 2 / dur, m = last[q.w], cv = keepCv[q.w] || (keepCv[q.w] = document.createElement('canvas'));
    if (m.q !== q || m.t !== t) {
      m.q = q; m.t = t; if (!cv.width || cv.width !== 480) { cv.width = 480; cv.height = 300; }
      const c = cv.getContext('2d'); c.clearRect(0, 0, 480, 300); const h = q.id.length * 13 + q.id.charCodeAt(1) + (q.w === 'b' ? 50 : 0);
      big.begin(); BLOWS[B[q.w]]({ m: q.L.m, t: t * 0.92, sd: h }, t, out(t * 1.5), B.z * (q.w === 'a' ? 1 : 0.66), i => h2(i, h)); big.stamp(c, q.L.pal, CX, GY, CX, GY, false, true, 1);
    }
    ctx.save(); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = (t > 0.7 ? 1 - (t - 0.7) * 2.6 : 1) * (q.w === 'b' ? 0.95 : 1); ctx.translate(R(q.x - cam.x), R(q.y - cam.y)); if (q.face < 0) ctx.scale(-1, 1); ctx.drawImage(cv, -CX, -GY); ctx.restore();
  }
  const { begin, stamp } = SP.paint;
  // the matter closing in on the target (its middle at 112, 104): d 1 far - 0 there, u the age
  const CLOSE = {
    floor(q, d, u, c) { c.hoop(q, 112, 126, 84 * d + 12, 3 + 3 * u, 0.26); c.hoop(q, 112, 126, 60 * d + 6, 3, 0.26); },
    column(q, d, u, c) { for (const s of [-1, 1]) for (let i = 0; i < 2; i++) c.lance(q, 112 + s * (12 + 74 * d + i * 13), 128, -90, (58 + 34 * u) * (i ? 0.6 : 1), 5, 1); },
    halo(q, d, u, c) { c.hoop(q, 112, 104, 74 * d + 10, 2.4 + 3 * u, 0.9); },
    spokes(q, d, u, c) { for (let i = 0; i < 12; i++) { const a = i * 30 + u * 40, r = 24 + 62 * d; c.lance(q, 112 + cos(a * RAD) * (r + 18), 104 + sin(a * RAD) * (r + 18) * 0.86, a + 180, 20, 3.6, 1); } },
    crest(q, d, u, c) { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) c.lance(q, 112 + s * (14 + 60 * d + i * 9), 129, -90 - s * (18 - i * 3), (16 + 34 * u) * (1 - i * 0.18), 5.5, 1); },
    twin(q, d, u, c) { for (let i = 0; i < 3; i++) { const a = i * 120 + u * 300; c.arc(q, 112, 104, 66 * d + 14, a, a + 84, 5, 0.84, 1, 2.4); } },
    slits(q, d, u, c) { for (let i = 0; i < 7; i++) { if (u < i * 0.11) continue; const a = i * 51 - 70, L = 118 - 44 * d; c.lance(q, 112 - cos(a * RAD) * L / 2, 104 - sin(a * RAD) * L / 2 * 0.86, a, L, 1.6 + u, 1); } },
    crown(q, d, u, c) { for (let i = -3; i <= 3; i++) c.lance(q, 112 + i * (9 + 13 * d), 26 - abs(i) * 3 - 14 * d, 90, 26 + 14 * u, 4, 1); c.hoop(q, 112, 128, 40 * d + 12, 3, 0.26); }
  };
  const _fd = fx.draw;
  fx.draw = function (ctx, cam) {
    if (US.on) for (const q of fx.list) {   // under the hero's own creature or weapon
      if (q.k === 'USB') blow(ctx, q, cam);
      else if (q.k === 'USC' || q.k === 'USG') {
        const o = q.own, t = 1 - q.life / q.max, X = R((o && !o.dead ? o.x : q.x) - cam.x), Y = R((o && !o.dead ? o.y : q.y) - cam.y), f = KP.CAST[KP.FORM[q.id] || 'floor'];
        begin();
        if (q.k === 'USC') f({ m: q.L.m, t, sd: 5 }, q.z, t);
        else { const u = t * 1.02; f({ m: q.L.m, t: 0.5 - 0.4 * u, sd: 9 }, 1.5 - 0.45 * u, (t * 2.4 % 1) * 0.6); CLOSE[KP.FORM[q.id] || 'floor']({ m: q.L.m, t: 0.2, sd: 3 }, 1 - ease(u), u, SP.paint.SHAPE); }   // closing in on the target
        stamp(ctx, q.L.pal, X, Y, 112, 128, q.face < 0, true, t < 0.1 ? t * 10 : t > 0.85 ? (1 - t) * 6 : 1);
      }
    }
    return _fd.apply(this, arguments);
  };

  // ================= in front of everything: the title and the printed frame =================
  const tmp = document.createElement('canvas'), tc = tmp.getContext('2d');
  function front(ctx) {
    const c = caster(); if (!c || c.pl.apex) return;
    const { p, id, pl } = c, st = p.st, h = D.heroes[id], u = D.abilities[h.ultimate], cv = ctx.canvas, k = cv.width / W, hc = h.color || '#ffffff', hi = h.colorHi || '#ffffff', s = STAGE[id];
    if (st >= pl.fin && st < pl.fin + 3) {   // printed in two colours; the middle frame turned round
      if (tmp.width !== cv.width || tmp.height !== cv.height) { tmp.width = cv.width; tmp.height = cv.height; }
      tc.setTransform(1, 0, 0, 1, 0, 0); tc.clearRect(0, 0, tmp.width, tmp.height); tc.drawImage(cv, 0, 0);
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = (st === pl.fin + 1 ? 'invert(1) ' : '') + 'grayscale(1) contrast(4) brightness(1.1)'; ctx.drawImage(tmp, 0, 0); ctx.filter = 'none';
      ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = mix(hc, hi, 0.45); ctx.fillRect(0, 0, cv.width, cv.height); ctx.globalCompositeOperation = 'lighten'; ctx.fillStyle = mix(s.top, '#000000', 0.2); ctx.fillRect(0, 0, cv.width, cv.height); ctx.restore();
    }
    const a = pl.cu0 + 3, b = pl.cu1 - 1;
    if (u && st >= a && st < b) {
      const i = out((st - a) / 7), o = ease((st - (b - 5)) / 5), nm = u.name.toUpperCase(), tr = SW.i18n ? SW.i18n.tr(nm) : nm, sc = SW.textW(tr) * 2 > W - 130 ? 1 : 2, w = SW.textW(tr) * sc + 56, L = (p.face || 1) > 0, x0 = L ? -90 + 96 * i - 500 * o : W + 90 - 96 * i - w + 500 * o;
      ctx.save(); ctx.setTransform(k, 0, 0, k, 0, 0); art.rect(ctx, '#000000', 90, H - 27, W - 180, 24);   // (the small title it replaces)
      for (let j = 0; j < 27; j++) { const sk = R((27 - j) * 0.5) * (L ? 1 : 1); art.rect(ctx, j < 2 ? hi : j > 24 ? mix(hc, '#000000', 0.45) : hc, R(x0 - 30 + sk), H - 41 + j, w + 30, 1); if (j > 1 && j < 25) art.rect(ctx, mix(s.top, '#000000', 0.3), R(x0 - 26 + sk), H - 41 + j, w + 18, 1); }
      for (let j = 0; j < 3; j++) for (let y = 0; y < 27; y++) art.rect(ctx, j ? hc : hi, R(x0 + w + 6 + j * 9 + (27 - y) * 0.5), H - 41 + y, 5 - j, 1);
      text(ctx, nm, R(x0 + 22), H - (sc === 2 ? 35 : 31), '#ffffff', { scale: sc }); text(ctx, h.name.toUpperCase(), R(x0 + 18), H - 52, hi);
      ctx.restore();
    }
  }
  if (V && V.draw) { const _vd = V.draw; V.draw = function (ctx) { const r = _vd.apply(this, arguments); if (US.on && !V.paused) { try { front(ctx); } catch (e) { console.error('ult-stage', e); US.on = false; } } return r; }; }
  const ui = SW.ui;
  if (ui && ui.hud) { const _h = ui.hud; ui.hud = function (ctx, gm) { const r = _h.apply(this, arguments); if (US.on && gm && gm.scene === 'play') { try { front(ctx); } catch (e) { console.error('ult-stage', e); US.on = false; } } return r; }; }
})();
