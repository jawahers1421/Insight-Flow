import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { datasetsTable, dashboardsTable, chartsTable, insightsTable, activityTable } from "@workspace/db";
import {
  GetSummaryStatsResponse,
  GetRecentActivityResponse,
} from "@workspace/api-zod";
import { count, gte, sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/stats/summary", async (req, res) => {
  try {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [[dsTotal], [dbTotal], [chartTotal], [insightTotal], [recentDs], [recentDb]] = await Promise.all([
      db.select({ value: count() }).from(datasetsTable),
      db.select({ value: count() }).from(dashboardsTable),
      db.select({ value: count() }).from(chartsTable),
      db.select({ value: count() }).from(insightsTable),
      db.select({ value: count() }).from(datasetsTable).where(gte(datasetsTable.createdAt, sevenDaysAgo)),
      db.select({ value: count() }).from(dashboardsTable).where(gte(dashboardsTable.createdAt, sevenDaysAgo)),
    ]);

    const data = GetSummaryStatsResponse.parse({
      totalDatasets: Number(dsTotal.value),
      totalDashboards: Number(dbTotal.value),
      totalCharts: Number(chartTotal.value),
      totalInsights: Number(insightTotal.value),
      recentDatasetsCount: Number(recentDs.value),
      recentDashboardsCount: Number(recentDb.value),
    });
    res.json(data);
  } catch (err) {
    req.log.error({ err }, "Failed to get summary stats");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/stats/recent-activity", async (req, res) => {
  try {
    const items = await db
      .select()
      .from(activityTable)
      .orderBy(sql`${activityTable.createdAt} desc`)
      .limit(20);
    const data = GetRecentActivityResponse.parse(items);
    res.json(data);
  } catch (err) {
    req.log.error({ err }, "Failed to get recent activity");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
