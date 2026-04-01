import { Router, type IRouter } from "express";
import { eq, and, desc, or, inArray, sql } from "drizzle-orm";
import {
  db,
  applicationsTable,
  campaignsTable,
  submissionsTable,
  walletsTable,
  transactionsTable,
  notificationsTable,
  usersTable,
} from "@workspace/db";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

type DbTx = Parameters<Parameters<typeof db.transaction>[0]>[0];

async function getOrCreateWallet(userId: number, tx: DbTx = db as unknown as DbTx) {
  const [wallet] = await tx.select().from(walletsTable).where(eq(walletsTable.userId, userId));
  if (wallet) return wallet;
  const [created] = await tx.insert(walletsTable).values({
    userId,
    balance: "0",
    pendingBalance: "0",
    totalEarned: "0",
  }).returning();
  return created;
}

// Strict URL validators
function isValidInstagramReelUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return u.hostname.includes("instagram.com") && u.pathname.includes("/reel/");
  } catch {
    return false;
  }
}

function isValidYouTubeShortsUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return (u.hostname.includes("youtube.com") || u.hostname.includes("youtu.be")) &&
      u.pathname.includes("/shorts/");
  } catch {
    return false;
  }
}

// POST /api/creator/applications/:id/submit
router.post("/creator/applications/:id/submit", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;
  const appId = parseInt(req.params.id, 10);
  if (isNaN(appId)) {
    res.status(400).json({ error: "validation_error", message: "Invalid application id" });
    return;
  }

  // Support both old (videoUrl) and new (instagramUrl/youtubeUrl) formats
  const rawVideoUrl = typeof req.body.videoUrl === "string" ? req.body.videoUrl.trim() : "";
  let igUrl = typeof req.body.instagramUrl === "string" ? req.body.instagramUrl.trim() : "";
  let ytUrl = typeof req.body.youtubeUrl === "string" ? req.body.youtubeUrl.trim() : "";

  // Legacy: if only videoUrl provided, route it to the right platform
  if (!igUrl && !ytUrl && rawVideoUrl) {
    if (rawVideoUrl.includes("instagram.com")) {
      igUrl = rawVideoUrl;
    } else if (rawVideoUrl.includes("youtube.com") || rawVideoUrl.includes("youtu.be")) {
      ytUrl = rawVideoUrl;
    }
  }

  // At least one must be provided
  if (!igUrl && !ytUrl) {
    res.status(400).json({ error: "validation_error", message: "Provide at least one URL (Instagram Reel or YouTube Shorts)" });
    return;
  }

  // Strict per-platform URL validation
  if (igUrl && !isValidInstagramReelUrl(igUrl)) {
    res.status(400).json({ error: "validation_error", message: "Enter a valid Instagram Reel URL (must contain instagram.com/reel/)" });
    return;
  }
  if (ytUrl && !isValidYouTubeShortsUrl(ytUrl)) {
    res.status(400).json({ error: "validation_error", message: "Enter a valid YouTube Shorts URL (must contain youtube.com/shorts/)" });
    return;
  }

  // Fetch application + campaign
  const [row] = await db
    .select({ app: applicationsTable, campaign: campaignsTable })
    .from(applicationsTable)
    .innerJoin(campaignsTable, eq(applicationsTable.campaignId, campaignsTable.id))
    .where(and(eq(applicationsTable.id, appId), eq(applicationsTable.creatorId, userId)));

  if (!row) {
    res.status(404).json({ error: "not_found", message: "Application not found" });
    return;
  }
  if (row.app.status !== "approved") {
    res.status(403).json({ error: "forbidden", message: "Application must be approved before submitting content" });
    return;
  }

  // Platform-URL compatibility check
  const campaignPlatform = row.campaign.platform;
  if (campaignPlatform === "youtube" && !ytUrl) {
    res.status(400).json({ error: "validation_error", message: "This campaign requires a YouTube Shorts URL" });
    return;
  }
  if (campaignPlatform === "instagram" && !igUrl) {
    res.status(400).json({ error: "validation_error", message: "This campaign requires an Instagram Reel URL" });
    return;
  }

  // Duplicate URL check — prevent same URL from being submitted twice globally
  const urlConditions = [];
  if (igUrl) urlConditions.push(eq(submissionsTable.instagramUrl, igUrl));
  if (ytUrl) urlConditions.push(eq(submissionsTable.youtubeUrl, ytUrl));
  if (igUrl) urlConditions.push(eq(submissionsTable.videoUrl, igUrl));
  if (ytUrl) urlConditions.push(eq(submissionsTable.videoUrl, ytUrl));

  if (urlConditions.length > 0) {
    const [dupCheck] = await db
      .select({ id: submissionsTable.id })
      .from(submissionsTable)
      .where(or(...urlConditions));
    if (dupCheck) {
      res.status(409).json({ error: "duplicate_url", message: "This video URL has already been submitted. Please submit a different video." });
      return;
    }
  }

  // Derive stored platform from what was actually provided
  const submittedPlatform = igUrl && ytUrl ? "both" : igUrl ? "instagram" : "youtube";

  const [submission] = await db
    .insert(submissionsTable)
    .values({
      campaignId: row.app.campaignId,
      creatorId: userId,
      applicationId: appId,
      platform: submittedPlatform,
      instagramUrl: igUrl || null,
      youtubeUrl: ytUrl || null,
      videoUrl: igUrl || ytUrl, // legacy compat
      status: "submitted",
    })
    .returning();

  // Notify creator: content submitted
  await db.insert(notificationsTable).values({
    userId,
    type: "submission",
    title: "Content Submitted",
    message: `Your content for "${row.campaign.title}" has been submitted. Views will be verified within 12–24 hours.`,
  });

  // Notify brand: creator submitted content
  await db.insert(notificationsTable).values({
    userId: row.campaign.brandId,
    type: "content_submitted",
    title: "New Content Submission",
    message: `A creator submitted content for your campaign "${row.campaign.title}". Review it in your dashboard.`,
  });

  res.status(201).json(formatSubmission(submission, row.campaign.payoutPer1000Views));
});

