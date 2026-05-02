import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const datapathProgressTable = pgTable("datapath_progress", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id").notNull().unique(),
  xp: integer("xp").notNull().default(0),
  level: integer("level").notNull().default(1),
  streak: integer("streak").notNull().default(0),
  lastVisit: text("last_visit").notNull().default(""),
  badges: text("badges").array().notNull().default([]),
  completedChallenges: text("completed_challenges").array().notNull().default([]),
  completedLessons: text("completed_lessons").array().notNull().default([]),
  chosenPath: text("chosen_path"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertDatapathProgressSchema = createInsertSchema(datapathProgressTable).omit({
  id: true,
  updatedAt: true,
});
export type InsertDatapathProgress = z.infer<typeof insertDatapathProgressSchema>;
export type DatapathProgress = typeof datapathProgressTable.$inferSelect;
