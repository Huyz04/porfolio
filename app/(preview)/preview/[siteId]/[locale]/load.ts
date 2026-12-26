import "server-only";
import { notFound } from "next/navigation";
import { cache } from "react";
import { primaryUrl, requireSite } from "@/lib/data/sites";
import { isLocale } from "@/lib/i18n";
import { buildContext } from "@/lib/site-context";

/** Bản xem trước: chỉ chủ website, hiện cả bản nháp và dữ liệu mẫu. */
export const loadPreview = cache(async (siteId: string, locale: string) => {
  const { site } = await requireSite(siteId);
  if (!isLocale(locale)) notFound();
  const ctx = buildContext({ siteId: site.id, kind: site.kind, content: site.content, locale, origin: await primaryUrl(site), preview: true });
  return { site, ctx };
});
