/**
 * Cấu hình nền tảng. Đọc env lúc chạy (không phải lúc build) để một image Docker dùng được cho mọi domain.
 * File này cũng được proxy.ts dùng nên không import gì nặng.
 */

export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "Introduce";

/**
 * Mặc định là chế độ CÁ NHÂN: domain gốc chính là portfolio, một chủ, một website.
 * Đặt MULTI_TENANT=1 để bật chế độ cho nhiều khách thuê (đăng ký tự do, subdomain, tên miền riêng).
 */
export const personalMode = () => process.env.MULTI_TENANT !== "1";

/** Domain gốc, kèm cổng khi chạy local: "introduce.com" | "localhost:3000" */
export const rootDomain = () => (process.env.ROOT_DOMAIN || "localhost:3000").toLowerCase();
export const rootHostname = () => rootDomain().split(":")[0];
export const isRootHost = (host: string) => host === rootHostname() || host === `www.${rootHostname()}`;
const rootPort = () => rootDomain().split(":")[1];

export const protocol = () =>
  process.env.PUBLIC_PROTOCOL || (/(^|\.)localhost$/.test(rootHostname()) ? "http" : "https");

export const rootUrl = (path = "") => `${protocol()}://${rootDomain()}${path}`;
export const appUrl = (path = "") => `${protocol()}://app.${rootDomain()}${path}`;
export const subdomainUrl = (subdomain: string, path = "") => `${protocol()}://${subdomain}.${rootDomain()}${path}`;
/** URL của domain riêng do khách gắn (local giữ nguyên cổng để thử được). */
export const customDomainUrl = (hostname: string, path = "") =>
  `${protocol()}://${hostname}${rootPort() ? `:${rootPort()}` : ""}${path}`;

const positive = (value: string | undefined, fallback: number) => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};

export const LIMITS = {
  sitesPerUser: () => positive(process.env.MAX_SITES_PER_USER, 3),
  storagePerSite: () => positive(process.env.MAX_STORAGE_MB, 100) * 1024 * 1024,
  uploadBytes: 8 * 1024 * 1024,
  itemsPerCollection: 100,
  messagesPerSite: 1000,
  customSections: 5,
} as const;
