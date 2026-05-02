import { useParams, Link } from "wouter";
import { useTranslation } from "react-i18next";
import {
  useGetDataset,
  useListInsights,
  useGenerateInsights,
  getGetDatasetQueryKey,
  getListInsightsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Lightbulb, TrendingUp, AlertTriangle, Search, BookOpen } from "lucide-react";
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

export default function DatasetDetail() {
  const { id } = useParams<{ id: string }>();
  const numId = Number(id);
  const { t, i18n } = useTranslation();
  const queryClient = useQueryClient();
  const isRtl = i18n.language === "ar";

  const { data: dataset, isLoading: dsLoading } = useGetDataset(numId, {
    query: { enabled: !!numId, queryKey: getGetDatasetQueryKey(numId) },
  });
  const { data: insights, isLoading: insightsLoading } = useListInsights(
    { datasetId: numId },
    { query: { queryKey: getListInsightsQueryKey({ datasetId: numId }) } }
  );
  const generateInsights = useGenerateInsights();

  const handleGenerate = () => {
    generateInsights.mutate(
      { datasetId: numId },
      { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListInsightsQueryKey({ datasetId: numId }) }) }
    );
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
          </CardTitle>
          <Button
            size="sm"
            variant="outline"
            onClick={handleGenerate}
            disabled={generateInsights.isPending}
            className="gap-2"
          >
            <Lightbulb className="h-3.5 w-3.5" />
            {generateInsights.isPending ? t("common.loading") : t("datasets.generateInsights")}
          </Button>
        </CardHeader>
        <CardContent>
          {insightsLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-14 w-full rounded-lg" />)}
            </div>
          ) : !insights?.length ? (
            <div className="text-center py-8 text-muted-foreground text-sm">
              {isRtl ? "لا توجد رؤى بعد. انقر على توليد الرؤى." : "No insights yet. Click Generate Insights."}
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
                        <span className="text-xs font-semibold text-primary mt-1 inline-block">{insight.value}</span>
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
