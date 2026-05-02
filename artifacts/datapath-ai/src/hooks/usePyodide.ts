import { useState, useEffect, useCallback, useRef } from "react";

export type PyodideStatus =
  | "idle"
  | "loading-script"
  | "loading-python"
  | "loading-packages"
  | "ready"
  | "error";

type PendingResolver = (output: string) => void;

// ── Module-level worker singleton (survives React component remounts) ─
let _worker: Worker | null = null;
let _status: PyodideStatus = "idle";
let _error: string | null = null;
let _pendingRuns = new Map<number, PendingResolver>();
let _runId = 0;
const _statusListeners = new Set<() => void>();

function notifyStatus() {
  _statusListeners.forEach((fn) => fn());
}

function getOrCreateWorker(): Worker {
  if (_worker) return _worker;

  _worker = new Worker(
    new URL("../workers/pyodide.worker.ts", import.meta.url),
    { type: "module" }
  );

  _worker.onmessage = (e: MessageEvent) => {
    const { type, status, error, id, output } = e.data;

    if (type === "status") {
      _status = status as PyodideStatus;
      notifyStatus();
    } else if (type === "error") {
      _status = "error";
      _error = error;
      notifyStatus();
    } else if (type === "result" && _pendingRuns.has(id)) {
      _pendingRuns.get(id)!(output);
      _pendingRuns.delete(id);
    }
  };

  _worker.onerror = (e) => {
    _status = "error";
    _error = e.message;
    notifyStatus();
  };

  return _worker;
}

// ── Hook ──────────────────────────────────────────────────────────────
export function usePyodide() {
  const [, rerender] = useState(0);

  useEffect(() => {
    const refresh = () => rerender((n) => n + 1);
    _statusListeners.add(refresh);
    return () => { _statusListeners.delete(refresh); };
  }, []);

  const loadPyodide = useCallback(() => {
    if (_status !== "idle") return;
    _status = "loading-script";
    notifyStatus();
    const w = getOrCreateWorker();
    w.postMessage({ type: "init" });
  }, []);

  const runCode = useCallback((code: string): Promise<string> => {
    return new Promise((resolve) => {
      if (!_worker || _status !== "ready") {
        resolve("Python is not loaded yet.");
        return;
      }
      const id = ++_runId;
      _pendingRuns.set(id, resolve);
      _worker.postMessage({ id, type: "run", code });
    });
  }, []);

  return {
    status: _status,
    error: _error,
    ready: _status === "ready",
    loading: _status !== "idle" && _status !== "ready" && _status !== "error",
    loadPyodide,
    runCode,
  };
}
