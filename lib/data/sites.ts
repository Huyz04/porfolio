import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { and, asc, count, desc, eq, isNotNull, ne, sql } from "drizzle-orm";
import { notFound } from "next/navigation";
import { cache } from "react";
import { requireUser, type User } from "../auth/session";
import { customDomainUrl, isRootHost, personalMode, rootHostname, rootUrl, subdomainUrl } from "../config";
import { COLLECTION_KEYS } from "../content";
import { db } from "../db";
import { isUuid } from "../db/errors";
import { domains, sites, subdomainRedirects, users } from "../db/schema";
import { emptyL } from "../i18n";
import { DEFAULT_THEME } from "../theme";
import type { SiteContent, SiteKind } from "../types";
import { UPLOAD_ROOT } from "../uploads";

export type Site = typeof sites.$inferSelect;

/** Bổ sung giá trị mặc định để dữ liệu cũ vẫn chạy khi thêm field mới. */
function withDefaults(content: SiteContent): SiteContent {
  const out = { ...content } as SiteContent & Record<string, unknown>;
  for (const key of COLLECTION_KEYS) (out as Record<string, unknown>)[key] = content[key] ?? [];
  out.sections = content.sections ?? [];
  out.settings = { ...content.settings, theme: { ...DEFAULT_THEME, ...content.settings?.theme } };
  out.profile = { ...content.profile, socials: content.profile.socials ?? [], stats: content.profile.stats ?? [], cv: content.profile.cv ?? emptyL() };
  return out;
}

const hydrate = (site: Site): Site => ({ ...site, content: withDefaults(site.content) });

export const getSiteById = cache(async (id: string): Promise<Site | null> => {
  if (!isUuid(id)) return null;
  const [row] = await db().select().from(sites).where(eq(sites.id, id)).limit(1);
  return row ? hydrate(row) : null;
});

/** Chỉ chủ website (hoặc quản trị nền tảng) mới vào được. Gọi ở MỌI page/action của một website. */
export async function requireSite(siteId: string): Promise<{ user: User; site: Site }> {
  const user = await requireUser();
  const site = await getSiteById(siteId);
  if (!site || (site.ownerId !== user.id && !user.isAdmin)) notFound();
  return { user, site };
}

export async function primaryUrl(site: Pick<Site, "id" | "subdomain">): Promise<string> {
  if (personalMode()) return rootUrl();
  const [domain] = await db()
    .select({ hostname: domains.hostname })
    .from(domains)
    .where(and(eq(domains.siteId, site.id), isNotNull(domains.verifiedAt)))
    .orderBy(asc(domains.verifiedAt))
    .limit(1);
  return domain ? customDomainUrl(domain.hostname) : subdomainUrl(site.subdomain);
}

/** Tìm website theo tên miền đang truy cập: subdomain, địa chỉ cũ, hoặc domain riêng đã xác minh. */
export const resolveSiteByHost = cache(async (hostname: string): Promise<{ site: Site; url: string } | null> => {
  if (personalMode()) {
    if (!isRootHost(hostname)) return null;
    const [first] = await db().select().from(sites).orderBy(asc(sites.createdAt)).limit(1);
    return first ? { site: hydrate(first), url: rootUrl() } : null;
  }
  const suffix = `.${rootHostname()}`;
  let row: Site | undefined;

  if (hostname.endsWith(suffix)) {
    const name = hostname.slice(0, -suffix.length);
    [row] = await db().select().from(sites).where(eq(sites.subdomain, name)).limit(1);
    if (!row) {
      const [old] = await db()
        .select({ site: sites })
        .from(subdomainRedirects)
        .innerJoin(sites, eq(sites.id, subdomainRedirects.siteId))
        .where(eq(subdomainRedirects.subdomain, name))
        .limit(1);
      row = old?.site;
    }
  } else {
    const [match] = await db()
      .select({ site: sites })
      .from(domains)
      .innerJoin(sites, eq(sites.id, domains.siteId))
      .where(and(eq(domains.hostname, hostname), isNotNull(domains.verifiedAt)))
      .limit(1);
    row = match?.site;
  }

  if (!row) return null;
  const site = hydrate(row);
  return { site, url: await primaryUrl(site) };
});

