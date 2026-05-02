import { Router, type IRouter } from "express";
import { db, dlDatasetsTable, dlDatasetRowsTable, dlAnalysesTable, dlInsightsTable, dlDashboardConfigsTable } from "@workspace/db";
import { DlGetAnalysisParams, DlTriggerAnalysisParams, DlTriggerAnalysisBody, DlNlQueryParams, DlNlQueryBody } from "@workspace/api-zod";
import { eq } from "drizzle-orm";
import { openai } from "@workspace/integrations-openai-ai-server";

const router: IRouter = Router();

function detectColType(values: unknown[]): "number" | "date" | "category" | "text" {
  const nonNull = values.filter((v) => v != null && v !== "");
  if (nonNull.length === 0) return "text";
  const numCount = nonNull.filter((v) => !isNaN(Number(v))).length;
  if (numCount / nonNull.length > 0.8) return "number";
  const dateCount = nonNull.filter((v) => !isNaN(Date.parse(String(v)))).length;
  if (dateCount / nonNull.length > 0.7) return "date";
  const uniqueCount = new Set(nonNull.map(String)).size;
  if (uniqueCount / nonNull.length < 0.3) return "category";
  return "text";
}

function computeQualityScore(rows: Record<string, unknown>[], columns: string[]): number {
  if (rows.length === 0) return 0;
  let totalCells = 0;
  let filledCells = 0;
  for (const row of rows) {
    for (const col of columns) {
      totalCells++;
      if (row[col] != null && row[col] !== "") filledCells++;
    }
  }
  const completeness = filledCells / totalCells;
  const dupeKeys = new Set(rows.map((r) => JSON.stringify(r)));
  const uniqueness = dupeKeys.size / rows.length;
  return Math.round((completeness * 0.6 + uniqueness * 0.4) * 100);
}

