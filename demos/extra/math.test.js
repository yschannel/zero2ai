import { expect, it } from 'vitest';
import ref from '../fixtures/numpy-reference.json';
import { LISTS, NUMS, ORDERS, SORTS } from './math.js';

const r = ref.extra;
const nums = (s) => s.match(/-?\d+/g).map(Number);

it('列表和数组的三组对比', () => {
  const [index, slice, shape] = LISTS;
  expect([index.list[1], index.array[1]]).toEqual([r.listIndex, String(r.arrayIndex)]);
  expect([nums(slice.list[1]), nums(slice.array[1])]).toEqual([r.listAfter, r.arrayAfter]);
  expect([shape.list[1], nums(shape.array[1])]).toEqual([r.listReshape, r.arrayReshape.flat()]);
});
it('三种排序', () => {
  expect(SORTS.map((s) => s.got)).toEqual([r.sorted, r.inplace, r.argsort]);
  expect(SORTS.map((s) => s.after)).toEqual([NUMS, r.sorted, NUMS]);
});
it('两种放法', () => expect(ORDERS.map((o) => o.rows)).toEqual([r.orderC, r.orderF]));
it('正文里写的结果', () => {
  expect(r.joined).toEqual([1, 2, 3, 4, 5, 6]);
  expect([r.shares, r.contiguous]).toEqual([[true, false], [false, true]]);
  expect([r.zeros, r.mixed, r.comma]).toEqual(['[0. 0. 0.]', '[1.  2.  3.5]', ['int', 'tuple']]);
});
