import { describe, expect, it } from 'vitest';
import ref from '../fixtures/numpy-reference.json';
import { BANANA } from '../pixel/math.js';
import { M } from '../shelf/math.js';
import { COUNT, QUIZ, axisCode, layout, reduce, shapeAfter } from './math.js';

const r = ref.reduceDemo;

describe('压扁和 NumPy 一致', () => {
  it('sum', () => expect([0, 1, null].map((a) => reduce(M, a))).toEqual(r.sum));
  it('mean 和 max', () => { expect(reduce(M, 1, 'mean')).toEqual(r.mean); expect(reduce(M, 1, 'max')).toEqual(r.max); });
  it('数一数', () => expect(reduce(COUNT, 1)).toEqual(r.count));
  it('keepdims 只换 shape，不换数', () => expect(reduce(M, 1).map((n) => [n])).toEqual(r.keep));
  it('拍扁香蕉', () => expect([[reduce(BANANA, 0).length], [reduce(BANANA, 1).length]]).toEqual(r.banana));
});

describe('压完的 shape', () => {
  it.each(QUIZ.map((q, i) => [`${q.shape} ${axisCode(q.axes)}`, q, i]))('%s', (_, q, i) => {
    const right = shapeAfter(q.shape, q.axes, q.keep);
    expect(right).toEqual(r.quiz[i]);
    for (const w of q.wrong) expect(w).not.toEqual(right);
  });
  it('点掉任意几维', () => { for (const [k, s] of Object.entries(r.strike)) expect(shapeAfter([2, 3, 4], [...k].map(Number))).toEqual(s); });
  it('写法', () => expect([[], [1], [0, 2]].map(axisCode)).toEqual(['', 'axis=1', 'axis=(0, 2)']));
});

it('压扁动画：每个数都落到对应的结果格，不出界', () => {
  for (const width of [280, 640]) for (const axis of [0, 1, null]) {
    const { out, goal, height } = layout(axis, width);
    M.flat().forEach((_, i) => expect(goal(i)).toBe(out[axis === 0 ? i % 4 : axis === 1 ? Math.floor(i / 4) : 0]));
    out.forEach((c) => { expect(c.x + c.w).toBeLessThanOrEqual(width + 0.01); expect(c.y + c.h).toBeLessThanOrEqual(height); });
  }
});
