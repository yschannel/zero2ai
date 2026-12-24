import { describe, expect, it } from 'vitest';
import ref from '../fixtures/numpy-reference.json';
import results from './results.json';
import { TASKS, fill, hint, passed, run, source } from './math.js';

const combos = (t) => t.blanks.reduce((all, b) => all.flatMap((p) => b.options.map((_, i) => [...p, i])), [[]]);

describe.each(TASKS.map((t) => [t.name, t]))('%s', (_, t) => {
  it('页面上拼出的代码，就是 NumPy 跑过的那一句', () => {
    for (const p of combos(t)) expect(fill(t, p)).toBe(ref.practiceCode[`${t.name} ${p}`]);
    expect(Object.keys(results[t.name]).length).toBe(combos(t).length);
  });
  it('只有正确的拼法能通过全部测试', () => {
    expect(combos(t).filter((p) => passed(t, p))).toEqual([t.answer]);
  });
  it('每种错的拼法都有一句提示', () => combos(t).filter((p) => !passed(t, p)).forEach((p) => expect(hint(t, p)).toBeTruthy()));
});

it('只测一层会放过忘写 axis 的错', () => {
  const t = TASKS.at(-1);
  expect(run(t, [0, 0]).map((r) => r.ok)).toEqual([false, true]);
});
it('抄走的代码里有六个函数', () => expect(source().match(/def /g).length).toBe(6));
