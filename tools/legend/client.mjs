// helper used by the experiment scripts
export const BASE = 'http://127.0.0.1:' + (process.env.FARM || 8821);
const ask = async (path, opt) => { for (let i = 0; ; i++) { try { return await (await fetch(BASE + path, Object.assign({ headers: { connection: 'close' } }, opt))).json(); } catch (e) { if (i > 5) throw e; await new Promise(r => setTimeout(r, 300)); } } };   // a dropped connection is simply asked again
export const reload = () => ask('/__reload', { method: 'POST' });
export async function run(code, args) {
  const { bid } = await ask('/__batch', { method: 'POST', body: JSON.stringify({ code, args }) });
  for (;;) { await new Promise(r => setTimeout(r, 400)); const o = await ask('/__poll?b=' + bid); if (!o.left) return o.out; }
}
