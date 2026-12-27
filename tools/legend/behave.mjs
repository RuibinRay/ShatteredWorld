// what Legend is SEEN to do, read off the fighters themselves and not from its own notes: first move of the round, dodges and blocks
import { run } from './client.mjs';
const code = `const LG=SW.legend;if(!window.__bh){window.__bh=1;const _t=LG.think;LG.think=function(f,o,k){const M=window.__BH;if(M&&f.p&&o.p){const g=f.bh&&f.bh.p===f.p?f.bh:(f.bh={p:f.p,s:'idle',first:null,of:null});const s=f.p.state,q=o.p.state;
const ch=(st,prev)=>st!==prev;const act=x=>x==='guard'?'block':x==='dash'?'dash':x==='slip'?'slip':(x==='jump')?'jump':['attack','airatk','cast','rush','throw','ult','wave'].includes(x)?'attack':null;
if(ch(s,g.s)){const a=act(s);if(a){M.did[a]=(M.did[a]||0)+1;if(!g.first&&a!=='jump'){g.first=a;g.ft=V.t;M.first[a]=(M.first[a]||0)+1;M.ft+=V.t;M.fn++;}
if(!g.hit1&&a==='attack'){g.hit1=1;M.at+=V.t;M.an++;if(!g.oh)M.before++;}}}
if(!g.oh&&['attack','airatk','cast','rush','throw','wave'].includes(q))g.oh=V.t;
g.s=s;}return _t.apply(this,arguments);};}
const M=window.__BH={first:{},did:{},ft:0,fn:0,at:0,an:0,before:0,n:0};for(const [h,q,side,s] of arg){FW.seed(s);const r=side?HT.round(q,h,3,4,5400):HT.round(h,q,4,3,5400);if(r)M.n++;}window.__BH=null;return M;`;
const heroes = (await run('return SW.data.heroOrder.filter(h=>SW.data.heroes[h]&&h!=="itsuki2")', [0]))[0]; let s = +process.argv[2] || 3; const N = +process.argv[3] || 640, rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
const all = []; for (let i = 0; i < N; i++) { const h = heroes[i % 64]; let q; do q = heroes[rnd() * 64 | 0]; while (q === h); all.push([h, q, i / 64 & 1, (rnd() * 4e9) >>> 0]); }
const jobs = []; for (let i = 0; i < all.length; i += 16) jobs.push(all.slice(i, i + 16)); const T = {}, add = (a, b) => { for (const k in b) { if (typeof b[k] === 'object') add(a[k] = a[k] || {}, b[k]); else a[k] = (a[k] || 0) + b[k]; } };
for (const r of await run(code, jobs)) { if (!r || r.err) { console.log(r && r.err); continue; } add(T, r); }
const pc = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${(100 * v / n).toFixed(1)}%`).join('  ');
console.log(`first move of the round (${T.n} rounds): ${pc(T.first, T.n)}; first attack after ${(T.at / T.an).toFixed(0)} frames, before the other one attacked in ${(100 * T.before / T.n).toFixed(0)}% of rounds`);
const d = T.did, dodge = (d.dash || 0) + (d.slip || 0) + (d.jump || 0); console.log(`a round: dash ${(d.dash / T.n).toFixed(1)}, slip ${((d.slip || 0) / T.n).toFixed(1)}, jump ${((d.jump || 0) / T.n).toFixed(1)}, block ${((d.block || 0) / T.n).toFixed(1)}, attack ${(d.attack / T.n).toFixed(1)}  ->  ${(dodge / (d.block || 1)).toFixed(1)} dodges for every block`);
