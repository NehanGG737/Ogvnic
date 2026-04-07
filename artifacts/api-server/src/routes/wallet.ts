import { Router, type IRouter } from "express";
import { eq, and, desc, count, sum, lt } from "drizzle-orm";
import {
  db,
  walletsTable,
  transactionsTable,
  withdrawalRequestsTable,
  notificationsTable,
  usersTable,
  submissionsTable,
  campaignsTable,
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

// GET /api/wallet
router.get("/wallet", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;
  const wallet = await getOrCreateWallet(userId);

  const [pendingWithdrawal] = await db
    .select({ total: sum(withdrawalRequestsTable.amount) })
    .from(withdrawalRequestsTable)
    .where(and(
      eq(withdrawalRequestsTable.userId, userId),
      eq(withdrawalRequestsTable.status, "pending"),
    ));

  res.json({
    balance: Number(wallet.balance),
    pendingBalance: Number(wallet.pendingBalance),
    totalEarned: Number(wallet.totalEarned),
    pendingWithdrawal: Number(pendingWithdrawal?.total ?? 0),
    updatedAt: wallet.updatedAt,
  });
});

// GET /api/wallet/transactions
router.get("/wallet/transactions", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;
  const page = Math.max(1, parseInt(String(req.query.page ?? "1"), 10));
  const limit = Math.min(50, Math.max(1, parseInt(String(req.query.limit ?? "20"), 10)));
  const offset = (page - 1) * limit;

  const [{ total }] = await db
    .select({ total: count() })
    .from(transactionsTable)
    .where(eq(transactionsTable.userId, userId));

  const transactions = await db
    .select()
    .from(transactionsTable)
    .where(eq(transactionsTable.userId, userId))
    .orderBy(desc(transactionsTable.createdAt))
    .limit(limit)
    .offset(offset);

  res.json({
    transactions: transactions.map(t => ({
      id: t.id,
      amount: Number(t.amount),
      type: t.type,
      status: t.status,
      description: t.description,
      createdAt: t.createdAt,
    })),
    total: Number(total ?? 0),
    page,
    limit,
  });
});

// POST /api/wallet/withdraw
router.post("/wallet/withdraw", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;
  const { amount, upiId, bankName, accountNumber, ifscCode } = req.body;

  if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
    res.status(400).json({ error: "validation_error", message: "Invalid withdrawal amount" });
    return;
  }
  if (Number(amount) < 500) {
    res.status(400).json({ error: "validation_error", message: "Minimum withdrawal amount is ₹500" });
    return;
  }
  if (!upiId && (!bankName || !accountNumber || !ifscCode)) {
    res.status(400).json({ error: "validation_error", message: "Provide UPI ID or complete bank details (bank name, account number, IFSC code)" });
    return;
  }

  const wallet = await getOrCreateWallet(userId);
  if (Number(wallet.balance) < Number(amount)) {
    res.status(400).json({ error: "insufficient_funds", message: `Insufficient balance. Available: ₹${Number(wallet.balance)}` });
    return;
  }

  const [pendingWithdrawal] = await db
    .select()
    .from(withdrawalRequestsTable)
    .where(and(eq(withdrawalRequestsTable.userId, userId), eq(withdrawalRequestsTable.status, "pending")));
  if (pendingWithdrawal) {
    res.status(409).json({ error: "conflict", message: "You already have a pending withdrawal request" });
    return;
  }

  const [withdrawal] = await db.transaction(async (tx) => {
    const [wr] = await tx.insert(withdrawalRequestsTable).values({
      userId,
      amount: String(amount),
      upiId: upiId || null,
      bankName: bankName || null,
      accountNumber: accountNumber || null,
      ifscCode: ifscCode || null,
      status: "pending",
    }).returning();

    await tx.update(walletsTable).set({
      balance: String(Math.round((Number(wallet.balance) - Number(amount)) * 100) / 100),
      pendingBalance: String(Math.round((Number(wallet.pendingBalance) + Number(amount)) * 100) / 100),
      updatedAt: new Date(),
    }).where(eq(walletsTable.userId, userId));

    await tx.insert(transactionsTable).values({
      userId,
      amount: String(amount),
      type: "withdrawal",
      status: "pending",
      description: `Withdrawal request via ${upiId ? "UPI" : "Bank Transfer"}`,
      withdrawalRequestId: wr.id,
    });

    await tx.insert(notificationsTable).values({
      userId,
      type: "withdrawal_requested",
      message: `Withdrawal of ₹${amount} requested. Pending admin approval.`,
    });

    return [wr];
  });

  res.status(201).json({
    id: withdrawal.id,
    amount: Number(withdrawal.amount),
    status: withdrawal.status,
    createdAt: withdrawal.createdAt,
  });
});

