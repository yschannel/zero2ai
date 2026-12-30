"""第 4、5 章的参考答案：似然、高斯、先验、线性回归、逻辑回归。由 make_reference.py 调用。"""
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
    # 5.1 到 5.3
    c = read("linreg")
    X, y, km = (np.array(c[k], dtype=float) for k in ("x", "y", "km"))
    A = np.column_stack([X, np.ones(len(X))])
    w = np.linalg.solve(A.T @ A, A.T @ y)
    mse, grad = lambda w: ((A @ w - y) ** 2).mean(), lambda w: 2 / len(y) * A.T @ (A @ w - y)
    H = 2 / len(y) * A.T @ A
    runs = {}
    for lr in (0.004, 0.05, 0.093, 0.105):
        v = np.zeros(2)
        for _ in range(100):
            v = v - lr * grad(v)
        runs[str(lr)] = mse(v)
    linreg = {"best": w.tolist(), "floor": mse(w), "nobias": float(X @ y / (X @ X)), "nobiasMse": float(((X * (X @ y / (X @ X)) - y) ** 2).mean()), "grad": grad(np.array([1.5, 10.0])).tolist(), "steep": sorted(np.linalg.eigvalsh(H).tolist(), reverse=True), "runs": runs}
    X4, y4 = np.array([[1, 1], [2, 1], [4, 1], [5, 1]], dtype=float), np.array([9, 13, 17, 21], dtype=float)
    A4, c4 = X4.T @ X4, X4.T @ y4
    w4 = np.linalg.solve(A4, c4)
    linreg["four"] = {"A": A4.tolist(), "c": c4.tolist(), "w": w4.tolist(), "floor": float(((X4 @ w4 - y4) ** 2).mean()), "slope": (2 / 4 * X4.T @ (X4 @ np.array([5.0, 11.0]) - y4)).tolist()}
    X3, K3, y3 = np.array([[1, 1], [1, 1], [4, 1.0]]), np.array([[1, 0.5], [1, 0.5], [4, 2.0]]), np.array([4, 12, 14.0])
    w3 = np.linalg.solve(X3.T @ X3, X3.T @ y3)
    linreg["plane"] = {"w": w3.tolist(), "r": (X3 @ w3 - y3).tolist(), "A": (K3.T @ K3).tolist(), "c": (K3.T @ y3).tolist(), "rank": [int(np.linalg.matrix_rank(X3)), int(np.linalg.matrix_rank(K3)), int(np.linalg.matrix_rank(np.column_stack([X, X * 1.1023])))], "A1": (X3.T @ X3).tolist(), "c1": (X3.T @ y3).tolist()}
    # 5.2：两列几乎一样时，solve 和 inv 的解代回去，和 c 最多差多少
    N2 = np.column_stack([X, X + 1e-7 * km])
    An, cn = N2.T @ N2, N2.T @ y
    linreg["near"] = [float(np.abs(An @ v - cn).max()) for v in (np.linalg.solve(An, cn), np.linalg.inv(An) @ cn)]
    # 5.4：距离从公里换成米，要多少步才能把离谷底的距离缩到 1/100
    cost = y + 1.5 * km
    cost = cost - cost.mean()

    def steps(F, cap=10**8):
        B = 2 / len(y) * F.T @ F
        lam, V = np.linalg.eigh(B)
        best = np.linalg.solve(B, 2 / len(y) * F.T @ cost)
        q, d = 1 - 1.8 / lam.max() * lam, V.T @ -best
        ok = lambda n: np.linalg.norm(d * q**n) <= np.linalg.norm(best) / 100
        hi = 1
        while not ok(hi) and hi < cap:
            hi *= 2
        lo = hi // 2
        while hi - lo > 1:
            mid = (lo + hi) // 2
            lo, hi = (lo, mid) if ok(mid) else (mid, hi)
        return hi

    mid = lambda a: a - a.mean()
    scale = {str(k): steps(np.column_stack([mid(X), mid(km) * k])) for k in (1, 2, 5, 10, 1000)}
    scale["tidy"] = steps(np.column_stack([mid(X) / X.std(), mid(km) / km.std()]))
    z = (km - km.mean()) / km.std()
    scale["steep"] = [2 / len(km) * (mid(km) ** 2).sum(), 2 / len(km) * ((mid(km) * 3) ** 2).sum(), 2 / len(km) * (z**2).sum()]
    # 5.5
    P = np.array(read("logistic")["points"], dtype=float)
    F, t, v = np.column_stack([P[:, :2], np.ones(len(P))]), P[:, 2], np.zeros(3)
    for _ in range(600):
        v = v - 0.5 / len(P) * F.T @ (1 / (1 + np.exp(-F @ v)) - t)
    q = 1 / (1 + np.exp(-F @ v))
    logistic = {"w": v.tolist(), "loss": float(-(t * np.log(q) + (1 - t) * np.log(1 - q)).mean()), "accuracy": float(((q >= 0.5) == (t == 1)).mean())}
    # 能完全分开的，和混在一起的：权重的大小
    apart = np.array([p for p in P.tolist() if p[:2] != [-0.63, 0.32]])
    blend = np.vstack([apart, np.array(read("logistic")["mixed"], dtype=float)])

    def sizes(D, marks):
        F, u, out = np.column_stack([D[:, :2], np.ones(len(D))]), np.zeros(3), []
        for i in range(1, max(marks) + 1):
            u = u - 0.5 / len(D) * F.T @ (1 / (1 + np.exp(-F @ u)) - D[:, 2])
            if i in marks:
                out.append(float(np.hypot(u[0], u[1])))
        return out

    # 5.3 换一个损失：只看有多黄，一个权重，交叉熵
    cx, cy = P[:, 0], P[:, 2]
    sig = lambda z: 1 / (1 + np.exp(-z))
    cg = lambda u: float(((sig(u * cx) - cy) * cx).mean())
    best1 = 0.0
    for _ in range(5000):
        best1 -= 4 * cg(best1)
    walks = []
    for lr in (1, 4, 10, 40):
        u, line = 0.0, [0.0]
        for _ in range(400):
            u -= lr * cg(u)
            line.append(u)
        walks.append(line[:12] + line[-2:])
    logistic["single"] = {"best": best1, "max": float((cx**2).mean() / 4), "loss": [float((np.logaddexp(0, u * cx) - cy * u * cx).mean()) for u in (0, 2, 8)], "bend": float((sig(3 * cx) * (1 - sig(3 * cx)) * cx**2).mean()), "walks": walks}
    logistic["grow"] = [sizes(apart, (100, 600, 5000)), sizes(blend, (100, 600, 5000))]
    return json.loads(json.dumps({"table": table, "zero": zero, "toss": toss, "gauss": gauss, "origin": origin, "prior": prior, "linreg": linreg, "scale": scale, "logistic": logistic}, default=float))