// GET /api/creator/submissions
router.get("/creator/submissions", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;

  const rows = await db
    .select({
      sub: submissionsTable,
      campaign: campaignsTable,
      brandName: usersTable.name,
    })
    .from(submissionsTable)
    .innerJoin(campaignsTable, eq(submissionsTable.campaignId, campaignsTable.id))
    .innerJoin(usersTable, eq(campaignsTable.brandId, usersTable.id))
    .where(eq(submissionsTable.creatorId, userId))
    .orderBy(desc(submissionsTable.submittedAt));

  res.json(rows.map(({ sub, campaign, brandName }) => ({
    ...formatSubmission(sub, campaign.payoutPer1000Views),
    campaign: {
      id: campaign.id,
      title: campaign.title,
      brandName,
      payoutPer1000Views: Number(campaign.payoutPer1000Views),
    },
  })));
});

// POST /api/admin/submissions/:id/update-views — manual update (admin)
router.post("/admin/submissions/:id/update-views", requireAuth, async (req, res): Promise<void> => {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.user!.userId));
  if (!user || user.role !== "admin") {
    res.status(403).json({ error: "forbidden", message: "Admin only" });
    return;
  }

  const subId = parseInt(req.params.id, 10);
  const { instagramViews, youtubeViews, currentViews } = req.body;

  if (isNaN(subId)) {
    res.status(400).json({ error: "validation_error", message: "Invalid submission id" });
    return;
  }

  const [row] = await db
    .select({ sub: submissionsTable, campaign: campaignsTable })
    .from(submissionsTable)
    .innerJoin(campaignsTable, eq(submissionsTable.campaignId, campaignsTable.id))
    .where(eq(submissionsTable.id, subId));

  if (!row) {
    res.status(404).json({ error: "not_found", message: "Submission not found" });
    return;
  }

  // Support both new per-platform fields and legacy currentViews
  const newIgViews = typeof instagramViews === "number" ? instagramViews : row.sub.instagramViews;
  const newYtViews = typeof youtubeViews === "number" ? youtubeViews : row.sub.youtubeViews;
  const newTotal = typeof currentViews === "number" ? currentViews : newIgViews + newYtViews;

  const updated = await applyViewUpdate(row.sub, row.campaign, newIgViews, newYtViews, newTotal);
  res.json(updated);
});

// GET /api/admin/submissions — list all submissions for view management
router.get("/admin/submissions", requireAuth, async (req, res): Promise<void> => {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.user!.userId));
  if (!user || user.role !== "admin") {
    res.status(403).json({ error: "forbidden", message: "Admin only" });
    return;
  }

  const creatorAlias = usersTable;

  const rows = await db
    .select({
      sub: submissionsTable,
      campaign: campaignsTable,
      creatorName: usersTable.name,
    })
    .from(submissionsTable)
    .innerJoin(campaignsTable, eq(submissionsTable.campaignId, campaignsTable.id))
    .innerJoin(creatorAlias, eq(submissionsTable.creatorId, creatorAlias.id))
    .orderBy(desc(submissionsTable.submittedAt));

  res.json(rows.map(({ sub, campaign, creatorName }) => ({
    ...formatSubmission(sub, campaign.payoutPer1000Views),
    creatorName,
    campaignTitle: campaign.title,
    payoutPer1000Views: Number(campaign.payoutPer1000Views),
  })));
});

// ─── helpers ──────────────────────────────────────────────────────────────────

