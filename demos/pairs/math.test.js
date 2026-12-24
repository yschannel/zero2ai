import { describe, expect, it } from 'vitest';
import ref from '../fixtures/numpy-reference.json';
import { FLAT_FRUITS, argmin } from '../nearest/math.js';
import { CELLS, COL, D, NEW6, QUIZ, ROW, SELF, SIZES, TABLE, TIMING, bytes, diff, human, squared, sums } from './math.js';

const r = ref.pairs;

describe('2.2 的例子和 NumPy 一致', () => {
  it('一列减一排', () => expect(COL.map((a) => ROW.map((b) => a - b))).toEqual(r.spread));
  it('大书柜里的每一步', () => expect([diff, squared, sums, D]).toEqual([r.diff, r.squared, r.sums, r.D]));
  it('小例子的 shape', () => expect(r.shapes).toEqual([[2, 1, 4], [1, 3, 4], [2, 3, 4], [2, 3]]));
  it('每道题的答案', () => QUIZ.forEach(({ options, right }, i) => expect(options[right]).toBe(r.quiz[i])));
  it('直接写 Q - X 会报错', () => expect(r.error).toContain('(6,528) (3,528)'));
});

describe('两张距离表', () => {
  it('六张新图都认得出来', () => expect(TABLE.map(argmin)).toEqual([0, 2, 1, 2, 0, 1]));
  it('NEW6 是六张 528 格的图', () => expect([NEW6.length, ...new Set(NEW6.map((p) => p.length))]).toEqual([6, CELLS]));
  it('和自己比：对角线是 0，而且对称，和 NumPy 一样', () => {
    SELF.forEach((row, i) => row.forEach((d, j) => { expect(d).toBeCloseTo(ref.nearest.between[i][j], 9); expect(d).toBe(SELF[j][i]); }));
    FLAT_FRUITS.forEach((_, i) => expect(SELF[i][i]).toBe(0));
  });
});

it('内存：和 nbytes 一致', () => {
  expect(SIZES.map((n) => [bytes([n, n, CELLS]), bytes([n, n])])).toEqual(r.bytes);
  expect(SIZES.map((n) => human(bytes([n, n, CELLS])))).toEqual(['42.2 MB', '4.2 GB', '422 GB']);
  expect([human(bytes([1000, 1000])), human(bytes([1000, 1000, 8]))]).toEqual(['8 MB', '64 MB']);
});
it('猜的倍数和测出来的对得上', () => expect(Math.round(TIMING.loop / TIMING.vector)).toBe(33));
