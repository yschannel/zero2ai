"""第 3 章的参考答案：梯度、数值梯度、三种回归、梯度检验。由 make_reference.py 调用。"""
import json

import numpy as np


def softmax_rows(O):
    e = np.exp(O - O.max(axis=1, keepdims=True))
    return e / e.sum(axis=1, keepdims=True)


def ce(P, y):
    return -np.log(P[np.arange(len(y)), y]).mean()


def rel_error(a, b):
    return float(np.linalg.norm(a - b) / max(np.linalg.norm(a) + np.linalg.norm(b), 1e-12))


def chapter3(root, known, known_b):
    Q = np.array(json.loads((root / "demos/fixtures/new6.json").read_text()), dtype=float)
    truth, y3, I = np.array([0, 2, 1, 2, 0, 1]), np.arange(3), np.eye(3)
    loss = lambda W, b, A, y: ce(softmax_rows(A @ W.T + b), y)

    def grad(W, b, A, y):
        E = softmax_rows(A @ W.T + b) - I[y]
        return E.T @ A / len(y), E.mean(axis=0)

    # 3.1 从全 0 走，每步 0.001
    W, b, walk = np.zeros((3, 528)), np.zeros(3), []
    g0 = grad(W, b, known, y3)
    for n in range(51):
        if n in (0, 1, 2, 5, 10, 20, 50):
            walk.append([n, float(loss(W, b, known, y3)), int(((Q @ W.T + b).argmax(1) == truth).sum())])
        gW, gb = grad(W, b, known, y3)
        W, b = W - 0.001 * gW, b - 0.001 * gb

    # 3.2 第 2 章末尾的模型，在 6 张新图上
    W0, b0 = known / 500, known_b / 500
    gW, gb = grad(W0, b0, Q, truth)
    exact, w0 = np.concatenate([gW.ravel(), gb]), np.concatenate([W0.ravel(), b0])
    f = lambda w: loss(w[:1584].reshape(3, 528), w[1584:], Q, truth)

    def numeric(eps, both):
        w, g, base = w0.copy(), np.zeros(len(w0)), f(w0)
        for i in range(len(w)):
            old = w[i]
            w[i] = old + eps
            up = f(w)
            if both:
                w[i] = old - eps
                g[i] = (up - f(w)) / (2 * eps)
            else:
                g[i] = (up - base) / eps
            w[i] = old
        return g

    curve = [{"p": p, "central": rel_error(numeric(10.0**-p, True), exact), "forward": rel_error(numeric(10.0**-p, False), exact)} for p in range(1, 17)]
    (root / "demos/numeric/cases.json").write_text(json.dumps({"note": "由 scripts/chapter3.py 用 NumPy 算出来，不要手改", "curve": curve}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")

    # 3.3
    c = json.loads((root / "demos/residual/cases.json").read_text(encoding="utf-8"))
    Xr, yr = np.array(c["X"], float), np.array(c["Y"], float)
    residual = [{"w": w, "r": (Xr @ np.array(w) - yr).tolist(), "loss": float(((Xr @ np.array(w) - yr) ** 2).mean()), "grad": (2 / len(yr) * Xr.T @ (Xr @ np.array(w) - yr)).tolist()} for w in ([2, 1], [1, 1], [0, 0], [0.5, 2.5])]
    best = np.linalg.solve(Xr, yr).tolist()
    ripe = np.array(json.loads((root / "demos/saturate/cases.json").read_text(encoding="utf-8"))["ripe"], float)
    A8, t8, fit = np.c_[ripe[:, 0], np.ones(8)], ripe[:, 1], np.zeros(2)
    line = np.linalg.solve(A8.T @ A8, A8.T @ t8).tolist()
    for _ in range(50):
        p8 = 1 / (1 + np.exp(-A8 @ fit))
        fit -= np.linalg.solve(A8.T @ (A8 * (p8 * (1 - p8))[:, None]), A8.T @ (p8 - t8))
    big = c["big"]
    Xb, rb = np.array(big["X"], float), np.array(big["X"], float) @ np.array(big["w"], float) - np.array(big["Y"], float)
    big = {"r": rb.tolist(), "grad": (2 / len(rb) * Xb.T @ rb).tolist()}
    # 3.4
    s = lambda z: 1 / (1 + np.exp(-z))
    marks = np.array([2.0, 0, -2, -10])
    sat = {"p": s(marks).tolist(), "ds": (s(marks) * (1 - s(marks))).tolist(), "mse": (2 * (s(marks) - 1) * s(marks) * (1 - s(marks))).tolist(), "ce": (s(marks) - 1).tolist()}
    # 3.5
    c = json.loads((root / "demos/blame/cases.json").read_text(encoding="utf-8"))
    Xs = np.array(c["X"], float)
    Es = softmax_rows(Xs @ np.array(c["W"], float).T) - np.eye(2)[c["y"]]
    G = Es.T @ Xs
    E4 = softmax_rows(Q[:4] @ W0.T + b0) - I[truth[:4]]
    mix = {"E": E4.tolist(), "grad": (E4.T @ Q[:4] / 4).tolist()}
    # 3.6
    P = softmax_rows(Q @ W0.T + b0)
    nolabel = np.concatenate([(P.T @ Q / 6).ravel(), P.mean(axis=0)])
    central = numeric(1e-5, True)
    check = {"ok": rel_error(exact, central), "n": rel_error(exact * 6, central), "sign": rel_error(-exact, central), "half": rel_error(exact / 2, central), "label": rel_error(nolabel, central)}
    return {"loss0": float(loss(np.zeros((3, 528)), np.zeros(3), known, y3)), "g0": g0[0].tolist(), "dead": int((known.sum(0) == 0).sum()), "walk": walk,
            "norm": float(np.linalg.norm(exact)), "pick": float(gW[0][np.abs(gW[0]).argmax()]), "pickAt": int(np.abs(gW[0]).argmax()),
            "residual": residual, "best": best, "big": big, "line": line, "fit": fit.tolist(), "saturate": sat, "G": G.tolist(), "small": Es.tolist(), "mix": mix, "check": check}
