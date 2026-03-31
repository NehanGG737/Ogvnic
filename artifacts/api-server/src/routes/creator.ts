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

  res.json({
    id: profile.id,
    userId: profile.userId,
    fullName: profile.fullName ?? null,
    niche: profile.niche ?? null,
    platform: profile.platform ?? null,
    experienceLevel: profile.experienceLevel ?? null,
    onboardingCompleted: profile.onboardingCompleted,
  });
});

router.post("/creator/onboarding", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;
  const { fullName, niche, platform, experienceLevel, customNiche } = req.body;

  if (!fullName || !niche || !platform || !experienceLevel) {
    res.status(400).json({ error: "validation_error", message: "fullName, niche, platform, and experienceLevel are required" });
    return;
  }

  if (!["youtube", "instagram", "both"].includes(platform)) {
    res.status(400).json({ error: "validation_error", message: "platform must be youtube, instagram, or both" });
    return;
  }

  if (!["beginner", "intermediate", "advanced"].includes(experienceLevel)) {
    res.status(400).json({ error: "validation_error", message: "experienceLevel must be beginner, intermediate, or advanced" });
    return;
  }

  const resolvedNiche = niche === "other" ? (customNiche ?? niche) : niche;

  const [existing] = await db
    .select()
    .from(creatorProfilesTable)
    .where(eq(creatorProfilesTable.userId, userId));

  let profile;

  if (existing) {
    [profile] = await db
      .update(creatorProfilesTable)
      .set({
        fullName,
        niche: resolvedNiche,
        platform,
        experienceLevel,
        onboardingCompleted: true,
      })
      .where(eq(creatorProfilesTable.userId, userId))
      .returning();

    await db
      .update(usersTable)
      .set({ name: fullName })
      .where(eq(usersTable.id, userId));
  } else {
    [profile] = await db
      .insert(creatorProfilesTable)
      .values({
        userId,
        fullName,
        niche: resolvedNiche,
        platform,
        experienceLevel,
        onboardingCompleted: true,
      })
      .returning();
  }

  res.json({
    id: profile.id,
    userId: profile.userId,
    fullName: profile.fullName ?? null,
    niche: profile.niche ?? null,
    platform: profile.platform ?? null,
    experienceLevel: profile.experienceLevel ?? null,
    onboardingCompleted: profile.onboardingCompleted,
  });
});

export default router;
