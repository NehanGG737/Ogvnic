import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { db, usersTable, creatorProfilesTable, brandProfilesTable } from "@workspace/db";
import { signToken } from "../lib/jwt";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

router.post("/auth/signup", async (req, res): Promise<void> => {
  const { name, email, password, role, businessType } = req.body;

  if (!name || !email || !password || !role) {
    res.status(400).json({ error: "validation_error", message: "name, email, password and role are required" });
    return;
  }

  if (!["creator", "brand"].includes(role)) {
    res.status(400).json({ error: "validation_error", message: "role must be creator or brand" });
    return;
  }

  if (password.length < 6) {
    res.status(400).json({ error: "validation_error", message: "password must be at least 6 characters" });
    return;
  }

  const existing = await db.select().from(usersTable).where(eq(usersTable.email, email.toLowerCase()));
  if (existing.length > 0) {
    res.status(409).json({ error: "conflict", message: "An account with this email already exists" });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 8);

  const [user] = await db.insert(usersTable).values({
    name,
    email: email.toLowerCase(),
    passwordHash,
    role,
    emailVerified: true,
    emailVerificationToken: null,
  }).returning();

  if (role === "creator") {
    await db.insert(creatorProfilesTable).values({ userId: user.id });
  } else if (role === "brand") {
    await db.insert(brandProfilesTable).values({ userId: user.id, businessType: businessType ?? null, niche: null });
  }

  const token = signToken({ userId: user.id, email: user.email, role: user.role });

  res.status(201).json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
      emailVerified: true,
    },
  });
});

router.post("/auth/login", async (req, res): Promise<void> => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({ error: "validation_error", message: "email and password are required" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email.toLowerCase()));

  if (!user) {
    res.status(401).json({ error: "unauthorized", message: "Invalid email or password" });
    return;
  }

  if (!user.passwordHash) {
    res.status(401).json({ error: "unauthorized", message: "Invalid email or password" });
    return;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "unauthorized", message: "Invalid email or password" });
    return;
  }

  const token = signToken({ userId: user.id, email: user.email, role: user.role });

  let niche: string | null = null;
  let businessType: string | null = null;

  if (user.role === "creator") {
    const [profile] = await db.select().from(creatorProfilesTable).where(eq(creatorProfilesTable.userId, user.id));
    niche = profile?.niche ?? null;
  } else if (user.role === "brand") {
    const [profile] = await db.select().from(brandProfilesTable).where(eq(brandProfilesTable.userId, user.id));
    businessType = profile?.businessType ?? null;
  }

  res.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
      emailVerified: true,
      niche,
      businessType,
    },
  });
});

router.get("/auth/me", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));

  if (!user) {
    res.status(401).json({ error: "unauthorized", message: "User not found" });
    return;
  }

  let niche: string | null = null;
  let businessType: string | null = null;
  let brandOnboardingCompleted = false;

  let verificationStatus: string | null = null;

  if (user.role === "creator") {
    const [profile] = await db.select().from(creatorProfilesTable).where(eq(creatorProfilesTable.userId, user.id));
    niche = profile?.niche ?? null;
    verificationStatus = profile?.verificationStatus ?? "pending";
  } else if (user.role === "brand") {
    const [profile] = await db.select().from(brandProfilesTable).where(eq(brandProfilesTable.userId, user.id));
    businessType = profile?.businessType ?? null;
    brandOnboardingCompleted = profile?.onboardingCompleted === "true";
  }

  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    emailVerified: true,
    niche,
    businessType,
    brandOnboardingCompleted,
    verificationStatus,
  });
});

export default router;
