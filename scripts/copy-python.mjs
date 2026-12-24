// 把 1.7 用到的 Python 文件复制到 docs/public/py/，和网站一起发布，不从外部 CDN 加载。
// docs:dev 和 docs:build 会先跑它。files.json 记下每个文件多大，页面靠它显示进度。
import { cpSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url), out = new URL('docs/public/py/', root);
const lock = JSON.parse(readFileSync(new URL('node_modules/pyodide/pyodide-lock.json', root), 'utf8'));
const numpy = lock.packages.numpy.file_name;
const from = {
  ...Object.fromEntries(['pyodide.mjs', 'pyodide.asm.mjs', 'pyodide.asm.wasm', 'python_stdlib.zip'].map((f) => [f, `node_modules/pyodide/${f}`])),
  [numpy]: `vendor/python/${numpy}`,
  'worker.mjs': 'demos/practice/worker.mjs',
  'check.py': 'demos/practice/check.py'
};
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
for (const [name, path] of Object.entries(from)) cpSync(new URL(path, root), new URL(name, out));
// 只留 numpy 这一项，免得读者下载整张清单
writeFileSync(new URL('pyodide-lock.json', out), JSON.stringify({ ...lock, packages: { numpy: lock.packages.numpy } }));
const big = ['pyodide.asm.wasm', 'python_stdlib.zip', numpy];
writeFileSync(new URL('files.json', out), JSON.stringify(big.map((name) => ({ name, size: statSync(new URL(name, out)).size }))));
