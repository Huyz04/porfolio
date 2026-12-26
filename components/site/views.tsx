import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import type { ReactNode } from "react";
import { findBySlug } from "@/lib/content";
import { pick } from "@/lib/i18n";
import { absoluteUrl, clip } from "@/lib/seo";
import { contactHref, hasSection, isSampleSection, sectionText, type SiteContext } from "@/lib/site-context";
import type { Post, Project } from "@/lib/types";
import type { View } from "@/lib/views";
import { formatDate, isExternal, readingTime, safeHref } from "@/lib/utils";
import { Breadcrumbs } from "./breadcrumbs";
import { PostCard, ProjectCard } from "./cards";
import { CvView } from "./cv-view";
import { Hero } from "./hero";
import { JsonLd } from "./json-ld";
import { Markdown } from "./markdown";
import { HomeSections } from "./sections";
import { SmartImage } from "./smart-image";

function breadcrumbData(ctx: SiteContext, items: { name: string; href: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(ctx.origin, item.href),
    })),
  };
}

const listTitle = (ctx: SiteContext, key: "projects" | "posts") => {
  const section = ctx.content.sections.find((s) => s.key === key) ?? { key, enabled: true };
  return sectionText(ctx, section);
};

/* ---------- Trang chủ ---------- */

function homeData(ctx: SiteContext) {
  const { content, locale, origin, kind } = ctx;
  const { profile } = content;
  const url = absoluteUrl(origin, ctx.paths.home(locale));
  const address = pick(profile.address, locale);
  const common = {
    "@context": "https://schema.org",
    "@id": `${origin}/#owner`,
    name: profile.name,
    description: clip(pick(profile.intro, locale)) || undefined,
    url,
    email: profile.email || undefined,
    telephone: profile.phone || undefined,
    address: address ? { "@type": "PostalAddress", streetAddress: address } : undefined,
    sameAs: profile.socials.map((s) => s.url).filter(isExternal),
  };
  const owner =
    kind === "personal"
      ? {
          ...common,
          "@type": "Person",
          jobTitle: pick(profile.role, locale) || undefined,
          image: profile.photo ? absoluteUrl(origin, profile.photo) : undefined,
        }
      : {
          ...common,
          "@type": address ? "LocalBusiness" : "Organization",
          logo: profile.logo ? absoluteUrl(origin, profile.logo) : undefined,
          image: profile.cover ? absoluteUrl(origin, profile.cover) : undefined,
        };
  return [
    owner,
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${origin}/#website`,
      name: profile.name,
      url: origin,
      inLanguage: ctx.locales,
      publisher: { "@id": `${origin}/#owner` },
    },
  ];
}

/* ---------- Danh sách ---------- */

function ListPage({ ctx, kind, children }: { ctx: SiteContext; kind: "projects" | "posts"; children: ReactNode }) {
  const text = listTitle(ctx, kind);
  return (
    <div className="container-page py-12 sm:py-16">
      <Breadcrumbs label={ctx.dict.misc.breadcrumb} items={[{ name: ctx.dict.misc.home, href: ctx.paths.home(ctx.locale) }, { name: text.nav }]} />
      <header className="mb-10 max-w-2xl">
        <h1 className="text-3xl font-bold sm:text-5xl">{kind === "projects" ? ctx.dict.projects.all : text.title}</h1>
        {text.subtitle ? <p className="mt-3 text-lg text-muted">{text.subtitle}</p> : null}
      </header>
      {isSampleSection(ctx, kind) ? (
        <p className="mb-6 rounded-lg border border-dashed border-warning/60 px-4 py-2.5 text-sm text-warning">{ctx.dict.preview.sample}</p>
      ) : null}
      {children}
    </div>
  );
}

/* ---------- Chi tiết dự án ---------- */

