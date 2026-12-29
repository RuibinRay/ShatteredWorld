// node script.mjs <rounds per style> <seed> [style,...] [lv]: Legend against simple human-like habits, not bots: how often it wins, how fast, how long nothing happens
import { run } from './client.mjs';
const N = +process.argv[2] || 128, seed0 = +process.argv[3] || 5, styles = (process.argv[4] || 'still,guard,guardhit,mash,zone,jumpy,runaway,charger').split(','), t0 = Date.now();
const code = `const LG=SW.legend,I=SW.input;if(!window.__sc){window.__sc=1;const _t=LG.think;LG.think=function(f,o,k){const S=window.__SC;if(S&&f.i===S.side){for(const a in k)delete k[a];const g=f.scr&&f.scr.p===f.p?f.scr:(f.scr={p:f.p,t:0,n:0});g.t++;S.fn(f,o,k,g);return;}const r=_t.apply(this,arguments);if(S){const h=o.state.hp;if(S.hp!==undefined&&h<S.hp-0.5){S.gap=Math.max(S.gap,V.t-S.last);S.last=V.t;}S.hp=h;}return r;};}
const near=(f,o)=>Math.abs(o.p.x-f.p.x),to=(f,o)=>o.p.x>f.p.x?'right':'left',from=(f,o)=>o.p.x>f.p.x?'left':'right';
const ST={still(){},guard(f,o,k){k.down=true;},
guardhit(f,o,k,g){const b=['attack','cast','airatk'].includes(o.p.state)||near(f,o)>60;if(near(f,o)<44&&['attack','cast','airatk'].includes(o.p.state)&&o.p.st>12&&g.t%3===0)k.attack=true;else k.down=true;},
mash(f,o,k,g){if(near(f,o)>30)k[to(f,o)]=true;if(near(f,o)<60&&g.t%7<2)k.attack=true;if(f.state.energy>=60&&g.t%40===0)k[Math.random()<0.5?'skill':'special']=true;if(near(f,o)<50&&g.t%130===0){k.attack=true;k.dash=true;}},
zone(f,o,k,g){const d=near(f,o);if(d<120)k[from(f,o)]=true;if(g.t%30===0)k[['skill','special','skill'][g.n++%3]]=true;else if(d>150&&f.state.energy<60){k.attack=true;k.jump=true;delete k[from(f,o)];}if(d<60&&g.t%50<2)k.dash=true;},
jumpy(f,o,k,g){if(near(f,o)>26)k[to(f,o)]=true;if(g.t%24<9)k.jump=true;if(g.t%24>11&&g.t%6<2)k.attack=true;},
runaway(f,o,k,g){k[from(f,o)]=true;if(g.t%45<8)k.jump=true;if(near(f,o)<70&&g.t%28<2)k.dash=true;},
charger(f,o,k,g){if(near(f,o)>70){k.attack=true;k.jump=true;}else if(f.state.energy>=SW.game.enMax())Object.assign(k,{up:true,special:g.t%8<3});else k.down=true;}};
let w=0,n=0,sec=0,hp=0,gap=0,big=0,opp=0;for(const [h,q,side,s] of arg.list){FW.seed(s);window.__SC={side:1-side,fn:ST[arg.st],gap:0,last:0};const r=side?HT.round(q,h,4,4,5400):HT.round(h,q,4,4,5400);if(!r)continue;const S=window.__SC;S.gap=Math.max(S.gap,r.n-S.last);n++;w+=r.w===side?1:r.w===-1?0.5:0;sec+=r.n/60;hp+=Math.max(0,r.hp[side]);opp+=Math.max(0,r.hp[1-side]);gap+=S.gap/60;if(S.gap>600)big++;}window.__SC=null;return {st:arg.st,w,n,sec,hp,gap,big,opp,e:HT.errs.splice(0).slice(0,1)};`;
const heroes = (await run('return SW.data.heroOrder.filter(h=>SW.data.heroes[h]&&h!=="itsuki2")', [0]))[0]; let s = seed0 * 7919 + 11; const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
const all = []; for (let i = 0; i < N; i++) { const h = heroes[i % 64]; let q; do q = heroes[rnd() * 64 | 0]; while (q === h); all.push([h, q, i / 64 & 1, (rnd() * 4e9) >>> 0]); }
const jobs = []; for (let i = 0; i < N; i += 16) styles.forEach(st => jobs.push({ st, list: all.slice(i, i + 16) }));
const R = {}, errs = []; for (const r of await run(code, jobs)) { if (!r || r.err) { errs.push(r && r.err); continue; } errs.push(...r.e); const a = R[r.st] || (R[r.st] = { w: 0, n: 0, sec: 0, hp: 0, gap: 0, big: 0, opp: 0 }); for (const k in a) a[k] += r[k]; }
for (const st of styles) { const a = R[st]; if (a) console.log(`${st.padEnd(9)} won ${(100 * a.w / a.n).toFixed(0)}%  round ${(a.sec / a.n).toFixed(1)}s  own health left ${(100 * a.hp / a.n).toFixed(0)}%  other's ${(100 * a.opp / a.n).toFixed(0)}%  longest wait between hits ${(a.gap / a.n).toFixed(1)}s, over 10 s in ${a.big} of ${a.n}`); }
console.log(`${((Date.now() - t0) / 1000).toFixed(0)}s, errors ${errs.filter(Boolean).length} ${errs.filter(Boolean).slice(0, 2).join(' | ')}`);
