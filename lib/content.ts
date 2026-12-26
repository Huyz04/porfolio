import { otherLocale, pick, type L, type Locale } from "./i18n";
import { collectionOfSection, customIdOf, isBuiltin, PRESET_SECTIONS } from "./sections";
import type { CollectionKey, CustomBlock, Post, Project, SectionConfig, SiteContent, SiteKind, SiteLanguages } from "./types";

/** Các hàm thuần để chọn/lọc nội dung. Dùng được ở cả server và client. */

export const COLLECTION_KEYS: CollectionKey[] = [
  "experience",
  "education",
  "skills",
  "projects",
  "services",
  "team",
  "clients",
  "testimonials",
  "faq",
  "gallery",
  "posts",
  "custom",
];

export const siteLocales = (languages: SiteLanguages): Locale[] => (languages === "both" ? ["vi", "en"] : [languages]);

type Row = { sample?: boolean; published?: boolean };

/**
 * Nội dung để hiển thị.
 * - Công khai: bỏ toàn bộ dữ liệu mẫu và bản nháp.
 * - Xem trước: mục nào đã có dữ liệu thật thì ẩn mẫu, chưa có thì hiện mẫu để thấy bố cục.
 */
export function visibleContent(content: SiteContent, mode: "public" | "preview"): SiteContent {
  const out = { ...content } as SiteContent & Record<string, unknown>;
  for (const key of COLLECTION_KEYS) {
    const rows = (content[key] as Row[]).filter((r) => r.published !== false);
    const real = rows.filter((r) => !r.sample);
    (out as Record<string, unknown>)[key] = mode === "public" || real.length ? real : rows;
  }
  out.posts = [...out.posts].sort((a, b) => (a.publishedAt < b.publishedAt ? 1 : a.publishedAt > b.publishedAt ? -1 : 0));
  return out;
}

export const isSampleList = (rows: Row[]) => rows.length > 0 && rows.every((r) => r.sample);

export function featuredProjects(c: SiteContent): Project[] {
  const featured = c.projects.filter((p) => p.featured);
  return (featured.length ? featured : c.projects).slice(0, 6);
}

/** Mục tự do tương ứng với một key "custom:<id>". */
export function customBlockFor(c: SiteContent, key: string): CustomBlock | undefined {
  const id = customIdOf(key);
  return id ? c.custom.find((b) => b.id === id) : undefined;
}

/** Mục có gì để hiển thị không (mục trống tự ẩn khỏi trang và menu). */
export function sectionHasContent(c: SiteContent, key: string, locale: Locale): boolean {
  if (key === "contact") return true;
  if (key === "about") return Boolean(pick(c.profile.about, locale) || c.profile.stats.length);
  if (customIdOf(key)) {
    const block = customBlockFor(c, key);
    return Boolean(block && (pick(block.title, locale) || pick(block.body, locale) || block.image));
  }
  const collection = isBuiltin(key) ? collectionOfSection[key] : undefined;
  return collection ? c[collection].length > 0 : false;
}

export const visibleSections = (c: SiteContent, locale: Locale): SectionConfig[] =>
  c.sections.filter((s) => s.enabled && sectionHasContent(c, s.key, locale));

/** Danh sách mục dùng trong trang quản trị: giữ đúng thứ tự đã lưu, bổ sung mục mới của mẫu nếu thiếu. */
export function normalizedSections(sections: SectionConfig[], kind: SiteKind, customIds: string[]): SectionConfig[] {
  const allowed = new Set<string>([...PRESET_SECTIONS[kind].map(([k]) => k), ...customIds.map((id) => `custom:${id}`)]);
  const seen = new Set<string>();
  const out = sections.filter((s) => allowed.has(s.key) && !seen.has(s.key) && seen.add(s.key));
  for (const key of allowed) if (!seen.has(key)) out.push({ key, enabled: false });
  return out;
}

export type Sluggable = { slug: L };

/** Tìm item theo slug của ngôn ngữ hiện tại; nếu khớp slug của ngôn ngữ khác thì báo để redirect. */
export function findBySlug<T extends Sluggable>(
  items: T[],
  locale: Locale,
  slug: string,
): { item: T; canonical: boolean } | null {
  const exact = items.find((i) => i.slug[locale] === slug);
  if (exact) return { item: exact, canonical: true };
  const other = items.find((i) => i.slug[otherLocale(locale)] === slug);
  return other ? { item: other, canonical: false } : null;
}

/** `base` là tiền tố đường dẫn: "" trên website thật, "/preview/<id>" ở bản xem trước. */
export function makePaths(base: string) {
  return {
    home: (l: Locale) => `${base}/${l}`,
    anchor: (l: Locale, id: string) => `${base}/${l}#${id}`,
    projects: (l: Locale) => `${base}/${l}/projects`,
    project: (l: Locale, p: Sluggable) => `${base}/${l}/projects/${pick(p.slug, l)}`,
    blog: (l: Locale) => `${base}/${l}/blog`,
    post: (l: Locale, p: Post | Sluggable) => `${base}/${l}/blog/${pick(p.slug, l)}`,
    cv: (l: Locale) => `${base}/${l}/cv`,
  };
}

/** Bảng slug vi<->en để nút đổi ngôn ngữ sang đúng URL của trang đang xem. */
export function buildSlugMap(c: SiteContent) {
  const map = (items: Sluggable[]) => items.map((i) => ({ vi: pick(i.slug, "vi"), en: pick(i.slug, "en") }));
  return { projects: map(c.projects), blog: map(c.posts) };
}
export type SlugMap = ReturnType<typeof buildSlugMap>;
