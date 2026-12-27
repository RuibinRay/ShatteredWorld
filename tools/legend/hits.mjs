// node hits.mjs <rounds> <out.json>: every hit that lands in live fights, by hero, skill, and frames since the skill started
import { run } from './client.mjs'; import fs from 'node:fs';
const rounds = +process.argv[2], out = process.argv[3];
const code = `const P=SW.Player.prototype,TK=['U','u','I','i','O'];
if(!window.__hz){window.__hz=1;const _t=P.takeHit;let inZ=0;const zu=SW.Zone.prototype.update;SW.Zone.prototype.update=function(){inZ++;try{return zu.apply(this,arguments);}finally{inZ--;}};
P.takeHit=function(atk,g){const r=_t.apply(this,arguments);const H=window.__H;if(H&&r!=='none'&&V.f&&V.f.length===2&&V.phase==='fight'){const f=V.f.find(x=>x.p===this),a=f&&V.f[1-f.i];if(a){const s=a.p.state,ult=s==='ult',at=s==='attack'||s==='airatk';const sk=a.sk;let key=null,age=0;if(ult){key='X';age=a.p.st;}else if(atk&&atk.energy&&sk){key=TK[sk.n];age=(a.p.t||0)-sk.t0;}
if(key&&age>=0&&age<240){const dx=this.x-a.p.x,fr=Math.sign(dx)===a.p.face||Math.abs(dx)<4?1:0,id=a.hero+'|'+key;const L=H[id]||(H[id]=[]);if(L.length<60)L.push([age,Math.round(Math.abs(dx)),fr,inZ?1:0,atk.unblockable?1:0,Math.round(this.y-a.p.y)]);}}}return r;};}
window.__H={};for(const [h,q,s] of arg){FW.seed(s);HT.round(h,q,3,3,5400);}const H=window.__H;window.__H=null;return H;`;
const heroes = (await run('return SW.data.heroOrder.filter(h=>SW.data.heroes[h]&&h!=="itsuki2")', [0]))[0], t0 = Date.now();
let s = 77; const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
const all = []; for (let i = 0; i < rounds; i++) { const h = heroes[i % heroes.length]; let q; do q = heroes[rnd() * heroes.length | 0]; while (q === h); all.push([h, q, (rnd() * 4e9) >>> 0]); }
const jobs = []; for (let i = 0; i < all.length; i += 16) jobs.push(all.slice(i, i + 16));
const res = await run(code, jobs), H = {}; let bad = 0; for (const r of res) { if (!r || r.err) { bad++; if (r) console.log(r.err); continue; } for (const k in r) (H[k] = H[k] || []).push(...r[k]); }
fs.writeFileSync(out, JSON.stringify(H)); console.log(`${out}: ${Object.keys(H).length} skills, ${Object.values(H).reduce((a, b) => a + b.length, 0)} hits, ${((Date.now() - t0) / 1000).toFixed(0)}s, bad ${bad}`);