export async function listSites(ownerId: string): Promise<Site[]> {
  const rows = await db().select().from(sites).where(eq(sites.ownerId, ownerId)).orderBy(desc(sites.createdAt));
  return rows.map(hydrate);
}

export async function countSites(ownerId: string): Promise<number> {
  const [row] = await db().select({ n: count() }).from(sites).where(eq(sites.ownerId, ownerId));
  return row?.n ?? 0;
}

/** Địa chỉ đã có người dùng (kể cả địa chỉ cũ đang được giữ). */
export async function isSubdomainTaken(name: string, exceptSiteId?: string): Promise<boolean> {
  const [used] = await db()
    .select({ id: sites.id })
    .from(sites)
    .where(and(eq(sites.subdomain, name), exceptSiteId ? ne(sites.id, exceptSiteId) : undefined))
    .limit(1);
  if (used) return true;
  const [held] = await db()
    .select({ id: subdomainRedirects.siteId })
    .from(subdomainRedirects)
    .where(
      and(eq(subdomainRedirects.subdomain, name), exceptSiteId ? ne(subdomainRedirects.siteId, exceptSiteId) : undefined),
    )
    .limit(1);
  return Boolean(held);
}

export async function insertSite(ownerId: string, subdomain: string, kind: SiteKind, content: SiteContent) {
  const [row] = await db().insert(sites).values({ ownerId, subdomain, kind, content }).returning({ id: sites.id });
  return row.id;
}

/**
 * Sửa nội dung trong một transaction có khoá dòng, để hai lần lưu cùng lúc không ghi đè nhau.
 * Nếu mutate ném lỗi thì không có gì được lưu.
 */
export async function updateContent<R>(siteId: string, mutate: (draft: SiteContent) => R): Promise<R> {
  return db().transaction(async (tx) => {
    const [row] = await tx.select({ content: sites.content }).from(sites).where(eq(sites.id, siteId)).for("update");
    if (!row) throw new Error("Website không tồn tại");
    const draft = withDefaults(row.content);
    const result = mutate(draft);
    await tx
      .update(sites)
      .set({ content: draft, version: sql`${sites.version} + 1`, updatedAt: new Date() })
      .where(eq(sites.id, siteId));
    return result;
  });
}

export async function setSiteStatus(siteId: string, publish: boolean) {
  await db()
    .update(sites)
    .set({
      status: publish ? "published" : "draft",
      publishedAt: publish ? new Date() : null,
      updatedAt: new Date(),
    })
    .where(eq(sites.id, siteId));
}

export async function setSiteSuspended(siteId: string, suspended: boolean) {
  await db().update(sites).set({ suspended }).where(eq(sites.id, siteId));
}

export async function renameSubdomain(siteId: string, current: string, next: string) {
  await db().transaction(async (tx) => {
    // Quay lại địa chỉ cũ của chính mình thì bỏ bản ghi chuyển hướng tương ứng.
    await tx.delete(subdomainRedirects).where(and(eq(subdomainRedirects.subdomain, next), eq(subdomainRedirects.siteId, siteId)));
    await tx.update(sites).set({ subdomain: next, updatedAt: new Date() }).where(eq(sites.id, siteId));
    await tx.insert(subdomainRedirects).values({ subdomain: current, siteId }).onConflictDoNothing();
  });
}

export async function deleteSite(siteId: string) {
  await db().delete(sites).where(eq(sites.id, siteId));
  if (isUuid(siteId)) await fs.rm(path.join(/* turbopackIgnore: true */ UPLOAD_ROOT, siteId), { recursive: true, force: true });
}

export async function listAllSites() {
  return db()
    .select({
      id: sites.id,
      subdomain: sites.subdomain,
      kind: sites.kind,
      status: sites.status,
      suspended: sites.suspended,
      createdAt: sites.createdAt,
      ownerId: users.id,
      ownerEmail: users.email,
    })
    .from(sites)
    .innerJoin(users, eq(users.id, sites.ownerId))
    .orderBy(desc(sites.createdAt))
    .limit(500);
}
