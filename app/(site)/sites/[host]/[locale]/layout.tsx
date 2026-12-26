import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { permanentRedirect, redirect } from "next/navigation";
import { SiteDocument } from "@/components/site/document";
import { SiteShell } from "@/components/site/shell";
import { loadPublicSite, missingSite } from "@/lib/data/public-site";
import { textOn } from "@/lib/theme";
import { initials } from "@/lib/utils";
import "../../../../globals.css";

export const dynamic = "force-dynamic";

export const viewport: Viewport = { colorScheme: "light dark" };

type Props = LayoutProps<"/sites/[host]/[locale]">;

/** Favicon: logo của khách, chưa có thì ô màu thương hiệu kèm chữ cái đầu. */
function favicon(name: string, logo: string, color: string) {
  if (logo) return logo;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="${color}"/><text x="32" y="42" font-family="Arial" font-size="28" font-weight="700" text-anchor="middle" fill="${textOn(color)}">${initials(name).replace(/[<>&"']/g, "")}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { host, locale } = await params;
  const data = await loadPublicSite(host, locale);
  if (!data) return {};
  const { ctx, live, url } = data;
  const { profile, settings } = ctx.content;
  const icons = { icon: favicon(profile.name, profile.logo, settings.theme.color) };

  if (!live) return { title: profile.name, icons, robots: { index: false, follow: false } };

  return {
    metadataBase: new URL(url),
    applicationName: profile.name,
    authors: [{ name: profile.name, url }],
    icons,
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
    formatDetection: { telephone: false, email: false, address: false },
  };
}

export default async function SiteLayout({ children, params }: Props) {
  const { host, locale } = await params;
  const data = await loadPublicSite(host, locale);
  if (!data) missingSite(host);
  const { site, url, live, ctx } = data;
  const pathname = (await headers()).get("x-pathname") ?? `/${locale}`;

  // Địa chỉ phụ (subdomain cũ, hoặc subdomain khi đã có domain riêng) -> chuyển về địa chỉ chính.
  if (new URL(url).hostname !== host) permanentRedirect(`${url}${pathname}`);
  // Ngôn ngữ đã tắt -> sang ngôn ngữ mặc định.
  if (!ctx.locales.includes(ctx.locale)) redirect(pathname.replace(/^\/(vi|en)/, `/${ctx.defaultLocale}`));

  return (
    <SiteDocument locale={ctx.locale} settings={site.content.settings} analytics={live}>
      {live ? (
        <SiteShell ctx={ctx}>{children}</SiteShell>
      ) : (
        <main className="grid min-h-dvh place-items-center px-5 text-center">
          <div>
            <p className="font-display text-lg font-semibold text-accent">{ctx.content.profile.name}</p>
            <h1 className="mt-3 text-2xl font-bold sm:text-3xl">{site.suspended ? ctx.dict.holding.suspendedTitle : ctx.dict.holding.draftTitle}</h1>
            <p className="mt-2 text-muted">{site.suspended ? ctx.dict.holding.suspendedBody : ctx.dict.holding.draftBody}</p>
          </div>
        </main>
      )}
    </SiteDocument>
  );
}
