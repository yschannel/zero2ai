// 1.7 动手练习的纯计算：拼代码、查结果。结果不在这里算，全部由 NumPy 事先跑好（results.json）。
import cases from './cases.json';
import results from './results.json';

export const TASKS = cases.tasks;
export const inputOf = (test) => (test.input === 'x' ? cases.x : test.input);

/** 把选好的零件填进空里，没选的显示成 blank。make_reference.py 里有同样的规则。 */
export function fill(task, picks, blank = '__') {
  const words = task.blanks.map((b, i) => (picks[i] == null ? blank : b.options[picks[i]]));
  if (task.name === 'above_mean') { // 一对括号要填两处
    const [open, close] = picks[0] == null ? [blank, blank] : words[0].split(' ');
    words[0] = open;
    words[2] = close;
  }
  return task.code.replace(/\{(\d)\}/g, (_, i) => words[i]).replace('(, ', '(');
}

/** 这样拼，每一道测试的结果：{ ok, shape, value } 或 { ok: false, error } 或 { ok: false, method } */
export const run = (task, picks) => results[task.name][picks.join(',')];
export const wanted = (task) => run(task, task.answer);
export const passed = (task, picks) => run(task, picks).every((r) => r.ok);

/** 没过的时候说一句为什么 */
export function hint(task, picks) {
  const own = task.hints?.[picks.join(',')];
  if (own) return own;
  const got = run(task, picks), i = got.findIndex((r) => !r.ok), bad = got[i], want = wanted(task)[i];
  if (bad.method) return '得到的是 sum 这个方法本身，不是一个数。后面加上括号，它才会去算。';
  if (bad.error) return bad.error.includes('not callable') ? '圆括号是“运行它”，数组不能运行。取数要用方括号。' : '报错了，这样写不行。';
  if (String(bad.shape) !== String(want.shape)) return 'shape 就不对。先想想，要去掉的是哪个数？';
  return 'shape 对了，数不对。看看算的是不是题目要的。';
}

/** 六个函数的完整代码，给读者抄走 */
export const source = () => `import numpy as np\n${TASKS.map((t) => `\ndef ${t.name}(${t.arg}):\n    return ${fill(t, t.answer)}\n`).join('')}`;
