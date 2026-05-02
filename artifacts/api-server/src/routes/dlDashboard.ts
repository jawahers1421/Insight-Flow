import { Router, type IRouter } from "express";
import { db, dlDashboardConfigsTable } from "@workspace/db";
import { DlGetDashboardParams } from "@workspace/api-zod";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/datalens/datasets/:dlId/dashboard", async (req, res) => {
  try {
    const { dlId } = DlGetDashboardParams.parse({ dlId: Number(req.params.dlId) });
    const [config] = await db.select().from(dlDashboardConfigsTable).where(eq(dlDashboardConfigsTable.datasetId, dlId));
    if (!config) return res.status(404).json({ error: "No dashboard found. Run analysis first." });
    res.json({ datasetId: dlId, charts: config.charts ?? [], kpis: config.kpis ?? [] });
  } catch (err) {
    req.log.error({ err }, "Failed to get DL dashboard");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
