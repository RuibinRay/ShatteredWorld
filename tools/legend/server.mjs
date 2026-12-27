// the test farm for the Legend bot: serves the game, hands jobs to hidden browser pages (each with its own profile, so nobody's
// saves are touched) and collects the results. Run it from a working folder outside the game; the browser profiles go there.
//   node <game>/tools/legend/server.mjs <game folder> [port 8821] [pages 7]      BROWSER=<path> for another Chromium browser
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const ROOT = process.argv[2], PORT = +process.argv[3] || 8821, N = +process.argv[4] || 7, HERE = path.dirname(fileURLToPath(import.meta.url)), WORK = process.cwd();
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.webmanifest': 'application/json', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav' };
let build = 1, batches = {}, nextId = 1; const queue = [], seen = {};
const send = (res, code, body, type) => { res.writeHead(code, { 'Content-Type': type || 'application/json', 'Cache-Control': 'no-store' }); res.end(body); };
const read = req => new Promise(r => { let b = ''; req.on('data', d => (b += d)); req.on('end', () => r(b)); });
http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x'), p = decodeURIComponent(u.pathname);
  try {
    if (p === '/__next') { const w = u.searchParams.get('w'), b = +u.searchParams.get('b'); seen[w] = Date.now(); if (b !== build) return send(res, 200, JSON.stringify({ reload: 1, build })); const j = queue.shift(); if (j) { j.w = w; j.t = Date.now(); } return send(res, 200, JSON.stringify(j ? { id: j.id, code: j.code, arg: j.arg, bid: j.bid } : { idle: 1 })); }
    if (p === '/__done') { const o = JSON.parse(await read(req)), B = batches[o.bid]; if (B && B.out[o.id] === undefined) { B.out[o.id] = o.err ? { err: o.err } : o.out; B.left--; } return send(res, 200, '{}'); }
    if (p === '/__batch') { const o = JSON.parse(await read(req)), bid = nextId++; batches[bid] = { out: {}, left: o.args.length, n: o.args.length }; o.args.forEach((arg, i) => queue.push({ id: i, bid, code: o.code, arg })); return send(res, 200, JSON.stringify({ bid })); }
    if (p === '/__poll') { const B = batches[u.searchParams.get('b')]; if (!B) return send(res, 404, '{}'); if (B.left > 0) return send(res, 200, JSON.stringify({ left: B.left, n: B.n })); const out = Array.from({ length: B.n }, (_, i) => B.out[i]); delete batches[u.searchParams.get('b')]; return send(res, 200, JSON.stringify({ left: 0, out })); }
    if (p === '/__reload') { build++; queue.length = 0; return send(res, 200, JSON.stringify({ build })); }
    if (p === '/__state') return send(res, 200, JSON.stringify({ build, queue: queue.length, workers: Object.keys(seen).map(k => k + ':' + Math.round((Date.now() - seen[k]) / 1000) + 's') }));
    if (p === '/farm.html') { let h = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'); h = h.replace('</body>', `<script>window.__BUILD=${build}</script><script src="tools/harness.js"></script><script src="tools/hardcore-train.js"></script><script src="/__worker.js"></script></body>`); return send(res, 200, h, 'text/html'); }
    if (p === '/__worker.js') return send(res, 200, fs.readFileSync(path.join(HERE, 'worker.js')), 'text/javascript');
    const f = path.join(ROOT, p === '/' ? 'index.html' : p); if (!f.startsWith(path.resolve(ROOT))) return send(res, 403, 'no');
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) return send(res, 404, 'none');
    send(res, 200, fs.readFileSync(f), TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream');
  } catch (e) { send(res, 500, String(e)); }
}).listen(PORT, '127.0.0.1', () => {
  console.log('farm on ' + PORT + ' pid ' + process.pid);
  const EXE = process.env.BROWSER || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', kids = [];
  for (let i = 0; i < N; i++) { const k = spawn(EXE, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--mute-audio', '--disable-extensions', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--window-size=640,400', '--user-data-dir=' + path.join(WORK, 'prof' + i), `http://127.0.0.1:${PORT}/farm.html?w=${i}`], { stdio: 'ignore' }); kids.push(k); }
  console.log('browsers ' + kids.map(k => k.pid).join(' '));
  const bye = () => { kids.forEach(k => { try { spawn('taskkill', ['/PID', String(k.pid), '/T', '/F'], { stdio: 'ignore' }); } catch (e) { } }); setTimeout(() => process.exit(0), 1500); };
  process.on('SIGINT', bye); process.on('SIGTERM', bye);
  fs.writeFileSync(path.join(WORK, 'pids.txt'), [process.pid].concat(kids.map(k => k.pid)).join('\n'));
});
