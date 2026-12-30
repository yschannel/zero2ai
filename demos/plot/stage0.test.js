// 第 3 到 5 章：互动图里的计算和 NumPy 一致，正文里写的数也都对得上。
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import ref from '../fixtures/numpy-reference.json';
import new6 from '../fixtures/new6.json';
import { NEW6 } from '../pairs/math.js';
import { BOTTOM, DEAD, G0, SLICE_STARTS, SLICE_STEP, SPOT, hill, hillGrad, lossAt, report, slice, slopeAlong, strideAt, walk, HILL_STARTS, HILL_RATE } from '../gradient/math.js';
import { CURVE, EXACT, PARAMS, PICK, measure, moved, partsOf, rightDigits, slopes } from '../numeric/math.js';
import { BEST as PRICE, BIG, ONE, X as ORDERS, Y as PAID, errors as residuals, gradOf as slopeFrom, loss as priceLoss, one, terms } from '../residual/math.js';
import { FIT, LINE, LINEAR, MARKS, RIPE, WAYS, cross, crossSlope, run as roll, scoreOf, slopeOfSigmoid, straight, trail } from '../saturate/math.js';
import { E as SMALL_E, ERR, G, PICS, SMALL_W, X as X4, scoresOf, SCORES, SEEN, TRUTH, compare, lossOfScores, mixed, push } from '../blame/math.js';
import { CASES, COUNT, RIGHT, byScale } from '../check/math.js';
import { TABLE, chance } from '../likelihood/math.js';
import { like, logL, logsum, product, pushes } from '../mle/math.js';
import { BEST as BELL, BUILD, DATA, area, logLike, crossOf, partsOf as bellParts, sampler, slab, splitOf } from '../gauss/math.js';
import { BESTW, BUY, TOP, TWO, either, fixed, nll, score as scoreAll, squares } from '../origin/math.js';
import { DATA as TOSSES, bell, bestW, curve, peak, penalty, total } from '../prior/math.js';
import { BEST, FLOOR, HAT, NOBIAS, grad, mse } from '../linreg/math.js';
import { A as AA, BEST3, BEST4, C as CC, FLOOR4, JIN3, KG3, KGA, KGC, ONE3, Y3, inner, lay, miss, mse4, rest, slopes4 } from '../normal/math.js';
import { CBEST, CMAX, LIMIT, STEEP, cross as entropyAt, crossBend, crossRun, factor, meanBend, ring, run, shrink } from '../descent/math.js';
import { JIN, KM0, METER, setting, standardize, std, steepOf } from '../scale/math.js';
import { APART, BLEND, DEMO, POINTS, accuracy, loss, prob, run as fitLine, size } from '../logistic/math.js';
import { RATE, TEST, blankModel, chances, gradOf, lossOf, score, stepDown, trainSet } from '../train/math.js';
import LONE from '../train/one.json';
import { CELLS, KNOWN, clamp, fix, mean, norm, sigmoid } from './math.js';

const r3 = ref.ch3, r45 = ref.ch45;
const near = (a, b, n = 9) => { const [x, y] = [a, b].map((v) => [v].flat(Infinity)); expect(x.length).toBe(y.length); x.forEach((v, i) => expect(v).toBeCloseTo(y[i], n)); };

it('Python 用的 6 张新图，就是页面上那 6 张', () => expect(NEW6).toEqual(new6));

