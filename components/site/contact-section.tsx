import { Clock, Mail, MapPin, MessageCircle, Phone, type LucideIcon } from "lucide-react";
import { pick } from "@/lib/i18n";
import type { SiteContext } from "@/lib/site-context";
import { cn, isExternal, safeHref } from "@/lib/utils";
import { ContactForm } from "./contact-form";
import { Section } from "./section";

export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;
export const zaloHref = (zalo: string) => `https://zalo.me/${zalo.replace(/\D/g, "")}`;

export function ContactSection({
  ctx,
  frame,
}: {
  ctx: SiteContext;
  frame: { id: string; eyebrow: string; title: string; subtitle: string; className?: string };
}) {
  const { content, locale, dict } = ctx;
  const { profile } = content;
  const address = pick(profile.address, locale);
  const hours = pick(profile.openingHours, locale);
  const rows = [
    profile.phone && { icon: Phone, label: dict.contact.phoneLabel, value: profile.phone, href: telHref(profile.phone) },
    profile.zalo && { icon: MessageCircle, label: dict.contact.zaloLabel, value: profile.zalo, href: zaloHref(profile.zalo) },
    profile.email && { icon: Mail, label: dict.contact.emailLabel, value: profile.email, href: `mailto:${profile.email}` },
    address && { icon: MapPin, label: dict.contact.addressLabel, value: address, href: null },
    hours && { icon: Clock, label: dict.contact.hoursLabel, value: hours, href: null },
  ].filter(Boolean) as { icon: LucideIcon; label: string; value: string; href: string | null }[];
  const socials = profile.socials.flatMap((s) => {
    const href = safeHref(s.url);
    return href ? [{ label: s.label, href }] : [];
  });
  const hasDirect = rows.length > 0 || socials.length > 0;

  return (
    <Section {...frame}>
      <div className={cn("grid gap-8", hasDirect && "lg:grid-cols-[1fr_1.2fr]")}>
        {hasDirect ? (
          <div className="reveal">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-subtle">{dict.contact.direct}</h3>
            <ul className="mt-4 space-y-4">
              {rows.map((row) => (
                <li key={row.label} className="flex items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-(--radius-btn) bg-accent-soft text-accent">
                    <row.icon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 text-sm">
                    <span className="block text-subtle">{row.label}</span>
                    {row.href ? (
                      <a href={row.href} {...(isExternal(row.href) ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="break-words font-medium hover:text-accent">
                        {row.value}
                      </a>
                    ) : (
                      <span className="font-medium">{row.value}</span>
                    )}
                  </span>
                </li>
              ))}
            </ul>

            {socials.length ? (
              <ul className="mt-8 flex flex-wrap gap-2">
                {socials.map((s) => (
                  <li key={`${s.label}-${s.href}`}>
                    <a
                      href={s.href}
                      {...(isExternal(s.href) ? { target: "_blank", rel: "me noopener noreferrer" } : {})}
                      className="chip transition-colors hover:border-accent hover:text-accent"
                    >
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}

        <div className="reveal">
          <ContactForm locale={locale} labels={dict.contact} disabledNote={ctx.preview ? dict.preview.form : undefined} />
        </div>
      </div>

      {profile.mapUrl ? (
        <div className="reveal mt-10 overflow-hidden rounded-(--radius-card) border border-border">
          <iframe
            src={profile.mapUrl}
            title={dict.contact.map}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="block h-80 w-full border-0"
            allowFullScreen
          />
        </div>
      ) : null}
    </Section>
  );
}
