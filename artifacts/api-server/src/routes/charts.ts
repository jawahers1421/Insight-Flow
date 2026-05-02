import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { chartsTable, activityTable } from "@workspace/db";
import {
  ListChartsParams,
  CreateChartParams,
  CreateChartBody,
  UpdateChartParams,
  UpdateChartBody,
  UpdateChartResponse,
  DeleteChartParams,
  ListChartsResponse,
} from "@workspace/api-zod";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/dashboards/:id/charts", async (req, res) => {
  try {
    ListChartsParams.parse({ id: Number(req.params.id) });
    const dashboardId = Number(req.params.id);
    const charts = await db
      .select()
      .from(chartsTable)
      .where(eq(chartsTable.dashboardId, dashboardId))
      .orderBy(chartsTable.position);
    res.json(charts);
  } catch (err) {
    req.log.error({ err }, "Failed to list charts");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/dashboards/:id/charts", async (req, res) => {
  try {
    const { id: dashboardId } = CreateChartParams.parse({ id: Number(req.params.id) });
    const body = CreateChartBody.parse(req.body);
    const [chart] = await db.insert(chartsTable).values({ ...body, dashboardId }).returning();
    await db.insert(activityTable).values({
      type: "chart_added",
      titleEn: `Added chart: ${chart.title}`,
      titleAr: `تمت إضافة المخطط: ${chart.titleAr ?? chart.title}`,
    });
    res.status(201).json(chart);
  } catch (err) {
    req.log.error({ err }, "Failed to create chart");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/charts/:id", async (req, res) => {
  try {
    const { id } = UpdateChartParams.parse({ id: Number(req.params.id) });
    const body = UpdateChartBody.parse(req.body);
    const [updated] = await db.update(chartsTable).set(body).where(eq(chartsTable.id, id)).returning();
    if (!updated) return res.status(404).json({ error: "Not found" });
    const sanitized = { ...updated, config: updated.config ?? undefined };
    const data = UpdateChartResponse.parse(sanitized);
    res.json(data);
  } catch (err) {
    req.log.error({ err }, "Failed to update chart");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/charts/:id", async (req, res) => {
  try {
    const { id } = DeleteChartParams.parse({ id: Number(req.params.id) });
    await db.delete(chartsTable).where(eq(chartsTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete chart");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
