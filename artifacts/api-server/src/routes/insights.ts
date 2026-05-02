import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { insightsTable, datasetsTable, activityTable } from "@workspace/db";
import {
  ListInsightsQueryParams,
  GenerateInsightsBody,
  ListInsightsResponse,
} from "@workspace/api-zod";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

const SAMPLE_INSIGHTS = [
  {
    textEn: "Sales increased by 25% in March compared to the previous month",
    textAr: "ارتفعت المبيعات بنسبة 25٪ في شهر مارس مقارنة بالشهر السابق",
    type: "trend",
    metric: "sales",
    value: "+25%",
  },
  {
    textEn: "Top performing category accounts for 42% of total revenue",
    textAr: "الفئة الأعلى أداءً تمثل 42٪ من إجمالي الإيرادات",
    type: "pattern",
    metric: "revenue_share",
    value: "42%",
  },
  {
    textEn: "Weekend transactions are 3x higher than weekday average",
    textAr: "معاملات نهاية الأسبوع أعلى بـ 3 أضعاف من متوسط أيام الأسبوع",
    type: "pattern",
    metric: "weekend_factor",
    value: "3x",
  },
  {
    textEn: "Detected anomaly: unusual spike on Q3 data points",
    textAr: "تم اكتشاف شذوذ: ارتفاع غير معتاد في نقاط بيانات الربع الثالث",
    type: "anomaly",
    metric: "q3_spike",
    value: "detected",
  },
  {
    textEn: "Dataset contains 1,240 records across 8 numeric columns",
    textAr: "تحتوي مجموعة البيانات على 1,240 سجل عبر 8 أعمدة رقمية",
    type: "summary",
    metric: "record_count",
    value: "1240",
  },
];

router.get("/insights", async (req, res) => {
  try {
    const params = ListInsightsQueryParams.parse({
      datasetId: req.query.datasetId ? Number(req.query.datasetId) : undefined,
    });
    let query = db.select().from(insightsTable);
    if (params.datasetId) {
      const results = await db
        .select()
        .from(insightsTable)
        .where(eq(insightsTable.datasetId, params.datasetId))
        .orderBy(insightsTable.createdAt);
      return res.json(results);
    }
    const results = await query.orderBy(insightsTable.createdAt);
    res.json(results);
  } catch (err) {
    req.log.error({ err }, "Failed to list insights");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/insights", async (req, res) => {
  try {
    const body = GenerateInsightsBody.parse(req.body);
    const [dataset] = await db
      .select()
      .from(datasetsTable)
      .where(eq(datasetsTable.id, body.datasetId));
    if (!dataset) return res.status(404).json({ error: "Dataset not found" });

    const insightData = SAMPLE_INSIGHTS.map((s) => ({
      ...s,
      datasetId: body.datasetId,
    }));
    const created = await db.insert(insightsTable).values(insightData).returning();

    await db.insert(activityTable).values({
      type: "insight_generated",
      titleEn: `Generated ${created.length} insights for "${dataset.name}"`,
      titleAr: `تم إنشاء ${created.length} رؤى لـ "${dataset.nameAr ?? dataset.name}"`,
    });

    res.status(201).json(created);
  } catch (err) {
    req.log.error({ err }, "Failed to generate insights");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
