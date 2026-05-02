import { useTranslation } from "react-i18next";
import {
  useGetSummaryStats,
  useGetRecentActivity,
  getGetSummaryStatsQueryKey,
  getGetRecentActivityQueryKey,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Database, LayoutDashboard, BarChart2, Lightbulb, Activity, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

function StatCard({
  label,
  value,
  icon: Icon,
  accent,
}: {
  label: string;
  value?: number;
  icon: React.ElementType;
  accent: string;
}) {
  return (
    <Card className="border-card-border">
      <CardContent className="pt-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-muted-foreground mb-1">{label}</p>
            {value !== undefined ? (
              <p className="text-3xl font-bold text-foreground">{value.toLocaleString()}</p>
            ) : (
              <Skeleton className="h-9 w-16 mt-1" />
            )}
          </div>
          <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center", accent)}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

const ACTIVITY_ICONS: Record<string, string> = {
  dataset_uploaded: "bg-secondary/10 text-secondary",
  dashboard_created: "bg-primary/10 text-primary",
  insight_generated: "bg-chart-2/10 text-chart-2",
  chart_added: "bg-chart-3/10 text-chart-3",
};

export default function Dashboard() {
  const { t, i18n } = useTranslation();
  const { data: stats } = useGetSummaryStats({ query: { queryKey: getGetSummaryStatsQueryKey() } });
  const { data: activity } = useGetRecentActivity({ query: { queryKey: getGetRecentActivityQueryKey() } });

  const isRtl = i18n.language === "ar";

  function timeAgo(dateStr: string) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 60) return isRtl ? `منذ ${minutes} دقيقة` : `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return isRtl ? `منذ ${hours} ساعة` : `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return isRtl ? `منذ ${days} يوم` : `${days}d ago`;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{t("dashboard.title")}</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {isRtl ? "نظرة عامة على بياناتك ورؤاك" : "An overview of your data and insights"}
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label={t("dashboard.totalDatasets")}
          value={stats?.totalDatasets}
          icon={Database}
          accent="bg-primary/10 text-primary"
        />
        <StatCard
          label={t("dashboard.totalDashboards")}
          value={stats?.totalDashboards}
          icon={LayoutDashboard}
          accent="bg-secondary/10 text-secondary"
        />
        <StatCard
          label={t("dashboard.totalCharts")}
          value={stats?.totalCharts}
          icon={BarChart2}
          accent="bg-chart-3/10 text-chart-3"
        />
        <StatCard
          label={t("dashboard.totalInsights")}
          value={stats?.totalInsights}
          icon={Lightbulb}
          accent="bg-chart-2/10 text-chart-2"
        />
      </div>

      {/* Activity Feed */}
      <Card className="border-card-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Activity className="h-4 w-4 text-primary" />
            {t("dashboard.recentActivity")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!activity ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="flex items-center gap-3">
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-3.5 w-3/4" />
                    <Skeleton className="h-3 w-1/4" />
                  </div>
                </div>
              ))}
            </div>
          ) : activity.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">{t("dashboard.noActivity")}</p>
          ) : (
            <div className="space-y-1">
              {activity.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div
                    className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                      ACTIVITY_ICONS[item.type] ?? "bg-muted text-muted-foreground"
                    )}
                  >
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {isRtl ? item.titleAr : item.titleEn}
                    </p>
                    <p className="text-xs text-muted-foreground">{timeAgo(String(item.createdAt))}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
