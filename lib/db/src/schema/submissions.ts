import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { usersTable } from "./users";
import { campaignsTable } from "./campaigns";
import { applicationsTable } from "./applications";

export const submissionsTable = pgTable("submissions", {
  id: serial("id").primaryKey(),
  campaignId: integer("campaign_id").notNull().references(() => campaignsTable.id, { onDelete: "cascade" }),
  creatorId: integer("creator_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  applicationId: integer("application_id").notNull().unique().references(() => applicationsTable.id, { onDelete: "cascade" }),
  videoUrl: text("video_url").notNull(),
  platform: text("platform").notNull(),
  submittedAt: timestamp("submitted_at", { withTimezone: true }).notNull().defaultNow(),
  initialViews: integer("initial_views").notNull().default(0),
  currentViews: integer("current_views").notNull().default(0),
  status: text("status").notNull().default("submitted"),
});

export type Submission = typeof submissionsTable.$inferSelect;
