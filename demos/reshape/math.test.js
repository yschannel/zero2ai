import { describe, expect, it } from 'vitest';
import ref from '../fixtures/numpy-reference.json';
import { BANANA } from '../pixel/math.js';
import { BYTES, HOLES, QUIZ, READS, WIDTHS, X, arc, insertOne, noneCode, layout, places, resolve } from './math.js';

const r = ref.reshape;
const answer = (args) => { const got = resolve(X.length, args); return got.ok ? got.shape : null; };

describe('reshape 和 NumPy 一致', () => {
  it('用的是同样的 12 个数', () => expect(X).toEqual(r.x));
  it.each(HOLES.map((a, i) => [a.join(', '), a, i]))('-1：(%s)', (_, a, i) => expect(answer(a)).toEqual(r.holes[i]));
  it.each(QUIZ.map((q, i) => [q.code, q, i]))('小测：%s', (_, q, i) => expect(answer(q.args)).toEqual(r.quiz[i]));
  it('开头每一种宽度都排得满', () => { for (const w of WIDTHS) expect(BANANA.flat().length % w).toBe(0); });
  it('摊平的三个选项', () => expect(r.flat).toEqual([[24, 22], [528, 1], [528]]));
});

describe('三步动画的摆法', () => {
  for (const shape of [[2, 6], [4, 3], [6, 2], [2, 2, 3], [3, 4]]) for (const width of [280, 640]) {
    it(`(${shape}) 宽 ${width}：不重叠、不出界，刀数对得上`, () => {
      for (const how of ['shelf', 'line', 'cut']) {
        const { at, cuts, height } = layout(shape, how, width);
        at.forEach((c, i) => {
          expect(c.x + c.w).toBeLessThanOrEqual(width + 0.01);
          expect(c.y + c.h).toBeLessThanOrEqual(height);
          if (i && at[i - 1].y === c.y) expect(c.x).toBeGreaterThan(at[i - 1].x + at[i - 1].w);
        });
        expect(cuts.length).toBe(how === 'cut' ? X.length / shape.at(-1) - 1 : 0);
        if (how === 'shelf') expect(new Set(at.map((c) => c.y)).size).toBe(X.length / shape.at(-1));
      }
    });
  }
});

it('三维：大框里套两个小框，每个小框装 6 个数', () => {
  const { at, frames } = layout([2, 2, 3], 'shelf', 280), inside = (c, f) => c.x > f.x && c.y > f.y && c.x + c.w < f.x + f.w && c.y + c.h < f.y + f.h;
  expect(frames.map((f) => at.filter((c) => inside(c, f)).length)).toEqual([12, 6, 6]);
  expect(at.map((c, i) => (inside(c, frames[1]) ? i : -1)).filter((i) => i >= 0)).toEqual([0, 1, 2, 3, 4, 5]);
});

it('箭头朝着跳的方向', () => {
  const xs = (t) => t.split(' ').map((p) => Number(p.split(',')[0]));
  for (const [a, b] of [[0, 4], [4, 5], [0, 2], [11, 10]]) {
    const [tip, l, r] = xs(arc(a, b, 300).tip);
    expect(Math.sign(tip - (l + r) / 2)).toBe(Math.sign(b - a));
  }
});

describe('插一个 1', () => {
  it('expand_dims 和 None 是一回事', () => [0, 1, 2].forEach((k) => {
    expect(insertOne([3, 4], k)).toEqual(r.insert[k]);
    expect(insertOne([3, 4], k)).toEqual(r.none[k]);
  }));
  it('写法', () => expect([0, 1, 2].map((k) => noneCode(2, k))).toEqual(['m[None, :, :]', 'm[:, None, :]', 'm[:, :, None]']));
  it('横竖', () => expect(r.direction).toEqual([[4], [1, 4], [4, 1]]));
});

describe('同一排内存，不同的读法', () => {
  it.each(READS.map((v, i) => [v.code, v, i]))('%s', (_, v, i) => {
    const got = places(v).map((row) => row.map((p) => X[p]));
    expect(v.shape).toEqual(r.reads[i].shape);
    expect(v.step.map((n) => n * BYTES)).toEqual(r.reads[i].strides);
    expect(v.shape.length === 1 ? got[0] : got).toEqual(r.reads[i].values);
    expect(r.reads[i].view).toBe(true);
  });
  it('正文里写的步长和字节数', () => expect([1, 3, 4].map((i) => r.reads[i].strides)).toEqual([[32, 8], [16], [-8]]));
  it('改 b，x 跟着变，但还是一排', () => {
    expect(r.shared.x[0]).toBe(99);
    expect(r.shared.shape).toEqual([12]);
  });
});
