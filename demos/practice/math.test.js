// 用浏览器里那一份 check.py，在真的 Pyodide 和 NumPy 上跑。
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadPyodide } from 'pyodide';
import { beforeAll, describe, expect, it } from 'vitest';
import { TASKS, TASKS2, TASKS3, TASKS4, TASKS5, bundle, passed, restore, solution, starter, why } from './math.js';

let run, run2, more;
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
  // 2.8：body 是函数里的几行，用 ; 隔开；要缩进的整段写
  run2 = (name, body, other = solution(TASKS2[0])) => {
    const t = TASKS2.find((x) => x.name === name);
    const r = JSON.parse(check(body.startsWith('def') ? body : starter(t) + body.split('; ').join('\n    '), name, JSON.stringify(t.tests), Boolean(t.loop), t.against ?? '', other));
    return { ok: passed(r), oks: r.tests?.map((x) => x.ok), say: passed(r) ? '' : why(t, r), r };
  };
  more = (name, body) => {
    const t = [...TASKS3, ...TASKS4, ...TASKS5].find((x) => x.name === name);
    const r = JSON.parse(check(body.startsWith('def') ? body : starter(t) + body.split('; ').join('\n    '), name, JSON.stringify(t.tests)));
    return { ok: passed(r), say: passed(r) ? '' : why(t, r), r };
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
it('存下来的是空代码，就还给开头那一行；写过的原样留着', () => [...TASKS, ...TASKS2, ...TASKS3, ...TASKS4, ...TASKS5].forEach((t) => { for (const blank of [undefined, '', ' \n  ']) expect(restore(t, blank)).toBe(starter(t)); expect(restore(t, 'x = 1')).toBe('x = 1'); }));
it('复制走的是六个函数', () => expect(bundle(TASKS.map(solution)).match(/def /g).length).toBe(6));

describe('2.8：softmax 和交叉熵', () => {
  it('四个答案都能过', () => TASKS2.forEach((t) => expect([t.name, run2(t.name, solution(t)).ok, run2(t.name, solution(t)).say]).toEqual([t.name, true, ''])));
  it('别的正确写法也能过', () => {
    for (const [name, body] of [
      ['softmax', 'z = np.exp(o - np.max(o)); return z / np.sum(z)'],
      ['softmax_rows', 'm = O.max(axis=1)[:, None]; e = np.exp(O - m); return e / e.sum(axis=1)[:, None]'],
      ['softmax_rows', 'def softmax_rows(O):\n    out = []\n    for o in O:\n        e = np.exp(o - o.max())\n        out.append(e / e.sum())\n    return np.array(out)'],
      ['cross_entropy', 'p = P[np.arange(len(P)), Y.argmax(axis=1)]; return -np.log(np.clip(p, 1e-12, 1)).mean()'],
      ['cross_entropy', 'def cross_entropy(P, Y):\n    total = 0\n    for p, y in zip(P, Y):\n        for a, b in zip(p, y):\n            if b == 1:\n                total -= math.log(max(a, 1e-12))\n    return total / len(P)'],
      ['softmax_loop', 'm = max(o); e = [math.exp(v - m) for v in o]; return [v / sum(e) for v in e]'],
      ['softmax_loop', 'def softmax_loop(o):\n    m = o[0]\n    for v in o:\n        if v > m:\n            m = v\n    total = 0.0\n    for v in o:\n        total += math.exp(v - m)\n    out = []\n    for v in o:\n        out.append(math.exp(v - m) / total)\n    return np.array(out)']
    ]) expect([body, run2(name, body).ok]).toEqual([body, true]);
  });
  it.each([
    ['softmax', 'e = np.exp(o); return e / e.sum()', '溢出'],
    ['softmax', 'e = np.exp(o - o.min()); return e / e.sum()', '先减掉最大的'],
    ['softmax', 'shifted = o - o.max(); return np.exp(shifted)', '数不对'],
    ['softmax', 'e = np.exp(o - o.max()); e / e.sum()', '要写 return'],
    ['softmax', 'e = np.exp(o - o.max); return e / e.sum()', ''],
    ['softmax_rows', 'm = O.max(axis=1); e = np.exp(O - m); return e / e.sum(axis=1)', '铺不开'],
    ['softmax_rows', 'e = np.exp(O - O.max()); return e / e.sum(axis=1, keepdims=True)', '整张表'],
    ['softmax_rows', 'e = np.exp(O - O.max(axis=1, keepdims=True)); return e / e.sum()', '每一层加起来是不是 1'],
    ['softmax_rows', 'e = np.exp(O - O.max(axis=0, keepdims=True)); return e / e.sum(axis=0, keepdims=True)', '每一层加起来是不是 1'],
    ['cross_entropy', 'return -(Y * np.log(P)).sum(axis=1).mean()', 'P 里有 0'],
    ['cross_entropy', 'return -(Y * np.log(np.clip(P, 1e-12, 1))).sum(axis=1)', '还要求平均'],
    ['cross_entropy', 'return (Y * np.log(np.clip(P, 1e-12, 1))).sum(axis=1).mean()', '少了一个负号'],
    ['cross_entropy', 'return -(Y * np.log(np.clip(P, 1e-12, 1))).sum()', '求的是和'],
    ['cross_entropy', 'P[P == 0] = 1e-12; return -(Y * np.log(P)).sum(axis=1).mean()', '自己也被改了'],
    ['softmax_loop', 'e = np.exp(o - o.max()); return e / e.sum()', '用循环写'],
    ['softmax_loop', 'e = [math.exp(v) for v in o]; return [v / sum(e) for v in e]', '装不下'],
    ['softmax_loop', 'e = [math.exp(o) for v in o]; return e', '一次只算一个数'],
    ['softmax_loop', 'm = max(o); e = [math.exp(v - m) for v in o]; return [round(v / sum(e), 3) for v in e]', '']
  ])('写错的 %s：%s', (name, body, part) => {
    const got = run2(name, body);
    expect([got.ok, got.say.length > 0]).toEqual([false, true]);
    expect(got.say).toContain(part);
  });
  it('正方形忘了 keepdims 不报错，但第二道拦得住', () => {
    const got = run2('softmax_rows', 'def softmax_rows(O):\n    if O.shape[0] == O.shape[1]:\n        e = np.exp(O - O.max(axis=1))\n        return e / e.sum(axis=1)\n    e = np.exp(O - O.max(axis=1, keepdims=True))\n    return e / e.sum(axis=1, keepdims=True)');
    expect([got.oks, got.r.tests[1].error]).toEqual([[true, false], undefined]);
  });
  it('随机对照：你的 softmax 写错了，循环版会揪出来，并给出是哪一组', () => {
    const got = run2('softmax_loop', solution(TASKS2[3]), 'def softmax(o):\n    return np.full(len(o), 1 / len(o))');
    expect(got.oks).toEqual([true, true, false]);
    expect(got.say).toContain('对不上');
    expect(got.r.tests[2].input.length).toBeGreaterThan(1);
  });
  it('合起来的文件带上 math', () => { const f = bundle(TASKS2.map(solution)); expect([f.match(/def /g).length, f.startsWith('import math\n\nimport numpy as np')]).toEqual([4, true]); });
});

describe('3.7、4.6、5.7', () => {
  it('答案都能过', () => [...TASKS3, ...TASKS4, ...TASKS5].forEach((t) => expect([t.name, more(t.name, solution(t)).say, more(t.name, solution(t)).ok]).toEqual([t.name, '', true])));
  it('别的正确写法也能过', () => {
    for (const [name, body] of [
      ['numerical_grad', 'I = np.eye(len(w)) * 1e-5; return np.array([(f(w + e) - f(w - e)) / 2e-5 for e in I])'],
      ['weight_grad', "return np.einsum('ij,ik->jk', P - Y, X) / len(X)"],
      ['log_likelihood', 'return np.log(p) * x.sum() + np.log(1 - p) * (1 - x).sum()'],
      ['gaussian_mle', 'return np.array([np.mean(x), np.var(x)])'],
      ['add_bias', 'return np.column_stack([X, np.ones(len(X))])'],
      ['gradient_descent', 'w = np.array(w0); a = [w := w - lr * grad(w) for _ in range(steps)]; return w'],
      ['predict', 'return np.where(X @ w >= 0, 1, 0)']
    ]) expect([body, more(name, body).say]).toEqual([body, '']);
  });
  it.each([
    ['numerical_grad', 'w = np.array(w, dtype=float); g = np.zeros_like(w)\n    for i in range(len(w)):\n        old = w[i]\n        w[i] = old + 1e-5\n        a = f(w)\n        w[i] = old - 1e-5\n        g[i] = (a - f(w)) / 2e-5\n    return g', '改回去了吗'],
    ['weight_grad', 'return X.T @ (P - Y) / len(X)', '躺倒了'],
    ['weight_grad', 'return (Y - P).T @ X / len(X)', '正负全反了'],
    ['weight_grad', 'return (P - Y).T @ X', '忘了除以 n'],
    ['rel_error', 'return np.linalg.norm(a - b) / (np.linalg.norm(a) + np.linalg.norm(b))', '分母太小'],
    ['best_p', 'return values[np.argmax(grid)]', ''],
    ['gaussian_mle', 'return np.array([x.mean(), x.std()])', 'μ 对了'],
    ['nll', 'return -(y * np.log(p) + (1 - y) * np.log(1 - p)).mean()', '两头都要'],
    ['add_bias', 'return np.hstack((X, np.ones(X.shape[0])))', ''],
    ['standardize', 'return (X - X.mean(axis=1, keepdims=True)) / X.std(axis=1, keepdims=True)', ''],
    ['mse_grad', 'return X.T @ (X @ w - y) / len(X)', '掉下来一个 2'],
    ['mse_grad', 'return 2 * X.T @ (X @ w - y)', '忘了除以 n'],
    ['logistic_grad', 'p = 1 / (1 + np.exp(-(X @ w)))\n    return 2 / len(X) * X.T @ (p - y)', '不用乘 2'],
    ['logistic_grad', 'p = 1 / (1 + np.exp(-(X @ w)))\n    return X.T @ (y - p) / len(X)', '正负全反了'],
    ['logistic_grad', 'return X.T @ (X @ w - y) / len(X)', ''],
    ['gradient_descent', 'w = w0\n    for i in range(steps):\n        w -= lr * grad(w)\n    return w', '也被改了'],
    ['predict', 'return (X @ w > 0).astype(int)', '']
  ])('写错的 %s：%s', (name, body, part) => { const got = more(name, body); expect([got.ok, got.say.length > 0]).toEqual([false, true]); expect(got.say).toContain(part); });
});
