import "server-only";
import { eq } from "drizzle-orm";
import { db } from "../db";
import { users } from "../db/schema";

/** Chế độ cá nhân chỉ cho đăng ký khi chưa có tài khoản nào (chủ website). */
export async function hasUsers(): Promise<boolean> {
  const [row] = await db().select({ id: users.id }).from(users).limit(1);
  return Boolean(row);
}

export async function findUserByEmail(email: string) {
  const [row] = await db().select().from(users).where(eq(users.email, email)).limit(1);
  return row ?? null;
}

export async function findUserById(id: string) {
  const [row] = await db().select().from(users).where(eq(users.id, id)).limit(1);
  return row ?? null;
}

export async function insertUser(input: { email: string; name: string; passwordHash: string }) {
  const [row] = await db().insert(users).values(input).returning({ id: users.id });
  return row.id;
}

export async function updatePasswordHash(userId: string, passwordHash: string) {
  await db().update(users).set({ passwordHash }).where(eq(users.id, userId));
}
