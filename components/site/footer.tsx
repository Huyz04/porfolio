import { ArrowUp } from "lucide-react";
import Link from "next/link";
import { APP_NAME, personalMode, rootUrl } from "@/lib/config";
import { pick } from "@/lib/i18n";
import { navItems, type SiteContext } from "@/lib/site-context";
import { isExternal, safeHref } from "@/lib/utils";

export function Footer({ ctx }: { ctx: SiteContext }) {
  const { content, locale, dict } = ctx;
  const { profile } = content;
  const year = new Date().getFullYear();
  const role = pick(profile.role, locale);
  const address = pick(profile.address, locale);

  return (
    <footer className="no-print border-t border-border">
      <div className="container-page flex flex-col gap-8 py-10 md:flex-row md:items-start md:justify-between">
        <div className="max-w-sm">
          <p className="font-display font-semibold">{profile.name}</p>
          {role ? <p className="mt-1 text-sm text-muted">{role}</p> : null}
          {address ? <p className="mt-1 text-sm text-subtle">{address}</p> : null}
        </div>

        <nav aria-label="Footer" className="flex max-w-md flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
          {navItems(ctx).map((item) => (
            <Link key={item.key} href={item.href} className="hover:text-fg">
              {item.label}
            </Link>
          ))}
        </nav>

        {profile.socials.length ? (
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {profile.socials.map((s) => {
              const href = safeHref(s.url);
              if (!href) return null;
              return (
                <li key={`${s.label}-${s.url}`}>
                  <a href={href} {...(isExternal(href) ? { target: "_blank", rel: "me noopener noreferrer" } : {})} className="text-muted hover:text-accent">
                    {s.label}
                  </a>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>
      <div className="border-t border-border">
        <div className="container-page flex flex-wrap items-center justify-between gap-3 py-5 text-xs text-subtle">
          <p>
            © {year} {profile.name}. {dict.footer.rights}
          </p>
          {!personalMode() ? (
            <p>
              {dict.footer.madeWith}{" "}
              <a href={rootUrl()} target="_blank" rel="noopener" className="font-medium hover:text-fg">
                {APP_NAME}
              </a>
            </p>
          ) : null}
          <a href="#top" className="inline-flex items-center gap-1.5 hover:text-fg">
            <ArrowUp className="size-3.5" aria-hidden="true" />
            {dict.footer.top}
          </a>
        </div>
      </div>
    </footer>
  );
}
