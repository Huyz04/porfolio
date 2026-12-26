import { COLLECTION_KEYS, customBlockFor, isSampleList, makePaths, siteLocales, visibleContent, visibleSections } from "./content";
import { getDictionary, type Dictionary } from "./dictionary";
import { pick, type Locale } from "./i18n";
import { collectionOfSection, customIdOf, isBuiltin } from "./sections";
import type { CollectionKey, SectionConfig, SiteContent, SiteKind } from "./types";

/** Mọi thứ một component giao diện website cần biết. Dùng chung cho trang thật và bản xem trước. */
export interface SiteContext {
  siteId: string;
  kind: SiteKind;
  /** Nội dung đã lọc theo chế độ (công khai / xem trước) */
  content: SiteContent;
  locale: Locale;
  locales: Locale[];
  defaultLocale: Locale;
  dict: Dictionary;
  /** "" trên website thật, "/preview/<id>" ở bản xem trước */
  base: string;
  paths: ReturnType<typeof makePaths>;
  /** Địa chỉ chính của website, không có dấu / cuối */
  origin: string;
  preview: boolean;
  /** Danh sách đang hiển thị toàn dữ liệu mẫu (chỉ ở bản xem trước) */
  samples: Set<CollectionKey>;
}

export function buildContext(input: {
  siteId: string;
  kind: SiteKind;
  content: SiteContent;
  locale: Locale;
  origin: string;
  preview?: boolean;
}): SiteContext {
  const preview = input.preview ?? false;
  const content = visibleContent(input.content, preview ? "preview" : "public");
  const locales = siteLocales(content.settings.languages);
  const base = preview ? `/preview/${input.siteId}` : "";
  return {
    siteId: input.siteId,
    kind: input.kind,
    content,
    locale: input.locale,
    locales,
    defaultLocale: locales.includes(content.settings.defaultLocale) ? content.settings.defaultLocale : locales[0],
    dict: getDictionary(input.locale),
    base,
    paths: makePaths(base),
    origin: input.origin,
    preview,
    samples: new Set(preview ? COLLECTION_KEYS.filter((k) => isSampleList(content[k])) : []),
  };
}

/** id của thẻ <section> ứng với một mục (dùng cho menu cuộn tới). */
export const sectionAnchor = (key: string) => customIdOf(key) ? `muc-${customIdOf(key)}` : key === "posts" ? "blog" : key;

export function sectionText(ctx: SiteContext, section: SectionConfig) {
  const custom = customIdOf(section.key) ? customBlockFor(ctx.content, section.key) : undefined;
  const preset = isBuiltin(section.key) ? ctx.dict.sections[section.key][ctx.kind] : undefined;
  const title = pick(section.title, ctx.locale) || (custom ? pick(custom.title, ctx.locale) : "") || preset?.title || "";
  const subtitle = pick(section.subtitle, ctx.locale) || preset?.subtitle || "";
  const nav = pick(section.title, ctx.locale) || (custom ? pick(custom.title, ctx.locale) : "") || preset?.nav || "";
  return { nav, title, subtitle };
}

export function isSampleSection(ctx: SiteContext, key: string) {
  const collection = isBuiltin(key) ? collectionOfSection[key] : undefined;
  return Boolean(collection && ctx.samples.has(collection));
}

export function navItems(ctx: SiteContext) {
  return visibleSections(ctx.content, ctx.locale).map((s) => ({
    key: s.key,
    href: ctx.paths.anchor(ctx.locale, sectionAnchor(s.key)),
    label: sectionText(ctx, s).nav,
  }));
}

export const hasSection = (ctx: SiteContext, key: string) =>
  visibleSections(ctx.content, ctx.locale).some((s) => s.key === key);

/** Link "Liên hệ": cuộn tới form nếu có mục liên hệ, không thì gọi/email trực tiếp. */
export function contactHref(ctx: SiteContext): string | null {
  const { profile } = ctx.content;
  if (hasSection(ctx, "contact")) return ctx.paths.anchor(ctx.locale, "contact");
  if (profile.phone) return `tel:${profile.phone.replace(/[^\d+]/g, "")}`;
  return profile.email ? `mailto:${profile.email}` : null;
}
