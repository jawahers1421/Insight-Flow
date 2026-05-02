import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { datasetsTable, insightsTable, dashboardsTable, chartsTable, activityTable } from "@workspace/db";
import { openai } from "@workspace/integrations-openai-ai-server";
import { eq } from "drizzle-orm";
import { z } from "zod";

const router: IRouter = Router();

const AnalyzeParams = z.object({ id: z.coerce.number() });

const INSIGHT_TYPES = ["trend", "pattern", "anomaly", "summary"] as const;
const CHART_TYPES = ["bar", "line", "pie", "area", "kpi"] as const;

interface AIInsight {
  textEn: string;
  textAr: string;
  type: (typeof INSIGHT_TYPES)[number];
  metric: string;
  value?: string;
}

interface ColInfo {
  name: string;
  type: string;
  sampleValues?: unknown[];
}

function buildCharts(
  datasetName: string,
  datasetNameAr: string | null,
  dashboardId: number,
  columns: ColInfo[],
) {
  const dateCol = columns.find((c) => c.type === "date");
  const numCols = columns.filter((c) => c.type === "number");
  const catCols = columns.filter((c) => c.type === "category");

  type ChartRow = {
    dashboardId: number;
    title: string;
    titleAr: string;
    type: string;
    xColumn: string | null;
    yColumn: string | null;
    position: number;
  };

  const charts: ChartRow[] = [];

  // 1. KPI card for first numeric column
  if (numCols[0]) {
    charts.push({
      dashboardId,
      title: `${numCols[0].name} — Overview`,
      titleAr: `نظرة عامة — ${numCols[0].name}`,
      type: "kpi",
      xColumn: null,
      yColumn: numCols[0].name,
      position: 0,
    });
  }

  // 2. Line chart: date × first numeric
  if (dateCol && numCols[0]) {
    charts.push({
      dashboardId,
      title: `${numCols[0].name} Over Time`,
      titleAr: `${numCols[0].name} عبر الزمن`,
      type: "line",
      xColumn: dateCol.name,
      yColumn: numCols[0].name,
      position: 1,
    });
  }

  // 3. Bar chart: category × first numeric (or date × second numeric)
  const barX = catCols[0] ?? dateCol;
  const barY = numCols[0] ?? numCols[1];
  if (barX && barY) {
    charts.push({
      dashboardId,
      title: `${barY.name} by ${barX.name}`,
      titleAr: `${barY.name} حسب ${barX.name}`,
      type: "bar",
      xColumn: barX.name,
      yColumn: barY.name,
      position: 2,
    });
  }

  // 4. Pie chart: second category OR first category (if no bar used it yet)
  const pieX = catCols[1] ?? catCols[0];
  const pieY = numCols[1] ?? numCols[0];
  if (pieX && pieY && charts.length < 4) {
    charts.push({
      dashboardId,
      title: `${pieY.name} Distribution`,
      titleAr: `توزيع ${pieY.name}`,
      type: "pie",
      xColumn: pieX.name,
      yColumn: pieY.name,
      position: 3,
    });
  }

  // 5. Area chart: date × second numeric (trend comparison)
  if (dateCol && numCols[1] && charts.length < 5) {
    charts.push({
      dashboardId,
      title: `${numCols[1].name} Trend`,
      titleAr: `اتجاه ${numCols[1].name}`,
      type: "area",
      xColumn: dateCol.name,
      yColumn: numCols[1].name,
      position: 4,
    });
  }

  // Fallback: at least one bar chart if we have any two columns
  if (charts.length === 0 && columns.length >= 2) {
    charts.push({
      dashboardId,
      title: `${datasetName} Chart`,
      titleAr: `مخطط ${datasetNameAr ?? datasetName}`,
      type: "bar",
      xColumn: columns[0].name,
      yColumn: columns[1].name,
      position: 0,
    });
  }

  return charts;
}

router.post("/datasets/:id/analyze", async (req, res) => {
  const { id } = AnalyzeParams.parse({ id: Number(req.params.id) });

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

    const columns = (dataset.columns as ColInfo[]) ?? [];
    const colDesc = columns
      .map((c) => {
        const samples = c.sampleValues?.slice(0, 5).map(String).join(", ") ?? "";
        return `  - ${c.name} (${c.type})${samples ? `: samples → ${samples}` : ""}`;
      })
      .join("\n");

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

    // 2. Call OpenAI
    const completion = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 2048,
      messages: [
        { role: "system", content: "You are a bilingual data analyst. Always respond with raw JSON only." },
        { role: "user", content: prompt },
      ],
    });

    const raw = completion.choices[0]?.message?.content ?? "[]";

    send({ step: "saving", message: "Saving insights & building dashboard…", messageAr: "حفظ الرؤى وبناء لوحة البيانات…" });

    // 3. Parse and store insights
    let insights: AIInsight[] = [];
    try {
      const cleaned = raw.replace(/```(?:json)?\n?/g, "").trim();
      insights = JSON.parse(cleaned);
    } catch {
      req.log.warn({ raw }, "Failed to parse AI response as JSON");
    }

    if (insights.length > 0) {
      const insightRows = insights.map((ins) => ({
        datasetId: id,
        textEn: ins.textEn,
        textAr: ins.textAr,
        type: INSIGHT_TYPES.includes(ins.type) ? ins.type : "summary",
        metric: ins.metric ?? "general",
        value: ins.value ?? null,
      }));
      await db.insert(insightsTable).values(insightRows);
    }

    // 4. Auto-create dashboard + charts
    const dashName = dataset.name;
    const dashNameAr = dataset.nameAr ?? dataset.name;

    const [dashboard] = await db
      .insert(dashboardsTable)
      .values({
        name: dashName,
        nameAr: dashNameAr,
        description: `Auto-generated from ${dataset.fileName}`,
        descriptionAr: `تم إنشاؤه تلقائياً من ${dataset.fileName}`,
        datasetId: id,
      })
      .returning();

    const chartRows = buildCharts(dashName, dashNameAr, dashboard.id, columns);
    if (chartRows.length > 0) {
      await db.insert(chartsTable).values(chartRows);
    }

    // 5. Activity log
    await db.insert(activityTable).values([
      {
        type: "insight_generated",
        titleEn: `AI generated ${insights.length} insights for "${dataset.name}"`,
        titleAr: `توليد ${insights.length} رؤية ذكاء اصطناعي لـ "${dashNameAr}"`,
      },
      {
        type: "dashboard_created",
        titleEn: `Auto-created dashboard "${dashName}" with ${chartRows.length} charts`,
        titleAr: `إنشاء لوحة "${dashNameAr}" تلقائياً بـ ${chartRows.length} مخططات`,
      },
    ]);

    send({
      step: "done",
      message: `Generated ${insights.length} insights · ${chartRows.length} charts · 1 dashboard`,
      messageAr: `تم توليد ${insights.length} رؤية · ${chartRows.length} مخطط · لوحة بيانات جديدة`,
      count: insights.length,
      insights,
      dashboardId: dashboard.id,
      chartCount: chartRows.length,
    });
    res.end();
  } catch (err) {
    req.log.error({ err }, "AI analysis failed");
    send({ error: "Analysis failed. Please try again." });
    res.end();
  }
});

export default router;
