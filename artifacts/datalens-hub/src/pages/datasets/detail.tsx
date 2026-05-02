import { useState } from "react";
import { useParams, useLocation, Link, Switch, Route } from "wouter";
import { useTranslation } from "react-i18next";
import { useDlGetDataset } from "@workspace/api-client-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { 
  Database, 
  Activity, 
  BarChart3, 
  Lightbulb, 
  FileText, 
  MessageSquare,
  ChevronRight,
  ChevronLeft
} from "lucide-react";

// Sub-pages to be implemented
import Analysis from "./analysis";
import DashboardView from "./dashboard-view";
import Insights from "./insights";
import Report from "./report";
import Query from "./query";

export default function DatasetDetail() {
  const params = useParams();
  const dlId = parseInt(params.dlId || "0");
  const [location, setLocation] = useLocation();
  const { t, i18n } = useTranslation();
  const isRtl = i18n.language === "ar";
  
  const { data: dataset, isLoading } = useDlGetDataset(dlId);

  const currentTab = location.split("/").pop();
  
  // Default to analysis if on root of dataset
  if (currentTab === dlId.toString()) {
    setLocation(`/datasets/${dlId}/analysis`);
    return null;
  }

  const handleTabChange = (val: string) => {
    setLocation(`/datasets/${dlId}/${val}`);
  };

  if (isLoading) {
    return <div className="space-y-6">
      <Skeleton className="h-12 w-64" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-[400px] w-full" />
    </div>;
  }

  if (!dataset) {
    return <div>{t("datasets.notFoundDetail")}</div>;
  }

  const tabs = [
    { value: "analysis", label: t("nav.analysis"), icon: Activity },
    { value: "dashboard", label: t("nav.dashboard"), icon: BarChart3 },
    { value: "insights", label: t("nav.insights"), icon: Lightbulb },
    { value: "report", label: t("nav.reports"), icon: FileText },
    { value: "query", label: t("nav.query"), icon: MessageSquare },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
        <Link href="/datasets" className="hover:text-primary transition-colors">
          {t("nav.datasets")}
        </Link>
        {isRtl ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        <span className="font-medium text-foreground">{dataset.name}</span>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Database className="w-8 h-8 text-primary" />
            {dataset.name}
          </h1>
          <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
            <span>{dataset.rowCount} {t("datasets.rows")}</span>
            <span>{dataset.columnCount} {t("datasets.columns")}</span>
            <Badge variant="outline" className="font-normal capitalize">
              {dataset.analysisStatus}
            </Badge>
          </div>
        </div>
      </div>

      <Tabs value={currentTab} onValueChange={handleTabChange} className="w-full">
        <TabsList className="w-full justify-start h-auto p-1 bg-muted/50 overflow-x-auto flex-wrap">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <TabsTrigger 
                key={tab.value} 
                value={tab.value}
                className="flex items-center gap-2 py-2 px-4 data-[state=active]:bg-background data-[state=active]:shadow-sm rounded-md"
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </TabsTrigger>
            );
          })}
        </TabsList>
      </Tabs>

      <div className="pt-4">
        <Switch>
          <Route path="/datasets/:dlId/analysis" component={Analysis} />
          <Route path="/datasets/:dlId/dashboard" component={DashboardView} />
          <Route path="/datasets/:dlId/insights" component={Insights} />
          <Route path="/datasets/:dlId/report" component={Report} />
          <Route path="/datasets/:dlId/query" component={Query} />
        </Switch>
      </div>
    </div>
  );
}
