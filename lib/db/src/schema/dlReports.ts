import { pgTable, serial, integer, text, jsonb, timestamp } from "drizzle-orm/pg-core";

export const dlReportsTable = pgTable("dl_reports", {
  id: serial("id").primaryKey(),
  datasetId: integer("dataset_id").notNull(),
  titleEn: text("title_en").notNull(),
  titleAr: text("title_ar").notNull(),
  summaryEn: text("summary_en").notNull(),
  summaryAr: text("summary_ar").notNull(),
  sectionsEn: jsonb("sections_en").$type<Array<{ heading: string; body: string }>>(),
  sectionsAr: jsonb("sections_ar").$type<Array<{ heading: string; body: string }>>(),
  recommendations: jsonb("recommendations").$type<string[]>(),
  recommendationsAr: jsonb("recommendations_ar").$type<string[]>(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type DlReport = typeof dlReportsTable.$inferSelect;
