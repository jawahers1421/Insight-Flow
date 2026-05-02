import { pgTable, serial, text, integer, jsonb, timestamp } from "drizzle-orm/pg-core";

export const dlDatasetsTable = pgTable("dl_datasets", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  fileName: text("file_name").notNull(),
  fileSize: integer("file_size"),
  rowCount: integer("row_count"),
  columnCount: integer("column_count"),
  columns: jsonb("columns").$type<Array<{ name: string; type: string; nullCount?: number; uniqueCount?: number; sampleValues?: unknown[] }>>(),
  qualityScore: integer("quality_score"),
  status: text("status").notNull().default("uploading"),
  analysisStatus: text("analysis_status").notNull().default("pending"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type DlDataset = typeof dlDatasetsTable.$inferSelect;
