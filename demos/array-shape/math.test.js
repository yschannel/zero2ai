import { describe, expect, it } from 'vitest';
import { NUMS, SHAPE, holder, layout } from './math.js';

const inside = (c, f) => c.x >= f.x && c.y >= f.y && c.x + c.w <= f.x + f.w + 0.01 && c.y + c.h <= f.y + f.h + 0.01;

describe('分书柜', () => {
  for (const width of [280, 640]) for (const d of [0, 1, 2, 3]) {
    it(`分 ${d} 次，宽 ${width}`, () => {
      const { at, height, frames, groups } = layout(d, width);
      const shown = at.filter((_, i) => holder(i, d) === i);
      expect(shown.length).toBe(SHAPE.slice(0, d).reduce((p, n) => p * n, 1));
      shown.forEach((c) => { expect(inside(c, frames[0])).toBe(true); expect(c.y + c.h).toBeLessThan(height); });
      expect(frames[0].w).toBeLessThanOrEqual(width);
      // shape 里第 k 个数圈出来的份数，是前 k+1 个数乘起来
      expect(groups.map((g) => g.length)).toEqual(SHAPE.slice(0, d).map((_, k) => SHAPE.slice(0, k + 1).reduce((p, n) => p * n, 1)));
    });
  }
  it('分第三次：大框里两个小框，每个是 3 行 4 列', () => {
    const { at, frames } = layout(3, 280), small = frames.slice(1);
    expect(small.length).toBe(2);
    small.forEach((f, b) => {
      const mine = at.filter((c) => inside(c, f));
      expect(mine).toEqual(at.slice(b * 12, b * 12 + 12));
      expect([new Set(mine.map((c) => c.y)).size, new Set(mine.map((c) => c.x)).size]).toEqual([3, 4]);
    });
  });
  it('分两次时的数，和后面 np.array 的例子一样', () => expect([...NUMS].filter((_, i) => holder(i, 2) === i).join('')).toBe('734398'));
});
