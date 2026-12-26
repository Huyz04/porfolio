import Link from "next/link";
import { buildSlugMap } from "@/lib/content";
import { contactHref, navItems, type SiteContext } from "@/lib/site-context";
import { initials } from "@/lib/utils";
import { LanguageSwitcher, MobileNav, ThemeToggle } from "./nav-client";

export function Header({ ctx }: { ctx: SiteContext }) {
  const { content, locale, locales, dict, paths, base } = ctx;
  const { name, logo } = content.profile;
  const items = navItems(ctx);
  // Menu ngang chỉ đủ chỗ cho vài mục; "Liên hệ" đã có nút riêng.
  const desktop = items.filter((i) => i.key !== "contact").slice(0, 6);
  const contact = contactHref(ctx);

  return (
    <header className="no-print sticky top-0 z-40 border-b border-border/70 bg-bg/80 backdrop-blur-xl">
      <div className="container-page flex h-16 items-center justify-between gap-3">
        <Link href={paths.home(locale)} className="flex min-w-0 items-center gap-2.5 font-semibold" aria-label={`${name} – ${dict.misc.home}`}>
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo} alt={name} className="h-9 w-auto max-w-40 object-contain" />
          ) : (
            <>
              <span className="grid size-8 shrink-0 place-items-center rounded-(--radius-btn) bg-gradient-to-br from-accent to-accent-2 text-xs font-bold text-accent-fg">
                {initials(name)}
              </span>
              <span className="font-display truncate">{name}</span>
            </>
          )}
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-0.5 lg:flex">
          {desktop.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              className="whitespace-nowrap rounded-(--radius-btn) px-2.5 py-2 text-sm font-medium text-muted transition-colors hover:bg-accent-soft hover:text-fg"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          {locales.length > 1 ? (
            <LanguageSwitcher locale={locale} locales={locales} base={base} slugMap={buildSlugMap(content)} label={dict.misc.language} />
          ) : null}
          <ThemeToggle label={dict.misc.theme} />
          {contact ? (
            <Link href={contact} className="btn btn-primary btn-sm hidden sm:inline-flex">
              {dict.hero.ctaContact}
            </Link>
          ) : null}
          <MobileNav items={items} openLabel={dict.misc.menu} closeLabel={dict.misc.close} />
        </div>
      </div>
    </header>
  );
}