describe('第 3 章', () => {
  it('3.1 梯度下降：每个起点的箭头都看得清，第一步都往下，最后停在某个坑底', () => {
    const ends = HILL_STARTS.map((start) => {
      let p = start; expect(Math.hypot(...hillGrad(...p))).toBeGreaterThan(0.7); expect(Math.hypot(...hillGrad(...p))).toBeLessThan(1.3);
      for (let i = 0; i < 40; i++) { const g = hillGrad(...p), next = p.map((v, k) => v - HILL_RATE * g[k]); if (!i) expect(hill(...next)).toBeLessThan(hill(...p)); p = next; }
      expect(Math.hypot(...hillGrad(...p))).toBeLessThan(1e-3); return hill(...p) < 0.9;
    });
    expect(new Set(ends).size).toBe(2); // 有的到最低点，有的停在局部最小值
  });

  it('3.1：全 0 时的梯度，走几步以后的损失和对了几张', () => {
    near(G0.W.map((w) => [...w]), r3.g0);
    expect(DEAD).toBe(r3.dead);
    for (const [n, L, hits] of r3.walk.slice(1)) { const { loss, guess } = report(walk(n)); expect(loss).toBeCloseTo(L, 9); expect(guess.filter((g, i) => g === [0, 2, 1, 2, 0, 1][i]).length).toBe(hits); }
    expect(r3.walk[1][2]).toBe(5);
  });
  it('3.1：沿任何方向量出的斜率，都等于 ‖∇L‖ cos φ；一阶近似的预测', () => {
    for (const at of [[0.95, -0.75], [-1.5, 1], [2, 2]]) { const g = hillGrad(...at), base = Math.atan2(g[1], g[0]); for (let d = -180; d <= 180; d += 15) expect(slopeAlong(at, base + (d * Math.PI) / 180)).toBeCloseTo(Math.hypot(...g) * Math.cos((d * Math.PI) / 180), 6); }
    expect(Math.hypot(...hillGrad(...BOTTOM))).toBeLessThan(1e-3);
    // 开头那条曲线：一步 0.4，两个起点都能走到最低点，左右都比它高
    expect(slice(-1)).toBeLessThan(slice(-1.4)); expect(slice(-1)).toBeLessThan(slice(-0.6));
    for (const w of SLICE_STARTS) expect(Math.abs(Math.round((w + 1) / SLICE_STEP) * SLICE_STEP - (w + 1))).toBeLessThan(1e-9);
    // 学习率：小的时候预测准，0.65 上下降得最多，1.4 已经比原来高
    const tiny = strideAt(0.05), line = (lr) => tiny.now - lr * tiny.size ** 2; expect(Math.abs(line(0.05) - tiny.after)).toBeLessThan(0.01);
    expect(strideAt(0.65).after).toBeLessThan(strideAt(0.45).after); expect(strideAt(0.65).after).toBeLessThan(strideAt(0.9).after); expect(strideAt(1.4).after).toBeGreaterThan(tiny.now);
    // 误差是高阶无穷小：除以距离以后，步子越小越接近 0
    const ratio = (lr) => (strideAt(lr).after - line(lr)) / (lr * tiny.size); for (let lr = 0.05; lr < 1.5; lr += 0.05) expect(ratio(lr)).toBeLessThan(ratio(lr + 0.05)); expect(Math.abs(ratio(0.001))).toBeLessThan(0.001);
    // 直线会算出负的损失，真的损失不会
    expect(line(1)).toBeLessThan(0); for (let lr = 0; lr <= 1.5; lr += 0.05) expect(strideAt(lr).after).toBeGreaterThan(0);
    // 每个方向的方向导数，都是两个偏导数按 u 的两段加起来
    for (const d of [0, 20, 90, 200, 315]) { const t = (d * Math.PI) / 180, g = hillGrad(...SPOT); expect(slopeAlong(SPOT, t)).toBeCloseTo(g[0] * Math.cos(t) + g[1] * Math.sin(t), 5); }
    expect((lossAt(200, 1e-4) - lossAt(200, -1e-4)) / 2e-4).toBeCloseTo(G0.W[0][200], 6);
    const size2 = [...G0.W, G0.b].reduce((s, w) => s + norm(w) ** 2, 0);
near([Math.sqrt(size2), 0.001 * size2, 0.0001 * size2], [25.02, 0.626, 0.0626], 2);
    near([0.001, 0.0001].map((lr) => Math.log(3) - report(walk(1, lr)).loss), [0.509, 0.0615], 3);
  });
  it('3.2：三种差分、拧的是最陡的那个权重、误差中间最低', () => {
    const s = slopes(0.1); near([s.forward, s.backward, s.central], [12.61, 11.41, 12.01]);
    near([EXACT.W[0][PICK], PICK], [r3.pick, r3.pickAt]);
    expect((moved(1e-5) - moved(-1e-5)) / 2e-5).toBeCloseTo(r3.pick, 8);
    expect(CURVE.reduce((b, c) => (c.central < b.central ? c : b)).p).toBe(6);
    CURVE.slice(0, 8).forEach((c) => expect(c.central).toBeLessThan(c.forward));
    // 公式的每一段加起来，就是量出来的斜率
    for (const e of [0.05, 0.3, 1]) { const { real, bend, rest } = partsOf(e), m = slopes(e); near([m.forward, m.backward, m.central, (m.forward + m.backward) / 2], [real + bend + rest, real - bend + rest, real + rest, m.central]); }
    near([slopes(0.01).forward, slopes(0.01).central], [12.0601, 12.0001]);
    // 对的位数：先变多，后变少，最多的在 1e-5 到 1e-7
    const right = Array.from({ length: 15 }, (_, i) => rightDigits(i + 1)), top = right.indexOf(Math.max(...right)) + 1; expect(top).toBeGreaterThanOrEqual(5); expect(top).toBeLessThanOrEqual(7); expect(right[1]).toBeLessThan(right[4]); expect(right[11]).toBeLessThan(right[6]);
    // 一格一格量出来的，就是 3.1 的梯度
    expect(PARAMS).toBe(1587); for (const i of [0, 300, 700, 1200, 1583]) expect(measure(i)).toBeCloseTo(G0.W[Math.floor(i / CELLS)][i % CELLS], 6); expect(measure(1585)).toBeCloseTo(G0.b[1], 6);
  });
  it('3.3：误差、损失、梯度，和一条条路加起来；最好的两个权重', () => {
    for (const { w, r, loss: L, grad: g } of r3.residual) near([residuals(w), priceLoss(w), slopeFrom(ORDERS, residuals(w))], [r, L, g]);
    near(PRICE, r3.best); expect(priceLoss(PRICE)).toBeCloseTo(0, 12);
    near([BIG.r, slopeFrom(BIG.X, BIG.r)], [r3.big.r, r3.big.grad]); near([BIG.r, slopeFrom(BIG.X, BIG.r)], [[-1, 3, -2, 2], [6, -1, 3]]); // 图里的数
    near(terms(BIG.X, BIG.r, 0), [-1, 9, -4, 8]);
    expect([ORDERS[1][0], PAID[1]]).toEqual([ONE.x, ONE.y]);
    for (const w of [0, 0.7, 2, 3]) { expect((one(w + 1e-6).L - one(w - 1e-6).L) / 2e-6).toBeCloseTo(one(w).dLdw, 5); expect(one(w).dLdw).toBeCloseTo(one(w).dLdr * one(w).drdw, 12); }
  });
  it('3.4：表格里的数；两段相乘；从 −6 出发，交叉熵走得到，平方误差走不动；开头的直线出界，过了 σ 就不出界', () => {
    near([MARKS.map(sigmoid), MARKS.map(slopeOfSigmoid), MARKS.map(WAYS.mse.slope), MARKS.map(WAYS.ce.slope)], [r3.saturate.p, r3.saturate.ds, r3.saturate.mse, r3.saturate.ce]);
    for (const w of Object.values(WAYS)) for (const z of [-7, -2, 0, 3]) { expect(w.first(z) * slopeOfSigmoid(z)).toBeCloseTo(w.slope(z), 12); expect((w.loss(z + 1e-5) - w.loss(z - 1e-5)) / 2e-5).toBeCloseTo(w.slope(z), 7); }
    expect(roll('ce', -6, 300, 0.12)).toBeGreaterThan(1);
    expect(roll('mse', -6, 300, 0.12)).toBeLessThan(-3);
    // 正文里一步步的推导，每个等号两边都一样
    for (const z of [-6, -1, 0.3, 4]) { const p = sigmoid(z), e = Math.exp(-z); expect(e / (1 + e) ** 2).toBeCloseTo(slopeOfSigmoid(z), 12); expect(e / (1 + e)).toBeCloseTo(1 - p, 12);
      for (const y of [0, 1]) { expect(cross(y, z)).toBeCloseTo(-y * Math.log(p) - (1 - y) * Math.log(1 - p), 9); near([(-y / p + (1 - y) / (1 - p)) * p * (1 - p), -y * (1 - p) + (1 - y) * p, (cross(y, z + 1e-5) - cross(y, z - 1e-5)) / 2e-5], Array(3).fill(crossSlope(y, z)), 7); } }
    // 两张图对比：同一个起点，同样的学习率和步数，线性回归到底了，加了 σ 的几乎没动
    const L = trail(LINEAR, -6), S = trail(WAYS.mse, -6); expect(L.length).toBe(41); expect(L.at(-1)).toBeCloseTo(1, 2); expect(S.at(-1) + 6).toBeGreaterThan(0); expect(S.at(-1) + 6).toBeLessThan(0.03); expect(LINEAR.slope(-6)).toBe(-14);
    near([LINE, FIT], [r3.line, r3.fit], 1e-4); // 线真是最小二乘算的，得分真是逻辑回归训练出来的
    expect(straight(9)).toBeCloseTo(1.16, 2); expect(straight(1)).toBeCloseTo(-0.05, 2); // 数据里最黄、最青的两根都出界
    for (const [x] of RIPE) { const p = sigmoid(scoreOf(x)); expect(p).toBeGreaterThan(0); expect(p).toBeLessThan(1); expect((1 - p) / p).toBeCloseTo(Math.exp(-scoreOf(x)), 9); }
  });
  it('3.5：推得分的力，是概率减答案；小表格；误差表混出来就是梯度；量的和算的对得上', () => {
    SCORES.forEach((_, j) => { const at = (e) => lossOfScores(SCORES.map((v, k) => v + (k === j ? e : 0)), 0); expect((at(1e-6) - at(-1e-6)) / 2e-6).toBeCloseTo(push(SCORES, 0)[j], 6); });
    expect(push(SCORES, 0).reduce((a, b) => a + b, 0)).toBeCloseTo(0, 12); expect(SEEN[3][TRUTH[3]]).toBeCloseTo(0.795, 3);
    near(G, r3.G); near(SMALL_E, r3.small);
    // 动一个权重：只有第 k 个得分变，变的正好是 X_ij
    X4[0].forEach((x, j) => SMALL_W.forEach((_, k) => { const W = SMALL_W.map((w) => [...w]); W[k][j] += 1; near(scoresOf(0, W).map((v, m) => v - scoresOf(0)[m]), [0, 1].map((m) => (m === k ? x : 0))); }));
    // 误差表：4 张图 × 3 个答案；第 k 列当比例混图，除以 4，就是第 k 套权重的梯度
    near(ERR, r3.mix.E); expect(PICS.length).toBe(4); ERR.forEach((row) => expect(row.reduce((a, b) => a + b, 0)).toBeCloseTo(0, 12));
    near([0, 1, 2].map((k) => mixed(k).map((v) => v / 4)), r3.mix.grad);
    // 推导的每一步：ℓ = −ln p_c = −o_c + ln S；ln S 对 o_k 求导是 p_k
    { const S = (o) => o.reduce((a, v) => a + Math.exp(v), 0), p = push(SCORES, 0).map((v, k) => v + (k === 0 ? 1 : 0)); expect(lossOfScores(SCORES, 0)).toBeCloseTo(-SCORES[0] + Math.log(S(SCORES)), 12);
      SCORES.forEach((_, k) => { const at = (e) => Math.log(S(SCORES.map((v, m) => v + (m === k ? e : 0)))); expect((at(1e-6) - at(-1e-6)) / 2e-6).toBeCloseTo(p[k], 6); }); }
    let now = 0; const r = compare(() => now++, 1); expect(r.gap).toBeLessThan(1e-6);
  });
  it('3.6：五份作业的相对误差', () => { for (const { bug, rel } of CASES) if (rel !== null) expect(rel).toBeCloseTo(r3.check[bug], 6); expect(r3.check.ok).toBeLessThan(1e-9); near([byScale(COUNT), byScale(0.5), byScale(-1)], [5 / 7, 1 / 3, 1]); expect(norm(RIGHT)).toBeCloseTo(r3.norm, 9); });
});

