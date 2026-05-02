import { useEffect, useState } from "react";
import { useParams } from "wouter";
import { useTranslation } from "react-i18next";
import { useDlGetAnalysis, useDlTriggerAnalysis, useDlGetDataset, getDlGetAnalysisQueryKey, getDlGetDatasetQueryKey, getDlGetDashboardQueryKey, getDlGetInsightsQueryKey, getDlGetReportQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Play, TrendingUp, TrendingDown, Minus, Activity, AlertTriangle, CheckCircle2, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

export default function Analysis() {
  const params = useParams();
  const dlId = parseInt(params.dlId || "0");
  const { t, i18n } = useTranslation();
  const isRtl = i18n.language === "ar";
  const queryClient = useQueryClient();

  const { data: dataset } = useDlGetDataset(dlId);
  const { data: analysis, isLoading, refetch } = useDlGetAnalysis(dlId);
  const triggerAnalysis = useDlTriggerAnalysis();

  const [isPolling, setIsPolling] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (dataset?.analysisStatus === 'running' || isPolling) {
      interval = setInterval(() => {
        refetch().then(res => {
          if (res.data?.status === 'done') {
            setIsPolling(false);
            setProgress(100);
            queryClient.invalidateQueries({ queryKey: getDlGetDatasetQueryKey(dlId) });
            queryClient.invalidateQueries({ queryKey: getDlGetDashboardQueryKey(dlId) });
            queryClient.invalidateQueries({ queryKey: getDlGetInsightsQueryKey(dlId) });
            queryClient.invalidateQueries({ queryKey: getDlGetReportQueryKey(dlId) });
            toast.success(t("analysis.done"));
          } else if (res.data?.status === 'error') {
            setIsPolling(false);
            queryClient.invalidateQueries({ queryKey: getDlGetDatasetQueryKey(dlId) });
            toast.error(t("common.error"));
          } else {
            setProgress(p => Math.min(p + 5, 95));
          }
        });
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [dataset?.analysisStatus, isPolling, refetch, queryClient, dlId, t]);

  const handleRunAnalysis = async () => {
    try {
      setIsPolling(true);
      setProgress(5);
      await triggerAnalysis.mutateAsync({
        dlId: dlId,
        data: { language: i18n.language as "en" | "ar" | "both" }
      });
      queryClient.invalidateQueries({ queryKey: getDlGetDatasetQueryKey(dlId) });
    } catch (err) {
      setIsPolling(false);
      toast.error(t("common.error"));
    }
  };

  const renderTrend = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="w-4 h-4 text-emerald-500" />;
      case 'down': return <TrendingDown className="w-4 h-4 text-red-500" />;
      default: return <Minus className="w-4 h-4 text-gray-500" />;
    }
  };

  if (isLoading) return <div className="space-y-4"><Skeleton className="h-40 w-full" /><Skeleton className="h-64 w-full" /></div>;

  const isRunning = dataset?.analysisStatus === 'running' || isPolling;

  if (isRunning) {
    const agents = [
      t("analysis.cleaningAgent"),
      t("analysis.analyzeAgent"),
      t("analysis.visualizeAgent"),
      t("analysis.insightAgent"),
      t("analysis.reportAgent")
    ];
    const currentAgentIdx = Math.min(Math.floor(progress / 20), 4);

    return (
      <Card className="border-primary/20 shadow-lg shadow-primary/5">
        <CardContent className="p-12 flex flex-col items-center text-center space-y-8">
          <div className="relative">
            <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full animate-pulse"></div>
            <Activity className="w-20 h-20 text-primary relative z-10 animate-bounce" />
          </div>
          <div className="space-y-2 w-full max-w-md">
            <h3 className="text-2xl font-bold">{t("analysis.running")}</h3>
            <p className="text-muted-foreground text-lg">{agents[currentAgentIdx]}</p>
            <Progress value={progress} className="h-3 w-full mt-6" />
          </div>
          <div className="grid grid-cols-5 gap-2 w-full max-w-2xl mt-8">
            {agents.map((agent, idx) => (
              <div key={idx} className="flex flex-col items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors
                  ${idx < currentAgentIdx ? 'bg-emerald-100 text-emerald-600' : 
                    idx === currentAgentIdx ? 'bg-primary text-primary-foreground animate-pulse' : 
                    'bg-muted text-muted-foreground'}`}>
                  {idx < currentAgentIdx ? <CheckCircle2 className="w-5 h-5" /> : idx + 1}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!analysis || dataset?.analysisStatus === 'pending') {
    return (
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center p-12 text-center space-y-4">
          <Activity className="w-16 h-16 text-muted-foreground/50" />
          <div className="space-y-1">
            <h3 className="text-xl font-medium">{t("analysis.noData")}</h3>
            <p className="text-muted-foreground">{t("analysis.agentsReady")}</p>
          </div>
          <Button size="lg" onClick={handleRunAnalysis} className="mt-4 hover-elevate">
            <Play className={`w-5 h-5 ${isRtl ? 'ml-2' : 'mr-2'}`} />
            {t("analysis.runAnalysis")}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-8">
      {/* Overview and Quality Score */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">{t("analysis.executiveSummary")}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground leading-relaxed">{analysis.edaSummary}</p>
            <div className="mt-4 p-4 bg-muted/30 rounded-lg text-sm border">
              <span className="font-semibold text-foreground mb-1 block">{t("analysis.cleaningReport")}:</span>
              <span className="text-muted-foreground">{analysis.cleaningReport}</span>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-card to-muted/20">
          <CardHeader>
            <CardTitle className="text-lg">{t("analysis.qualityScore")}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center pt-2">
            <div className="relative flex items-center justify-center">
              <svg className="w-32 h-32 transform -rotate-90">
                <circle cx="64" cy="64" r="56" className="stroke-muted fill-none" strokeWidth="12" />
                <circle cx="64" cy="64" r="56" className="stroke-primary fill-none" strokeWidth="12" strokeDasharray="351.8" strokeDashoffset={351.8 - (351.8 * (analysis.qualityScore || 0)) / 100} strokeLinecap="round" />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-4xl font-bold">{analysis.qualityScore}</span>
                <span className="text-xs text-muted-foreground uppercase tracking-widest font-medium">{t("analysis.scoreLabel")}</span>
              </div>
            </div>
            {analysis.qualityScore && analysis.qualityScore < 70 && (
              <Badge variant="destructive" className="mt-6"><AlertTriangle className="w-3 h-3 mr-1" /> {t("analysis.needsAttention")}</Badge>
            )}
          </CardContent>
        </Card>
      </div>

      {/* KPIs */}
      <div className="space-y-4">
        <h3 className="text-xl font-semibold flex items-center gap-2">
          <Activity className="w-5 h-5 text-primary" />
          {t("analysis.kpis")}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {analysis.kpis?.map((kpi, idx) => (
            <motion.div key={idx} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }}>
              <Card>
                <CardContent className="p-6">
                  <p className="text-sm font-medium text-muted-foreground mb-2 truncate" title={isRtl ? kpi.labelAr : kpi.label}>
                    {isRtl ? kpi.labelAr : kpi.label}
                  </p>
                  <div className="flex items-baseline gap-2">
                    <h4 className="text-2xl font-bold">{kpi.value}</h4>
                    {kpi.change && (
                      <span className={`flex items-center text-sm font-medium ${kpi.trend === 'up' ? 'text-emerald-600' : kpi.trend === 'down' ? 'text-red-600' : 'text-gray-500'}`}>
                        {renderTrend(kpi.trend)}
                        {kpi.change}
                      </span>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Correlations */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t("analysis.correlations")}</CardTitle>
            <CardDescription>{t("analysis.correlationsDesc")}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analysis.correlations?.map((corr, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-muted/40 rounded-lg border border-border/50">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="bg-background">{corr.col1}</Badge>
                    <span className="text-muted-foreground text-sm">↔</span>
                    <Badge variant="outline" className="bg-background">{corr.col2}</Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full" style={{ width: `${Math.abs(corr.coefficient) * 100}%` }} />
                    </div>
                    <span className="text-sm font-medium w-8 text-right">{corr.coefficient.toFixed(2)}</span>
                  </div>
                </div>
              ))}
              {(!analysis.correlations || analysis.correlations.length === 0) && (
                <p className="text-muted-foreground text-sm py-4 text-center">{t("analysis.noCorrelations")}</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Anomalies */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-amber-500" />
              {t("analysis.anomalies")}
            </CardTitle>
            <CardDescription>{t("analysis.anomaliesDesc")}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {analysis.anomalies?.map((anomaly, idx) => (
                <div key={idx} className="flex items-start gap-3 p-3 bg-amber-500/10 border border-amber-500/20 text-amber-800 dark:text-amber-300 rounded-lg">
                  <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                  <p className="text-sm leading-relaxed">{anomaly}</p>
                </div>
              ))}
              {(!analysis.anomalies || analysis.anomalies.length === 0) && (
                <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                  <CheckCircle2 className="w-12 h-12 text-emerald-500/20 mb-2" />
                  <p>{t("analysis.noAnomalies")}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
