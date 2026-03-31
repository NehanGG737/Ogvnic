import { Router, type IRouter } from "express";
import { eq, and, desc } from "drizzle-orm";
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

// POST /api/creator/applications/:id/submit
router.post("/creator/applications/:id/submit", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;
  const appId = parseInt(req.params.id, 10);
  if (isNaN(appId)) {
    res.status(400).json({ error: "validation_error", message: "Invalid application id" });
    return;
  }

  const { videoUrl } = req.body;
  if (!videoUrl || typeof videoUrl !== "string" || !videoUrl.trim()) {
    res.status(400).json({ error: "validation_error", message: "Video URL is required" });
    return;
  }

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

  const platform = row.campaign.platform;
  const url = videoUrl.trim().toLowerCase();
  const isYouTube = url.includes("youtube.com") || url.includes("youtu.be");
  const isInstagram = url.includes("instagram.com");
  if (platform === "youtube" && !isYouTube) {
    res.status(400).json({ error: "validation_error", message: "YouTube URL must include youtube.com or youtu.be" });
    return;
  }
  if (platform === "instagram" && !isInstagram) {
    res.status(400).json({ error: "validation_error", message: "Instagram URL must include instagram.com" });
    return;
  }
  if (platform === "both" && !isYouTube && !isInstagram) {
    res.status(400).json({ error: "validation_error", message: "URL must be a YouTube (youtube.com/youtu.be) or Instagram (instagram.com) link" });
    return;
  }

  const [existing] = await db
    .select()
    .from(submissionsTable)
    .where(eq(submissionsTable.applicationId, appId));
  if (existing) {
    res.status(409).json({ error: "conflict", message: "Content already submitted for this campaign" });
    return;
  }

  const [submission] = await db
    .insert(submissionsTable)
    .values({
      campaignId: row.app.campaignId,
      creatorId: userId,
      applicationId: appId,
      videoUrl: videoUrl.trim(),
      platform,
      status: "submitted",
    })
    .returning();

  await db.insert(notificationsTable).values({
    userId,
    type: "submission",
    message: `Your content for "${row.campaign.title}" has been submitted for tracking.`,
  });

  res.status(201).json({
    id: submission.id,
    campaignId: submission.campaignId,
    creatorId: submission.creatorId,
    applicationId: submission.applicationId,
    videoUrl: submission.videoUrl,
    platform: submission.platform,
    submittedAt: submission.submittedAt,
    initialViews: submission.initialViews,
    currentViews: submission.currentViews,
    viewsEarned: 0,
    earnings: 0,
    status: submission.status,
  });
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

  res.json(rows.map(({ sub, campaign, brandName }) => {
    const viewsEarned = Math.max(0, sub.currentViews - sub.initialViews);
    const earnings = Math.round((viewsEarned / 1000) * Number(campaign.payoutPer1000Views) * 100) / 100;
    return {
      id: sub.id,
      campaignId: sub.campaignId,
      applicationId: sub.applicationId,
      videoUrl: sub.videoUrl,
      platform: sub.platform,
      submittedAt: sub.submittedAt,
      initialViews: sub.initialViews,
      currentViews: sub.currentViews,
      viewsEarned,
      earnings,
      status: sub.status,
      campaign: {
        id: campaign.id,
        title: campaign.title,
        brandName,
        payoutPer1000Views: Number(campaign.payoutPer1000Views),
      },
    };
  }));
});

// POST /api/admin/submissions/:id/update-views — admin: update view count and credit wallet
router.post("/admin/submissions/:id/update-views", requireAuth, async (req, res): Promise<void> => {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.user!.userId));
  if (!user || user.role !== "admin") {
    res.status(403).json({ error: "forbidden", message: "Admin only" });
    return;
  }

  const subId = parseInt(req.params.id, 10);
  const { currentViews } = req.body;
  if (isNaN(subId) || typeof currentViews !== "number" || currentViews < 0) {
    res.status(400).json({ error: "validation_error", message: "currentViews must be a non-negative number" });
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

  const oldViewsEarned = Math.max(0, row.sub.currentViews - row.sub.initialViews);
  const newViewsEarned = Math.max(0, currentViews - row.sub.initialViews);
  const oldEarnings = (oldViewsEarned / 1000) * Number(row.campaign.payoutPer1000Views);
  const newEarnings = (newViewsEarned / 1000) * Number(row.campaign.payoutPer1000Views);
  const earningsDelta = Math.round((newEarnings - oldEarnings) * 100) / 100;

  const updated = await db.transaction(async (tx) => {
    const [upd] = await tx
      .update(submissionsTable)
      .set({ currentViews, status: "tracking" })
      .where(eq(submissionsTable.id, subId))
      .returning();

    if (earningsDelta > 0) {
      const wallet = await getOrCreateWallet(row.sub.creatorId, tx);
      await tx.update(walletsTable).set({
        balance: String(Math.round((Number(wallet.balance) + earningsDelta) * 100) / 100),
        totalEarned: String(Math.round((Number(wallet.totalEarned) + earningsDelta) * 100) / 100),
        updatedAt: new Date(),
      }).where(eq(walletsTable.userId, row.sub.creatorId));

      await tx.insert(transactionsTable).values({
        userId: row.sub.creatorId,
        amount: String(earningsDelta),
        type: "earning",
        status: "completed",
        description: `Views earnings for campaign "${row.campaign.title}"`,
        submissionId: subId,
      });

      await tx.insert(notificationsTable).values({
        userId: row.sub.creatorId,
        type: "earning",
        message: `You earned ₹${earningsDelta} for your submission in "${row.campaign.title}".`,
      });
    }

    return upd;
  });

  res.json({
    id: updated.id,
    currentViews: updated.currentViews,
    status: updated.status,
    earningsDelta,
  });
});

export default router;
