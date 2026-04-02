import { Router, type IRouter } from "express";
import { eq, and, desc, count, sql, inArray, ne, notInArray } from "drizzle-orm";
import {
  db,
  campaignsTable,
  applicationsTable,
  usersTable,
  creatorProfilesTable,
  socialAccountsTable,
  submissionsTable,
  brandProfilesTable,
  notificationsTable,
} from "@workspace/db";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

function formatCampaign(
  campaign: typeof campaignsTable.$inferSelect,
  brandName: string,
  brandLogoUrl: string | null = null,
  brandVerified = false,
  applicationCount = 0,
  applicationStatus: string | null = null,
  applicationId: number | null = null,
  totalSpent = 0,
) {
  return {
    id: campaign.id,
    brandId: campaign.brandId,
    brandName,
    brandLogoUrl,
    brandVerified,
    title: campaign.title,
    description: campaign.description,
    platform: campaign.platform,
    niche: campaign.niche,
    budget: Number(campaign.budget),
    payoutPer1000Views: Number(campaign.payoutPer1000Views),
    deadlineDays: campaign.deadlineDays,
    status: campaign.status,
    contentType: (campaign.contentType ?? "ugc") as "ugc" | "clipping",
    autoApprove: campaign.autoApprove ?? false,
    script: campaign.script ?? null,
    contentGuidelines: campaign.contentGuidelines ?? null,
    requiredAssets: campaign.requiredAssets ?? null,
    videoSourceLinks: campaign.videoSourceLinks ?? null,
    bannerUrl: campaign.bannerUrl ?? null,
    createdAt: campaign.createdAt,
    applicationCount,
    hasApplied: applicationStatus !== null,
    applicationStatus,
    applicationId,
    totalSpent,
  };
}

// GET /api/campaigns — discover (paginated, active only, optional contentType filter)
router.get("/campaigns", requireAuth, async (req, res): Promise<void> => {
  const page = Math.max(1, parseInt(String(req.query.page ?? "1"), 10));
  const limit = Math.min(20, Math.max(1, parseInt(String(req.query.limit ?? "8"), 10)));
  const offset = (page - 1) * limit;
  const userId = req.user!.userId;
  const contentTypeFilter = req.query.contentType as string | undefined;

  // Find campaigns the creator has been rejected from — exclude these from query
  const rejectedApps = await db
    .select({ campaignId: applicationsTable.campaignId })
    .from(applicationsTable)
    .where(and(
      eq(applicationsTable.creatorId, userId),
      eq(applicationsTable.status, "rejected"),
    ));
  const rejectedCampaignIds = rejectedApps.map(r => r.campaignId);

  // Build where clause excluding rejected campaigns
  const baseConditions = [eq(campaignsTable.status, "active")];
  if (contentTypeFilter && ["ugc", "clipping"].includes(contentTypeFilter)) {
    baseConditions.push(eq(campaignsTable.contentType, contentTypeFilter));
  }

  // Count query (excludes rejected campaigns in SQL)
  const countQuery = db
    .select({ total: count() })
    .from(campaignsTable);
  if (rejectedCampaignIds.length > 0) {
    const [{ total }] = await countQuery.where(and(...baseConditions, notInArray(campaignsTable.id, rejectedCampaignIds)));
    var totalCount = total;
  } else {
    const [{ total }] = await countQuery.where(and(...baseConditions));
    var totalCount = total;
  }

  // Main query (also excludes rejected campaigns in SQL)
  const mainQuery = db
    .select({
      campaign: campaignsTable,
      brandName: usersTable.name,
      brandLogoUrl: brandProfilesTable.logoUrl,
      brandVerified: brandProfilesTable.isVerified,
    })
    .from(campaignsTable)
    .innerJoin(usersTable, eq(campaignsTable.brandId, usersTable.id))
    .leftJoin(brandProfilesTable, eq(brandProfilesTable.userId, campaignsTable.brandId));

  let campaigns;
  if (rejectedCampaignIds.length > 0) {
    campaigns = await mainQuery
      .where(and(...baseConditions, notInArray(campaignsTable.id, rejectedCampaignIds)))
      .orderBy(desc(campaignsTable.createdAt))
      .limit(limit)
      .offset(offset);
  } else {
    campaigns = await mainQuery
      .where(and(...baseConditions))
      .orderBy(desc(campaignsTable.createdAt))
      .limit(limit)
      .offset(offset);
  }

  const campaignIds = campaigns.map(r => r.campaign.id);

  const countMap = new Map<number, number>();
  const appMap = new Map<number, { status: string; id: number }>();

  if (campaignIds.length > 0) {
    const [counts, applied] = await Promise.all([
      db
        .select({ campaignId: applicationsTable.campaignId, cnt: count() })
        .from(applicationsTable)
        .where(inArray(applicationsTable.campaignId, campaignIds))
        .groupBy(applicationsTable.campaignId),
      db
        .select({ campaignId: applicationsTable.campaignId, status: applicationsTable.status, id: applicationsTable.id })
        .from(applicationsTable)
        .where(and(
          eq(applicationsTable.creatorId, userId),
          inArray(applicationsTable.campaignId, campaignIds),
        )),
    ]);
    for (const c of counts) countMap.set(c.campaignId, Number(c.cnt));
    for (const a of applied) appMap.set(a.campaignId, { status: a.status, id: a.id });
  }

  res.json({
    campaigns: campaigns.map(r => {
      const app = appMap.get(r.campaign.id);
      return formatCampaign(
        r.campaign,
        r.brandName,
        r.brandLogoUrl ?? null,
        r.brandVerified ?? false,
        countMap.get(r.campaign.id) ?? 0,
        app?.status ?? null,
        app?.id ?? null,
        // Use persisted totalSpent from campaign row (updated by admin view-update)
        Number(r.campaign.totalSpent ?? 0),
      );
    }),
    total: totalCount,
    page,
    limit,
  });
});

