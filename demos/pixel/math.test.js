import { describe, expect, it } from 'vitest';
import ref from '../fixtures/numpy-reference.json';
import { BANANA, CROPS, LIGHT, SHAPE, addRow, brighten, crop, cropCode, mask, reshape, sumRows, svg, thumb } from './math.js';
import { roadmap } from '../../docs/.vitepress/theme/roadmap.js';

const r = ref.pixel;

describe('开头的香蕉图和 NumPy 一致', () => {
  it('shape', () => expect(SHAPE).toEqual(r.shape));
  it.each(CROPS.map((c, i) => [cropCode(c.cut), c, i]))('%s', (_, c, i) => expect(crop(BANANA, c.cut)).toEqual(r.crops[i]));
  it('小测答案：香蕉把是 (8, 6)', () => expect([r.crops[0].length, r.crops[0][0].length]).toEqual([8, 6]));
  it('banana > 0', () => {
    expect(mask(BANANA)).toEqual(r.mask);
    expect(mask(BANANA).flat().filter(Boolean).length).toBe(r.count);
  });
  it('banana[banana > 0] = 9', () => expect(brighten(BANANA)).toEqual(r.bright));
  it('入口页的小图', () => {
    expect(reshape(BANANA, 44)).toEqual(r.reshape);
    expect(sumRows(BANANA)).toEqual(r.sum);
    expect(addRow(BANANA, LIGHT)).toEqual(r.add);
  });
});

it('合并格子以后，画出来的面积不变', () => {
  const area = [...svg(BANANA).matchAll(/width="(\d+)"/g)].reduce((s, m) => s + Number(m[1]), 0);
  expect(area).toBe(r.count);
});

it('每一节的小图都画得出来，而且不重样', () => {
  const pics = roadmap[0].items[0].children.map((p) => thumb(p.pic));
  expect(new Set(pics).size).toBe(6);
});
