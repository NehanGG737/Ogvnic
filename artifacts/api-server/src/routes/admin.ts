import { Router, type IRouter } from "express";
import { eq, count, sum, desc, ne, and, inArray } from "drizzle-orm";
import {
  db,
  usersTable,
  campaignsTable,
  applicationsTable,
  submissionsTable,
  withdrawalRequestsTable,
  socialAccountsTable,
  brandProfilesTable,
  creatorProfilesTable,
} from "@workspace/db";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

function requireAdmin(req: any, res: any, next: any) {
  if (req.user?.role !== "admin") {
    res.status(403).json({ error: "Admin access required" });
    return;
  }
  next();
}

// GET /api/admin/stats
router.get("/admin/stats", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const [
    [{ total: totalUsers }],
    [{ total: totalCreators }],
    [{ total: totalBrands }],
    [{ total: activeCampaigns }],
    [{ total: pendingCampaigns }],
    [{ total: totalPayouts }],
    [{ total: pendingPayouts }],
    [{ total: pendingVerifications }],
    [{ total: pendingBrandVerifications }],
    [{ total: pendingCreatorAccounts }],
  ] = await Promise.all([
    db.select({ total: count() }).from(usersTable).where(ne(usersTable.role, "admin")),
    db.select({ total: count() }).from(usersTable).where(eq(usersTable.role, "creator")),
    db.select({ total: count() }).from(usersTable).where(eq(usersTable.role, "brand")),
    db.select({ total: count() }).from(campaignsTable).where(eq(campaignsTable.status, "active")),
    db.select({ total: count() }).from(campaignsTable).where(eq(campaignsTable.status, "pending")),
    db.select({ total: sum(withdrawalRequestsTable.amount) }).from(withdrawalRequestsTable).where(eq(withdrawalRequestsTable.status, "paid")),
    db.select({ total: count() }).from(withdrawalRequestsTable).where(eq(withdrawalRequestsTable.status, "pending")),
    db.select({ total: count() }).from(socialAccountsTable).where(eq(socialAccountsTable.verified, false)),
    db.select({ total: count() }).from(brandProfilesTable).where(eq(brandProfilesTable.verificationStatus, "pending")),
    db.select({ total: count() }).from(creatorProfilesTable).where(eq(creatorProfilesTable.verificationStatus, "pending")),
  ]);

  res.json({
    totalUsers,
    totalCreators,
    totalBrands,
    activeCampaigns,
    pendingCampaigns,
    totalPayouts: Number(totalPayouts ?? 0),
    pendingPayouts,
    pendingVerifications,
    pendingBrandVerifications,
    pendingCreatorAccounts,
  });
});

// GET /api/admin/users
router.get("/admin/users", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const page = Math.max(1, parseInt(String(req.query.page ?? "1"), 10));
  const limit = 20;
  const offset = (page - 1) * limit;

  const [{ total }] = await db
    .select({ total: count() })
    .from(usersTable)
    .where(ne(usersTable.role, "admin"));

  const users = await db
    .select({
      id: usersTable.id,
      name: usersTable.name,
      email: usersTable.email,
      role: usersTable.role,
      status: usersTable.status,
      createdAt: usersTable.createdAt,
    })
    .from(usersTable)
    .where(ne(usersTable.role, "admin"))
    .orderBy(desc(usersTable.createdAt))
    .limit(limit)
    .offset(offset);

  res.json({ users, total, page, limit });
});

// POST /api/admin/users/:id/block
router.post("/admin/users/:id/block", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const userId = parseInt(req.params.id, 10);
  const [user] = await db.update(usersTable).set({ status: "blocked" }).where(eq(usersTable.id, userId)).returning();
  if (!user) { res.status(404).json({ error: "User not found" }); return; }
  res.json({ id: user.id, status: user.status });
});

// POST /api/admin/users/:id/unblock
router.post("/admin/users/:id/unblock", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const userId = parseInt(req.params.id, 10);
  const [user] = await db.update(usersTable).set({ status: "active" }).where(eq(usersTable.id, userId)).returning();
  if (!user) { res.status(404).json({ error: "User not found" }); return; }
  res.json({ id: user.id, status: user.status });
});