// GET /api/campaign/:id — single campaign detail for creator
router.get("/campaign/:id", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;
  const campaignId = parseInt(req.params.id, 10);
  if (isNaN(campaignId)) {
    res.status(400).json({ error: "validation_error", message: "Invalid campaign id" });
    return;
  }

  const [row] = await db
    .select({
      campaign: campaignsTable,
      brandName: usersTable.name,
      brandLogoUrl: brandProfilesTable.logoUrl,
      brandVerified: brandProfilesTable.isVerified,
    })
    .from(campaignsTable)
    .innerJoin(usersTable, eq(campaignsTable.brandId, usersTable.id))
    .leftJoin(brandProfilesTable, eq(brandProfilesTable.userId, campaignsTable.brandId))
    .where(and(eq(campaignsTable.id, campaignId), eq(campaignsTable.status, "active")));

  if (!row) {
    res.status(404).json({ error: "not_found", message: "Campaign not found" });
    return;
  }

  const [application] = await db
    .select()
    .from(applicationsTable)
    .where(and(eq(applicationsTable.campaignId, campaignId), eq(applicationsTable.creatorId, userId)));

  // Calculate totalSpent from approved submissions only
  const spentRows = await db
    .select({
      totalViews: sql<number>`coalesce(sum(${submissionsTable.instagramViews} + ${submissionsTable.youtubeViews}), 0)`,
    })
    .from(submissionsTable)
    .innerJoin(applicationsTable, eq(submissionsTable.applicationId, applicationsTable.id))
    .where(and(
      eq(submissionsTable.campaignId, campaignId),
      eq(applicationsTable.status, "approved"),
    ));
  const totalSpent = spentRows[0]?.totalViews
    ? Math.round((Number(spentRows[0].totalViews) / 1000) * Number(row.campaign.payoutPer1000Views) * 100) / 100
    : Number(row.campaign.totalSpent ?? 0);

  let submission = null;
  if (application?.status === "approved") {
    const [sub] = await db
      .select()
      .from(submissionsTable)
      .where(eq(submissionsTable.applicationId, application.id));
    if (sub) {
      const totalViews = sub.instagramViews + sub.youtubeViews;
      const earnings = Math.round((totalViews / 1000) * Number(row.campaign.payoutPer1000Views) * 100) / 100;
      submission = {
        id: sub.id,
        instagramUrl: sub.instagramUrl,
        youtubeUrl: sub.youtubeUrl,
        videoUrl: sub.videoUrl,
        platform: sub.platform,
        instagramViews: sub.instagramViews,
        youtubeViews: sub.youtubeViews,
        totalViews,
        initialViews: sub.initialViews,
        currentViews: totalViews,
        viewsGained: totalViews,
        earnings,
        status: sub.status,
        submittedAt: sub.submittedAt,
      };
    }
  }

  res.json({
    ...formatCampaign(row.campaign, row.brandName, row.brandLogoUrl ?? null, row.brandVerified ?? false, 0, application?.status ?? null, application?.id ?? null, totalSpent),
    application: application ? {
      id: application.id,
      status: application.status,
      rejectionReason: application.rejectionReason ?? null,
      createdAt: application.createdAt,
    } : null,
    submission,
  });
});

