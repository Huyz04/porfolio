import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { visibleSections } from "@/lib/content";
import { pick } from "@/lib/i18n";
import { sectionText, type SiteContext } from "@/lib/site-context";
import { formatMonth } from "@/lib/utils";
import { Markdown } from "./markdown";
import { PrintButton } from "./print-button";
import { SmartImage } from "./smart-image";

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-6">
      <h2 className="border-b-2 border-accent pb-1 text-sm font-bold uppercase tracking-wider text-accent">{title}</h2>
      <div className="mt-3 space-y-3">{children}</div>
    </section>
  );
}

/** CV một trang (in hoặc lưu PDF từ trình duyệt), dựng từ chính nội dung website. */
export function CvView({ ctx }: { ctx: SiteContext }) {
  const { content, locale, dict, paths, origin } = ctx;
  const { profile } = content;
  const about = pick(profile.about, locale) || pick(profile.intro, locale);
  const contacts = [
    profile.email,
    profile.phone,
    pick(profile.address, locale),
    origin.replace(/^https?:\/\//, ""),
    ...profile.socials.map((s) => s.url.replace(/^https?:\/\/(www\.)?/, "")),
  ].filter(Boolean);

  const blocks = visibleSections(content, locale).map((section) => {
    const title = sectionText(ctx, section).title;
    switch (section.key) {
      case "experience":
        return (
          <Block key={section.key} title={title}>
            {content.experience.map((e) => (
              <div key={e.id} className="cv-block">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <h3 className="font-semibold">
                    {pick(e.role, locale)} · {e.company}
                  </h3>
                  <p className="text-xs text-subtle">
                    {formatMonth(e.start, locale)} – {e.end ? formatMonth(e.end, locale) : dict.misc.present}
                  </p>
                </div>
                <Markdown className="mt-1">{pick(e.description, locale)}</Markdown>
                {e.tags.length ? <p className="mt-1 text-xs text-subtle">{e.tags.join(" · ")}</p> : null}
              </div>
            ))}
          </Block>
        );
      case "education":
        return (
          <Block key={section.key} title={title}>
            {content.education.map((e) => (
              <div key={e.id} className="cv-block flex flex-wrap items-baseline justify-between gap-x-4">
                <p>
                  <span className="font-semibold">{pick(e.title, locale)}</span>
                  <span className="text-muted"> · {e.school}</span>
                </p>
                <p className="text-xs text-subtle">{e.period}</p>
              </div>
            ))}
          </Block>
        );
      case "skills":
        return (
          <Block key={section.key} title={title}>
            {content.skills.map((g) => (
              <p key={g.id} className="cv-block text-sm">
                <span className="font-semibold">{pick(g.name, locale)}: </span>
                <span className="text-muted">{g.items.join(", ")}</span>
              </p>
            ))}
          </Block>
        );
      case "projects":
        return (
          <Block key={section.key} title={title}>
            {content.projects.slice(0, 6).map((p) => (
              <div key={p.id} className="cv-block text-sm">
                <p className="font-semibold">
                  {pick(p.title, locale)}
                  {p.year ? <span className="font-normal text-subtle"> · {p.year}</span> : null}
                </p>
                <p className="text-muted">{pick(p.summary, locale)}</p>
              </div>
            ))}
          </Block>
        );
      default:
        return null;
    }
  });

  return (
    <div className="bg-bg px-3 py-8 sm:py-12 print:bg-white print:p-0">
      <div className="no-print mx-auto mb-4 flex max-w-[210mm] items-center justify-between gap-3">
        <Link href={paths.home(locale)} className="btn btn-ghost btn-sm">
          <ArrowLeft className="size-4" aria-hidden="true" />
          {dict.cv.back}
        </Link>
        <PrintButton label={dict.cv.print} />
      </div>
      <article className="cv-paper mx-auto max-w-[210mm] rounded-lg border border-border p-6 shadow-[var(--shadow)] sm:p-12">
        <header className="flex items-center gap-5">
          {profile.photo ? (
            <span className="relative size-24 shrink-0 overflow-hidden rounded-full">
              <SmartImage src={profile.photo} alt={profile.name} sizes="96px" eager />
            </span>
          ) : null}
          <div className="min-w-0">
            <h1 className="text-3xl font-bold">{profile.name}</h1>
            {pick(profile.role, locale) ? <p className="text-lg text-accent">{pick(profile.role, locale)}</p> : null}
            <p className="mt-1 break-words text-xs text-muted">{contacts.join("  |  ")}</p>
          </div>
        </header>
        {about ? (
          <Block title={dict.cv.summary}>
            <Markdown>{about}</Markdown>
          </Block>
        ) : null}
        {blocks}
      </article>
    </div>
  );
}
