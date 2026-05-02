import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { datasetsTable, activityTable } from "@workspace/db";
import {
  CreateDatasetBody,
  GetDatasetParams,
  DeleteDatasetParams,
  ListDatasetsResponse,
  GetDatasetResponse,
} from "@workspace/api-zod";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/datasets", async (req, res) => {
  try {
    const datasets = await db.select().from(datasetsTable).orderBy(datasetsTable.createdAt);
    res.json(datasets);
  } catch (err) {
    req.log.error({ err }, "Failed to list datasets");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/datasets", async (req, res) => {
  try {
    const body = CreateDatasetBody.parse(req.body);
    const [dataset] = await db.insert(datasetsTable).values({ ...body, status: "ready" }).returning();
    await db.insert(activityTable).values({
      type: "dataset_uploaded",
      titleEn: `Uploaded dataset: ${dataset.name}`,
      titleAr: `تم رفع مجموعة البيانات: ${dataset.nameAr ?? dataset.name}`,
    });
    res.status(201).json(dataset);
  } catch (err) {
    req.log.error({ err }, "Failed to create dataset");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/datasets/:id", async (req, res) => {
  try {
    const { id } = GetDatasetParams.parse({ id: Number(req.params.id) });
    const [dataset] = await db.select().from(datasetsTable).where(eq(datasetsTable.id, id));
    if (!dataset) return res.status(404).json({ error: "Not found" });
    res.json(dataset);
  } catch (err) {
    req.log.error({ err }, "Failed to get dataset");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/datasets/:id", async (req, res) => {
  try {
    const { id } = DeleteDatasetParams.parse({ id: Number(req.params.id) });
    await db.delete(datasetsTable).where(eq(datasetsTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete dataset");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