// POST /api/campaigns/:id/apply
router.post("/campaigns/:id/apply", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;
  const campaignId = parseInt(req.params.id, 10);
  if (isNaN(campaignId)) {
    res.status(400).json({ error: "validation_error", message: "Invalid campaign id" });
    return;
  }

  // Check creator status — restricted creators cannot apply
  const [creatorProfile] = await db
    .select({ creatorStatus: creatorProfilesTable.creatorStatus })
    .from(creatorProfilesTable)
    .where(eq(creatorProfilesTable.userId, userId));

  if (creatorProfile?.creatorStatus === "restricted") {
    res.status(403).json({ error: "restricted", message: "Your account is restricted. You cannot apply to campaigns." });
    return;
  }

  // Check campaign exists and is active
  const [campaign] = await db
    .select()
    .from(campaignsTable)
    .where(and(eq(campaignsTable.id, campaignId), eq(campaignsTable.status, "active")));
  if (!campaign) {
    res.status(404).json({ error: "not_found", message: "Campaign not found or not active" });
    return;
  }

  // Check no duplicate application
  const [existing] = await db
    .select()
    .from(applicationsTable)
    .where(and(eq(applicationsTable.campaignId, campaignId), eq(applicationsTable.creatorId, userId)));
  if (existing) {
    res.status(409).json({ error: "conflict", message: "You have already applied to this campaign" });
    return;
  }

  // Get creator name for notification
  const [creator] = await db.select().from(usersTable).where(eq(usersTable.id, userId));

  // Auto-approve if campaign has that setting enabled
  const autoApproved = campaign.autoApprove === true;
  const applicationStatus = autoApproved ? "approved" : "applied";

  const [application] = await db
    .insert(applicationsTable)
    .values({ campaignId, creatorId: userId, status: applicationStatus })
    .returning();

  if (autoApproved) {
    // Notify creator they were auto-approved
    await db.insert(notificationsTable).values({
      userId,
      type: "application_approved",
      title: "Application Approved",
      message: `You've been automatically approved for "${campaign.title}". Submit your content to start earning!`,
    });
  } else {
    // Notify brand: a creator applied
    await db.insert(notificationsTable).values({
      userId: campaign.brandId,
      type: "creator_applied",
      title: "New Application",
      message: `${creator?.name ?? "A creator"} applied to your campaign "${campaign.title}".`,
    });
  }

  res.status(201).json({
    id: application.id,
    campaignId: application.campaignId,
    creatorId: application.creatorId,
    status: application.status,
    autoApproved,
    rejectionReason: application.rejectionReason ?? null,
    createdAt: application.createdAt,
  });
});

