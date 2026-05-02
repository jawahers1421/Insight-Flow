import { Router } from "express";
import { db } from "@workspace/db";
import { datapathProgressTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

const router = Router();

// GET /datapath/progress?sessionId=xxx
router.get("/progress", async (req, res) => {
  const sessionId = req.query.sessionId as string;
  if (!sessionId) { res.status(400).json({ error: "sessionId required" }); return; }

  const rows = await db
    .select()
    .from(datapathProgressTable)
    .where(eq(datapathProgressTable.sessionId, sessionId))
    .limit(1);

  if (rows.length === 0) {
    res.json({ found: false });
    return;
  }

  const row = rows[0];
  res.json({
    found: true,
    xp: row.xp,
    level: row.level,
    streak: row.streak,
    lastVisit: row.lastVisit,
    badges: row.badges ?? [],
    completedChallenges: row.completedChallenges ?? [],
    completedLessons: row.completedLessons ?? [],
    chosenPath: row.chosenPath ?? null,
  });
});

// POST /datapath/progress — upsert full state
router.post("/progress", async (req, res) => {
  const {
    sessionId, xp, level, streak, lastVisit,
    badges, completedChallenges, completedLessons, chosenPath,
  } = req.body as {
    sessionId: string;
    xp: number;
    level: number;
    streak: number;
    lastVisit: string;
    badges: string[];
    completedChallenges: string[];
    completedLessons: string[];
    chosenPath: string | null;
  };

  if (!sessionId) { res.status(400).json({ error: "sessionId required" }); return; }

  await db
    .insert(datapathProgressTable)
    .values({
      sessionId,
      xp: xp ?? 0,
      level: level ?? 1,
      streak: streak ?? 0,
      lastVisit: lastVisit ?? "",
      badges: badges ?? [],
      completedChallenges: completedChallenges ?? [],
      completedLessons: completedLessons ?? [],
      chosenPath: chosenPath ?? null,
    })
    .onConflictDoUpdate({
      target: datapathProgressTable.sessionId,
      set: {
        xp: xp ?? 0,
        level: level ?? 1,
        streak: streak ?? 0,
        lastVisit: lastVisit ?? "",
        badges: badges ?? [],
        completedChallenges: completedChallenges ?? [],
        completedLessons: completedLessons ?? [],
        chosenPath: chosenPath ?? null,
        updatedAt: new Date(),
      },
    });

  res.json({ ok: true });
});

export default router;
