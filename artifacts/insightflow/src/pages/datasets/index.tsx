import { useRef, useState, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import {
  useListDatasets,
  useCreateDataset,
  useDeleteDataset,
  getListDatasetsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Upload, Trash2, Database, ChevronRight, File } from "lucide-react";
import { cn } from "@/lib/utils";
import Papa from "papaparse";

function formatSize(bytes?: number) {
  if (!bytes) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
}

function detectColumnType(values: unknown[]): "number" | "date" | "category" | "text" {
  const sample = values.filter(Boolean).slice(0, 20);
  const numCount = sample.filter((v) => !isNaN(Number(v))).length;
  if (numCount / sample.length > 0.8) return "number";
  const dateCount = sample.filter((v) => !isNaN(Date.parse(String(v)))).length;
  if (dateCount / sample.length > 0.7) return "date";
  const unique = new Set(sample.map(String)).size;
  if (unique / sample.length < 0.5) return "category";
  return "text";
}

export default function Datasets() {
  const { t, i18n } = useTranslation();
  const queryClient = useQueryClient();
  const { data: datasets, isLoading } = useListDatasets({ query: { queryKey: getListDatasetsQueryKey() } });
  const createDataset = useCreateDataset();
  const deleteDataset = useDeleteDataset();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);

  const isRtl = i18n.language === "ar";

  const processFile = useCallback(
    (file: File) => {
      setUploading(true);
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (result) => {
          const headers = result.meta.fields ?? [];
          const rows = result.data as Record<string, unknown>[];
          const columns = headers.map((name) => ({
            name,
            type: detectColumnType(rows.map((r) => r[name])),
            sampleValues: rows.slice(0, 5).map((r) => r[name]),
          }));
          createDataset.mutate(
            {
              name: file.name.replace(/\.csv$/i, ""),
              fileName: file.name,
              fileSize: file.size,
              rowCount: rows.length,
              columnCount: headers.length,
              columns,
            },
            {
              onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: getListDatasetsQueryKey() });
                setUploading(false);
              },
              onError: () => setUploading(false),
            }
          );
        },
        error: () => setUploading(false),
      });
    },
    [createDataset, queryClient]
  );

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file?.name.endsWith(".csv")) processFile(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    e.target.value = "";
  };

  const confirmDelete = (id: number) => setDeleteId(id);
  const doDelete = () => {
    if (deleteId == null) return;
    deleteDataset.mutate(
      { id: deleteId },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListDatasetsQueryKey() });
          setDeleteId(null);
        },
      }
    );
  };

  const statusColors: Record<string, string> = {
    ready: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
    processing: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
    error: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  };
  const statusLabels: Record<string, string> = {
    ready: t("datasets.ready"),
    processing: t("datasets.processing"),
    error: t("datasets.error"),
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t("datasets.title")}</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {isRtl ? "ارفع وأدِر مجموعات بياناتك" : "Upload and manage your datasets"}
          </p>
        </div>
      </div>

      {/* Upload area */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={cn(
          "border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors",
          dragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/50 hover:bg-muted/30"
        )}
      >
        <input ref={fileInputRef} type="file" accept=".csv" className="hidden" onChange={handleFileChange} />
        <Upload className={cn("h-8 w-8 mx-auto mb-3", dragging ? "text-primary" : "text-muted-foreground")} />
        <p className="text-sm font-medium text-foreground">{t("datasets.upload")}</p>
        <p className="text-xs text-muted-foreground mt-1">{t("datasets.uploadDescription")}</p>
        {uploading && (
          <p className="text-xs text-primary mt-2 font-medium">{t("datasets.processing")}</p>
        )}
      </div>

      {/* Dataset list */}
      {isLoading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-20 w-full rounded-xl" />
          ))}
        </div>
      ) : !datasets?.length ? (
        <Card className="border-card-border">
          <CardContent className="py-12 flex flex-col items-center gap-3">
            <Database className="h-10 w-10 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">{t("datasets.noDatasets")}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {datasets.map((ds) => (
            <Card key={ds.id} className="border-card-border hover:border-primary/30 transition-colors">
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <File className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-medium text-foreground truncate">
                        {isRtl ? (ds.nameAr ?? ds.name) : ds.name}
                      </p>
                      <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", statusColors[ds.status] ?? "bg-muted text-muted-foreground")}>
                        {statusLabels[ds.status] ?? ds.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground flex-wrap">
                      <span>{ds.fileName}</span>
                      {ds.rowCount != null && <span>{ds.rowCount.toLocaleString()} {t("datasets.rowCount")}</span>}
                      {ds.columnCount != null && <span>{ds.columnCount} {t("datasets.columnCount")}</span>}
                      <span>{formatSize(ds.fileSize ?? undefined)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                      onClick={(e) => { e.stopPropagation(); confirmDelete(ds.id); }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                    <Link href={`/datasets/${ds.id}`}>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <AlertDialog open={deleteId != null} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("datasets.deleteConfirmTitle")}</AlertDialogTitle>
            <AlertDialogDescription>{t("datasets.deleteConfirmDescription")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction onClick={doDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {t("common.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
