// 广播规则的纯计算，等价于 np.broadcast_shapes(a, b)。

/**
 * 把两个 shape 从右往左对齐，逐维判断能不能广播。
 * 返回 { ok, result, columns }：
 *   columns 是对齐后的每一列，从左到右；缺的维度记为 null（相当于补 1）。
 *   每列的 status：'same'（相等）、'stretch'（有一个是 1，被拉伸）、'clash'（对不上）。
 */
export function broadcastShapes(a, b) {
  const n = Math.max(a.length, b.length);
  const pad = (s) => Array(n - s.length).fill(null).concat(s);
  const pa = pad(a);
  const pb = pad(b);
  const columns = pa.map((x, i) => {
    const y = pb[i];
    const xv = x ?? 1;
    const yv = y ?? 1;
    let status;
    let out;
    if (xv === yv) { status = 'same'; out = xv; }
    else if (xv === 1 || yv === 1) { status = 'stretch'; out = Math.max(xv, yv); }
    else { status = 'clash'; out = null; }
    return { a: x, b: y, out, status };
  });
  const ok = columns.every((c) => c.status !== 'clash');
  return { ok, result: ok ? columns.map((c) => c.out) : null, columns };
}
