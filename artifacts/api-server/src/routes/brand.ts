import { Router, type IRouter } from "express";
import { eq, and, desc, count, sql, inArray } from "drizzle-orm";
import {
  db,
  brandProfilesTable,
  usersTable,
  creatorProfilesTable,
  socialAccountsTable,
  campaignsTable,
  applicationsTable,
  submissionsTable,
} from "@workspace/db";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

// GET /api/brand/profile
router.get("/brand/profile", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;
  const [profile] = await db
    .select()
    .from(brandProfilesTable)
    .where(eq(brandProfilesTable.userId, userId));

  if (!profile) {
    res.status(404).json({ error: "not_found", message: "Brand profile not found" });
    return;
  }
  res.json(profile);
});

// PUT /api/brand/profile — create or update brand onboarding
router.put("/brand/profile", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;
  const { companyName, businessType, industry, website, instagram, linkedinUrl, founderName, phone } = req.body;

  if (!companyName || !businessType || !industry || !founderName || !linkedinUrl || !phone) {
    res.status(400).json({ error: "validation_error", message: "All required fields must be filled" });
    return;
  }
  if (!website && !instagram) {
    res.status(400).json({ error: "validation_error", message: "Website or Instagram is required" });
    return;
  }
  if (!linkedinUrl.includes("linkedin.com")) {
    res.status(400).json({ error: "validation_error", message: "LinkedIn URL must be a linkedin.com link" });
    return;
  }

  const [existing] = await db.select().from(brandProfilesTable).where(eq(brandProfilesTable.userId, userId));

  let profile;
  if (existing) {
    [profile] = await db
      .update(brandProfilesTable)
      .set({ companyName, businessType, industry, website: website || null, instagram: instagram || null, linkedinUrl, founderName, phone, onboardingCompleted: "true" })
      .where(eq(brandProfilesTable.userId, userId))
      .returning();
  } else {
    [profile] = await db
      .insert(brandProfilesTable)
      .values({ userId, companyName, businessType, industry, website: website || null, instagram: instagram || null, linkedinUrl, founderName, phone, onboardingCompleted: "true" })
      .returning();
  }

  res.json(profile);
});

// PATCH /api/brand/profile/display-name — change display name (resets isVerified to false)
router.patch("/brand/profile/display-name", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;
  const { displayName } = req.body;

  if (!displayName || typeof displayName !== "string" || !displayName.trim()) {
    res.status(400).json({ error: "validation_error", message: "Display name is required" });
    return;
  }
  const trimmed = displayName.trim();
  if (trimmed.length < 2 || trimmed.length > 60) {
    res.status(400).json({ error: "validation_error", message: "Display name must be between 2 and 60 characters" });
    return;
  }

  const [existing] = await db.select().from(brandProfilesTable).where(eq(brandProfilesTable.userId, userId));
  if (!existing) {
    res.status(404).json({ error: "not_found", message: "Brand profile not found. Complete onboarding first." });
    return;
  }

  const [updated] = await db
    .update(brandProfilesTable)
    .set({ companyName: trimmed, isVerified: false })
    .where(eq(brandProfilesTable.userId, userId))
    .returning();

  res.json({ companyName: updated.companyName, isVerified: updated.isVerified });
});

// PATCH /api/brand/profile/logo — upload or remove brand logo (base64 data URL)
router.patch("/brand/profile/logo", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;
  const { logoUrl } = req.body;

  // logoUrl must be a data URL starting with data:image/ or null to remove
  if (logoUrl !== null && logoUrl !== undefined) {
    if (typeof logoUrl !== "string" || !logoUrl.startsWith("data:image/")) {
      res.status(400).json({ error: "validation_error", message: "logoUrl must be a base64 image data URL or null" });
      return;
    }
    if (logoUrl.length > 2 * 1024 * 1024) {
      res.status(400).json({ error: "validation_error", message: "Logo must be under 2MB" });
      return;
    }
  }

  const [existing] = await db.select().from(brandProfilesTable).where(eq(brandProfilesTable.userId, userId));
  if (!existing) {
    res.status(404).json({ error: "not_found", message: "Brand profile not found. Complete onboarding first." });
    return;
  }

  const [updated] = await db
    .update(brandProfilesTable)
    .set({ logoUrl: logoUrl ?? null })
    .where(eq(brandProfilesTable.userId, userId))
    .returning();

  res.json({ logoUrl: updated.logoUrl });
});

