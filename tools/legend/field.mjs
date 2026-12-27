// node field.mjs <la> <lb> [reps] [heroes,...] [json options]: every hero at level la against the whole roster at level lb, both sides
import { run } from './client.mjs'; import fs from 'node:fs';
const la = +process.argv[2], lb = +process.argv[3], reps = +process.argv[4] || 1, only = process.argv[5] && process.argv[5] !== '-' ? process.argv[5].split(',') : null, opt = process.argv[6] ? JSON.parse(process.argv[6]) : {};
const code = `const out=[];const o=arg.o||{}; if(o.pre) (new Function('SW','V','HT',o.pre))(SW,V,HT); for(const [h,q,side,s] of arg.list){FW.seed(s);const r=side?HT.round(q,h,arg.lb,arg.la,5400):HT.round(h,q,arg.la,arg.lb,5400);if(!r){out.push(null);continue;}const me=side?1:0;const st=(V.f[me]&&V.f[me].lgs)||null;out.push([r.w===-1?0.5:r.w===me?1:0,r.n,+(r.hp[me]-r.hp[1-me]).toFixed(3),st]);} const e=HT.errs.splice(0); return {out,e:e.slice(0,3)};`;
const heroes = (await run('return SW.data.heroOrder.filter(h=>SW.data.heroes[h]&&h!=="itsuki2")', [0]))[0];
const H = only || heroes, t0 = Date.now(), jobs = [], where = [];
let seed = opt.seed || 1; const all = [];
for (const h of H) for (const q of (opt.opps || heroes)) { if (q === h && !opt.self) continue; for (let r = 0; r < reps; r++) for (const side of [0, 1]) all.push([h, q, side, (seed++ * 7919) >>> 0]); }
for (let i = 0; i < all.length; i += 12) { jobs.push({ la, lb, o: opt, list: all.slice(i, i + 12) }); where.push(i); }
const res = await run(code, jobs); const R = {}; let errs = [], secs = 0, frames = 0;
res.forEach((x, j) => { if (!x || x.err) { errs.push(x && x.err); return; } errs = errs.concat(x.e); x.out.forEach((o, k) => { const [h, q] = all[where[j] + k]; if (!o) return; const r = R[h] || (R[h] = { n: 0, w: 0, m: 0, f: 0, bad: {}, st: {} }); r.n++; r.w += o[0]; r.m += o[2]; r.f += o[1]; frames += o[1]; (r.bad[q] = r.bad[q] || []).push(o[0]); if (o[3]) for (const s in o[3]) if (typeof o[3][s] === 'number') r.st[s] = (r.st[s] || 0) + o[3][s]; }); });
const rows = Object.keys(R).map(h => ({ h, win: 100 * R[h].w / R[h].n, m: 100 * R[h].m / R[h].n, sec: R[h].f / R[h].n / 60, n: R[h].n, st: R[h].st, bad: Object.entries(R[h].bad).filter(([, v]) => v.reduce((a, b) => a + b, 0) / v.length < 0.5).map(x => x[0]) })).sort((a, b) => a.win - b.win);
fs.writeFileSync(opt.save || 'last.json', JSON.stringify(rows));
if (!opt.quiet) console.log(rows.map(r => `${r.h} ${r.win.toFixed(0)}`).join('  '));
const avg = rows.reduce((a, r) => a + r.win, 0) / rows.length;
console.log(`avg ${avg.toFixed(1)}  min ${rows[0].win.toFixed(1)} (${rows[0].h})  under70: ${rows.filter(r => r.win < 70).length}/${rows.length}  round ${(rows.reduce((a, r) => a + r.sec, 0) / rows.length).toFixed(1)}s  rounds ${all.length}  took ${((Date.now() - t0) / 1000).toFixed(0)}s  errs ${errs.filter(Boolean).length}`);
if (errs.filter(Boolean).length) console.log([...new Set(errs.filter(Boolean))].slice(0, 4).join('\n'));
const S = {}; rows.forEach(r => { for (const s in r.st) S[s] = (S[s] || 0) + r.st[s]; }); if (Object.keys(S).length) console.log(Object.entries(S).map(([k, v]) => k + ' ' + (v / all.length).toFixed(2)).join('  '));
