import { pgTable, text, serial, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const brandProfilesTable = pgTable("brand_profiles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }).unique(),
  companyName: text("company_name"),
  businessType: text("business_type"),
  industry: text("industry"),
  niche: text("niche"),
  website: text("website"),
  instagram: text("instagram"),
  linkedinUrl: text("linkedin_url"),
  founderName: text("founder_name"),
  phone: text("phone"),
  onboardingCompleted: text("onboarding_completed").notNull().default("false"),
  verificationStatus: text("verification_status").notNull().default("pending"),
  logoUrl: text("logo_url"),
  isVerified: boolean("is_verified").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertBrandProfileSchema = createInsertSchema(brandProfilesTable).omit({
  id: true,
  createdAt: true,
});
export type InsertBrandProfile = z.infer<typeof insertBrandProfileSchema>;
export type BrandProfile = typeof brandProfilesTable.$inferSelect;
