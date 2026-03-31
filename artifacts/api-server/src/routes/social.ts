import { Router, type IRouter } from "express";
import { eq, and, count } from "drizzle-orm";
import { db, socialAccountsTable, usersTable } from "@workspace/db";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

const MAX_PER_PLATFORM = 5;

function extractUsername(platform: string, profileLink: string): string {
  try {
    const url = new URL(profileLink);
    const parts = url.pathname.split("/").filter(Boolean);
    if (platform === "youtube" && parts[0] === "channel") return parts[1] ?? parts[0] ?? profileLink;
    if (platform === "youtube" && parts[0] === "@") return parts[0] ?? profileLink;
    return parts[0] ?? profileLink;
  } catch {
    return profileLink;
  }
}

function generateCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 5; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

router.get("/creator/accounts", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;
  const accounts = await db
    .select()
    .from(socialAccountsTable)
    .where(eq(socialAccountsTable.userId, userId))
    .orderBy(socialAccountsTable.createdAt);

  res.json(accounts.map(a => ({
    id: a.id,
    userId: a.userId,
    platform: a.platform,
    username: a.username,
    profileLink: a.profileLink,
    verificationCode: a.verified ? null : a.verificationCode,
    verified: a.verified,
    createdAt: a.createdAt,
  })));
});

router.post("/creator/accounts", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;
  const { platform, profileLink } = req.body;

  if (!platform || !["instagram", "youtube"].includes(platform)) {
    res.status(400).json({ error: "validation_error", message: "platform must be instagram or youtube" });
    return;
  }

  if (!profileLink || typeof profileLink !== "string") {
    res.status(400).json({ error: "validation_error", message: "profileLink is required" });
    return;
  }

  if (platform === "instagram" && !profileLink.includes("instagram.com")) {
    res.status(400).json({ error: "validation_error", message: "Instagram link must include instagram.com" });
    return;
  }

  if (platform === "youtube" && !profileLink.includes("youtube.com")) {
    res.status(400).json({ error: "validation_error", message: "YouTube link must include youtube.com" });
    return;
  }

  const [{ total }] = await db
    .select({ total: count() })
    .from(socialAccountsTable)
    .where(and(eq(socialAccountsTable.userId, userId), eq(socialAccountsTable.platform, platform)));

  if (total >= MAX_PER_PLATFORM) {
    res.status(409).json({ error: "limit_reached", message: `You can add up to ${MAX_PER_PLATFORM} accounts only` });
    return;
  }

  const username = extractUsername(platform, profileLink);
  const verificationCode = generateCode();

  const [account] = await db
    .insert(socialAccountsTable)
    .values({ userId, platform, username, profileLink, verificationCode, verified: false })
    .returning();

  res.status(201).json({
    id: account.id,
    userId: account.userId,
    platform: account.platform,
    username: account.username,
    profileLink: account.profileLink,
    verificationCode: account.verificationCode,
    verified: account.verified,
    createdAt: account.createdAt,
  });
});

router.delete("/creator/accounts/:id", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;
  const id = parseInt(req.params.id, 10);

  if (isNaN(id)) {
    res.status(400).json({ error: "validation_error", message: "Invalid id" });
    return;
  }

  const [deleted] = await db
    .delete(socialAccountsTable)
    .where(and(eq(socialAccountsTable.id, id), eq(socialAccountsTable.userId, userId)))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "not_found", message: "Account not found" });
    return;
  }

  res.status(204).send();
});

router.get("/admin/verifications", requireAuth, async (req, res): Promise<void> => {
  if (req.user!.role !== "admin") {
    res.status(403).json({ error: "forbidden", message: "Admin access required" });
    return;
  }

  const accounts = await db
    .select({
      id: socialAccountsTable.id,
      userId: socialAccountsTable.userId,
      userName: usersTable.name,
      platform: socialAccountsTable.platform,
      username: socialAccountsTable.username,
      profileLink: socialAccountsTable.profileLink,
      verificationCode: socialAccountsTable.verificationCode,
      verified: socialAccountsTable.verified,
      createdAt: socialAccountsTable.createdAt,
    })
    .from(socialAccountsTable)
    .innerJoin(usersTable, eq(socialAccountsTable.userId, usersTable.id))
    .orderBy(socialAccountsTable.createdAt);

  res.json(accounts);
});

router.post("/admin/verifications/:id/verify", requireAuth, async (req, res): Promise<void> => {
  if (req.user!.role !== "admin") {
    res.status(403).json({ error: "forbidden", message: "Admin access required" });
    return;
  }

  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "validation_error", message: "Invalid id" });
    return;
  }

  const [account] = await db
    .update(socialAccountsTable)
    .set({ verified: true, verificationCode: null })
    .where(eq(socialAccountsTable.id, id))
    .returning();

  if (!account) {
    res.status(404).json({ error: "not_found", message: "Account not found" });
    return;
  }

  res.json({
    id: account.id,
    userId: account.userId,
    platform: account.platform,
    username: account.username,
    profileLink: account.profileLink,
    verificationCode: null,
    verified: account.verified,
    createdAt: account.createdAt,
  });
});

export default router;
