// Force full page reload on HMR — prevents hook-order violations and
// pyodide double-init caused by module re-evaluation during hot swap.
if (import.meta.hot) { import.meta.hot.decline(); }

import { useState, useEffect, useCallback } from "react";

export type PyodideStatus = "idle" | "loading-python" | "ready" | "running" | "error";

type Resolver = (output: string) => void;

// ── All runtime state on `window` — survives HMR module re-evaluation ─
type Win = Window & {
  _pyStatus?: PyodideStatus;
  _pyError?: string;
  _pyListeners?: Set<() => void>;
  _pyPending?: Map<number, Resolver>;
  _pyRunId?: number;
  _pyIframe?: HTMLIFrameElement;
  _pyMsgListenerReady?: boolean;
};
const W = () => window as Win;

function getStatus(): PyodideStatus { return W()._pyStatus ?? "idle"; }
function setStatus(s: PyodideStatus) {
  W()._pyStatus = s;
  (W()._pyListeners ?? new Set()).forEach((fn) => fn());
}
function getListeners(): Set<() => void> {
  if (!W()._pyListeners) W()._pyListeners = new Set();
  return W()._pyListeners!;
}
function getPending(): Map<number, Resolver> {
  if (!W()._pyPending) W()._pyPending = new Map();
  return W()._pyPending!;
}
function nextId(): number {
  W()._pyRunId = (W()._pyRunId ?? 0) + 1;
  return W()._pyRunId!;
}

// ── One-time global message listener ─────────────────────────────────
function ensureGlobalListener() {
  if (W()._pyMsgListenerReady) return;
  W()._pyMsgListenerReady = true;
  window.addEventListener("message", (ev) => {
    const data = ev.data ?? {};
    const { type, status, error, id, output } = data;
    if (type === "status") { setStatus(status as PyodideStatus); }
    else if (type === "running") { setStatus("running"); }
    else if (type === "error") { W()._pyError = error; setStatus("error"); }
    else if (type === "result") {
      setStatus("ready");
      const p = getPending();
      if (p.has(id)) { p.get(id)!(output ?? ""); p.delete(id); }
    }
  });
}

// ── Create / reuse the hidden iframe ─────────────────────────────────
function getOrCreateIframe(basePath: string): HTMLIFrameElement {
  const existing = W()._pyIframe;
  if (existing && document.body.contains(existing)) return existing;
  const iframe = document.createElement("iframe");
  iframe.src = `${basePath}python-runtime.html`;
  iframe.style.cssText = "position:fixed;width:0;height:0;border:0;pointer-events:none;opacity:0;";
  iframe.setAttribute("sandbox", "allow-scripts");
  document.body.appendChild(iframe);
  W()._pyIframe = iframe;
  return iframe;
}

// ── Hook (no useRef — keeps hooks count stable across HMR) ───────────
export function usePyodide(basePath = "/datapath/") {
  const [, rerender] = useState(0);

  useEffect(() => {
    ensureGlobalListener();
    const refresh = () => rerender((n) => n + 1);
    getListeners().add(refresh);
    // Sync if already ready before this component mounted
    if (W()._pyIframe && getStatus() === "ready") refresh();
    return () => { getListeners().delete(refresh); };
  }, []);

  const loadPyodide = useCallback(() => {
    const st = getStatus();
    if (st !== "idle") return; // already loading or ready
    setStatus("loading-python");
    getOrCreateIframe(basePath);
  }, [basePath]);

  const runCode = useCallback((code: string): Promise<string> => {
    return new Promise((resolve) => {
      if (getStatus() !== "ready") {
        resolve("Python is not ready yet — wait for 'Python ready ✓'.");
        return;
      }
      const iframe = W()._pyIframe;
      if (!iframe?.contentWindow) { resolve("Python runtime unavailable."); return; }
      const id = nextId();
      getPending().set(id, resolve);
      iframe.contentWindow.postMessage({ type: "run", id, code }, "*");
    });
  }, []);

  const status = getStatus();
  return {
    status,
    error: W()._pyError ?? null,
    ready:   status === "ready",
    loading: status === "loading-python",
    running: status === "running",
    loadPyodide,
    runCode,
  };
}
