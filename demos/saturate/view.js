// 3.4 的 demo。在页面里写 <Demo name="saturate/race" />。
import { setup } from '../shelf/dom.js';
import { axes, clamp, fix, sigmoid } from '../plot/math.js';
import { choose, plot, range, ticker } from '../plot/dom.js';
import { WAYS, slopeOfSigmoid } from './math.js';
import { tr } from '../i18n/index.js';

// ---------- 两个球，同一个起点，看谁滚得动 ----------
function race(root) {
  const a = axes({ x: [-8, 5], y: [0, 8], h: 180 }), b = axes({ x: [-8, 5], y: [0, 1.25], h: 180 });
  const $ = setup(root, `<div class="duo even"><div><p class="dim">${tr`交叉熵`}</p><div id="ce"></div></div><div><p class="dim">${tr`平方误差`}</p><div id="mse"></div></div></div>
    ${range('z', [-8, 4, 0.1], -6, tr`起点的得分`)}<div class="acts"><button class="act" id="go" type="button"></button></div><p class="note tall" id="note" aria-live="polite"></p>`, 'wide');
  let z = { ce: -6, mse: -6 }, n = 0;
  const draw = () => {
    for (const [key, ax, ys] of [['ce', a, [0, 4, 8]], ['mse', b, [0, 1]]]) {
      const { loss, slope } = WAYS[key], v = z[key], L = loss(v), s = slope(v), far = key === 'ce' ? 1.8 : 2.2;
      $(key).innerHTML = plot(ax, { xs: [-6, 0, 4], ys, x: 'z', y: tr`损失`, label: tr`得分和损失的曲线` }, `<path class="line" d="${ax.path(loss)}"/><path class="tan" d="M${ax.X(v - far)} ${ax.Y(L - far * s)}L${ax.X(v + far)} ${ax.Y(L + far * s)}"/><circle class="ball" cx="${ax.X(v)}" cy="${ax.Y(L)}" r="6"/>`) + `<p class="src">p = ${sigmoid(v).toFixed(4)}\n${tr`斜率`} <b>${fix(s, 4)}</b></p>`;
    }
    $('go').textContent = t.on ? tr`停` : tr`松手`;
    $('note').textContent = !n ? tr`正确答案是 1，得分越高越好。两边从同一个得分出发，步子的大小也一样。` : tr`走了 ${n} 步。` + (z.ce > 1 && z.mse < -3 ? tr`左边早就到了，右边还趴在平地上：它错得最离谱，斜率却几乎是 0。` : z.mse > 0 ? tr`两边都滑下来了。起点不太离谱时，平方误差也能用。` : tr`看斜率：左边的斜率接近 −1，右边的呢？`);
  };
  const t = ticker(() => { for (const k of ['ce', 'mse']) z[k] = clamp(z[k] - 0.12 * WAYS[k].slope(z[k]), -8, 4.5); n++; if (n >= 400) t.on = false; draw(); return n < 400; });
  const reset = () => { t.stop(); n = 0; const v = Number($('z').value); z = { ce: v, mse: v }; $('zV').textContent = fix(v, 1); draw(); };
  $('z').addEventListener('input', reset);
  $('go').addEventListener('click', () => { if (t.on) { t.stop(); draw(); return; } if (n >= 400) reset(); t.start(); draw(); });
  reset();
  return () => t.stop();
}

// ---------- 一层一层往回传，信号还剩多少 ----------
function layers(root) {
  const $ = setup(root, `${range('z', [-6, 6, 0.5], 0, tr`每层的 z`)}<div class="fall" id="out"></div><p class="note tall" id="note" aria-live="polite"></p>`, 'mid');
  const draw = () => {
    const v = Number($('z').value), s = slopeOfSigmoid(v), left = Array.from({ length: 11 }, (_, k) => s ** k);
    $('zV').textContent = fix(v, 1);
    $('out').innerHTML = left.map((q, k) => `<div><i style="height:${Math.max(1, 130 * q).toFixed(1)}px"></i><small>${k}</small></div>`).join('');
    $('note').textContent = tr`每过一层乘一次 ${s.toFixed(3)}，过了 10 层，只剩 ${left[10].toExponential(1).replace('-', '−')} 倍。` + (v ? '' : tr`这已经是最好的情况了。`);
  };
  $('z').addEventListener('input', draw);
  draw();
}

const quiz = choose([
  { ask: 'sigmoid 的斜率最大是多少？', options: ['1', '0.5', '0.25'], right: 2, why: 'σ′ = σ(1 − σ)，σ 是 0.5 时最大，0.5 × 0.5 = 0.25，这时 z = 0。' },
  { ask: 'σ 后面接交叉熵，梯度里为什么没有 σ′？', options: ['交叉熵不用 sigmoid', '−1/p 里的 p 和 σ′ 里的 p 约掉了', 'σ′ 太小，忽略不计'], right: 1, why: '(−1/p) · p(1 − p) = −(1 − p)，也就是 p − 1。概率越小，−1/p 越大，正好把变小的 σ′ 补了回来。' }
]);

export const mounts = { race, layers, quiz };
