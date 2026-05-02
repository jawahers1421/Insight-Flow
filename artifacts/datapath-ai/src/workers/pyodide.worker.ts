// Web Worker — isolated Python runtime.
// Uses Pyodide's official ES module build so importScripts() is not needed.

const PYODIDE_URL = "https://cdn.jsdelivr.net/pyodide/v0.27.3/full/";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let pyodide: any = null;

async function init() {
  self.postMessage({ type: "status", status: "loading-script" });

  // Pyodide's ES module entry point
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { loadPyodide } = await import(/* @vite-ignore */ `${PYODIDE_URL}pyodide.mjs`);

  self.postMessage({ type: "status", status: "loading-python" });
  pyodide = await loadPyodide({ indexURL: PYODIDE_URL });

  self.postMessage({ type: "status", status: "loading-packages" });
  await pyodide.loadPackage(["pandas", "numpy"]);

  self.postMessage({ type: "status", status: "ready" });
}

self.onmessage = async (e: MessageEvent) => {
  const { id, type, code } = e.data as { id?: number; type: string; code?: string };

  if (type === "init") {
    try {
      await init();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      self.postMessage({ type: "error", error: msg });
    }
    return;
  }

  if (type === "run") {
    if (!pyodide) {
      self.postMessage({ id, type: "result", output: "Python not ready yet." });
      return;
    }

    const wrapped = `
import sys as _sys
from io import StringIO as _SIO
_buf = _SIO()
_prev = _sys.stdout
_sys.stdout = _buf
_err = None
try:
    exec(${JSON.stringify(code ?? "")}, {})
except Exception as _e:
    _err = _e
finally:
    _sys.stdout = _prev
if _err is not None:
    raise _err
_buf.getvalue()
`.trim();

    try {
      const out = await pyodide.runPythonAsync(wrapped);
      self.postMessage({ id, type: "result", output: String(out ?? "") || "(no output)" });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      self.postMessage({ id, type: "result", output: `⚠ Error:\n${msg}` });
    }
  }
};
