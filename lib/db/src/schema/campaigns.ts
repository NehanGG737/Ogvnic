import { pgTable, text, serial, integer, numeric, timestamp, boolean } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const campaignsTable = pgTable("campaigns", {
  id: serial("id").primaryKey(),
  brandId: integer("brand_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description").notNull(),
  platform: text("platform").notNull(),
  niche: text("niche").notNull(),
  budget: numeric("budget", { precision: 12, scale: 2 }).notNull(),
  payoutPer1000Views: numeric("payout_per_1000_views", { precision: 10, scale: 2 }).notNull(),
  deadlineDays: integer("deadline_days").notNull(),
  status: text("status").notNull().default("pending"),
  contentType: text("content_type").notNull().default("ugc"),
  autoApprove: boolean("auto_approve").notNull().default(false),
  script: text("script"),
  contentGuidelines: text("content_guidelines"),
  requiredAssets: text("required_assets"),
  videoSourceLinks: text("video_source_links"),
  bannerUrl: text("banner_url"),
  totalSpent: numeric("total_spent", { precision: 12, scale: 2 }).notNull().default("0"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Campaign = typeof campaignsTable.$inferSelect;
