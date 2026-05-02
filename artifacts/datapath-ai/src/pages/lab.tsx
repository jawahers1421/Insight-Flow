// Force full page reload on HMR — keeps pyodide iframe alive and hooks stable.
if (import.meta.hot) { import.meta.hot.decline(); }

import { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import { useGameState } from "@/hooks/useGameState";
import { usePyodide } from "@/hooks/usePyodide";
import type { PyodideStatus } from "@/hooks/usePyodide";
import { labExamples } from "@/data/labExamples";
import { EditorView, basicSetup } from "codemirror";
import { python } from "@codemirror/lang-python";
import { oneDark } from "@codemirror/theme-one-dark";
import { EditorState } from "@codemirror/state";

const labXpKey = "datapath-lab-xp-given";

// ── Status badge ───────────────────────────────────────────────────────
function StatusBadge({ status, isAr }: { status: PyodideStatus; isAr: boolean }) {
  if (status === "ready") {
    return (
      <span className="flex items-center gap-1.5 text-xs text-accent font-semibold">
        <span className="w-2 h-2 rounded-full bg-accent" />
        {isAr ? "Python جاهز ✓" : "Python ready ✓"}
      </span>
    );
  }
  if (status === "running") {
    return (
      <span className="flex items-center gap-1.5 text-xs text-yellow-400 font-semibold">
        <svg className="w-3 h-3 animate-spin" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
        </svg>
        {isAr ? "جارٍ التشغيل…" : "Running…"}
      </span>
    );
  }
  if (status === "error") {
    return (
      <span className="text-xs text-destructive font-medium">
        {isAr ? "فشل التحميل ✗" : "Failed to load ✗"}
      </span>
    );
  }
  if (status === "loading-python") {
    return (
      <div className="flex items-center gap-2">
        <svg className="w-3.5 h-3.5 animate-spin text-primary" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
        </svg>
        <span className="text-xs text-muted-foreground">
          {isAr ? "تشغيل Python…" : "Starting Python…"}
        </span>
      </div>
    );
  }
  return null;
}

// ── Main Lab page ──────────────────────────────────────────────────────
export default function Lab() {
  const { t, i18n } = useTranslation();
  const { addXp } = useGameState();
  const { status, error, ready, loading, running, loadPyodide, runCode } = usePyodide();
  const [output, setOutput] = useState("");
  const [activeExample, setActiveExample] = useState<string | null>(null);
  const editorRef = useRef<HTMLDivElement>(null);
  const editorViewRef = useRef<EditorView | null>(null);
  const isAr = i18n.language === "ar";
  const isRunning = running || status === "running";

  // Auto-load Pyodide when the lab page opens
  useEffect(() => {
    loadPyodide();
  }, [loadPyodide]);

  // Init CodeMirror
  useEffect(() => {
    if (!editorRef.current || editorViewRef.current) return;

    const startDoc = [
      `# ${isAr ? "اكتب كود Python هنا واضغط تشغيل!" : "Write Python code here and click Run!"}`,
      "numbers = [1, 2, 3, 4, 5]",
      'print("Sum:", sum(numbers))',
      'print("Average:", sum(numbers) / len(numbers))',
      "",
    ].join("\n");

    const state = EditorState.create({
      doc: startDoc,
      extensions: [
        basicSetup,
        python(),
        oneDark,
        EditorView.theme({
          "&": { fontSize: "14px" },
          ".cm-content": { fontFamily: "Menlo, Monaco, 'Courier New', monospace", padding: "8px 0" },
          ".cm-editor": { borderRadius: "0.75rem" },
          ".cm-scroller": { borderRadius: "0.75rem" },
        }),
      ],
    });

    editorViewRef.current = new EditorView({ state, parent: editorRef.current });
    return () => {
      editorViewRef.current?.destroy();
      editorViewRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRun = async () => {
    if (!ready || isRunning) return;
    const code = editorViewRef.current?.state.doc.toString() ?? "";
    setOutput("");
    const result = await runCode(code);
    setOutput(result);
    if (!sessionStorage.getItem(labXpKey)) {
      addXp(10);
      sessionStorage.setItem(labXpKey, "1");
    }
  };

  const loadExample = (exId: string) => {
    const ex = labExamples.find((e) => e.id === exId);
    if (!ex || !editorViewRef.current) return;
    setActiveExample(exId);
    const view = editorViewRef.current;
    view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: ex.code } });
    setOutput("");
  };

  const canRun = ready && !isRunning;

  return (
    <div className="min-h-screen pt-20 pb-16 px-4">
      <div className="max-w-5xl mx-auto space-y-6">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold">{t("lab.title")}</h1>
            <p className="text-muted-foreground text-sm mt-1">{t("lab.subtitle")}</p>
          </div>
          <div className="pt-1">
            <StatusBadge status={status} isAr={isAr} />
          </div>
        </motion.div>

        {/* Error banner */}
        {status === "error" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="p-3 rounded-xl border border-destructive/40 bg-destructive/10 flex items-center justify-between gap-3 text-sm">
            <span className="text-destructive">
              {isAr ? `خطأ: ${error ?? "فشل تحميل Python"}` : `Error: ${error ?? "Failed to load Python"}`}
            </span>
            <button
              onClick={() => {
                // Reset module state so retry works
                (window as Window & { __pyodideStatus?: string }).__pyodideStatus = undefined;
                loadPyodide();
              }}
              className="px-3 py-1 rounded-lg border border-destructive/40 text-destructive text-xs font-bold hover:bg-destructive/20 transition-colors flex-shrink-0"
            >
              {isAr ? "إعادة المحاولة" : "Retry"}
            </button>
          </motion.div>
        )}

        {/* Examples */}
        <div className="flex flex-wrap gap-2">
          {labExamples.map((ex) => (
            <button key={ex.id} onClick={() => loadExample(ex.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                activeExample === ex.id
                  ? "border-primary bg-primary/20 text-primary"
                  : "border-border/60 text-muted-foreground hover:border-primary/40 hover:text-foreground"
              }`}>
              {isAr ? ex.titleAr : ex.titleEn}
            </button>
          ))}
        </div>

        {/* Editor + Output */}
        <div className="grid lg:grid-cols-2 gap-4">

          {/* Editor */}
          <div className="space-y-3">
            <div className="rounded-xl overflow-hidden border border-border/60" ref={editorRef} />

            <div className="flex gap-3">
              <motion.button
                whileHover={canRun ? { scale: 1.02 } : {}}
                whileTap={canRun ? { scale: 0.98 } : {}}
                onClick={handleRun}
                disabled={!canRun}
                className={`flex-1 py-2.5 rounded-xl font-bold text-sm shadow-lg transition-all ${
                  canRun
                    ? "bg-gradient-to-r from-primary to-secondary text-white shadow-primary/20 hover:opacity-90"
                    : "bg-muted text-muted-foreground cursor-not-allowed"
                }`}
              >
                {isRunning ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                    </svg>
                    {isAr ? "جارٍ التشغيل…" : "Running…"}
                  </span>
                ) : loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                    </svg>
                    {isAr ? "يتحمل Python…" : "Loading Python…"}
                  </span>
                ) : (
                  t("lab.run")
                )}
              </motion.button>

              <button
                onClick={() => setOutput("")}
                className="px-4 py-2.5 rounded-xl border border-border/60 text-sm text-muted-foreground hover:text-foreground hover:border-primary/40 transition-colors"
              >
                {t("lab.clearOutput")}
              </button>
            </div>
          </div>

          {/* Output panel */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold">{t("lab.output")}</span>
              {loading && (
                <span className="text-xs text-muted-foreground animate-pulse">
                  {isAr ? "يتم تحميل Python…" : "Loading Python engine…"}
                </span>
              )}
            </div>

            <div className="min-h-64 rounded-xl border border-border/60 bg-[#282c34] p-4 font-mono text-sm whitespace-pre-wrap overflow-auto">
              <AnimatePresence mode="wait">
                {isRunning && (
                  <motion.span key="running" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className="text-yellow-400 animate-pulse">
                    {isAr ? "جارٍ التشغيل… (قد يستغرق التحميل الأول بضع ثوان)" : "Running… (first run may take a few seconds to load libraries)"}
                  </motion.span>
                )}
                {!isRunning && output && (
                  <motion.span key="output" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className={output.startsWith("⚠") || output.includes("Traceback") || output.includes("Error") ? "text-red-400" : "text-green-400"}>
                    {output}
                  </motion.span>
                )}
                {!isRunning && !output && (
                  <motion.span key="placeholder" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className="text-gray-500">
                    {loading
                      ? (isAr ? "يتم تحميل Python، يرجى الانتظار…" : "Python is loading, please wait…")
                      : (isAr ? "ستظهر النتيجة هنا…" : "Output will appear here…")}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>

            <div className="rounded-xl border border-accent/30 bg-accent/10 p-3 text-xs text-accent font-medium flex items-center gap-2">
              <span>⚡</span>
              <span>{isAr ? "شغّل أي كود لكسب +10 XP (مرة لكل جلسة)" : "Run code to earn +10 XP (once per session)"}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
