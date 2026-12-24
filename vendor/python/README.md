1.7 的代码框在浏览器里跑真的 Python 和 NumPy。

- Python 本身来自 npm 包 `pyodide`（MPL-2.0），版本在 `package.json` 里写死。
- 这里的 NumPy（BSD-3-Clause）取自 Pyodide 同一版本的官方发布包，哈希和 `pyodide-lock.json` 里记的一致，没有改动。npm 包里不带它，所以放在仓库里。
- 升级 `pyodide` 时，要从对应版本的发布包里换掉这个文件。

构建时 `scripts/copy-python.mjs` 会把两者一起复制到 `docs/public/py/`。
