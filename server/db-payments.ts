import { eq, and, gte, lte } from "drizzle-orm";
import { getDb } from "./db";
import { subscriptions, payments, generationUsage, InsertSubscription, InsertPayment, InsertGenerationUsage } from "../drizzle/schema";

export async function getUserSubscription(userId: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, userId))
    .limit(1);

  return result.length > 0 ? result[0] : null;
}

export async function createOrUpdateSubscription(data: InsertSubscription) {
  const db = await getDb();
  if (!db) return null;

  const existing = await getUserSubscription(data.userId);

  if (existing) {
    await db
      .update(subscriptions)
      .set(data)
      .where(eq(subscriptions.userId, data.userId));
  } else {
    await db.insert(subscriptions).values(data);
  }

  return getUserSubscription(data.userId);
}

export async function createPayment(data: InsertPayment) {
  const db = await getDb();
  if (!db) return null;

  const result = await db.insert(payments).values(data);
  return result;
}

export async function updatePaymentStatus(paymentId: number, status: "pending" | "completed" | "failed" | "refunded") {
  const db = await getDb();
  if (!db) return null;

  await db
    .update(payments)
    .set({ status, updatedAt: new Date() })
    .where(eq(payments.id, paymentId));
}

export async function getPaymentHistory(userId: number, limit: number = 10) {
  const db = await getDb();
  if (!db) return [];

  const result = await db
    .select()
    .from(payments)
    .where(eq(payments.userId, userId))
    .orderBy((t) => t.createdAt)
    .limit(limit);

  return result;
}

export async function getTodayGenerationCount(userId: number) {
  const db = await getDb();
  if (!db) return 0;

  const today = new Date().toISOString().split("T")[0];

  const result = await db
    .select()
    .from(generationUsage)
    .where(and(eq(generationUsage.userId, userId), eq(generationUsage.date, today)))
    .limit(1);

  return result.length > 0 ? result[0].count : 0;
}

export async function incrementGenerationCount(userId: number) {
  const db = await getDb();
  if (!db) return;

  const today = new Date().toISOString().split("T")[0];
  const existing = await db
    .select()
    .from(generationUsage)
    .where(and(eq(generationUsage.userId, userId), eq(generationUsage.date, today)))
    .limit(1);

  if (existing.length > 0) {
    await db
      .update(generationUsage)
      .set({ count: existing[0].count + 1, updatedAt: new Date() })
      .where(eq(generationUsage.id, existing[0].id));
  } else {
    await db.insert(generationUsage).values({
      userId,
      date: today,
      count: 1,
    });
  }
}

export async function getGenerationLimitForTier(tier: "free" | "pro" | "premium"): Promise<number> {
  const limits: Record<string, number> = {
    free: 2,
    pro: 20,
    premium: 999999, // Unlimited
  };
  return limits[tier] || 2;
}
