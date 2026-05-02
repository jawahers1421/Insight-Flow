import { Router, type IRouter } from "express";
import { db, dlDatasetsTable, dlDatasetRowsTable } from "@workspace/db";
import {
  DlCreateDatasetBody,
  DlGetDatasetParams,
  DlDeleteDatasetParams,
  DlSaveRowsBody,
  DlSaveRowsParams,
  DlGetRowsParams,
} from "@workspace/api-zod";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/datalens/datasets", async (req, res) => {
  try {
    const datasets = await db.select().from(dlDatasetsTable).orderBy(dlDatasetsTable.createdAt);
    res.json(datasets);
  } catch (err) {
    req.log.error({ err }, "Failed to list DL datasets");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/datalens/datasets", async (req, res) => {
  try {
    const body = DlCreateDatasetBody.parse(req.body);
    const [dataset] = await db
      .insert(dlDatasetsTable)
      .values({ ...body, status: "ready", analysisStatus: "pending" })
      .returning();
    res.status(201).json(dataset);
  } catch (err) {
    req.log.error({ err }, "Failed to create DL dataset");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/datalens/datasets/:dlId", async (req, res) => {
  try {
    const { dlId } = DlGetDatasetParams.parse({ dlId: Number(req.params.dlId) });
    const [dataset] = await db.select().from(dlDatasetsTable).where(eq(dlDatasetsTable.id, dlId));
    if (!dataset) return res.status(404).json({ error: "Not found" });
    res.json(dataset);
  } catch (err) {
    req.log.error({ err }, "Failed to get DL dataset");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/datalens/datasets/:dlId", async (req, res) => {
  try {
    const { dlId } = DlDeleteDatasetParams.parse({ dlId: Number(req.params.dlId) });
    await db.delete(dlDatasetsTable).where(eq(dlDatasetsTable.id, dlId));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete DL dataset");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/datalens/datasets/:dlId/rows", async (req, res) => {
  try {
    const { dlId } = DlSaveRowsParams.parse({ dlId: Number(req.params.dlId) });
    const { rows } = DlSaveRowsBody.parse(req.body);
    const existing = await db.select().from(dlDatasetRowsTable).where(eq(dlDatasetRowsTable.datasetId, dlId));
    if (existing.length > 0) {
      await db.update(dlDatasetRowsTable).set({ rows }).where(eq(dlDatasetRowsTable.datasetId, dlId));
    } else {
      await db.insert(dlDatasetRowsTable).values({ datasetId: dlId, rows });
    }
    await db.update(dlDatasetsTable).set({ rowCount: rows.length, status: "ready" }).where(eq(dlDatasetsTable.id, dlId));
    res.status(201).json({ datasetId: dlId, rowCount: rows.length });
  } catch (err) {
    req.log.error({ err }, "Failed to save DL rows");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/datalens/datasets/:dlId/rows", async (req, res) => {
  try {
    const { dlId } = DlGetRowsParams.parse({ dlId: Number(req.params.dlId) });
    const [entry] = await db.select().from(dlDatasetRowsTable).where(eq(dlDatasetRowsTable.datasetId, dlId));
    res.json({ datasetId: dlId, rows: entry?.rows ?? [] });
  } catch (err) {
    req.log.error({ err }, "Failed to get DL rows");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
