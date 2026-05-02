import { useParams } from "wouter";
import { useTranslation } from "react-i18next";
import { useDlGetInsights } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { 
  Lightbulb, 
  TrendingUp, 
  AlertTriangle, 
  Info, 
  Briefcase,
  Target,
  ShieldAlert,
  Zap
} from "lucide-react";
import { motion } from "framer-motion";

export default function Insights() {
  const params = useParams();
  const dlId = parseInt(params.dlId || "0");
  const { t, i18n } = useTranslation();
  const isRtl = i18n.language === "ar";
  
  const { data: insights, isLoading } = useDlGetInsights(dlId);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[1,2,3,4].map(i => <Skeleton key={i} className="h-32 w-full" />)}
      </div>
    );
  }

  if (!insights || insights.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center border-2 border-dashed rounded-xl bg-muted/10">
        <Lightbulb className="w-16 h-16 text-muted-foreground/30 mb-4" />
        <h3 className="text-xl font-medium mb-2">{t("insights.noData")}</h3>
        <p className="text-muted-foreground max-w-sm">
          Run the AI analysis to automatically generate actionable business insights from your data.
        </p>
      </div>
    );
  }

  const getCategoryIcon = (category: string) => {
    switch(category) {
      case 'business': return <Briefcase className="w-4 h-4" />;
      case 'performance': return <Target className="w-4 h-4" />;
      case 'risk': return <ShieldAlert className="w-4 h-4" />;
      case 'opportunity': return <Zap className="w-4 h-4" />;
      case 'anomaly': return <AlertTriangle className="w-4 h-4" />;
      case 'trend': return <TrendingUp className="w-4 h-4" />;
      default: return <Lightbulb className="w-4 h-4" />;
    }
  };

  const getSeverityStyles = (severity: string) => {
    switch(severity) {
      case 'critical': return 'border-red-200 bg-red-50 text-red-900 dark:bg-red-950/30 dark:border-red-900/50 dark:text-red-200';
      case 'warning': return 'border-amber-200 bg-amber-50 text-amber-900 dark:bg-amber-950/30 dark:border-amber-900/50 dark:text-amber-200';
      case 'info': return 'border-blue-200 bg-blue-50 text-blue-900 dark:bg-blue-950/30 dark:border-blue-900/50 dark:text-blue-200';
      default: return 'border-border bg-card';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch(severity) {
      case 'critical': return <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-red-500" />;
      case 'warning': return <Info className="w-5 h-5 shrink-0 mt-0.5 text-amber-500" />;
      case 'info': return <Lightbulb className="w-5 h-5 shrink-0 mt-0.5 text-blue-500" />;
      default: return <Lightbulb className="w-5 h-5 shrink-0 mt-0.5 text-primary" />;
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {insights.map((insight: any, idx: number) => {
        const text = isRtl && insight.textAr ? insight.textAr : insight.textEn;
        
        return (
          <motion.div 
            key={insight.id}
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: idx * 0.05 }}
          >
            <Card className={`h-full border transition-colors ${getSeverityStyles(insight.severity)}`}>
              <CardContent className="p-5">
                <div className="flex items-start gap-3">
                  {getSeverityIcon(insight.severity)}
                  <div className="space-y-3 w-full">
                    <p className="text-base font-medium leading-relaxed">{text}</p>
                    <div className="flex flex-wrap items-center gap-2 mt-auto">
                      <Badge variant="outline" className="flex items-center gap-1 bg-background/50 backdrop-blur-sm border-current/20">
                        {getCategoryIcon(insight.category)}
                        <span className="capitalize">{t(`insights.categories.${insight.category}`, insight.category)}</span>
                      </Badge>
                      <Badge variant="outline" className="capitalize bg-background/50 backdrop-blur-sm border-current/20">
                        {t(`insights.severity.${insight.severity}`, insight.severity)}
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}
