"""用 NumPy 生成 demo 的参考答案，供 demos/*/math.test.js 对照。

用法：python scripts/make_reference.py
"""
import json
import math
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
    "add": (top + 3).tolist(),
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
    "lists": [{"at": list(at), "result": m0[0][list(at)].tolist()} for at in [(2, 0), (0, 2), (3, 3, 1), (3, 2, 1, 0), (0, 0, 0, 0, 0, 2)]],
    "listShares": bool(np.shares_memory(m0[0], m0[0][[2, 0]])),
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

# 1.5 沿着一个方向算
ones = lambda s: np.ones(s)
axis_quiz = [((3, 4), 0, False), ((5, 2), 1, False), ((2, 3, 4), 1, False), ((2, 3, 4), -1, False), ((2, 3, 4), (0, 2), False), ((3, 4), 1, True), ((2, 3, 4), 0, True)]
reduce_ref = {
    "sum": [m0.sum(axis=0).tolist(), m0.sum(axis=1).tolist(), int(m0.sum())],
    "mean": m0.mean(axis=1).tolist(),
    "max": m0.max(axis=1).tolist(),
    "count": (m0 > 6).sum(axis=1).tolist(),
    "keep": m0.sum(axis=1, keepdims=True).tolist(),
    "quiz": [list(ones(s).sum(axis=a, keepdims=k).shape) for s, a, k in axis_quiz],
    "strike": {"".join(map(str, a)): list(ones((2, 3, 4)).sum(axis=a).shape) for a in [(0,), (1,), (2,), (0, 1), (0, 2), (1, 2), (0, 1, 2)]},
    "banana": [list(top.sum(axis=0).shape), list(top.sum(axis=1).shape)],
}

# 1.6 广播
sq = np.array([[1, 2], [10, 20]])
light_col = np.arange(22) // 4


def fails(f):
    try:
        f()
    except ValueError as e:
        return str(e).strip()


page6 = {
    "basics": [(m0 + 10).tolist(), (m0 + np.array([10, 20, 30, 40])).tolist(), (m0 + np.array([[100], [200], [300]])).tolist()],
    "center": (m0 - m0.mean(axis=1, keepdims=True)).tolist(),
    "trap": [(sq - sq.mean(axis=1)).tolist(), (sq - sq.mean(axis=1, keepdims=True)).tolist()],
    "light": (top + light_col[:, None]).tolist(),
    "error": fails(lambda: m0 - m0.mean(axis=1)),
    "which": [fails(lambda: top + light_col), fails(lambda: top + light_col[None, :])],
}
pairs6 = [((3, 4), (4,)), ((3, 4), (3,)), ((3, 4), (3, 1)), ((3, 1), (4,)), ((2, 3, 4), (3, 1)),
          ((5, 4), (4,)), ((5, 4), (5,)), ((5, 4), (5, 1)), ((2, 3), (3, 2)), ((6, 1), (3,)), ((4, 2), (4,)),
          ((2, 1, 3), (4, 1)), ((2, 4), (2, 2)), ((22, 24), (24,)), ((22, 24), (22,))]

broadcast_cases = []
pairs = [((3, 4), (3,)), ((3, 4), (3, 1)), ((3, 4), (4,)), ((3, 1), (4,)),
         ((3, 2), (3,)), ((2, 1, 3), (4, 1)), ((5,), (5,)), ((1,), (3, 4))] + pairs6
for s1, s2 in pairs:
    try:
        r = list(np.broadcast_shapes(s1, s2))
        ok = True
    except ValueError:
        r, ok = None, False
    broadcast_cases.append({"a": list(s1), "b": list(s2), "ok": ok, "result": r})

# 1.7 和 2.8 动手练习：每道测试的正确结果，页面和检查都用它
practice_dir = root / "demos" / "practice"
practice = json.loads((practice_dir / "cases.json").read_text(encoding="utf-8"))
want = {}
for t in practice["tasks"]:
    outs = [np.asarray(eval(t["answer"], {"np": np, t["arg"]: np.array(practice["x"] if c["input"] == "x" else c["input"])})) for c in t["tests"]]
    want[t["name"]] = [{"shape": list(v.shape), "value": v.tolist()} for v in outs]
def given(x):
    return eval(x["py"], {"np": np}) if isinstance(x, dict) else np.array(x) if isinstance(x, list) else x


