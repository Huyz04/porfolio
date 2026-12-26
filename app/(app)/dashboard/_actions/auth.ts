"use server";

import { redirect } from "next/navigation";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { createSession, destroyOtherSessions, destroySession, requireUser } from "@/lib/auth/session";
import { personalMode } from "@/lib/config";
import { findUserByEmail, findUserById, hasUsers, insertUser, updatePasswordHash } from "@/lib/data/users";
import { isUniqueViolation } from "@/lib/db/errors";
import { rateLimit, resetRateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request";

export type AuthState = { error?: string; ok?: string; values?: { name?: string; email?: string } };

const field = (data: FormData, key: string) => String(data.get(key) ?? "");
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function register(_prev: AuthState, data: FormData): Promise<AuthState> {
  const name = field(data, "name").trim().slice(0, 80);
  const email = field(data, "email").trim().toLowerCase().slice(0, 200);
  const password = field(data, "password");
  const values = { name, email };

  if (name.length < 2) return { error: "Hãy nhập tên của bạn.", values };
  if (!EMAIL_RE.test(email)) return { error: "Email không hợp lệ.", values };
  if (password.length < 8 || password.length > 200) return { error: "Mật khẩu cần ít nhất 8 ký tự.", values };
  if (!rateLimit(`register:${await clientIp()}`, 10, 60 * 60 * 1000)) {
    return { error: "Bạn đăng ký quá nhiều lần, hãy thử lại sau.", values };
  }

  if (personalMode() && (await hasUsers())) return { error: "Website này đã có chủ. Hãy đăng nhập.", values };

  const taken = { error: "Email này đã được đăng ký. Hãy đăng nhập.", values };
  if (await findUserByEmail(email)) return taken;
  let userId: string;
  try {
    userId = await insertUser({ email, name, passwordHash: await hashPassword(password) });
  } catch (error) {
    if (isUniqueViolation(error)) return taken;
    throw error;
  }
  await createSession(userId);
  redirect("/");
}

export async function login(_prev: AuthState, data: FormData): Promise<AuthState> {
  const email = field(data, "email").trim().toLowerCase().slice(0, 200);
  const password = field(data, "password").slice(0, 200);
  const values = { email };

  const ip = await clientIp();
  if (!rateLimit(`login-ip:${ip}`, 30, 10 * 60 * 1000) || !rateLimit(`login:${email}`, 10, 10 * 60 * 1000)) {
    return { error: "Thử sai quá nhiều lần, hãy đợi vài phút.", values };
  }

  const user = await findUserByEmail(email);
  // Vẫn băm một lần khi email không tồn tại để thời gian phản hồi không tiết lộ email nào có tài khoản.
  const valid = user ? await verifyPassword(password, user.passwordHash) : (await hashPassword(password), false);
  if (!user || !valid) return { error: "Email hoặc mật khẩu không đúng.", values };

  resetRateLimit(`login:${email}`);
  await createSession(user.id);
  redirect("/");
}

export async function logout() {
  await destroySession();
  redirect("/login");
}

export async function changePassword(_prev: AuthState, data: FormData): Promise<AuthState> {
  const user = await requireUser();
  const current = field(data, "current").slice(0, 200);
  const next = field(data, "password");
  if (next.length < 8 || next.length > 200) return { error: "Mật khẩu mới cần ít nhất 8 ký tự." };
  if (!rateLimit(`password:${user.id}`, 10, 10 * 60 * 1000)) return { error: "Thử quá nhiều lần, hãy đợi vài phút." };

  const row = await findUserById(user.id);
  if (!row || !(await verifyPassword(current, row.passwordHash))) return { error: "Mật khẩu hiện tại không đúng." };
  await updatePasswordHash(user.id, await hashPassword(next));
  await destroyOtherSessions(user.id);
  return { ok: "Đã đổi mật khẩu. Các thiết bị khác đã được đăng xuất." };
}
