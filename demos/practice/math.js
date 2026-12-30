// 1.7 和 2.8 动手练习里不碰界面的部分：题目、起始代码、没过时说一句为什么。
// 答案（want）由 make_reference.py 用 NumPy 跑出来，写在 want.json 里。
import cases from './cases.json';
import chapter2 from './softmax.json';
import chapter3 from './gradient.json';
import chapter4 from './likelihood.json';
import chapter5 from './training.json';
import want from './want.json';
import { tr } from '../i18n/index.js';

/** 两边的题目写法统一：args 是参数名，inputs 是每个参数的值，answer 是函数里的几行 */
const tidy = (t, x) => ({
  ...t,
  args: t.args ?? [t.arg],
  answer: [t.answer].flat(),
  oneLine: !Array.isArray(t.answer),
  tests: t.tests.map((test, i) => (test.random ? test : { say: test.say, inputs: test.inputs ?? [test.input === 'x' ? x : test.input], want: want[t.name][i], ...(test.tol && { tol: test.tol }) }))
});
export const TASKS = cases.tasks.map((t) => tidy(t, cases.x));
export const TASKS2 = chapter2.tasks.map((t) => tidy(t));
export const [TASKS3, TASKS4, TASKS5] = [chapter3, chapter4, chapter5].map((c) => c.tasks.map((t) => tidy(t)));
/** 一行能写完的，return 已经写好；要写好几行的，从空行开始 */
export const starter = (t) => `def ${t.name}(${t.args.join(', ')}):\n    ${t.oneLine ? 'return ' : ''}`;
/** 存下来的代码要是空的，就当没写过，还给开头那一行 */
export const restore = (t, saved) => (saved?.trim() ? saved : starter(t));
export const solution = (t) => (t.oneLine ? starter(t) + t.answer[0] : starter(t) + t.answer.join('\n    '));
export const passed = (r) => Boolean(r.tests?.every((t) => t.ok));

/** 把写好的几段代码合成一个能直接运行的文件 */
export const bundle = (codes) => `${codes.some((c) => c.includes('math.')) ? 'import math\n\n' : ''}import numpy as np\n${codes.map((c) => `\n\n${c.trimEnd()}\n`).join('')}`;