describe('第 4 章', () => {
  it('4.1：表；横着加是 1，竖着不是', () => { near(TABLE, r45.table); TABLE.forEach((row) => expect(row.reduce((a, b) => a + b)).toBeCloseTo(1, 12)); expect(chance([1, 1, 0], 0.5)).toBe(0.125); });
  it('4.2：0.5 乘 1075 次就没了，相加没事；7 正 3 反的最高点是 0.7', () => {
    expect([product(1074) > 0, product(1075)]).toEqual([true, 0]); expect(logsum(1200)).toBeCloseTo(-831.78, 2); expect(r45.zero).toBe('nan'); expect(0.5 ** 5).toBeCloseTo(0.03, 2);
    near([like(0.7), logL(0.7, 7, 10), pushes(0.4).slope], [r45.toss.like, r45.toss.log, r45.toss.slope]); expect(Math.log(like(0.6))).toBeCloseTo(logL(0.6, 7, 10), 12); expect(pushes(0.7).slope).toBeCloseTo(0, 12);
    for (const p of [0.69, 0.71]) expect(logL(p, 7, 10)).toBeLessThan(logL(0.7, 7, 10));
  });
  it('4.3：最好的钟；第三步以前面积不是 1，第四步是；两样扣的加起来就是 ln L', () => {
    near([BELL.mu, BELL.v, logLike(DATA, BELL.mu, BELL.s), logLike(DATA, 170, 9)], [r45.gauss.mu, r45.gauss.var, r45.gauss.best, r45.gauss.off]);
    expect([BELL.mu.toFixed(1), BELL.s.toFixed(1)]).toEqual(['141.5', '14.3']); // 正文里写到的
    expect(area((x) => BUILD[3](x, 1, 0.7))).toBeCloseTo(1, 6); expect(area(BUILD[0])).toBeCloseTo(Math.sqrt(Math.PI), 6);
    for (const [m, s] of [[165, 10], [130, 30]]) { const { fat, far } = bellParts(DATA, m, s); expect(-fat - far).toBeCloseTo(logLike(DATA, m, s), 10); }
  });
  it('4.3：宽度越小，概率 ÷ 宽度越接近密度', () => {
    near([slab(15).p, slab(15).height], [r45.gauss.slab, r45.gauss.height], 6);
    const gap = [16, 8, 4, 2, 1].map((h) => Math.abs(slab(h).rest / h)); gap.slice(1).forEach((g, i) => expect(g).toBeLessThan(gap[i])); expect(gap[4]).toBeLessThan(0.001);
  });
  it('4.3：除以 n 平均偏小 4/5', () => { const draw = sampler(7), v = mean(Array.from({ length: 20000 }, () => draw().v)); expect(v / 100).toBeCloseTo(0.8, 1); near([r45.gauss.bias / 100, r45.gauss.fair / 100], [0.8, 1], 1); });
  it('4.3：S = Ŝ + n(μ̂ − μ)²；期望正好是 n、n − 1、1 份 σ²', () => {
    const draw = sampler(3); for (let i = 0; i < 50; i++) { const s = splitOf(draw().xs); expect(s.hat + s.gap).toBeCloseTo(s.all, 8); expect(crossOf(s.d).flat().reduce((a, b) => a + b) / 25).toBeCloseTo(s.c ** 2, 8); }
    // 不靠抽样：每个 d 是 −1 或 1，各一半，σ² = 1。把所有可能的结果全列出来求平均
    for (const n of [2, 3, 5]) { const all = Array.from({ length: 2 ** n }, (_, k) => splitOf(Array.from({ length: n }, (_, i) => ((k >> i) & 1 ? 1 : -1)))); near(['all', 'hat', 'gap'].map((key) => mean(all.map((s) => s[key]))), [n, n - 1, 1]); }
    near(r45.gauss.split.map((v) => v / 100), [5, 4, 1], 1);
  });
  it('4.4：乘积取对数、取平均、加负号，就是 2.7 和 3.4 的交叉熵', () => {
    TWO.forEach((m, k) => { expect(m.ce).toBeCloseTo(ref.entropy.models[k].mean, 12); expect(-Math.log(m.like) / 6).toBeCloseTo(m.ce, 12); });
    expect(TWO[1].like).toBeGreaterThan(TWO[0].like); expect(TWO[1].ce).toBeLessThan(TWO[0].ce);
    expect([either(1, 0.7).all, either(0, 0.7).all]).toEqual([0.7, 1 - 0.7]);
    near([scoreAll(0.8, 6.5).like, scoreAll(0.8, 6.5).ce], [r45.origin.like, r45.origin.ce]); expect(scoreAll(TOP.a, TOP.c).ce).toBeCloseTo(r45.origin.best, 7); // FIT 只存了四位小数
    for (const [a, c] of [[TOP.a + 0.1, TOP.c], [TOP.a - 0.1, TOP.c], [TOP.a, TOP.c + 0.1], [TOP.a, TOP.c - 0.1]]) expect(scoreAll(a, c).ce).toBeGreaterThan(scoreAll(TOP.a, TOP.c).ce);
  });
  it('4.4：钟形的误差，负对数似然 = C + S ÷ 2σ²，和平方和同时到底', () => {
    near([BESTW, nll(2.2, 1), nll(2.2, 1.7)], [r45.origin.w, r45.origin.nll, r45.origin.wide]);
    for (const s of [0.6, 1, 2]) { expect(fixed(s) + squares(2.2) / (2 * s * s)).toBeCloseTo(nll(2.2, s), 10); for (const d of [-0.05, 0.05]) expect(nll(BESTW + d, s)).toBeGreaterThan(nll(BESTW, s)); }
  });
  it('4.5：−ln(似然 × 先验) 的最低点，就是 λ = σ² ÷ nτ² 时的最低点', () => {
    for (const [w, t] of [[1.5, 1], [-2, 0.8]]) { const { all, rest, sq } = penalty(w, t); expect(rest + sq).toBeCloseTo(all, 12); }
    for (const [s, t] of [[1, 1], [2, 0.7]]) { const w = bestW(s ** 2 / (BUY.length * t ** 2)), f = (v) => nll(v, s) - Math.log(bell(v, t)); for (const d of [-0.01, 0.01]) expect(f(w + d)).toBeGreaterThan(f(w)); expect((f(w + 1e-5) - f(w - 1e-5)) / 2e-5).toBeCloseTo(0, 4); }
  });
  it('4.5：先验 × 似然的最高点，和正文的表一样；λ 把 w 拉向 0', () => {
    expect(peak(3, 0, 5)).toBeCloseTo(8 / 13, 12); near(TOSSES.map(([h, t]) => peak(h, t, 5)), r45.prior.peaks, 3); expect(TOSSES.map(([h, t]) => peak(h, t, 5).toFixed(3))).toEqual(['0.615', '0.600', '0.682', '0.698']);
    const [a, b, c] = [curve(5, 5), curve(3, 0), curve(8, 5)], k = (a(0.4) * b(0.4)) / c(0.4); for (const p of [0.2, 0.6, 0.9]) expect((a(p) * b(p)) / c(p)).toBeCloseTo(k, 10); // 只差一个系数
    near([0, 2, 8].map(bestW), r45.prior.ridge); for (const d of [-0.05, 0.05]) expect(total(bestW(2) + d, 2)).toBeGreaterThan(total(bestW(2), 2));
  });
});

