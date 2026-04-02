import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { db, usersTable, creatorProfilesTable, brandProfilesTable } from "@workspace/db";
import { signToken } from "../lib/jwt";
import { requireAuth } from "../middlewares/auth";
import { sendVerificationEmail } from "../lib/email";

function getFrontendUrl(): string {
  if (process.env.APP_URL) return process.env.APP_URL;
  const domain = process.env.REPLIT_DEV_DOMAIN;
  if (domain) return `https://${domain}`;
  return process.env.FRONTEND_URL ?? "http://localhost:3000";
}

function generateVerificationToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

const router: IRouter = Router();

router.post("/auth/signup", async (req, res): Promise<void> => {
  const { name, email, password, role, niche, businessType } = req.body;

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
  const emailVerificationToken = generateVerificationToken();

  const [user] = await db.insert(usersTable).values({
    name,
    email: email.toLowerCase(),
    passwordHash,
    role,
    emailVerified: false,
    emailVerificationToken,
  }).returning();

  if (role === "creator") {
    await db.insert(creatorProfilesTable).values({ userId: user.id, niche: niche ?? null });
  } else if (role === "brand") {
    await db.insert(brandProfilesTable).values({ userId: user.id, businessType: businessType ?? null, niche: null });
  }

  // Send verification email (logs to console if SMTP not configured)
  try {
    await sendVerificationEmail(user.email, user.name, emailVerificationToken);
  } catch (err) {
    console.error("Failed to send verification email:", err);
  }

  const profileData = role === "creator"
    ? { niche: niche ?? null, businessType: null }
    : { niche: null, businessType: businessType ?? null };

  // Return a limited token (user must verify email before logging in)
  const token = signToken({ userId: user.id, email: user.email, role: user.role });

  res.status(201).json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
      emailVerified: false,
      ...profileData,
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

  if (!user.emailVerified) {
    res.status(403).json({
      error: "email_not_verified",
      message: "Please verify your email address before logging in.",
      email: user.email,
    });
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
      emailVerified: user.emailVerified,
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

  if (user.role === "creator") {
    const [profile] = await db.select().from(creatorProfilesTable).where(eq(creatorProfilesTable.userId, user.id));
    niche = profile?.niche ?? null;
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
    emailVerified: user.emailVerified,
    niche,
    businessType,
    brandOnboardingCompleted,
  });
});

// ── Email Verification ────────────────────────────────────────────────────────

router.get("/auth/verify-email", async (req, res): Promise<void> => {
  const { token } = req.query as { token?: string };
  const frontendUrl = getFrontendUrl();

  if (!token) {
    res.redirect(`${frontendUrl}/verify-email?error=missing_token`);
    return;
  }

  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.emailVerificationToken, token));

  if (!user) {
    res.redirect(`${frontendUrl}/verify-email?error=invalid_token`);
    return;
  }

  if (user.emailVerified) {
    // Already verified — just redirect to login
    res.redirect(`${frontendUrl}/login?verified=already`);
    return;
  }

  await db
    .update(usersTable)
    .set({ emailVerified: true, emailVerificationToken: null })
    .where(eq(usersTable.id, user.id));

  const jwt = signToken({ userId: user.id, email: user.email, role: user.role });

  res.redirect(`${frontendUrl}/verify-email?success=1&token=${encodeURIComponent(jwt)}&role=${user.role}`);
});

router.post("/auth/resend-verification", async (req, res): Promise<void> => {
  const { email } = req.body;

  if (!email) {
    res.status(400).json({ error: "validation_error", message: "email is required" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email.toLowerCase()));

  if (!user) {
    // Don't reveal whether the email exists
    res.json({ message: "If that email is registered, a verification link has been sent." });
    return;
  }

  if (user.emailVerified) {
    res.json({ message: "Email is already verified. Please log in." });
    return;
  }

  const newToken = generateVerificationToken();
  await db.update(usersTable).set({ emailVerificationToken: newToken }).where(eq(usersTable.id, user.id));

  try {
    await sendVerificationEmail(user.email, user.name, newToken);
  } catch (err) {
    console.error("Failed to resend verification email:", err);
  }

  res.json({ message: "Verification email sent." });
});

export default router;
