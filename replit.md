# Workspace

## Overview

pnpm workspace monorepo using TypeScript. **OGVNIC** — a Creator-Brand Marketplace platform where creators earn money by posting short-form content (YouTube Shorts / Instagram Reels) and brands pay creators based on performance (₹ per 1000 views). Logo stored at `artifacts/marketplace/public/ogvnic-logo.png`.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Auth**: JWT (jsonwebtoken) + bcryptjs

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   └── marketplace/        # React + Vite frontend
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts (single workspace package)
│   └── src/                # Individual .ts scripts, run via `pnpm --filter @workspace/scripts run <script>`
├── pnpm-workspace.yaml     # pnpm workspace (artifacts/*, lib/*, lib/integrations/*, scripts)
├── tsconfig.base.json      # Shared TS options (composite, bundler resolution, es2022)
├── tsconfig.json           # Root TS project references
└── package.json            # Root package with hoisted devDeps
```

## User Roles

- **Creator**: Earns money by posting short-form content. Redirected to `/dashboard/creator` after login.
- **Brand**: Launches campaigns and pays creators per 1000 views. Redirected to `/dashboard/brand` after login.
- **Admin**: Full platform admin with campaign/user/withdrawal management. Login at `/admin-secure` with `admin@kriya.com` / `admin123`.

## Authentication

- JWT-based, stored in `localStorage` under key `marketplace_token`
- `POST /api/auth/signup` — creates user + profile, returns JWT + user
- `POST /api/auth/login` — returns JWT + user
- `GET /api/auth/me` — requires Bearer token, returns current user

## Database Schema

- `users` — id, name, email, password_hash, role (creator/brand/admin), created_at
- `creator_profiles` — id, user_id, niche, created_at
- `brand_profiles` — id, user_id, business_type, niche, logo_url (nullable, base64), is_verified (boolean, admin-toggled), created_at
- `campaigns` — brand campaigns with platform, niche, budget, payout_per_1000_views, deadline
- `applications` — creator applications to campaigns (applied/approved/rejected)
- `submissions` — content submissions for approved applications (YouTube/Instagram URL, views tracking)
- `wallets` — creator wallet (balance, pending_balance, total_earned)
- `transactions` — wallet transaction ledger (earnings, withdrawals)
- `withdrawal_requests` — creator payout requests (pending/approved/rejected/paid)
- `notifications` — in-app notifications for creators

## Frontend Pages

- `/` — Landing page
- `/login` — Login form
- `/signup` — Signup with role selection (Creator or Brand)
- `/onboarding/creator` — Creator onboarding form (name, niche, platform, experience level)
- `/dashboard/creator` — Creator dashboard (protected, redirects to onboarding if not completed)
- `/dashboard/brand` — Brand dashboard (protected)
- `/discover` — Browse campaigns (placeholder)
- `/wallet` — Withdraw funds (placeholder)
- `/analytics` — Analytics report (placeholder)
- `/accounts` — Social account connection + verification (Instagram / YouTube, max 5 each)
- `/admin/verifications` — Admin panel to manually verify creator social accounts
- `/brand/create-campaign` — Brand campaign creation form (platform, niche, budget, ₹/1K views min ₹30, deadline)
- `/brand/my-campaigns` — Brand's campaign list with per-campaign applicant panel (approve/reject with reasons)
- `/discover` — Live campaign grid for creators with apply/already-applied state, paginated lazy load
- `/creator/applications` — Creator's full applications list grouped by status (Approved/Pending/Rejected), with Submit Content dialog for approved apps
- `/wallet` — Creator wallet: balance, withdrawal dialog (₹500 min), paginated transaction history
- `/admin/withdrawals` — Admin panel for approving/rejecting/marking paid creator withdrawals

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references. This means:

- **Always typecheck from the root** — run `pnpm run typecheck` (which runs `tsc --build --emitDeclarationOnly`). This builds the full dependency graph so that cross-package imports resolve correctly. Running `tsc` inside a single package will fail if its dependencies haven't been built yet.
- **`emitDeclarationOnly`** — we only emit `.d.ts` files during typecheck; actual JS bundling is handled by esbuild/tsx/vite...etc, not `tsc`.
- **Project references** — when package A depends on package B, A's `tsconfig.json` must list B in its `references` array. `tsc --build` uses this to determine build order and skip up-to-date packages.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages that define it
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## Packages

### `artifacts/marketplace` (`@workspace/marketplace`)

React + Vite frontend. Uses Wouter for routing. Auth token in localStorage. Calls `/api/*` endpoints.

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server. Routes live in `src/routes/` and use `@workspace/api-zod` for validation and `@workspace/db` for persistence.

- `src/lib/jwt.ts` — JWT sign/verify helpers
- `src/middlewares/auth.ts` — `requireAuth` middleware
- `src/routes/auth.ts` — signup, login, /me
- `src/routes/dashboard.ts` — creator and brand dashboard stubs
- `pnpm --filter @workspace/api-server run dev` — run the dev server

### `lib/db` (`@workspace/db`)

Database layer using Drizzle ORM with PostgreSQL. Exports a Drizzle client instance and schema models.

- `src/schema/users.ts` — users table with role enum
- `src/schema/creator_profiles.ts` — creator profile linked to user
- `src/schema/brand_profiles.ts` — brand profile linked to user
- `pnpm --filter @workspace/db run push` — push schema to DB

### `lib/api-spec` (`@workspace/api-spec`)

Owns the OpenAPI 3.1 spec (`openapi.yaml`) and the Orval config.

Run codegen: `pnpm --filter @workspace/api-spec run codegen`

### `lib/api-zod` (`@workspace/api-zod`)

Generated Zod schemas from the OpenAPI spec.

### `lib/api-client-react` (`@workspace/api-client-react`)

Generated React Query hooks and fetch client from the OpenAPI spec.
