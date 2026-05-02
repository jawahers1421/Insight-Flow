import { useState } from "react";
import { useParams, Link } from "wouter";
import { useTranslation } from "react-i18next";
import {
  useGetDataset,
  useListInsights,
  getGetDatasetQueryKey,
  getListInsightsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Lightbulb, TrendingUp, AlertTriangle, Search, BookOpen, Sparkles, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const TYPE_COLORS: Record<string, string> = {
  trend: "bg-primary/10 text-primary",
  pattern: "bg-secondary/10 text-secondary",
  anomaly: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  summary: "bg-muted text-muted-foreground",
};
const TYPE_ICONS: Record<string, React.ElementType> = {
  trend: TrendingUp,
  pattern: Search,
  anomaly: AlertTriangle,
  summary: BookOpen,
};
const COL_TYPE_COLORS: Record<string, string> = {
  number: "bg-primary/10 text-primary",
  date: "bg-secondary/10 text-secondary",
  category: "bg-chart-3/10 text-chart-3",
  text: "bg-muted text-muted-foreground",
};

type AnalyzeStep = "idle" | "loading" | "done" | "error";

export default function DatasetDetail() {
  const { id } = useParams<{ id: string }>();
  const numId = Number(id);
  const { t, i18n } = useTranslation();
  const queryClient = useQueryClient();
  const isRtl = i18n.language === "ar";

  const [analyzeStep, setAnalyzeStep] = useState<AnalyzeStep>("idle");
  const [analyzeMsg, setAnalyzeMsg] = useState("");

  const { data: dataset, isLoading: dsLoading } = useGetDataset(numId, {
    query: { enabled: !!numId, queryKey: getGetDatasetQueryKey(numId) },
  });
  const { data: insights, isLoading: insightsLoading } = useListInsights(
    { datasetId: numId },
    { query: { queryKey: getListInsightsQueryKey({ datasetId: numId }) } }
  );

  const handleAnalyze = async () => {
    setAnalyzeStep("loading");
    setAnalyzeMsg(isRtl ? "جاري التحليل…" : "Analyzing…");
    try {
      const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
      const response = await fetch(`${BASE}/api/datasets/${numId}/analyze`, { method: "POST" });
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
            if (payload.step === "done") {
              setAnalyzeStep("done");
              setAnalyzeMsg(isRtl ? payload.messageAr : payload.message);
              queryClient.invalidateQueries({ queryKey: getListInsightsQueryKey({ datasetId: numId }) });
            } else if (payload.error) {
              setAnalyzeStep("error");
              setAnalyzeMsg(payload.error);
            } else {
              setAnalyzeMsg(isRtl ? payload.messageAr : payload.message);
            }
          } catch { /* skip */ }
        }
      }
    } catch {
      setAnalyzeStep("error");
      setAnalyzeMsg(isRtl ? "فشل التحليل. حاول مجدداً." : "Analysis failed. Please try again.");
    }
  };

  if (dsLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-48 w-full rounded-xl" />
      </div>
    );
  }

  if (!dataset) {
    return (
      <div className="text-center py-20 text-muted-foreground">
        {t("common.error")}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/datasets">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <ArrowLeft className={cn("h-4 w-4", isRtl && "rotate-180")} />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {isRtl ? (dataset.nameAr ?? dataset.name) : dataset.name}
          </h1>
          <p className="text-sm text-muted-foreground">{dataset.fileName}</p>
        </div>
      </div>

      {/* Meta */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: t("datasets.rowCount"), value: dataset.rowCount?.toLocaleString() ?? "—" },
          { label: t("datasets.columnCount"), value: dataset.columnCount ?? "—" },
          { label: t("datasets.size"), value: dataset.fileSize ? `${(dataset.fileSize / 1024).toFixed(1)} KB` : "—" },
        ].map(({ label, value }) => (
          <Card key={label} className="border-card-border">
            <CardContent className="pt-4">
              <p className="text-xs text-muted-foreground">{label}</p>
              <p className="text-xl font-bold text-foreground mt-0.5">{value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Columns */}
      {dataset.columns && dataset.columns.length > 0 && (
        <Card className="border-card-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">{t("datasets.columns")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="divide-y divide-border">
              {dataset.columns.map((col) => (
                <div key={col.name} className="flex items-center gap-3 py-2.5">
                  <span
                    className={cn(
                      "text-xs font-medium px-2 py-0.5 rounded-full",
                      COL_TYPE_COLORS[col.type] ?? "bg-muted text-muted-foreground"
                    )}
                  >
                    {col.type}
                  </span>
                  <span className="text-sm font-medium text-foreground">{col.name}</span>
                  {col.sampleValues && (
                    <span className="text-xs text-muted-foreground truncate ms-auto">
                      {col.sampleValues.slice(0, 3).map(String).join(", ")}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Insights */}
      <Card className="border-card-border">
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-primary" />
            {t("datasets.insights")}
            {insights && insights.length > 0 && (
              <span className="text-xs font-normal text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                {insights.length}
              </span>
            )}
          </CardTitle>
          <Button
            size="sm"
            variant="outline"
            onClick={handleAnalyze}
            disabled={analyzeStep === "loading"}
            className="gap-2"
          >
            {analyzeStep === "loading" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            {analyzeStep === "loading"
              ? (isRtl ? "جاري التحليل…" : "Analyzing…")
              : (isRtl ? "تحليل بالذكاء الاصطناعي" : "Run AI Analysis")}
          </Button>
        </CardHeader>
        <CardContent>
          {analyzeStep === "loading" && (
            <div className="flex items-center gap-3 p-3 mb-3 rounded-lg bg-primary/5 border border-primary/20">
              <Loader2 className="h-4 w-4 text-primary animate-spin shrink-0" />
              <p className="text-sm text-primary">{analyzeMsg}</p>
            </div>
          )}
          {analyzeStep === "error" && (
            <div className="flex items-center gap-3 p-3 mb-3 rounded-lg bg-destructive/5 border border-destructive/20">
              <AlertTriangle className="h-4 w-4 text-destructive shrink-0" />
              <p className="text-sm text-destructive">{analyzeMsg}</p>
            </div>
          )}
          {analyzeStep === "done" && (
            <div className="flex items-center gap-3 p-3 mb-3 rounded-lg bg-emerald-500/5 border border-emerald-500/20">
              <Sparkles className="h-4 w-4 text-emerald-500 shrink-0" />
              <p className="text-sm text-emerald-600 dark:text-emerald-400">{analyzeMsg}</p>
            </div>
          )}
          {insightsLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-14 w-full rounded-lg" />)}
            </div>
          ) : !insights?.length ? (
            <div className="text-center py-8 text-muted-foreground text-sm">
              {isRtl
                ? "لا توجد رؤى بعد. انقر على «تحليل بالذكاء الاصطناعي»."
                : "No insights yet. Click «Run AI Analysis» to generate them."}
            </div>
          ) : (
            <div className="space-y-3">
              {insights.map((insight) => {
                const Icon = TYPE_ICONS[insight.type] ?? Lightbulb;
                return (
                  <div
                    key={insight.id}
                    className="flex items-start gap-3 p-3.5 rounded-lg bg-muted/30 border border-border"
                  >
                    <div className={cn("w-7 h-7 rounded-md flex items-center justify-center shrink-0 mt-0.5", TYPE_COLORS[insight.type] ?? "bg-muted")}>
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground leading-relaxed">
                        {isRtl ? insight.textAr : insight.textEn}
                      </p>
                      {insight.value && (
                        <span className="text-xs font-bold text-primary mt-1.5 inline-block bg-primary/10 px-2 py-0.5 rounded-full">
                          {insight.value}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