// GET /api/brand/campaigns
router.get("/brand/campaigns", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;

  const [brand] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  const brandName = brand?.name ?? "Unknown";

  const campaigns = await db
    .select()
    .from(campaignsTable)
    .where(eq(campaignsTable.brandId, userId))
    .orderBy(desc(campaignsTable.createdAt));

  // Get application counts
  const counts: Record<number, number> = {};
  if (campaigns.length > 0) {
    const ids = campaigns.map(c => c.id);
    const rows = await db
      .select({ campaignId: applicationsTable.campaignId, cnt: count() })
      .from(applicationsTable)
      .where(inArray(applicationsTable.campaignId, ids))
      .groupBy(applicationsTable.campaignId);
    for (const r of rows) counts[r.campaignId] = Number(r.cnt);
  }

  res.json(campaigns.map(c => formatCampaign(c, brandName, null, false, counts[c.id] ?? 0)));
});

// Niche-based max payout limits (₹ per 1K views)
const NICHE_MAX_PAYOUT: Record<string, number> = {
  tech: 50, finance: 50, ai: 50, business: 50, crypto: 50,
  fitness: 40, education: 40, gaming: 40,
  entertainment: 30, lifestyle: 30, other: 30,
};
const MIN_PAYOUT = 20;

function getNicheMaxPayout(niche: string): number {
  return NICHE_MAX_PAYOUT[niche?.toLowerCase()] ?? 30;
}

// POST /api/brand/campaigns
router.post("/brand/campaigns", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;
  const { title, description, platform, niche, budget, payoutPer1000Views, deadlineDays, contentType, script, contentGuidelines, requiredAssets, videoSourceLinks } = req.body;

  if (!title || !description || !platform || !niche || !budget || !payoutPer1000Views || !deadlineDays) {
    res.status(400).json({ error: "validation_error", message: "All fields are required" });
    return;
  }
  if (!["youtube", "instagram", "both"].includes(platform)) {
    res.status(400).json({ error: "validation_error", message: "Invalid platform" });
    return;
  }
  if (contentType && !["ugc", "clipping"].includes(contentType)) {
    res.status(400).json({ error: "validation_error", message: "contentType must be 'ugc' or 'clipping'" });
    return;
  }
  if (![7, 15, 30].includes(Number(deadlineDays))) {
    res.status(400).json({ error: "validation_error", message: "deadlineDays must be 7, 15, or 30" });
    return;
  }
  const payoutNum = Number(payoutPer1000Views);
  if (payoutNum < MIN_PAYOUT) {
    res.status(400).json({ error: "validation_error", message: `Minimum payout is ₹${MIN_PAYOUT} per 1K views` });
    return;
  }
  const nicheMax = getNicheMaxPayout(niche);
  if (payoutNum > nicheMax) {
    res.status(400).json({ error: "validation_error", message: `Payout exceeds allowed limit for ${niche} niche. Maximum is ₹${nicheMax}/1K views.` });
    return;
  }
  if (Number(budget) <= 0) {
    res.status(400).json({ error: "validation_error", message: "Budget must be greater than 0" });
    return;
  }

  const [brand] = await db.select().from(usersTable).where(eq(usersTable.id, userId));

  const [campaign] = await db
    .insert(campaignsTable)
    .values({
      brandId: userId,
      title,
      description,
      platform,
      niche,
      budget: String(budget),
      payoutPer1000Views: String(payoutPer1000Views),
      deadlineDays: Number(deadlineDays),
      status: "pending",
      contentType: (contentType as "ugc" | "clipping") ?? "ugc",
      autoApprove: req.body.autoApprove === true,
      script: script?.trim() || null,
      contentGuidelines: contentGuidelines?.trim() || null,
      requiredAssets: requiredAssets?.trim() || null,
      videoSourceLinks: videoSourceLinks?.trim() || null,
      bannerUrl: req.body.bannerUrl?.trim() || null,
    })
    .returning();

  res.status(201).json(formatCampaign(campaign, brand?.name ?? "Unknown", null, false, 0));
});