describe('第 5 章', () => {
  const L = r45.linreg;
  it('5.1、5.2：最好的线、没有 b 的线、梯度、碗底', () => { near([BEST, FLOOR, NOBIAS, mse(NOBIAS, 0), grad(1.5, 10)], [L.best, L.floor, L.nobias, L.nobiasMse, L.grad]); near(grad(...BEST), [0, 0]); });
  it('5.1：添一列 1，得到的还是那 4 单的总价', () => expect(HAT).toEqual([11, 13, 14, 17]));
  it('5.2：4 单手算，碗底两个斜率都是 0', () => { near([AA, CC, BEST4, FLOOR4, slopes4(5, 11)], [L.four.A, L.four.c, L.four.w, L.four.floor, L.four.slope]); near(slopes4(...BEST4), [0, 0]); near(BEST4, [2.8, 6.6]); expect(mse4(3, 6.6)).toBeGreaterThan(FLOOR4); });
  it('5.2：投影那三单，误差和每一列都垂直；斤和公斤，走法有无穷多种', () => {
    const P = L.plane, sq = (v) => inner(v, v), e = miss(JIN3, ONE3, ...BEST3);
    near([BEST3, e, KGA, KGC], [P.w, P.r, P.A, P.c]); near([BEST3, e], [[2, 6], [4, -4, 0]]); near([inner(e, JIN3), inner(e, ONE3)], [0, 0]); near([KGA, KGC], [[[18, 9], [9, 4.5]], [72, 36]]); expect(P.rank).toEqual([2, 1, 1]); near([P.A1, P.c1], [[[18, 6], [6, 3]], [72, 30]]);
    near([0, 1, 2, -3].map((t) => miss(JIN3, KG3, 4 - t / 2, t)), Array(4).fill(miss(JIN3, KG3, 4, 0))); // 全部的解：(4, 0) + t(−1/2, 1)
    near([0, 1, 2.5, 4].map((u) => { const v = rest(JIN3, KG3, u); return [u + v / 2, sq(miss(JIN3, KG3, u, v))]; }), Array(4).fill([4, 68]));
    expect(rest(JIN3, ONE3, 2)).toBeCloseTo(6, 12); [1.9, 2.1].forEach((u) => expect(sq(miss(JIN3, ONE3, u, rest(JIN3, ONE3, u)))).toBeGreaterThan(32));
    near([lay(JIN3)[2], lay(ONE3)[2]], [0, 0]); near([JIN3, ONE3, Y3].map((v) => sq(lay(v))), [JIN3, ONE3, Y3].map(sq)); // 转过去以后长度不变，两列都躺在平面里
  });
  it('5.2：两列几乎一样，solve 差得极小，inv 差得很多（末位随电脑变，只查数量级）', () => { expect(L.near[0]).toBeLessThan(1e-5); expect(L.near[1]).toBeGreaterThan(1); });
  it('5.3：每走一步，离谷底乘上 1 − lr·s', () => { near([shrink(0.1, 2), shrink(0.9, 2), shrink(1.1, 2)], [0.8, -0.8, -1.2]); let w = 0; for (let i = 0; i < 5; i++) w -= 0.9 * 2 * (w - 3); expect(w - 3).toBeCloseTo(-3 * shrink(0.9, 2) ** 5, 12); });
  it('5.3：换成交叉熵，平均陡度让式子一分不差；上限 4.31，没过一定更近，过了没有保证', () => {
    const S = r45.logistic.single, RATES = [1, 4, 10, 40], W = RATES.map((r) => crossRun(r, 400));
    near([CBEST, CMAX, [0, 2, 8].map(entropyAt), crossBend(3)], [S.best, S.max, S.loss, S.bend], 7); near(W.map((l) => [...l.slice(0, 12), ...l.slice(-2)]), S.walks, 6);
    W.forEach((l, k) => l.slice(0, 30).forEach((w, i) => { if (Math.abs(w - CBEST) > 1e-6) expect(l[i + 1] - CBEST).toBeCloseTo((1 - RATES[k] * meanBend(w)) * (w - CBEST), 9); }));
    expect(crossBend(0)).toBeCloseTo(CMAX, 12); for (let w = -10; w <= 30; w += 0.5) { expect(crossBend(w)).toBeLessThanOrEqual(CMAX + 1e-12); expect(meanBend(w)).toBeGreaterThan(0); }
    expect([CMAX.toFixed(3), (2 / CMAX).toFixed(2), CBEST.toFixed(2)]).toEqual(['0.464', '4.31', '2.29']);
    const gap = W.map((l) => l.map((w) => Math.abs(w - CBEST))); [0, 1].forEach((k) => gap[k].slice(1, 40).forEach((d, i) => expect(d).toBeLessThan(gap[k][i])));
    expect(gap[2][1]).toBeGreaterThan(gap[2][0]); expect(gap[2].at(-1)).toBeLessThan(1e-6); expect(Math.min(...gap[3].slice(-20))).toBeGreaterThan(0.4); expect(Math.max(...gap[3])).toBeLessThan(20);
  });
  it('5.3：陡度、上限、四个学习率走 100 步', () => {
    near(STEEP.map((d) => d.size), L.steep); expect(LIMIT).toBeCloseTo(0.101, 3);
    for (const [lr, end] of Object.entries(L.runs)) expect(mse(...run(Number(lr), 100).at(-1)) / end).toBeCloseTo(1, 6);
    expect([5, 5].map((n, i) => Number(mse(...run([0.093, 0.05][i], n).at(-1)).toFixed(1)))).toEqual([40.4, 4.9]);
    near([0.01, 0.5, 0.9, 1.1].map(factor), [0.98, 0, -0.8, -1.2]);
    ring(STEEP, BEST, 5).forEach(([w, b]) => expect(mse(w, b) - FLOOR).toBeCloseTo(5, 9));
  });
  it('5.4：标准化；换单位以后要走多少步', () => {
    for (const a of [JIN, METER]) near([mean(standardize(a)), std(standardize(a))], [0, 1]);
    for (const k of [1, 2, 5, 10]) expect(Math.abs(setting(k, 0).steps - r45.scale[k])).toBeLessThanOrEqual(1);
    near([steepOf(KM0), steepOf(KM0.map((v) => v * 3)), steepOf(standardize(METER))], r45.scale.steep); near([steepOf(KM0) * 9, 2], [r45.scale.steep[1], r45.scale.steep[2]]);
    expect(((1.8 * steepOf(JIN.map((v) => v - mean(JIN)))) / (steepOf(KM0) * 1e6)) * 1e6).toBeCloseTo(2, 0);
    expect([r45.scale[1], r45.scale.tidy, Math.round(r45.scale[1000] / 1e4)]).toEqual([21, 21, 242]);
  });
  it('5.5：训练 600 步', () => { const w = fitLine(600); near([w, loss(w, POINTS), accuracy(w, POINTS)], [r45.logistic.w, r45.logistic.loss, r45.logistic.accuracy]); expect(prob([1, 2, -3], [2, 1])).toBeCloseTo(0.731, 3); });
  it('5.5：能完全分开，权重一直变大；混在一起，停在 1.81', () => {
    [APART, BLEND].forEach((pts, k) => near([100, 600, 5000].map((n) => size(fitLine(n, pts))), r45.logistic.grow[k]));
    const [[, , far], [, mid, end]] = r45.logistic.grow; expect(far).toBeGreaterThan(11); expect([mid, end].map((v) => v.toFixed(2))).toEqual(['1.81', '1.81']);
    expect(DEMO).toEqual([1, 2, -3]); near([1, 10].map((k) => { const w = fitLine(60).map((v) => v * k); return (w[0] * 1.6 + w[1] * 0.9 + w[2]) / size(w); }).reduce((a, b) => a - b), 0);
  });
  it('5.6：没见过的那张香蕉，6 张的模型越来越肯定它是苹果；认对的比例没怎么变，损失却在涨', () => {
    const wrong = [], hits = [], losses = [];
    LONE.p.forEach((rows, k) => { const d = trainSet([6, 240][k]), m = blankModel(); for (let i = 0; i <= 300; i++) { const at = LONE.steps.indexOf(i); if (at >= 0) { near(chances(m, [TEST.X[0]])[0], rows[at], 4); if (!k && i) { hits.push(score(m, TEST)); losses.push(lossOf(m, TEST.X, TEST.y)); wrong.push(rows[at]); } } stepDown(m, gradOf(m, d.X, d.y), RATE); } });
    expect(TEST.y[0]).toBe(0); wrong.forEach((p) => expect(p[1]).toBeGreaterThan(p[0])); expect(LONE.p[1].at(-1)[0]).toBeGreaterThan(0.98);
    expect([LONE.p[0][1][0], LONE.p[0].at(-1)[0]].map((p) => (-Math.log(p)).toFixed(2))).toEqual(['1.24', '3.08']);
    hits.forEach((h) => { expect(h).toBeGreaterThan(0.4); expect(h).toBeLessThan(0.5); }); expect(losses.at(-1)).toBeGreaterThan(1.8); expect(Math.min(...losses)).toBeLessThan(1.05);
  }, 30000);
  it('5.6：6 张会背答案，240 张才学得会', () => {
    const ends = [6, 240].map((n) => { const d = trainSet(n), m = blankModel(); expect(lossOf(m, d.X, d.y)).toBeCloseTo(Math.log(3), 12); for (let i = 0; i < 300; i++) stepDown(m, gradOf(m, d.X, d.y), RATE); return [score(m, d), score(m, TEST)]; });
    expect([ends[0][0], ends[1][0]]).toEqual([1, 1]);
    expect(ends[0][1]).toBeLessThan(0.5); expect(ends[1][1]).toBeGreaterThan(0.95);
  }, 30000);
});

