import { useState } from "react";
import { useParams } from "wouter";
import { useTranslation } from "react-i18next";
import { useDlGetReport, useDlGenerateReport, getDlGetReportQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { FileText, Download, CheckCircle2, Bot, Loader2, Target } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

export default function Report() {
  const params = useParams();
  const dlId = parseInt(params.dlId || "0");
  const { t, i18n } = useTranslation();
  const isRtl = i18n.language === "ar";
  const queryClient = useQueryClient();
  
  const { data: report, isLoading } = useDlGetReport(dlId);
  const generateReport = useDlGenerateReport();
  
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      await generateReport.mutateAsync({
        dlId: dlId,
        data: { language: i18n.language as "en" | "ar" | "both", includeCharts: true }
      });
      queryClient.invalidateQueries({ queryKey: getDlGetReportQueryKey(dlId) });
      toast.success("Report generated successfully");
    } catch (err) {
      toast.error(t("common.error"));
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-8">
        <Skeleton className="h-12 w-3/4" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!report) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center border-2 border-dashed rounded-xl bg-muted/10">
        <FileText className="w-16 h-16 text-muted-foreground/30 mb-4" />
        <h3 className="text-xl font-medium mb-2">{t("reports.noData")}</h3>
        <p className="text-muted-foreground max-w-sm mb-6">
          Our AI agent can write a comprehensive executive report based on the analysis.
        </p>
        <Button size="lg" onClick={handleGenerate} disabled={isGenerating}>
          {isGenerating ? (
            <><Loader2 className={`w-5 h-5 animate-spin ${isRtl ? 'ml-2' : 'mr-2'}`} /> {t("reports.generating")}</>
          ) : (
            <><Bot className={`w-5 h-5 ${isRtl ? 'ml-2' : 'mr-2'}`} /> {t("reports.generate")}</>
          )}
        </Button>
      </div>
    );
  }

  const title = isRtl && report.titleAr ? report.titleAr : report.titleEn;
  const summary = isRtl && report.summaryAr ? report.summaryAr : report.summaryEn;
  const sections = isRtl && report.sectionsAr && report.sectionsAr.length > 0 ? report.sectionsAr : report.sectionsEn;
  const recommendations = isRtl && report.recommendationsAr && report.recommendationsAr.length > 0 ? report.recommendationsAr : report.recommendations;

  return (
    <div className="max-w-4xl mx-auto pb-12">
      <div className="flex justify-between items-center mb-6 print:hidden">
        <div className="flex items-center gap-2 text-primary font-medium bg-primary/10 px-3 py-1 rounded-full">
          <Bot className="w-4 h-4" /> AI Generated Report
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleGenerate} disabled={isGenerating}>
            {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : "Regenerate"}
          </Button>
          <Button onClick={handlePrint}>
            <Download className={`w-4 h-4 ${isRtl ? 'ml-2' : 'mr-2'}`} /> {t("reports.download")}
          </Button>
        </div>
      </div>

      <Card className="print:shadow-none print:border-none print:bg-transparent overflow-hidden">
        {/* Cover Page style header */}
        <div className="bg-primary/5 p-8 md:p-12 border-b border-primary/10 print:bg-transparent print:border-b-2 print:border-black">
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-6 text-foreground">{title}</h1>
          <div className="flex flex-col gap-4">
            <div>
              <h3 className="text-sm font-semibold text-primary uppercase tracking-widest mb-2">Executive Summary</h3>
              <p className="text-lg leading-relaxed text-muted-foreground">{summary}</p>
            </div>
            <div className="text-sm text-muted-foreground mt-4">
              Generated on {new Date(report.createdAt).toLocaleDateString()}
            </div>
          </div>
        </div>

        <CardContent className="p-8 md:p-12 space-y-12">
          {/* Main Sections */}
          <div className="space-y-10">
            {sections?.map((section: any, idx: number) => (
              <motion.section 
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="space-y-4"
              >
                <h2 className="text-2xl font-bold text-foreground border-b pb-2">{section.heading}</h2>
                <div className="prose dark:prose-invert max-w-none text-muted-foreground prose-p:leading-relaxed prose-headings:text-foreground">
                  {section.body.split('\n\n').map((para: string, i: number) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
              </motion.section>
            ))}
          </div>

          {/* Recommendations */}
          {recommendations && recommendations.length > 0 && (
            <motion.section 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="bg-primary/5 rounded-2xl p-8 border border-primary/10 print:border-2 print:bg-transparent break-inside-avoid"
            >
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                <Target className="w-6 h-6 text-primary" /> 
                {t("reports.recommendations")}
              </h2>
              <ul className="space-y-4">
                {recommendations.map((rec: string, idx: number) => (
                  <li key={idx} className="flex gap-4">
                    <div className="mt-1 bg-background rounded-full p-1 shadow-sm shrink-0 h-fit">
                      <CheckCircle2 className="w-5 h-5 text-primary" />
                    </div>
                    <p className="text-lg leading-relaxed">{rec}</p>
                  </li>
                ))}
              </ul>
            </motion.section>
          )}
        </CardContent>
      </Card>
    </div>
  );
}