// GET /api/admin/creator-verification — social accounts (verified=false by default, pass ?verified=true for verified list)
router.get("/admin/creator-verification", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const page = Math.max(1, parseInt(String(req.query.page ?? "1"), 10));
  const limit = 20;
  const offset = (page - 1) * limit;
  const showVerified = req.query.verified === "true";

  const [{ total }] = await db
    .select({ total: count() })
    .from(socialAccountsTable)
    .where(eq(socialAccountsTable.verified, showVerified));

  const rows = await db
    .select({
      id: socialAccountsTable.id,
      platform: socialAccountsTable.platform,
      username: socialAccountsTable.username,
      profileLink: socialAccountsTable.profileLink,
      verificationCode: socialAccountsTable.verificationCode,
      verified: socialAccountsTable.verified,
      createdAt: socialAccountsTable.createdAt,
      userId: usersTable.id,
      creatorName: usersTable.name,
      creatorEmail: usersTable.email,
    })
    .from(socialAccountsTable)
    .innerJoin(usersTable, eq(socialAccountsTable.userId, usersTable.id))
    .where(eq(socialAccountsTable.verified, showVerified))
    .orderBy(desc(socialAccountsTable.createdAt))
    .limit(limit)
    .offset(offset);

  res.json({ accounts: rows, total, page, limit });
});

// POST /api/admin/creator-verification/:id/verify
router.post("/admin/creator-verification/:id/verify", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const [account] = await db
    .update(socialAccountsTable)
    .set({ verified: true })
    .where(eq(socialAccountsTable.id, id))
    .returning();
  if (!account) { res.status(404).json({ error: "Account not found" }); return; }
  res.json(account);
});

// POST /api/admin/creator-verification/:id/reject
router.post("/admin/creator-verification/:id/reject", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const [account] = await db
    .delete(socialAccountsTable)
    .where(eq(socialAccountsTable.id, id))
    .returning();
  if (!account) { res.status(404).json({ error: "Account not found" }); return; }
  res.json({ deleted: true, id });
});

// GET /api/admin/creator-accounts — creator account verification (pending/approved/rejected)
router.get("/admin/creator-accounts", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const page = Math.max(1, parseInt(String(req.query.page ?? "1"), 10));
  const limit = 20;
  const offset = (page - 1) * limit;
  const status = String(req.query.status ?? "pending");

  const [{ total }] = await db
    .select({ total: count() })
    .from(creatorProfilesTable)
    .where(eq(creatorProfilesTable.verificationStatus, status));

  const rows = await db
    .select({
      userId: usersTable.id,
      name: usersTable.name,
      email: usersTable.email,
      userStatus: usersTable.status,
      createdAt: usersTable.createdAt,
      niche: creatorProfilesTable.niche,
      niches: creatorProfilesTable.niches,
      platform: creatorProfilesTable.platform,
      experienceLevel: creatorProfilesTable.experienceLevel,
      onboardingCompleted: creatorProfilesTable.onboardingCompleted,
      creatorStatus: creatorProfilesTable.creatorStatus,
      verificationStatus: creatorProfilesTable.verificationStatus,
    })
    .from(creatorProfilesTable)
    .innerJoin(usersTable, eq(creatorProfilesTable.userId, usersTable.id))
    .where(eq(creatorProfilesTable.verificationStatus, status))
    .orderBy(desc(usersTable.createdAt))
    .limit(limit)
    .offset(offset);

  res.json({ creators: rows, total, page, limit });
});

// POST /api/admin/creator-accounts/:userId/approve
router.post("/admin/creator-accounts/:userId/approve", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const userId = parseInt(req.params.userId, 10);
  if (isNaN(userId)) { res.status(400).json({ error: "Invalid userId" }); return; }

  const [profile] = await db
    .update(creatorProfilesTable)
    .set({ verificationStatus: "approved" })
    .where(eq(creatorProfilesTable.userId, userId))
    .returning();

  if (!profile) { res.status(404).json({ error: "Creator profile not found" }); return; }
  res.json({ userId, verificationStatus: profile.verificationStatus });
});

