// 用浏览器里那一份 check.py，在真的 Pyodide 和 NumPy 上跑。
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadPyodide } from 'pyodide';
import { beforeAll, describe, expect, it } from 'vitest';
import { TASKS, bundle, passed, solution, starter, why } from './math.js';

let run;
beforeAll(async () => {
  const at = (p) => fileURLToPath(new URL(`../../${p}/`, import.meta.url));
  const py = await loadPyodide({ indexURL: at('node_modules/pyodide'), packageBaseUrl: at('vendor/python'), packageCacheDir: at('vendor/python') });
  await py.loadPackage('numpy', { messageCallback: () => {} });
  py.runPython(readFileSync(new URL('./check.py', import.meta.url), 'utf8'));
  const check = py.globals.get('check');
  run = (name, body) => {
    const t = TASKS.find((x) => x.name === name);
    const r = JSON.parse(check(body.startsWith('def') ? body : starter(t) + body, name, JSON.stringify(t.tests)));
    return { ok: passed(r), oks: r.tests?.map((x) => x.ok), say: passed(r) ? '' : why(t, r), r };
  };
}, 60000);

it('六个答案都能过', () => TASKS.forEach((t) => expect([t.name, run(t.name, solution(t)).ok]).toEqual([t.name, true])));

it('别的正确写法也能过', () => {
  for (const [name, body] of [
    ['row_mean', 'x.sum(axis=1) / x.shape[1]'], ['row_mean', 'np.mean(x, axis=-1)'], ['to_column', 'v.reshape(-1, 1)'],
    ['to_column', 'np.expand_dims(v, axis=1)'], ['count_even', 'int((x % 2 == 0).sum())'], ['count_even', 'np.sum(~(x % 2).astype(bool))'],
    ['center_rows', 'x - x.mean(axis=1)[:, None]'], ['center_rows', 'def center_rows(x):\n    m = x.mean(axis=1, keepdims=True)\n    print(m)\n    return x - m']
  ]) expect([body, run(name, body).ok]).toEqual([body, true]);
});

describe('写错的都拦得住，而且说得出为什么', () => {
  it.each([
    ['row_mean', 'x.mean(axis=0)', 'shape 就不对'],
    ['row_mean', 'x.sum(axis=1)', '数不对'],
    ['row_mean', 'x.mean(axis=1', '括号没有配成对'],
    ['row_mean', 'x.mean（axis=1）', '中文标点'],
    ['row_mean', 'x.maen(axis=1)', '拼错'],
    ['row_mean', 'y.mean(axis=1)', '名字它不认识'],
    ['row_mean', 'x.mean(axis=2)', '编号超出去了'],
    ['row_mean', '', '什么都没交出来'],
    ['row_mean', 'def row_mean(x):\n    x.mean(axis=1)', '要写 return'],
    ['row_mean', 'def row_mean(x):\nreturn x', '缩进'],
    ['row_mean', 'def other(x):\n    return x', '找不到 row_mean'],
    ['col_max', 'x.max(axis=1)', 'shape 就不对'],
    ['to_column', 'v[None, :]', 'shape 就不对'],
    ['to_column', 'v[:, :]', '下标写多了'],
    ['count_even', '(x % 2 == 0).sum', '少了一对括号'],
    ['count_even', '(x % 2 == 1).sum()', '第二道没过'],
    ['count_even', '(x % 2 == 0).max()', '数不对'],
    ['above_mean', 'x(x > x.mean())', '取数要用方括号'],
    ['above_mean', 'x[x >= x.mean()]', '第二道没过'],
    ['center_rows', 'x - x.mean()', '三层就露馅'],
    ['center_rows', 'x - x.mean(axis=1)', '铺不开']
  ])('%s: %s', (name, body, part) => {
    const got = run(name, body);
    expect(got.ok).toBe(false);
    expect(got.say).toContain(part);
  });
  it('改了 x 本身也算没过', () => expect(run('above_mean', 'def above_mean(x):\n    out = x[x > x.mean()]\n    x[:] = 0\n    return out').say).toContain('也被改了'));
});

it('奇怪的返回值不会把检查弄坏', () => {
  for (const body of ['"hi"', 'x / 0', '[[1], [2, 3]]', 'np.ones((50, 50))', 'np.ones((2, 2, 2, 2))', '{}', 'print', '1/0', 'exit()', '[]']) {
    const got = run('row_mean', body);
    expect([body, got.ok, got.say.length > 0]).toEqual([body, false, true]);
  }
});
it('只测一层，会放过忘写 axis 的错', () => expect(run('center_rows', 'x - x.mean()').oks).toEqual([false, true]));
it('复制走的是六个函数', () => expect(bundle(TASKS.map(solution)).match(/def /g).length).toBe(6));