// GET /api/admin/withdrawals
router.get("/admin/withdrawals", requireAuth, async (req, res): Promise<void> => {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.user!.userId));
  if (!user || user.role !== "admin") {
    res.status(403).json({ error: "forbidden", message: "Admin only" });
    return;
  }

  const rows = await db
    .select({
      req: withdrawalRequestsTable,
      creatorName: usersTable.name,
      creatorEmail: usersTable.email,
    })
    .from(withdrawalRequestsTable)
    .innerJoin(usersTable, eq(withdrawalRequestsTable.userId, usersTable.id))
    .orderBy(desc(withdrawalRequestsTable.createdAt));

  res.json(rows.map(({ req: w, creatorName, creatorEmail }) => ({
    id: w.id,
    userId: w.userId,
    creatorName,
    creatorEmail,
    amount: Number(w.amount),
    upiId: w.upiId ?? null,
    bankName: w.bankName ?? null,
    accountNumber: w.accountNumber ?? null,
    ifscCode: w.ifscCode ?? null,
    status: w.status,
    adminNote: w.adminNote ?? null,
    createdAt: w.createdAt,
    updatedAt: w.updatedAt,
  })));
});

// POST /api/admin/withdrawals/:id/approve
router.post("/admin/withdrawals/:id/approve", requireAuth, async (req, res): Promise<void> => {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.user!.userId));
  if (!user || user.role !== "admin") {
    res.status(403).json({ error: "forbidden", message: "Admin only" });
    return;
  }

  const wId = parseInt(req.params.id, 10);
  if (isNaN(wId)) { res.status(400).json({ error: "validation_error", message: "Invalid id" }); return; }

  const [withdrawal] = await db.select().from(withdrawalRequestsTable).where(eq(withdrawalRequestsTable.id, wId));
  if (!withdrawal) { res.status(404).json({ error: "not_found", message: "Withdrawal request not found" }); return; }
  if (withdrawal.status !== "pending") { res.status(409).json({ error: "conflict", message: "Withdrawal is not pending" }); return; }

  const [updated] = await db.update(withdrawalRequestsTable)
    .set({ status: "approved", updatedAt: new Date() })
    .where(eq(withdrawalRequestsTable.id, wId))
    .returning();

  await db.insert(notificationsTable).values({
    userId: withdrawal.userId,
    type: "withdrawal_approved",
    message: `Your withdrawal of ₹${Number(withdrawal.amount)} has been approved. Payment is being processed.`,
  });

  res.json({ id: updated.id, status: updated.status });
});

// POST /api/admin/withdrawals/:id/reject
router.post("/admin/withdrawals/:id/reject", requireAuth, async (req, res): Promise<void> => {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.user!.userId));
  if (!user || user.role !== "admin") {
    res.status(403).json({ error: "forbidden", message: "Admin only" });
    return;
  }

  const wId = parseInt(req.params.id, 10);
  if (isNaN(wId)) { res.status(400).json({ error: "validation_error", message: "Invalid id" }); return; }

  const { note } = req.body;
  const [withdrawal] = await db.select().from(withdrawalRequestsTable).where(eq(withdrawalRequestsTable.id, wId));
  if (!withdrawal) { res.status(404).json({ error: "not_found", message: "Withdrawal request not found" }); return; }
  if (withdrawal.status !== "pending") { res.status(409).json({ error: "conflict", message: "Withdrawal is not pending" }); return; }

  const updated = await db.transaction(async (tx) => {
    const [upd] = await tx.update(withdrawalRequestsTable)
      .set({ status: "rejected", adminNote: note || null, updatedAt: new Date() })
      .where(eq(withdrawalRequestsTable.id, wId))
      .returning();

    const wallet = await getOrCreateWallet(withdrawal.userId, tx);
    await tx.update(walletsTable).set({
      balance: String(Math.round((Number(wallet.balance) + Number(withdrawal.amount)) * 100) / 100),
      pendingBalance: String(Math.max(0, Math.round((Number(wallet.pendingBalance) - Number(withdrawal.amount)) * 100) / 100)),
      updatedAt: new Date(),
    }).where(eq(walletsTable.userId, withdrawal.userId));

    await tx.update(transactionsTable)
      .set({ status: "failed" })
      .where(eq(transactionsTable.withdrawalRequestId, wId));

    await tx.insert(notificationsTable).values({
      userId: withdrawal.userId,
      type: "withdrawal_rejected",
      message: `Your withdrawal of ₹${Number(withdrawal.amount)} was rejected.${note ? ` Reason: ${note}` : " Funds have been returned to your wallet."}`,
    });

    return upd;
  });

  res.json({ id: updated.id, status: updated.status });
});