function formatSubmission(sub: typeof submissionsTable.$inferSelect, payoutPer1000Views: unknown) {
  const totalViews = sub.instagramViews + sub.youtubeViews;
  const earnings = Math.round((totalViews / 1000) * Number(payoutPer1000Views) * 100) / 100;
  return {
    id: sub.id,
    campaignId: sub.campaignId,
    applicationId: sub.applicationId,
    instagramUrl: sub.instagramUrl,
    youtubeUrl: sub.youtubeUrl,
    videoUrl: sub.videoUrl, // legacy
    platform: sub.platform,
    submittedAt: sub.submittedAt,
    instagramViews: sub.instagramViews,
    youtubeViews: sub.youtubeViews,
    totalViews,
    // legacy compat aliases
    initialViews: sub.initialViews,
    currentViews: totalViews,
    viewsGained: totalViews,
    earnings,
    status: sub.status,
  };
}

async function applyViewUpdate(
  sub: typeof submissionsTable.$inferSelect,
  campaign: typeof campaignsTable.$inferSelect,
  newIgViews: number,
  newYtViews: number,
  newTotal: number,
) {
  const oldTotal = sub.instagramViews + sub.youtubeViews;
  const oldEarnings = (oldTotal / 1000) * Number(campaign.payoutPer1000Views);
  const newEarnings = (newTotal / 1000) * Number(campaign.payoutPer1000Views);
  const earningsDelta = Math.round((newEarnings - oldEarnings) * 100) / 100;

  const updated = await db.transaction(async (tx) => {
    const [upd] = await tx
      .update(submissionsTable)
      .set({
        instagramViews: newIgViews,
        youtubeViews: newYtViews,
        currentViews: newTotal,
        status: "tracking",
      })
      .where(eq(submissionsTable.id, sub.id))
      .returning();

    if (earningsDelta > 0) {
      const wallet = await getOrCreateWallet(sub.creatorId, tx);
      await tx.update(walletsTable).set({
        balance: String(Math.round((Number(wallet.balance) + earningsDelta) * 100) / 100),
        totalEarned: String(Math.round((Number(wallet.totalEarned) + earningsDelta) * 100) / 100),
        updatedAt: new Date(),
      }).where(eq(walletsTable.userId, sub.creatorId));

      await tx.insert(transactionsTable).values({
        userId: sub.creatorId,
        amount: String(earningsDelta),
        type: "earning",
        status: "completed",
        description: `Views earnings for campaign "${campaign.title}"`,
        submissionId: sub.id,
      });

      await tx.insert(notificationsTable).values({
        userId: sub.creatorId,
        type: "earning",
        title: "Earnings Updated",
        message: `You earned ₹${earningsDelta} for your submission in "${campaign.title}".`,
      });
    }

    // Notify creator: content is being tracked (fires regardless of earnings delta)
    await tx.insert(notificationsTable).values({
      userId: sub.creatorId,
      type: "content_approved",
      title: "Content Approved",
      message: `Your content for "${campaign.title}" has been approved and views are being tracked.`,
    });

    // Recalculate and persist totalSpent on the campaign row from all approved submissions
    const [spentResult] = await tx
      .select({
        totalViews: sql<number>`coalesce(sum(${submissionsTable.instagramViews} + ${submissionsTable.youtubeViews}), 0)`,
      })
      .from(submissionsTable)
      .innerJoin(applicationsTable, eq(submissionsTable.applicationId, applicationsTable.id))
      .where(and(
        eq(submissionsTable.campaignId, campaign.id),
        eq(applicationsTable.status, "approved"),
      ));

    const newTotalSpent = spentResult
      ? Math.round((Number(spentResult.totalViews) / 1000) * Number(campaign.payoutPer1000Views) * 100) / 100
      : 0;

    await tx
      .update(campaignsTable)
      .set({ totalSpent: String(newTotalSpent) })
      .where(eq(campaignsTable.id, campaign.id));

    // Check if campaign budget is exhausted → notify brand: campaign completed
    const budget = Number(campaign.budget);
    const wasBelowBudget = Number(campaign.totalSpent ?? 0) < budget;
    const isNowAtOrOverBudget = newTotalSpent >= budget;
    if (wasBelowBudget && isNowAtOrOverBudget) {
      await tx.insert(notificationsTable).values({
        userId: campaign.brandId,
        type: "campaign_completed",
        title: "Campaign Budget Reached",
        message: `Your campaign "${campaign.title}" has reached its budget. Total spent: ₹${newTotalSpent}.`,
      });
    }

    return upd;
  });

  return {
    id: updated.id,
    instagramViews: updated.instagramViews,
    youtubeViews: updated.youtubeViews,
    totalViews: updated.instagramViews + updated.youtubeViews,
    currentViews: updated.instagramViews + updated.youtubeViews,
    status: updated.status,
    earningsDelta,
  };
}

export default router;
