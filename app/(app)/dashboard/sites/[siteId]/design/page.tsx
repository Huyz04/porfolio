import type { Metadata } from "next";
import { ThemeEditor } from "@/components/admin/theme-editor";
import { requireSite } from "@/lib/data/sites";

export const metadata: Metadata = { title: "Giao diện" };

export default async function DesignPage({ params }: PageProps<"/dashboard/sites/[siteId]/design">) {
  const { siteId } = await params;
  const { site } = await requireSite(siteId);
  return (
    <div>
      <h1 className="text-xl font-bold">Giao diện</h1>
      <p className="mb-5 mt-1 text-sm text-muted">Bấm là áp dụng ngay, không cần lưu.</p>
      <ThemeEditor siteId={site.id} initial={site.content.settings.theme} />
    </div>
  );
}
