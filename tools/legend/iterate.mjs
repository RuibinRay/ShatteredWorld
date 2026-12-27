// node iterate.mjs <first pass no.> <rounds> <eps,eps,...> [older records with weights]: train, rebuild js/legend-data.js, reload the
// pages, again. Run it in the folder with the records (p4.json ... and hits1.json, hits2.json from hits.mjs), the farm running.
// The shipped tables: DECAY=1 OPT='{"K":30}', records p4 to p16 at weight 1, 2,000 rounds a pass, eps 0.35 down to 0.15
import { spawnSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const first = +process.argv[2], rounds = process.argv[3], eps = process.argv[4].split(',');
let recs = process.argv[5] && process.argv[5] !== '-' ? process.argv[5].split(',').map(x => { const [f, w = 1] = x.split(':'); return [f, +w]; }) : [];
const HERE = path.dirname(fileURLToPath(import.meta.url)), DECAY = +(process.env.DECAY || 0.75), OPT = process.env.OPT || '{}';
const go = a => { const r = spawnSync('node', [path.join(HERE, a[0]), ...a.slice(1)], { encoding: 'utf8', env: process.env }); process.stdout.write(r.stdout + (r.status ? '!! ' + r.stderr.slice(0, 600) : '')); if (r.status) process.exit(1); };
eps.forEach((e, i) => {
  const no = first + i, f = 'p' + no + '.json'; go(['train.mjs', rounds, e, String(1000 + no), f]); recs = recs.map(([a, w]) => [a, w * DECAY]).concat([[f, 1]]).filter(x => x[1] > 0.08);
  go(['mkdata.mjs', 'hits1.json,hits2.json', recs.map(([a, w]) => a + ':' + w.toFixed(3)).join(','), OPT]); go(['reload.mjs']); fs.writeFileSync('recs.txt', recs.map(([a, w]) => a + ':' + w.toFixed(3)).join(','));
});
console.log('done; records: ' + fs.readFileSync('recs.txt', 'utf8'));
