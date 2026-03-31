import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const brandProfilesTable = pgTable("brand_profiles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }).unique(),
  businessType: text("business_type"),
  niche: text("niche"),
  website: text("website"),
  linkedinUrl: text("linkedin_url"),
  phone: text("phone"),
  verificationStatus: text("verification_status").notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertBrandProfileSchema = createInsertSchema(brandProfilesTable).omit({
  id: true,
  createdAt: true,
});
export type InsertBrandProfile = z.infer<typeof insertBrandProfileSchema>;
export type BrandProfile = typeof brandProfilesTable.$inferSelect;
