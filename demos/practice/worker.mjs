// 在后台线程里跑读者写的代码，页面不会卡住，停不下来的循环也能直接关掉。
// 由 scripts/copy-python.mjs 复制到 docs/public/py/，和 Pyodide 放在一起。
const here = new URL('./', import.meta.url).href;

async function start() {
  const get = async (name) => {
    const res = await fetch(here + name);
    if (!res.ok) throw new Error(`${name} ${res.status}`);
    return res;
  };
  // 自己下载大文件，才知道进度；下完交给 Pyodide 用，不会再下一遍
  const files = await (await get('files.json')).json(), total = files.reduce((s, f) => s + f.size, 0), bag = new Map();
  let done = 0;
  await Promise.all(files.map(async ({ name }) => {
    const reader = (await get(name)).body.getReader(), parts = [];
    for (;;) {
      const { done: end, value } = await reader.read();
      if (end) break;
      parts.push(value);
      done += value.length;
      postMessage({ progress: Math.min(1, done / total) });
    }
    bag.set(here + name, new Blob(parts, { type: name.endsWith('.wasm') ? 'application/wasm' : 'application/octet-stream' }));
  }));
  const real = self.fetch.bind(self);
  self.fetch = (url, init) => {
    const hit = bag.get(new URL(url.url ?? url, here).href);
    return hit ? Promise.resolve(new Response(hit)) : real(url, init);
  };
  const { loadPyodide } = await import('./pyodide.mjs');
  const py = await loadPyodide({ indexURL: here, packageBaseUrl: here });
  await py.loadPackage('numpy', { messageCallback: () => {} });
  py.runPython(await (await get('check.py')).text());
  bag.clear();
  return py.globals.get('check');
}

const ready = start();
ready.then(() => postMessage({ ready: true }), (e) => postMessage({ failed: String(e) }));
onmessage = async ({ data: { id, code, name, tests, loop, against, other } }) => {
  const check = await ready;
  postMessage({ id, result: JSON.parse(check(code, name, JSON.stringify(tests), Boolean(loop), against ?? '', other ?? '')) });
};
