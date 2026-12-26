import type { MetadataRoute } from "next";
import { isRootHost, personalMode, rootUrl } from "@/lib/config";
import { resolveSiteByHost } from "@/lib/data/sites";
import type { Locale } from "@/lib/i18n";
import { requestHostname } from "@/lib/request";
import { absoluteUrl } from "@/lib/seo";
import { buildContext, hasSection } from "@/lib/site-context";

export const dynamic = "force-dynamic";

/** Mỗi website (theo tên miền) có sitemap riêng. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const host = await requestHostname();
  if (!personalMode() && isRootHost(host)) return [{ url: rootUrl("/"), priority: 1 }];

  const found = await resolveSiteByHost(host);
  if (!found || found.site.status !== "published" || found.site.suspended) return [];

  const { site, url } = found;
  const ctx = buildContext({ siteId: site.id, kind: site.kind, content: site.content, locale: "vi", origin: url });
  const entries: MetadataRoute.Sitemap = [];

  const add = (build: (locale: Locale) => string, priority: number, lastModified?: string | Date) => {
    const languages =
      ctx.locales.length > 1 ? Object.fromEntries(ctx.locales.map((l) => [l, absoluteUrl(url, build(l))])) : undefined;
    for (const locale of ctx.locales) {
      entries.push({
        url: absoluteUrl(url, build(locale)),
        alternates: languages ? { languages } : undefined,
        priority,
        lastModified,
      });
    }
  };

  add(ctx.paths.home, 1, site.updatedAt);
  if (hasSection(ctx, "projects")) {
    add(ctx.paths.projects, 0.8);
    for (const project of ctx.content.projects) add((l) => ctx.paths.project(l, project), 0.7, project.updatedAt);
  }
  if (hasSection(ctx, "posts")) {
    add(ctx.paths.blog, 0.7);
    for (const post of ctx.content.posts) add((l) => ctx.paths.post(l, post), 0.6, post.updatedAt);
  }
  return entries;
}
