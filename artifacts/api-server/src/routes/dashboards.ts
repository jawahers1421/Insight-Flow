import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { dashboardsTable, chartsTable, activityTable } from "@workspace/db";
import {
  CreateDashboardBody,
  GetDashboardParams,
  UpdateDashboardParams,
  UpdateDashboardBody,
  DeleteDashboardParams,
  ListDashboardsResponse,
  GetDashboardResponse,
  UpdateDashboardResponse,
} from "@workspace/api-zod";
import { eq, count } from "drizzle-orm";

const router: IRouter = Router();

router.get("/dashboards", async (req, res) => {
  try {
    const dashboards = await db.select().from(dashboardsTable).orderBy(dashboardsTable.createdAt);
    const withCounts = await Promise.all(
      dashboards.map(async (d) => {
        const [{ value }] = await db.select({ value: count() }).from(chartsTable).where(eq(chartsTable.dashboardId, d.id));
        return { ...d, chartCount: Number(value) };
      })
    );
    res.json(withCounts);
  } catch (err) {
    req.log.error({ err }, "Failed to list dashboards");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/dashboards", async (req, res) => {
  try {
    const body = CreateDashboardBody.parse(req.body);
    const [dashboard] = await db.insert(dashboardsTable).values(body).returning();
    await db.insert(activityTable).values({
      type: "dashboard_created",
      titleEn: `Created dashboard: ${dashboard.name}`,
      titleAr: `تم إنشاء لوحة البيانات: ${dashboard.nameAr ?? dashboard.name}`,
    });
    const data = { ...dashboard, chartCount: 0 };
    res.status(201).json(data);
  } catch (err) {
    req.log.error({ err }, "Failed to create dashboard");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/dashboards/:id", async (req, res) => {
  try {
    const { id } = GetDashboardParams.parse({ id: Number(req.params.id) });
    const [dashboard] = await db.select().from(dashboardsTable).where(eq(dashboardsTable.id, id));
    if (!dashboard) return res.status(404).json({ error: "Not found" });
    const [{ value }] = await db.select({ value: count() }).from(chartsTable).where(eq(chartsTable.dashboardId, id));
    res.json({ ...dashboard, chartCount: Number(value) });
  } catch (err) {
    req.log.error({ err }, "Failed to get dashboard");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/dashboards/:id", async (req, res) => {
  try {
    const { id } = UpdateDashboardParams.parse({ id: Number(req.params.id) });
    const body = UpdateDashboardBody.parse(req.body);
    const [updated] = await db
      .update(dashboardsTable)
      .set({ ...body, updatedAt: new Date() })
      .where(eq(dashboardsTable.id, id))
      .returning();
    if (!updated) return res.status(404).json({ error: "Not found" });
    res.json({ ...updated, chartCount: 0 });
  } catch (err) {
    req.log.error({ err }, "Failed to update dashboard");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/dashboards/:id", async (req, res) => {
  try {
    const { id } = DeleteDashboardParams.parse({ id: Number(req.params.id) });
    await db.delete(dashboardsTable).where(eq(dashboardsTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete dashboard");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
