import { describe, expect, it } from 'vitest';
import ref from '../fixtures/numpy-reference.json';
import { place, stateAt } from '../pairs/math.js';
import { TRUTH } from '../linear/math.js';
import { DIVIDE, E, HIGH, LOW, O, P, QUIZ, RAW, ROW_MAX, ROW_SUM, SETS, argmax, attempt, divided, fine, rowsScene } from './math.js';

const r = ref.stable;
const text = (list) => list.map((v) => (Number.isNaN(v) ? 'nan' : v === Infinity ? 'inf' : v.toPrecision(10)));
const same = (a, b) => expect(text(a)).toEqual(text(b.map((v) => ({ nan: NaN, inf: Infinity })[v] ?? Number(v))));

describe('2.6 的例子和 NumPy 一致', () => {
  it('装得下的边界', () => { same([HIGH, HIGH + 1, LOW, LOW - 1, -1000].map(Math.exp), r.edges); expect(r.warned).toEqual([true, false]); });
  it('开头：除到 1.6 还行，1.5 就成了 nan', () => {
    expect(RAW).toEqual([1133, -1561.5, -332]);
    expect(TRUTH[4]).toBe(0);
    DIVIDE.forEach((d, i) => same(divided(d).p, r.divided[i]));
    expect(DIVIDE.map((d) => fine(divided(d).p))).toEqual(DIVIDE.map((d) => d > 1.5));
  });
  it('三组得分、三种减法；只有减最大的都不出事', () => {
    SETS.forEach((o, i) => [0, 1, 2].forEach((way) => same(attempt(o, way).p, r.sets[i][way])));
    expect([0, 1, 2].map((way) => SETS.filter((o) => fine(attempt(o, way).p)).length)).toEqual([0, 2, 3]);
  });
  it('按层算', () => {
    [[ROW_MAX, r.rowMax], [ROW_SUM, r.rowSum], [E.flat(), r.e.flat()], [P.flat(), r.P.flat()]].forEach(([a, b]) => a.forEach((v, i) => expect(v).toBeCloseTo(b[i], 12)));
    expect([O.length, O[0].length]).toEqual([2, 3]);
  });
  it('小测：每段代码真的跑出这个结果', () => expect(QUIZ.map((q) => q.result)).toEqual(r.quiz));
  it('正文里的函数、检查办法和结尾的 0.795', () => { same([1, 0, 0], r.final); expect(r.check).toEqual([true, false]); expect(r.cherry).toBeCloseTo(0.795, 3); });
});

it('动画：每一步都在框里，停下来时不互相盖住', () => {
  for (const width of [262, 296, 516]) {
    const { items, height, pitch } = rowsScene(width, ['a', 'b']);
    for (let t = 0; t < 8; t++) {
      const seen = items.map((it) => { const s = stateAt(it, t); return { it, s, at: place(s, pitch) }; }).filter(({ s }) => s.o);
      seen.forEach(({ it, at: [x, y] }) => { expect(Math.min(x, y)).toBeGreaterThan(-0.01); expect(x + it.w).toBeLessThan(width + 0.01); expect(y + it.h).toBeLessThan(height + 0.01); });
      seen.forEach(({ it: a, at: [x, y] }, n) => seen.slice(n + 1).forEach(({ it: b, at: [u, v] }) => expect(x + a.w <= u + 0.2 || u + b.w <= x + 0.2 || y + a.h <= v + 0.2 || v + b.h <= y + 0.2).toBe(true)));
    }
  }
  expect(argmax(P[1])).toBe(0);
});
