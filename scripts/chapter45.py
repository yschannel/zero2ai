"""第 4 章的参考答案：似然、高斯、两种损失、先验。由 make_reference.py 调用。"""
import json

import numpy as np


def chapter45(root):
    read = lambda p: json.loads((root / "demos" / p / "cases.json").read_text(encoding="utf-8"))
    # 4.1、4.2
    table = [[c * p**k * (1 - p) ** (3 - k) for k, c in enumerate((1, 3, 3, 1))] for p in np.round(np.arange(1, 10) / 10, 1)]
    with np.errstate(all="ignore"):
        zero = repr(float(0 * np.log(np.float64(0.0)) + 5 * np.log(np.float64(1.0))))
    toss = {"like": 0.7**7 * 0.3**3, "log": 7 * np.log(0.7) + 3 * np.log(0.3), "slope": 7 / 0.4 - 3 / 0.6}
    # 4.3
    x = np.array(read("gauss")["weights"])
    dens = lambda v, m, s: np.exp(-((v - m) ** 2) / (2 * s * s)) / (s * np.sqrt(2 * np.pi))
    r = np.random.default_rng(0).normal(0, 10, (20000, 5))
    gauss = {"mu": x.mean(), "var": np.var(x), "best": np.log(dens(x, x.mean(), x.std())).sum(), "off": np.log(dens(x, 170, 9)).sum(), "bias": r.var(axis=1).mean(), "fair": r.var(axis=1, ddof=1).mean()}
    g = np.linspace(150, 165, 200001)
    d = dens(g, x.mean(), x.std())
    gauss["slab"], gauss["height"] = ((d[1:] + d[:-1]) / 2 * np.diff(g)).sum(), d[0]
    gauss["split"] = [(r**2).sum(axis=1).mean(), ((r - r.mean(axis=1, keepdims=True)) ** 2).sum(axis=1).mean(), 5 * (r.mean(axis=1) ** 2).mean()]
    # 4.4：3.4 的 8 根香蕉，和买香蕉的 5 单
    ripe = np.array(read("saturate")["ripe"], dtype=float)
    F1 = np.column_stack([ripe[:, 0], np.ones(len(ripe))])

    def bern(v):
        q = 1 / (1 + np.exp(-F1 @ v))
        own = np.where(ripe[:, 1] == 1, q, 1 - q)
        return own.prod(), -np.log(own).mean()

    v = np.zeros(2)
    for _ in range(50):  # 牛顿法
        q = 1 / (1 + np.exp(-F1 @ v))
        v = v - np.linalg.solve(F1.T @ (F1 * (q * (1 - q))[:, None]), F1.T @ (q - ripe[:, 1]))
    bx, by = np.array([[1, 3.6], [1.8, 4.6], [2.5, 8.4], [3.4, 9.6], [4.3, 13.6]]).T
    nll = lambda w, s: -np.log(dens(by, w * bx, s)).sum()
    origin = {"like": bern(np.array([0.8, -5.2]))[0], "ce": bern(np.array([0.8, -5.2]))[1], "best": bern(v)[1], "w": bx @ by / (bx @ bx), "nll": nll(2.2, 1), "wide": nll(2.2, 1.7)}
    # 4.5
    p = np.linspace(0, 1, 100001)[1:-1]
    prior = {"peaks": [p[np.argmax((h + 5) * np.log(p) + (t + 5) * np.log(1 - p))] for h, t in ((3, 0), (7, 3), (70, 30), (700, 300))], "ridge": [np.mean(bx * by) / (np.mean(bx * bx) + lam) for lam in (0, 2, 8)]}
    return json.loads(json.dumps({"table": table, "zero": zero, "toss": toss, "gauss": gauss, "origin": origin, "prior": prior}, default=float))
