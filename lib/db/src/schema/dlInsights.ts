import { pgTable, serial, integer, text, timestamp } from "drizzle-orm/pg-core";

export const dlInsightsTable = pgTable("dl_insights", {
  id: serial("id").primaryKey(),
  datasetId: integer("dataset_id").notNull(),
  textEn: text("text_en").notNull(),
  textAr: text("text_ar").notNull(),
  category: text("category").notNull().default("business"),
  severity: text("severity").notNull().default("info"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type DlInsight = typeof dlInsightsTable.$inferSelect;
