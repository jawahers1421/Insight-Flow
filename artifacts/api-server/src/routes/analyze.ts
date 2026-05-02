import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { datasetsTable, insightsTable, activityTable } from "@workspace/db";
import { openai } from "@workspace/integrations-openai-ai-server";
import { eq } from "drizzle-orm";
import { z } from "zod";

const router: IRouter = Router();

const AnalyzeParams = z.object({ id: z.coerce.number() });

const INSIGHT_TYPES = ["trend", "pattern", "anomaly", "summary"] as const;

interface AIInsight {
  textEn: string;
  textAr: string;
  type: (typeof INSIGHT_TYPES)[number];
  metric: string;
  value?: string;
}

router.post("/datasets/:id/analyze", async (req, res) => {
  const { id } = AnalyzeParams.parse({ id: Number(req.params.id) });

  // Set SSE headers for streaming progress
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  const send = (data: object) => res.write(`data: ${JSON.stringify(data)}\n\n`);

  try {
    // 1. Fetch dataset
    const [dataset] = await db.select().from(datasetsTable).where(eq(datasetsTable.id, id));
    if (!dataset) {
      send({ error: "Dataset not found" });
      res.end();
      return;
    }

    send({ step: "reading", message: "Reading dataset metadata…", messageAr: "قراءة بيانات الملف…" });

    // 2. Build context from columns + sample values
    const columns = (dataset.columns as Array<{ name: string; type: string; sampleValues?: unknown[] }>) ?? [];
    const colDesc = columns.map((c) => {
      const samples = c.sampleValues?.slice(0, 5).map(String).join(", ") ?? "";
      return `  - ${c.name} (${c.type})${samples ? `: samples → ${samples}` : ""}`;
    }).join("\n");

    const prompt = `You are a bilingual data analyst. Analyze this dataset and return exactly 6 insights as a JSON array.

Dataset: "${dataset.name}"
Rows: ${dataset.rowCount ?? "unknown"}
Columns:
${colDesc}

Return ONLY valid JSON array, no markdown. Each element must have:
- textEn: insight in English (1-2 sentences, specific, mention numbers where possible)
- textAr: same insight in Arabic (proper formal Arabic)
- type: one of "trend" | "pattern" | "anomaly" | "summary"
- metric: short snake_case key for this insight
- value: optional key number or % (e.g. "+15%", "3x", "1,240")

Generate insights that are genuinely useful: look at column types, numeric vs categorical, potential relationships, data quality.`;

    send({ step: "analyzing", message: "AI is analyzing your data…", messageAr: "الذكاء الاصطناعي يحلل بياناتك…" });

    // 3. Call OpenAI
    const completion = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 2048,
      messages: [
        { role: "system", content: "You are a bilingual data analyst. Always respond with raw JSON only." },
        { role: "user", content: prompt },
      ],
    });

    const raw = completion.choices[0]?.message?.content ?? "[]";

    send({ step: "saving", message: "Saving insights…", messageAr: "حفظ الرؤى…" });

    // 4. Parse and store insights
    let insights: AIInsight[] = [];
    try {
      // Strip markdown code blocks if present
      const cleaned = raw.replace(/```(?:json)?\n?/g, "").trim();
      insights = JSON.parse(cleaned);
    } catch {
      req.log.warn({ raw }, "Failed to parse AI response as JSON");
      insights = [];
    }

    if (insights.length > 0) {
      const rows = insights.map((ins) => ({
        datasetId: id,
        textEn: ins.textEn,
        textAr: ins.textAr,
        type: INSIGHT_TYPES.includes(ins.type) ? ins.type : "summary",
        metric: ins.metric ?? "general",
        value: ins.value ?? null,
      }));

      await db.insert(insightsTable).values(rows);

      await db.insert(activityTable).values({
        type: "insight_generated",
        titleEn: `AI generated ${rows.length} insights for "${dataset.name}"`,
        titleAr: `توليد ${rows.length} رؤية ذكاء اصطناعي لـ "${dataset.nameAr ?? dataset.name}"`,
      });
    }

    send({
      step: "done",
      message: `Generated ${insights.length} insights`,
      messageAr: `تم توليد ${insights.length} رؤية`,
      count: insights.length,
      insights,
    });
    res.end();
  } catch (err) {
    req.log.error({ err }, "AI analysis failed");
    send({ error: "Analysis failed. Please try again." });
    res.end();
  }
});

export default router;
