import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt, lt, ne } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { protocol } from "../config";
import { db } from "../db";
import { sessions, users } from "../db/schema";

const COOKIE = "sid";
const TTL_MS = 1000 * 60 * 60 * 24 * 30;

export interface User {
  id: string;
  email: string;
  name: string;
  isAdmin: boolean;
}

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + TTL_MS);
  await db().delete(sessions).where(lt(sessions.expiresAt, new Date()));
  await db().insert(sessions).values({ tokenHash: hashToken(token), userId, expiresAt });
  // Cookie không đặt thuộc tính domain: chỉ gửi tới app.<domain>, website của khách không đọc được.
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: protocol() === "https",
    path: "/",
    expires: expiresAt,
  });
}

export const getUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [row] = await db()
    .select({ id: users.id, email: users.email, name: users.name, isAdmin: users.isAdmin })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.tokenHash, hashToken(token)), gt(sessions.expiresAt, new Date())))
    .limit(1);
  return row ?? null;
});

export async function requireUser(): Promise<User> {
  const user = await getUser();
  if (!user) redirect("/login");
  return user;
}

export async function destroySession() {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (token) await db().delete(sessions).where(eq(sessions.tokenHash, hashToken(token)));
  store.delete(COOKIE);
}

/** Đổi/đặt lại mật khẩu: đăng xuất các phiên khác. */
export async function destroyOtherSessions(userId: string) {
  const token = (await cookies()).get(COOKIE)?.value;
  const own = token ? ne(sessions.tokenHash, hashToken(token)) : undefined;
  await db().delete(sessions).where(and(eq(sessions.userId, userId), own));
}

export async function destroyAllSessions(userId: string) {
  await db().delete(sessions).where(eq(sessions.userId, userId));
}
