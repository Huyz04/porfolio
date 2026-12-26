import { SquarePen, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { SectionManager, type SectionRow } from "@/components/admin/section-manager";
import { LIMITS } from "@/lib/config";
import { customBlockFor, normalizedSections, siteLocales } from "@/lib/content";
import { requireSite } from "@/lib/data/sites";
import { pick } from "@/lib/i18n";
import { collectionOfSection, customIdOf, isBuiltin, SECTION_NAMES } from "@/lib/sections";

export const metadata: Metadata = { title: "Nội dung" };

export default async function ContentPage({ params }: PageProps<"/dashboard/sites/[siteId]/content">) {
  const { siteId } = await params;
  const { site } = await requireSite(siteId);
  const { content, kind } = site;
  const [locale] = siteLocales(content.settings.languages);
  const base = `/sites/${site.id}/content`;

  const rows: SectionRow[] = normalizedSections(content.sections, kind, content.custom.map((b) => b.id)).map((section) => {
    const custom = customIdOf(section.key);
    if (custom) {
      return {
        key: section.key,
        enabled: section.enabled,
        name: pick(customBlockFor(content, section.key)?.title, locale) || "Mục tự thêm",
        hint: "Mục tự thêm",
        warn: false,
        href: `${base}/custom/${custom}`,
      };
    }
    const key = isBuiltin(section.key) ? section.key : "about";
    let hint = "";
    let warn = false;
    const collection = collectionOfSection[key];
    if (collection) {
      const list = content[collection];
      const real = list.filter((r) => !r.sample).length;
      warn = real === 0;
      hint = real ? `${real} mục` : list.length ? "Đang là dữ liệu mẫu, khách chưa thấy" : "Chưa có nội dung, mục tự ẩn";
    } else if (key === "about") {
      warn = !(content.profile.about.vi || content.profile.about.en || content.profile.stats.length);
      hint = warn ? "Chưa viết, mục tự ẩn" : "Đoạn giới thiệu và con số";
    } else {
      hint = "Form liên hệ, điện thoại, bản đồ";
    }
    return { key: section.key, enabled: section.enabled, name: SECTION_NAMES[key][kind], hint, warn: warn && section.enabled, href: `${base}/${key}` };
  });

  return (
    <div>
      <h1 className="text-xl font-bold">Nội dung</h1>
      <p className="mb-5 mt-1 text-sm text-muted">Bật mục bạn cần, dùng mũi tên để đổi thứ tự. Thay đổi được lưu ngay.</p>

      <Link href={`${base}/hero`} className="card card-hover mb-4 flex items-center gap-3 p-4">
        <span className="grid size-11 place-items-center rounded-xl bg-accent-soft text-accent">
          <Sparkles className="size-5" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold">Đầu trang</span>
          <span className="block text-xs text-subtle">{kind === "personal" ? "Tên, ảnh, nghề nghiệp, CV" : "Tên công ty, logo, tiêu đề, ảnh lớn"}</span>
        </span>
        <span className="btn btn-ghost btn-sm">
          <SquarePen className="size-3.5" aria-hidden="true" />
          Sửa
        </span>
      </Link>

      <SectionManager siteId={site.id} rows={rows} canAdd={content.custom.length < LIMITS.customSections} />
    </div>
  );
}
