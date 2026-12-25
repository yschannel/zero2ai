import { describe, expect, it } from 'vitest';
import ref from '../fixtures/numpy-reference.json';
import { D, sums, stateAt, place } from '../pairs/math.js';
import { A, ASKS, B, G, GAPS, NEAR, OVERLAP, QQ, SHAPES, TIMING, XX, assembleScene, direct, expanded, matmul, matmulScene, normsScene } from './math.js';

const r = ref.matmul;

describe('2.3 的例子和 NumPy 一致', () => {
  it('Q @ X.T 和两个平方和', () => expect([G, QQ, XX]).toEqual([r.G, r.qq, r.xx]));
  it('一列 + 一排 − 2G，就是上一节的距离', () => {
    expect(QQ.map((q, i) => XX.map((x, j) => q + x - 2 * G[i][j]))).toEqual(r.D2);
    expect([sums, D]).toEqual([r.D2, r.D]);
  });
  it('香蕉和三张图的点积', () => expect(OVERLAP.map(([, n]) => n)).toEqual(r.overlap));
  it('每一对 shape 的结果', () => expect(SHAPES.map((s) => s.out)).toEqual(r.shapes));
  it('小测里的 A @ B，每一题的位置都在表里', () => {
    expect(matmul(A, B)).toEqual(r.AB);
    ASKS.forEach(([i, j]) => expect(r.AB[i][j]).toBeDefined());
  });
  it('diff @ diff 会报错，Kagami 说的那个', () => expect(r.diffAt).toContain('ValueError'));
  it('用 @ 大约快 5 倍', () => expect(Math.round(TIMING.broadcast / TIMING.matmul)).toBe(5));
});

it('精度：两种算法的每一位都和 NumPy 一样，最后真的是负数', () => {
  expect(GAPS.map((g) => [direct(NEAR, NEAR + g), expanded(NEAR, NEAR + g)])).toEqual(r.precision);
  expect(expanded(NEAR, NEAR + GAPS.at(-1))).toBeLessThan(0);
  expect(r.clipped).toEqual([0, 0, 4]);
  expect(r.nan).toEqual([true, true, true, true, true]);
});

describe('动画', () => {
  it.each([['multiply', matmulScene, 8], ['norms', normsScene, 3], ['assemble', assembleScene, 5]])('%s：每一步都在框里', (_, make, n) => {
    for (const W of [262, 296, 516]) {
      const scene = make(W);
      scene.items.forEach((it) => {
        expect(it.at).toHaveLength(n);
        for (let t = 0; t < n; t++) {
          const s = stateAt(it, t), [x, y] = place(s, scene.pitch);
          if (!s.o || it.kind === 'frame') continue;
          expect(x).toBeGreaterThan(-0.01); expect(y).toBeGreaterThan(-0.01);
          expect(x + it.w).toBeLessThan(W + 0.01); expect(y + it.h).toBeLessThan(scene.height + 0.01);
        }
      });
    }
  });
  it('Q @ X.T 停下来的时候，格子不互相盖住', () => {
    const scene = matmulScene(296), size = scene.items.find((it) => it.kind === 'pic').w;
    for (const t of [1, 2, 3, 4, 7]) {
      const spots = scene.items.filter((it) => ['pic', 'num', 'out'].includes(it.kind) && it.at[t].o).map((it) => place(stateAt(it, t), scene.pitch).map((v) => Math.round(v * 10) / 10));
      const unique = [...new Map(spots.map((s) => [s.join(), s])).values()]; // 抄的那一份还没走开时，和原来的正好重合
      unique.forEach(([x, y], a) => unique.slice(a + 1).forEach(([u, v]) => expect(Math.max(Math.abs(x - u), Math.abs(y - v))).toBeGreaterThan(size - 0.2)));
    }
  });
});
