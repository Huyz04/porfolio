import { ArrowDown, ArrowUp, Plus, SquarePen, Trash2 } from "lucide-react";
import Link from "next/link";
import { deleteItem, moveItem } from "@/app/(app)/dashboard/_actions/content";
import type { CollectionConfig } from "@/lib/admin/schema";
import { pick, type L, type Locale } from "@/lib/i18n";
import { formatDate, formatMonth } from "@/lib/utils";
import { ActionButton } from "./action-button";

type Row = Record<string, unknown> & { id: string; sample?: boolean; published?: boolean };

function text(value: unknown, locale: Locale): string {
  if (typeof value === "string") {
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return formatDate(value, "vi");
    if (/^\d{4}-\d{2}$/.test(value)) return formatMonth(value, "vi");
    return value;
  }
  return value && typeof value === "object" ? pick(value as L, locale) : "";
}

/** Danh sách mục của một collection: thêm, sửa, sắp xếp, xoá. */
export function ItemList({
  siteId,
  config,
  rows,
  locale,
}: {
  siteId: string;
  config: CollectionConfig;
  rows: Row[];
  locale: Locale;
}) {
  const base = `/sites/${siteId}/content/${config.key}`;
  const iconButton = "grid size-8 shrink-0 place-items-center rounded-lg text-muted hover:bg-accent-soft hover:text-fg disabled:opacity-25 disabled:hover:bg-transparent";
  // Chỉ còn dữ liệu mẫu thì coi như danh sách trống, nhưng vẫn cho bấm vào sửa mẫu.
  const onlySamples = rows.length > 0 && rows.every((r) => r.sample);

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">{onlySamples ? "Đang là dữ liệu mẫu, khách truy cập chưa thấy." : `${rows.length} mục`}</p>
        <Link href={`${base}/new`} className="btn btn-primary btn-sm">
          <Plus className="size-4" aria-hidden="true" />
          Thêm {config.singular}
        </Link>
      </div>

      {rows.length ? (
        <ul className="card divide-y divide-border">
          {rows.map((row, index) => {
            const title = text(row[config.titleKey], locale) || `(chưa đặt tên)`;
            const subtitle = config.subtitleKey ? text(row[config.subtitleKey], locale) : "";
            const image = config.imageKey ? String(row[config.imageKey] ?? "") : "";
            return (
              <li key={row.id} className="flex items-center gap-2 px-3 py-2.5 sm:gap-3 sm:px-4">
                {config.imageKey ? (
                  <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-lg border border-border bg-bg">
                    {image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={image} alt="" className="size-full object-cover" />
                    ) : null}
                  </span>
                ) : null}
                <Link href={`${base}/${row.id}`} className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="truncate text-sm font-semibold">{title}</span>
                    {row.sample ? <span className="rounded bg-warning/15 px-1.5 text-[10px] font-bold uppercase text-warning">Mẫu</span> : null}
                    {row.published === false ? <span className="rounded bg-border px-1.5 text-[10px] font-bold uppercase text-muted">Ẩn</span> : null}
                  </span>
                  {subtitle ? <span className="block truncate text-xs text-subtle">{subtitle}</span> : null}
                </Link>
                <ActionButton action={moveItem.bind(null, siteId, config.key, row.id, -1)} className={iconButton} label="Lên" disabled={index === 0} showMessage={false}>
                  <ArrowUp className="size-4" aria-hidden="true" />
                </ActionButton>
                <ActionButton action={moveItem.bind(null, siteId, config.key, row.id, 1)} className={iconButton} label="Xuống" disabled={index === rows.length - 1} showMessage={false}>
                  <ArrowDown className="size-4" aria-hidden="true" />
                </ActionButton>
                <Link href={`${base}/${row.id}`} className={iconButton} aria-label={`Sửa ${title}`} title="Sửa">
                  <SquarePen className="size-4" aria-hidden="true" />
                </Link>
                <ActionButton
                  action={deleteItem.bind(null, siteId, config.key, row.id)}
                  confirm={`Xoá "${title}"?`}
                  className={`${iconButton} hover:!text-danger`}
                  label={`Xoá ${title}`}
                  showMessage={false}
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </ActionButton>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="card p-8 text-center text-sm text-muted">Chưa có {config.singular} nào. Mục trống sẽ tự ẩn khỏi website.</div>
      )}
    </>
  );
}