// POST /api/admin/creator-accounts/:userId/reject
router.post("/admin/creator-accounts/:userId/reject", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const userId = parseInt(req.params.userId, 10);
  if (isNaN(userId)) { res.status(400).json({ error: "Invalid userId" }); return; }

  const [profile] = await db
    .update(creatorProfilesTable)
    .set({ verificationStatus: "rejected" })
    .where(eq(creatorProfilesTable.userId, userId))
    .returning();

  if (!profile) { res.status(404).json({ error: "Creator profile not found" }); return; }
  res.json({ userId, verificationStatus: profile.verificationStatus });
});

// GET /api/admin/brand-verification
router.get("/admin/brand-verification", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const page = Math.max(1, parseInt(String(req.query.page ?? "1"), 10));
  const limit = 20;
  const offset = (page - 1) * limit;

  const [{ total }] = await db.select({ total: count() }).from(brandProfilesTable);

  const rows = await db
    .select({
      id: brandProfilesTable.id,
      businessType: brandProfilesTable.businessType,
      niche: brandProfilesTable.niche,
      website: brandProfilesTable.website,
      linkedinUrl: brandProfilesTable.linkedinUrl,
      phone: brandProfilesTable.phone,
      verificationStatus: brandProfilesTable.verificationStatus,
      isVerified: brandProfilesTable.isVerified,
      logoUrl: brandProfilesTable.logoUrl,
      createdAt: brandProfilesTable.createdAt,
      userId: usersTable.id,
      brandName: usersTable.name,
      brandEmail: usersTable.email,
    })
    .from(brandProfilesTable)
    .innerJoin(usersTable, eq(brandProfilesTable.userId, usersTable.id))
    .orderBy(desc(brandProfilesTable.createdAt))
    .limit(limit)
    .offset(offset);

  res.json({ brands: rows, total, page, limit });
});

// POST /api/admin/brand-verification/:id/approve
router.post("/admin/brand-verification/:id/approve", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const [brand] = await db
    .update(brandProfilesTable)
    .set({ verificationStatus: "approved" })
    .where(eq(brandProfilesTable.id, id))
    .returning();
  if (!brand) { res.status(404).json({ error: "Brand not found" }); return; }
  res.json({ id: brand.id, verificationStatus: brand.verificationStatus });
});

// POST /api/admin/brand-verification/:id/reject
router.post("/admin/brand-verification/:id/reject", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const [brand] = await db
    .update(brandProfilesTable)
    .set({ verificationStatus: "rejected" })
    .where(eq(brandProfilesTable.id, id))
    .returning();
  if (!brand) { res.status(404).json({ error: "Brand not found" }); return; }
  res.json({ id: brand.id, verificationStatus: brand.verificationStatus });
});

// GET /api/admin/campaign-approval
router.get("/admin/campaign-approval", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const page = Math.max(1, parseInt(String(req.query.page ?? "1"), 10));
  const limit = 20;
  const offset = (page - 1) * limit;
  const status = String(req.query.status ?? "pending");

  const [{ total }] = await db
    .select({ total: count() })
    .from(campaignsTable)
    .where(eq(campaignsTable.status, status));

  const rows = await db
    .select({
      campaign: campaignsTable,
      brandName: usersTable.name,
      brandEmail: usersTable.email,
      applicationCount: count(applicationsTable.id),
    })
    .from(campaignsTable)
    .innerJoin(usersTable, eq(campaignsTable.brandId, usersTable.id))
    .leftJoin(applicationsTable, eq(applicationsTable.campaignId, campaignsTable.id))
    .where(eq(campaignsTable.status, status))
    .groupBy(campaignsTable.id, usersTable.name, usersTable.email)
    .orderBy(desc(campaignsTable.createdAt))
    .limit(limit)
    .offset(offset);

  const campaigns = rows.map(({ campaign, brandName, brandEmail, applicationCount }) => ({
    id: campaign.id,
    title: campaign.title,
    platform: campaign.platform,
    niche: campaign.niche,
    budget: Number(campaign.budget),
    payoutPer1000Views: Number(campaign.payoutPer1000Views),
    deadlineDays: campaign.deadlineDays,
    status: campaign.status,
    createdAt: campaign.createdAt,
    brandName,
    brandEmail,
    applicationCount,
  }));

  res.json({ campaigns, total, page, limit });
});