for t in [t for name in ("softmax", "gradient", "likelihood", "training") for t in json.loads((practice_dir / f"{name}.json").read_text(encoding="utf-8"))["tasks"]]:
    scope = {"np": np, "math": math}
    exec(f"def f({', '.join(t['args'])}):\n    " + "\n    ".join(t["answer"]), scope)
    outs = [np.asarray(scope["f"](*map(given, c["inputs"]))) for c in t["tests"] if "inputs" in c]
    want[t["name"]] = [{"shape": list(v.shape), "value": v.tolist()} for v in outs]
(practice_dir / "want.json").write_text(json.dumps(want, ensure_ascii=False) + "\n", encoding="utf-8")


# 附录
def message(f):
    try:
        f()
    except Exception as e:
        return f"{type(e).__name__}: {e}"


lol = [[1, 2, 3], [4, 5, 6]]
a5, l5 = np.array([1, 2, 3, 4, 5]), [1, 2, 3, 4, 5]
a5[1:4][0] = 99
lb = l5[1:4]
lb[0] = 99
s3 = np.array([30, 10, 20])
extra = {
    "listIndex": message(lambda: lol[1, 2]), "arrayIndex": int(np.array(lol)[1, 2]),
    "arrayAfter": a5.tolist(), "listAfter": l5,
    "listReshape": message(lambda: lol.reshape(3, 2)), "arrayReshape": np.array(lol).reshape(3, 2).tolist(),
    "sorted": np.sort(s3).tolist(), "argsort": np.argsort(s3).tolist(), "inplace": s3.copy().sort(),
    "joined": np.concatenate((np.array([1, 2, 3]), np.array([4, 5, 6]))).tolist(),
    "orderC": np.arange(6).reshape(2, 3).tolist(), "orderF": np.arange(6).reshape(2, 3, order="F").tolist(),
    "contiguous": [bool(v.flags["C_CONTIGUOUS"]) for v in (np.arange(6)[::2], np.arange(6)[::2].copy())],
    "shares": [bool(np.shares_memory(s3, s3[:2])), bool(np.shares_memory(s3, s3[:2].copy()))],
    "notCallable": message(lambda: s3(0)),
    "zeros": str(np.zeros(3)), "mixed": str(np.array([1, 2, 3.5])), "comma": [type((4)).__name__, type((4,)).__name__],
}

# 2.1 欧氏距离
near_dir = root / "demos" / "nearest"
near = json.loads((near_dir / "cases.json").read_text(encoding="utf-8"))
fruits = json.loads((near_dir / "fruits.json").read_text(encoding="utf-8"))
known = np.stack([top.reshape(-1), np.array(fruits["apple"]).reshape(-1), np.array(fruits["cherry"]).reshape(-1)])
dist = lambda X, x: np.sqrt(((X - x) ** 2).sum(axis=1))
nx, nX = np.array(near["x"]), np.array(near["X"])
steps = [nX - nx, (nX - nx) ** 2, ((nX - nx) ** 2).sum(axis=1), dist(nX, nx)]
nearest = {
    "pair": float(np.sqrt(((nX[0] - nx) ** 2).sum())),
    "steps": [v.tolist() for v in steps], "shapes": [list(v.shape) for v in steps], "argmin": int(steps[-1].argmin()),
    "quiz": [{"d": dist(np.array(q["X"]), np.array(q["x"])).tolist(), "best": int(dist(np.array(q["X"]), np.array(q["x"])).argmin())} for q in near["quiz"]],
    "knownShape": list(known.shape), "between": [dist(known, row).tolist() for row in known],
    "noMethod": message(lambda: steps[2].sqrt()),
}

# 2.2 距离矩阵
pc = json.loads((root / "demos" / "pairs" / "cases.json").read_text(encoding="utf-8"))
pQ, pq, px = np.array(pc["Q"]), np.array(pc["q"]), np.array(pc["x"])
pdiff = pQ[:, None, :] - nX[None, :, :]
scope = {"Q": np.zeros((100, 528)), "X": np.zeros((50, 528)), "diff": np.zeros((100, 50, 528)), "D": np.zeros((100, 50))}


def shape_or_error(code):
    try:
        return str(eval(code, dict(scope)).shape)
    except ValueError:
        return "报错"


pairs22 = {
    "spread": (pq[:, None] - px[None, :]).tolist(),
    "diff": pdiff.tolist(), "squared": (pdiff ** 2).tolist(), "sums": (pdiff ** 2).sum(axis=2).tolist(), "D": np.sqrt((pdiff ** 2).sum(axis=2)).tolist(),
    "shapes": [list(v.shape) for v in (pQ[:, None, :], nX[None, :, :], pdiff, pdiff.sum(axis=2))],
    "quiz": [shape_or_error(q["code"]) for q in pc["quiz"]],
    "error": message(lambda: np.zeros((6, 528)) - np.zeros((3, 528))),
    # 不真的占内存：一个数铺开成那么大，再乘上一个数的字节数
    "bytes": [[int(np.broadcast_to(np.float64(0), s).size) * np.dtype(np.float64).itemsize for s in ((n, n, 528), (n, n))] for n in (100, 1000, 10000)],
}

