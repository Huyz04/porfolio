"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { LIMITS, personalMode } from "@/lib/config";
import { countSites, insertSite, isSubdomainTaken } from "@/lib/data/sites";
import { isUniqueViolation } from "@/lib/db/errors";
import { checkSubdomainName, suggestSubdomain, type NameCheck } from "@/lib/hostnames";
import { createContent } from "@/lib/presets";
import { rateLimit } from "@/lib/rate-limit";

/** Kiểm tra địa chỉ còn trống không (gọi khi khách đang gõ). */
export async function checkSubdomain(input: string, siteId?: string): Promise<NameCheck> {
  const user = await requireUser();
  if (!rateLimit(`check:${user.id}`, 120, 60 * 1000)) return { ok: false, reason: "Bạn thao tác quá nhanh." };
  const check = checkSubdomainName(input);
  if (!check.ok) return check;
  if (await isSubdomainTaken(check.name, siteId)) return { ok: false, reason: "Địa chỉ này đã có người dùng." };
  return check;
}

export interface WizardInput {
  kind: string;
  name: string;
  role: string;
  subdomain: string;
  languages: string;
  color: string;
  phone: string;
}

export async function createSite(input: WizardInput): Promise<{ error: string }> {
  const user = await requireUser();
  const personal = personalMode();
  const max = personal ? 1 : LIMITS.sitesPerUser();
  if ((personal || !user.isAdmin) && (await countSites(user.id)) >= max) {
    return { error: personal ? "Bạn đã có website rồi." : `Mỗi tài khoản tạo tối đa ${max} website.` };
  }

  const name = String(input.name ?? "").trim().slice(0, 80);
  if (name.length < 2) return { error: "Hãy nhập tên." };
  // Chế độ cá nhân không dùng subdomain; vẫn ghi một tên hợp lệ để sau này bật nhiều khách được ngay.
  const suggested = checkSubdomainName(suggestSubdomain(name));
  const check = personal ? (suggested.ok ? suggested : checkSubdomainName("portfolio")) : checkSubdomainName(input.subdomain);
  if (!check.ok) return { error: check.reason };
  if (await isSubdomainTaken(check.name)) return { error: "Địa chỉ này đã có người dùng." };

  const kind = !personal && input.kind === "business" ? "business" : "personal";
  const languages = input.languages === "en" || input.languages === "both" ? input.languages : "vi";
  const content = createContent({
    kind,
    name,
    role: String(input.role ?? "").trim().slice(0, 120),
    languages,
    color: String(input.color ?? ""),
    email: user.email,
    phone: String(input.phone ?? "").trim().slice(0, 30),
  });

  let siteId: string;
  try {
    siteId = await insertSite(user.id, check.name, kind, content);
  } catch (error) {
    if (isUniqueViolation(error)) return { error: "Địa chỉ này vừa có người đăng ký, hãy chọn tên khác." };
    throw error;
  }
  revalidatePath("/", "layout");
  redirect(`/sites/${siteId}?moi=1`);
}
