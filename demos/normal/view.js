// 5.2 正规方程的 demo。在页面里写 <Demo name="normal/bowl" />。
import { make, setup } from '../shelf/dom.js';
import { choose, press, surface } from '../plot/dom.js';
import { BEST, RIDGE, mse, twin } from './math.js';
import { tr } from '../i18n/index.js';

function bowl(root) {
  const $ = setup(root, `<div class="tabs" id="tabs"></div><canvas class="hill" id="c" role="img" aria-label="${tr`两个参数和平方误差组成的曲面，可以拖着转`}"></canvas><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  let s = null;
  const show = (k) => {
    s?.stop();
    const old = $('c'), c = old.cloneNode();
    old.replaceWith(c);
    c.id = 'c';
    if (k) { s = surface(c, { f: twin, box: [[-1, 7], [-4, 10]], top: 42, names: [tr`斤的权重`, tr`公斤的权重`], turn: 0.9 }); s.draw({ trail: Array.from({ length: 9 }, (_, i) => { const u = -0.6 + i * 0.75; return [u, (RIDGE - u) * 2]; }) }); } else { s = surface(c, { f: mse, box: [[0, 6], [-4, 16]], top: 75, names: ['w', 'b'], turn: 0.6 }); s.draw({ ball: BEST }); }
    $('note').textContent = k ? tr`同一个斤数，按斤写一列，按公斤又写一列。黄线上每一点都是底，一样低：没有唯一的答案。` : tr`平方误差是一只碗，只有一个底。黄球那里四面都是平的，两个梯度都是 0。拖着转转看。`;
    press(tabs, k);
  };
  const tabs = [tr`斤数和配送费`, tr`同一列写了两遍`].map((t, k) => make('btn', t, () => show(k)));
  $('tabs').append(...tabs);
  show(0);
  return () => s?.stop();
}

const quiz = choose([
  { ask: '10000 份订单，每份 5 个特征。Xᵀ X 有多大？', options: ['(10000, 10000)', '(5, 5)', '(10000, 5)'], right: 1, why: '(5, 10000) @ (10000, 5)。它只和特征的个数有关，订单再多也是 5 × 5。' },
  { ask: '下面哪种情况，Xᵀ X 一定不可逆？', options: ['数据有误差', '只有 3 份订单，却有 5 个特征', '特征里有负数'], right: 1, why: '3 个条件定不下 5 个未知数，能让误差一样小的答案有无穷多个。' },
  { ask: '为什么写 np.linalg.solve(A, c)，不写 np.linalg.inv(A) @ c？', options: ['inv 算出来是错的', '少绕一步，更快，误差也更小', '两个没有区别'], right: 1, why: '好比算 6 ÷ 3，先算 1/3 ≈ 0.333 再乘 6，绕了路，还多丢了一点精度。A 接近不可逆时，这点误差会被放得很大。' }
]);

export const mounts = { bowl, quiz };
