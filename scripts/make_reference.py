"""用 NumPy 生成 demo 的参考答案，供 demos/*/math.test.js 对照。

用法：python scripts/make_reference.py
"""
import json
from pathlib import Path

import numpy as np

a = np.arange(1, 13).reshape(3, 4)

sums = {
    "matrix": a.tolist(),
    "axis0": a.sum(axis=0).tolist(),
    "axis1": a.sum(axis=1).tolist(),
}

shape_cases = []
for shape in [(3, 4), (2, 5), (1, 7), (4, 1, 3)]:
    x = np.zeros(shape)
    for axis in range(len(shape)):
        for keep in (False, True):
            shape_cases.append({
                "shape": list(shape), "axis": axis, "keepdims": keep,
                "result": list(x.sum(axis=axis, keepdims=keep).shape),
            })

broadcast_cases = []
pairs = [((3, 4), (3,)), ((3, 4), (3, 1)), ((3, 4), (4,)), ((3, 1), (4,)),
         ((3, 2), (3,)), ((2, 1, 3), (4, 1)), ((5,), (5,)), ((1,), (3, 4))]
for s1, s2 in pairs:
    try:
        r = list(np.broadcast_shapes(s1, s2))
        ok = True
    except ValueError:
        r, ok = None, False
    broadcast_cases.append({"a": list(s1), "b": list(s2), "ok": ok, "result": r})

out = {"numpy": np.__version__, "sums": sums, "reduce": shape_cases, "broadcast": broadcast_cases}
path = Path(__file__).resolve().parent.parent / "demos" / "fixtures" / "numpy-reference.json"
path.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
print("wrote", path)
