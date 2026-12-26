import type { Metadata } from "next";
import { findBySlug } from "./content";
import { pick, type L, type Locale } from "./i18n";
import { clip, pageMetadata } from "./seo";
import { sectionText, type SiteContext } from "./site-context";

/** Các trang của một website khách. */
export type View =
  | { name: "home" }
  | { name: "projects" }
  | { name: "project"; slug: string }
  | { name: "blog" }
  | { name: "post"; slug: string }
  | { name: "cv" };

/** Đường dẫn sau phần ngôn ngữ: [] | ["projects"] | ["projects", slug] | … */
export function matchView(path: string[] = []): View | null {
  const [first, second, ...rest] = path;
  if (rest.length) return null;
  if (!first) return { name: "home" };
  if (first === "projects") return second ? { name: "project", slug: second } : { name: "projects" };
  if (first === "blog") return second ? { name: "post", slug: second } : { name: "blog" };
  if (first === "cv" && !second) return { name: "cv" };
  return null;
}

const both = (make: (l: Locale) => string): L => ({ vi: make("vi"), en: make("en") });

export function viewMetadata(ctx: SiteContext, view: View): Metadata {
  const { content, locale, locales, defaultLocale, origin, paths } = ctx;
  const { settings, profile } = content;
  const siteDescription = pick(settings.seoDescription, locale) || clip(pick(profile.intro, locale));
  const base = {
    origin,
    locale,
    locales,
    defaultLocale,
    siteName: profile.name,
    image: settings.ogImage || undefined,
    keywords: pick(settings.keywords, locale),
    description: siteDescription,
  };
  const page = (key: "projects" | "posts") => {
    const section = content.sections.find((s) => s.key === key) ?? { key, enabled: true };
    return sectionText(ctx, section).title;
  };

  switch (view.name) {
    case "home":
      return pageMetadata({ ...base, title: pick(settings.seoTitle, locale) || profile.name, paths: both(paths.home) });

    case "projects":
      return pageMetadata({ ...base, title: `${page("projects")} | ${profile.name}`, paths: both(paths.projects) });

    case "blog":
      return pageMetadata({ ...base, title: `${page("posts")} | ${profile.name}`, paths: both(paths.blog) });

    case "project": {
      const project = findBySlug(content.projects, locale, view.slug)?.item;
      if (!project) return {};
      return pageMetadata({
        ...base,
        title: `${pick(project.title, locale)} | ${profile.name}`,
        description: clip(pick(project.summary, locale)),
        paths: both((l) => paths.project(l, project)),
        image: project.cover || base.image,
        keywords: project.tags,
        type: "article",
        tags: project.tags,
      });
    }

    case "post": {
      const post = findBySlug(content.posts, locale, view.slug)?.item;
      if (!post) return {};
      return pageMetadata({
        ...base,
        title: `${pick(post.title, locale)} | ${profile.name}`,
        description: clip(pick(post.excerpt, locale)),
        paths: both((l) => paths.post(l, post)),
        image: post.cover || base.image,
        keywords: post.tags,
        type: "article",
        publishedTime: post.publishedAt,
        tags: post.tags,
      });
    }

    case "cv":
      // Trùng nội dung với trang chủ nên không cho index.
      return { title: { absolute: `CV – ${profile.name}` }, description: siteDescription, robots: { index: false, follow: true } };
  }
}