// GET /api/brand/campaigns/:id — single campaign with full details
router.get("/brand/campaigns/:id", requireAuth, async (req, res): Promise<void> => {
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

  const applicationRows = await db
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

  const creatorIds = applicationRows.map(a => a.app.creatorId);
  const verifiedCounts: Record<number, number> = {};
  const pastCampaignCounts: Record<number, number> = {};

  if (creatorIds.length > 0) {
    const verRows = await db
      .select({ userId: socialAccountsTable.userId, cnt: count() })
      .from(socialAccountsTable)
      .where(and(inArray(socialAccountsTable.userId, creatorIds), eq(socialAccountsTable.verified, true)))
      .groupBy(socialAccountsTable.userId);
    for (const r of verRows) verifiedCounts[r.userId] = Number(r.cnt);

    const pastRows = await db
      .select({ creatorId: applicationsTable.creatorId, cnt: count() })
      .from(applicationsTable)
      .where(and(inArray(applicationsTable.creatorId, creatorIds), eq(applicationsTable.status, "approved")))
      .groupBy(applicationsTable.creatorId);
    for (const r of pastRows) pastCampaignCounts[r.creatorId] = Number(r.cnt);
  }

  // Get submissions for this campaign
  const submissions = await db
    .select({
      sub: submissionsTable,
      creatorName: usersTable.name,
    })
    .from(submissionsTable)
    .innerJoin(usersTable, eq(submissionsTable.creatorId, usersTable.id))
    .where(eq(submissionsTable.campaignId, campaignId))
    .orderBy(desc(submissionsTable.submittedAt));

  const totalViews = submissions.reduce((s, r) => s + r.sub.currentViews, 0);
  const totalSpent = Math.floor((totalViews / 1000) * Number(campaign.payoutPer1000Views));

  res.json({
    id: campaign.id,
    brandId: campaign.brandId,
    title: campaign.title,
    description: campaign.description,
    platform: campaign.platform,
    niche: campaign.niche,
    budget: Number(campaign.budget),
    payoutPer1000Views: Number(campaign.payoutPer1000Views),
    deadlineDays: campaign.deadlineDays,
    status: campaign.status,
    autoApprove: campaign.autoApprove ?? false,
    createdAt: campaign.createdAt,
    totalViews,
    totalSpent,
    applications: applicationRows.map(({ app, creatorName, creatorNiche, creatorPlatform }) => ({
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
      pastCampaigns: pastCampaignCounts[app.creatorId] ?? 0,
      trustScore: Math.min(100, ((verifiedCounts[app.creatorId] ?? 0) * 30) + ((pastCampaignCounts[app.creatorId] ?? 0) * 15)),
    })),
    submissions: submissions.map(({ sub, creatorName }) => {
      const totalViews = sub.instagramViews + sub.youtubeViews;
      return {
        id: sub.id,
        creatorId: sub.creatorId,
        creatorName,
        instagramUrl: sub.instagramUrl,
        youtubeUrl: sub.youtubeUrl,
        videoUrl: sub.videoUrl,
        platform: sub.platform,
        instagramViews: sub.instagramViews,
        youtubeViews: sub.youtubeViews,
        totalViews,
        currentViews: totalViews,
        viewsGained: totalViews,
        earningsGenerated: Math.floor((totalViews / 1000) * Number(campaign.payoutPer1000Views)),
        status: sub.status,
        submittedAt: sub.submittedAt,
      };
    }),
  });
});