# 2.3 点积和矩阵乘法
mc = json.loads((root / "demos" / "matmul" / "cases.json").read_text(encoding="utf-8"))
mG, mqq, mxx = pQ @ nX.T, (pQ ** 2).sum(axis=1), (nX ** 2).sum(axis=1)
mD2 = mqq[:, None] + mxx[None, :] - 2 * mG


def at_shape(a, b):
    try:
        v = (np.zeros(a) @ np.zeros(b)).shape
        return f"({v[0]},)" if len(v) == 1 else str(v)
    except ValueError:
        return "报错"


near_a = np.float64(mc["near"])
matmul23 = {
    "G": mG.tolist(), "qq": mqq.tolist(), "xx": mxx.tolist(), "D2": mD2.tolist(), "D": np.sqrt(np.maximum(mD2, 0)).tolist(),
    "overlap": (known @ known[0]).tolist(), "shapes": [at_shape(s["a"], s["b"]) for s in mc["shapes"]],
    "AB": (np.array(mc["A"]) @ np.array(mc["B"])).tolist(),
    "diffAt": message(lambda: np.zeros((3, 3, 2)) @ np.zeros((3, 3, 2))),
    "precision": [[float(np.sqrt((near_a - b) * (near_a - b))), float(near_a * near_a + b * b - 2 * (near_a * b))] for b in (near_a + g for g in mc["gaps"])],
    # 正文里对 nan 的几句话：负数开方、0 / 0 得 nan；一个 nan 传染整个结果；和自己也不相等
    "nan": [bool(v) for v in (np.isnan(np.sqrt(np.float64(-1))), np.isnan(np.float64(0) / np.float64(0)), np.isnan(np.array([1, np.nan, 3]).sum()), np.isnan(np.nan * 0), np.nan != np.nan)],
    "clipped": np.maximum(np.array([-1.8e-12, 0, 4]), 0).tolist(),
}

# 2.4 线性层
lc = json.loads((root / "demos" / "linear" / "cases.json").read_text(encoding="utf-8"))
lx, lW, lb = np.array(lc["x"]), np.array(lc["W"]), -mxx / 2
rng = np.random.default_rng(0)
many = rng.integers(0, 10, size=(200, known.shape[1]))  # 随便 200 张图，看两种办法选出来的是不是同一个
known_b = -(known ** 2).sum(axis=1) / 2
linear24 = {
    "products": (lW * lx).tolist(), "scores": (lW @ lx).tolist(), "b": lb.tolist(), "O": (pQ @ nX.T + lb).tolist(),
    "quiz": [(np.array(q["W"]) @ np.array(q["x"]) + np.array(q["b"])).tolist() for q in lc["quiz"]], "fruitB": known_b.tolist(),
    "same": bool(((many @ known.T + known_b).argmax(axis=1) == np.stack([dist(known, m) for m in many]).argmin(axis=1)).all()),
}

# 2.5 softmax。用的是没减最大值的写法，得分都不大，不会溢出
sc = json.loads((root / "demos" / "softmax" / "cases.json").read_text(encoding="utf-8"))


def softmax(o):
    e = np.exp(np.array(o, dtype=float))
    return e / e.sum()


softmax25 = {
    "exp": np.exp(np.array(sc["o"])).tolist(), "p": softmax(sc["o"]).tolist(), "shift": softmax(np.array(sc["shift"]) + 100).tolist(),
    "double": softmax(np.array(sc["shift"]) * 2).tolist(), "quiz": [softmax(q["o"]).tolist() for q in sc["quiz"]],
    "ln2": softmax([5, 5 + np.log(2)]).tolist(), "two": [softmax([2, 0])[0].item(), softmax([0, 2])[0].item()],
    "tooBig": [str(v) for v in softmax([1133, -1561.5, -332])],
}

# 2.6 数值稳定性
tc = json.loads((root / "demos" / "stable" / "cases.json").read_text(encoding="utf-8"))
words = lambda a: [repr(float(v)) for v in a]


def warns(x):
    import warnings
    with warnings.catch_warnings(record=True) as got:
        warnings.simplefilter("always")
        np.exp(np.float64(x))
    return bool(got)


def stable(o):
    shifted = o - o.max()
    e = np.exp(shifted)
    return e / e.sum()


