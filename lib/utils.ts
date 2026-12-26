import type { Locale } from "./i18n";

export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

/** Chuyển chuỗi thành slug URL (bỏ dấu tiếng Việt). */
export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Chỉ cho phép http(s), mailto, tel hoặc đường dẫn nội bộ.
 * Dùng khi render href lấy từ dữ liệu admin để chặn `javascript:` URL.
 */
export function safeHref(url: string | undefined | null): string | null {
  const value = (url ?? "").trim();
  if (!value) return null;
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  if (/^(https?:\/\/|mailto:|tel:)/i.test(value)) return value;
  return null;
}

export const isExternal = (href: string) => /^https?:\/\//i.test(href);

export function formatDate(iso: string, locale: Locale): string {
  if (!iso) return "";
  const date = new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}

/** "2024-05" -> "05/2024" (vi) hoặc "May 2024" (en) */
export function formatMonth(value: string, locale: Locale): string {
  if (!/^\d{4}-\d{2}$/.test(value)) return value;
  const date = new Date(`${value}-01T00:00:00Z`);
  return new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-US", {
    year: "numeric",
    month: locale === "vi" ? "2-digit" : "short",
    timeZone: "UTC",
  }).format(date);
}

export function readingTime(markdown: string): number {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function initials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(-2)
      .map((w) => w[0]?.toUpperCase())
      .join("") || "?"
  );
}

export function newId(): string {
  return crypto.randomUUID().replace(/-/g, "").slice(0, 10);
}
