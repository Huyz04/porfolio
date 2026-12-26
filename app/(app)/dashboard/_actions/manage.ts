"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { hashPassword } from "@/lib/auth/password";
import { destroyAllSessions, requireUser } from "@/lib/auth/session";
import { addDomain, removeDomain, verifyDomain } from "@/lib/data/domains";
import { deleteMessage, setMessageRead } from "@/lib/data/messages";
import { deleteSite, isSubdomainTaken, renameSubdomain, requireSite, setSiteStatus, setSiteSuspended } from "@/lib/data/sites";
import { findUserById, updatePasswordHash } from "@/lib/data/users";
import { isUniqueViolation, isUuid } from "@/lib/db/errors";
import { checkCustomDomain, checkSubdomainName } from "@/lib/hostnames";
import { rateLimit } from "@/lib/rate-limit";

export type ActionResult = { ok: boolean; message: string };

const done = () => revalidatePath("/", "layout");

/* ---------- Xuất bản ---------- */

export async function setPublished(siteId: string, publish: boolean): Promise<ActionResult> {
  const { site } = await requireSite(siteId);
  if (publish && site.suspended) return { ok: false, message: "Website đang bị tạm ngưng, hãy liên hệ quản trị." };
  await setSiteStatus(site.id, Boolean(publish));
  done();
  return { ok: true, message: publish ? "Website đã được xuất bản." : "Đã ngừng hiển thị công khai." };
}

/* ---------- Địa chỉ & tên miền ---------- */

export async function changeSubdomain(siteId: string, input: string): Promise<ActionResult> {
  const { site } = await requireSite(siteId);
  const check = checkSubdomainName(input);
  if (!check.ok) return { ok: false, message: check.reason };
  if (check.name === site.subdomain) return { ok: true, message: "Địa chỉ không thay đổi." };
  if (!rateLimit(`rename:${site.id}`, 5, 60 * 60 * 1000)) return { ok: false, message: "Bạn đổi địa chỉ quá nhiều lần, thử lại sau." };

  const taken = { ok: false, message: "Địa chỉ này đã có người dùng." };
  if (await isSubdomainTaken(check.name, site.id)) return taken;
  try {
    await renameSubdomain(site.id, site.subdomain, check.name);
  } catch (error) {
    if (isUniqueViolation(error)) return taken;
    throw error;
  }
  done();
  return { ok: true, message: "Đã đổi địa chỉ. Địa chỉ cũ tự chuyển sang địa chỉ mới." };
}

export async function addCustomDomain(siteId: string, input: string): Promise<ActionResult> {
  const { site } = await requireSite(siteId);
  const check = checkCustomDomain(input);
  if (!check.ok) return { ok: false, message: check.reason };
  const error = await addDomain(site.id, check.name);
  if (error) return { ok: false, message: error };
  done();
  return { ok: true, message: "Đã thêm. Hãy tạo các bản ghi DNS trong bảng rồi bấm Kiểm tra." };
}

export async function verifyCustomDomain(siteId: string, domainId: string): Promise<ActionResult> {
  const { site } = await requireSite(siteId);
  if (!rateLimit(`verify:${site.id}`, 20, 10 * 60 * 1000)) return { ok: false, message: "Bạn kiểm tra quá nhiều lần, thử lại sau ít phút." };
  const result = await verifyDomain(site.id, domainId);
  done();
  return result;
}

export async function removeCustomDomain(siteId: string, domainId: string): Promise<ActionResult> {
  const { site } = await requireSite(siteId);
  await removeDomain(site.id, domainId);
  done();
  return { ok: true, message: "Đã gỡ tên miền." };
}

/* ---------- Xoá website ---------- */

export async function removeSite(siteId: string, confirmation: string): Promise<ActionResult> {
  const { site } = await requireSite(siteId);
  if (String(confirmation ?? "").trim().toLowerCase() !== site.subdomain) {
    return { ok: false, message: `Hãy gõ đúng "${site.subdomain}" để xác nhận.` };
  }
  await deleteSite(site.id);
  done();
  redirect("/");
}

/* ---------- Tin nhắn ---------- */

export async function markMessage(siteId: string, messageId: string, read: boolean) {
  const { site } = await requireSite(siteId);
  await setMessageRead(site.id, messageId, Boolean(read));
  done();
}

export async function removeMessage(siteId: string, messageId: string) {
  const { site } = await requireSite(siteId);
  await deleteMessage(site.id, messageId);
  done();
}

/* ---------- Quản trị nền tảng ---------- */

async function requireAdmin() {
  const user = await requireUser();
  if (!user.isAdmin) notFound();
  return user;
}

export async function suspendSite(siteId: string, suspended: boolean): Promise<ActionResult> {
  await requireAdmin();
  if (!isUuid(siteId)) return { ok: false, message: "Không tìm thấy website." };
  await setSiteSuspended(siteId, Boolean(suspended));
  done();
  return { ok: true, message: suspended ? "Đã tạm ngưng website." : "Đã mở lại website." };
}

/** Tạo mật khẩu tạm cho khách quên mật khẩu (quản trị gửi lại cho khách qua kênh riêng). */
export async function resetUserPassword(userId: string): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!isUuid(userId) || userId === admin.id) return { ok: false, message: "Dùng trang Tài khoản để đổi mật khẩu của bạn." };
  const user = await findUserById(userId);
  if (!user) return { ok: false, message: "Không tìm thấy người dùng." };
  const password = randomBytes(9).toString("base64url");
  await updatePasswordHash(user.id, await hashPassword(password));
  await destroyAllSessions(user.id);
  return { ok: true, message: `Mật khẩu tạm của ${user.email}: ${password}` };
}
