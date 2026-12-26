import "server-only";
import { and, count, desc, eq, inArray } from "drizzle-orm";
import { LIMITS } from "../config";
import { db } from "../db";
import { isUuid } from "../db/errors";
import { messages } from "../db/schema";

export const listMessages = (siteId: string) =>
  db().select().from(messages).where(eq(messages.siteId, siteId)).orderBy(desc(messages.createdAt)).limit(200);

export async function countUnread(siteId: string): Promise<number> {
  const [row] = await db()
    .select({ n: count() })
    .from(messages)
    .where(and(eq(messages.siteId, siteId), eq(messages.read, false)));
  return row?.n ?? 0;
}

export async function createMessage(input: typeof messages.$inferInsert) {
  await db().insert(messages).values(input);
  // Giữ tối đa N tin mỗi website để spam không làm phình database.
  const overflow = await db()
    .select({ id: messages.id })
    .from(messages)
    .where(eq(messages.siteId, input.siteId))
    .orderBy(desc(messages.createdAt))
    .offset(LIMITS.messagesPerSite)
    .limit(50);
  if (overflow.length) {
    await db().delete(messages).where(inArray(messages.id, overflow.map((m) => m.id)));
  }
}

export async function setMessageRead(siteId: string, id: string, read: boolean) {
  if (!isUuid(id)) return;
  await db().update(messages).set({ read }).where(and(eq(messages.id, id), eq(messages.siteId, siteId)));
}

export async function deleteMessage(siteId: string, id: string) {
  if (!isUuid(id)) return;
  await db().delete(messages).where(and(eq(messages.id, id), eq(messages.siteId, siteId)));
}
