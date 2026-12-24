import { describe, expect, it } from 'vitest';
import ref from '../fixtures/numpy-reference.json';
import { BANANA } from '../pixel/math.js';
import { M } from '../shelf/math.js';
import { reduce } from '../reduce/math.js';
import { CENTERED, LIGHT_COL, LIGHT_ROW, PAIRS, PAIR_QUIZ, SCALED, SQUARE, SQUARE_MEANS, broadcastShapes, combine } from './math.js';

const r = ref.page6;
const near = (a, b) => a.flat().forEach((n, i) => expect(n).toBeCloseTo(b.flat()[i]));

describe('1.6 的例子和 NumPy 一致', () => {
  it('加一个数、一排数、一列数', () => expect([
    combine(M, { kind: 'one', add: [10], op: '+' }), combine(M, { kind: 'row', add: [10, 20, 30, 40], op: '+' }), combine(M, { kind: 'col', add: [100, 200, 300], op: '+' })
  ]).toEqual(r.basics));
  it('每层减去自己的平均值', () => near(combine(M, { kind: 'col', add: reduce(M, 1, 'mean'), op: '−' }), r.center));
  it('正方形的坑', () => ['row', 'col'].forEach((kind, i) => near(combine(SQUARE, { kind, add: SQUARE_MEANS, op: '−' }), r.trap[i])));
  it('标准化', () => { near(CENTERED, r.standard[0]); near(SCALED, r.standard[1]); });
  it('打光', () => expect([combine(BANANA, { kind: 'row', add: LIGHT_ROW }), combine(BANANA, { kind: 'col', add: LIGHT_COL })]).toEqual(r.light));
  it('报错的原文', () => expect(r.error).toBe('operands could not be broadcast together with shapes (3,4) (3,)'));
  it('最后一题的两个错选项真的会报错', () => r.which.forEach((e) => expect(e).toContain('could not be broadcast')));
});

it('页面上的每一对 shape', () => {
  const known = new Map(ref.broadcast.map((c) => [JSON.stringify([c.a, c.b]), c]));
  for (const [a, b] of [...PAIRS, ...PAIR_QUIZ]) {
    const c = known.get(JSON.stringify([a, b])), got = broadcastShapes(a, b);
    expect([got.ok, got.result]).toEqual([c.ok, c.result]);
  }
});
