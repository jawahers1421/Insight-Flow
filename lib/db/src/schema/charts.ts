import { pgTable, serial, text, integer, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const chartsTable = pgTable("charts", {
  id: serial("id").primaryKey(),
  dashboardId: integer("dashboard_id").notNull(),
  title: text("title").notNull(),
  titleAr: text("title_ar"),
  type: text("type").notNull().default("bar"),
  xColumn: text("x_column"),
  yColumn: text("y_column"),
  config: jsonb("config").$type<Record<string, unknown>>(),
  position: integer("position").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertChartSchema = createInsertSchema(chartsTable).omit({ id: true, createdAt: true });
export type InsertChart = z.infer<typeof insertChartSchema>;
export type Chart = typeof chartsTable.$inferSelect;
