import { useState, useRef, useCallback } from "react";

declare global {
  interface Window {
    loadPyodide: (config: { indexURL: string }) => Promise<PyodideInstance>;
  }
}

interface PyodideInstance {
  runPythonAsync: (code: string) => Promise<unknown>;
  globals: {
    get: (key: string) => unknown;
    set: (key: string, value: unknown) => void;
  };
  loadPackage: (packages: string[]) => Promise<void>;
}

export type PyodideStatus = "idle" | "loading-script" | "loading-python" | "loading-packages" | "ready" | "error";

interface PyodideState {
  status: PyodideStatus;
  error: string | null;
}

const PYODIDE_URL = "https://cdn.jsdelivr.net/pyodide/v0.27.3/full/";

export function usePyodide() {
  const [state, setState] = useState<PyodideState>({ status: "idle", error: null });
  const pyodideRef = useRef<PyodideInstance | null>(null);
  const loadedRef = useRef(false);

  const loadPyodide = useCallback(async () => {
    if (loadedRef.current) return;
    loadedRef.current = true;

    try {
      // Step 1: load the script tag
      setState({ status: "loading-script", error: null });
      if (!window.loadPyodide) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement("script");
          script.src = `${PYODIDE_URL}pyodide.js`;
          script.onload = () => resolve();
          script.onerror = () => reject(new Error("Failed to load Pyodide script"));
          document.head.appendChild(script);
        });
      }

      // Step 2: boot the Python interpreter
      setState({ status: "loading-python", error: null });
      const pyodide = await window.loadPyodide({ indexURL: PYODIDE_URL });
      pyodideRef.current = pyodide;

      // Step 3: pre-load popular packages
      setState({ status: "loading-packages", error: null });
      await pyodide.loadPackage(["pandas", "numpy"]);

      setState({ status: "ready", error: null });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to load Python";
      setState({ status: "error", error: message });
      loadedRef.current = false;
    }
  }, []);

  const runCode = useCallback(async (code: string): Promise<string> => {
    if (!pyodideRef.current) return "Python is not loaded yet.";

    try {
      const pyodide = pyodideRef.current;

      await pyodide.runPythonAsync(`
import sys, io
_buf = io.StringIO()
sys.stdout = _buf
`);
      await pyodide.runPythonAsync(code);

      const output = await pyodide.runPythonAsync(`
sys.stdout = sys.__stdout__
_buf.getvalue()
`);
      return String(output || "(no output)");
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      try {
        await pyodideRef.current?.runPythonAsync("import sys; sys.stdout = sys.__stdout__");
      } catch (_) { /* ignore */ }
      return `⚠ Error:\n${message}`;
    }
  }, []);

  // Convenience booleans for components
  const ready = state.status === "ready";
  const loading = state.status !== "idle" && state.status !== "ready" && state.status !== "error";

  return { ...state, ready, loading, loadPyodide, runCode };
}
