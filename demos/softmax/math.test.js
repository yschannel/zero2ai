import { describe, expect, it } from 'vitest';
import ref from '../fixtures/numpy-reference.json';
import { place, stateAt } from '../pairs/math.js';
import { EXP, O, P, QUIZ, SHIFT, STEPS, argmax, mixed, percents, plain, shareScene, small, softmax } from './math.js';

const r = ref.softmax;
const near = (a, b) => a.forEach((v, i) => expect(v).toBeCloseTo(b[i], 12));

describe('2.5 的例子和 NumPy 一致', () => {
  it('exp 和概率', () => { near(EXP, r.exp); near(P, r.p); near(plain(O), r.p); });
  it('加 100 不变，乘 2 更集中', () => { near(softmax(SHIFT), r.shift); near(softmax(SHIFT.map((v) => v * 2)), r.double); expect(r.double[2]).toBeGreaterThan(r.shift[2]); });
  it('小测：答案对，错的选项显示出来和答案不一样', () => QUIZ.forEach(({ o, wrong }, i) => {
    near(softmax(o), r.quiz[i]);
    const show = (p) => p.map((v) => v.toFixed(3)).join();
    expect(new Set([softmax(o), ...wrong].map(show)).size).toBe(3);
  }));
  it('Kagami 那道题：差 ln 2，概率差 2 倍', () => near(r.ln2, [1 / 3, 2 / 3]));
  it('两个答案就是 sigmoid', () => near([2, -2].map((t) => 1 / (1 + Math.exp(-t))), r.two));
  it('结尾：得分不除以 500 就算出 nan', () => { expect(r.tooBig).toEqual(['nan', '0.0', '0.0']); expect(plain([1133, -1561.5, -332])).toEqual([NaN, 0, 0]); });
});

describe('从香蕉变成苹果', () => {
  const all = Array.from({ length: STEPS + 1 }, (_, m) => small(mixed(m)));
  it('一头是香蕉，一头是苹果，中间差不多', () => {
    expect([argmax(all[0]), argmax(all[STEPS])]).toEqual([0, 1]);
    expect(Math.abs(all[5][0] - all[5][1])).toBeLessThan(0.3);
    expect(all[0][0]).toBe(5);
  });
  it('显示的百分比加起来是 100', () => all.forEach((o) => expect(percents(softmax(o)).reduce((s, v) => s + v)).toBe(100)));
});

it('动画：每一步都在框里，停下来时不互相盖住', () => {
  for (const width of [262, 296, 516]) {
    const { items, height, pitch } = shareScene(width, Object.assign(['a', 'b', 'c'], { sum: 's', one: 'o' }));
    for (let t = 0; t < 4; t++) {
      const seen = items.map((it) => { const s = stateAt(it, t); return { it, s, at: place(s, pitch) }; }).filter(({ it, s }) => s.o && !(it.text && it.w === width));
      seen.forEach(({ it, at: [x, y] }) => { expect(Math.min(x, y)).toBeGreaterThan(-0.01); expect(x + it.w).toBeLessThan(width + 0.01); expect(y + it.h).toBeLessThan(height + 0.01); });
      seen.forEach(({ it: a, at: [x, y] }, n) => seen.slice(n + 1).forEach(({ it: b, at: [u, v] }) => expect(x + a.w <= u + 0.2 || u + b.w <= x + 0.2 || y + a.h <= v + 0.2 || v + b.h <= y + 0.2).toBe(true)));
    }
  }
});