// PATCH /api/brand/campaigns/:id — update campaign title
router.patch("/brand/campaigns/:id", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;
  const campaignId = parseInt(req.params.id, 10);
  if (isNaN(campaignId)) {
    res.status(400).json({ error: "validation_error", message: "Invalid campaign id" });
    return;
  }

  const { title } = req.body;
  if (!title || typeof title !== "string" || !title.trim()) {
    res.status(400).json({ error: "validation_error", message: "Campaign title is required" });
    return;
  }
  if (title.trim().length < 3 || title.trim().length > 120) {
    res.status(400).json({ error: "validation_error", message: "Title must be 3–120 characters" });
    return;
  }

  const [existing] = await db
    .select()
    .from(campaignsTable)
    .where(and(eq(campaignsTable.id, campaignId), eq(campaignsTable.brandId, userId)));

  if (!existing) {
    res.status(404).json({ error: "not_found", message: "Campaign not found" });
    return;
  }

  const [updated] = await db
    .update(campaignsTable)
    .set({ title: title.trim() })
    .where(eq(campaignsTable.id, campaignId))
    .returning();

  const [brand] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  res.json(formatCampaign(updated, brand?.name ?? "Unknown", null, false, 0));
});

// GET /api/brand/campaigns/:id/applications
router.get("/brand/campaigns/:id/applications", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;
  const campaignId = parseInt(req.params.id, 10);

  const [campaign] = await db
    .select()
    .from(campaignsTable)
    .where(and(eq(campaignsTable.id, campaignId), eq(campaignsTable.brandId, userId)));
  if (!campaign) {
    res.status(404).json({ error: "not_found", message: "Campaign not found" });
    return;
  }

  const applications = await db
    .select({
      app: applicationsTable,
      creatorName: usersTable.name,
      creatorNiche: creatorProfilesTable.niche,
      creatorPlatform: creatorProfilesTable.platform,
    })
    .from(applicationsTable)
    .innerJoin(usersTable, eq(applicationsTable.creatorId, usersTable.id))
    .leftJoin(creatorProfilesTable, eq(applicationsTable.creatorId, creatorProfilesTable.userId))
    .where(eq(applicationsTable.campaignId, campaignId))
    .orderBy(desc(applicationsTable.createdAt));

  // Get verified account counts per creator
  const creatorIds = applications.map(a => a.app.creatorId);
  const verifiedCounts: Record<number, number> = {};
  if (creatorIds.length > 0) {
    const rows = await db
      .select({ userId: socialAccountsTable.userId, cnt: count() })
      .from(socialAccountsTable)
      .where(and(
        inArray(socialAccountsTable.userId, creatorIds),
        eq(socialAccountsTable.verified, true),
      ))
      .groupBy(socialAccountsTable.userId);
    for (const r of rows) verifiedCounts[r.userId] = Number(r.cnt);
  }

  res.json(applications.map(({ app, creatorName, creatorNiche, creatorPlatform }) => ({
    id: app.id,
    campaignId: app.campaignId,
    creatorId: app.creatorId,
    status: app.status,
    rejectionReason: app.rejectionReason ?? null,
    createdAt: app.createdAt,
    creatorName,
    creatorNiche: creatorNiche ?? null,
    creatorPlatform: creatorPlatform ?? null,
    verifiedAccounts: verifiedCounts[app.creatorId] ?? 0,
  })));
});

