import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { db, usersTable, creatorProfilesTable, brandProfilesTable } from "@workspace/db";
import { signToken } from "../lib/jwt";
import { requireAuth } from "../middlewares/auth";

const GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const GOOGLE_USERINFO_URL = "https://www.googleapis.com/oauth2/v2/userinfo";

function getCallbackUrl(): string {
  if (process.env.GOOGLE_CALLBACK_URL) return process.env.GOOGLE_CALLBACK_URL;
  const domain = process.env.REPLIT_DEV_DOMAIN;
  if (domain) return `https://${domain}/api/auth/google/callback`;
  return `${process.env.FRONTEND_URL ?? "http://localhost:3000"}/api/auth/google/callback`;
}

function getFrontendUrl(): string {
  if (process.env.APP_URL) return process.env.APP_URL;
  const domain = process.env.REPLIT_DEV_DOMAIN;
  if (domain) return `https://${domain}`;
  return process.env.FRONTEND_URL ?? "http://localhost:3000";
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

  const [user] = await db.insert(usersTable).values({
    name,
    email: email.toLowerCase(),
    passwordHash,
    role,
  }).returning();

  if (role === "creator") {
    await db.insert(creatorProfilesTable).values({ userId: user.id, niche: niche ?? null });
  } else if (role === "brand") {
    await db.insert(brandProfilesTable).values({ userId: user.id, businessType: businessType ?? null, niche: null });
  }

  const token = signToken({ userId: user.id, email: user.email, role: user.role });

  const profileData = role === "creator"
    ? { niche: niche ?? null, businessType: null }
    : { niche: null, businessType: businessType ?? null };

  res.status(201).json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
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
    res.status(401).json({ error: "unauthorized", message: "This account uses Google sign-in. Please continue with Google." });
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
    niche,
    businessType,
    brandOnboardingCompleted,
  });
});

// ── Google OAuth ──────────────────────────────────────────────────────────────

router.get("/auth/google", (req, res): void => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    res.status(503).json({ error: "google_auth_unavailable", message: "Google login is not configured." });
    return;
  }

  const role = (req.query.role as string) || "creator";
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: getCallbackUrl(),
    response_type: "code",
    scope: "openid email profile",
    access_type: "offline",
    prompt: "select_account",
    state: role,
  });

  res.redirect(`${GOOGLE_AUTH_URL}?${params.toString()}`);
});

router.get("/auth/google/callback", async (req, res): Promise<void> => {
  const { code, state, error } = req.query as Record<string, string>;
  const frontendUrl = getFrontendUrl();

  if (error || !code) {
    res.redirect(`${frontendUrl}/login?error=google_cancelled`);
    return;
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    res.redirect(`${frontendUrl}/login?error=google_not_configured`);
    return;
  }

  try {
    // Exchange code for access token
    const tokenRes = await fetch(GOOGLE_TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: getCallbackUrl(),
        grant_type: "authorization_code",
      }).toString(),
    });

    if (!tokenRes.ok) {
      throw new Error("Failed to exchange code for token");
    }

    const tokenData = await tokenRes.json() as { access_token: string };

    // Get user info from Google
    const userInfoRes = await fetch(GOOGLE_USERINFO_URL, {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    if (!userInfoRes.ok) {
      throw new Error("Failed to fetch user info from Google");
    }

    const googleUser = await userInfoRes.json() as {
      id: string;
      email: string;
      name: string;
      picture?: string;
    };

    const role = (state === "brand" ? "brand" : "creator") as "creator" | "brand";

    // Find existing user by googleId or email
    const [existingByGoogle] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.googleId, googleUser.id));

    const [existingByEmail] = !existingByGoogle
      ? await db.select().from(usersTable).where(eq(usersTable.email, googleUser.email.toLowerCase()))
      : [null];

    let user = existingByGoogle ?? existingByEmail;

    if (user) {
      // Update googleId if not set
      if (!user.googleId) {
        await db.update(usersTable).set({ googleId: googleUser.id }).where(eq(usersTable.id, user.id));
      }
    } else {
      // Create new user
      [user] = await db.insert(usersTable).values({
        name: googleUser.name,
        email: googleUser.email.toLowerCase(),
        googleId: googleUser.id,
        role,
      }).returning();

      // Create profile
      if (role === "creator") {
        await db.insert(creatorProfilesTable).values({ userId: user.id, niche: null });
      } else {
        await db.insert(brandProfilesTable).values({ userId: user.id, businessType: null, niche: null });
      }
    }

    const token = signToken({ userId: user.id, email: user.email, role: user.role });

    res.redirect(
      `${frontendUrl}/google-callback?token=${encodeURIComponent(token)}&role=${user.role}&name=${encodeURIComponent(user.name)}`
    );
  } catch (err) {
    console.error("Google OAuth error:", err);
    res.redirect(`${frontendUrl}/login?error=google_failed`);
  }
});

export default router;
