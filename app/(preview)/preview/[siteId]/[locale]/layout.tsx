import type { Metadata } from "next";
import { SiteDocument } from "@/components/site/document";
import { SiteShell } from "@/components/site/shell";
import { loadPreview } from "./load";
import "../../../../globals.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Xem trước", icons: { icon: "/icon.svg" }, robots: { index: false, follow: false } };

export default async function PreviewLayout({ children, params }: LayoutProps<"/preview/[siteId]/[locale]">) {
  const { siteId, locale } = await params;
  const { site, ctx } = await loadPreview(siteId, locale);
  return (
    <SiteDocument locale={ctx.locale} settings={site.content.settings} preview>
      <SiteShell ctx={ctx}>{children}</SiteShell>
    </SiteDocument>
  );
}
