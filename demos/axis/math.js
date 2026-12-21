// axis 相关的纯计算：不碰 DOM，方便和 NumPy 的结果对照测试。

/** 二维数组沿 axis 求和，等价于 np.sum(m, axis=axis)。 */
export function sumAxis(matrix, axis) {
  if (axis === 0) {
    return matrix[0].map((_, j) => matrix.reduce((acc, row) => acc + row[j], 0));
  }
  if (axis === 1) {
    return matrix.map((row) => row.reduce((acc, v) => acc + v, 0));
  }
  throw new Error(`二维数组只有 axis 0 和 1，收到 ${axis}`);
}

/** 求和之后的 shape，等价于 x.sum(axis=axis, keepdims=keepdims).shape。 */
export function shapeAfterReduce(shape, axis, keepdims = false) {
  if (axis < 0 || axis >= shape.length) {
    throw new Error(`axis ${axis} 超出了 ${shape.length} 维数组的范围`);
  }
  return keepdims
    ? shape.map((n, i) => (i === axis ? 1 : n))
    : shape.filter((_, i) => i !== axis);
}

/** 把 shape 写成 NumPy 的样子：(4,)、(3, 4)、()。 */
export function formatShape(shape) {
  if (shape.length === 0) return '()';
  if (shape.length === 1) return `(${shape[0]},)`;
  return `(${shape.join(', ')})`;
}
