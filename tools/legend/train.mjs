// node train.mjs <rounds> <eps> <seed> <out.json> [hero,hero,...|-] ['js run before each job']: Legend heroes explore against Nightmare; what each choice
// was worth is summed up. 'SW.hardcore.opt.mirrorShow=false' makes Nightmare as strong as it is against a player
import { run } from './client.mjs'; import fs from 'node:fs';
const rounds = +process.argv[2], eps = +process.argv[3], seed0 = +process.argv[4], out = process.argv[5], only = process.argv[6] && process.argv[6] !== '-' ? process.argv[6].split(',') : null, pre = process.argv[7] || '';
const code = `if(arg.pre)(new Function('SW','V','HT',arg.pre))(SW,V,HT);const LG=SW.legend;LG.eps=arg.eps;LG.rec={};let w=0,n=0;for(const [h,q,side,s] of arg.list){FW.seed(s);const r=side?HT.round(q,h,3,4,5400):HT.round(h,q,4,3,5400);if(!r)continue;const f=V.f[side],o=V.f[1-side];if(f.lg)LG.settle(f,o,true);n++;w+=r.w===-1?0.5:r.w===side?1:0;}const rec=LG.rec;LG.rec=null;LG.eps=0;for(const k in rec)rec[k]=rec[k].map(x=>+x.toFixed(1));return {rec,w,n,e:HT.errs.splice(0).slice(0,2)};`;
const heroes = (await run('return SW.data.heroOrder.filter(h=>SW.data.heroes[h]&&h!=="itsuki2")', [0]))[0], H = only || heroes, t0 = Date.now();
let s = seed0 * 1000003; const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
const all = []; for (let i = 0; i < rounds; i++) { const h = H[i % H.length]; let q; do q = heroes[rnd() * heroes.length | 0]; while (q === h); all.push([h, q, i / H.length & 1, (rnd() * 4e9) >>> 0]); }
const jobs = []; for (let i = 0; i < all.length; i += 16) jobs.push({ eps, pre, list: all.slice(i, i + 16) });
const res = await run(code, jobs), REC = {}; let w = 0, n = 0; const errs = [];
for (const r of res) { if (!r || r.err) { errs.push(r && r.err); continue; } w += r.w; n += r.n; errs.push(...r.e); for (const k in r.rec) { const a = REC[k] || (REC[k] = [0, 0, 0, 0, 0]); r.rec[k].forEach((v, i) => (a[i] += v)); } }
fs.writeFileSync(out, JSON.stringify(REC)); console.log(`${out}: ${n} rounds, exploring it won ${(100 * w / n).toFixed(1)}%, ${Object.keys(REC).length} cells, ${((Date.now() - t0) / 1000).toFixed(0)}s, errs ${errs.filter(Boolean).length} ${errs.filter(Boolean).slice(0, 2).join(' | ')}`);
