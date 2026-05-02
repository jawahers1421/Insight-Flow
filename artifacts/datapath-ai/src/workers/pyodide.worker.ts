// Pyodide Web Worker — loads Python quickly, then lazy-loads packages on demand.

const PYODIDE_URL = "https://cdn.jsdelivr.net/pyodide/v0.27.3/full/";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let pyodide: any = null;

async function init() {
  self.postMessage({ type: "status", status: "loading-python" });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { loadPyodide } = await import(/* @vite-ignore */ `${PYODIDE_URL}pyodide.mjs`) as any;

  pyodide = await loadPyodide({ indexURL: PYODIDE_URL });

  // Pre-install only the micro-packages needed for basic Python.
  // Heavy data packages (pandas, numpy) load on first use via loadPackagesFromImports.
  self.postMessage({ type: "status", status: "ready" });
}

self.onmessage = async (e: MessageEvent) => {
  const { id, type, code } = e.data as { id?: number; type: string; code?: string };

  if (type === "init") {
    try {
      await init();
    } catch (err) {
      self.postMessage({ type: "error", error: String(err) });
    }
    return;
  }

  if (type === "run") {
    if (!pyodide) {
      self.postMessage({ id, type: "result", output: "Python not ready yet — please wait." });
      return;
    }

    // Notify UI that we are running (packages may need to download first)
    self.postMessage({ id, type: "running" });

    try {
      // Auto-install any packages imported in the user's code
      await pyodide.loadPackagesFromImports(code ?? "");
    } catch {
      // ignore — package might already be loaded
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
    import traceback as _tb
    _err = _tb.format_exc()
finally:
    _sys.stdout = _prev

_buf.getvalue() if _err is None else _err
`.trim();

    try {
      const out = await pyodide.runPythonAsync(wrapped);
      const text = String(out ?? "");
      self.postMessage({ id, type: "result", output: text || "(no output)" });
    } catch (err) {
      self.postMessage({ id, type: "result", output: `⚠ Error:\n${String(err)}` });
    }
  }
};
