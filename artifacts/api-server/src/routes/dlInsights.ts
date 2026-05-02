import { Router, type IRouter } from "express";
import { db, dlInsightsTable } from "@workspace/db";
import { DlGetInsightsParams } from "@workspace/api-zod";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/datalens/datasets/:dlId/insights", async (req, res) => {
  try {
    const { dlId } = DlGetInsightsParams.parse({ dlId: Number(req.params.dlId) });
    const insights = await db.select().from(dlInsightsTable).where(eq(dlInsightsTable.datasetId, dlId));
    res.json(insights);
  } catch (err) {
    req.log.error({ err }, "Failed to get DL insights");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