// POST /api/brand/applications/:id/approve
router.post("/brand/applications/:id/approve", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;
  const appId = parseInt(req.params.id, 10);

  // Verify the application belongs to a brand-owned campaign
  const [row] = await db
    .select({ app: applicationsTable, campaign: campaignsTable })
    .from(applicationsTable)
    .innerJoin(campaignsTable, eq(applicationsTable.campaignId, campaignsTable.id))
    .where(and(eq(applicationsTable.id, appId), eq(campaignsTable.brandId, userId)));

  if (!row) {
    res.status(404).json({ error: "not_found", message: "Application not found" });
    return;
  }

  const [updated] = await db
    .update(applicationsTable)
    .set({ status: "approved" })
    .where(eq(applicationsTable.id, appId))
    .returning();

  // Notify creator: application approved
  await db.insert(notificationsTable).values({
    userId: row.app.creatorId,
    type: "application_approved",
    title: "Application Approved",
    message: `Your application to "${row.campaign.title}" was approved! You can now submit your content.`,
  });

  res.json({
    id: updated.id,
    campaignId: updated.campaignId,
    creatorId: updated.creatorId,
    status: updated.status,
    rejectionReason: updated.rejectionReason ?? null,
    createdAt: updated.createdAt,
  });
});

// POST /api/brand/applications/:id/reject
router.post("/brand/applications/:id/reject", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;
  const appId = parseInt(req.params.id, 10);
  const { reason } = req.body;

  if (!reason) {
    res.status(400).json({ error: "validation_error", message: "Rejection reason is required" });
    return;
  }

  const [row] = await db
    .select({ app: applicationsTable, campaign: campaignsTable })
    .from(applicationsTable)
    .innerJoin(campaignsTable, eq(applicationsTable.campaignId, campaignsTable.id))
    .where(and(eq(applicationsTable.id, appId), eq(campaignsTable.brandId, userId)));

  if (!row) {
    res.status(404).json({ error: "not_found", message: "Application not found" });
    return;
  }

  const [updated] = await db
    .update(applicationsTable)
    .set({ status: "rejected", rejectionReason: reason })
    .where(eq(applicationsTable.id, appId))
    .returning();

  // Notify creator: application rejected
  await db.insert(notificationsTable).values({
    userId: row.app.creatorId,
    type: "application_rejected",
    title: "Application Update",
    message: `Your application to "${row.campaign.title}" was not selected. ${reason ? `Reason: ${reason}` : ""}`,
  });

  res.json({
    id: updated.id,
    campaignId: updated.campaignId,
    creatorId: updated.creatorId,
    status: updated.status,
    rejectionReason: updated.rejectionReason ?? null,
    createdAt: updated.createdAt,
  });
});

// GET /api/creator/applications
router.get("/creator/applications", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;

  const applications = await db
    .select({
      app: applicationsTable,
      campaign: campaignsTable,
      brandName: usersTable.name,
    })
    .from(applicationsTable)
    .innerJoin(campaignsTable, eq(applicationsTable.campaignId, campaignsTable.id))
    .innerJoin(usersTable, eq(campaignsTable.brandId, usersTable.id))
    .where(and(
      eq(applicationsTable.creatorId, userId),
      ne(applicationsTable.status, "rejected"),
    ))
    .orderBy(desc(applicationsTable.createdAt));

  res.json(applications.map(({ app, campaign, brandName }) => ({
    id: app.id,
    campaignId: app.campaignId,
    creatorId: app.creatorId,
    status: app.status,
    rejectionReason: app.rejectionReason ?? null,
    createdAt: app.createdAt,
    campaign: {
      id: campaign.id,
      brandId: campaign.brandId,
      brandName,
      title: campaign.title,
      description: campaign.description,
      platform: campaign.platform,
      niche: campaign.niche,
      budget: Number(campaign.budget),
      payoutPer1000Views: Number(campaign.payoutPer1000Views),
      deadlineDays: campaign.deadlineDays,
      status: campaign.status,
      createdAt: campaign.createdAt,
    },
  })));
});

export default router;