it('小工具', () => { expect([clamp(5, 0, 3), fix(-0.001), fix(-1.5, 1)]).toEqual([3, '0.00', '−1.5']); expect(readFileSync(new URL('./dom.js', import.meta.url), 'utf8')).toContain('surface'); });

describe('能点的公式：页面里的零件和 demo 里的名字一一对应', async () => {
  const { readFileSync, readdirSync } = await import('node:fs');
  const pages = readdirSync('docs').filter((f) => /^0[345]-.*\.md$/.test(f));
  for (const page of pages) for (const [, dir, name, body] of readFileSync(`docs/${page}`, 'utf8').matchAll(/<Demo name="([\w-]+)\/([\w-]+)">\n([\s\S]*?)<\/Demo>/g)) it(`${page} ${dir}/${name}`, () => {
    const parts = [...body.matchAll(/^- (.+)$/gm)].filter(([, s]) => s.replace(/\$[^$]*\$/, '').trim()).length;
    const code = readFileSync(`demos/${dir}/view.js`, 'utf8'), from = code.indexOf(`function ${name}(`), names = /formula\(eqEl, \[([^\]]*)\]/.exec(code.slice(from))[1].split(',');
    expect(names.length).toBe(parts);
    expect(new Set(names.map((s) => s.trim().replace(/'/g, '').split(' ')[0])).size).toBe(parts);
  });
});
