import { useTranslation } from "react-i18next";
import { Link, useLocation } from "wouter";
import { useDlListDatasets, useDlDeleteDataset, getDlListDatasetsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { 
  Database, 
  MoreVertical, 
  Trash2, 
  BarChart3, 
  Lightbulb, 
  FileText,
  Activity,
  CheckCircle2,
  AlertTriangle,
  Play
} from "lucide-react";
import { toast } from "sonner";

export default function DatasetsList() {
  const { t, i18n } = useTranslation();
  const isRtl = i18n.language === "ar";
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  
  const { data: datasets, isLoading } = useDlListDatasets();
  const deleteDataset = useDlDeleteDataset();

  const handleDelete = async (id: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (confirm(t("common.confirm"))) {
      try {
        await deleteDataset.mutateAsync({ dlId: id });
        toast.success(t("common.success", "Dataset deleted"));
        queryClient.invalidateQueries({ queryKey: getDlListDatasetsQueryKey() });
      } catch (error) {
        toast.error(t("common.error"));
      }
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'done':
        return <Badge variant="secondary" className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100/80"><CheckCircle2 className="w-3 h-3 mr-1" /> {t("datasets.analysisStatus.done")}</Badge>;
      case 'running':
        return <Badge variant="secondary" className="bg-blue-100 text-blue-700 hover:bg-blue-100/80"><Activity className="w-3 h-3 mr-1 animate-pulse" /> {t("datasets.analysisStatus.running")}</Badge>;
      case 'error':
        return <Badge variant="destructive"><AlertTriangle className="w-3 h-3 mr-1" /> {t("datasets.analysisStatus.error")}</Badge>;
      default:
        return <Badge variant="outline" className="text-muted-foreground">{t("datasets.analysisStatus.pending")}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t("datasets.title")}</h1>
          <p className="text-muted-foreground mt-1">{t("datasets.subtitle")}</p>
        </div>
        <Link href="/upload">
          <Button>{t("home.uploadCta")}</Button>
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex gap-3">
                    <Skeleton className="w-10 h-10 rounded-lg" />
                    <div>
                      <Skeleton className="h-5 w-32 mb-2" />
                      <Skeleton className="h-4 w-24" />
                    </div>
                  </div>
                </div>
                <div className="space-y-3 pt-4 border-t">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
              </CardContent>
            </Card>
          ))
        ) : datasets?.length === 0 ? (
          <div className="col-span-full py-16 text-center border-2 border-dashed rounded-xl bg-muted/20">
            <Database className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-1">{t("datasets.notFound")}</h3>
            <p className="text-muted-foreground mb-4">{t("datasets.empty")}</p>
            <Link href="/upload">
              <Button>{t("home.uploadCta")}</Button>
            </Link>
          </div>
        ) : (
          datasets?.map((dataset) => (
            <Card key={dataset.id} className="hover:shadow-md transition-shadow group">
              <CardContent className="p-6 flex flex-col h-full">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex gap-3 items-start">
                    <div className="p-2.5 bg-primary/10 text-primary rounded-lg shrink-0">
                      <Database className="w-6 h-6" />
                    </div>
                    <div>
                      <Link href={`/datasets/${dataset.id}`}>
                        <h3 className="font-semibold text-lg line-clamp-1 hover:text-primary transition-colors">
                          {dataset.name}
                        </h3>
                      </Link>
                      <p className="text-sm text-muted-foreground flex items-center gap-1.5 mt-0.5">
                        <span>{dataset.rowCount} {t("datasets.rows")}</span>
                        <span>•</span>
                        <span>{dataset.columnCount} {t("datasets.columns")}</span>
                      </p>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="-mt-1 -mr-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem className="text-destructive focus:text-destructive focus:bg-destructive/10" onClick={(e) => handleDelete(dataset.id, e as any)}>
                        <Trash2 className={`w-4 h-4 ${isRtl ? 'ml-2' : 'mr-2'}`} />
                        {t("datasets.delete")}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                
                <div className="mt-auto pt-4 border-t flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-medium text-muted-foreground">{t("datasets.statusLabel")}</div>
                    {getStatusBadge(dataset.analysisStatus)}
                  </div>
                  
                  <div className="flex gap-2">
                    {dataset.analysisStatus === 'pending' || dataset.analysisStatus === 'error' ? (
                      <Link href={`/datasets/${dataset.id}/analysis`} className="w-full">
                        <Button className="w-full bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground">
                          <Play className={`w-4 h-4 ${isRtl ? 'ml-2' : 'mr-2'}`} />
                          {t("datasets.analyze")}
                        </Button>
                      </Link>
                    ) : (
                      <div className="grid grid-cols-3 gap-2 w-full">
                        <Link href={`/datasets/${dataset.id}/dashboard`} className="w-full">
                          <Button variant="outline" size="sm" className="w-full h-9 flex-col gap-0.5 px-0">
                            <BarChart3 className="w-4 h-4 text-blue-500" />
                          </Button>
                        </Link>
                        <Link href={`/datasets/${dataset.id}/insights`} className="w-full">
                          <Button variant="outline" size="sm" className="w-full h-9 flex-col gap-0.5 px-0">
                            <Lightbulb className="w-4 h-4 text-amber-500" />
                          </Button>
                        </Link>
                        <Link href={`/datasets/${dataset.id}/report`} className="w-full">
                          <Button variant="outline" size="sm" className="w-full h-9 flex-col gap-0.5 px-0">
                            <FileText className="w-4 h-4 text-purple-500" />
                          </Button>
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