// GET /api/brand/find-creators
router.get("/brand/find-creators", requireAuth, async (req, res): Promise<void> => {
  const niche = req.query.niche as string | undefined;
  const platform = req.query.platform as string | undefined;
  const page = Math.max(1, parseInt(String(req.query.page ?? "1"), 10));
  const limit = 20;
  const offset = (page - 1) * limit;

  const rows = await db
    .select({
      user: usersTable,
      profile: creatorProfilesTable,
    })
    .from(creatorProfilesTable)
    .innerJoin(usersTable, eq(creatorProfilesTable.userId, usersTable.id))
    .where(
      and(
        eq(creatorProfilesTable.onboardingCompleted, true),
        niche ? eq(creatorProfilesTable.niche, niche) : undefined,
        platform ? eq(creatorProfilesTable.platform, platform) : undefined,
      )
    )
    .limit(limit)
    .offset(offset);

  const creatorIds = rows.map(r => r.user.id);
  const verifiedCounts: Record<number, number> = {};
  const approvedCounts: Record<number, number> = {};
  const viewCounts: Record<number, number> = {};

  if (creatorIds.length > 0) {
    const verRows = await db
      .select({ userId: socialAccountsTable.userId, cnt: count() })
      .from(socialAccountsTable)
      .where(and(inArray(socialAccountsTable.userId, creatorIds), eq(socialAccountsTable.verified, true)))
      .groupBy(socialAccountsTable.userId);
    for (const r of verRows) verifiedCounts[r.userId] = Number(r.cnt);

    const appRows = await db
      .select({ creatorId: applicationsTable.creatorId, cnt: count() })
      .from(applicationsTable)
      .where(and(inArray(applicationsTable.creatorId, creatorIds), eq(applicationsTable.status, "approved")))
      .groupBy(applicationsTable.creatorId);
    for (const r of appRows) approvedCounts[r.creatorId] = Number(r.cnt);

    const viewRows = await db
      .select({ creatorId: submissionsTable.creatorId, totalViews: sql<number>`sum(${submissionsTable.currentViews})` })
      .from(submissionsTable)
      .where(inArray(submissionsTable.creatorId, creatorIds))
      .groupBy(submissionsTable.creatorId);
    for (const r of viewRows) viewCounts[r.creatorId] = Number(r.totalViews);
  }

  const creators = rows.map(({ user, profile }) => ({
    id: user.id,
    name: user.name,
    niche: profile.niche ?? null,
    platform: profile.platform ?? null,
    experienceLevel: profile.experienceLevel ?? null,
    verifiedAccounts: verifiedCounts[user.id] ?? 0,
    pastCampaigns: approvedCounts[user.id] ?? 0,
    totalViews: viewCounts[user.id] ?? 0,
    trustScore: Math.min(100, ((verifiedCounts[user.id] ?? 0) * 30) + ((approvedCounts[user.id] ?? 0) * 15)),
  }));

  res.json({ creators, total: rows.length, page });
});

// GET /api/brand/applications — all applications across brand's campaigns
router.get("/brand/applications", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;
  const campaignIdFilter = req.query.campaignId ? parseInt(String(req.query.campaignId), 10) : null;
  const statusFilter = req.query.status as string | undefined;

  const brandCampaigns = await db
    .select({ id: campaignsTable.id, title: campaignsTable.title })
    .from(campaignsTable)
    .where(eq(campaignsTable.brandId, userId));

  if (brandCampaigns.length === 0) {
    res.json({ applications: [], campaigns: [] });
    return;
  }

  const campaignIds = campaignIdFilter
    ? brandCampaigns.filter(c => c.id === campaignIdFilter).map(c => c.id)
    : brandCampaigns.map(c => c.id);

  if (campaignIds.length === 0) {
    res.json({ applications: [], campaigns: brandCampaigns });
    return;
  }

  const baseWhere = inArray(applicationsTable.campaignId, campaignIds);
  const whereClause = statusFilter && ["applied", "approved", "rejected"].includes(statusFilter)
    ? and(baseWhere, eq(applicationsTable.status, statusFilter))
    : baseWhere;

  const rows = await db
    .select({
      app: applicationsTable,
      creatorName: usersTable.name,
      creatorNiche: creatorProfilesTable.niche,
      creatorPlatform: creatorProfilesTable.platform,
      creatorStatus: creatorProfilesTable.creatorStatus,
      campaignTitle: campaignsTable.title,
    })
    .from(applicationsTable)
    .innerJoin(usersTable, eq(applicationsTable.creatorId, usersTable.id))
    .innerJoin(campaignsTable, eq(applicationsTable.campaignId, campaignsTable.id))
    .leftJoin(creatorProfilesTable, eq(applicationsTable.creatorId, creatorProfilesTable.userId))
    .where(whereClause)
    .orderBy(desc(applicationsTable.createdAt));

  const creatorIds = [...new Set(rows.map(r => r.app.creatorId))];
  const verifiedCounts: Record<number, number> = {};
  const pastCampaignCounts: Record<number, number> = {};

  if (creatorIds.length > 0) {
    const verRows = await db
      .select({ userId: socialAccountsTable.userId, cnt: count() })
      .from(socialAccountsTable)
      .where(and(inArray(socialAccountsTable.userId, creatorIds), eq(socialAccountsTable.verified, true)))
      .groupBy(socialAccountsTable.userId);
    for (const r of verRows) verifiedCounts[r.userId] = Number(r.cnt);

    const pastRows = await db
      .select({ creatorId: applicationsTable.creatorId, cnt: count() })
      .from(applicationsTable)
      .where(and(inArray(applicationsTable.creatorId, creatorIds), eq(applicationsTable.status, "approved")))
      .groupBy(applicationsTable.creatorId);
    for (const r of pastRows) pastCampaignCounts[r.creatorId] = Number(r.cnt);
  }

  const applications = rows.map(({ app, creatorName, creatorNiche, creatorPlatform, creatorStatus, campaignTitle }) => ({
    id: app.id,
    campaignId: app.campaignId,
    campaignTitle,
    creatorId: app.creatorId,
    creatorName,
    creatorNiche: creatorNiche ?? null,
    creatorPlatform: creatorPlatform ?? null,
    creatorStatus: creatorStatus ?? "active",
    status: app.status,
    rejectionReason: app.rejectionReason ?? null,
    createdAt: app.createdAt,
    verifiedAccounts: verifiedCounts[app.creatorId] ?? 0,
    pastCampaigns: pastCampaignCounts[app.creatorId] ?? 0,
    trustScore: Math.min(100, ((verifiedCounts[app.creatorId] ?? 0) * 30) + ((pastCampaignCounts[app.creatorId] ?? 0) * 15)),
  }));

  res.json({ applications, campaigns: brandCampaigns });
});

