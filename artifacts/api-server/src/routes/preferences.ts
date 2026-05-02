import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { preferencesTable } from "@workspace/db";
import { UpdatePreferencesBody, GetPreferencesResponse, UpdatePreferencesResponse } from "@workspace/api-zod";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

async function getOrCreatePreferences() {
  const existing = await db.select().from(preferencesTable).limit(1);
  if (existing.length > 0) return existing[0];
  const [created] = await db.insert(preferencesTable).values({ language: "en", theme: "light" }).returning();
  return created;
}

router.get("/preferences", async (req, res) => {
  try {
    const prefs = await getOrCreatePreferences();
    const data = GetPreferencesResponse.parse(prefs);
    res.json(data);
  } catch (err) {
    req.log.error({ err }, "Failed to get preferences");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/preferences", async (req, res) => {
  try {
    const body = UpdatePreferencesBody.parse(req.body);
    const existing = await getOrCreatePreferences();
    const [updated] = await db
      .update(preferencesTable)
      .set({ ...body, updatedAt: new Date() })
      .where(eq(preferencesTable.id, existing.id))
      .returning();
    const data = UpdatePreferencesResponse.parse(updated);
    res.json(data);
  } catch (err) {
    req.log.error({ err }, "Failed to update preferences");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