// POST /api/admin/withdrawals/:id/mark-paid
router.post("/admin/withdrawals/:id/mark-paid", requireAuth, async (req, res): Promise<void> => {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.user!.userId));
  if (!user || user.role !== "admin") {
    res.status(403).json({ error: "forbidden", message: "Admin only" });
    return;
  }

  const wId = parseInt(req.params.id, 10);
  if (isNaN(wId)) { res.status(400).json({ error: "validation_error", message: "Invalid id" }); return; }

  const [withdrawal] = await db.select().from(withdrawalRequestsTable).where(eq(withdrawalRequestsTable.id, wId));
  if (!withdrawal) { res.status(404).json({ error: "not_found", message: "Withdrawal request not found" }); return; }
  if (withdrawal.status !== "approved") { res.status(409).json({ error: "conflict", message: "Withdrawal must be approved before marking paid" }); return; }

  const updated = await db.transaction(async (tx) => {
    const [upd] = await tx.update(withdrawalRequestsTable)
      .set({ status: "paid", updatedAt: new Date() })
      .where(eq(withdrawalRequestsTable.id, wId))
      .returning();

    const wallet = await getOrCreateWallet(withdrawal.userId, tx);
    await tx.update(walletsTable).set({
      pendingBalance: String(Math.max(0, Math.round((Number(wallet.pendingBalance) - Number(withdrawal.amount)) * 100) / 100)),
      updatedAt: new Date(),
    }).where(eq(walletsTable.userId, withdrawal.userId));

    await tx.update(transactionsTable)
      .set({ status: "completed" })
      .where(eq(transactionsTable.withdrawalRequestId, wId));

    await tx.insert(notificationsTable).values({
      userId: withdrawal.userId,
      type: "payment_completed",
      message: `Your withdrawal of ₹${Number(withdrawal.amount)} has been paid successfully!`,
    });

    return upd;
  });

  res.json({ id: updated.id, status: updated.status });
});

// GET /api/notifications — returns only unread; lazily purges read ones older than 24h
router.get("/notifications", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;

  // Purge read notifications older than 24 hours (lazy cleanup)
  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  await db
    .delete(notificationsTable)
    .where(
      and(
        eq(notificationsTable.read, true),
        lt(notificationsTable.createdAt, oneDayAgo)
      )
    );

  const notifications = await db
    .select()
    .from(notificationsTable)
    .where(and(eq(notificationsTable.userId, userId), eq(notificationsTable.read, false)))
    .orderBy(desc(notificationsTable.createdAt))
    .limit(30);

  res.json(notifications.map(n => ({
    id: n.id,
    type: n.type,
    title: n.title ?? null,
    message: n.message,
    read: n.read,
    createdAt: n.createdAt,
  })));
});

// PATCH /api/notifications/:id/read — mark single notification as read
router.patch("/notifications/:id/read", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;
  const notifId = parseInt(req.params.id, 10);
  if (isNaN(notifId)) {
    res.status(400).json({ error: "validation_error", message: "Invalid notification id" });
    return;
  }

  const [updated] = await db
    .update(notificationsTable)
    .set({ read: true })
    .where(and(eq(notificationsTable.id, notifId), eq(notificationsTable.userId, userId)))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "not_found", message: "Notification not found" });
    return;
  }

  res.json({ id: updated.id, read: updated.read });
});

// PATCH /api/notifications/read-all — mark all notifications as read
router.patch("/notifications/read-all", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;
  await db
    .update(notificationsTable)
    .set({ read: true })
    .where(and(eq(notificationsTable.userId, userId), eq(notificationsTable.read, false)));

  res.json({ success: true });
});

export default router;
