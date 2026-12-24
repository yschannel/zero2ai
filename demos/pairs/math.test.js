import { describe, expect, it } from 'vitest';
import ref from '../fixtures/numpy-reference.json';
import { FLAT_FRUITS, argmin } from '../nearest/math.js';
import { CELLS, COL, D, NEW6, QUIZ, ROW, SELF, SIZES, TABLE, TIMING, bytes, diff, human, pairScene, place, spreadScene, squared, stateAt, sums } from './math.js';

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
  it('正文里说的：香蕉和苹果最远，香蕉和樱桃最近', () => {
    const [apple, cherry, other] = [SELF[0][1], SELF[0][2], SELF[1][2]];
    expect([Math.max(apple, cherry, other), Math.min(apple, cherry, other)]).toEqual([apple, cherry]);
  });
});

it('内存：和 nbytes 一致', () => {
  expect(SIZES.map((n) => [bytes([n, n, CELLS]), bytes([n, n])])).toEqual(r.bytes);
  expect(SIZES.map((n) => human(bytes([n, n, CELLS])))).toEqual(['42.2 MB', '4.2 GB', '422 GB']);
  expect([human(bytes([1000, 1000])), human(bytes([1000, 1000, 8]))]).toEqual(['8 MB', '64 MB']);
});
it('猜的倍数和测出来的对得上', () => expect(Math.round(TIMING.loop / TIMING.vector)).toBe(33));

describe('变换动画', () => {
  const it0 = (scene) => scene.items.find((it) => it.top).w; // 一个格子的边长
  const at = (scene, it, t) => place(stateAt(it, t), scene.pitch);
  it.each([['spread', spreadScene], ['pair', pairScene]])('%s：每一步都在框里，窄屏也不出界', (_, make) => {
    for (const W of [280, 296, 516]) {
      const scene = make(W), n = scene.items[0].at.length;
      scene.items.forEach((it) => {
        expect(it.at).toHaveLength(n);
        it.at.forEach((s, t) => {
          if (!s.o) return;
          const [x, y] = at(scene, it, t);
          expect(x).toBeGreaterThan(-0.01); expect(y).toBeGreaterThan(-0.01);
          expect(x + it.w).toBeLessThan(W + 0.01); expect(y + it.h).toBeLessThan(scene.height + 0.01);
        });
      });
    }
  });
  it('转到一半也不会顶出卡片（两边各有 22px 的留白）', () => {
    for (const W of [280, 296]) {
      const scene = pairScene(W);
      for (let t = 0; t <= 1; t += 0.05) scene.items.filter((it) => it.kind === 'pic').forEach((it) => {
        const s = stateAt(it, t), half = (it.w / 2) * (Math.abs(Math.cos((s.a * Math.PI) / 180)) + Math.abs(Math.sin((s.a * Math.PI) / 180)));
        expect(place(s, scene.pitch)[0] + it.w / 2 + half).toBeLessThan(W + 22);
      });
    }
  });
  it('转动时整条绕着第 0 格转，长度不变', () => {
    const scene = spreadScene(296), strip = scene.items.filter((it) => it.kind === 'q' && it.top);
    for (const t of [0, 0.3, 0.5, 1]) {
      const [[x0, y0], , [x2, y2]] = strip.map((it) => at(scene, it, t));
      expect(Math.hypot(x2 - x0, y2 - y0)).toBeCloseTo(2 * scene.pitch);
    }
  });
  it('铺开以后，没有两个格子叠在一起', () => {
    for (const [make, t] of [[spreadScene, 2], [spreadScene, 3], [pairScene, 2], [pairScene, 3]]) {
      const scene = make(296), spots = scene.items.filter((it) => it.at[t].o && it.kind !== 'minus').map((it) => at(scene, it, t));
      spots.forEach(([x, y], a) => spots.slice(a + 1).forEach(([u, v]) => expect(Math.max(Math.abs(x - u), Math.abs(y - v))).toBeGreaterThan(it0(scene) - 0.01)));
    }
  });
});
