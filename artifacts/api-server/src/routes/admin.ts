import { Router, type IRouter } from "express";
import { eq, count, sum, desc, ne } from "drizzle-orm";
import {
  db,
  usersTable,
  campaignsTable,
  applicationsTable,
  withdrawalRequestsTable,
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
  const [[{ total: totalUsers }], [{ total: totalCreators }], [{ total: totalBrands }], [{ total: activeCampaigns }], [{ total: totalPayouts }]] = await Promise.all([
    db.select({ total: count() }).from(usersTable).where(ne(usersTable.role, "admin")),
    db.select({ total: count() }).from(usersTable).where(eq(usersTable.role, "creator")),
    db.select({ total: count() }).from(usersTable).where(eq(usersTable.role, "brand")),
    db.select({ total: count() }).from(campaignsTable).where(eq(campaignsTable.status, "active")),
    db.select({ total: sum(withdrawalRequestsTable.amount) }).from(withdrawalRequestsTable).where(eq(withdrawalRequestsTable.status, "paid")),
  ]);

  res.json({
    totalUsers,
    totalCreators,
    totalBrands,
    activeCampaigns,
    totalPayouts: Number(totalPayouts ?? 0),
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
  const [user] = await db
    .update(usersTable)
    .set({ status: "blocked" })
    .where(eq(usersTable.id, userId))
    .returning();
  if (!user) { res.status(404).json({ error: "User not found" }); return; }
  res.json({ id: user.id, status: user.status });
});

// POST /api/admin/users/:id/unblock
router.post("/admin/users/:id/unblock", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const userId = parseInt(req.params.id, 10);
  const [user] = await db
    .update(usersTable)
    .set({ status: "active" })
    .where(eq(usersTable.id, userId))
    .returning();
  if (!user) { res.status(404).json({ error: "User not found" }); return; }
  res.json({ id: user.id, status: user.status });
});

// GET /api/admin/campaigns
router.get("/admin/campaigns", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const page = Math.max(1, parseInt(String(req.query.page ?? "1"), 10));
  const limit = 20;
  const offset = (page - 1) * limit;

  const [{ total }] = await db.select({ total: count() }).from(campaignsTable);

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
    status: campaign.status,
    createdAt: campaign.createdAt,
    brandName,
    brandEmail,
    applicationCount,
  }));

  res.json({ campaigns, total, page, limit });
});

// POST /api/admin/campaigns/:id/approve
router.post("/admin/campaigns/:id/approve", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const [c] = await db.update(campaignsTable).set({ status: "active" }).where(eq(campaignsTable.id, id)).returning();
  if (!c) { res.status(404).json({ error: "Campaign not found" }); return; }
  res.json({ id: c.id, status: c.status });
});

// POST /api/admin/campaigns/:id/reject
router.post("/admin/campaigns/:id/reject", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const [c] = await db.update(campaignsTable).set({ status: "rejected" }).where(eq(campaignsTable.id, id)).returning();
  if (!c) { res.status(404).json({ error: "Campaign not found" }); return; }
  res.json({ id: c.id, status: c.status });
});

// POST /api/admin/campaigns/:id/pause
router.post("/admin/campaigns/:id/pause", requireAuth, requireAdmin, async (req, res): Promise<void> => {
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

  const creatorAlias = db.$with("creator").as(
    db.select({ id: usersTable.id, name: usersTable.name, email: usersTable.email }).from(usersTable)
  );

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

export default router;
