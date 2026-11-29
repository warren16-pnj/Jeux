// Fait tourner le moteur GNU Backgammon (WebAssembly, licence GPL v3) sans bloquer l'affichage.
importScripts('wasm_exec.js');
const go = new Go();
const load = () => fetch('engine.wasm').then(r => r.arrayBuffer()).then(b => WebAssembly.instantiate(b, go.importObject));
(WebAssembly.instantiateStreaming ? WebAssembly.instantiateStreaming(fetch('engine.wasm'), go.importObject).catch(load) : load())
  .then(r => {
    go.run(r.instance);
    const wait = () => { if (self.bg_ready) postMessage({ ready: true }); else setTimeout(wait, 20); };
    wait();
  })
  .catch(() => postMessage({ fail: true }));
onmessage = e => {
  const d = e.data;
  let res = null;
  try { res = JSON.parse(self.bg_moves(JSON.stringify(d.me), JSON.stringify(d.op), d.d1, d.d2, d.plies)); } catch (err) { res = null; }
  postMessage({ id: d.id, res });
};
