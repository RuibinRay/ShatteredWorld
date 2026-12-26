'use strict';
// Shattered Worlds — what each hero's own drawings are made of (2026-12-26, the user: "then the texture and the quality and
// everything better"). Some fifty hero files draw their doors, bells, fans, spears, moths ... with SW.pix.sprite
// (js/pixel-kit.js): flat areas of one colour with a dark line round them. This gives every colour of every file a material,
// so the same drawing gets a surface: brushed steel with a band of light, wood grain that follows the shaft, cracked stone,
// folds in cloth, barbs on a feather, facets in ice, a hot core in a flame. The texture hangs on the thing itself (its
// middle and its long axis are measured each time), so it turns and flies with it.
//   VOLUME   a lit rim on top, a shaded underside, softer inside big areas
//   GRAIN    KIND below, one small function per material, in whole steps of tone: two darker, two lighter than the colour
// A file asks for SW.pix once, while it loads; that is when it is handed a sprite() that knows its colours (TABLE).
// Draw-only, own noise, no Math.random. SW.pixMatter.on = false turns it off.
(function () {
  const SW = window.SW, PX = SW.pix, SC = SW.sculpt; if (!PX || !SC) return;
  const { h2, vn } = SC, floor = Math.floor, abs = Math.abs, sin = Math.sin, cos = Math.cos, sqrt = Math.sqrt, max = Math.max, min = Math.min;
  const PM = SW.pixMatter = { on: true };

  // ================= which colour is what, file by file =================
  const TABLE = {
    'aldric-oath': 'metal:4a5060,8a92a8,c8ccd8,ffffff;gold:a08030,f0e0a0,fff6d8,ffd60a;cloth:7a1018,b02030;stone:3a3a44,6a6a74,9a9aa4',
    'apis-hive': 'fur:3a2206;honey:8a4a08,d67a0a,fca311,ffd166,fff1b8;glass:c9cfe0',
    'ashka-furnace': 'stone:1c1418,3a2c34,5c4a58;glow:b0280c,ff5a1f,ff8a3a,ffd27a,fff4d8;metal:4a4448,7a7074',
    'bando-rope': 'leather:b6e84a;cloth:ecffc0,f0e8d0,c8bca0,2a6a5a;wood:a0784a,5a3a1a;canvas:d62828,f4d35e',
    'brann-bear': 'fur:121d30,223852,3a5c80,6a92b8,a6cbe6,e2f3ff;skin:4a0a10,a3121c',
    'coda-ribbon': 'cloth:3a1450,6a2c8a,9b5de5,c23b8a,f15bb5,ff8fd0,ffe0f3,ffffff,3a0410,6a0a20,9a1636,c42a50',
    'corvin-murder': 'plume:14101c,241a36,3a2a5a;glow:5a2a9a,7209b7,b983ff,e0c3fc;gold:d8a020,8a5a10;cloth:c1121f,5a0a1a',
    'dune-meridian': 'sand:4a3414,8a6a2a,b8862f,d9a441,f0cf80,fff0c8,ffffff',
    'dyna-fireworks': 'metal:22222a,4a4a56,7a7a88;glow:ffd24a,fff3c0,52d273,4cc9f0;lacquer:e63946,9a1a20;paper:f1e3c4;wood:8a5a2a,a0784a;smoke:5a5048,8a8078',
    'elixa-flask': 'glass:e8f4ff,a8b8d0;wood:a0784a,6a4a2a;metal:3a3a44,6a6a78;slime:9b5de5,f1e3ff,ef476f,ff8fa3,8a1a30,4cc9f0,b8f0ff,1a5a80,80ed99,c8ffd0,2a7a3a;gold:fee440',
    'fenn-wolf': 'fur:2a1660,47289a,6e46d6,a78bfa,d6c8ff',
    'ferra-scrap': 'metal:3a3f4e,8a92a8,c8ccd8,ffffff;paint:c0392b,e8604c;paint:2c6fbf,7ab0ff;paint:f2c230;rust:8a4a2a,c07040;leather:1a1a20,2a2a30;glass:9ad0e8',
    'fumi-boiler': 'metal:5c636a,2b3035,495057;smoke:adb5bd,dee2e6,ffffff;bronze:5a3d1c,a8792f,e0b860,fff0b0;paint:e03131,ff8787;glass:eef2f5',
    'gale-wind': 'leaf:1f6f4f,3fbf7f,7dffb2;gold:a07a2a,e9c46a;paper:f4efe0,b9ae90;cloth:c0392b,2ec4a0,14806a;wind:eafff4',
    'garo-wheel': 'metal:1e2433,2b2d42,4a5570,8d99ae,c5cedd,edf2f4,ffffff;bronze:6a4a20,b0823a;glow:ffd166,ff8a3a,e0401a,801a10',
    'hart-spear': 'wood:3a2614,6a4a2a,a68a64;metal:5a6070,a8b4c8,e0e6f0,ffffff;cloth:6a1a1c,bc4749,e87a6a,f2e8cf;gold:ffd24a;scale:5a1414,a82a1c,e0482a;glow:ff8a3a,fff0b0',
    'hex-echo': 'cloth:0d1626,1b263b,6a5a48,e63946,9b5de5;glow:1f5c58,3aa88a,80ffdb,c8fff0;metal:4a4e5e,8a8e9e,c8ccd8',
    'isa-ink': 'lacquer:1b1b2f,34344f;lacquer:5a1020,b0182e,e0303a,ef476f;paper:ff8fa8,ffe3ea,ffffff',
    'isolde-falcon': 'ice:23366a,3a62a0,5f9ad0,93cdef,c8ecff,f4fbff,1d3a7a,2f66b4,4ea2e2,86d4f6,c6f2ff,ffffff',
    'itsuki-v2': 'plume:5a0e2a,a8183a,e2460e,ff8a1a,ffc23a,ffe866;glow:ffb52e,ff7a1a,ffe27a',
    'ivo-dawn': 'gold:5a2a06,a04a0a,fb8500,ffb703,ffd65a,fff3c4;skin:c8906a',
    'jax-sixgun': 'metal:1e2230,3a4050,6a7488,a8b4c8;wood:4a2a18,7a4a2a;gold:a8742a,ffd24a;sand:c86a3a',
    'kael-storm': 'glow:5a2a08,b85c0a,ffa726,ffd24a,fff3c4;smoke:1c1f30,343a54,565e80;cloth:c1121f,7a0a14;metal:8a92a8',
    'kestra-fan': 'plume:4a0810,8a0f1c,c81e2a,f04a24,ff8a1e,ffc83a,ffe98a',
    'kiri-origami': 'paper:5a1024,b01030,ff4d6d;paper:b8b0a6,f1ede4,ffffff',
    'kova-beasts': 'fur:4a140a,9a2e0c,e2661c,ff9d33,ffd67a;plume:1b3476,3c69bc,78aeec,c4e2ff;stone:0d3520,1c6537,35a056,7ce68a,d6ffd0',
    'lin-palm': 'stone:5a6a7a;petal:5ec8d8,bff6ff,e8feff,ffffff;leaf:8ab060,c8e090',
    'lux-prism': 'glass:1982c4,4cc9f0,bfefff,ffffff;gold:ffca3a,b8860b',
    'mako-mech': 'metal:3a3f4e,5a6070,8a92a8,c8ccd8;paint:f8961e,ffc46b,ffe8c2;paint:d62828;bronze:c8a040;glow:4cc9f0,c8f4ff;smoke:4a4a54,7a7a86',
    'mika-moons': 'metal:1e1a4a,3d348b,5a5ec0,7a80c0,b8c0ff,dfe3ff,ffffff;stone:8a90b8,c8cce8',
    'mira-mirror': 'metal:2a3048,5a6078;glass:8a92b8,c8d4f0,e8f0ff,ffffff;glow:22d3ee,0e7490',
    'moro-shadow': 'smoke:0e0d1c,1c1d33,2e3054,5b5f97,8a8fd0,d0d2ff;glow:ffcf7a,ff9a3a',
    'noct-void': 'gem:5ad6c8,d8fff8,1f6a64',
    'nyra-verse': 'ice:1d4e7a,3a8fc8,7fd8ff,bfefff,ffffff,4fc3f7;gold:d9b45a,ffe9a0',
    'oda-bell': 'bronze:3a2210,6f4518,9a5a20,bc6c25,dda15e;bronze:2f5e52,5f9e8c;rope:8a6a3a,c9a46a',
    'opal-glass': 'crystal:5a4a7a,b04a8a,ff99c8,ffd0e4;crystal:3a9aa8,8fdcc8,d0f4de;crystal:4a7ac0,a9def9,dcf2ff;crystal:fcf6bd,ffffff',
    'orin-doors': 'wood:3a2a5a,7a2aa0;stone:1c1830;glow:e04dff,f08aff,f7d0ff',
    'pell-theatre': 'cloth:3a1030,6a1a5a,b5179e,ff7ad9,ffc8f0;wood:4a2e1e,7a4e30,b08458;china:a89c90,f0e6d8,ffffff;metal:8a90a0,e8ecf4,4a4e5c',
    'pyra-phoenix': 'glow:5a0e06,a81e08,e2460e,ff7a1a,ffb52e,ffe27a,7fd8ff,2a7fd8',
    'rook-crowd': 'stone:2ec4b6,c8fff8,0a3a36;smoke:8a92a8,c8ccd8',
    'rue-mask': 'china:fbf6f0,e0d4cc,b8a8a0;lacquer:c81d4a;china:ffadad,ffd6a5',
    'ryo-taiji': 'lacquer:1a1a1a,3a3a44;china:ffffff,fff8e8;gold:d4a017,ffe08a',
    'sable-hum': 'smoke:1a1040,3a2a6a;glow:6c5aff,8f7bff,c8b8ff,e6e0ff;metal:8a92a8,c8ccd8',
    'sen-ink': 'lacquer:16121c,3a3040;paper:f4ecdc,d8ccb4;petal:d63a6a,ffa0c0,ffe4ee,d9406e,ff8fb1,ffc4d6,fff2f6,ee6f96;leaf:d9622b,f2a23a,8a2a10',
    'sora-kite': 'canvas:023e8a,0077b6,48b5e0,90e0ef,d8f6ff,ffffff;canvas:ef476f,9c1f44;paper:f6ecd0,c9b98f;cloth:ffd166',
    'tarek-chain': 'metal:3a3f4a,6c757d,adb5bd,e0e6f0;gold:6a4a10,c9a227,fff1c1;sand:c8a878',
    'tarn-road': 'paint:0e2a6a,1d4fb0,3a86ff,7ab0ff,cfe0ff,ffffff;sand:8a7a6a,c8b8a0;glow:9b5de5,e0c8ff',
    'taro-ring': 'rope:4a3010,8a5a1a,c08a2a,e9c46a,fff0b0,d8c8a0;stone:5a4030,8a6a4a,b89a70;paper:fff6d5,ffffff',
    'tessa-clock': 'gold:5a4020,8a6a28,d9b45a,f0d890;china:fff3d8,ffffff;skin:e8a090,ffe4d8;metal:8a8e9e',
    'thorne-garden': 'bone:4a3540,8a7868,b8ac88,dcd4b0,f4f0dc,ffffff;skin:8a1c2a,e0405a',
    'tor-shield': 'metal:1a2430,2b3a4a,3d5470,577590,7a96b4,a8c4dc,e0f0ff,ffffff;wood:5a4a3a,a08060',
    'ume-garden': 'petal:2a0a3a,4a1470,7b2cbf,c77dff,e8c6ff;leaf:0a2a10,1e5a14,38b000,9ef01a,e8ff7a;skin:3a0610,7a1020,c0303a;bone:f0e6c8',
    'vega-star': 'planet:120a2a,2a1466,5a34c0,9d6cff,c8b0ff,ece4ff;gold:ffd86a,b8860b',
    'vesna-blood': 'blood:3a0008,6a040f,9d0208,d00000,e5383b,ffb3b3',
    'vesper-lamps': 'metal:3a3f5a,7a8098,c8ccd8,2a2838;cloth:8a1030,ff4d7a,ffd0dc;glow:d88a20,ffd24a,fff3c0',
    'vex-field': 'paint:6a0a14,e63946,ff8a8a;glow:2a5a6a,a8dadc,e8fbff;metal:2b2d42,5a6070,8d99ae,c5cedd,e0e6f0;stone:1a1a22',
    'zara-cards': 'paper:fff3c4,f8f4e8,ffffff;lacquer:3a0a14,7a0a1a,b01a2a,e63946;gold:8a6410,d4a017,ffd166;lacquer:1a1a1a;glow:ff7a1a,ffd04a,4aa8d8,bfefff',
    'maren-tide': 'water:0e4a54,13606a,2a9d8f,4fd1c5,9ef0e4,e8fffa', 'yara-lamp': 'wood:8a5a2a,b07a3a;cloth:6b7a3a,a8b860;metal:c8ccd8;glow:c08a10,ffd60a,fff3b0', 'slick-ooze': 'slime:1b4332,2d6a4f,52b788,74c69d,b7e4c7,d8f3dc'
  };
  PM.TABLE = TABLE;

  // ================= the grain: (u along the thing, v across it, sd, f slow time, k 0 top -> 1 bottom of the area, n its height) -> steps of tone =================
  const st = (v, sd) => h2(floor(v), sd) - 0.5;
  const cell = (u, v, c, sd, o) => { const gx = floor(u / c), gy = floor(v / c); let b1 = 99, b2 = 99, r = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const p = (gx + a + h2(gx + a + sd, gy + b)) * c, q = (gy + b + h2(gx + a, gy + b + sd + 31)) * c, e = (u - p) * (u - p) + (v - q) * (v - q); if (e < b1) { b2 = b1; b1 = e; r = h2(gx + a + 7, gy + b + sd); } else if (e < b2) b2 = e; } o[0] = sqrt(b2) - sqrt(b1); o[1] = r; return o; };
  const co = [0, 0], band = (u, v, p, w) => { const q = (u * 0.42 + v) / p, f = q - floor(q); return f < w ? 1 : 0; };
  const KIND = PM.KIND = {
    metal: (u, v, sd) => st(v, sd) * 1.5 + band(u, v, 26, 0.12) * 1.6 + (h2(floor(u / 2), floor(v / 2) + sd) > 0.965 ? -1.4 : 0),
    bronze: (u, v, sd) => (vn(u / 6 + sd, v / 6) - 0.5) * 2.4 + band(u, v, 34, 0.08) * 1.3 + (h2(floor(u / 2), floor(v / 2) + sd) > 0.95 ? -1.4 : 0),
    gold: (u, v, sd) => (vn(u / 4 + sd, v / 4) - 0.5) * 1.5 + band(u, v, 22, 0.13) * 1.5,
    rust: (u, v, sd) => (vn(u / 2.6 + sd, v / 2.6) - 0.5) * 3.4 + (h2(floor(u), floor(v) + sd) > 0.9 ? 1.2 : 0),
    paint: (u, v, sd) => band(u, v, 30, 0.1) * 1.5 + (vn(u / 3 + sd, v / 3) > 0.83 ? -1.6 : 0) + (h2(floor(u), floor(v) + sd) - 0.5) * 0.5,   // lacquered sheet metal, chipped
    stone: (u, v, sd) => { cell(u, v, 6.5, sd, co); return co[0] < 0.75 ? -1.9 : (co[1] - 0.45) * 2.4 + (h2(floor(u), floor(v) + sd) > 0.9 ? -1 : 0); },
    wood: (u, v, sd) => st(v * 0.9 + sin(u * 0.16 + sd) * 1.3 + vn(u / 14, v / 4) * 2, sd) * 2.8 + (h2(floor(u / 9), floor(v)) > 0.95 ? -1.5 : 0),
    bone: (u, v, sd) => (vn(u / 3 + sd, v / 3) - 0.5) * 1.8 + (h2(floor(u), floor(v) + sd) > 0.95 ? -1.7 : 0),
    cloth: (u, v, sd) => sin(v * 0.75 + sin(u * 0.13 + sd) * 1.6) * 1.05 + (h2(floor(u), floor(v)) - 0.5) * 0.6,
    canvas: (u, v, sd) => (((floor(u) + floor(v)) & 1) ? 0.28 : -0.28) + (vn(u / 9 + sd, v / 9) - 0.5) * 2.2,
    rope: (u, v) => { const q = (u + v * 1.1) / 3.4, f = q - floor(q); return f < 0.3 ? -1.4 : f < 0.62 ? 1.1 : 0; },   // laid strands
    leather: (u, v, sd) => (vn(u / 2.6 + sd, v / 2.6) - 0.5) * 2.3,
    paper: (u, v, sd) => (h2(floor(u), floor(v) + sd) - 0.5) * 0.7 + (vn(u / 11 + sd, v / 11) - 0.5) * 1.3 + (abs(((u + v * 0.6) / 17) % 1) < 0.045 ? -0.8 : 0),
    lacquer: (u, v) => band(u, v, 24, 0.14) * 1.7, china: (u, v, sd) => { cell(u, v, 13, sd, co); return (co[0] < 0.42 ? -1.1 : 0) + band(u, v, 30, 0.1) * 1.2; },
    glass: (u, v, sd, f, k) => (k > 0.72 ? 0.9 : -0.5) + band(u, v, 18, 0.18) * 1.8 + (h2(floor(u / 2), floor(v / 2) + sd) > 0.97 ? 1.6 : 0),
    ice: (u, v, sd) => { cell(u, v * 1.7, 8, sd, co); return co[0] < 0.7 ? 1.2 : (co[1] - 0.5) * 3 + band(u, v, 30, 0.07) * 1.4; },
    crystal: (u, v, sd) => { cell(u * 0.8, v * 1.3, 10, sd, co); return co[0] < 0.6 ? 1.3 : (co[1] - 0.5) * 3.4; },
    gem: (u, v, sd) => { cell(u, v, 7, sd, co); return (co[1] - 0.5) * 2 + (co[0] < 0.5 ? 0.8 : 0); },
    fur: (u, v, sd) => { const s = floor(v + sin(u * 0.2) * 0.8), q = h2(s, floor((u + h2(s, sd) * 14) / 4.6) + sd) - 0.5; return q * 3; },
    plume: (u, v, sd) => { const q = (u + abs(v) * 1.1) / 2.4, f = q - floor(q); return (f < 0.34 ? -1.1 : 0.35) + (h2(floor(q), sd + (v > 0 ? 1 : 0)) - 0.5) * 1.1; },   // barbs
    petal: (u, v, sd) => sin(u * 0.7 + abs(v) * 0.5 + sd) * 0.5 + (vn(u / 4 + sd, v / 4) - 0.5) * 1.3, leaf: (u, v, sd) => { const q = (u + abs(v)) / 4.2, f = q - floor(q); return (f < 0.24 ? -1.3 : 0.2) + (abs(v) < 0.7 ? 0.9 : 0); },
    slime: (u, v, sd, f, k, n) => (n > 7 && k > 0.1 && k < 0.34 && vn(u / 5 + sd, v / 9) > 0.55 ? 1.9 : 0) + (vn(u / 6, v / 6 + f * 0.2) - 0.5) * 1.2, honey: (u, v, sd, f, k, n) => (n > 6 && k > 0.1 && k < 0.3 ? 1.1 : k > 0.7 ? 0.5 : -0.3) + (vn(u / 5 + sd, v / 3) - 0.5) * 1.2,
    blood: (u, v, sd, f, k, n) => (n > 5 && k > 0.12 && k < 0.36 && vn(u / 6 + sd, v / 6) > 0.42 ? 1.8 : 0) + (vn(u / 5, v / 5 + sd) - 0.5) * 1.1,
    water: (u, v, sd, f) => (abs(sin(u * 0.32 + vn(u / 8, v / 5 + f * 0.6) * 5)) < 0.2 ? 1.3 : 0) + (vn(u / 7 + sd, v / 4 - f) - 0.5) * 1.4,
    glow: (u, v, sd, f, k, n) => (n > 4 ? (0.5 - abs(k - 0.5)) * 3.2 - 0.75 : 0.3) + (vn(u / 3.4 + sd, v / 3.4 - f * 2) - 0.5) * 1.7,
    smoke: (u, v, sd, f) => (vn(u / 4.6 + sd, v / 4.6 - f * 0.6) - 0.5) * 3, wind: (u, v, sd, f) => sin(v * 1.2 + u * 0.1 - f * 2) * 1.1,
    planet: (u, v, sd) => (vn(u / 15 + sd, v / 2.6) - 0.5) * 2.8 + (cell(u, v, 9, sd, co)[1] > 0.86 && co[0] > 2 ? -1.3 : 0),
    sand: (u, v, sd) => { const r = h2(floor(u), floor(v) + sd); return r > 0.86 ? 1.4 : r < 0.16 ? -1.4 : sin(v * 0.9 + sin(u * 0.12) * 2) * 0.55; },
    scale: (u, v, sd) => { const a = v / 3, r = floor(a), b = u / 4 + (r & 1) * 0.5, x = b - floor(b) - 0.5, y = a - r, e = x * x * 4 + (1 - y) * (1 - y); return e > 1.02 ? -1.5 : y < 0.4 ? 0.9 : 0; },
    skin: (u, v, sd, f, k, n) => (n > 6 && k > 0.08 && k < 0.26 ? 1 : 0) + (vn(u / 4 + sd, v / 4) - 0.5) * 0.9
  };
  const SOFT = { glow: 1, smoke: 1, wind: 1, water: 1 };   // no lit rim, no shaded underside

  // ================= five tones of a colour: cool and deep below, warm and pale above =================
  const hsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const a = max(r, g, b), i = min(r, g, b), l = (a + i) / 2, d = a - i; if (!d) return [0, 0, l]; const s = d / (1 - abs(2 * l - 1)), h = a === r ? ((g - b) / d) % 6 : a === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(h * 60 + 360) % 360, s, l]; };
  const rgb = (h, s, l) => { h = ((h % 360) + 360) % 360; const c = (1 - abs(2 * l - 1)) * s, x = c * (1 - abs((h / 60) % 2 - 1)), m = l - c / 2, q = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]; return (255 << 24 | Math.round((q[2] + m) * 255) << 16 | Math.round((q[1] + m) * 255) << 8 | Math.round((q[0] + m) * 255)) >>> 0; };
  const to = (h, t, k) => { const d = ((t - h + 540) % 360) - 180; return h + (abs(d) < k ? d : Math.sign(d) * k); };
  function tones(r, g, b) {
    const [h, s, l] = hsl(r, g, b), o = new Uint32Array(5), w = l > 0.9 ? 0.09 : 0.13;
    o[0] = rgb(to(h, 262, 12), s < 0.08 ? s : min(1, s * 1.08), l * 0.58); o[1] = rgb(to(h, 262, 6), s, l > 0.9 ? l - 0.12 : l * 0.79); o[2] = (255 << 24 | b << 16 | g << 8 | r) >>> 0;
    o[3] = rgb(s < 0.08 ? h : to(h, 52, 6), s, min(0.985, l + w * 0.85 + (1 - l) * 0.05)); o[4] = rgb(s < 0.08 ? h : to(h, 52, 11), s, min(1, l + w * 1.7 + (1 - l) * 0.14)); return o;
  }

  // ================= a file's colours, ready to use =================
  const hex = h => { const n = parseInt(h.slice(-6), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  function family(file) {   // colour -> { fam, kind }
    const M = new Map(); let fam = 0; for (const part of TABLE[file].split(';')) { const i = part.indexOf(':'), kind = part.slice(0, i); fam++; for (const c of part.slice(i + 1).split(',')) if (!M.has(c)) M.set(c, { fam, fn: KIND[kind], soft: !!SOFT[kind], kind }); } return M;
  }
  const PALS = new Map();
  function palette(file, FM, list) {
    const key = file + list.join(); let p = PALS.get(key); if (p) return p; const n = list.length;
    p = { rgb: list.map(hex), n, fam: new Uint8Array(n), fn: [], soft: [], t: [], lut: new Int8Array(32768).fill(-1), seed: 0 };
    for (let i = 0; i < n; i++) { const f = FM.get(list[i].slice(-6).toLowerCase()), c = p.rgb[i]; p.fam[i] = f ? f.fam : 0; p.fn.push(f ? f.fn : null); p.soft.push(f ? f.soft : false); p.t.push(tones(c[0], c[1], c[2])); }
    PALS.set(key, p); return p;
  }
  const near = (p, r, g, b) => { const k = (r >> 3) << 10 | (g >> 3) << 5 | b >> 3; let i = p.lut[k]; if (i >= 0) return i; let bd = 1e9; i = 0; for (let q = 0; q < p.n; q++) { const c = p.rgb[q], x = c[0] - r, y = c[1] - g, z = c[2] - b, d = x * x * 0.3 + y * y * 0.59 + z * z * 0.11; if (d < bd) { bd = d; i = q; } } p.lut[k] = i; return i; };

  // ================= the sprite itself: as SW.pix.sprite, with a surface =================
  const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
  let ID = new Uint8Array(0), LIN = 0; const FN = 14, S0 = new Float64Array(FN * 6), CC = new Float64Array(FN * 4);
  function sprite(file, FM, ctx, x, y, w, h, draw, o) {
    o = o || {}; if (!PM.on || o.mono || !o.pal || o.tex === false) return PX.sprite(ctx, x, y, w, h, draw, o);
    w = max(2, Math.ceil(w)); h = max(2, Math.ceil(h)); if (cv.width < w) cv.width = w; if (cv.height < h) cv.height = h;
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over'; cx.clearRect(0, 0, w, h);
    const ox = Math.round(x) - floor(w / 2), oy = Math.round(y) - floor(h / 2); cx.save(); cx.translate(x - ox, y - oy); draw(cx); cx.restore();
    const img = cx.getImageData(0, 0, w, h), d = img.data, d32 = new Uint32Array(d.buffer), P = palette(file, FM, o.pal), N = w * h; if (ID.length < N) ID = new Uint8Array(N + 4096);
    // which colour each pixel is (0 empty, else 1 + its place in the palette)
    let X0 = w, X1 = -1, Y0 = h, Y1 = -1;
    for (let j = 0, yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++, j++) { const i = j << 2; if (d[i + 3] < 128) { ID[j] = 0; d32[j] = 0; continue; } ID[j] = 1 + near(P, d[i], d[i + 1], d[i + 2]); if (xx < X0) X0 = xx; if (xx > X1) X1 = xx; if (yy < Y0) Y0 = yy; Y1 = yy; }
    if (X1 < 0) return;
    if (o.clean !== false && o.keepThin !== true) { for (let yy = Y0; yy <= Y1; yy++) for (let xx = X0; xx <= X1; xx++) { const j = yy * w + xx; if (!ID[j]) continue; const n = (xx > 0 && ID[j - 1] ? 1 : 0) + (xx < w - 1 && ID[j + 1] ? 1 : 0) + (yy > 0 && ID[j - w] ? 1 : 0) + (yy < h - 1 && ID[j + w] ? 1 : 0); if (n <= 1) d32[j] = 1; } for (let yy = Y0; yy <= Y1; yy++) for (let xx = X0; xx <= X1; xx++) { const j = yy * w + xx; if (ID[j] && d32[j] === 1) { ID[j] = 0; d32[j] = 0; } } }
    // the middle and the long axis of each material
    S0.fill(0); const fam = P.fam;
    for (let yy = Y0; yy <= Y1; yy++) for (let xx = X0; xx <= X1; xx++) { const q = ID[yy * w + xx]; if (!q) continue; const f = fam[q - 1]; if (!f || f >= FN) continue; const k = f * 6; S0[k]++; S0[k + 1] += xx; S0[k + 2] += yy; S0[k + 3] += xx * xx; S0[k + 4] += yy * yy; S0[k + 5] += xx * yy; }
    for (let f = 1; f < FN; f++) { const k = f * 6, n = S0[k]; if (!n) continue; const mx = S0[k + 1] / n, my = S0[k + 2] / n, a = S0[k + 3] / n - mx * mx, b = S0[k + 4] / n - my * my, c = S0[k + 5] / n - mx * my, an = sqrt((a - b) * (a - b) + 4 * c * c) / (a + b + 1e-6), t = an > 0.3 ? 0.5 * Math.atan2(2 * c, a - b) : 0; CC[f * 4] = mx; CC[f * 4 + 1] = my; CC[f * 4 + 2] = cos(t); CC[f * 4 + 3] = sin(t); }
    const sz = min(X1 - X0, Y1 - Y0), small = sz < 7 ? 0.4 : sz < 18 ? 0.4 + (sz - 7) * 0.055 : 1, time = (SW.frame >> 2) * 0.25;
    // column by column: every stretch of one material is lit from above
    for (let xx = X0; xx <= X1; xx++) for (let yy = Y0; yy <= Y1;) {
      let j = yy * w + xx; const q = ID[j]; if (!q) { yy++; continue; } const f = fam[q - 1]; let e = yy + 1; if (f) while (e <= Y1 && ID[e * w + xx] && fam[ID[e * w + xx] - 1] === f) e++;
      if (!f) { d32[j] = P.t[q - 1][2]; yy = e; continue; }
      const n = e - yy, c = f * 4, mx = CC[c], my = CC[c + 1], ca = CC[c + 2], sa = CC[c + 3], soft = P.soft[q - 1], fn = P.fn[q - 1], sd = f * 17;
      for (let i = 0; i < n; i++, j += w) {
        const px = xx - mx, py = yy + i - my, u = px * ca + py * sa, v = py * ca - px * sa, k = n > 1 ? i / (n - 1) : 0.5; let t = fn(u, v, sd, time, k, n) * small;
        if (!soft && n > 3) { if (i === 0) t += 1.2; else if (i === n - 1) t -= 1.2; else if (n > 8) { if (k < 0.2) t += 0.45; else if (k > 0.72) t -= 0.6; } }
        const s = t < -1.3 ? 0 : t < -0.5 ? 1 : t < 0.5 ? 2 : t < 1.3 ? 3 : 4; d32[j] = P.t[ID[j] - 1][s];
      }
      yy = e;
    }
    if (o.outline !== false) {
      const q = hex(o.outline || o.pal[0]), oc = (255 << 24 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0, a = max(0, X0 - 1), b = min(w - 1, X1 + 1), e = max(0, Y0 - 1), g = min(h - 1, Y1 + 1);
      for (let yy = e; yy <= g; yy++) for (let xx = a; xx <= b; xx++) { const j = yy * w + xx; if (ID[j]) continue; if ((xx > 0 && ID[j - 1]) || (xx < w - 1 && ID[j + 1]) || (yy > 0 && ID[j - w]) || (yy < h - 1 && ID[j + w])) d32[j] = oc; }
    }
    cx.putImageData(img, 0, 0); ctx.save(); if (o.alpha !== undefined) ctx.globalAlpha *= max(0, min(1, o.alpha)); ctx.imageSmoothingEnabled = false; ctx.drawImage(cv, 0, 0, w, h, ox, oy, w, h); ctx.restore();
  }

  // ================= each file gets the one that knows its colours =================
  const MINE = {};
  Object.defineProperty(SW, 'pix', { configurable: true, get() {
    const s = document.currentScript, m = s && s.src && s.src.match(/([\w-]+)\.js(?:\?|$)/), f = m && m[1]; if (!f || !TABLE[f]) return PX;
    if (!MINE[f]) { const FM = family(f); MINE[f] = Object.assign({}, PX, { sprite: (ctx, x, y, w, h, draw, o) => sprite(f, FM, ctx, x, y, w, h, draw, o) }); } return MINE[f];
  }, set(v) { Object.assign(PX, v); } });
})();
