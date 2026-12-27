(function () {
  const w = new URLSearchParams(location.search).get('w') || '0', SW = window.SW, later = fn => { const c = new MessageChannel(); c.port1.onmessage = () => fn(); c.port2.postMessage(0); };
  // a seeded dice for every round, so a run can be repeated
  const FW = window.FW = { seed(s) { s = (s >>> 0) || 1; Math.random = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; SW.frame = 100000; } };
  const cache = {}, OPT0 = JSON.stringify(SW.hardcore.opt);   // a job may change Nightmare's switches: every job starts from the game's own
  async function next() {
    let j; try { j = await (await fetch('/__next?w=' + w + '&b=' + window.__BUILD)).json(); } catch (e) { return setTimeout(next, 1500); }
    if (j.reload) { location.reload(); return; }
    if (j.idle) return setTimeout(next, 250);
    Object.assign(SW.hardcore.opt, JSON.parse(OPT0));
    let out, err; try { const fn = cache[j.code] || (cache[j.code] = new Function('arg', 'HT', 'SW', 'V', 'FW', j.code)); out = await fn(j.arg, window.HT, SW, SW.versus, FW); } catch (e) { err = String(e && e.stack || e).slice(0, 900); }
    try { await fetch('/__done', { method: 'POST', body: JSON.stringify({ id: j.id, bid: j.bid, out: out === undefined ? null : out, err }) }); } catch (e) { /* the server is gone */ }
    later(next);
  }
  // the page has loaded: stop its own picture loop (rounds are ticked by hand), or every idle page draws the title screen on a whole core
  const go = () => setTimeout(() => { window.requestAnimationFrame = () => 0; next(); }, 1200); if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
})();
