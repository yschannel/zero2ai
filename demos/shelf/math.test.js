import { describe, expect, it } from 'vitest';
import ref from '../fixtures/numpy-reference.json';
import { formatShape } from '../axis/math.js';
import { CHANGES, COLS, EXPERIMENTS, FILTERS, FLAT, M, ROWS, X, cutCode, cutShape, linspace01, nonzero, pickIndex, takeAt } from './math.js';

const r = ref.shelf;

describe('造数组', () => {
  it('arange 不要终点', () => { for (const c of r.arange) expect(pickIndex(2, 10, c.step)).toEqual(c.result); });
  it('linspace 两头都要', () => { for (const c of r.linspace) linspace01(c.n).forEach((v, i) => expect(v).toBeCloseTo(c.result[i])); });
});

describe('切片', () => {
  it('一排数', () => { for (const c of r.slices) expect(pickIndex(...c.args).map((i) => X[i])).toEqual(c.result); });
  it('书柜里的写法和 shape', () => {
    for (const c of r.cuts) {
      expect(cutCode(c.cut)).toBe(c.code);
      expect(cutShape(c.cut)).toEqual(c.shape);
    }
    expect(r.cuts.length).toBeGreaterThan(80);
  });
  it('差一个逗号', () => {
    expect(M.slice(0, 2).map((row) => row[1])).toEqual(r.comma);
    expect(M.slice(0, 2)[1]).toEqual(r.chain);
  });
});

describe('按条件取', () => {
  it.each(FILTERS.map((f, i) => [f.code, f, i]))('m[%s]', (_, f, i) => expect(FLAT.filter(f.test)).toEqual(r.filters[i]));
  it('nonzero 给的是位置', () => expect(nonzero((n) => n > 8)).toEqual(r.nonzero));
  it('m > 6 的 shape 和 m 一样', () => expect(formatShape([ROWS, COLS])).toBe(formatShape(r.maskShape)));
});

describe('m 会不会变', () => {
  it.each(CHANGES.map((c, i) => [c.code, c, i]))('%s', (_, c, i) => expect(c.changes).toBe(r.changes[i]));
  it('两个实验', () => EXPERIMENTS.forEach((e, i) => {
    expect(e.shared).toBe(r.experiments[i].changes);
    expect(e.where.map((k) => FLAT[k])).toEqual(r.experiments[i].taken);
  }));
});

it('按单子取数', () => {
  ref.shelf.lists.forEach(({ at, result }) => expect(takeAt(M[0], at)).toEqual(result));
  expect(ref.shelf.listShares).toBe(false); // 正文说：单子抄写
});
