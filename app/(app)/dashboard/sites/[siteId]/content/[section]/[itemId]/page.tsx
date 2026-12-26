import { ArrowLeft, Trash2 } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteCustomSection, saveItem } from "@/app/(app)/dashboard/_actions/content";
import { ActionButton } from "@/components/admin/action-button";
import { DynamicForm } from "@/components/admin/dynamic-form";
import { collectionConfig, defaultsFor } from "@/lib/admin/schema";
import { COLLECTION_KEYS, siteLocales } from "@/lib/content";
import { requireSite } from "@/lib/data/sites";
import type { CollectionKey } from "@/lib/types";

export default async function ItemPage({ params }: PageProps<"/dashboard/sites/[siteId]/content/[section]/[itemId]">) {
  const { siteId, section, itemId } = await params;
  const { site } = await requireSite(siteId);
  if (!(COLLECTION_KEYS as string[]).includes(section)) notFound();
  const key = section as CollectionKey;
  const config = collectionConfig(key, site.kind);
  const isNew = itemId === "new";
  if (isNew && key === "custom") notFound(); // mục tự thêm được tạo từ trang Nội dung

  const rows = site.content[key] as unknown as (Record<string, unknown> & { id: string; sample?: boolean })[];
  const item = isNew ? null : rows.find((r) => r.id === itemId);
  if (!isNew && !item) notFound();

  const initial = defaultsFor(config.fields, config.defaults);
  if (item) for (const field of config.fields) if (item[field.key] !== undefined) initial[field.key] = item[field.key];

  const back = key === "custom" ? `/sites/${site.id}/content` : `/sites/${site.id}/content/${key}`;

  return (
    <div>
      <Link href={back} className="mb-3 inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Quay lại
      </Link>
      <h1 className="mb-5 text-xl font-bold">
        {isNew ? "Thêm" : "Sửa"} {config.singular}
      </h1>
      {item?.sample ? (
        <p className="mb-4 rounded-xl border border-warning/50 bg-warning/10 px-4 py-3 text-sm">
          Đây là dữ liệu mẫu. Thay bằng thông tin thật rồi lưu, các mục mẫu khác trong danh sách sẽ tự biến mất.
        </p>
      ) : null}
      <DynamicForm
        key={itemId}
        fields={config.fields}
        initial={initial}
        siteId={site.id}
        languages={siteLocales(site.content.settings.languages)}
        onSubmit={saveItem.bind(null, site.id, key, isNew ? null : itemId)}
        isNew={isNew}
        returnTo={back}
        slugBase={config.slugBase}
        actions={
          key === "custom" ? (
            <ActionButton action={deleteCustomSection.bind(null, site.id, itemId)} confirm="Xoá mục này khỏi website?" className="btn btn-danger btn-sm" showMessage={false}>
              <Trash2 className="size-4" aria-hidden="true" />
              Xoá mục
            </ActionButton>
          ) : null
        }
      />
    </div>
  );
}
