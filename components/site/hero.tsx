import { ArrowRight, Download, FileText, MessageCircle } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { pick } from "@/lib/i18n";
import { contactHref, hasSection, type SiteContext } from "@/lib/site-context";
import { cn, initials, safeHref } from "@/lib/utils";
import { zaloHref } from "./contact-section";
import { SmartImage } from "./smart-image";

const dotColor = { open: "text-success", limited: "text-warning", closed: "text-subtle" } as const;
const step = (i: number) => ({ "--i": i }) as React.CSSProperties;

/** Nút hành động theo loại website. */
function actions(ctx: SiteContext) {
  const { dict, locale, paths, content, kind } = ctx;
  const contact = contactHref(ctx);
  const buttons: { href: string; label: string; icon?: "arrow" | "download" | "cv" | "zalo"; external?: boolean }[] = [];
  const { zalo } = content.profile;
  if (zalo) buttons.push({ href: zaloHref(zalo), label: dict.hero.ctaZalo, icon: "zalo", external: true });

  if (kind === "personal") {
    if (hasSection(ctx, "projects")) buttons.push({ href: paths.projects(locale), label: dict.hero.ctaProjects, icon: "arrow" });
    if (contact) buttons.push({ href: contact, label: dict.hero.ctaContact });
    const file = safeHref(pick(content.profile.cv, locale));
    buttons.push(
      file
        ? { href: file, label: dict.hero.downloadCv, icon: "download", external: true }
        : { href: paths.cv(locale), label: dict.hero.viewCv, icon: "cv" },
    );
  } else {
    if (contact) buttons.push({ href: contact, label: dict.hero.ctaContact, icon: "arrow" });
    if (hasSection(ctx, "services")) buttons.push({ href: paths.anchor(locale, "services"), label: dict.hero.ctaServices });
    else if (hasSection(ctx, "projects")) buttons.push({ href: paths.projects(locale), label: dict.hero.ctaProjects });
  }
  return buttons;
}

function Buttons({ ctx, centered, onImage }: { ctx: SiteContext; centered?: boolean; onImage?: boolean }) {
  return (
    <div className={cn("fade-up mt-9 flex flex-wrap items-center gap-3", centered && "justify-center")} style={step(4)}>
      {actions(ctx).map((button, i) => {
        const className = cn(
          "btn",
          button.icon === "zalo"
            ? "bg-[#0068ff] text-white"
            : i === 0
              ? "btn-primary"
              : onImage
                ? "border border-white/50 bg-white/10 text-white backdrop-blur"
                : "btn-ghost",
        );
        const inner = (
          <>
            {button.icon === "zalo" ? <MessageCircle className="size-4" aria-hidden="true" /> : null}
            {button.icon === "download" ?<Download className="size-4" aria-hidden="true" /> : null}
            {button.icon === "cv" ? <FileText className="size-4" aria-hidden="true" /> : null}
            {button.label}
            {button.icon === "arrow" ? <ArrowRight className="size-4" aria-hidden="true" /> : null}
          </>
        );
        return button.external ? (
          <a key={button.href} href={button.href} target="_blank" rel="noopener noreferrer" className={className}>
            {inner}
          </a>
        ) : (
          <Link key={button.href} href={button.href} className={className}>
            {inner}
          </Link>
        );
      })}
    </div>
  );
}

function Copy({ ctx, centered, onImage, badge }: { ctx: SiteContext; centered?: boolean; onImage?: boolean; badge?: ReactNode }) {
  const { content, locale, dict, kind } = ctx;
  const { profile } = content;
  const role = pick(profile.role, locale);
  const headline = pick(profile.headline, locale);
  const intro = pick(profile.intro, locale);
  const personal = kind === "personal";
  const soft = onImage ? "text-white/85" : "text-muted";

  return (
    <div className={cn(centered && "mx-auto max-w-3xl text-center")}>
      {badge}
      {personal && profile.availability ? (
        <p className="fade-up mb-6" style={step(0)}>
          <span className={cn("inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-medium", dotColor[profile.availability])}>
            <span className="pulse-dot size-2 rounded-full bg-current" aria-hidden="true" />
            <span className="text-muted">{dict.hero.availability[profile.availability]}</span>
          </span>
        </p>
      ) : null}

      {personal ? (
        <p className={cn("fade-up font-medium", soft)} style={step(1)}>
          {headline ? (
            <>
              {dict.hero.greeting} <strong className={onImage ? "text-white" : "text-fg"}>{profile.name}</strong>
              {role ? (
                <>
                  <span aria-hidden="true"> · </span>
                  <span className={onImage ? "font-semibold text-white" : "font-semibold text-accent"}>{role}</span>
                </>
              ) : null}
            </>
          ) : (
            dict.hero.greeting
          )}
        </p>
      ) : role && role !== headline ? (
        <p className={cn("fade-up eyebrow", onImage && "!text-white/85")} style={step(1)}>
          {role}
        </p>
      ) : null}

      <h1 id="hero-title" className="fade-up mt-3 text-4xl font-bold leading-[1.12] sm:text-5xl lg:text-6xl" style={step(2)}>
        {headline || profile.name}
      </h1>

      {personal && !headline && role ? (
        <p className={cn("fade-up mt-3 text-2xl font-semibold", onImage ? "text-white" : "text-gradient")} style={step(2)}>
          {role}
        </p>
      ) : null}

      {intro ? (
        <p className={cn("fade-up mt-6 max-w-2xl text-lg leading-relaxed", soft, centered && "mx-auto")} style={step(3)}>
          {intro}
        </p>
      ) : null}

      <Buttons ctx={ctx} centered={centered} onImage={onImage} />
    </div>
  );
}

