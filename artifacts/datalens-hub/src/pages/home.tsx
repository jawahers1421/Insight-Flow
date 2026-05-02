import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useDlGetStats, useDlListDatasets } from "@workspace/api-client-react";
import { Upload, Database, Activity, FileText, CheckCircle2, TrendingUp, AlertTriangle } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  const { t, i18n } = useTranslation();
  const isRtl = i18n.language === "ar";
  
  const { data: stats, isLoading: statsLoading } = useDlGetStats();
  const { data: datasets, isLoading: datasetsLoading } = useDlListDatasets();

  const recentDatasets = datasets?.slice(0, 5) || [];

  const StatCard = ({ title, value, icon: Icon, colorClass, delay }: any) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
    >
      <Card>
        <CardContent className="p-6 flex items-center gap-4">
          <div className={`p-4 rounded-xl ${colorClass} bg-opacity-10`}>
            <Icon className={`w-8 h-8 ${colorClass.replace("bg-", "text-")}`} />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            {statsLoading ? (
              <Skeleton className="h-8 w-16 mt-1" />
            ) : (
              <h3 className="text-3xl font-bold mt-1">{value ?? 0}</h3>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <motion.div 
        className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-primary/90 to-primary/70 text-primary-foreground p-8 md:p-12"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="relative z-10 max-w-2xl">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4 tracking-tight">
            {t("home.title")}
          </h1>
          <p className="text-lg md:text-xl opacity-90 mb-8 max-w-xl">
            {t("home.subtitle")}
          </p>
          <div className="flex flex-wrap gap-4">
            <Link href="/upload">
              <Button size="lg" variant="secondary" className="font-semibold px-8 hover-elevate">
                <Upload className={`w-5 h-5 ${isRtl ? 'ml-2' : 'mr-2'}`} />
                {t("home.uploadCta")}
              </Button>
            </Link>
            <Link href="/datasets">
              <Button size="lg" variant="outline" className="font-semibold px-8 bg-transparent text-primary-foreground border-primary-foreground/30 hover:bg-primary-foreground/10 hover:text-primary-foreground hover-elevate">
                <Database className={`w-5 h-5 ${isRtl ? 'ml-2' : 'mr-2'}`} />
                {t("home.viewDatasets")}
              </Button>
            </Link>
          </div>
        </div>
        
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 -translate-y-1/4 translate-x-1/4 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 translate-y-1/4 -translate-x-1/4 w-64 h-64 bg-black/10 rounded-full blur-2xl pointer-events-none" />
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title={t("home.stats.totalDatasets")} 
          value={stats?.totalDatasets} 
          icon={Database} 
          colorClass="bg-blue-500"
          delay={0.1}
        />
        <StatCard 
          title={t("home.stats.analyzed")} 
          value={stats?.analyzedDatasets} 
          icon={Activity} 
          colorClass="bg-emerald-500"
          delay={0.2}
        />
        <StatCard 
          title={t("home.stats.insights")} 
          value={stats?.totalInsights} 
          icon={TrendingUp} 
          colorClass="bg-amber-500"
          delay={0.3}
        />
        <StatCard 
          title={t("home.stats.reports")} 
          value={stats?.totalReports} 
          icon={FileText} 
          colorClass="bg-purple-500"
          delay={0.4}
        />
      </div>

      {/* Recent Datasets */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.4 }}
      >
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div className="space-y-1">
              <CardTitle>{t("nav.datasets")}</CardTitle>
              <CardDescription>Recent dataset activity</CardDescription>
            </div>
            <Link href="/datasets">
              <Button variant="ghost" size="sm">{t("common.viewAll", "View All")}</Button>
            </Link>
          </CardHeader>
          <CardContent>
            {datasetsLoading ? (
              <div className="space-y-4 mt-4">
                {[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
              </div>
            ) : recentDatasets.length > 0 ? (
              <div className="divide-y mt-4">
                {recentDatasets.map((ds) => (
                  <Link key={ds.id} href={`/datasets/${ds.id}`}>
                    <div className="py-4 flex items-center justify-between hover:bg-muted/50 px-4 -mx-4 rounded-lg cursor-pointer transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-md text-primary">
                          <Database className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-medium">{ds.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {ds.rowCount} {t("upload.rows")} • {ds.columnCount} {t("upload.columns")}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-xs text-muted-foreground hidden md:inline-block">
                          {new Date(ds.createdAt).toLocaleDateString()}
                        </span>
                        <div className="flex items-center gap-1">
                          {ds.analysisStatus === 'done' ? (
                            <span className="flex items-center text-xs font-medium text-emerald-600 bg-emerald-100 px-2 py-1 rounded-full">
                              <CheckCircle2 className="w-3 h-3 mr-1" />
                              {t("datasets.analysisStatus.done")}
                            </span>
                          ) : ds.analysisStatus === 'running' ? (
                            <span className="flex items-center text-xs font-medium text-blue-600 bg-blue-100 px-2 py-1 rounded-full">
                              <Activity className="w-3 h-3 mr-1 animate-pulse" />
                              {t("datasets.analysisStatus.running")}
                            </span>
                          ) : ds.analysisStatus === 'error' ? (
                            <span className="flex items-center text-xs font-medium text-red-600 bg-red-100 px-2 py-1 rounded-full">
                              <AlertTriangle className="w-3 h-3 mr-1" />
                              {t("datasets.analysisStatus.error")}
                            </span>
                          ) : (
                            <span className="flex items-center text-xs font-medium text-gray-600 bg-gray-100 px-2 py-1 rounded-full">
                              {t("datasets.analysisStatus.pending")}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground border border-dashed rounded-xl mt-4">
                <Database className="w-12 h-12 mx-auto mb-4 opacity-20" />
                <p>{t("datasets.empty")}</p>
                <Link href="/upload">
                  <Button variant="outline" className="mt-4">
                    {t("home.uploadCta")}
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
