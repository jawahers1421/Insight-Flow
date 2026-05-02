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

interface PyodideState {
  ready: boolean;
  loading: boolean;
  error: string | null;
}

const PYODIDE_URL = "https://cdn.jsdelivr.net/pyodide/v0.27.3/full/";

export function usePyodide() {
  const [state, setState] = useState<PyodideState>({
    ready: false,
    loading: false,
    error: null,
  });
  const pyodideRef = useRef<PyodideInstance | null>(null);
  const loadedRef = useRef(false);

  const loadPyodide = useCallback(async () => {
    if (loadedRef.current || state.loading) return;
    loadedRef.current = true;
    setState({ ready: false, loading: true, error: null });

    try {
      if (!window.loadPyodide) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement("script");
          script.src = `${PYODIDE_URL}pyodide.js`;
          script.onload = () => resolve();
          script.onerror = () => reject(new Error("Failed to load Pyodide script"));
          document.head.appendChild(script);
        });
      }

      const pyodide = await window.loadPyodide({ indexURL: PYODIDE_URL });
      pyodideRef.current = pyodide;
      setState({ ready: true, loading: false, error: null });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to load Python";
      setState({ ready: false, loading: false, error: message });
      loadedRef.current = false;
    }
  }, [state.loading]);

  const runCode = useCallback(async (code: string): Promise<string> => {
    if (!pyodideRef.current) return "Python is not loaded yet.";

    try {
      const pyodide = pyodideRef.current;

      // Redirect stdout
      const setupCode = `
import sys
import io
_stdout_capture = io.StringIO()
sys.stdout = _stdout_capture
`;
      await pyodide.runPythonAsync(setupCode);
      await pyodide.runPythonAsync(code);

      const outputCode = `
sys.stdout = sys.__stdout__
_output = _stdout_capture.getvalue()
_output
`;
      const output = await pyodide.runPythonAsync(outputCode);
      return String(output || "(no output)");
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      // Restore stdout on error
      try {
        await pyodideRef.current?.runPythonAsync("import sys; sys.stdout = sys.__stdout__");
      } catch (_) { /* ignore */ }
      return `Error: ${message}`;
    }
  }, []);

  return { ...state, loadPyodide, runCode };
}