function ProjectPage({ ctx, project }: { ctx: SiteContext; project: Project }) {
  const { content, locale, dict, paths } = ctx;
  const title = pick(project.title, locale);
  const index = content.projects.findIndex((p) => p.id === project.id);
  const previous = content.projects[index - 1];
  const next = content.projects[index + 1];
  const contact = contactHref(ctx);
  const live = safeHref(project.url);
  const repo = safeHref(project.repoUrl);
  const meta = [
    [dict.projects.client, project.client],
    [dict.projects.role, pick(project.role, locale)],
    [dict.projects.year, project.year],
    [dict.projects.category, pick(project.category, locale)],
  ].filter(([, value]) => value);
  const crumbs = [
    { name: dict.misc.home, href: paths.home(locale) },
    { name: listTitle(ctx, "projects").nav, href: paths.projects(locale) },
    { name: title, href: paths.project(locale, project) },
  ];

  return (
    <article className="container-page py-12 sm:py-16">
      {!ctx.preview ? (
        <JsonLd
          data={[
            breadcrumbData(ctx, crumbs),
            {
              "@context": "https://schema.org",
              "@type": "CreativeWork",
              name: title,
              description: clip(pick(project.summary, locale)),
              url: absoluteUrl(ctx.origin, paths.project(locale, project)),
              image: project.cover ? absoluteUrl(ctx.origin, project.cover) : undefined,
              inLanguage: locale,
              dateCreated: project.year || undefined,
              keywords: project.tags.join(", ") || undefined,
              author: { "@id": `${ctx.origin}/#owner` },
            },
          ]}
        />
      ) : null}
      <Breadcrumbs label={dict.misc.breadcrumb} items={crumbs} />
      <header className="max-w-3xl">
        <h1 className="text-3xl font-bold sm:text-5xl">{title}</h1>
        <p className="mt-4 text-lg leading-relaxed text-muted">{pick(project.summary, locale)}</p>
        {live || repo ? (
          <div className="mt-6 flex flex-wrap gap-3">
            {live ? (
              <a href={live} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                {dict.projects.liveSite}
                <ExternalLink className="size-4" aria-hidden="true" />
              </a>
            ) : null}
            {repo ? (
              <a href={repo} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                {dict.projects.source}
              </a>
            ) : null}
          </div>
        ) : null}
      </header>

      {meta.length || project.tags.length ? (
        <dl className="mt-10 grid gap-6 border-y border-border py-6 sm:grid-cols-2 lg:grid-cols-4">
          {meta.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs uppercase tracking-wider text-subtle">{label}</dt>
              <dd className="mt-1 font-medium">{value}</dd>
            </div>
          ))}
          {project.tags.length ? (
            <div className="sm:col-span-2 lg:col-span-4">
              <dt className="text-xs uppercase tracking-wider text-subtle">{dict.projects.tags}</dt>
              <dd className="mt-2 flex flex-wrap gap-1.5">
                {project.tags.map((t) => (
                  <span key={t} className="chip">
                    {t}
                  </span>
                ))}
              </dd>
            </div>
          ) : null}
        </dl>
      ) : null}

      {project.cover ? (
        <div className="relative mt-10 aspect-[16/9] overflow-hidden rounded-(--radius-card) border border-border">
          <SmartImage src={project.cover} alt={title} sizes="(min-width: 1152px) 72rem, 100vw" eager />
        </div>
      ) : null}

      {project.metrics.length ? (
        <ul className="mt-10 grid gap-4 sm:grid-cols-3">
          {project.metrics.map((m, i) => (
            <li key={i} className="card p-5">
              <p className="text-gradient text-3xl font-bold">{m.value}</p>
              <p className="mt-1 text-sm text-muted">{pick(m.label, locale)}</p>
            </li>
          ))}
        </ul>
      ) : null}

      <Markdown className="mt-10 max-w-3xl">{pick(project.body, locale)}</Markdown>

      {project.gallery.length ? (
        <section className="mt-12" aria-label={dict.projects.gallery}>
          <h2 className="mb-5 text-2xl font-bold">{dict.projects.gallery}</h2>
          <ul className="grid gap-4 sm:grid-cols-2">
            {project.gallery.map((image, i) => (
              <li key={i}>
                <figure>
                  <div className="relative aspect-[16/10] overflow-hidden rounded-(--radius-card) border border-border">
                    <SmartImage src={image.src} alt={pick(image.caption, locale) || `${title} ${i + 1}`} sizes="(min-width: 640px) 36rem, 100vw" />
                  </div>
                  {pick(image.caption, locale) ? <figcaption className="mt-2 text-sm text-muted">{pick(image.caption, locale)}</figcaption> : null}
                </figure>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {previous || next ? (
        <nav className="mt-14 grid gap-4 border-t border-border pt-8 sm:grid-cols-2">
          {previous ? (
            <Link href={paths.project(locale, previous)} className="card p-5">
              <span className="flex items-center gap-1.5 text-xs text-subtle">
                <ArrowLeft className="size-3.5" aria-hidden="true" />
                {dict.projects.previous}
              </span>
              <span className="mt-1 block font-semibold">{pick(previous.title, locale)}</span>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link href={paths.project(locale, next)} className="card p-5 text-right">
              <span className="flex items-center justify-end gap-1.5 text-xs text-subtle">
                {dict.projects.next}
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </span>
              <span className="mt-1 block font-semibold">{pick(next.title, locale)}</span>
            </Link>
          ) : null}
        </nav>
      ) : null}

      {contact ? (
        <div className="card mt-12 flex flex-wrap items-center justify-between gap-4 p-6">
          <div>
            <p className="text-lg font-semibold">{dict.projects.ctaTitle}</p>
            <p className="text-muted">{dict.projects.ctaBody}</p>
          </div>
          <Link href={contact} className="btn btn-primary">
            {dict.hero.ctaContact}
          </Link>
        </div>
      ) : null}
    </article>
  );
}

/* ---------- Bài viết ---------- */

function PostPage({ ctx, post }: { ctx: SiteContext; post: Post }) {
  const { locale, dict, paths } = ctx;
  const title = pick(post.title, locale);
  const body = pick(post.content, locale);
  const crumbs = [
    { name: dict.misc.home, href: paths.home(locale) },
    { name: listTitle(ctx, "posts").nav, href: paths.blog(locale) },
    { name: title, href: paths.post(locale, post) },
  ];
  return (
    <article className="container-page py-12 sm:py-16">
      <div className="mx-auto max-w-3xl">
        {!ctx.preview ? (
          <JsonLd
            data={[
              breadcrumbData(ctx, crumbs),
              {
                "@context": "https://schema.org",
                "@type": "BlogPosting",
                headline: title,
                description: clip(pick(post.excerpt, locale)),
                image: post.cover ? [absoluteUrl(ctx.origin, post.cover)] : undefined,
                datePublished: post.publishedAt,
                dateModified: post.updatedAt ?? post.publishedAt,
                inLanguage: locale,
                keywords: post.tags.join(", ") || undefined,
                mainEntityOfPage: absoluteUrl(ctx.origin, paths.post(locale, post)),
                author: { "@id": `${ctx.origin}/#owner` },
              },
            ]}
          />
        ) : null}
        <Breadcrumbs label={dict.misc.breadcrumb} items={crumbs} />
        <header>
          <p className="font-mono text-xs text-subtle">
            <time dateTime={post.publishedAt}>{formatDate(post.publishedAt, locale)}</time>
            {" · "}
            {readingTime(body)} {dict.blog.minRead}
          </p>
          <h1 className="mt-3 text-3xl font-bold sm:text-5xl">{title}</h1>
          <p className="mt-4 text-lg text-muted">{pick(post.excerpt, locale)}</p>
        </header>
        {post.cover ? (
          <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-(--radius-card) border border-border">
            <SmartImage src={post.cover} alt={title} sizes="48rem" eager />
          </div>
        ) : null}
        <Markdown className="mt-10">{body}</Markdown>
        {post.tags.length ? (
          <ul className="mt-10 flex flex-wrap gap-2">
            {post.tags.map((t) => (
              <li key={t} className="chip">
                {t}
              </li>
            ))}
          </ul>
        ) : null}
        <Link href={paths.blog(locale)} className="btn btn-ghost btn-sm mt-10">
          <ArrowLeft className="size-4" aria-hidden="true" />
          {dict.blog.back}
        </Link>
      </div>
    </article>
  );
}

/* ---------- Chọn trang theo đường dẫn ---------- */

export function SiteView({ ctx, view }: { ctx: SiteContext; view: View }) {
  const { content, locale, paths, dict } = ctx;

  switch (view.name) {
    case "home":
      return (
        <>
          {!ctx.preview ? <JsonLd data={homeData(ctx)} /> : null}
          <Hero ctx={ctx} />
          <HomeSections ctx={ctx} />
        </>
      );

    case "projects":
      if (!hasSection(ctx, "projects")) notFound();
      return (
        <ListPage ctx={ctx} kind="projects">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {content.projects.map((p) => (
              <div key={p.id} className="flex">
                <ProjectCard ctx={ctx} project={p} />
              </div>
            ))}
          </div>
        </ListPage>
      );

    case "project": {
      const found = hasSection(ctx, "projects") ? findBySlug(content.projects, locale, view.slug) : null;
      if (!found) notFound();
      if (!found.canonical) permanentRedirect(paths.project(locale, found.item));
      return <ProjectPage ctx={ctx} project={found.item} />;
    }

    case "blog":
      if (!hasSection(ctx, "posts")) notFound();
      return (
        <ListPage ctx={ctx} kind="posts">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {content.posts.map((p) => (
              <div key={p.id} className="flex">
                <PostCard ctx={ctx} post={p} />
              </div>
            ))}
          </div>
        </ListPage>
      );

    case "post": {
      const found = hasSection(ctx, "posts") ? findBySlug(content.posts, locale, view.slug) : null;
      if (!found) notFound();
      if (!found.canonical) permanentRedirect(paths.post(locale, found.item));
      return <PostPage ctx={ctx} post={found.item} />;
    }

    case "cv":
      if (ctx.kind !== "personal") notFound();
      return <CvView ctx={ctx} />;

    default:
      return <p className="container-page py-20 text-center text-muted">{dict.misc.notFoundTitle}</p>;
  }
}