// POST /api/admin/campaign-approval/:id/approve
router.post("/admin/campaign-approval/:id/approve", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const [c] = await db.update(campaignsTable).set({ status: "active" }).where(eq(campaignsTable.id, id)).returning();
  if (!c) { res.status(404).json({ error: "Campaign not found" }); return; }
  res.json({ id: c.id, status: c.status });
});

// POST /api/admin/campaign-approval/:id/reject
router.post("/admin/campaign-approval/:id/reject", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const [c] = await db.update(campaignsTable).set({ status: "rejected" }).where(eq(campaignsTable.id, id)).returning();
  if (!c) { res.status(404).json({ error: "Campaign not found" }); return; }
  res.json({ id: c.id, status: c.status });
});

// POST /api/admin/campaign-approval/:id/pause
router.post("/admin/campaign-approval/:id/pause", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const [c] = await db.update(campaignsTable).set({ status: "paused" }).where(eq(campaignsTable.id, id)).returning();
  if (!c) { res.status(404).json({ error: "Campaign not found" }); return; }
  res.json({ id: c.id, status: c.status });
});

// GET /api/admin/applications
router.get("/admin/applications", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const page = Math.max(1, parseInt(String(req.query.page ?? "1"), 10));
  const limit = 20;
  const offset = (page - 1) * limit;

  const [{ total }] = await db.select({ total: count() }).from(applicationsTable);

  const rows = await db
    .select({
      id: applicationsTable.id,
      status: applicationsTable.status,
      createdAt: applicationsTable.createdAt,
      rejectionReason: applicationsTable.rejectionReason,
      campaignId: campaignsTable.id,
      campaignTitle: campaignsTable.title,
      campaignPlatform: campaignsTable.platform,
      creatorId: usersTable.id,
      creatorName: usersTable.name,
      creatorEmail: usersTable.email,
    })
    .from(applicationsTable)
    .innerJoin(campaignsTable, eq(applicationsTable.campaignId, campaignsTable.id))
    .innerJoin(usersTable, eq(applicationsTable.creatorId, usersTable.id))
    .orderBy(desc(applicationsTable.createdAt))
    .limit(limit)
    .offset(offset);

  res.json({ applications: rows, total, page, limit });
});

// GET /api/admin/creators — list creators with status and social info for fraud management
router.get("/admin/creators", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const page = Math.max(1, parseInt(String(req.query.page ?? "1"), 10));
  const limit = 20;
  const offset = (page - 1) * limit;
  const statusFilter = req.query.status as string | undefined;

  const whereClause = statusFilter && ["active", "flagged", "restricted"].includes(statusFilter)
    ? eq(creatorProfilesTable.creatorStatus, statusFilter)
    : undefined;

  const [{ total }] = await db
    .select({ total: count() })
    .from(creatorProfilesTable)
    .where(whereClause);

  const rows = await db
    .select({
      userId: usersTable.id,
      name: usersTable.name,
      email: usersTable.email,
      userStatus: usersTable.status,
      creatorStatus: creatorProfilesTable.creatorStatus,
      niche: creatorProfilesTable.niche,
      platform: creatorProfilesTable.platform,
      experienceLevel: creatorProfilesTable.experienceLevel,
      createdAt: usersTable.createdAt,
    })
    .from(creatorProfilesTable)
    .innerJoin(usersTable, eq(creatorProfilesTable.userId, usersTable.id))
    .where(whereClause)
    .orderBy(desc(usersTable.createdAt))
    .limit(limit)
    .offset(offset);

  const creatorIds = rows.map(r => r.userId);
  const verifiedCounts: Record<number, number> = {};
  const approvedCounts: Record<number, number> = {};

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
  }

  const creators = rows.map(r => ({
    ...r,
    verifiedAccounts: verifiedCounts[r.userId] ?? 0,
    approvedCampaigns: approvedCounts[r.userId] ?? 0,
    trustScore: Math.min(100, ((verifiedCounts[r.userId] ?? 0) * 30) + ((approvedCounts[r.userId] ?? 0) * 15)),
  }));

  res.json({ creators, total, page, limit });
});

