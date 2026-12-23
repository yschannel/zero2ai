import { describe, expect, it } from 'vitest';
import ref from '../fixtures/numpy-reference.json';
import { shapeAfterReduce, sumAxis } from '../axis/math.js';
import img from './banana.json';
import { flyTo } from './math.js';

describe('香蕉求和和 NumPy 一致', () => {
  it('shape', () => expect([img.length, img[0].length]).toEqual(ref.banana.shape));
  for (const axis of [0, 1]) {
    it(`axis=${axis}`, () => {
      const got = sumAxis(img, axis);
      expect(got).toEqual(ref.banana[`axis${axis}`]);
      expect([got.length]).toEqual(shapeAfterReduce(ref.banana.shape, axis));
    });
  }
});

describe('数字的飞行路线', () => {
  const shape = [28, 24];
  it('开始在原位，结束都落到同一行或同一列', () => {
    for (const [r, c] of [[0, 0], [13, 7], [27, 23]]) {
      expect(flyTo(r, c, shape, 0, 0)).toEqual({ r, c, done: 0 });
      expect(flyTo(r, c, shape, 0, 1)).toEqual({ r: 28, c, done: 1 });
      expect(flyTo(r, c, shape, 1, 1)).toEqual({ r, c: 24, done: 1 });
    }
  });
});
