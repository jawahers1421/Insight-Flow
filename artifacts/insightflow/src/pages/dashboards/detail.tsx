import { useState } from "react";
import { useParams, Link } from "wouter";
import { useTranslation } from "react-i18next";
import {
  useGetDashboard,
  useListCharts,
  useCreateChart,
  useDeleteChart,
  useUpdateChart,
  useGetDataset,
  getGetDashboardQueryKey,
  getListChartsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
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
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import {
  ArrowLeft,
  Plus,
  Trash2,
  BarChart2,
  LineChart as LineIcon,
  AreaChart as AreaIcon,
  PieChart as PieIcon,
  ScatterChart as ScatterIcon,
  Gauge,
  Loader2,
  ArrowRightLeft,
  Hash,
  CalendarDays,
  Tag,
} from "lucide-react";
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
const SCATTER_DATA = [
  { x: 10, y: 30 }, { x: 40, y: 60 }, { x: 20, y: 45 },
  { x: 60, y: 80 }, { x: 35, y: 55 }, { x: 75, y: 90 },
];
const COLORS = [
  "hsl(243,75%,59%)",
  "hsl(181,74%,39%)",
  "hsl(200,90%,40%)",
  "hsl(260,60%,60%)",
];

type ChartType = "bar" | "line" | "pie" | "area" | "scatter" | "kpi";
type ColType = "number" | "date" | "category" | "text";

interface DatasetColumn {
  name: string;
  type: ColType;
}

const COL_TYPE_ICON: Record<ColType, React.ElementType> = {
  number: Hash,
  date: CalendarDays,
  category: Tag,
  text: Tag,
};

const CHART_TYPE_OPTIONS: {
  value: ChartType;
  labelEn: string;
  labelAr: string;
  Icon: React.ElementType;
}[] = [
  { value: "bar",     labelEn: "Bar",     labelAr: "أعمدة",  Icon: BarChart2 },
  { value: "line",    labelEn: "Line",    labelAr: "خطي",    Icon: LineIcon },
  { value: "area",    labelEn: "Area",    labelAr: "مساحة",  Icon: AreaIcon },
  { value: "pie",     labelEn: "Pie",     labelAr: "دائري",  Icon: PieIcon },
  { value: "scatter", labelEn: "Scatter", labelAr: "نقاط",   Icon: ScatterIcon },
  { value: "kpi",     labelEn: "KPI",     labelAr: "KPI",    Icon: Gauge },
];

function ChartPreview({
  type,
  title,
  titleAr,
  isRtl,
}: {
  type: string;
  title: string;
  titleAr?: string | null;
  isRtl: boolean;
}) {
  const label = isRtl ? (titleAr ?? title) : title;

  if (type === "kpi") {
    return (
      <div className="flex flex-col items-center justify-center h-40 py-4">
        <p className="text-4xl font-bold text-primary">$52.4K</p>
        <p className="text-sm text-muted-foreground mt-2 text-center">{label}</p>
      </div>
    );
  }

  const chart = (() => {
    switch (type) {
      case "bar":
        return (
          <BarChart data={DEMO_DATA}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="name" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip />
            <Bar dataKey="value" fill={COLORS[0]} radius={[3, 3, 0, 0]} />
          </BarChart>
        );
      case "line":
        return (
          <LineChart data={DEMO_DATA}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="name" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip />
            <Line type="monotone" dataKey="value" stroke={COLORS[0]} strokeWidth={2} dot={{ r: 3 }} />
          </LineChart>
        );
      case "area":
        return (
          <AreaChart data={DEMO_DATA}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="name" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip />
            <Area type="monotone" dataKey="value" stroke={COLORS[0]} fill={`${COLORS[0]}33`} strokeWidth={2} />
          </AreaChart>
        );
      case "pie":
        return (
          <PieChart>
            <Pie data={PIE_DATA} cx="50%" cy="50%" outerRadius={65} dataKey="value" label={({ name }) => name}>
              {PIE_DATA.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        );
      case "scatter":
        return (
          <ScatterChart>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="x" tick={{ fontSize: 10 }} name="X" />
            <YAxis dataKey="y" tick={{ fontSize: 10 }} name="Y" />
            <Tooltip cursor={{ strokeDasharray: "3 3" }} />
            <Scatter data={SCATTER_DATA} fill={COLORS[0]} />
          </ScatterChart>
        );
      default:
        return (
          <BarChart data={DEMO_DATA}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="name" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip />
            <Bar dataKey="value" fill={COLORS[1]} radius={[3, 3, 0, 0]} />
          </BarChart>
        );
    }
  })();

  return (
    <div className="space-y-1.5">
      <p className="text-sm font-medium text-foreground">{label}</p>
      <ResponsiveContainer width="100%" height={155}>
        {chart}
      </ResponsiveContainer>
    </div>
  );
}

function ChartTypeSwitcher({
  chartId,
  current,
  isRtl,
  dashboardId,
}: {
  chartId: number;
  current: string;
  isRtl: boolean;
  dashboardId: number;
}) {
  const queryClient = useQueryClient();
  const updateChart = useUpdateChart();
  const [pending, setPending] = useState<ChartType | null>(null);

  const handleSwitch = (type: ChartType) => {
    if (type === current || updateChart.isPending) return;
    setPending(type);
    updateChart.mutate(
      { id: chartId, data: { type } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListChartsQueryKey(dashboardId) });
          setPending(null);
        },
        onError: () => setPending(null),
      }
    );
  };

  return (
    <div className="flex items-center gap-1 pt-2 border-t border-border mt-2 flex-wrap">
      <span className="text-[10px] text-muted-foreground uppercase tracking-wide me-1 shrink-0">
        {isRtl ? "النوع" : "Type"}
      </span>
      {CHART_TYPE_OPTIONS.map(({ value, labelEn, labelAr, Icon }) => {
        const isActive = current === value;
        const isLoading = pending === value;
        return (
          <button
            key={value}
            onClick={() => handleSwitch(value)}
            disabled={updateChart.isPending}
            title={isRtl ? labelAr : labelEn}
            className={cn(
              "flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium transition-all border",
              isActive
                ? "bg-primary text-primary-foreground border-primary shadow-sm"
                : "bg-background text-muted-foreground border-border hover:border-primary/50 hover:text-foreground hover:bg-muted/50",
              updateChart.isPending && !isActive && "opacity-50 cursor-not-allowed"
            )}
          >
            {isLoading ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <Icon className="h-3 w-3" />
            )}
            <span>{isRtl ? labelAr : labelEn}</span>
          </button>
        );
      })}
    </div>
  );
}

