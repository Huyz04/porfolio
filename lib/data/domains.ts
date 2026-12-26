import "server-only";
import { randomBytes } from "node:crypto";
import { Resolver } from "node:dns/promises";
import { and, asc, eq, isNotNull } from "drizzle-orm";
import { rootDomain, rootHostname } from "../config";
import { db } from "../db";
import { isUniqueViolation, isUuid } from "../db/errors";
import { domains, sites } from "../db/schema";

export type Domain = typeof domains.$inferSelect;

export const MAX_DOMAINS_PER_SITE = 3;

export const listDomains = (siteId: string) =>
  db().select().from(domains).where(eq(domains.siteId, siteId)).orderBy(asc(domains.createdAt));

export async function addDomain(siteId: string, hostname: string): Promise<string | null> {
  const existing = await listDomains(siteId);
  if (existing.some((d) => d.hostname === hostname)) return "Tên miền này đã có trong danh sách.";
  if (existing.length >= MAX_DOMAINS_PER_SITE) return `Mỗi website gắn tối đa ${MAX_DOMAINS_PER_SITE} tên miền.`;
  await db().insert(domains).values({ siteId, hostname, verifyToken: `introduce-${randomBytes(16).toString("hex")}` });
  return null;
}

export async function removeDomain(siteId: string, domainId: string) {
  if (!isUuid(domainId)) return;
  await db().delete(domains).where(and(eq(domains.id, domainId), eq(domains.siteId, siteId)));
}

/** Bản ghi DNS khách cần thêm. Tên bản ghi tính tương đối theo domain gốc của khách. */
export function dnsRecords(domain: Domain) {
  const labels = domain.hostname.split(".");
  // Đuôi 2 phần kiểu .com.vn, .net.vn: domain gốc gồm 3 nhãn.
  const suffixLength = labels.length > 2 && /^(com|net|org|edu|gov|co)\.[a-z]{2}$/.test(labels.slice(-2).join(".")) ? 3 : 2;
  const sub = labels.slice(0, -suffixLength).join(".");
  const ip = process.env.SERVER_IP || "<IP máy chủ>";
  return [
    { type: "TXT", name: sub ? `_introduce.${sub}` : "_introduce", value: domain.verifyToken, note: "Chứng minh bạn sở hữu tên miền" },
    sub
      ? { type: "CNAME", name: sub, value: `cname.${rootDomain().split(":")[0]}`, note: "Trỏ tên miền về hệ thống" }
      : { type: "A", name: "@", value: ip, note: "Trỏ tên miền về hệ thống" },
  ];
}

function resolver() {
  const r = new Resolver({ timeout: 4000, tries: 2 });
  const servers = process.env.DNS_SERVERS?.split(",").map((s) => s.trim()).filter(Boolean);
  if (servers?.length) r.setServers(servers);
  return r;
}

export type VerifyResult = { ok: boolean; message: string };

export async function verifyDomain(siteId: string, domainId: string): Promise<VerifyResult> {
  if (!isUuid(domainId)) return { ok: false, message: "Không tìm thấy tên miền." };
  const [domain] = await db()
    .select()
    .from(domains)
    .where(and(eq(domains.id, domainId), eq(domains.siteId, siteId)))
    .limit(1);
  if (!domain) return { ok: false, message: "Không tìm thấy tên miền." };

  const dns = resolver();
  const txt = await dns.resolveTxt(`_introduce.${domain.hostname}`).catch(() => [] as string[][]);
  if (!txt.some((parts) => parts.join("") === domain.verifyToken)) {
    return { ok: false, message: "Chưa thấy bản ghi TXT đúng. DNS có thể mất vài phút đến vài giờ để cập nhật." };
  }
  const ips = await dns.resolve4(domain.hostname).catch(() => [] as string[]);
  const serverIp = process.env.SERVER_IP;
  if (!ips.length || (serverIp && ips.some((ip) => ip !== serverIp))) {
    return {
      ok: false,
      message: "Bản ghi TXT đã đúng, nhưng tên miền chưa trỏ về máy chủ. Nếu dùng Cloudflare, chuyển sang chế độ DNS only.",
    };
  }
  try {
    await db().update(domains).set({ verifiedAt: new Date() }).where(eq(domains.id, domain.id));
  } catch (error) {
    if (isUniqueViolation(error)) return { ok: false, message: "Tên miền này đang được một website khác sử dụng." };
    throw error;
  }
  return { ok: true, message: "Đã xác minh. Chứng chỉ SSL được cấp ở lần truy cập đầu tiên." };
}

/** Caddy hỏi trước khi cấp chứng chỉ: chỉ cho tên miền đã xác minh (hoặc subdomain của website có thật). */
export async function isCertificateAllowed(hostname: string): Promise<boolean> {
  const suffix = `.${rootHostname()}`;
  if (hostname === rootHostname()) return true;
  if (hostname.endsWith(suffix)) {
    const name = hostname.slice(0, -suffix.length);
    if (name === "app" || name === "www") return true;
    const [site] = await db().select({ id: sites.id }).from(sites).where(eq(sites.subdomain, name)).limit(1);
    return Boolean(site);
  }
  const [row] = await db()
    .select({ id: domains.id })
    .from(domains)
    .innerJoin(sites, eq(sites.id, domains.siteId))
    .where(and(eq(domains.hostname, hostname), isNotNull(domains.verifiedAt), eq(sites.suspended, false)))
    .limit(1);
  return Boolean(row);
}
