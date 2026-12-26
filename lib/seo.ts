import type { Metadata } from "next";
import { ogLocales, type L, type Locale } from "./i18n";

/**
 * SEO theo từng website: mọi URL tuyệt đối đều ghép từ `origin` là địa chỉ chính của website đó
 * (domain riêng nếu đã xác minh, không thì subdomain).
 */

export const absoluteUrl = (origin: string, path: string) =>
  /^https?:\/\//i.test(path) ? path : `${origin}${path.startsWith("/") ? path : `/${path}`}`;

/** Cắt mô tả cho vừa snippet của Google (~155 ký tự). */
export function clip(text: string, max = 155): string {
  const plain = text
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^[#>\-*+]+\s+/gm, "")
    .replace(/[*_`~]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return plain.length <= max ? plain : `${plain.slice(0, max - 1).trimEnd()}…`;
}

interface PageMetaInput {
  origin: string;
  locale: Locale;
  /** Các ngôn ngữ website đang bật, ngôn ngữ mặc định lấy từ `defaultLocale` */
  locales: Locale[];
  defaultLocale: Locale;
  siteName: string;
  title: string;
  description: string;
  /** Đường dẫn của trang ở từng ngôn ngữ, vd. { vi: '/vi/projects/a', en: '/en/projects/b' } */
  paths: L;
  image?: string;
  keywords?: string[];
  type?: "website" | "article";
  publishedTime?: string;
  tags?: string[];
}

/**
 * Metadata đầy đủ cho một trang: title, description, canonical + hreflang, Open Graph, Twitter.
 * (Next.js thay thế nguyên khối openGraph/twitter của layout khi page khai báo lại, nên cần điền đủ ở đây.)
 */
export function pageMetadata(input: PageMetaInput): Metadata {
  const { origin, locale, locales, paths, siteName, title } = input;
  const url = (l: Locale) => absoluteUrl(origin, paths[l]);
  const fallback = locales.includes(input.defaultLocale) ? input.defaultLocale : locales[0];
  // Không có ảnh riêng -> dùng ảnh Open Graph tự tạo theo website và ngôn ngữ.
  const images = [
    input.image
      ? { url: absoluteUrl(origin, input.image) }
      : { url: absoluteUrl(origin, `/og/${locale}`), width: 1200, height: 630 },
  ];

  return {
    title: { absolute: title },
    description: input.description,
    keywords: input.keywords?.length ? input.keywords : undefined,
    alternates: {
      canonical: url(locale),
      languages:
        locales.length > 1
          ? { ...Object.fromEntries(locales.map((l) => [l, url(l)])), "x-default": url(fallback) }
          : undefined,
    },
    openGraph: {
      type: input.type ?? "website",
      url: url(locale),
      title,
      description: input.description,
      siteName,
      locale: ogLocales[locale],
      alternateLocale: locales.filter((l) => l !== locale).map((l) => ogLocales[l]),
      images,
      ...(input.type === "article" ? { publishedTime: input.publishedTime, tags: input.tags } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: input.description,
      images: images.map((i) => i.url),
    },
  };
}
