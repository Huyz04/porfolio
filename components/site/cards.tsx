import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { pick } from "@/lib/i18n";
import type { SiteContext } from "@/lib/site-context";
import type { Post, Project } from "@/lib/types";
import { formatDate, readingTime } from "@/lib/utils";
import { SmartImage } from "./smart-image";

function CoverFallback({ text }: { text: string }) {
  return (
    <div className="cover-fallback absolute inset-0 grid place-items-center">
      <span className="text-gradient select-none text-6xl font-bold opacity-80">{text.slice(0, 1).toUpperCase()}</span>
    </div>
  );
}

function Cover({ src, title }: { src: string; title: string }) {
  return src ? (
    <SmartImage src={src} alt="" className="transition-transform duration-500 group-hover:scale-105" />
  ) : (
    <CoverFallback text={title} />
  );
}

export function ProjectCard({ ctx, project }: { ctx: SiteContext; project: Project }) {
  const { locale, dict, paths } = ctx;
  const title = pick(project.title, locale);
  const category = pick(project.category, locale);
  const meta = [project.year, project.client].filter(Boolean).join(" · ");
  return (
    <article className="card card-hover group relative flex w-full flex-col overflow-hidden">
      <div className="relative aspect-[16/10] overflow-hidden border-b border-border">
        <Cover src={project.cover} title={title} />
        {category ? <span className="chip absolute left-3 top-3 bg-surface/90 backdrop-blur">{category}</span> : null}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        {meta ? <p className="font-mono text-xs text-subtle">{meta}</p> : null}
        <h3 className="text-lg font-semibold leading-snug">
          <Link href={paths.project(locale, project)} className="after:absolute after:inset-0">
            {title}
          </Link>
        </h3>
        <p className="line-clamp-3 text-sm leading-relaxed text-muted">{pick(project.summary, locale)}</p>
        {project.tags.length ? (
          <ul className="flex flex-wrap gap-1.5 pt-1">
            {project.tags.slice(0, 4).map((t) => (
              <li key={t} className="chip">
                {t}
              </li>
            ))}
          </ul>
        ) : null}
        <span className="mt-auto inline-flex items-center gap-1 pt-1 text-sm font-medium text-accent">
          {dict.projects.viewCase}
          <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
        </span>
      </div>
    </article>
  );
}

export function PostCard({ ctx, post }: { ctx: SiteContext; post: Post }) {
  const { locale, dict, paths } = ctx;
  const title = pick(post.title, locale);
  return (
    <article className="card card-hover group relative flex w-full flex-col overflow-hidden">
      <div className="relative aspect-[16/10] overflow-hidden border-b border-border">
        <Cover src={post.cover} title={title} />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <p className="font-mono text-xs text-subtle">
          <time dateTime={post.publishedAt}>{formatDate(post.publishedAt, locale)}</time>
          {" · "}
          {readingTime(pick(post.content, locale))} {dict.blog.minRead}
        </p>
        <h3 className="text-lg font-semibold leading-snug">
          <Link href={paths.post(locale, post)} className="after:absolute after:inset-0">
            {title}
          </Link>
        </h3>
        <p className="line-clamp-3 text-sm leading-relaxed text-muted">{pick(post.excerpt, locale)}</p>
        {post.tags.length ? (
          <ul className="mt-auto flex flex-wrap gap-1.5 pt-2">
            {post.tags.slice(0, 3).map((t) => (
              <li key={t} className="chip">
                {t}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </article>
  );
}
