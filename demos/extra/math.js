// 附录里的例子。结果和 numpy-reference.json 里的 extra 对照。
export const LISTS = [
  { tab: '取一格', list: ['lol[1, 2]', 'TypeError: list indices must be integers or slices, not tuple', true], array: ['m[1, 2]', '6'], say: '列表一次只认一个编号，得分两步写：lol[1]\u2060[2]。' },
  { tab: '切一段来改', list: ['b = a[1:4]\nb[0] = 99\na', '[1, 2, 3, 4, 5]'], array: ['b = a[1:4]\nb[0] = 99\na', '[1 99 3 4 5]'], say: '列表切出来的是抄下来的一份，改它不影响原来的。数组切出来的，还是原来那几格。' },
  { tab: '换队形', list: ['lol.reshape(3, 2)', "AttributeError: 'list' object has no attribute 'reshape'", true], array: ['m.reshape(3, 2)', '[[1 2]\n [3 4]\n [5 6]]'], say: '列表没有 reshape。先用 np.array(lol) 变成数组，就有了。' }
];
export const NUMS = [30, 10, 20];
export const SORTS = [
  { code: 'np.sort(a)', got: [10, 20, 30], after: [30, 10, 20], say: '交给你一份排好的，a 自己没动。' },
  { code: 'a.sort()', got: null, after: [10, 20, 30], say: '直接把 a 排好了，什么也不交给你。所以别写 a = a.sort()，那样 a 就变成 None 了。' },
  { code: 'np.argsort(a)', got: [1, 2, 0], after: [30, 10, 20], say: '给的是编号：最小的在 1 号，然后是 2 号，最大的在 0 号。' }
];
export const ORDERS = [
  { code: 'x.reshape(2, 3)', rows: [[0, 1, 2], [3, 4, 5]], say: '平时是一层一层地放：放满第一层，再放第二层。' },
  { code: "x.reshape(2, 3, order='F')", rows: [[0, 2, 4], [1, 3, 5]], say: '加上 order=\'F\'，变成一列一列地放。' }
];
