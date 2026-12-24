"""跑读者写的函数，和 NumPy 事先算好的答案对照。浏览器和测试用的是同一份。"""
import contextlib
import io
import json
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


def compare(out, want):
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
    ok = a.shape == b.shape and a.dtype.kind != "b" and bool(np.allclose(a, b))
    return {"ok": ok, "shape": list(a.shape), "value": plain(a.tolist()) if a.size <= 60 and a.ndim <= 3 else None}


def check(source, name, tests):
    tests, printed = json.loads(tests), io.StringIO()
    scope = {"np": np, "__name__": "practice"}
    with contextlib.redirect_stdout(printed), warnings.catch_warnings():
        warnings.simplefilter("ignore")
        try:
            exec(compile(source, FILE, "exec"), scope)
        except BaseException as e:
            return json.dumps(explain(e))
        f = scope.get(name)
        if not callable(f):
            return json.dumps({"missing": True})
        results = []
        for t in tests:
            x = np.array(t["input"])
            before = x.copy()
            try:
                r = compare(f(x), t["want"])
                if r["ok"] and not np.array_equal(x, before):
                    r = {**r, "ok": False, "changed": True}
            except BaseException as e:
                r = {"ok": False, **explain(e)}
            results.append(r)
    return json.dumps({"tests": results, "printed": printed.getvalue()[:400]})
