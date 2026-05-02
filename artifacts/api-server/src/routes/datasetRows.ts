import { Router, type IRouter } from "express";
import { db, datasetRowsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { z } from "zod";

const router: IRouter = Router();

const SaveBodySchema = z.object({
  rows: z.array(z.record(z.string(), z.unknown())),
});

router.post("/datasets/:id/rows", async (req, res) => {
  try {
    const datasetId = Number(req.params.id);
    const { rows } = SaveBodySchema.parse(req.body);

    await db
      .delete(datasetRowsTable)
      .where(eq(datasetRowsTable.datasetId, datasetId));

    await db.insert(datasetRowsTable).values({ datasetId, rows });

    res.status(201).json({ datasetId, rowCount: rows.length });
  } catch (err) {
    req.log.error({ err }, "Failed to save dataset rows");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/datasets/:id/rows", async (req, res) => {
  try {
    const datasetId = Number(req.params.id);
    const [record] = await db
      .select()
      .from(datasetRowsTable)
      .where(eq(datasetRowsTable.datasetId, datasetId));

    res.json({ datasetId, rows: record?.rows ?? [] });
  } catch (err) {
    req.log.error({ err }, "Failed to get dataset rows");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
