import { describe, expect, it } from 'vitest';
import ref from '../fixtures/numpy-reference.json';
import { squares } from '../matmul/math.js';
import { FLAT_FRUITS, KNOWN4 } from '../nearest/math.js';
import { D, Q, place, stateAt } from '../pairs/math.js';
import { ANSWER, B4, FAIR, FRUIT_B, O4, ONE, PLAIN, PRODUCTS, QUIZ, SCORES, TRUTH, W, argmax, batchScene, brush, scoreScene, scores } from './math.js';

const r = ref.linear;

describe('2.4 的例子和 NumPy 一致', () => {
  it('W @ x', () => expect([PRODUCTS.map((row) => row.map((v) => v + 0)), SCORES]).toEqual([r.products, r.scores]));
  it('Q @ W.T + b', () => expect([B4, O4]).toEqual([r.b, r.O]));
  it('小测每一题，最高的只有一个', () => QUIZ.forEach(({ x, W: w, b }, i) => {
    const o = scores(w, x, b);
    expect(o).toEqual(r.quiz[i]);
    expect(o.filter((v) => v === Math.max(...o))).toHaveLength(1);
  }));
  it('见过的三张图的 b', () => expect(FRUIT_B).toEqual(r.fruitB));
});

describe('正文里说的几件事', () => {
  it('直接拿见过的图当权重，只错第 3 张；加上 b 就全对', () => {
    expect(PLAIN.map(argmax)).toEqual([0, 2, 1, 1, 0, 1]);
    expect(FAIR.map(argmax)).toEqual(TRUTH);
    expect([FAIR[3], FAIR[4]]).toEqual([[146, 846.5, 1635], [1133, -1561.5, -332]]);
  });
  it('小例子：没加 b 第 1 张给了香蕉，加上以后是苹果，和离得最近的一致', () => {
    expect(argmax([70, 38, 64])).toBe(0);
    expect(O4.map(argmax)).toEqual(D.map((row) => row.indexOf(Math.min(...row))));
  });
  it('W 是见过的图、b 是负的平方和的一半时，得分最高的就是离得最近的', () => expect(r.same).toBe(true));
  it('拓展里的验算：得分 =（新图的平方和 − 距离的平方）/ 2', () => { expect(squares([Q[1], ...KNOWN4])).toEqual([40, 125, 37, 124]); expect(O4[1]).toEqual([25, 1, 36].map((d) => (40 - d) / 2)); });
  it('涂法答案：香蕉正分，另外两个是负的', () => expect(scores(FLAT_FRUITS, ANSWER).map(Math.sign)).toEqual([1, -1, -1]));
  it('苹果亮的格子最多，偏置也扣得最多', () => { const lit = FLAT_FRUITS.map((f) => f.filter(Boolean).length); expect([argmax(lit), FRUIT_B.indexOf(Math.min(...FRUIT_B))]).toEqual([1, 1]); });
  it('刷子只改碰到的格子', () => { const w = brush(ANSWER.map(() => 0), [5, 5], [5, 8], -1); expect([w[5 * 24 + 6], w[0], Math.max(...w)]).toEqual([-1, 0, 0]); });
  it('参数一共 1587 个', () => expect(3 * FLAT_FRUITS[0].length + 3).toBe(1587));
  it('shape 对得上', () => expect([ONE.length, W.length, W[0].length]).toEqual([4, 3, 4]));
});

const names = { x: 'x', Q: ['a', 'b'], W: ['a', 'b', 'c'], b: 'b' };
it.each([['score', scoreScene, 4], ['batch', batchScene, 6]])('动画 %s：每一步都在框里，停下来时不互相盖住', (_, make, n) => {
  for (const width of [262, 296, 516]) {
    const scene = make(width, names);
    for (let t = 0; t < n; t++) {
      const seen = [];
      scene.items.forEach((it) => {
        expect(it.at).toHaveLength(n);
        const s = stateAt(it, t), [x, y] = place(s, scene.pitch);
        if (!s.o || it.kind === 'name') return;
        expect(x).toBeGreaterThan(-0.01); expect(y).toBeGreaterThan(-0.01);
        expect(x + it.w).toBeLessThan(width + 0.01); expect(y + it.h).toBeLessThan(scene.height + 0.01);
        if (it.kind !== 'slot') seen.push([x, y, it.w, it.h].map((v) => Math.round(v * 10) / 10));
      });
      const unique = [...new Map(seen.map((v) => [v.join(), v])).values()];
      unique.forEach(([x, y, w, h], a) => unique.slice(a + 1).forEach(([u, v, w2, h2]) => expect(x + w <= u + 0.2 || u + w2 <= x + 0.2 || y + h <= v + 0.2 || v + h2 <= y + 0.2).toBe(true)));
    }
  }
});
