import { describe, expect, it } from 'vitest';
import ref from '../fixtures/numpy-reference.json';
import { BANANA } from '../pixel/math.js';
import { BYTES, HOLES, QUIZ, READS, WIDTHS, X, insertOne, noneCode, places, resolve } from './math.js';

const r = ref.reshape;
const answer = (args) => { const got = resolve(X.length, args); return got.ok ? got.shape : null; };

describe('reshape 和 NumPy 一致', () => {
  it('用的是同样的 12 个数', () => expect(X).toEqual(r.x));
  it.each(HOLES.map((a, i) => [a.join(', '), a, i]))('-1：(%s)', (_, a, i) => expect(answer(a)).toEqual(r.holes[i]));
  it.each(QUIZ.map((q, i) => [q.code, q, i]))('小测：%s', (_, q, i) => expect(answer(q.args)).toEqual(r.quiz[i]));
  it('开头每一种宽度都排得满', () => { for (const w of WIDTHS) expect(BANANA.flat().length % w).toBe(0); });
  it('摊平的三个选项', () => expect(r.flat).toEqual([[24, 22], [528, 1], [528]]));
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
  it('改 b，x 跟着变，但还是一排', () => {
    expect(r.shared.x[0]).toBe(99);
    expect(r.shared.shape).toEqual([12]);
  });
});