export function Hero({ ctx }: { ctx: SiteContext }) {
  const { content, kind } = ctx;
  const { profile, settings } = content;
  const personal = kind === "personal";
  let layout = settings.theme.hero;

  const sideImage = personal ? profile.photo : profile.photo || profile.cover;
  // Doanh nghiệp chưa có ảnh thì bố cục "chữ + ảnh" chuyển về canh giữa cho khỏi trống.
  if (layout === "split" && !personal && !sideImage) layout = "centered";

  if (layout === "cover") {
    return (
      <section aria-labelledby="hero-title" className="relative isolate overflow-hidden text-white">
        <div className="absolute inset-0 -z-10 bg-[color-mix(in_oklab,var(--brand)_70%,#05060a)]">
          {profile.cover ? <SmartImage src={profile.cover} alt="" sizes="100vw" eager /> : null}
          <div className={cn("absolute inset-0", profile.cover ? "bg-black/55" : "bg-gradient-to-br from-transparent to-black/45")} />
        </div>
        <div className="container-page flex min-h-[32rem] items-center justify-center py-20 sm:min-h-[36rem]">
          <Copy ctx={ctx} centered onImage />
        </div>
      </section>
    );
  }

  if (layout === "centered") {
    return (
      <section aria-labelledby="hero-title" className="relative isolate">
        <div className="hero-backdrop" aria-hidden="true" />
        <div className="container-page py-16 sm:py-24">
          <Copy
            ctx={ctx}
            centered
            badge={
              personal ? (
                <div className="fade-up mb-6 flex justify-center">
                  <span className="relative grid size-32 place-items-center overflow-hidden rounded-full border-4 border-surface bg-accent-soft text-4xl font-bold text-accent shadow-[var(--shadow)]">
                    {profile.photo ? <SmartImage src={profile.photo} alt={profile.name} sizes="128px" eager /> : initials(profile.name)}
                  </span>
                </div>
              ) : null
            }
          />
          {!personal && profile.cover ? (
            <div className="fade-up relative mt-14 aspect-[21/9] overflow-hidden rounded-(--radius-card) border border-border" style={step(5)}>
              <SmartImage src={profile.cover} alt="" sizes="(min-width: 1152px) 72rem, 100vw" eager />
            </div>
          ) : null}
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="hero-title" className="relative isolate">
      <div className="hero-backdrop" aria-hidden="true" />
      <div
        className={cn(
          "container-page grid items-center gap-12 py-14 sm:py-24",
          personal ? "lg:grid-cols-[1.35fr_1fr]" : "lg:grid-cols-2",
        )}
      >
        <Copy ctx={ctx} />
        <div className={cn("fade-up w-full", personal && "mx-auto max-w-xs lg:max-w-sm")} style={step(3)}>
          <div className="relative">
            <div className="absolute -inset-3 rounded-[2.2rem] bg-gradient-to-br from-accent to-accent-2 opacity-20 blur-2xl" aria-hidden="true" />
            <div
              className={cn(
                "relative overflow-hidden rounded-(--radius-card) border border-border bg-surface shadow-[var(--shadow)]",
                personal ? "aspect-[4/5]" : "aspect-[4/3]",
              )}
            >
              {sideImage ? (
                <SmartImage src={sideImage} alt={profile.name} sizes="(min-width: 1024px) 36rem, 100vw" eager />
              ) : (
                <div className="cover-fallback absolute inset-0 grid place-items-center">
                  <span className="text-gradient text-8xl font-bold">{initials(profile.name)}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
