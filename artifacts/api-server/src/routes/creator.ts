import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, creatorProfilesTable, usersTable } from "@workspace/db";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/creator/profile", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;

  const [profile] = await db
    .select()
    .from(creatorProfilesTable)
    .where(eq(creatorProfilesTable.userId, userId));

  if (!profile) {
    res.status(404).json({ error: "not_found", message: "Creator profile not found" });
    return;
  }

  let niches: string[] = [];
  try {
    niches = profile.niches ? JSON.parse(profile.niches) : [];
  } catch {
    niches = [];
  }

  res.json({
    id: profile.id,
    userId: profile.userId,
    fullName: profile.fullName ?? null,
    niche: profile.niche ?? null,
    niches,
    platform: profile.platform ?? null,
    experienceLevel: profile.experienceLevel ?? null,
    onboardingCompleted: profile.onboardingCompleted,
    upiId: profile.upiId ?? null,
    verificationStatus: profile.verificationStatus ?? "pending",
  });
});

router.post("/creator/onboarding", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;
  const { niches, platform, experienceLevel } = req.body;

  if (!niches || !Array.isArray(niches) || niches.length === 0) {
    res.status(400).json({ error: "validation_error", message: "Select at least one niche" });
    return;
  }

  if (niches.length > 3) {
    res.status(400).json({ error: "validation_error", message: "You can select at most 3 niches" });
    return;
  }

  if (!platform || !["youtube", "instagram", "both"].includes(platform)) {
    res.status(400).json({ error: "validation_error", message: "platform must be youtube, instagram, or both" });
    return;
  }

  if (!experienceLevel || !["beginner", "intermediate", "advanced"].includes(experienceLevel)) {
    res.status(400).json({ error: "validation_error", message: "experienceLevel must be beginner, intermediate, or advanced" });
    return;
  }

  const nichesJson = JSON.stringify(niches);
  const primaryNiche = niches[0] ?? null;

  const [existing] = await db
    .select()
    .from(creatorProfilesTable)
    .where(eq(creatorProfilesTable.userId, userId));

  let profile;

  if (existing) {
    [profile] = await db
      .update(creatorProfilesTable)
      .set({
        niches: nichesJson,
        niche: primaryNiche,
        platform,
        experienceLevel,
        onboardingCompleted: true,
      })
      .where(eq(creatorProfilesTable.userId, userId))
      .returning();
  } else {
    [profile] = await db
      .insert(creatorProfilesTable)
      .values({
        userId,
        niches: nichesJson,
        niche: primaryNiche,
        platform,
        experienceLevel,
        onboardingCompleted: true,
      })
      .returning();
  }

  let parsedNiches: string[] = [];
  try {
    parsedNiches = profile.niches ? JSON.parse(profile.niches) : [];
  } catch {
    parsedNiches = [];
  }

  res.json({
    id: profile.id,
    userId: profile.userId,
    fullName: profile.fullName ?? null,
    niche: profile.niche ?? null,
    niches: parsedNiches,
    platform: profile.platform ?? null,
    experienceLevel: profile.experienceLevel ?? null,
    onboardingCompleted: profile.onboardingCompleted,
  });
});

// PATCH /api/creator/upi-id — save or update creator's UPI ID
router.patch("/creator/upi-id", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;
  const { upiId } = req.body;

  if (!upiId || typeof upiId !== "string" || !upiId.trim()) {
    res.status(400).json({ error: "validation_error", message: "UPI ID is required" });
    return;
  }
  if (!upiId.trim().includes("@")) {
    res.status(400).json({ error: "validation_error", message: "Invalid UPI ID. Must contain '@' (e.g. name@upi)" });
    return;
  }

  const [existing] = await db.select().from(creatorProfilesTable).where(eq(creatorProfilesTable.userId, userId));
  if (!existing) {
    res.status(404).json({ error: "not_found", message: "Creator profile not found. Complete onboarding first." });
    return;
  }

  const [updated] = await db
    .update(creatorProfilesTable)
    .set({ upiId: upiId.trim() })
    .where(eq(creatorProfilesTable.userId, userId))
    .returning();

  res.json({ upiId: updated.upiId });
});

export default router;
