import { useParams } from "wouter";
import { useTranslation } from "react-i18next";
import { useDlGetDashboard, useDlGetRows } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart3, PieChart as PieChartIcon } from "lucide-react";
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area, ScatterChart, Scatter,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";

const COLORS = ['var(--color-chart-1)', 'var(--color-chart-2)', 'var(--color-chart-3)', 'var(--color-chart-4)', 'var(--color-chart-5)'];

export default function DashboardView() {
  const params = useParams();
  const dlId = parseInt(params.dlId || "0");
  const { t, i18n } = useTranslation();
  const isRtl = i18n.language === "ar";
  
  const { data: dashboard, isLoading: dashLoading } = useDlGetDashboard(dlId);
  const { data: rowsData, isLoading: rowsLoading } = useDlGetRows(dlId);

  const isLoading = dashLoading || rowsLoading;

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[1,2,3,4].map(i => <Skeleton key={i} className="h-80 w-full" />)}
      </div>
    );
  }

  if (!dashboard || !dashboard.charts || dashboard.charts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center border-2 border-dashed rounded-xl bg-muted/10">
        <BarChart3 className="w-16 h-16 text-muted-foreground/30 mb-4" />
        <h3 className="text-xl font-medium mb-2">{t("dashboard.noData")}</h3>
        <p className="text-muted-foreground max-w-sm">
          Run the AI analysis to automatically generate a custom dashboard for this dataset.
        </p>
      </div>
    );
  }

  const rows = rowsData?.rows || [];

  const renderChart = (spec: any) => {
    // If not enough data, don't break
    if (rows.length === 0) return <div className="flex items-center justify-center h-full text-muted-foreground">No data available</div>;
    
    // For performance and readability, sample the data for charts if it's too large
    const chartData = rows.length > 100 ? rows.filter((_, i) => i % Math.ceil(rows.length / 100) === 0) : rows;
    const title = isRtl && spec.titleAr ? spec.titleAr : spec.title;
    const color = spec.color || COLORS[0];

    const ChartWrapper = ({ children }: any) => (
      <Card className="h-full flex flex-col">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-medium">{title}</CardTitle>
        </CardHeader>
        <CardContent className="flex-1 min-h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            {children}
          </ResponsiveContainer>
        </CardContent>
      </Card>
    );

    switch (spec.type) {
      case 'bar':
        return (
          <ChartWrapper>
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
              <XAxis dataKey={spec.xKey} tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }} />
              <Bar dataKey={spec.yKey} fill={color} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ChartWrapper>
        );
      case 'line':
        return (
          <ChartWrapper>
            <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
              <XAxis dataKey={spec.xKey} tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }} />
              <Line type="monotone" dataKey={spec.yKey} stroke={color} strokeWidth={2} dot={false} activeDot={{ r: 6 }} />
            </LineChart>
          </ChartWrapper>
        );
      case 'area':
        return (
          <ChartWrapper>
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id={`color-${spec.yKey}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={color} stopOpacity={0.3}/>
                  <stop offset="95%" stopColor={color} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
              <XAxis dataKey={spec.xKey} tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }} />
              <Area type="monotone" dataKey={spec.yKey} stroke={color} fillOpacity={1} fill={`url(#color-${spec.yKey})`} />
            </AreaChart>
          </ChartWrapper>
        );
      case 'pie':
        // For pie, we need to aggregate by xKey
        const aggregated = chartData.reduce((acc: any, row: any) => {
          const key = row[spec.xKey] || 'Unknown';
          acc[key] = (acc[key] || 0) + (Number(row[spec.yKey]) || 1); // fallback to count if no yKey
          return acc;
        }, {});
        const pieData = Object.keys(aggregated).map((key, i) => ({ name: key, value: aggregated[key], fill: COLORS[i % COLORS.length] })).slice(0, 10); // max 10 slices

        return (
          <ChartWrapper>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }} />
              <Legend verticalAlign="bottom" height={36} iconType="circle" />
            </PieChart>
          </ChartWrapper>
        );
      case 'scatter':
        return (
          <ChartWrapper>
            <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis type="number" dataKey={spec.xKey} name={spec.xKey} tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
              <YAxis type="number" dataKey={spec.yKey} name={spec.yKey} tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }} />
              <Scatter name={title} data={chartData} fill={color} />
            </ScatterChart>
          </ChartWrapper>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {dashboard.charts.map((chart: any, i: number) => (
          <div key={i} className={`${chart.w > 1 ? 'md:col-span-2 lg:col-span-2 xl:col-span-2' : ''} min-h-[350px]`}>
            {renderChart(chart)}
          </div>
        ))}
      </div>
    </div>
  );
}
