"""跑读者写的函数，和 NumPy 事先算好的答案对照。浏览器和测试用的是同一份。"""
import ast
import contextlib
import io
import json
import math
import traceback
import warnings

import numpy as np

FILE = "你的代码"


def explain(e):
    """报错的最后一行，加上出错的是第几行。"""
    if isinstance(e, SyntaxError):
        return {"error": f"{type(e).__name__}: {e.msg}", "line": e.lineno}
    lines = [f.lineno for f in traceback.extract_tb(e.__traceback__) if f.filename == FILE]
    return {"error": traceback.format_exception_only(e)[-1].strip(), "line": lines[-1] if lines else None}


def plain(v):
    """数组变成能写进 JSON 的样子；inf 和 nan 写成文字。"""
    if isinstance(v, list):
        return [plain(x) for x in v]
    return v if isinstance(v, bool) or np.isfinite(v) else str(v)


def compare(out, want, tol=None):
    if out is None:
        return {"ok": False, "none": True}
    if callable(out) and not isinstance(out, np.ndarray):
        return {"ok": False, "method": repr(out).split(" at 0x")[0].rstrip(">") + ">"}
    try:
        a = np.asarray(out)
    except ValueError:
        a = None
    if a is None or a.dtype.kind not in "biuf":
        return {"ok": False, "text": repr(out)[:200]}
    b = np.array(want["value"])
    ok = a.shape == b.shape and a.dtype.kind != "b" and bool(np.allclose(a, b) if tol is None else np.allclose(a, b, rtol=tol, atol=tol))
    return {"ok": ok, "shape": list(a.shape), "value": plain(a.tolist()) if a.size <= 60 and a.ndim <= 3 else None}


LOOPS = (ast.For, ast.While, ast.ListComp, ast.GeneratorExp)


def rivals(f, other, times):
    """随机出很多组得分，两种写法都算一遍。对不上就停在第一组。"""
    rng = np.random.default_rng(0)
    for _ in range(times):
        x = np.round(rng.normal(size=rng.integers(2, 6)) * rng.choice([1, 10, 1000]), 2)
        want = np.asarray(other(x.copy()))
        r = compare(f(x), {"value": want.tolist()})
        if not r["ok"]:
            return {**r, "input": x.tolist(), "want": {"shape": list(want.shape), "value": plain(want.tolist())}}
    return {"ok": True, "shape": [], "value": times}


def given(x):
    """题目给的一个参数：{"py": "lambda …"} 是函数，数就是数，一堆数变成数组。"""
    if isinstance(x, dict):
        return eval(x["py"], {"np": np})
    return np.array(x) if isinstance(x, list) else x


def check(source, name, tests, loop=False, against="", other=""):
    """loop：必须用循环。against、other：拿来对照的函数叫什么、源代码是什么。"""
    tests, printed = json.loads(tests), io.StringIO()
    scope = {"np": np, "math": math, "__name__": "practice"}
    with contextlib.redirect_stdout(printed), warnings.catch_warnings():
        warnings.simplefilter("ignore")
        try:
            exec(compile(source, FILE, "exec"), scope)
        except BaseException as e:
            return json.dumps(explain(e))
        f = scope.get(name)
        if not callable(f):
            return json.dumps({"missing": True})
        if loop and not any(isinstance(n, LOOPS) for n in ast.walk(ast.parse(source))):
            return json.dumps({"noloop": True})
        results = []
        for t in tests:
            try:
                if "random" in t:
                    ours = {"np": np, "math": math, "__name__": "practice"}
                    exec(compile(other, "other", "exec"), ours)
                    results.append(rivals(f, ours[against], t["random"]))
                    continue
                args = [given(x) for x in t["inputs"]]
                before = [x.copy() if isinstance(x, np.ndarray) else x for x in args]
                r = compare(f(*args), t["want"], t.get("tol"))
                touched = [i for i, (x, y) in enumerate(zip(args, before)) if isinstance(y, np.ndarray) and not np.array_equal(x, y)]
                if r["ok"] and touched:
                    r = {**r, "ok": False, "changed": touched[0] + 1}
            except BaseException as e:
                r = {"ok": False, **explain(e)}
            results.append(r)
    return json.dumps({"tests": results, "printed": printed.getvalue()[:400]})
