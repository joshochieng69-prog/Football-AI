import { desc, eq, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, generations, InsertGeneration, Generation, generationHistory, InsertGenerationHistory } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function createGeneration(data: InsertGeneration): Promise<Generation | null> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create generation: database not available");
    return null;
  }

  try {
    const result = await db.insert(generations).values(data);
    const id = result[0].insertId;
    const gen = await db.select().from(generations).where(eq(generations.id, id as number)).limit(1);
    return gen.length > 0 ? gen[0] : null;
  } catch (error) {
    console.error("[Database] Failed to create generation:", error);
    throw error;
  }
}

export async function getGenerationsByUserId(userId: number): Promise<Generation[]> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get generations: database not available");
    return [];
  }

  try {
    return await db.select().from(generations).where(eq(generations.userId, userId)).orderBy(desc(generations.createdAt));
  } catch (error) {
    console.error("[Database] Failed to get generations:", error);
    throw error;
  }
}

export async function getGenerationById(id: number): Promise<Generation | null> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get generation: database not available");
    return null;
  }

  try {
    const result = await db.select().from(generations).where(eq(generations.id, id)).limit(1);
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error("[Database] Failed to get generation:", error);
    throw error;
  }
}

export async function addToGenerationHistory(data: InsertGenerationHistory): Promise<void> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot add to history: database not available");
    return;
  }

  try {
    await db.insert(generationHistory).values(data);
  } catch (error) {
    console.error("[Database] Failed to add to history:", error);
    throw error;
  }
}

export async function getGenerationHistoryBySessionId(sessionId: string): Promise<Generation[]> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get history: database not available");
    return [];
  }

  try {
    const historyRecords = await db
      .select()
      .from(generationHistory)
      .where(eq(generationHistory.sessionId, sessionId))
      .orderBy(desc(generationHistory.createdAt));

    const genIds = historyRecords.map((h) => h.generationId);
    if (genIds.length === 0) return [];

    return await db.select().from(generations).where(inArray(generations.id, genIds));
  } catch (error) {
    console.error("[Database] Failed to get history:", error);
    throw error;
  }
}
