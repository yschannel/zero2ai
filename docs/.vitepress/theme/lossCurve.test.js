import { describe, expect, it } from 'vitest';
import { curvePath, lossAt, placeOnCurve } from './lossCurve.js';
import { roadmap } from './roadmap.js';

const fake = (...statuses) => [{ short: 'a', status: 'doing', items: statuses.map((status, i) => ({ tag: `${i}`, title: '', status })) }];

describe('loss 曲线', () => {
  it('整体往下降，而且不会画出图外', () => {
    expect(lossAt(1)).toBeLessThan(lossAt(0.5));
    expect(lossAt(0.5)).toBeLessThan(lossAt(0));
    for (let u = 0; u <= 1; u += 0.002) {
      expect(lossAt(u)).toBeGreaterThan(0);
      expect(lossAt(u)).toBeLessThan(1);
    }
  });
  it('路径走到指定的位置', () => {
    expect(curvePath(1)).toMatch(/^M0\.00 .*L100\.00 [\d.]+$/);
    expect(curvePath(0.5)).toMatch(/L50\.00 [\d.]+$/);
  });
});

describe('把课放到曲线上', () => {
  it('每节课一个点，从左到右', () => {
    const { dots } = placeOnCurve(roadmap);
    expect(dots).toHaveLength(roadmap.flatMap((s) => s.items).length);
    for (let i = 1; i < dots.length; i++) expect(dots[i].x).toBeGreaterThan(dots[i - 1].x);
  });
  it('绿色只画到连续写完的最后一页', () => {
    expect(placeOnCurve(fake('todo', 'todo')).doneTo).toBe(0);
    expect(placeOnCurve(fake('done', 'done', 'doing', 'todo')).doneTo).toBe(1.5 / 4);
    expect(placeOnCurve(fake('done', 'todo', 'done', 'todo')).doneTo).toBe(0.5 / 4);
  });
  it('没有正在写的页时，不显示当前位置', () => {
    expect(placeOnCurve(fake('done', 'todo')).current).toBeNull();
  });
});
