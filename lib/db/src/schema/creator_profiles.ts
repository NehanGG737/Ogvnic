import { pgTable, text, serial, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const creatorProfilesTable = pgTable("creator_profiles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }).unique(),
  niche: text("niche"),
  niches: text("niches"),
  fullName: text("full_name"),
  platform: text("platform"),
  experienceLevel: text("experience_level"),
  onboardingCompleted: boolean("onboarding_completed").notNull().default(false),
  upiId: text("upi_id"),
  creatorStatus: text("creator_status").notNull().default("active"),
  verificationStatus: text("verification_status").notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertCreatorProfileSchema = createInsertSchema(creatorProfilesTable).omit({
  id: true,
  createdAt: true,
});
export type InsertCreatorProfile = z.infer<typeof insertCreatorProfileSchema>;
export type CreatorProfile = typeof creatorProfilesTable.$inferSelect;