def run_quiz(q):
    """真的把小测里的几行跑一遍，和循环版逐层算的答案比"""
    O = np.random.default_rng(1).normal(size=q["shape"]) * 3
    try:
        m = eval(q["max"], {"O": O})
        e = np.exp(O - m)
        got = e / eval(q["sum"], {"e": e})
    except ValueError:
        return "error"
    return "right" if np.allclose(got, np.stack([stable(o) for o in O])) else "wrong"


warned = [warns(710.0), warns(-746.0)]  # 要在下面关掉警告之前测
with np.errstate(all="ignore"):
    tO, raw = np.array(tc["O"], dtype=float), np.array([1133, -1561.5, -332])
    rmax = tO.max(axis=1, keepdims=True)
    te = np.exp(tO - rmax)
    rsum = te.sum(axis=1, keepdims=True)
    stable26 = {
        "edges": words(np.exp(np.array([709.0, 710, -745, -746, -1000]))), "warned": warned,
        "divided": [words(softmax(raw / d)) for d in tc["divide"]],
        "sets": [[words(softmax(np.array(o) - c)) for c in (0, min(o), max(o))] for o in tc["sets"]],
        "rowMax": rmax.ravel().tolist(), "rowSum": rsum.ravel().tolist(), "e": te.tolist(), "P": (te / rsum).tolist(),
        "quiz": [run_quiz(q) for q in tc["quiz"]], "final": words(stable(raw)),
        "check": [bool(np.isfinite(a).all()) for a in (stable(raw), softmax(raw))],
        "cherry": float(stable(np.array([146, 846.5, 1635]) / 500)[2]),
    }

# 2.7 交叉熵
ec = json.loads((root / "demos" / "entropy" / "cases.json").read_text(encoding="utf-8"))
eP, eY = np.array(ec["P"]), np.eye(3)[ec["answers"]]
elogs = -np.log(eP)
elosses = (eY * elogs).sum(axis=1)
new6 = np.array([[531, -1435.5, -570], [83, 1098.5, 2272], [734, 3205.5, 1537], [146, 846.5, 1635], [1133, -1561.5, -332], [860, 3142.5, 1229]])
truth6, Y6 = np.array([0, 2, 1, 2, 0, 1]), np.eye(3)[[0, 2, 1, 2, 0, 1]]


def cross_entropy(P, Y):
    safe_P = np.clip(P, 1e-12, 1)
    return -(Y * np.log(safe_P)).sum(axis=1)


def model6(scores):
    prob = np.stack([stable(o) for o in scores / 500])
    each = cross_entropy(prob, Y6)
    return {"right": prob[np.arange(6), truth6].tolist(), "losses": each.tolist(), "mean": float(each.mean())}


prob6 = np.stack([stable(o) for o in new6 / 500])
with np.errstate(all="ignore"):
    sure = np.array([[1.0, 0, 0]])
    entropy27 = {
        "logs": elogs.tolist(), "kept": (eY * elogs).tolist(), "losses": elosses.tolist(), "mean": float(elosses.mean()), "Y": eY.astype(int).tolist(),
        "marks": (-np.log(np.array(ec["marks"]))).tolist(), "models": [model6(new6 - known_b), model6(new6)],
        "pick": bool(np.allclose(-np.log(prob6[np.arange(6), truth6]), cross_entropy(prob6, Y6))),
        "quiz": [cross_entropy(np.array(q["P"]), np.eye(3)[q["answers"]]).tolist() for q in ec["quiz"]],
        "zero": repr(float(-(sure * np.log(sure)).sum())), "clipped": repr(abs(float(cross_entropy(sure, sure)[0]))),
        "clamped": repr(-max(1e-12, float(np.log(0.3)))),
    }

# ---------- 第 3 章 梯度 ----------
from chapter3 import chapter3  # noqa: E402
from chapter45 import chapter45  # noqa: E402

ch3 = chapter3(root, known.astype(float), known_b)
ch45 = chapter45(root)

out = {"ch3": ch3, "ch45": ch45, "entropy": entropy27, "stable": stable26, "softmax": softmax25, "linear": linear24, "matmul": matmul23, "pairs": pairs22, "nearest": nearest, "extra": extra, "numpy": np.__version__, "sums": sums, "banana": banana, "pixel": pixel, "reshape": reshape, "reduceDemo": reduce_ref, "page6": page6, "shelf": shelf, "reduce": shape_cases, "broadcast": broadcast_cases}
path = root / "demos" / "fixtures" / "numpy-reference.json"
path.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
print("wrote", path)
