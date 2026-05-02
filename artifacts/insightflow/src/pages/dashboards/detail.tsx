import { useState } from "react";
import { useParams, Link } from "wouter";
import { useTranslation } from "react-i18next";
import {
  useGetDashboard,
  useListCharts,
  useCreateChart,
  useDeleteChart,
  getGetDashboardQueryKey,
  getListChartsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { ArrowLeft, Plus, Trash2, BarChart2 } from "lucide-react";
import { cn } from "@/lib/utils";

const DEMO_DATA = [
  { name: "Jan", value: 4200 },
  { name: "Feb", value: 3800 },
  { name: "Mar", value: 5200 },
  { name: "Apr", value: 4700 },
  { name: "May", value: 6100 },
  { name: "Jun", value: 5800 },
];
const PIE_DATA = [
  { name: "North", value: 42 },
  { name: "South", value: 28 },
  { name: "East", value: 18 },
  { name: "West", value: 12 },
];
const COLORS = ["hsl(243,75%,59%)", "hsl(181,74%,39%)", "hsl(200,90%,40%)", "hsl(260,60%,60%)"];

const CHART_TYPES = ["bar", "line", "pie", "area", "scatter", "kpi"] as const;

function ChartPreview({ type, title, titleAr, isRtl }: { type: string; title: string; titleAr?: string | null; isRtl: boolean }) {
  const label = isRtl ? (titleAr ?? title) : title;

  if (type === "kpi") {
    return (
      <div className="flex flex-col items-center justify-center h-full py-6">
        <p className="text-3xl font-bold text-primary">$52.4K</p>
        <p className="text-sm text-muted-foreground mt-1">{label}</p>
      </div>
    );
  }

  const chart = (() => {
    switch (type) {
      case "bar":
        return (
          <BarChart data={DEMO_DATA}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Bar dataKey="value" fill={COLORS[0]} radius={[3, 3, 0, 0]} />
          </BarChart>
        );
      case "line":
        return (
          <LineChart data={DEMO_DATA}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Line type="monotone" dataKey="value" stroke={COLORS[0]} strokeWidth={2} dot={{ r: 3 }} />
          </LineChart>
        );
      case "area":
        return (
          <AreaChart data={DEMO_DATA}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Area type="monotone" dataKey="value" stroke={COLORS[0]} fill={`${COLORS[0]}33`} strokeWidth={2} />
          </AreaChart>
        );
      case "pie":
        return (
          <PieChart>
            <Pie data={PIE_DATA} cx="50%" cy="50%" outerRadius={70} dataKey="value" label={({ name }) => name}>
              {PIE_DATA.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        );
      default:
        return (
          <BarChart data={DEMO_DATA}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Bar dataKey="value" fill={COLORS[1]} radius={[3, 3, 0, 0]} />
          </BarChart>
        );
    }
  })();

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-foreground">{label}</p>
      <ResponsiveContainer width="100%" height={180}>
        {chart}
      </ResponsiveContainer>
    </div>
  );
}

export default function DashboardDetail() {
  const { id } = useParams<{ id: string }>();
  const numId = Number(id);
  const { t, i18n } = useTranslation();
  const queryClient = useQueryClient();
  const isRtl = i18n.language === "ar";

  const { data: dashboard, isLoading: dbLoading } = useGetDashboard(numId, {
    query: { enabled: !!numId, queryKey: getGetDashboardQueryKey(numId) },
  });
  const { data: charts, isLoading: chartsLoading } = useListCharts(numId, {
    query: { enabled: !!numId, queryKey: getListChartsQueryKey(numId) },
  });
  const createChart = useCreateChart();
  const deleteChart = useDeleteChart();

  const [open, setOpen] = useState(false);
  const [chartTitle, setChartTitle] = useState("");
  const [chartTitleAr, setChartTitleAr] = useState("");
  const [chartType, setChartType] = useState<string>("bar");

  const handleCreate = () => {
    if (!chartTitle.trim()) return;
    createChart.mutate(
      { id: numId, data: { title: chartTitle.trim(), titleAr: chartTitleAr.trim() || undefined, type: chartType as any, position: charts?.length ?? 0 } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListChartsQueryKey(numId) });
          queryClient.invalidateQueries({ queryKey: getGetDashboardQueryKey(numId) });
          setOpen(false);
          setChartTitle("");
          setChartTitleAr("");
          setChartType("bar");
        },
      }
    );
  };

  const handleDelete = (chartId: number) => {
    deleteChart.mutate(
      { id: chartId },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListChartsQueryKey(numId) });
          queryClient.invalidateQueries({ queryKey: getGetDashboardQueryKey(numId) });
        },
      }
    );
  };

  if (dbLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-52 rounded-xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-4">
          <Link href="/dashboards">
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <ArrowLeft className={cn("h-4 w-4", isRtl && "rotate-180")} />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              {isRtl ? (dashboard?.nameAr ?? dashboard?.name) : dashboard?.name}
            </h1>
            {dashboard?.description && (
              <p className="text-sm text-muted-foreground mt-0.5">{dashboard.description}</p>
            )}
          </div>
        </div>
        <Button onClick={() => setOpen(true)} className="gap-2" size="sm">
          <Plus className="h-4 w-4" />
          {t("dashboards.addChart")}
        </Button>
      </div>

      {chartsLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-52 rounded-xl" />)}
        </div>
      ) : !charts?.length ? (
        <Card className="border-card-border">
          <CardContent className="py-16 flex flex-col items-center gap-3">
            <BarChart2 className="h-10 w-10 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              {isRtl ? "لا توجد رسوم بيانية بعد. أضف رسماً بيانياً." : "No charts yet. Add a chart to get started."}
            </p>
            <Button size="sm" onClick={() => setOpen(true)} className="gap-2 mt-1">
              <Plus className="h-4 w-4" />
              {t("dashboards.addChart")}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {charts.map((chart) => (
            <Card key={chart.id} className="border-card-border">
              <CardHeader className="pb-2 flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-semibold text-foreground">
                  <span className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full me-2 uppercase tracking-wide">
                    {chart.type}
                  </span>
                </CardTitle>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-destructive hover:text-destructive hover:bg-destructive/10"
                  onClick={() => handleDelete(chart.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </CardHeader>
              <CardContent>
                <ChartPreview
                  type={chart.type}
                  title={chart.title}
                  titleAr={chart.titleAr}
                  isRtl={isRtl}
                />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("dashboards.addChart")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>{t("charts.title")} (EN)</Label>
              <Input value={chartTitle} onChange={(e) => setChartTitle(e.target.value)} placeholder="Monthly Revenue" />
            </div>
            <div className="space-y-1.5">
              <Label>{t("charts.title")} (AR)</Label>
              <Input value={chartTitleAr} onChange={(e) => setChartTitleAr(e.target.value)} placeholder="الإيرادات الشهرية" dir="rtl" />
            </div>
            <div className="space-y-1.5">
              <Label>{isRtl ? "نوع الرسم البياني" : "Chart Type"}</Label>
              <Select value={chartType} onValueChange={setChartType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CHART_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {t(`charts.${type}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>{t("common.cancel")}</Button>
            <Button onClick={handleCreate} disabled={!chartTitle.trim() || createChart.isPending}>
              {createChart.isPending ? t("common.loading") : t("common.create")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
