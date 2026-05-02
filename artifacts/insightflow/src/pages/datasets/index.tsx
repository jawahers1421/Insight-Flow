import { useRef, useState, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import {
  useListDatasets,
  useCreateDataset,
  useDeleteDataset,
  useSaveDatasetRows,
  getListDatasetsQueryKey,
  getListDashboardsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Upload, Trash2, Database, ChevronRight, File, Sparkles, CheckCircle2, Loader2, TrendingUp, Search, AlertTriangle, BookOpen, LayoutDashboard, BarChart2 } from "lucide-react";
import { cn } from "@/lib/utils";
import Papa from "papaparse";

function formatSize(bytes?: number) {
  if (!bytes) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
}

function detectColumnType(values: unknown[]): "number" | "date" | "category" | "text" {
  const sample = values.filter(Boolean).slice(0, 20);
  const numCount = sample.filter((v) => !isNaN(Number(v))).length;
  if (numCount / sample.length > 0.8) return "number";
  const dateCount = sample.filter((v) => !isNaN(Date.parse(String(v)))).length;
  if (dateCount / sample.length > 0.7) return "date";
  const unique = new Set(sample.map(String)).size;
  if (unique / sample.length < 0.5) return "category";
  return "text";
}

type AnalysisStep = "idle" | "reading" | "analyzing" | "saving" | "done" | "error";

interface AnalysisState {
  step: AnalysisStep;
  message: string;
  messageAr: string;
  insights: Array<{
    textEn: string;
    textAr: string;
    type: string;
    metric: string;
    value?: string;
  }>;
  datasetId: number | null;
  datasetName: string;
  dashboardId: number | null;
  chartCount: number;
}

const TYPE_ICONS: Record<string, React.ElementType> = {
  trend: TrendingUp,
  pattern: Search,
  anomaly: AlertTriangle,
  summary: BookOpen,
};

const TYPE_COLORS: Record<string, string> = {
  trend: "bg-primary/10 text-primary",
  pattern: "bg-secondary/10 text-secondary",
  anomaly: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  summary: "bg-muted text-muted-foreground",
};

const STEP_PROGRESS: Record<AnalysisStep, number> = {
  idle: 0, reading: 15, analyzing: 55, saving: 85, done: 100, error: 0,
};

export default function Datasets() {
  const { t, i18n } = useTranslation();
  const queryClient = useQueryClient();
  const { data: datasets, isLoading } = useListDatasets({ query: { queryKey: getListDatasetsQueryKey() } });
  const createDataset = useCreateDataset();
  const deleteDataset = useDeleteDataset();
  const saveRows = useSaveDatasetRows();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const isRtl = i18n.language === "ar";

  const [analysis, setAnalysis] = useState<AnalysisState>({
    step: "idle",
    message: "",
    messageAr: "",
    insights: [],
    datasetId: null,
    datasetName: "",
    dashboardId: null,
    chartCount: 0,
  });

  const runAIAnalysis = useCallback(async (datasetId: number, datasetName: string) => {
    setAnalysis((prev) => ({ ...prev, step: "reading", message: "Reading dataset…", messageAr: "قراءة البيانات…", datasetId, datasetName, insights: [] }));

    try {
      const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
      const response = await fetch(`${BASE}/api/datasets/${datasetId}/analyze`, {
        method: "POST",
      });

      if (!response.body) throw new Error("No stream");
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const payload = JSON.parse(line.slice(6));
            if (payload.error) {
              setAnalysis((prev) => ({ ...prev, step: "error", message: payload.error, messageAr: "فشل التحليل" }));
            } else if (payload.step === "done") {
              setAnalysis((prev) => ({
                ...prev,
                step: "done",
                message: payload.message,
                messageAr: payload.messageAr,
                insights: payload.insights ?? [],
                dashboardId: payload.dashboardId ?? null,
                chartCount: payload.chartCount ?? 0,
              }));
              queryClient.invalidateQueries({ queryKey: getListDatasetsQueryKey() });
              queryClient.invalidateQueries({ queryKey: getListDashboardsQueryKey() });
            } else {
              setAnalysis((prev) => ({
                ...prev,
                step: payload.step as AnalysisStep,
                message: payload.message,
                messageAr: payload.messageAr,
              }));
            }
          } catch {
            // ignore parse errors
          }
        }
      }
    } catch (err) {
      setAnalysis((prev) => ({
        ...prev,
        step: "error",
        message: "Analysis failed. You can retry from the dataset detail page.",
        messageAr: "فشل التحليل. يمكنك إعادة المحاولة من صفحة تفاصيل البيانات.",
      }));
    }
  }, [queryClient]);

  const processFile = useCallback(
    (file: File) => {
      setAnalysis({ step: "reading", message: "Parsing CSV file…", messageAr: "قراءة ملف CSV…", insights: [], datasetId: null, datasetName: file.name, dashboardId: null, chartCount: 0 });

      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (result) => {
          const headers = result.meta.fields ?? [];
          const rows = result.data as Record<string, unknown>[];
          const columns = headers.map((name) => ({
            name,
            type: detectColumnType(rows.map((r) => r[name])),
            sampleValues: rows.slice(0, 5).map((r) => r[name]),
          }));
          createDataset.mutate(
            {
              data: {
                name: file.name.replace(/\.csv$/i, ""),
                fileName: file.name,
                fileSize: file.size,
                rowCount: rows.length,
                columnCount: headers.length,
                columns,
              },
            },
            {
              onSuccess: (newDataset) => {
                queryClient.invalidateQueries({ queryKey: getListDatasetsQueryKey() });
                saveRows.mutate(
                  { id: newDataset.id, data: { rows } },
                  { onError: () => {} }
                );
                runAIAnalysis(newDataset.id, newDataset.name);
              },
              onError: () => {
                setAnalysis((prev) => ({ ...prev, step: "error", message: "Failed to save dataset.", messageAr: "فشل حفظ مجموعة البيانات." }));
              },
            }
          );
        },
        error: () => {
          setAnalysis((prev) => ({ ...prev, step: "error", message: "Failed to parse CSV.", messageAr: "فشل قراءة ملف CSV." }));
        },
      });
    },
    [createDataset, queryClient, runAIAnalysis]
  );

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file?.name.endsWith(".csv")) processFile(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    e.target.value = "";
  };

  const statusColors: Record<string, string> = {
    ready: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
    processing: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
    error: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  };
  const statusLabels: Record<string, string> = {
    ready: t("datasets.ready"),
    processing: t("datasets.processing"),
    error: t("datasets.error"),
  };

  const isAnalyzing = analysis.step !== "idle";
  const progress = STEP_PROGRESS[analysis.step];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{t("datasets.title")}</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {isRtl ? "ارفع ملف CSV وسيبدأ الذكاء الاصطناعي بالتحليل فوراً" : "Upload a CSV and AI analysis starts instantly"}
        </p>
      </div>

      {/* Upload area */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => !isAnalyzing && fileInputRef.current?.click()}
        className={cn(
          "border-2 border-dashed rounded-xl p-10 text-center transition-colors",
          isAnalyzing ? "cursor-default opacity-70" : "cursor-pointer",
          dragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/50 hover:bg-muted/30"
        )}
      >
        <input ref={fileInputRef} type="file" accept=".csv" className="hidden" onChange={handleFileChange} />
        <div className="flex flex-col items-center gap-3">
          <div className={cn(
            "w-12 h-12 rounded-xl flex items-center justify-center",
            dragging ? "bg-primary/15" : "bg-muted"
          )}>
            <Upload className={cn("h-6 w-6", dragging ? "text-primary" : "text-muted-foreground")} />
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">{t("datasets.upload")}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{t("datasets.uploadDescription")}</p>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-primary font-medium bg-primary/10 px-3 py-1 rounded-full">
            <Sparkles className="h-3 w-3" />
            {isRtl ? "تحليل ذكاء اصطناعي فوري" : "Instant AI analysis on upload"}
          </div>
        </div>
      </div>

      {/* AI Analysis Panel */}
      {isAnalyzing && (
        <Card className={cn(
          "border-2 transition-colors",
          analysis.step === "done" ? "border-emerald-500/40 bg-emerald-500/5" :
          analysis.step === "error" ? "border-destructive/40 bg-destructive/5" :
          "border-primary/40 bg-primary/5"
        )}>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              {analysis.step === "done" ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              ) : analysis.step === "error" ? (
                <AlertTriangle className="h-4 w-4 text-destructive" />
              ) : (
                <Loader2 className="h-4 w-4 text-primary animate-spin" />
              )}
              <span className={cn(
                analysis.step === "done" ? "text-emerald-600 dark:text-emerald-400" :
                analysis.step === "error" ? "text-destructive" : "text-primary"
              )}>
                {analysis.step === "done"
                  ? (isRtl ? "اكتمل التحليل" : "Analysis Complete")
                  : analysis.step === "error"
                  ? (isRtl ? "خطأ في التحليل" : "Analysis Error")
                  : (isRtl ? "جاري التحليل بالذكاء الاصطناعي" : "AI Analysis Running")}
              </span>
              <span className="text-xs text-muted-foreground font-normal ms-auto truncate max-w-xs">
                {analysis.datasetName}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Progress bar */}
            {analysis.step !== "done" && analysis.step !== "error" && (
              <div className="space-y-1.5">
                <div className="h-1.5 w-full bg-border rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all duration-700"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  {isRtl ? analysis.messageAr : analysis.message}
                </p>
              </div>
            )}

            {/* Steps indicator */}
            {analysis.step !== "error" && analysis.step !== "done" && (
              <div className="flex items-center gap-3 text-xs">
                {[
                  { key: "reading", labelEn: "Reading", labelAr: "قراءة" },
                  { key: "analyzing", labelEn: "Analyzing", labelAr: "تحليل" },
                  { key: "saving", labelEn: "Saving", labelAr: "حفظ" },
                ].map(({ key, labelEn, labelAr }, i, arr) => {
                  const stepOrder: AnalysisStep[] = ["reading", "analyzing", "saving", "done"];
                  const currentIdx = stepOrder.indexOf(analysis.step);
                  const thisIdx = stepOrder.indexOf(key as AnalysisStep);
                  const done = currentIdx > thisIdx;
                  const active = currentIdx === thisIdx;
                  return (
                    <div key={key} className="flex items-center gap-2">
                      <div className={cn(
                        "w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold",
                        done ? "bg-emerald-500 text-white" :
                        active ? "bg-primary text-primary-foreground" :
                        "bg-muted text-muted-foreground"
                      )}>
                        {done ? "✓" : i + 1}
                      </div>
                      <span className={cn(active ? "text-foreground font-medium" : "text-muted-foreground")}>
                        {isRtl ? labelAr : labelEn}
                      </span>
                      {i < arr.length - 1 && <span className="text-border">→</span>}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Insights results */}
            {analysis.step === "done" && analysis.insights.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  {isRtl ? "الرؤى المُولَّدة" : "Generated Insights"}
                </p>
                <div className="grid gap-2">
                  {analysis.insights.map((insight, i) => {
                    const Icon = TYPE_ICONS[insight.type] ?? Sparkles;
                    return (
                      <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-background border border-border">
                        <div className={cn("w-6 h-6 rounded-md flex items-center justify-center shrink-0 mt-0.5", TYPE_COLORS[insight.type] ?? "bg-muted")}>
                          <Icon className="h-3 w-3" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-foreground leading-relaxed">
                            {isRtl ? insight.textAr : insight.textEn}
                          </p>
                          {insight.value && (
                            <span className="inline-block text-xs font-bold text-primary mt-1 bg-primary/10 px-2 py-0.5 rounded-full">
                              {insight.value}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="flex gap-2 mt-2">
                  {analysis.dashboardId && (
                    <Link href={`/dashboards/${analysis.dashboardId}`} className="flex-1">
                      <Button size="sm" className="w-full gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
                        <LayoutDashboard className="h-3.5 w-3.5" />
                        {isRtl
                          ? `فتح الداش بورد (${analysis.chartCount} مخططات)`
                          : `Open Dashboard (${analysis.chartCount} charts)`}
                      </Button>
                    </Link>
                  )}
                  {analysis.datasetId && (
                    <Link href={`/datasets/${analysis.datasetId}`} className={analysis.dashboardId ? "" : "flex-1"}>
                      <Button size="sm" variant="outline" className="w-full gap-2">
                        <ChevronRight className={cn("h-3.5 w-3.5 transition-transform", isRtl && "rotate-180")} />
                        {isRtl ? "تفاصيل البيانات" : "Dataset Details"}
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            )}

            {analysis.step === "error" && (
              <p className="text-sm text-destructive">
                {isRtl ? analysis.messageAr : analysis.message}
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Dataset list */}
      {isLoading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}
        </div>
      ) : !datasets?.length ? (
        <Card className="border-card-border">
          <CardContent className="py-12 flex flex-col items-center gap-3">
            <Database className="h-10 w-10 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">{t("datasets.noDatasets")}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {datasets.map((ds) => (
            <Card
              key={ds.id}
              className={cn(
                "border-card-border hover:border-primary/30 transition-colors",
                analysis.datasetId === ds.id && analysis.step !== "idle" && "ring-2 ring-primary/30"
              )}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <File className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-medium text-foreground truncate">
                        {isRtl ? (ds.nameAr ?? ds.name) : ds.name}
                      </p>
                      <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", statusColors[ds.status] ?? "bg-muted text-muted-foreground")}>
                        {statusLabels[ds.status] ?? ds.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground flex-wrap">
                      <span>{ds.fileName}</span>
                      {ds.rowCount != null && <span>{ds.rowCount.toLocaleString()} {t("datasets.rowCount")}</span>}
                      {ds.columnCount != null && <span>{ds.columnCount} {t("datasets.columnCount")}</span>}
                      <span>{formatSize(ds.fileSize ?? undefined)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                      onClick={(e) => { e.stopPropagation(); setDeleteId(ds.id); }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                    <Link href={`/datasets/${ds.id}`}>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <ChevronRight className={cn("h-4 w-4 transition-transform", isRtl && "rotate-180")} />
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <AlertDialog open={deleteId != null} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("datasets.deleteConfirmTitle")}</AlertDialogTitle>
            <AlertDialogDescription>{t("datasets.deleteConfirmDescription")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleteId == null) return;
                deleteDataset.mutate(
                  { id: deleteId },
                  { onSuccess: () => { queryClient.invalidateQueries({ queryKey: getListDatasetsQueryKey() }); setDeleteId(null); } }
                );
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {t("common.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
