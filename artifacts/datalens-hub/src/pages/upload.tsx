import { useState, useCallback } from "react";
import { useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import { useDropzone } from "react-dropzone";
import Papa from "papaparse";
import { useDlCreateDataset, useDlSaveRows, getDlListDatasetsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { UploadCloud, File, AlertCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

export default function Upload() {
  const { t, i18n } = useTranslation();
  const isRtl = i18n.language === "ar";
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const createDataset = useDlCreateDataset();
  const saveRows = useDlSaveRows();

  const [file, setFile] = useState<File | null>(null);
  const [datasetName, setDatasetName] = useState("");
  const [previewData, setPreviewData] = useState<any[]>([]);
  const [columns, setColumns] = useState<string[]>([]);
  const [isParsing, setIsParsing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [allRows, setAllRows] = useState<any[]>([]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const selectedFile = acceptedFiles[0];
    if (!selectedFile) return;
    
    if (!selectedFile.name.endsWith(".csv")) {
      toast.error(t("upload.error"), { description: "Only CSV files are supported" });
      return;
    }

    setFile(selectedFile);
    if (!datasetName) {
      setDatasetName(selectedFile.name.replace(".csv", ""));
    }
    
    setIsParsing(true);
    
    Papa.parse(selectedFile, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.data && results.data.length > 0) {
          const cols = Object.keys(results.data[0] as object);
          setColumns(cols);
          setPreviewData(results.data.slice(0, 10));
          setAllRows(results.data);
        }
        setIsParsing(false);
      },
      error: (error) => {
        toast.error("Failed to parse CSV", { description: error.message });
        setIsParsing(false);
      }
    });
  }, [datasetName, t]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv']
    },
    maxSize: 50 * 1024 * 1024, // 50MB
    multiple: false
  });

  const handleUpload = async () => {
    if (!file || !datasetName || allRows.length === 0) return;
    
    setIsUploading(true);
    try {
      // 1. Create dataset metadata
      const dataset = await createDataset.mutateAsync({
        data: {
          name: datasetName,
          fileName: file.name,
          fileSize: file.size,
          rowCount: allRows.length,
          columnCount: columns.length,
          columns: columns.map(col => ({
            name: col,
            type: 'text', // simplification for now, backend agent might improve it
            nullCount: 0,
            uniqueCount: 0,
            sampleValues: []
          }))
        }
      });

      // 2. Upload rows
      await saveRows.mutateAsync({
        dlId: dataset.id,
        data: { rows: allRows }
      });

      toast.success(t("upload.success"));
      queryClient.invalidateQueries({ queryKey: getDlListDatasetsQueryKey() });
      setLocation("/datasets");
      
    } catch (error) {
      toast.error(t("upload.error"), { 
        description: error instanceof Error ? error.message : "Unknown error occurred" 
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">{t("upload.title")}</h1>
        <p className="text-muted-foreground">
          Upload your data and let our AI agents analyze it.
        </p>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardContent className="pt-6">
            {!file ? (
              <div 
                {...getRootProps()} 
                className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-colors
                  ${isDragActive ? 'border-primary bg-primary/5' : 'border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50'}`}
              >
                <input {...getInputProps()} />
                <div className="flex justify-center mb-4">
                  <div className="p-4 bg-primary/10 rounded-full">
                    <UploadCloud className="w-10 h-10 text-primary" />
                  </div>
                </div>
                <h3 className="text-lg font-semibold mb-2">
                  {isDragActive ? t("upload.dropzoneActive") : t("upload.dropzone")}
                </h3>
                <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                  {t("upload.supported")}
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex items-start justify-between p-4 border rounded-lg bg-muted/30">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
                      <File className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-semibold">{file.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        {(file.size / 1024 / 1024).toFixed(2)} MB • {allRows.length} rows
                      </p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => setFile(null)} disabled={isUploading}>
                    {t("common.cancel")}
                  </Button>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="name">{t("upload.nameLabel")}</Label>
                  <Input 
                    id="name" 
                    value={datasetName} 
                    onChange={(e) => setDatasetName(e.target.value)} 
                    placeholder={t("upload.namePlaceholder")}
                    disabled={isUploading}
                  />
                </div>
              </div>
            )}
          </CardContent>
          
          {file && (
            <CardFooter className="border-t bg-muted/20 px-6 py-4 flex justify-end">
              <Button 
                onClick={handleUpload} 
                disabled={isUploading || !datasetName || allRows.length === 0}
                className="w-full sm:w-auto"
              >
                {isUploading ? (
                  <>
                    <Loader2 className={`w-4 h-4 ${isRtl ? 'ml-2' : 'mr-2'} animate-spin`} />
                    {t("upload.uploading")}
                  </>
                ) : (
                  t("upload.submit")
                )}
              </Button>
            </CardFooter>
          )}
        </Card>

        {isParsing && (
          <div className="flex items-center justify-center p-8">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <span className="ml-3 text-muted-foreground">{t("upload.processing")}</span>
          </div>
        )}

        <AnimatePresence>
          {file && previewData.length > 0 && !isParsing && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    {t("upload.preview")}
                    <span className="text-sm font-normal text-muted-foreground">
                      (First 10 rows)
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader className="bg-muted/50">
                        <TableRow>
                          {columns.slice(0, 10).map((col) => (
                            <TableHead key={col} className="whitespace-nowrap">
                              {col}
                            </TableHead>
                          ))}
                          {columns.length > 10 && <TableHead>...</TableHead>}
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {previewData.map((row, i) => (
                          <TableRow key={i}>
                            {columns.slice(0, 10).map((col) => (
                              <TableCell key={`${i}-${col}`} className="whitespace-nowrap max-w-[200px] truncate">
                                {String(row[col] ?? '')}
                              </TableCell>
                            ))}
                            {columns.length > 10 && <TableCell>...</TableCell>}
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
