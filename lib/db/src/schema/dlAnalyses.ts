import { pgTable, serial, integer, jsonb, text, timestamp } from "drizzle-orm/pg-core";

export const dlAnalysesTable = pgTable("dl_analyses", {
  id: serial("id").primaryKey(),
  datasetId: integer("dataset_id").notNull(),
  status: text("status").notNull().default("running"),
  cleaningReport: jsonb("cleaning_report").$type<Record<string, unknown>>(),
  edaSummary: jsonb("eda_summary").$type<Record<string, unknown>>(),
  kpis: jsonb("kpis").$type<Array<{ label: string; labelAr: string; value: string; trend?: string; change?: string }>>(),
  correlations: jsonb("correlations").$type<Array<{ col1: string; col2: string; coefficient: number }>>(),
  anomalies: jsonb("anomalies").$type<string[]>(),
  qualityScore: integer("quality_score"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type DlAnalysis = typeof dlAnalysesTable.$inferSelect;
