import { pgTable, serial, integer, jsonb } from "drizzle-orm/pg-core";

export const dlDatasetRowsTable = pgTable("dl_dataset_rows", {
  id: serial("id").primaryKey(),
  datasetId: integer("dataset_id").notNull(),
  rows: jsonb("rows").$type<Record<string, unknown>[]>().notNull(),
});

export type DlDatasetRows = typeof dlDatasetRowsTable.$inferSelect;
