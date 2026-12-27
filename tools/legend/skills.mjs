// node skills.mjs <seed> [rounds]: what both fighters use in a round: skills by kind, throws, meetings of two skills won, combos
import { run } from './client.mjs';
const code = `const LG=SW.legend,CL=SW.clash;if(!window.__sk){window.__sk=1;const _t=LG.think,_m=CL.onMeet;
CL.onMeet=function(x,y,w,how){const M=window.__SK;if(M&&V.f){const a=V.f.filter(f=>f.sk&&f.sk.kind===how);if(a.length===1){const s=a[0].i===M.side?'me':'it';M[s]['meet '+w]=(M[s]['meet '+w]||0)+1;}}return _m&&_m.apply(this,arguments);};
LG.think=function(f,o,k){const M=window.__SK;if(M&&f.p&&o.p&&f.i===M.side){const g=f.sx&&f.sx.p===f.p?f.sx:(f.sx={p:f.p,me:{},it:{}});for(const [s,a,b] of [['me',f,o],['it',o,f]]){const t=g[s],C=M[s],inc=(n,v)=>{C[n]=(C[n]||0)+(v||1);};
if(a.sk&&a.sk!==t.sk){t.sk=a.sk;inc('skill '+a.sk.kind);}if(a.p.state==='throw'&&t.st!=='throw')inc('throw');if(a.p.state==='ult'&&t.st!=='ult')inc('ult');t.st=a.p.state;
const h=b.state.hp;if(t.hp!==undefined&&h<t.hp-0.5){if(b.p.state==='hurt'||b.heldBy||b.p.dead){t.n=(t.n||0)+1;t.d=(t.d||0)+t.hp-h;}}t.hp=h;if(t.n&&b.p.state!=='hurt'&&!b.heldBy){if(t.n>=4)inc('combo of 4 or more');if(t.n>=8)inc('combo of 8 or more');inc('hits in a row, summed',t.n);inc('strings');t.n=0;t.d=0;}}}return _t.apply(this,arguments);};}
const M=window.__SK={me:{},it:{},n:0,side:0};for(const [h,q,side,s] of arg){FW.seed(s);M.side=side;const r=side?HT.round(q,h,3,4,5400):HT.round(h,q,4,3,5400);if(r)M.n++;}window.__SK=null;return {me:M.me,it:M.it,n:M.n,e:HT.errs.splice(0).slice(0,1)};`;
const heroes = (await run('return SW.data.heroOrder.filter(h=>SW.data.heroes[h]&&h!=="itsuki2")', [0]))[0]; let s = (+process.argv[2] || 3) * 7919 + 5; const N = +process.argv[3] || 640, rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
const all = []; for (let i = 0; i < N; i++) { const h = heroes[i % 64]; let q; do q = heroes[rnd() * 64 | 0]; while (q === h); all.push([h, q, i / 64 & 1, (rnd() * 4e9) >>> 0]); }
const jobs = []; for (let i = 0; i < all.length; i += 16) jobs.push(all.slice(i, i + 16)); const T = { me: {}, it: {}, n: 0 }, errs = [];
for (const r of await run(code, jobs)) { if (!r || r.err) { errs.push(r && r.err); continue; } errs.push(...r.e); T.n += r.n; for (const w of ['me', 'it']) for (const k in r[w]) T[w][k] = (T[w][k] || 0) + r[w][k]; }
const keys = [...new Set(Object.keys(T.me).concat(Object.keys(T.it)))].sort(); console.log(`${T.n} rounds, per round:`.padEnd(30) + 'Legend   Nightmare'); for (const k of keys) console.log(k.padEnd(30) + ((T.me[k] || 0) / T.n).toFixed(2).padStart(6) + ((T.it[k] || 0) / T.n).toFixed(2).padStart(11));
console.log('errors', errs.filter(Boolean).length, errs.filter(Boolean).slice(0, 2).join(' | '));
