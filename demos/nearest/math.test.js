import { describe, expect, it } from 'vitest';
import ref from '../fixtures/numpy-reference.json';
import { FLAT_FRUITS, FRUITS, H, KNOWN4, NEW, OTHER, QUIZ, SAMPLES, W, argmin, blank, distance, distances, drawing, minus, square, sum } from './math.js';

const r = ref.nearest;
const near = (a, b) => a.forEach((n, i) => expect(n).toBeCloseTo(b[i], 9));

describe('2.1 的例子和 NumPy 一致', () => {
  it('直接相加会抵消，平方以后不会', () => expect([sum(minus(NEW, OTHER)), distance(NEW, OTHER)]).toEqual([r.cancel, r.pair]));
  it('一张和三张一起比，每一步', () => {
    const diff = KNOWN4.map((row) => minus(row, NEW)), sq = diff.map(square);
    expect([diff, sq, sq.map(sum)]).toEqual(r.steps.slice(0, 3));
    near(distances(KNOWN4, NEW), r.steps[3]);
    expect(argmin(distances(KNOWN4, NEW))).toBe(r.argmin);
    expect(r.shapes).toEqual([[3, 4], [3, 4], [3], [3]]);
  });
  it('小测的每一题，而且最近的只有一张', () => QUIZ.forEach(({ x, X }, i) => {
    const d = distances(X, x), best = argmin(d);
    near(d, r.quiz[i].d);
    expect(best).toBe(r.quiz[i].best);
    expect(d.filter((n) => n === d[best])).toHaveLength(1);
  }));
  it('数组没有 .sqrt()，Kagami 说的那个报错', () => expect(r.noMethod).toBe("AttributeError: 'numpy.ndarray' object has no attribute 'sqrt'"));
});

describe('开头的画板', () => {
  it('三张图都是 22 层 24 格，两两之间的距离对得上', () => {
    FRUITS.forEach(([, rows]) => expect([rows.length, ...new Set(rows.map((row) => row.length))]).toEqual([H, W]));
    expect(r.knownShape).toEqual([3, H * W]);
    FLAT_FRUITS.forEach((pic, i) => near(distances(FLAT_FRUITS, pic), r.between[i]));
  });
  it('现成的三张手绘都认得出来', () => expect(SAMPLES.map((s) => argmin(distances(FLAT_FRUITS, drawing(s))))).toEqual([0, 1, 2]));
  it('画到别处就会认错，正文里说的是真的', () => {
    const moved = drawing([SAMPLES[0][0].map(([y, x]) => [y - 6, x - 3])]);
    expect(argmin(distances(FLAT_FRUITS, moved))).not.toBe(0);
  });
  it('空白的画板没有内容', () => expect(blank().some(Boolean)).toBe(false));
});
