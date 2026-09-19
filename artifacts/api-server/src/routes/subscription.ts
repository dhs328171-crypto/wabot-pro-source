import { Router, type IRouter } from "express";
import { db, subscriptionsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import crypto from "crypto";

const router: IRouter = Router();

function getSubscriptionStatus(sub: typeof subscriptionsTable.$inferSelect | null) {
  if (!sub) {
    return { hasSubscription: false, isActive: false, plan: null, status: null, trialEndsAt: null, expiresAt: null, daysLeft: null };
  }

  const now = new Date();
  let isActive = false;
  let daysLeft: number | null = null;

  if (sub.status === "trial" && sub.trialEndsAt) {
    isActive = sub.trialEndsAt > now;
    if (isActive) {
      daysLeft = Math.ceil((sub.trialEndsAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    }
  } else if (sub.status === "active" && sub.expiresAt) {
    isActive = sub.expiresAt > now;
    if (isActive) {
      daysLeft = Math.ceil((sub.expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    }
  }

  return {
    hasSubscription: true,
    isActive,
    plan: sub.plan,
    status: sub.status,
    trialEndsAt: sub.trialEndsAt ? sub.trialEndsAt.toISOString() : null,
    expiresAt: sub.expiresAt ? sub.expiresAt.toISOString() : null,
    daysLeft,
  };
}

router.get("/", async (req, res) => {
  const userId = req.user!.id;
  const [sub] = await db.select().from(subscriptionsTable).where(eq(subscriptionsTable.userId, userId));
  res.json(getSubscriptionStatus(sub ?? null));
});

router.post("/", async (req, res) => {
  const userId = req.user!.id;
  const [existing] = await db.select().from(subscriptionsTable).where(eq(subscriptionsTable.userId, userId));

  if (existing) {
    return res.json(getSubscriptionStatus(existing));
  }

  const trialEndsAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const [created] = await db.insert(subscriptionsTable).values({
    id: crypto.randomUUID(),
    userId,
    plan: "trial",
    status: "trial",
    trialEndsAt,
  }).returning();

  return res.json(getSubscriptionStatus(created));
});

export default router;
