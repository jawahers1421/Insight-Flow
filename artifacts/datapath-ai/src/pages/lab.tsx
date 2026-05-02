import { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { useGameState } from "@/hooks/useGameState";
import { usePyodide } from "@/hooks/usePyodide";
import { labExamples } from "@/data/labExamples";
import { EditorView, basicSetup } from "codemirror";
import { python } from "@codemirror/lang-python";
import { oneDark } from "@codemirror/theme-one-dark";
import { EditorState } from "@codemirror/state";

const labXpKey = "datapath-lab-xp-given";

export default function Lab() {
  const { t, i18n } = useTranslation();
  const { addXp } = useGameState();
  const { ready, loading, error, loadPyodide, runCode } = usePyodide();
  const [output, setOutput] = useState("");
  const [running, setRunning] = useState(false);
  const [activeExample, setActiveExample] = useState<string | null>(null);
  const editorRef = useRef<HTMLDivElement>(null);
  const editorViewRef = useRef<EditorView | null>(null);
  const isAr = i18n.language === "ar";

  // Init CodeMirror
  useEffect(() => {
    if (!editorRef.current || editorViewRef.current) return;

    const startDoc = `# Write Python code here and click Run!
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
  }, []);

  const handleRun = async () => {
    if (!ready || running) return;
    const code = editorViewRef.current?.state.doc.toString() ?? "";
    setRunning(true);
    setOutput("");
    const result = await runCode(code);
    setOutput(result);
    setRunning(false);

    // Award XP once per session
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
  };

  return (
    <div className="min-h-screen pt-20 pb-16 px-4">
      <div className="max-w-5xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-1">
          <h1 className="text-3xl md:text-4xl font-extrabold">{t("lab.title")}</h1>
          <p className="text-muted-foreground text-sm">{t("lab.subtitle")}</p>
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
              {!ready && !loading ? (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={loadPyodide}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-secondary to-primary text-white font-bold text-sm shadow-lg hover:opacity-90"
                >
                  {t("lab.loading")}
                </motion.button>
              ) : (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleRun}
                  disabled={!ready || running}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-bold text-sm shadow-lg shadow-primary/20 disabled:opacity-50"
                >
                  {running ? t("lab.running") : t("lab.run")}
                </motion.button>
              )}
              <button
                onClick={() => setOutput("")}
                className="px-4 py-2.5 rounded-xl border border-border/60 text-sm text-muted-foreground hover:text-foreground hover:border-primary/40 transition-colors"
              >
                {t("lab.clearOutput")}
              </button>
            </div>
          </div>

          {/* Output */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold">{t("lab.output")}</span>
              {loading && (
                <span className="text-xs text-muted-foreground animate-pulse">{t("lab.loading")}</span>
              )}
              {ready && !loading && (
                <span className="text-xs text-accent font-medium">{t("lab.ready")}</span>
              )}
              {error && (
                <span className="text-xs text-destructive">{t("lab.error")}: {error}</span>
              )}
            </div>
            <div className="min-h-64 rounded-xl border border-border/60 bg-[#282c34] p-4 font-mono text-sm text-green-400 whitespace-pre-wrap overflow-auto">
              {running && (
                <span className="text-yellow-400 animate-pulse">Running...</span>
              )}
              {!running && output && (
                <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  {output}
                </motion.span>
              )}
              {!running && !output && (
                <span className="text-gray-500">Output will appear here...</span>
              )}
            </div>

            {/* XP reward hint */}
            <div className="rounded-xl border border-accent/30 bg-accent/10 p-3 text-xs text-accent font-medium">
              Run code to earn +10 XP (once per session)
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
