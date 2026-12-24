// 1.7 动手练习里不碰界面的部分：题目、起始代码、没过时说一句为什么。
// 答案（want）由 make_reference.py 用 NumPy 跑出来，写在 want.json 里。
import cases from './cases.json';
import want from './want.json';
import { tr } from '../i18n/index.js';

export const TASKS = cases.tasks.map((t) => ({
  ...t,
  tests: t.tests.map((test, i) => ({ say: test.say, input: test.input === 'x' ? cases.x : test.input, want: want[t.name][i] }))
}));
export const starter = (t) => `def ${t.name}(${t.arg}):\n    return `;
export const solution = (t) => starter(t) + t.answer;
export const passed = (r) => Boolean(r.tests?.every((t) => t.ok));

/** 把六段代码合成一个能直接运行的文件 */
export const bundle = (codes) => `import numpy as np\n${codes.map((c) => `\n\n${c.trimEnd()}\n`).join('')}`;

const says = (error) => {
  if (/invalid character|invalid non-printable/.test(error)) return tr`里面混进了中文标点或者特殊空格，换成英文的。`;
  if (/never closed|unmatched|does not match/.test(error)) return tr`括号没有配成对，数一数。`;
  if (/IndentationError|TabError/.test(error)) return tr`缩进不对。return 前面要空四格。`;
  if (/SyntaxError/.test(error)) return tr`Python 没看懂这一行。看看是不是少写了什么。`;
  if (/NameError/.test(error)) return tr`有个名字它不认识。看看是不是拼错了。`;
  if (/ndarray' object is not callable/.test(error)) return tr`圆括号是“去做”，数组不会做事。取数要用方括号。`;
  if (/could not be broadcast/.test(error)) return tr`两个 shape 对不上，铺不开。平均值得是一列，才能对着每一层减。`;
  if (/AttributeError/.test(error)) return tr`它没有这个本事。看看名字是不是拼错了。`;
  if (/too many indices/.test(error)) return tr`下标写多了，它没有那么多维。`;
  if (/AxisError|out of bounds/.test(error)) return tr`编号超出去了。它没有那么多维，或者没有那么多格。`;
  return tr`报错了。红字最后一句说的就是原因。`;
};

/** 没过的时候说一句为什么，只看第一道没过的 */
export function why(task, r) {
  if (r.missing) return tr`找不到 ${task.name} 这个函数。第一行别改，在下面接着写就行。`;
  if (r.error) return says(r.error);
  const i = r.tests.findIndex((t) => !t.ok), t = r.tests[i];
  if (t.error) return says(t.error);
  if (t.none) return tr`函数什么都没交出来。算好的结果前面，要写 return。`;
  if (t.method) return tr`得到的是这个方法本身，它还没去算。后面少了一对括号。`;
  if (t.changed) return tr`结果对了，可是 x 自己也被改了。别在 x 上直接改，算出一份新的。`;
  if (t.text) return tr`得到的不是一堆规整的数。`;
  if (task.name === 'center_rows' && r.tests[1].ok) return tr`只有一层的那道碰巧过了，三层就露馅了。你减的，是每一层自己的平均值吗？`;
  if (r.tests[0].ok) return tr`第一道过了，第二道没过。看看它的数有什么特别。`;
  if (String(t.shape) !== String(task.tests[i].want.shape)) return tr`shape 就不对。先想想，它该从什么变成什么？`;
  return tr`shape 对了，数不对。看看算的是不是题目要的。`;
}