function ColumnSelector({
  chartId,
  chartType,
  currentX,
  currentY,
  columns,
  isRtl,
  dashboardId,
}: {
  chartId: number;
  chartType: string;
  currentX?: string | null;
  currentY?: string | null;
  columns: DatasetColumn[];
  isRtl: boolean;
  dashboardId: number;
}) {
  const queryClient = useQueryClient();
  const updateChart = useUpdateChart();

  if (chartType === "kpi" || columns.length === 0) return null;

  const numericCols = columns.filter((c) => c.type === "number");
  const categoryCols = columns.filter((c) => c.type !== "number");

  const isPieOrScatter = chartType === "pie" || chartType === "scatter";
  const yLabel = isRtl ? "القيمة (Y)" : "Value (Y)";
  const xLabel = isPieOrScatter
    ? isRtl ? "التصنيف" : "Category"
    : isRtl ? "المحور (X)" : "Axis (X)";

  const handleChange = (field: "xColumn" | "yColumn", val: string) => {
    updateChart.mutate(
      { id: chartId, data: { [field]: val } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListChartsQueryKey(dashboardId) });
        },
      }
    );
  };

  const renderColOption = (col: DatasetColumn) => {
    const Icon = COL_TYPE_ICON[col.type] ?? Tag;
    return (
      <SelectItem key={col.name} value={col.name}>
        <span className="flex items-center gap-1.5">
          <Icon className="h-3 w-3 text-muted-foreground" />
          {col.name}
        </span>
      </SelectItem>
    );
  };

  return (
    <div className="mt-2 pt-2 border-t border-border space-y-2">
      <div className="flex items-center gap-1.5">
        <ArrowRightLeft className="h-3 w-3 text-muted-foreground" />
        <span className="text-[10px] text-muted-foreground uppercase tracking-wide">
          {isRtl ? "المقارنة" : "Compare by"}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {/* X column */}
        <div className="space-y-1">
          <span className="text-[10px] text-muted-foreground font-medium">{xLabel}</span>
          <Select
            value={currentX ?? "__none__"}
            onValueChange={(v) => handleChange("xColumn", v === "__none__" ? "" : v)}
            disabled={updateChart.isPending}
          >
            <SelectTrigger className="h-7 text-xs">
              <SelectValue placeholder={isRtl ? "اختر عموداً" : "Pick column"} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__none__">
                <span className="text-muted-foreground">{isRtl ? "— بلا —" : "— none —"}</span>
              </SelectItem>
              {(categoryCols.length > 0 ? categoryCols : columns).map(renderColOption)}
            </SelectContent>
          </Select>
        </div>

        {/* Y column */}
        <div className="space-y-1">
          <span className="text-[10px] text-muted-foreground font-medium">{yLabel}</span>
          <Select
            value={currentY ?? "__none__"}
            onValueChange={(v) => handleChange("yColumn", v === "__none__" ? "" : v)}
            disabled={updateChart.isPending}
          >
            <SelectTrigger className="h-7 text-xs">
              <SelectValue placeholder={isRtl ? "اختر عموداً" : "Pick column"} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__none__">
                <span className="text-muted-foreground">{isRtl ? "— بلا —" : "— none —"}</span>
              </SelectItem>
              {(numericCols.length > 0 ? numericCols : columns).map(renderColOption)}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Active selection summary */}
      {(currentX || currentY) && (
        <div className="flex items-center gap-1.5 text-[10px] text-primary bg-primary/5 rounded-md px-2 py-1 flex-wrap">
          {currentX && (
            <span className="flex items-center gap-1">
              <span className="font-medium">{isRtl ? "X:" : "X:"}</span>
              {currentX}
            </span>
          )}
          {currentX && currentY && <span className="text-muted-foreground">→</span>}
          {currentY && (
            <span className="flex items-center gap-1">
              <span className="font-medium">{isRtl ? "Y:" : "Y:"}</span>
              {currentY}
            </span>
          )}
        </div>
      )}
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
  const { data: dataset } = useGetDataset(dashboard?.datasetId ?? 0, {
    query: { enabled: !!dashboard?.datasetId },
  });
  const createChart = useCreateChart();
  const deleteChart = useDeleteChart();

  const columns: DatasetColumn[] = (dataset?.columns ?? []) as DatasetColumn[];
  const numericCols = columns.filter((c) => c.type === "number");
  const categoryCols = columns.filter((c) => c.type !== "number");

  const [open, setOpen] = useState(false);
  const [chartTitle, setChartTitle] = useState("");
  const [chartTitleAr, setChartTitleAr] = useState("");
  const [chartType, setChartType] = useState<ChartType>("bar");
  const [newXCol, setNewXCol] = useState<string>("");
  const [newYCol, setNewYCol] = useState<string>("");

  const handleCreate = () => {
    if (!chartTitle.trim()) return;
    createChart.mutate(
      {
        id: numId,
        data: {
          title: chartTitle.trim(),
          titleAr: chartTitleAr.trim() || undefined,
          type: chartType,
          xColumn: newXCol || undefined,
          yColumn: newYCol || undefined,
          position: charts?.length ?? 0,
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListChartsQueryKey(numId) });
          queryClient.invalidateQueries({ queryKey: getGetDashboardQueryKey(numId) });
          setOpen(false);
          setChartTitle("");
          setChartTitleAr("");
          setChartType("bar");
          setNewXCol("");
          setNewYCol("");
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
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-72 rounded-xl" />)}
        </div>
      </div>
    );
  }

  const renderColOption = (col: DatasetColumn) => {
    const Icon = COL_TYPE_ICON[col.type] ?? Tag;
    return (
      <SelectItem key={col.name} value={col.name}>
        <span className="flex items-center gap-1.5">
          <Icon className="h-3 w-3 text-muted-foreground" />
          {col.name}
        </span>
      </SelectItem>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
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

      {/* Charts grid */}
      {chartsLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-72 rounded-xl" />)}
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
              <CardHeader className="pb-1 flex flex-row items-center justify-between">
                <div className="flex items-center gap-2">
                  {(() => {
                    const opt = CHART_TYPE_OPTIONS.find((o) => o.value === chart.type);
                    const Icon = opt?.Icon ?? BarChart2;
                    return (
                      <div className="flex items-center gap-1.5 bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                        <Icon className="h-3 w-3" />
                        <span className="text-[11px] font-semibold uppercase tracking-wide">
                          {isRtl ? opt?.labelAr : opt?.labelEn}
                        </span>
                      </div>
                    );
                  })()}
                  {(chart.xColumn || chart.yColumn) && (
                    <span className="text-[10px] text-muted-foreground">
                      {[chart.xColumn, chart.yColumn].filter(Boolean).join(" → ")}
                    </span>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-destructive hover:text-destructive hover:bg-destructive/10"
                  onClick={() => handleDelete(chart.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </CardHeader>
              <CardContent className="pt-1">
                <ChartPreview
                  type={chart.type}
                  title={chart.title}
                  titleAr={chart.titleAr}
                  isRtl={isRtl}
                />
                <ChartTypeSwitcher
                  chartId={chart.id}
                  current={chart.type}
                  isRtl={isRtl}
                  dashboardId={numId}
                />
                <ColumnSelector
                  chartId={chart.id}
                  chartType={chart.type}
                  currentX={chart.xColumn}
                  currentY={chart.yColumn}
                  columns={columns}
                  isRtl={isRtl}
                  dashboardId={numId}
                />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add Chart Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{t("dashboards.addChart")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {/* Titles */}
            <div className="space-y-1.5">
              <Label>{t("charts.title")} (EN)</Label>
              <Input
                value={chartTitle}
                onChange={(e) => setChartTitle(e.target.value)}
                placeholder="Monthly Revenue"
              />
            </div>
            <div className="space-y-1.5">
              <Label>{t("charts.title")} (AR)</Label>
              <Input
                value={chartTitleAr}
                onChange={(e) => setChartTitleAr(e.target.value)}
                placeholder="الإيرادات الشهرية"
                dir="rtl"
              />
            </div>

            {/* Chart type grid */}
            <div className="space-y-2">
              <Label>{isRtl ? "نوع الرسم البياني" : "Chart Type"}</Label>
              <div className="grid grid-cols-3 gap-2">
                {CHART_TYPE_OPTIONS.map(({ value, labelEn, labelAr, Icon }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setChartType(value)}
                    className={cn(
                      "flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all text-sm font-medium",
                      chartType === value
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:bg-muted/40"
                    )}
                  >
                    <Icon className={cn("h-5 w-5", chartType === value ? "text-primary" : "text-muted-foreground")} />
                    <span className="text-[12px]">{isRtl ? labelAr : labelEn}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Column selectors — only shown when dataset has columns & chart is not KPI */}
            {columns.length > 0 && chartType !== "kpi" && (
              <div className="space-y-2 rounded-xl border border-border p-3 bg-muted/30">
                <div className="flex items-center gap-2">
                  <ArrowRightLeft className="h-3.5 w-3.5 text-primary" />
                  <Label className="text-xs font-semibold">
                    {isRtl ? "المقارنة: قارن ماذا بماذا؟" : "Compare: what vs what?"}
                  </Label>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <span className="text-[11px] text-muted-foreground font-medium">
                      {chartType === "pie" || chartType === "scatter"
                        ? isRtl ? "التصنيف" : "Category"
                        : isRtl ? "المحور X" : "X-Axis"}
                    </span>
                    <Select value={newXCol || "__none__"} onValueChange={(v) => setNewXCol(v === "__none__" ? "" : v)}>
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue placeholder={isRtl ? "اختر عموداً" : "Pick column"} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="__none__">
                          <span className="text-muted-foreground">{isRtl ? "— بلا —" : "— none —"}</span>
                        </SelectItem>
                        {(categoryCols.length > 0 ? categoryCols : columns).map(renderColOption)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[11px] text-muted-foreground font-medium">
                      {isRtl ? "القيمة Y" : "Y-Value"}
                    </span>
                    <Select value={newYCol || "__none__"} onValueChange={(v) => setNewYCol(v === "__none__" ? "" : v)}>
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue placeholder={isRtl ? "اختر عموداً" : "Pick column"} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="__none__">
                          <span className="text-muted-foreground">{isRtl ? "— بلا —" : "— none —"}</span>
                        </SelectItem>
                        {(numericCols.length > 0 ? numericCols : columns).map(renderColOption)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                {(newXCol || newYCol) && (
                  <p className="text-[10px] text-primary">
                    {newXCol && newYCol
                      ? `${newXCol} → ${newYCol}`
                      : newXCol
                      ? `X: ${newXCol}`
                      : `Y: ${newYCol}`}
                  </p>
                )}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>{t("common.cancel")}</Button>
            <Button
              onClick={handleCreate}
              disabled={!chartTitle.trim() || createChart.isPending}
            >
              {createChart.isPending ? t("common.loading") : t("common.create")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
