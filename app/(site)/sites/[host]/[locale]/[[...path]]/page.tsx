import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteView } from "@/components/site/views";
import { loadPublicSite, missingSite } from "@/lib/data/public-site";
import { matchView, viewMetadata } from "@/lib/views";

type Props = PageProps<"/sites/[host]/[locale]/[[...path]]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { host, locale, path } = await params;
  const data = await loadPublicSite(host, locale);
  const view = matchView(path);
  return data?.live && view ? viewMetadata(data.ctx, view) : {};
}

export default async function SitePage({ params }: Props) {
  const { host, locale, path } = await params;
  const data = await loadPublicSite(host, locale);
  if (!data) missingSite(host);
  // Layout đã hiện trang chờ; trả null để nội dung bản nháp không lọt vào dữ liệu gửi xuống trình duyệt.
  if (!data.live) return null;
  const view = matchView(path);
  if (!view) notFound();
  return <SiteView ctx={data.ctx} view={view} />;
}
