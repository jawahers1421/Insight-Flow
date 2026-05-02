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

function StatusBadge({ status, isAr }: { status: PyodideStatus; isAr: boolean }) {
  const steps: { key: PyodideStatus; labelEn: string; labelAr: string }[] = [
    { key: "loading-script",   labelEn: "Loading engine…",   labelAr: "تحميل المحرك…" },
    { key: "loading-python",   labelEn: "Starting Python…",  labelAr: "تشغيل Python…" },
    { key: "loading-packages", labelEn: "Loading pandas & numpy…", labelAr: "تحميل pandas و numpy…" },
  ];

  if (status === "ready") {
    return (
      <span className="flex items-center gap-1.5 text-xs text-accent font-semibold">
        <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
        {isAr ? "Python جاهز!" : "Python ready!"}
      </span>
    );
  }
  if (status === "error") {
    return (
      <span className="text-xs text-destructive font-medium">
        {isAr ? "فشل التحميل" : "Failed to load"}
      </span>
    );
  }

  const current = steps.find((s) => s.key === status);
  if (!current) return null;

  const currentIdx = steps.findIndex((s) => s.key === status);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-2">
        <svg className="w-3.5 h-3.5 animate-spin text-primary" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
        <span className="text-xs text-muted-foreground">
          {isAr ? current.labelAr : current.labelEn}
        </span>
      </div>
      <div className="flex gap-1">
        {steps.map((s, i) => (
          <div
            key={s.key}
            className={`h-1 flex-1 rounded-full transition-colors duration-500 ${
              i <= currentIdx ? "bg-primary" : "bg-muted"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export default function Lab() {
  const { t, i18n } = useTranslation();
  const { addXp } = useGameState();
  const { status, error, ready, loading, loadPyodide, runCode } = usePyodide();
  const [output, setOutput] = useState("");
  const [running, setRunning] = useState(false);
  const [activeExample, setActiveExample] = useState<string | null>(null);
  const editorRef = useRef<HTMLDivElement>(null);
  const editorViewRef = useRef<EditorView | null>(null);
  const isAr = i18n.language === "ar";

  // Auto-load Pyodide when the lab page opens
  useEffect(() => {
    loadPyodide();
  }, [loadPyodide]);

  // Init CodeMirror
  useEffect(() => {
    if (!editorRef.current || editorViewRef.current) return;

    const startDoc = `# ${isAr ? "اكتب كود Python هنا واضغط تشغيل!" : "Write Python code here and click Run!"}
numbers = [1, 2, 3, 4, 5]
print("Sum:", sum(numbers))
print("Average:", sum(numbers) / len(numbers))
`;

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

    editorViewRef.current = new EditorView({
      state,
      parent: editorRef.current,
    });

    return () => {
      editorViewRef.current?.destroy();
      editorViewRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRun = async () => {
    if (!ready || running) return;
    const code = editorViewRef.current?.state.doc.toString() ?? "";
    setRunning(true);
    setOutput("");
    const result = await runCode(code);
    setOutput(result);
    setRunning(false);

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
    view.dispatch({
      changes: { from: 0, to: view.state.doc.length, insert: ex.code },
    });
    setOutput("");
  };

  return (
    <div className="min-h-screen pt-20 pb-16 px-4">
      <div className="max-w-5xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold">{t("lab.title")}</h1>
            <p className="text-muted-foreground text-sm mt-1">{t("lab.subtitle")}</p>
          </div>
          <div className="pt-1">
            <StatusBadge status={status} isAr={isAr} />
          </div>
        </motion.div>

        {/* Examples */}
        <div className="flex flex-wrap gap-2">
          {labExamples.map((ex) => (
            <button
              key={ex.id}
              onClick={() => loadExample(ex.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                activeExample === ex.id
                  ? "border-primary bg-primary/20 text-primary"
                  : "border-border/60 text-muted-foreground hover:border-primary/40 hover:text-foreground"
              }`}
            >
              {isAr ? ex.titleAr : ex.titleEn}
            </button>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-4">
          {/* Editor */}
          <div className="space-y-3">
            <div className="rounded-xl overflow-hidden border border-border/60" ref={editorRef} />

            <div className="flex gap-3">
              <motion.button
                whileHover={ready ? { scale: 1.02 } : {}}
                whileTap={ready ? { scale: 0.98 } : {}}
                onClick={handleRun}
                disabled={!ready || running}
                className={`flex-1 py-2.5 rounded-xl font-bold text-sm shadow-lg transition-all ${
                  ready
                    ? "bg-gradient-to-r from-primary to-secondary text-white shadow-primary/20 hover:opacity-90"
                    : "bg-muted text-muted-foreground cursor-not-allowed"
                }`}
              >
                {running
                  ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                      </svg>
                      {t("lab.running")}
                    </span>
                  )
                  : loading
                    ? (isAr ? "يتحمل…" : "Loading…")
                    : t("lab.run")}
              </motion.button>
              <button
                onClick={() => setOutput("")}
                className="px-4 py-2.5 rounded-xl border border-border/60 text-sm text-muted-foreground hover:text-foreground hover:border-primary/40 transition-colors"
              >
                {t("lab.clearOutput")}
              </button>
            </div>

            {/* Error retry */}
            {status === "error" && (
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                onClick={loadPyodide}
                className="w-full py-2 rounded-xl border border-destructive/40 text-destructive text-sm font-medium hover:bg-destructive/10 transition-colors"
              >
                {isAr ? "إعادة المحاولة" : "Retry loading Python"}
              </motion.button>
            )}
          </div>

          {/* Output */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold">{t("lab.output")}</span>
              {loading && (
                <span className="text-xs text-muted-foreground animate-pulse">{t("lab.loading")}</span>
              )}
            </div>
            <div className="min-h-64 rounded-xl border border-border/60 bg-[#282c34] p-4 font-mono text-sm whitespace-pre-wrap overflow-auto">
              <AnimatePresence mode="wait">
                {running && (
                  <motion.span
                    key="running"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-yellow-400 animate-pulse"
                  >
                    {isAr ? "جارٍ التشغيل…" : "Running…"}
                  </motion.span>
                )}
                {!running && output && (
                  <motion.span
                    key="output"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className={output.startsWith("⚠") ? "text-red-400" : "text-green-400"}
                  >
                    {output}
                  </motion.span>
                )}
                {!running && !output && (
                  <motion.span
                    key="placeholder"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-gray-500"
                  >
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
