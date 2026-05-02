import { Router, type IRouter } from "express";
import { db, dlReportsTable, dlDatasetsTable, dlInsightsTable, dlAnalysesTable } from "@workspace/db";
import { DlGetReportParams, DlGenerateReportParams, DlGenerateReportBody } from "@workspace/api-zod";
import { eq } from "drizzle-orm";
import { openai } from "@workspace/integrations-openai-ai-server";

const router: IRouter = Router();

router.get("/datalens/datasets/:dlId/report", async (req, res) => {
  try {
    const { dlId } = DlGetReportParams.parse({ dlId: Number(req.params.dlId) });
    const [report] = await db.select().from(dlReportsTable).where(eq(dlReportsTable.datasetId, dlId));
    if (!report) return res.status(404).json({ error: "No report found. Generate one first." });
    res.json(report);
  } catch (err) {
    req.log.error({ err }, "Failed to get DL report");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/datalens/datasets/:dlId/report", async (req, res) => {
  try {
    const { dlId } = DlGenerateReportParams.parse({ dlId: Number(req.params.dlId) });
    const { language } = DlGenerateReportBody.parse(req.body);

    const [dataset] = await db.select().from(dlDatasetsTable).where(eq(dlDatasetsTable.id, dlId));
    if (!dataset) return res.status(404).json({ error: "Dataset not found" });

    const [analysis] = await db.select().from(dlAnalysesTable).where(eq(dlAnalysesTable.datasetId, dlId));
    const insights = await db.select().from(dlInsightsTable).where(eq(dlInsightsTable.datasetId, dlId));

    const analysisCtx = JSON.stringify({
      kpis: analysis?.kpis ?? [],
      anomalies: analysis?.anomalies ?? [],
      qualityScore: analysis?.qualityScore,
      edaSummary: analysis?.edaSummary,
    }).substring(0, 3000);

    const insightCtx = insights.map((i) => `- ${i.textEn}`).join("\n");

    const prompt = `You are a professional business report writer. Generate a comprehensive analytics report for dataset "${dataset.name}".

Analysis context: ${analysisCtx}
Key insights: ${insightCtx}

Generate a JSON report with:
{
  "titleEn": "Report title in English",
  "titleAr": "Report title in Arabic",
  "summaryEn": "Executive summary (2-3 sentences) in English",
  "summaryAr": "Executive summary in Arabic",
  "sectionsEn": [{"heading": "...", "body": "..."}] (4 sections: Overview, Key Findings, Risks & Opportunities, Data Quality),
  "sectionsAr": [{"heading": "...", "body": "..."}] (same 4 sections in Arabic),
  "recommendations": ["...", "..."] (3-5 actionable English recommendations),
  "recommendationsAr": ["...", "..."] (same in Arabic)
}
Return only valid JSON, no markdown.`;

    const resp = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 3000,
      messages: [{ role: "user", content: prompt }],
    });

    let text = resp.choices[0]?.message?.content ?? "{}";
    text = text.replace(/```json\n?|\n?```/g, "").trim();
    let parsed: {
      titleEn?: string; titleAr?: string;
      summaryEn?: string; summaryAr?: string;
      sectionsEn?: Array<{ heading: string; body: string }>;
      sectionsAr?: Array<{ heading: string; body: string }>;
      recommendations?: string[];
      recommendationsAr?: string[];
    } = {};
    try { parsed = JSON.parse(text); } catch { parsed = {}; }

    const existing = await db.select().from(dlReportsTable).where(eq(dlReportsTable.datasetId, dlId));
    if (existing.length > 0) await db.delete(dlReportsTable).where(eq(dlReportsTable.datasetId, dlId));

    const [report] = await db.insert(dlReportsTable).values({
      datasetId: dlId,
      titleEn: parsed.titleEn ?? `Analytics Report: ${dataset.name}`,
      titleAr: parsed.titleAr ?? `تقرير تحليلي: ${dataset.name}`,
      summaryEn: parsed.summaryEn ?? "Analysis complete.",
      summaryAr: parsed.summaryAr ?? "اكتمل التحليل.",
      sectionsEn: parsed.sectionsEn ?? [],
      sectionsAr: parsed.sectionsAr ?? [],
      recommendations: parsed.recommendations ?? [],
      recommendationsAr: parsed.recommendationsAr ?? [],
    }).returning();

    res.status(201).json(report);
  } catch (err) {
    req.log.error({ err }, "Failed to generate DL report");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
