// 第 1 章共用的“书柜”：一个 (3, 4) 的数组和一排 8 个数，以及取数的纯计算。不碰界面。
// 题目和数据写在 cases.json 里，make_reference.py 会用 NumPy 把每一题跑一遍，测试拿来对答案。
import cases from './cases.json';

export const M = cases.matrix, X = cases.row;
export const ROWS = M.length, COLS = M[0].length;
export const FLAT = M.flat();

/** 切片 start:stop:step 选中的下标。np.arange(start, stop, step) 也是同一个规则。 */
export function pickIndex(start, stop, step = 1) {
  const got = [];
  for (let i = start; i < stop; i += step) got.push(i);
  return got;
}
/** np.linspace(0, 1, n) */
export const linspace01 = (n) => Array.from({ length: n }, (_, i) => i / (n - 1));

/** x[start:stop:step] 能省就省的写法。 */
export const briefSlice = (start, stop, step, n) => `${start || ''}:${stop === n ? '' : stop}${step === 1 ? '' : `:${step}`}`;

// 书柜的每一维要么是一个数，要么是 [起点, 终点]
export const ends = (p) => typeof p === 'number' ? [p, p + 1] : p;
export const partCode = (p, n) => typeof p === 'number' ? String(p) : briefSlice(p[0], p[1], 1, n);
export const cutCode = (s) => `m[${partCode(s[0], ROWS)}, ${partCode(s[1], COLS)}]`;
/** 取出来的 shape：报一个数，那一维就没了；报一段，那一维还在。 */
export const cutShape = (s) => s.filter((p) => typeof p !== 'number').map(([a, b]) => b - a);
export const sameArea = (a, b) => a.map(ends).join() === b.map(ends).join();

/** np.nonzero：把满足条件的地址按层、格分开放。 */
export function nonzero(test) {
  const at = FLAT.flatMap((n, i) => test(n) ? [[Math.floor(i / COLS), i % COLS]] : []);
  return [at.map((p) => p[0]), at.map((p) => p[1])];
}

const TESTS = [
  (n) => n < 4, (n) => n >= 8, (n) => n % 2 === 0, (n) => !(n > 2),
  (n) => n > 2 && n < 7, (n) => n <= 1 || n > 8, (n) => n > 4 && n % 2 === 1, (n) => n === 0 || n === 12
];
export const FILTERS = cases.filters.map((code, i) => ({ code, test: TESTS[i] }));

// m 会不会变，以及为什么
const REASONS = [
  [true, 'm[0] 拿的是一整层，是一扇窗，m 跟着变。'],
  [true, '切片是一扇窗，改窗里的，就是改书柜里的。'],
  [false, '按条件拿出来的是抄本，m 不变。'],
  [true, '这次没有先拿出来，是直接在 m 上改。'],
  [false, '加了 .copy()，就是明确地抄一份。'],
  [true, '带步长的切片也是一扇窗，只是隔着看。'],
  [false, 'c 早就抄走了，把它全改掉也和 m 没关系。']
];
export const CHANGES = cases.changes.map((lines, i) => ({ code: lines.join('\n'), changes: REASONS[i][0], why: REASONS[i][1] }));

/** 两个“先猜再运行”的实验。where 是取出来的数在书柜里的位置，第一个会被改成 0。 */
export const EXPERIMENTS = [
  { name: 's', code: cases.experiments[0], where: [4, 5, 6], shared: true },
  { name: 'c', code: cases.experiments[1], where: [0, 2, 4, 6, 10], shared: false }
];

/** x[[2, 0]]：按单子上的下标取数 */
export const takeAt = (x, at) => at.map((i) => x[i]);