router.get("/datalens/datasets/:dlId/analysis", async (req, res) => {
  try {
    const { dlId } = DlGetAnalysisParams.parse({ dlId: Number(req.params.dlId) });
    const [analysis] = await db.select().from(dlAnalysesTable).where(eq(dlAnalysesTable.datasetId, dlId));
    if (!analysis) return res.status(404).json({ error: "No analysis found" });
    res.json(analysis);
  } catch (err) {
    req.log.error({ err }, "Failed to get DL analysis");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/datalens/datasets/:dlId/analysis", async (req, res) => {
  try {
    const { dlId } = DlTriggerAnalysisParams.parse({ dlId: Number(req.params.dlId) });
    const { language } = DlTriggerAnalysisBody.parse(req.body);
    const lang = language ?? "both";

    const [dataset] = await db.select().from(dlDatasetsTable).where(eq(dlDatasetsTable.id, dlId));
    if (!dataset) return res.status(404).json({ error: "Dataset not found" });

    const [rowEntry] = await db.select().from(dlDatasetRowsTable).where(eq(dlDatasetRowsTable.datasetId, dlId));
    const rows = (rowEntry?.rows ?? []) as Record<string, unknown>[];
    const columns = rows.length > 0 ? Object.keys(rows[0]) : (dataset.columns?.map((c) => c.name) ?? []);
    const sampleRows = rows.slice(0, 50);

    await db.update(dlDatasetsTable).set({ analysisStatus: "running" }).where(eq(dlDatasetsTable.id, dlId));

    const existing = await db.select().from(dlAnalysesTable).where(eq(dlAnalysesTable.datasetId, dlId));
    if (existing.length > 0) {
      await db.delete(dlAnalysesTable).where(eq(dlAnalysesTable.datasetId, dlId));
    }

    const qualityScore = computeQualityScore(rows, columns);
    const colMeta = columns.map((col) => {
      const vals = rows.map((r) => r[col]);
      const type = detectColType(vals);
      const nullCount = vals.filter((v) => v == null || v === "").length;
      const uniqueCount = new Set(vals.map(String)).size;
      return { name: col, type, nullCount, uniqueCount, sampleValues: vals.slice(0, 5) };
    });

    const cleaningReport = {
      originalRows: rows.length,
      duplicates: rows.length - new Set(rows.map((r) => JSON.stringify(r))).size,
      missingCells: colMeta.reduce((a, c) => a + c.nullCount, 0),
      cleanedRows: rows.length,
      actions: [`Detected ${colMeta.filter((c) => c.nullCount > 0).length} columns with missing values`],
    };

    const numericCols = colMeta.filter((c) => c.type === "number");
    const catCols = colMeta.filter((c) => c.type === "category");

    const edaSummary: Record<string, unknown> = {
      totalRows: rows.length,
      totalColumns: columns.length,
      numericColumns: numericCols.length,
      categoricalColumns: catCols.length,
      columnDetails: colMeta,
    };

    const correlations: Array<{ col1: string; col2: string; coefficient: number }> = [];
    for (let i = 0; i < numericCols.length; i++) {
      for (let j = i + 1; j < numericCols.length && j < i + 3; j++) {
        const c1 = numericCols[i].name;
        const c2 = numericCols[j].name;
        const vals1 = rows.map((r) => Number(r[c1])).filter((v) => !isNaN(v));
        const vals2 = rows.map((r) => Number(r[c2])).filter((v) => !isNaN(v));
        const n = Math.min(vals1.length, vals2.length);
        if (n < 2) continue;
        const m1 = vals1.reduce((a, b) => a + b, 0) / n;
        const m2 = vals2.reduce((a, b) => a + b, 0) / n;
        const cov = vals1.slice(0, n).reduce((a, v, i) => a + (v - m1) * (vals2[i] - m2), 0) / n;
        const s1 = Math.sqrt(vals1.slice(0, n).reduce((a, v) => a + (v - m1) ** 2, 0) / n);
        const s2 = Math.sqrt(vals2.slice(0, n).reduce((a, v) => a + (v - m2) ** 2, 0) / n);
        const coeff = s1 === 0 || s2 === 0 ? 0 : cov / (s1 * s2);
        correlations.push({ col1: c1, col2: c2, coefficient: Math.round(coeff * 100) / 100 });
      }
    }

    const kpis: Array<{ label: string; labelAr: string; value: string; trend: string; change: string }> = [];
    for (const col of numericCols.slice(0, 5)) {
      const vals = rows.map((r) => Number(r[col.name])).filter((v) => !isNaN(v));
      if (vals.length === 0) continue;
      const sum = vals.reduce((a, b) => a + b, 0);
      const avg = sum / vals.length;
      const max = Math.max(...vals);
      const min = Math.min(...vals);
      kpis.push({ label: `Total ${col.name}`, labelAr: `إجمالي ${col.name}`, value: sum.toLocaleString(undefined, { maximumFractionDigits: 2 }), trend: "neutral", change: "" });
      kpis.push({ label: `Avg ${col.name}`, labelAr: `متوسط ${col.name}`, value: avg.toLocaleString(undefined, { maximumFractionDigits: 2 }), trend: "neutral", change: "" });
      if (kpis.length >= 6) break;
    }
    if (kpis.length === 0) {
      kpis.push({ label: "Total Records", labelAr: "إجمالي السجلات", value: String(rows.length), trend: "neutral", change: "" });
      kpis.push({ label: "Total Columns", labelAr: "إجمالي الأعمدة", value: String(columns.length), trend: "neutral", change: "" });
    }

    const dataPreview = JSON.stringify({ columns: colMeta, sample: sampleRows.slice(0, 10), stats: edaSummary });

    const insightPrompt = `You are a data analyst. Analyze this dataset and generate 6 business insights.
Dataset preview: ${dataPreview.substring(0, 3000)}

Return a JSON array of exactly 6 insights, each with:
- textEn: insight in English (1-2 sentences, specific and actionable)
- textAr: same insight in Arabic (RTL, natural Arabic)
- category: one of [business, performance, risk, opportunity, anomaly, trend]
- severity: one of [info, warning, critical]

Return only valid JSON array, no markdown.`;

    const nlLang = lang === "ar" ? "ar" : "en";
    const insightResp = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 2000,
      messages: [{ role: "user", content: insightPrompt }],
    });
    let insightText = insightResp.choices[0]?.message?.content ?? "[]";
    insightText = insightText.replace(/```json\n?|\n?```/g, "").trim();
    let parsedInsights: Array<{ textEn: string; textAr: string; category: string; severity: string }> = [];
    try {
      parsedInsights = JSON.parse(insightText);
    } catch {
      parsedInsights = [];
    }

    const chartSpecs: Array<{ id: string; type: string; title: string; titleAr: string; xKey?: string; yKey?: string; color?: string; w: number; h: number; x: number; y: number }> = [];
    const colors = ["#6366f1", "#22c55e", "#f59e0b", "#ef4444", "#3b82f6", "#8b5cf6"];
    let pos = 0;
    if (numericCols.length > 0 && catCols.length > 0) {
      chartSpecs.push({ id: "bar1", type: "bar", title: `${catCols[0].name} by ${numericCols[0].name}`, titleAr: `${catCols[0].name} حسب ${numericCols[0].name}`, xKey: catCols[0].name, yKey: numericCols[0].name, color: colors[0], w: 4, h: 2, x: 0, y: 0 });
      pos++;
    }
    if (numericCols.length >= 2) {
      chartSpecs.push({ id: "line1", type: "line", title: `${numericCols[0].name} vs ${numericCols[1].name}`, titleAr: `${numericCols[0].name} مقابل ${numericCols[1].name}`, xKey: numericCols[0].name, yKey: numericCols[1].name, color: colors[1], w: 4, h: 2, x: pos % 2 === 0 ? 0 : 4, y: Math.floor(pos / 2) * 2 });
      pos++;
    }
    if (catCols.length > 0 && numericCols.length > 0) {
      chartSpecs.push({ id: "pie1", type: "pie", title: `Distribution of ${catCols[0].name}`, titleAr: `توزيع ${catCols[0].name}`, xKey: catCols[0].name, yKey: numericCols[0]?.name, color: colors[2], w: 4, h: 2, x: pos % 2 === 0 ? 0 : 4, y: Math.floor(pos / 2) * 2 });
      pos++;
    }
    if (numericCols.length > 0) {
      chartSpecs.push({ id: "area1", type: "area", title: `${numericCols[0].name} Trend`, titleAr: `اتجاه ${numericCols[0].name}`, xKey: columns[0], yKey: numericCols[0].name, color: colors[3], w: 4, h: 2, x: pos % 2 === 0 ? 0 : 4, y: Math.floor(pos / 2) * 2 });
    }

    const anomalies: string[] = [];
    for (const col of numericCols.slice(0, 3)) {
      const vals = rows.map((r) => Number(r[col.name])).filter((v) => !isNaN(v));
      if (vals.length < 4) continue;
      const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
      const std = Math.sqrt(vals.reduce((a, v) => a + (v - mean) ** 2, 0) / vals.length);
      const outlierCount = vals.filter((v) => Math.abs(v - mean) > 2 * std).length;
      if (outlierCount > 0) anomalies.push(`${outlierCount} outlier(s) detected in ${col.name}`);
    }

    const [analysis] = await db
      .insert(dlAnalysesTable)
      .values({ datasetId: dlId, status: "done", cleaningReport, edaSummary, kpis, correlations, anomalies, qualityScore })
      .returning();

    if (parsedInsights.length > 0) {
      await db.delete(dlInsightsTable).where(eq(dlInsightsTable.datasetId, dlId));
      await db.insert(dlInsightsTable).values(
        parsedInsights.map((ins) => ({ datasetId: dlId, textEn: ins.textEn, textAr: ins.textAr, category: ins.category, severity: ins.severity }))
      );
    }

    const dashboardExisting = await db.select().from(dlDashboardConfigsTable).where(eq(dlDashboardConfigsTable.datasetId, dlId));
    if (dashboardExisting.length > 0) {
      await db.update(dlDashboardConfigsTable).set({ charts: chartSpecs, kpis }).where(eq(dlDashboardConfigsTable.datasetId, dlId));
    } else {
      await db.insert(dlDashboardConfigsTable).values({ datasetId: dlId, charts: chartSpecs, kpis });
    }

    await db.update(dlDatasetsTable).set({ analysisStatus: "done", qualityScore, columns: colMeta }).where(eq(dlDatasetsTable.id, dlId));

    res.json(analysis);
  } catch (err) {
    req.log.error({ err }, "Failed to trigger DL analysis");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/datalens/datasets/:dlId/query", async (req, res) => {
  try {
    const { dlId } = DlNlQueryParams.parse({ dlId: Number(req.params.dlId) });
    const { question, language } = DlNlQueryBody.parse(req.body);
    const lang = language ?? "en";

    const [rowEntry] = await db.select().from(dlDatasetRowsTable).where(eq(dlDatasetRowsTable.datasetId, dlId));
    const rows = (rowEntry?.rows ?? []) as Record<string, unknown>[];
    const [dataset] = await db.select().from(dlDatasetsTable).where(eq(dlDatasetsTable.id, dlId));

    const preview = JSON.stringify(rows.slice(0, 20));
    const cols = rows.length > 0 ? Object.keys(rows[0]) : [];
    const systemPrompt = `You are a data analyst AI. The user has a dataset named "${dataset?.name ?? "Dataset"}" with columns: ${cols.join(", ")}.
Sample data (first 20 rows): ${preview.substring(0, 2000)}

Answer the user's question about the data. Be specific and cite numbers where possible.
Also suggest a chart type (bar, line, pie, area, or scatter) and which columns to use.

Respond with JSON: { "answer": "...", "answerAr": "...", "chartSuggestion": { "id": "nlq", "type": "bar", "title": "...", "titleAr": "...", "xKey": "col1", "yKey": "col2" } }
Return only valid JSON, no markdown.`;

    const resp = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 1000,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: question },
      ],
    });

    let text = resp.choices[0]?.message?.content ?? "{}";
    text = text.replace(/```json\n?|\n?```/g, "").trim();
    let parsed: { answer?: string; answerAr?: string; chartSuggestion?: unknown } = {};
    try { parsed = JSON.parse(text); } catch { parsed = { answer: text }; }

    res.json({ answer: parsed.answer ?? "", answerAr: parsed.answerAr ?? parsed.answer ?? "", chartSuggestion: parsed.chartSuggestion, dataSubset: rows.slice(0, 50) });
  } catch (err) {
    req.log.error({ err }, "Failed DL NL query");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