// PATCH /api/admin/creators/:id/status — set creator status (active / flagged / restricted)
router.patch("/admin/creators/:id/status", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const userId = parseInt(req.params.id, 10);
  if (isNaN(userId)) { res.status(400).json({ error: "Invalid id" }); return; }

  const { status } = req.body;
  if (!["active", "flagged", "restricted"].includes(status)) {
    res.status(400).json({ error: "Status must be active, flagged, or restricted" });
    return;
  }

  const [profile] = await db
    .update(creatorProfilesTable)
    .set({ creatorStatus: status })
    .where(eq(creatorProfilesTable.userId, userId))
    .returning();

  if (!profile) { res.status(404).json({ error: "Creator not found" }); return; }
  res.json({ userId, creatorStatus: profile.creatorStatus });
});

// DELETE /api/admin/applications/:id — remove creator from campaign
router.delete("/admin/applications/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  await db.delete(submissionsTable).where(eq(submissionsTable.applicationId, id));
  const [deleted] = await db
    .delete(applicationsTable)
    .where(eq(applicationsTable.id, id))
    .returning();

  if (!deleted) { res.status(404).json({ error: "Application not found" }); return; }
  res.json({ success: true, id });
});

// Legacy alias endpoints so old admin pages still work
router.get("/admin/campaigns", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  res.redirect("/api/admin/campaign-approval?" + new URLSearchParams(req.query as any).toString());
});
router.post("/admin/campaigns/:id/approve", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const [c] = await db.update(campaignsTable).set({ status: "active" }).where(eq(campaignsTable.id, id)).returning();
  if (!c) { res.status(404).json({ error: "Not found" }); return; }
  res.json({ id: c.id, status: c.status });
});
router.post("/admin/campaigns/:id/reject", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const [c] = await db.update(campaignsTable).set({ status: "rejected" }).where(eq(campaignsTable.id, id)).returning();
  if (!c) { res.status(404).json({ error: "Not found" }); return; }
  res.json({ id: c.id, status: c.status });
});
router.post("/admin/campaigns/:id/pause", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const [c] = await db.update(campaignsTable).set({ status: "paused" }).where(eq(campaignsTable.id, id)).returning();
  if (!c) { res.status(404).json({ error: "Not found" }); return; }
  res.json({ id: c.id, status: c.status });
});

// POST /api/admin/brands/:id/toggle-verify
router.post("/admin/brands/:id/toggle-verify", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const [profile] = await db.select().from(brandProfilesTable).where(eq(brandProfilesTable.id, id));
  if (!profile) { res.status(404).json({ error: "Brand profile not found" }); return; }
  const [updated] = await db
    .update(brandProfilesTable)
    .set({ isVerified: !profile.isVerified })
    .where(eq(brandProfilesTable.id, id))
    .returning();
  res.json({ id: updated.id, isVerified: updated.isVerified });
});

router.delete("/admin/campaigns/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  // Delete submissions → applications → campaign (cascade handles most but we do it explicitly)
  const apps = await db.select({ id: applicationsTable.id }).from(applicationsTable).where(eq(applicationsTable.campaignId, id));
  if (apps.length > 0) {
    const appIds = apps.map(a => a.id);
    await db.delete(submissionsTable).where(inArray(submissionsTable.applicationId, appIds));
  }
  await db.delete(applicationsTable).where(eq(applicationsTable.campaignId, id));
  const [deleted] = await db.delete(campaignsTable).where(eq(campaignsTable.id, id)).returning();
  if (!deleted) { res.status(404).json({ error: "Campaign not found" }); return; }
  res.json({ success: true, id });
});

export default router;
