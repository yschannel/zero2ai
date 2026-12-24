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

# 拍扁香蕉：banana.json 就是 demo 里那张 28×24 的数字图
root = Path(__file__).resolve().parent.parent
img = np.array(json.loads((root / "demos" / "flatten" / "banana.json").read_text(encoding="utf-8")))
banana = {
    "shape": list(img.shape),
    "axis0": img.sum(axis=0).tolist(),
    "axis1": img.sum(axis=1).tolist(),
}

# 每节开头的香蕉图：裁、抠、换队形、压扁、加亮
top = img[:22]
bright = top.copy()
bright[top > 0] = 9
pixel = {
    "shape": list(top.shape),
    "crops": [top[a:b, c:d].tolist() for a, b, c, d in [(0, 8, 17, 23), (14, 19, 0, 8), (14, 20, 8, 16)]],
    "count": int((top > 0).sum()),
    "mask": (top > 0).tolist(),
    "bright": bright.tolist(),
    "reshape": top.reshape(-1, 44).tolist(),
    "sum": top.sum(axis=0).tolist(),
    "add": (top + np.arange(24) // 6).tolist(),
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

# 第 1 章的书柜：题目都写在 cases.json 里，这里用 NumPy 真的跑一遍
cases = json.loads((root / "demos" / "shelf" / "cases.json").read_text(encoding="utf-8"))
m0, x = np.array(cases["matrix"], dtype=np.int64), np.array(cases["row"])


def run(lines):
    """跑几行代码，返回 m 有没有变，以及第一行取出来的数。"""
    scope = {"m": m0.copy(), "np": np}
    exec(lines[0], scope)
    name = lines[0].split(" = ")[0]
    taken = scope[name].tolist() if name in scope and len(lines) > 1 else None
    for line in lines[1:]:
        exec(line, scope)
    return {"changes": bool((scope["m"] != m0).any()), "taken": taken}


def part(p, n):
    if isinstance(p, int):
        return str(p)
    return f"{p[0] or ''}:{'' if p[1] == n else p[1]}"


def spans(n):
    return [[a, b] for a in range(n) for b in range(a + 1, n + 1)] + list(range(n))


cuts = []
for a in spans(3):
    for b in spans(4):
        if isinstance(a, int) and isinstance(b, int):
            continue
        code = f"m[{part(a, 3)}, {part(b, 4)}]"
        cuts.append({"cut": [a, b], "code": code, "shape": list(eval(code, {"m": m0}).shape)})

shelf = {
    "arange": [{"step": k, "result": np.arange(2, 10, k).tolist()} for k in range(1, 6)],
    "linspace": [{"n": n, "result": np.linspace(0, 1, n).tolist()} for n in range(2, 7)],
    "slices": [{"args": [a, b, k], "result": x[a:b:k].tolist()} for a in range(8) for b in range(1, 9) for k in range(1, 5)],
    "cuts": cuts,
    "comma": m0[:2, 1].tolist(),
    "chain": m0[:2][1].tolist(),
    "filters": [m0[eval(c, {"m": m0})].tolist() for c in cases["filters"]],
    "nonzero": [i.tolist() for i in np.nonzero(m0 > 8)],
    "maskShape": list((m0 > 6).shape),
    "changes": [run(c)["changes"] for c in cases["changes"]],
    "experiments": [run(c) for c in cases["experiments"]],
}

# 1.4 数组变形
line = m0.ravel()


def reshape_or_none(args):
    try:
        return list(line.reshape(*args).shape)
    except ValueError:
        return None


reads = [line, line.reshape(3, 4), line.reshape(2, 6), line[::2], line[::-1]]
shared = line.copy()
b = shared.reshape(3, 4)
b[0, 0] = 99
reshape = {
    "x": line.tolist(),
    "holes": [reshape_or_none(a) for a in [(3, -1), (-1, 6), (-1,), (5, -1), (-1, -1)]],
    "quiz": [reshape_or_none(a) for a in [(4, 3), (5, 2), (2, -1), (8, -1), (12, 1), (2, 2, 3), (-1, 1), (3, 3)]],
    "insert": [list(np.expand_dims(m0, axis=k).shape) for k in range(3)],
    "none": [list(v.shape) for v in (m0[None, :, :], m0[:, None, :], m0[:, :, None])],
    "direction": [list(v.shape) for v in (line[:4], line[:4][None, :], line[:4][:, None])],
    "reads": [{"shape": list(v.shape), "strides": list(v.strides), "values": v.tolist(), "view": bool(np.shares_memory(v, line))} for v in reads],
    "shared": {"x": shared.tolist(), "shape": list(shared.shape)},
    "flat": [list(top.reshape(24, 22).shape), list(top.reshape(-1, 1).shape), list(top.reshape(-1).shape)],
}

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

out = {"numpy": np.__version__, "sums": sums, "banana": banana, "pixel": pixel, "reshape": reshape, "shelf": shelf, "reduce": shape_cases, "broadcast": broadcast_cases}
path = root / "demos" / "fixtures" / "numpy-reference.json"
path.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
print("wrote", path)
