import { describe, expect, it } from 'vitest';
import ref from '../fixtures/numpy-reference.json';
import { place, stateAt } from '../pairs/math.js';
import { ANSWERS, KEPT, LOGS, LOSSES, MARKS, MODELS, P, QUIZ, TRUTH, Y, argmax, loss, losses, lossScene, mean, spread } from './math.js';

const r = ref.entropy;
const near = (a, b) => a.flat().forEach((v, i) => expect(v).toBeCloseTo(b.flat()[i], 12));

describe('2.7 的例子和 NumPy 一致', () => {
  it('一步步算', () => { near(LOGS, r.logs); near(KEPT, r.kept); near(LOSSES, r.losses); expect(mean(LOSSES)).toBeCloseTo(r.mean, 12); expect(Y).toEqual(r.Y); expect([P.length, ANSWERS]).toEqual([2, [0, 1]]); });
  it('曲线上的几个点', () => near(MARKS.map(loss), r.marks));
  it('6 张新图：没加 b、加上 b', () => MODELS.forEach((m, k) => { near(m.right, r.models[k].right); near(m.losses, r.models[k].losses); expect(m.mean).toBeCloseTo(r.models[k].mean, 12); }));
  it('按编号直接挑，和用独热向量加起来，结果一样', () => expect(r.pick).toBe(true));
  it('小测：最大的只有一个，和 NumPy 一样', () => QUIZ.forEach(({ P: p, answers }, i) => { const v = losses(p, answers); near(v, r.quiz[i]); expect(v.filter((x) => x === Math.max(...v))).toHaveLength(1); }));
});

describe('正文里说的几件事', () => {
  it('0 乘 log(0) 是 nan；先换掉 0 就好了；保护加在 log 后面会全变成 −1e-12', () => expect([r.zero, r.clipped, r.clamped]).toEqual(['nan', '0.0', '-1e-12']));
  it('0.795 的损失是 0.229，乱猜是 1.099，1e-12 是 27.6', () => near([loss(0.795), loss(1 / 3), loss(1e-12)].map((v) => Number(v.toFixed(3))), [0.229, 1.099, 27.631]));
  it('没加 b 只错第 3 张，它的损失最大；加上以后全对，平均损失降到三分之一左右', () => {
    expect([MODELS[0].hits, MODELS[1].hits, argmax(MODELS[0].losses), TRUTH[3]]).toEqual([5, 6, 3, 2]);
    expect(MODELS[1].mean / MODELS[0].mean).toBeCloseTo(0.34, 2);
  });
  it('小测第 1 题：猜对的那张损失反而更大', () => { const { P: p, answers } = QUIZ[1]; expect([argmax(p[0]) === answers[0], argmax(p[1]) === answers[1], argmax(losses(p, answers))]).toEqual([true, false, 0]); });
  it('开头三个概率，显示的两位小数加起来正好是 1', () => { for (let n = 1; n < 100; n++) expect(spread(n).reduce((s, v) => s + Number(v.toFixed(2)), 0)).toBeCloseTo(1, 12); });
});

it('动画：每一步都在框里，停下来时不互相盖住', () => {
  for (const width of [262, 296, 516]) {
    const { items, height, pitch } = lossScene(width, ['a', 'b']);
    for (let t = 0; t < 5; t++) {
      const seen = items.map((it) => { const s = stateAt(it, t); return { it, s, at: place(s, pitch) }; }).filter(({ s }) => s.o);
      seen.forEach(({ it, at: [x, y] }) => { expect(Math.min(x, y)).toBeGreaterThan(-0.01); expect(x + it.w).toBeLessThan(width + 0.01); expect(y + it.h).toBeLessThan(height + 0.01); });
      seen.forEach(({ it: a, at: [x, y] }, n) => seen.slice(n + 1).forEach(({ it: b, at: [u, v] }) => expect(x + a.w <= u + 0.2 || u + b.w <= x + 0.2 || y + a.h <= v + 0.2 || v + b.h <= y + 0.2).toBe(true)));
    }
  }
});
