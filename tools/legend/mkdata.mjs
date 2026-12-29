// builds js/legend-data.js. hit = the fixed moments each skill lands on; soon = the first and last moment it can land, by distance
// (both from live fights); the rest = what each choice paid in the training rounds.
// A record that is there for a few heroes only (extra rounds for the weakest) is marked own: it does not move what the others are
// pulled towards. rich: heroes who live off their ultimate, with how many times more a point of energy is worth to them, and a
// point of the awakening bar with it; as a pair ([2,1]) the two apart.
//   node mkdata.mjs <hits,...> <rec[:weight[:own]],...|-> [{"we":0.05,"ww":0.11,"K":14,"rich":{"lin":2}}] [out.js]
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../js/legend-data.js');
const pct = (a, p) => a[Math.min(a.length - 1, Math.max(0, Math.round((a.length - 1) * p)))], load = f => JSON.parse(fs.readFileSync(f));
export function hitTables(files) {
  const H = {}; for (const f of files) { const J = load(f); for (const k in J) (H[k] = H[k] || []).push(...J[k]); }
  const T = {}, S = {};
  for (const k in H) {
    const [h, t] = k.split('|');
    const so = []; for (const [lo, hi] of [[0, 40], [40, 80], [80, 140], [140, 999]]) { const a = H[k].filter(x => x[1] >= lo && x[1] < hi).map(x => x[0]).sort((a, b) => a - b); if (a.length < 6) so.push(-1, -1); else so.push(pct(a, 0.05), pct(a, 0.95)); } if (so.some(v => v >= 0)) (S[h] = S[h] || {})[t] = so;
    const L = H[k].filter(x => x[0] <= 130).sort((a, b) => a[0] - b[0]); if (L.length < 12) continue;
    const W = []; let cur = [L[0]]; for (let i = 1; i < L.length; i++) { if (L[i][0] - L[i - 1][0] > 3) { W.push(cur); cur = []; } cur.push(L[i]); } W.push(cur);
    const out = [];
    for (const w of W) {
      if (w.length < Math.max(3, L.length * 0.035)) continue;
      const a0 = pct(w.map(x => x[0]), 0.03), a1 = pct(w.map(x => x[0]), 0.97), d = w.map(x => x[1]).sort((a, b) => a - b), n = w.length;
      const ma = w.reduce((s, x) => s + x[0], 0) / n, md = w.reduce((s, x) => s + x[1], 0) / n; let cov = 0, va = 0, vd = 0; w.forEach(x => { cov += (x[0] - ma) * (x[1] - md); va += (x[0] - ma) ** 2; vd += (x[1] - md) ** 2; });
      const r = va && vd ? cov / Math.sqrt(va * vd) : 0; if (a1 - a0 > 16 || (r > 0.75 && a1 - a0 > 7)) continue;
      out.push([a0, a1, Math.min(400, pct(d, 0.95) + 8), Math.round(100 * w.reduce((s, x) => s + x[2], 0) / n) >= 93 ? 1 : 0]);
    }
    if (out.length) (T[h] = T[h] || {})[t] = out;
  }
  return { hit: T, soon: S };
}
const genD = key => key.replace(/^([bst])[UuIiO_]/, '$1*'), sk = a => (a >= '0' && a <= '4' ? 'skill' : a), r1 = v => +v.toFixed(1);
export function paid(files, o = {}) {
  const we = o.we ?? 0.05, ww = o.ww ?? 0.11, K = o.K ?? 14, K2 = o.K2 ?? 25, R = {}, RC = {};
  const sum = (T, J, w) => { for (const k in J) { const a = T[k] || (T[k] = [0, 0, 0, 0]); for (let i = 0; i < 4; i++) a[i] += J[k][i] * +w; } };
  for (const fw of files) { const [f, w = 1, own] = fw.split(':'), J = load(f); sum(R, J, w); if (!own) sum(RC, J, w); }
  const rich = o.rich || {}, ONE = [1, 1], of = h => (Array.isArray(rich[h]) ? rich[h] : [rich[h] || 1, rich[h] || 1]), en = r => we * r[2], pw = r => ww * r[3], val = (r, x = ONE) => r[1] + x[0] * en(r) + x[1] * pw(r);   // summed worth of the choice: health, energy, power-up
  const crowd = {}, own = {}, add = (m, id, n, s, t = 0, u = 0) => { const e = m[id] || (m[id] = [0, 0, 0, 0]); e[0] += n; e[1] += s; e[2] += t; e[3] += u; }, avg = (c, x = ONE) => (c[1] + x[0] * c[2] + x[1] * c[3]) / c[0];
  const parts = k => { const i = k.indexOf('|'), j = k.lastIndexOf('|'), kind = k.slice(0, i), mid = k.slice(i + 1, j), a = k.slice(j + 1), b = mid.indexOf('|'); return [kind, b < 0 ? '' : mid.slice(0, b), b < 0 ? mid : mid.slice(b + 1), a]; };
  const cid = (kind, key, a) => kind + '|' + (kind === 'D' ? genD(key) + '|' + a : key + '|' + (kind === 'K' ? 'k' : kind === 'C' ? '*' : sk(a)));
  const oid = (kind, h, key, a) => kind + '|' + h + '|' + (kind === 'D' ? key.slice(0, -1) + '|' : '') + a;   // this hero with this choice, at any distance
  for (const k in RC) { const [kind, h, key, a] = parts(k); add(crowd, cid(kind, key, a), RC[k][0], RC[k][1], en(RC[k]), pw(RC[k])); }
  for (const k in R) { const [kind, h, key, a] = parts(k), id = cid(kind, key, a); if (!crowd[id]) add(crowd, id, R[k][0], R[k][1], en(R[k]), pw(R[k])); }
  for (const k in R) { const [kind, h, key, a] = parts(k), c = crowd[cid(kind, key, a)]; add(own, oid(kind, h, key, a), R[k][0], val(R[k], of(h)) - R[k][0] * avg(c, of(h))); }
  const D = { def: {}, neu: {}, open: {}, cnt: {}, cmb: {}, hurt: {}, air: {}, far: {}, ring: {} }, put = (T, h, key, a, v) => { ((T[h] = T[h] || {})[key] = T[h][key] || {})[a] = r1(v); };
  const hm = {}, KC = o.KC ?? 10; for (const k in R) { const [kind, h, key] = parts(k); if (kind === 'C') add(hm, h + '|' + key, R[k][0], R[k][1]); }   // a hero's combos on average: what a rarely tried one is pulled towards
  for (const id in hm) { const [h, key] = id.split('|'); if (hm[id][0] >= 12) put(D.cmb, h, key, '*', hm[id][1] / hm[id][0] * 4.6); }
  for (const k in R) {
    const [kind, h, key, a] = parts(k), r = R[k], n = r[0], c = crowd[cid(kind, key, a)], e = own[oid(kind, h, key, a)], prior = avg(c, of(h)) + e[1] / (e[0] + K2), v = (val(r, of(h)) + K * prior) / (n + K);
    if (kind === 'D') put(D.def, h, key, a, v); else if (kind === 'N') put(D.neu, h, key, a, v); else if (kind === 'K') put(D.cnt, h, key, a, v);
    else if (kind === 'O') (D.open[h] = D.open[h] || {})[a] = r1(v);
    else if (kind === 'C') { const m = hm[h + '|' + key]; if (n >= 3) put(D.cmb, h, key, a, (r[1] + KC * m[1] / m[0]) / (n + KC) * 4.6); }   // a combo: damage only, its cost is weighed when it is chosen
    else if (kind === 'far' || kind === 'ring') (D[kind][h + '|' + key] = D[kind][h + '|' + key] || {})[a] = r1(v);
    else if (kind === 'hurt' || kind === 'air') { const q = RC[k]; if (q && q[0] >= 12) (D[kind][key] = D[kind][key] || {})[a] = r1(val(q) / q[0]); }   // (for everyone, so not from the extra rounds of a few)
  }
  const star = D.def['*'] = {}; for (const id in crowd) { if (id[0] !== 'D' || crowd[id][0] < 25) continue; const [, key, a] = id.split('|'); (star[key] = star[key] || {})[a] = r1(avg(crowd[id])); }
  return D;
}
export function save(d, out = OUT) { fs.writeFileSync(out, "'use strict';\n// Shattered Worlds — what the LEGEND bot has learned (js/legend.js reads it). Made by the training rounds, not by hand.\nwindow.SW.legendData = " + JSON.stringify(d) + ';\n'); console.log(path.basename(out) + ' ' + Math.round(fs.statSync(out).size / 1024) + ' KB'); }
if (process.argv[1].endsWith('mkdata.mjs')) { const rf = process.argv[3] && process.argv[3] !== '-' ? process.argv[3].split(',') : []; save(Object.assign(hitTables(process.argv[2].split(',')), rf.length ? paid(rf, process.argv[4] ? JSON.parse(process.argv[4]) : {}) : {}), process.argv[5]); }
