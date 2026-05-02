import { pgTable, serial, integer, jsonb, timestamp } from "drizzle-orm/pg-core";

export const dlDashboardConfigsTable = pgTable("dl_dashboard_configs", {
  id: serial("id").primaryKey(),
  datasetId: integer("dataset_id").notNull().unique(),
  charts: jsonb("charts").$type<Array<{
    id: string;
    type: string;
    title: string;
    titleAr: string;
    xKey?: string;
    yKey?: string;
    color?: string;
    w?: number;
    h?: number;
    x?: number;
    y?: number;
  }>>(),
  kpis: jsonb("kpis").$type<Array<{ label: string; labelAr: string; value: string; trend?: string; change?: string }>>(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type DlDashboardConfig = typeof dlDashboardConfigsTable.$inferSelect;
