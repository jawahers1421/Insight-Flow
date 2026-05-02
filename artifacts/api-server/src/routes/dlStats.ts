import { Router, type IRouter } from "express";
import { db, dlDatasetsTable, dlInsightsTable, dlReportsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/datalens/stats", async (req, res) => {
  try {
    const [{ count: totalDatasets }] = await db.select({ count: sql<number>`count(*)::int` }).from(dlDatasetsTable);
    const [{ count: analyzedDatasets }] = await db.select({ count: sql<number>`count(*)::int` }).from(dlDatasetsTable).where(eq(dlDatasetsTable.analysisStatus, "done"));
    const [{ count: totalInsights }] = await db.select({ count: sql<number>`count(*)::int` }).from(dlInsightsTable);
    const [{ count: totalReports }] = await db.select({ count: sql<number>`count(*)::int` }).from(dlReportsTable);
    const [{ avg }] = await db.select({ avg: sql<number>`coalesce(avg(quality_score)::int, 0)` }).from(dlDatasetsTable);
    res.json({ totalDatasets, analyzedDatasets, totalInsights, totalReports, avgQualityScore: avg ?? 0 });
  } catch (err) {
    req.log.error({ err }, "Failed to get DL stats");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
