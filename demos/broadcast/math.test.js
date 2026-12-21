import { describe, expect, it } from 'vitest';
import ref from '../fixtures/numpy-reference.json';
import { broadcastShapes } from './math.js';

describe('broadcastShapes 和 np.broadcast_shapes 一致', () => {
  for (const c of ref.broadcast) {
    it(`(${c.a}) 和 (${c.b})`, () => {
      const r = broadcastShapes(c.a, c.b);
      expect(r.ok).toBe(c.ok);
      expect(r.result).toEqual(c.result);
    });
  }
});

describe('对齐细节', () => {
  it('(3, 4) 和 (3,)：最右边 4 对 3 冲突', () => {
    const r = broadcastShapes([3, 4], [3]);
    expect(r.columns.map((c) => c.status)).toEqual(['stretch', 'clash']);
    expect(r.columns[0].b).toBeNull();
  });
  it('(3, 4) 和 (3, 1)：1 被拉伸成 4', () => {
    const r = broadcastShapes([3, 4], [3, 1]);
    expect(r.columns.map((c) => c.status)).toEqual(['same', 'stretch']);
  });
});
