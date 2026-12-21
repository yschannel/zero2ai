import { describe, expect, it } from 'vitest';
import ref from '../fixtures/numpy-reference.json';
import { formatShape, shapeAfterReduce, sumAxis } from './math.js';

describe('sumAxis 和 NumPy 一致', () => {
  it('axis=0', () => expect(sumAxis(ref.sums.matrix, 0)).toEqual(ref.sums.axis0));
  it('axis=1', () => expect(sumAxis(ref.sums.matrix, 1)).toEqual(ref.sums.axis1));
  it('二维数组没有 axis=2', () => expect(() => sumAxis(ref.sums.matrix, 2)).toThrow());
});

describe('shapeAfterReduce 和 NumPy 一致', () => {
  for (const c of ref.reduce) {
    it(`${formatShape(c.shape)} axis=${c.axis} keepdims=${c.keepdims}`, () => {
      expect(shapeAfterReduce(c.shape, c.axis, c.keepdims)).toEqual(c.result);
    });
  }
});

describe('formatShape', () => {
  it('写法和 NumPy 打印的一样', () => {
    expect(formatShape([])).toBe('()');
    expect(formatShape([4])).toBe('(4,)');
    expect(formatShape([3, 4])).toBe('(3, 4)');
  });
});
