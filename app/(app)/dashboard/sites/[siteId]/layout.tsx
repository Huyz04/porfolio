import { ExternalLink, Eye } from "lucide-react";
import { PreviewPane } from "@/components/admin/preview-pane";
import { SiteNav } from "@/components/admin/site-nav";
import { TopBar } from "@/components/admin/top-bar";
import { personalMode } from "@/lib/config";
import { siteLocales } from "@/lib/content";
import { countUnread } from "@/lib/data/messages";
import { primaryUrl, requireSite } from "@/lib/data/sites";

export default async function SiteAdminLayout({ children, params }: LayoutProps<"/dashboard/sites/[siteId]">) {
  const { siteId } = await params;
  const { user, site } = await requireSite(siteId);
  const [unread, url] = await Promise.all([countUnread(site.id), primaryUrl(site)]);
  const locales = siteLocales(site.content.settings.languages);
  const locale = locales.includes(site.content.settings.defaultLocale) ? site.content.settings.defaultLocale : locales[0];
  const live = site.status === "published" && !site.suspended;

  return (
    <>
      <TopBar user={user} />
      <div className="lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] xl:grid-cols-[13rem_minmax(0,40rem)_minmax(0,1fr)]">
        <div className="border-b border-border bg-surface p-3 lg:sticky lg:top-14 lg:h-[calc(100dvh-3.5rem)] lg:border-b-0 lg:border-r">
          <div className="mb-3 hidden px-1 lg:block">
            <p className="truncate font-semibold">{site.content.profile.name}</p>
            <p className="truncate text-xs text-subtle">{url.replace(/^https?:\/\//, "")}</p>
          </div>
          <SiteNav siteId={site.id} unread={unread} personal={personalMode()} />
          <div className="mt-2 flex gap-2 lg:mt-4 lg:flex-col">
            <a href={`/preview/${site.id}/${locale}`} target="_blank" rel="noopener" className="btn btn-ghost btn-sm xl:hidden">
              <Eye className="size-4" aria-hidden="true" />
              Xem trước
            </a>
            {live ? (
              <a href={url} target="_blank" rel="noopener" className="btn btn-ghost btn-sm">
                <ExternalLink className="size-4" aria-hidden="true" />
                Mở website
              </a>
            ) : null}
          </div>
        </div>
        <main className="min-w-0 px-4 py-6 sm:px-6">
          <div className="mx-auto max-w-2xl xl:max-w-none">{children}</div>
        </main>
        <PreviewPane siteId={site.id} locale={locale} version={site.version} />
      </div>
    </>
  );
}
