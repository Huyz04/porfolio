import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { saveGroup } from "@/app/(app)/dashboard/_actions/content";
import { DynamicForm } from "@/components/admin/dynamic-form";
import { ItemList } from "@/components/admin/item-list";
import { SectionTitleForm } from "@/components/admin/section-title-form";
import { collectionConfig, defaultsFor, groupConfig, type GroupKey } from "@/lib/admin/schema";
import { siteLocales } from "@/lib/content";
import { requireSite } from "@/lib/data/sites";
import { getDictionary } from "@/lib/dictionary";
import { emptyL } from "@/lib/i18n";
import { collectionOfSection, isBuiltin, PRESET_SECTIONS, SECTION_NAMES } from "@/lib/sections";

const GROUPS: GroupKey[] = ["hero", "about", "contact"];

export default async function SectionPage({ params }: PageProps<"/dashboard/sites/[siteId]/content/[section]">) {
  const { siteId, section } = await params;
  const { site } = await requireSite(siteId);
  const { content, kind } = site;
  const languages = siteLocales(content.settings.languages);

  const builtin = isBuiltin(section) && PRESET_SECTIONS[kind].some(([k]) => k === section) ? section : null;
  if (section !== "hero" && !builtin) notFound();

  const group = GROUPS.includes(section as GroupKey) ? groupConfig(section as GroupKey, kind) : null;
  const collection = builtin ? collectionOfSection[builtin] : undefined;
  const config = collection ? collectionConfig(collection, kind) : null;
  const saved = content.sections.find((s) => s.key === section);

  let form = null;
  if (group) {
    const profile = content.profile as unknown as Record<string, unknown>;
    const initial = defaultsFor(group.fields);
    for (const field of group.fields) if (profile[field.key] !== undefined) initial[field.key] = profile[field.key];
    form = (
      <DynamicForm
        key={section}
        fields={group.fields}
        initial={initial}
        siteId={site.id}
        languages={languages}
        onSubmit={saveGroup.bind(null, site.id, section as GroupKey)}
      />
    );
  }

  return (
    <div>
      <Link href={`/sites/${site.id}/content`} className="mb-3 inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Tất cả mục
      </Link>
      <h1 className="text-xl font-bold">{builtin ? SECTION_NAMES[builtin][kind] : "Đầu trang"}</h1>
      <p className="mb-5 mt-1 text-sm text-muted">{group?.description ?? "Thêm, sửa và sắp xếp nội dung của mục này."}</p>

      {builtin ? (
        <SectionTitleForm
          key={section}
          siteId={site.id}
          sectionKey={builtin}
          languages={languages}
          title={saved?.title ?? emptyL()}
          subtitle={saved?.subtitle ?? emptyL()}
          defaults={{ vi: getDictionary("vi").sections[builtin][kind], en: getDictionary("en").sections[builtin][kind] }}
        />
      ) : null}

      {form}
      {config ? <ItemList siteId={site.id} config={config} rows={content[config.key] as unknown as { id: string }[]} locale={languages[0]} /> : null}
    </div>
  );
}
