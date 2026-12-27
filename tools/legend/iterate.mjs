// node iterate.mjs <first pass no.> <rounds> <eps,eps,...> [older records with weights]: train, rebuild js/legend-data.js, reload the
// pages, again. Run it in the folder with the records (p4.json ... and hits1.json, hits2.json from hits.mjs), the farm running.
// JS: run before each job ('SW.hardcore.opt.mirrorShow=false' makes Nightmare as strong as it is against a player). HEROES: only these
// practise, and their extra rounds count for them alone. WEIGHT: of the new records. NAME: what their files begin with. OPT: for mkdata.mjs.
// The shipped tables (DECAY=1, OPT='{"K":30,"rich":{"lin":2}}'): 2,000 rounds a pass against Nightmare as bots meet it (p4 to p17,
// weight 1), 2,200 a pass at its full strength (f1 to f8, weight 2), then 1,500 a pass at full strength for the weakest alone (Hollis,
// Lin, Corvin, Apis, weight 2; the last two passes for Corvin against the softer one). Eps goes from 0.35 down to 0.12
import { spawnSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const first = +process.argv[2], rounds = process.argv[3], eps = process.argv[4].split(','), E = process.env;
let recs = process.argv[5] && process.argv[5] !== '-' ? process.argv[5].split(',').map(x => { const [f, w = 1, own = ''] = x.split(':'); return [f, +w, own]; }) : [];
const HERE = path.dirname(fileURLToPath(import.meta.url)), DECAY = +(E.DECAY || 0.75), OPT = E.OPT || '{}', NAME = E.NAME || 'p', ONLY = E.HEROES || '-', W = +(E.WEIGHT || 1);
const go = a => { const r = spawnSync('node', [path.join(HERE, a[0]), ...a.slice(1)], { encoding: 'utf8', env: E }); process.stdout.write(r.stdout + (r.status ? '!! ' + r.stderr.slice(0, 600) : '')); if (r.status) process.exit(1); };
const text = () => recs.map(([f, w, own]) => f + ':' + w.toFixed(3) + (own ? ':own' : '')).join(',');
eps.forEach((e, i) => {
  const no = first + i, f = NAME + no + '.json'; go(['train.mjs', rounds, e, String(1000 + no), f, ONLY, E.JS || '']);
  recs = recs.map(([a, w, own]) => [a, w * DECAY, own]).concat([[f, W, ONLY === '-' ? '' : 'own']]).filter(x => x[1] > 0.08);
  go(['mkdata.mjs', 'hits1.json,hits2.json', text(), OPT]); go(['reload.mjs']); fs.writeFileSync('recs.txt', text());
});
console.log('done; records: ' + text());