const says = (error) => {
  if (/invalid character|invalid non-printable/.test(error)) return tr`里面混进了中文标点或者特殊空格，换成英文的。`;
  if (/never closed|unmatched|does not match/.test(error)) return tr`括号没有配成对，数一数。`;
  if (/IndentationError|TabError/.test(error)) return tr`缩进不对。return 前面要空四格。`;
  if (/SyntaxError/.test(error)) return tr`Python 没看懂这一行。看看是不是少写了什么。`;
  if (/NameError/.test(error)) return tr`有个名字它不认识。看看是不是拼错了。`;
  if (/ndarray' object is not callable/.test(error)) return tr`圆括号是“去做”，数组不会做事。取数要用方括号。`;
  if (/OverflowError/.test(error)) return tr`得分太大，math.exp 装不下，直接报错了。先减掉最大的那个。`;
  if (/0-dimensional|size-1 arrays|must be real number/.test(error)) return tr`math 里的函数一次只算一个数。放进循环里，一个一个地给它。`;
  if (/could not be broadcast/.test(error)) return tr`两个 shape 对不上，铺不开。按层算出来的数得是一列，才能对着每一层算。`;
  if (/AttributeError/.test(error)) return tr`它没有这个本事。看看名字是不是拼错了。`;
  if (/too many indices/.test(error)) return tr`下标写多了，它没有那么多维。`;
  if (/AxisError|out of bounds/.test(error)) return tr`编号超出去了。它没有那么多维，或者没有那么多格。`;
  return tr`报错了。红字最后一句说的就是原因。`;
};

/** 2.8 的几道题，最容易错在哪 */
function closer(task, i, t) {
  const flat = [t.value].flat(2), nan = flat.includes('nan'), want = task.tests[i].want;
  if (t.input) return tr`和你的 softmax 对不上。下面就是对不上的那一组得分。`;
  if (nan && task.name === 'cross_entropy') return tr`算出了 nan。P 里有 0，取对数之前要先把它换掉。`;
  if (nan && task.name.startsWith('softmax')) return task.name === 'softmax_rows' ? tr`算出了 nan。减的是每一层自己的最大值，还是整张表的？` : tr`算出了 nan。得分上千，取 exp 就溢出了，要先减掉最大的那个。`;
  if (task.name === 'cross_entropy') {
    if (String(t.shape) === '2') return tr`一张图一个损失，已经算对一大半了。最后还要求平均，变成一个数。`;
    if (!t.shape.length && Math.abs(t.value + want.value) < 1e-6) return tr`大小对了，可是损失成了负数。少了一个负号。`;
    if (!t.shape.length && Math.abs(t.value - 2 * want.value) < 1e-6) return tr`正好大了一倍：这里有 2 张图，你求的是和，不是平均。`;
  }
  if (task.name === 'softmax_rows' && String(t.shape) === String(want.shape)) return tr`shape 对了，数不对。看看每一层加起来是不是 1，减的、除的是不是这一层自己的。`;
  const sized = String(t.shape) === String(want.shape), a = [t.value].flat(2), b = [want.value].flat(2), times = sized && a.every((v, k) => typeof v === 'number') ? (k) => a.every((v, n) => Math.abs(v - k * b[n]) < 1e-6 * (1 + Math.abs(b[n]))) : () => false;
  if (task.name === 'numerical_grad' && i === 1 && sized) return tr`第一格对了，后面差了一点点。算完一格，w[i] 改回去了吗？`;
  if (nan && task.name === 'rel_error') return tr`0 ÷ 0 成了 nan。分母太小时，换成一个很小的数。`;
  if (nan && task.name === 'nll') return tr`算出了 nan。p 正好是 0 或 1，取对数之前要先夹住，两头都要。`;
  if (['weight_grad', 'mse_grad', 'logistic_grad'].includes(task.name)) {
    if (String(t.shape) === String([...want.shape].reverse()) && want.shape.length > 1) return tr`数可能是对的，可是躺倒了。一层应该是一个答案。`;
    if (times(-1)) return tr`大小都对，正负全反了。误差是预测减答案。`;
    if (times(task.tests[i].inputs[task.name === 'weight_grad' ? 2 : 1].length)) return tr`每一格都大了同样的倍数，正好是份数。忘了除以 n。`;
    if (task.name === 'mse_grad' && times(0.5)) return tr`每一格都正好是一半。平方求导会掉下来一个 2。`;
    if (task.name === 'logistic_grad' && times(2)) return tr`每一格都大了一倍。这里没有平方，不用乘 2。`;
  }
  if (task.name === 'gaussian_mle' && sized && Math.abs(a[0] - b[0]) < 1e-6) return tr`μ 对了，σ² 不对。除以的是 n，而且不要开方。`;
  if (task.name === 'standardize' && nan) return tr`算出了 nan。看看是不是沿错了方向，有一层正好全一样。`;
  return null;
}

/** 没过的时候说一句为什么，只看第一道没过的 */
export function why(task, r) {
  if (r.missing) return tr`找不到 ${task.name} 这个函数。第一行别改，在下面接着写就行。`;
  if (r.error) return says(r.error);
  if (r.noloop) return tr`这道要用循环写，一个一个地算。这样才和第 1 题走的是两条路。`;
  const i = r.tests.findIndex((t) => !t.ok), t = r.tests[i];
  if (t.error) return says(t.error);
  if (t.none) return tr`函数什么都没交出来。算好的结果前面，要写 return。`;
  if (t.method) return tr`得到的是这个方法本身，它还没去算。后面少了一对括号。`;
  if (t.changed) return tr`结果对了，可是 ${task.args[t.changed - 1]} 自己也被改了。别在它上面直接改，算出一份新的。`;
  if (t.text) return tr`得到的不是一堆规整的数。`;
  const near = closer(task, i, t);
  if (near) return near;
  if (task.name === 'center_rows' && r.tests[1].ok) return tr`只有一层的那道碰巧过了，三层就露馅了。你减的，是每一层自己的平均值吗？`;
  if (r.tests[0].ok) return tr`第一道过了，第二道没过。看看它的数有什么特别。`;
  if (String(t.shape) !== String(task.tests[i].want.shape)) return tr`shape 就不对。先想想，它该从什么变成什么？`;
  return tr`shape 对了，数不对。看看算的是不是题目要的。`;
}
