import "server-only";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { appUrl, isRootHost, personalMode } from "../config";
import { isLocale } from "../i18n";
import { buildContext } from "../site-context";
import { resolveSiteByHost } from "./sites";

/** Không có website cho tên miền này. Chưa cài đặt (chế độ cá nhân) thì đưa chủ tới trang quản trị để tạo. */
export function missingSite(host: string): never {
  if (personalMode() && isRootHost(host)) redirect(appUrl());
  notFound();
}

/** Dữ liệu cho một request tới website của khách (layout, page, metadata dùng chung). */
export const loadPublicSite = cache(async (host: string, locale: string) => {
  if (!isLocale(locale)) return null;
  const found = await resolveSiteByHost(host);
  if (!found) return null;
  const { site, url } = found;
  return {
    site,
    url,
    /** Chưa xuất bản hoặc bị khoá thì KHÔNG được render nội dung ở bất kỳ đâu. */
    live: site.status === "published" && !site.suspended,
    ctx: buildContext({ siteId: site.id, kind: site.kind, content: site.content, locale, origin: url }),
  };
});
