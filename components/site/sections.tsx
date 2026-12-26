import { ArrowRight, Check, ChevronDown, Quote } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { customBlockFor, featuredProjects, visibleSections } from "@/lib/content";
import { pick } from "@/lib/i18n";
import { isSampleSection, sectionAnchor, sectionText, type SiteContext } from "@/lib/site-context";
import type { SectionConfig } from "@/lib/types";
import { cn, formatMonth, initials, isExternal, safeHref } from "@/lib/utils";
import { PostCard, ProjectCard } from "./cards";
import { ContactSection } from "./contact-section";
import { Icon } from "./icon";
import { JsonLd } from "./json-ld";
import { Markdown } from "./markdown";
import { Section } from "./section";
import { SmartImage } from "./smart-image";

type Frame = {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  note?: string;
  className?: string;
};

type Renderer = (ctx: SiteContext, frame: Frame, section: SectionConfig) => ReactNode;

const newTab = (href: string) => (isExternal(href) ? { target: "_blank", rel: "noopener noreferrer" } : {});

const about: Renderer = (ctx, frame) => {
  const text = pick(ctx.content.profile.about, ctx.locale);
  const { stats } = ctx.content.profile;
  return (
    <Section {...frame}>
      <div className={cn("grid gap-10", text && stats.length > 0 && "lg:grid-cols-[1.4fr_1fr]")}>
        {text ? <Markdown className="reveal max-w-3xl">{text}</Markdown> : null}
        {stats.length ? (
          <ul className={cn("grid grid-cols-2 gap-4 self-start", !text && "sm:grid-cols-4")}>
            {stats.map((s, i) => (
              <li key={i} className="card reveal p-5">
                <p className="text-gradient text-3xl font-bold sm:text-4xl">{s.value}</p>
                <p className="mt-1 text-sm text-muted">{pick(s.label, ctx.locale)}</p>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </Section>
  );
};

const services: Renderer = (ctx, frame) => (
  <Section {...frame}>
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {ctx.content.services.map((s) => (
        <li key={s.id} className="card card-hover reveal flex flex-col overflow-hidden">
          {s.image ? (
            <div className="relative aspect-[16/10] border-b border-border">
              <SmartImage src={s.image} alt="" />
            </div>
          ) : null}
          <div className="flex flex-1 flex-col p-6">
            {!s.image ? (
              <span className="mb-4 grid size-11 place-items-center rounded-(--radius-btn) bg-accent-soft text-accent">
                <Icon name={s.icon} className="size-5" />
              </span>
            ) : null}
            <h3 className="text-lg font-semibold">{pick(s.title, ctx.locale)}</h3>
            {pick(s.description, ctx.locale) ? (
              <p className="mt-2 text-sm leading-relaxed text-muted">{pick(s.description, ctx.locale)}</p>
            ) : null}
            {s.features.length ? (
              <ul className="mt-5 space-y-2 border-t border-border pt-5 text-sm">
                {s.features.map((f, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                    <span>{pick(f.text, ctx.locale)}</span>
                  </li>
                ))}
              </ul>
            ) : null}
            {pick(s.price, ctx.locale) ? <p className="mt-auto pt-5 text-base font-semibold text-accent">{pick(s.price, ctx.locale)}</p> : null}
          </div>
        </li>
      ))}
    </ul>
  </Section>
);

const skills: Renderer = (ctx, frame) => (
  <Section {...frame}>
    <div className="grid gap-5 md:grid-cols-2">
      {ctx.content.skills.map((g) => (
        <div key={g.id} className="card reveal p-6">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-accent">{pick(g.name, ctx.locale)}</h3>
          <ul className="mt-4 flex flex-wrap gap-2">
            {g.items.map((item) => (
              <li key={item} className="chip !text-fg">
                {item}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  </Section>
);

const experience: Renderer = (ctx, frame) => (
  <Section {...frame}>
    <ol className="relative max-w-3xl space-y-8 border-l border-border pl-6 sm:pl-8">
      {ctx.content.experience.map((e) => {
        const href = safeHref(e.url);
        return (
          <li key={e.id} className="reveal relative">
            <span className="absolute -left-[1.95rem] top-1.5 size-3 rounded-full border-2 border-accent bg-bg sm:-left-[2.45rem]" aria-hidden="true" />
            <p className="font-mono text-xs text-subtle">
              <time dateTime={e.start}>{formatMonth(e.start, ctx.locale)}</time>
              {" – "}
              {e.end ? <time dateTime={e.end}>{formatMonth(e.end, ctx.locale)}</time> : ctx.dict.misc.present}
            </p>
            <h3 className="mt-1 text-lg font-semibold">
              {pick(e.role, ctx.locale)}
              <span className="text-muted"> @ </span>
              {href ? (
                <a href={href} {...newTab(href)} className="text-accent hover:underline">
                  {e.company}
                </a>
              ) : (
                e.company
              )}
            </h3>
            {pick(e.location, ctx.locale) ? <p className="text-sm text-subtle">{pick(e.location, ctx.locale)}</p> : null}
            <Markdown className="mt-3 !text-[0.95rem]">{pick(e.description, ctx.locale)}</Markdown>
            {e.tags.length ? (
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {e.tags.map((t) => (
                  <li key={t} className="chip">
                    {t}
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        );
      })}
    </ol>
  </Section>
);

const education: Renderer = (ctx, frame) => (
  <Section {...frame}>
    <ul className="grid gap-5 md:grid-cols-2">
      {ctx.content.education.map((e) => {
        const href = safeHref(e.url);
        return (
          <li key={e.id} className="card reveal p-6">
            {e.period ? <p className="font-mono text-xs text-subtle">{e.period}</p> : null}
            <h3 className="mt-1 text-lg font-semibold">{pick(e.title, ctx.locale)}</h3>
            <p className="text-sm text-accent">
              {href ? (
                <a href={href} {...newTab(href)} className="hover:underline">
                  {e.school}
                </a>
              ) : (
                e.school
              )}
            </p>
            {pick(e.description, ctx.locale) ? <p className="mt-2 text-sm text-muted">{pick(e.description, ctx.locale)}</p> : null}
          </li>
        );
      })}
    </ul>
  </Section>
);

function ViewAll({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="btn btn-ghost btn-sm">
      {label}
      <ArrowRight className="size-4" aria-hidden="true" />
    </Link>
  );
}

const projects: Renderer = (ctx, frame) => {
  const list = featuredProjects(ctx.content);
  return (
    <Section
      {...frame}
      action={
        ctx.content.projects.length > list.length ? (
          <ViewAll href={ctx.paths.projects(ctx.locale)} label={ctx.dict.projects.viewAll} />
        ) : undefined
      }
    >
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((p) => (
          <div key={p.id} className="reveal flex">
            <ProjectCard ctx={ctx} project={p} />
          </div>
        ))}
      </div>
    </Section>
  );
};

const gallery: Renderer = (ctx, frame) => (
  <Section {...frame}>
    <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
      {ctx.content.gallery.map((photo) => {
        const caption = pick(photo.caption, ctx.locale);
        const href = safeHref(photo.image);
        return (
          <li key={photo.id} className="reveal">
            <figure>
              <a
                href={href ?? undefined}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative block aspect-square overflow-hidden rounded-(--radius-card) border border-border"
                aria-label={caption || frame.title}
              >
                {photo.image ? (
                  <SmartImage src={photo.image} alt={caption} sizes="(min-width: 1024px) 18rem, 50vw" className="transition-transform duration-500 group-hover:scale-105" />
                ) : (
                  <span className="cover-fallback absolute inset-0" />
                )}
              </a>
              {caption ? <figcaption className="mt-2 text-sm text-muted">{caption}</figcaption> : null}
            </figure>
          </li>
        );
      })}
    </ul>
  </Section>
);

const clients: Renderer = (ctx, frame) => (
  <Section {...frame}>
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {ctx.content.clients.map((c) => {
        const href = safeHref(c.url);
        const inner = c.logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={c.logo} alt={c.name} loading="lazy" className="max-h-12 w-auto max-w-full object-contain" />
        ) : (
          <span className="text-center text-sm font-semibold text-muted">{c.name}</span>
        );
        const className = "card reveal grid min-h-24 w-full place-items-center p-5";
        return (
          <li key={c.id} className="flex">
            {href ? (
              <a href={href} {...newTab(href)} className={className} aria-label={c.name}>
                {inner}
              </a>
            ) : (
              <div className={className}>{inner}</div>
            )}
          </li>
        );
      })}
    </ul>
  </Section>
);

const team: Renderer = (ctx, frame) => (
  <Section {...frame}>
    <ul className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
      {ctx.content.team.map((m) => (
        <li key={m.id} className="card reveal overflow-hidden text-center">
          <div className="relative aspect-square border-b border-border">
            {m.photo ? (
              <SmartImage src={m.photo} alt={m.name} sizes="(min-width: 1024px) 18rem, 50vw" />
            ) : (
              <span className="cover-fallback absolute inset-0 grid place-items-center text-4xl font-bold text-accent">{initials(m.name)}</span>
            )}
          </div>
          <div className="p-4">
            <h3 className="font-semibold">{m.name}</h3>
            {pick(m.role, ctx.locale) ? <p className="text-sm text-accent">{pick(m.role, ctx.locale)}</p> : null}
            {pick(m.bio, ctx.locale) ? <p className="mt-2 text-sm text-muted">{pick(m.bio, ctx.locale)}</p> : null}
          </div>
        </li>
      ))}
    </ul>
  </Section>
);

const testimonials: Renderer = (ctx, frame) => (
  <Section {...frame}>
    <ul className="grid gap-5 md:grid-cols-2">
      {ctx.content.testimonials.map((t) => (
        <li key={t.id} className="flex">
          <figure className="card reveal flex w-full flex-col p-6">
            <Quote className="size-6 text-accent" aria-hidden="true" />
            <blockquote className="mt-4 flex-1 text-base leading-relaxed">{pick(t.quote, ctx.locale)}</blockquote>
            <figcaption className="mt-6 flex items-center gap-3">
              <span className="relative grid size-11 shrink-0 place-items-center overflow-hidden rounded-full bg-accent-soft text-sm font-semibold text-accent">
                {t.avatar ? <SmartImage src={t.avatar} alt="" sizes="44px" /> : initials(t.name)}
              </span>
              <span className="text-sm">
                <span className="block font-semibold">{t.name}</span>
                <span className="text-muted">{[pick(t.role, ctx.locale), t.company].filter(Boolean).join(", ")}</span>
              </span>
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  </Section>
);

const faq: Renderer = (ctx, frame) => (
  <Section {...frame}>
    {!ctx.preview ? (
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: ctx.content.faq.map((f) => ({
            "@type": "Question",
            name: pick(f.question, ctx.locale),
            acceptedAnswer: { "@type": "Answer", text: pick(f.answer, ctx.locale) },
          })),
        }}
      />
    ) : null}
    <div className="max-w-3xl space-y-3">
      {ctx.content.faq.map((f) => (
        <details key={f.id} className="card group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-medium [&::-webkit-details-marker]:hidden">
            {pick(f.question, ctx.locale)}
            <ChevronDown className="size-4 shrink-0 text-accent transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <p className="whitespace-pre-line px-5 pb-5 text-sm leading-relaxed text-muted">{pick(f.answer, ctx.locale)}</p>
        </details>
      ))}
    </div>
  </Section>
);

const posts: Renderer = (ctx, frame) => (
  <Section
    {...frame}
    action={ctx.content.posts.length > 3 ? <ViewAll href={ctx.paths.blog(ctx.locale)} label={ctx.dict.blog.viewAll} /> : undefined}
  >
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {ctx.content.posts.slice(0, 3).map((p) => (
        <div key={p.id} className="reveal flex">
          <PostCard ctx={ctx} post={p} />
        </div>
      ))}
    </div>
  </Section>
);

const custom: Renderer = (ctx, frame, section) => {
  const block = customBlockFor(ctx.content, section.key);
  if (!block) return null;
  const body = pick(block.body, ctx.locale);
  const label = pick(block.buttonLabel, ctx.locale);
  const href = safeHref(block.buttonUrl);
  return (
    <Section {...frame}>
      <div className={cn("grid items-center gap-10", block.image && (body || href) && "lg:grid-cols-2")}>
        <div className="reveal">
          <Markdown className="max-w-3xl">{body}</Markdown>
          {href && label ? (
            <a href={href} {...newTab(href)} className="btn btn-primary mt-7">
              {label}
              <ArrowRight className="size-4" aria-hidden="true" />
            </a>
          ) : null}
        </div>
        {block.image ? (
          <div className="reveal relative aspect-[4/3] overflow-hidden rounded-(--radius-card) border border-border">
            <SmartImage src={block.image} alt={pick(block.title, ctx.locale)} sizes="(min-width: 1024px) 36rem, 100vw" />
          </div>
        ) : null}
      </div>
    </Section>
  );
};

const renderers: Record<string, Renderer> = {
  about,
  services,
  skills,
  experience,
  education,
  projects,
  gallery,
  clients,
  team,
  testimonials,
  faq,
  posts,
  contact: (ctx, frame) => <ContactSection ctx={ctx} frame={frame} />,
};

/** Các mục của trang chủ, đúng thứ tự khách đã sắp xếp. */
export function HomeSections({ ctx }: { ctx: SiteContext }) {
  return visibleSections(ctx.content, ctx.locale).map((section, index) => {
    const render = section.key.startsWith("custom:") ? custom : renderers[section.key];
    if (!render) return null;
    const text = sectionText(ctx, section);
    const frame: Frame = {
      id: sectionAnchor(section.key),
      eyebrow: text.nav,
      title: text.title,
      subtitle: text.subtitle,
      note: isSampleSection(ctx, section.key) ? ctx.dict.preview.sample : undefined,
      // Xen kẽ nền để các mục tách bạch
      className: index % 2 === 1 ? "border-y border-border bg-surface/60" : undefined,
    };
    return <div key={section.key}>{render(ctx, frame, section)}</div>;
  });
}
