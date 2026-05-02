import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import {
  useListDashboards,
  useCreateDashboard,
  useDeleteDashboard,
  getListDashboardsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { LayoutDashboard, Plus, Trash2, BarChart2, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Dashboards() {
  const { t, i18n } = useTranslation();
  const queryClient = useQueryClient();
  const { data: dashboards, isLoading } = useListDashboards({ query: { queryKey: getListDashboardsQueryKey() } });
  const createDashboard = useCreateDashboard();
  const deleteDashboard = useDeleteDashboard();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [nameAr, setNameAr] = useState("");
  const [description, setDescription] = useState("");
  const isRtl = i18n.language === "ar";

  const handleCreate = () => {
    if (!name.trim()) return;
    createDashboard.mutate(
      { name: name.trim(), nameAr: nameAr.trim() || undefined, description: description.trim() || undefined },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListDashboardsQueryKey() });
          setOpen(false);
          setName("");
          setNameAr("");
          setDescription("");
        },
      }
    );
  };

  const handleDelete = (id: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    deleteDashboard.mutate(
      { id },
      { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListDashboardsQueryKey() }) }
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t("dashboards.title")}</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {isRtl ? "أنشئ وأدِر لوحات القيادة" : "Create and manage your dashboards"}
          </p>
        </div>
        <Button onClick={() => setOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          {t("dashboards.createTitle")}
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)}
        </div>
      ) : !dashboards?.length ? (
        <Card className="border-card-border">
          <CardContent className="py-16 flex flex-col items-center gap-3">
            <LayoutDashboard className="h-10 w-10 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">{t("dashboards.noDashboards")}</p>
            <Button size="sm" onClick={() => setOpen(true)} className="gap-2 mt-1">
              <Plus className="h-4 w-4" />
              {t("dashboards.createTitle")}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {dashboards.map((db) => (
            <Link key={db.id} href={`/dashboards/${db.id}`}>
              <Card className="border-card-border hover:border-primary/40 hover:shadow-md transition-all cursor-pointer h-full">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <LayoutDashboard className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive hover:text-destructive hover:bg-destructive/10"
                        onClick={(e) => handleDelete(db.id, e)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                      <ChevronRight className={cn("h-4 w-4 text-muted-foreground transition-transform", isRtl && "rotate-180")} />
                    </div>
                  </div>
                  <div className="mt-3">
                    <p className="font-semibold text-foreground">
                      {isRtl ? (db.nameAr ?? db.name) : db.name}
                    </p>
                    {db.description && (
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                        {isRtl ? (db as any).descriptionAr ?? db.description : db.description}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground">
                    <BarChart2 className="h-3.5 w-3.5" />
                    <span>{db.chartCount ?? 0} {t("dashboards.charts")}</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("dashboards.createTitle")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>{t("dashboards.name")} (EN)</Label>
              <Input
                placeholder="My Dashboard"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>{t("dashboards.name")} (AR)</Label>
              <Input
                placeholder="لوحة القيادة"
                value={nameAr}
                onChange={(e) => setNameAr(e.target.value)}
                dir="rtl"
              />
            </div>
            <div className="space-y-1.5">
              <Label>{t("dashboards.description")}</Label>
              <Input
                placeholder={isRtl ? "وصف اختياري" : "Optional description"}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>{t("common.cancel")}</Button>
            <Button onClick={handleCreate} disabled={!name.trim() || createDashboard.isPending}>
              {createDashboard.isPending ? t("common.loading") : t("common.create")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
