import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { usersTable } from "./users";
import { campaignsTable } from "./campaigns";
import { applicationsTable } from "./applications";

export const submissionsTable = pgTable("submissions", {
  id: serial("id").primaryKey(),
  campaignId: integer("campaign_id").notNull().references(() => campaignsTable.id, { onDelete: "cascade" }),
  creatorId: integer("creator_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  applicationId: integer("application_id").notNull().unique().references(() => applicationsTable.id, { onDelete: "cascade" }),
  // Legacy single-URL field kept nullable for backward compat
  videoUrl: text("video_url"),
  platform: text("platform").notNull(),
  // Per-platform URLs
  instagramUrl: text("instagram_url"),
  youtubeUrl: text("youtube_url"),
  // Per-platform current view counts (initial baseline is always 0 at submission)
  instagramViews: integer("instagram_views").notNull().default(0),
  youtubeViews: integer("youtube_views").notNull().default(0),
  // Kept for backward compat; equals instagramViews + youtubeViews
  initialViews: integer("initial_views").notNull().default(0),
  currentViews: integer("current_views").notNull().default(0),
  submittedAt: timestamp("submitted_at", { withTimezone: true }).notNull().defaultNow(),
  status: text("status").notNull().default("submitted"),
});

export type Submission = typeof submissionsTable.$inferSelect;