// PATCH /api/brand/campaigns/:id/auto-approve — toggle auto-approve setting
router.patch("/brand/campaigns/:id/auto-approve", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;
  const campaignId = parseInt(req.params.id, 10);
  if (isNaN(campaignId)) {
    res.status(400).json({ error: "validation_error", message: "Invalid campaign id" });
    return;
  }

  const { autoApprove } = req.body;
  if (typeof autoApprove !== "boolean") {
    res.status(400).json({ error: "validation_error", message: "autoApprove must be a boolean" });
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
    .set({ autoApprove })
    .where(eq(campaignsTable.id, campaignId))
    .returning();

  res.json({ id: updated.id, autoApprove: updated.autoApprove });
});

// GET /api/brand/analytics
router.get("/brand/analytics", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;

  const campaigns = await db
    .select()
    .from(campaignsTable)
    .where(eq(campaignsTable.brandId, userId));

  const campaignIds = campaigns.map(c => c.id);
  let totalViews = 0;
  let totalSpent = 0;
  const topCreators: Array<{ creatorId: number; creatorName: string; views: number; earnings: number }> = [];

  if (campaignIds.length > 0) {
    const subRows = await db
      .select({
        sub: submissionsTable,
        creatorName: usersTable.name,
        payoutPer1000: campaignsTable.payoutPer1000Views,
      })
      .from(submissionsTable)
      .innerJoin(usersTable, eq(submissionsTable.creatorId, usersTable.id))
      .innerJoin(campaignsTable, eq(submissionsTable.campaignId, campaignsTable.id))
      .where(inArray(submissionsTable.campaignId, campaignIds));

    const creatorMap: Record<number, { name: string; views: number; earnings: number }> = {};
    for (const { sub, creatorName, payoutPer1000 } of subRows) {
      totalViews += sub.currentViews;
      const earned = Math.floor((sub.currentViews / 1000) * Number(payoutPer1000));
      totalSpent += earned;
      if (!creatorMap[sub.creatorId]) creatorMap[sub.creatorId] = { name: creatorName, views: 0, earnings: 0 };
      creatorMap[sub.creatorId].views += sub.currentViews;
      creatorMap[sub.creatorId].earnings += earned;
    }

    for (const [creatorId, data] of Object.entries(creatorMap)) {
      topCreators.push({ creatorId: Number(creatorId), creatorName: data.name, views: data.views, earnings: data.earnings });
    }
    topCreators.sort((a, b) => b.views - a.views);
  }

  const costPerView = totalViews > 0 ? totalSpent / totalViews : 0;
  const roi = totalSpent > 0 ? ((totalViews * 0.01) / totalSpent) * 100 : 0;

  res.json({
    totalViews,
    totalSpent,
    costPerView: Math.round(costPerView * 100) / 100,
    roiEstimate: Math.round(roi * 10) / 10,
    topCreators: topCreators.slice(0, 5),
    totalCampaigns: campaigns.length,
    activeCampaigns: campaigns.filter(c => c.status === "active").length,
  });
});

export default router;
