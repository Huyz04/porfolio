import type { MetadataRoute } from "next";
import { isRootHost, personalMode, rootHostname, rootUrl } from "@/lib/config";
import { resolveSiteByHost } from "@/lib/data/sites";
import { requestHostname } from "@/lib/request";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const host = await requestHostname();
  const closed: MetadataRoute.Robots = { rules: [{ userAgent: "*", disallow: "/" }] };
  const open = (origin: string): MetadataRoute.Robots => ({
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/"] }],
    sitemap: `${origin}/sitemap.xml`,
  });

  if (!personalMode() && isRootHost(host)) return open(rootUrl());
  if (host === `app.${rootHostname()}`) return closed;

  const found = await resolveSiteByHost(host);
  return found && found.site.status === "published" && !found.site.suspended ? open(found.url) : closed;
}
