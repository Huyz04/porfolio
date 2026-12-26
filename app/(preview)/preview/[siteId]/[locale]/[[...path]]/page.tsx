import { notFound } from "next/navigation";
import { SiteView } from "@/components/site/views";
import { matchView } from "@/lib/views";
import { loadPreview } from "../load";

export default async function PreviewPage({ params }: PageProps<"/preview/[siteId]/[locale]/[[...path]]">) {
  const { siteId, locale, path } = await params;
  const { ctx } = await loadPreview(siteId, locale);
  const view = matchView(path);
  if (!view) notFound();
  return <SiteView ctx={ctx} view={view} />;
}
