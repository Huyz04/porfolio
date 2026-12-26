"use client";

import { ArrowDown, ArrowUp, Plus, SquarePen } from "lucide-react";
import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { addCustomSection, saveSections } from "@/app/(app)/dashboard/_actions/content";
import { cn } from "@/lib/utils";

export interface SectionRow {
  key: string;
  name: string;
  enabled: boolean;
  /** Dòng mô tả trạng thái: "3 mục", "Đang là dữ liệu mẫu"… */
  hint: string;
  warn: boolean;
  href: string;
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (next: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      title={checked ? "Đang hiện" : "Đang ẩn"}
      onClick={() => onChange(!checked)}
      className={cn("relative h-6 w-11 shrink-0 rounded-full transition-colors", checked ? "bg-accent" : "bg-border")}
    >
      <span className={cn("absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow transition-transform", checked && "translate-x-5")} />
    </button>
  );
}

/** Bật/tắt và sắp xếp các mục của trang chủ. Mọi thay đổi được lưu ngay. */
export function SectionManager({ siteId, rows, canAdd }: { siteId: string; rows: SectionRow[]; canAdd: boolean }) {
  const [list, setList] = useOptimistic(rows);
  const [, startTransition] = useTransition();
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const [adding, startAdding] = useTransition();

  const commit = (next: SectionRow[]) => {
    startTransition(async () => {
      setList(next);
      await saveSections(siteId, next.map(({ key, enabled }) => ({ key, enabled })));
    });
  };

  const move = (index: number, dir: -1 | 1) => {
    const next = [...list];
    [next[index], next[index + dir]] = [next[index + dir], next[index]];
    commit(next);
  };

  const arrow = "grid size-8 place-items-center rounded-lg text-muted hover:bg-accent-soft hover:text-fg disabled:opacity-25 disabled:hover:bg-transparent";

  return (
    <>
      <ul className="card divide-y divide-border">
        {list.map((row, index) => (
          <li key={row.key} data-section={row.key} className="flex items-center gap-2 px-3 py-3 sm:gap-3 sm:px-4">
            <Switch checked={row.enabled} label={`Hiện mục ${row.name}`} onChange={(enabled) => commit(list.map((r) => (r.key === row.key ? { ...r, enabled } : r)))} />
            <Link href={row.href} className={cn("min-w-0 flex-1", !row.enabled && "opacity-50")}>
              <span className="block truncate text-sm font-semibold">{row.name}</span>
              <span className={cn("block truncate text-xs", row.warn ? "text-warning" : "text-subtle")}>{row.hint}</span>
            </Link>
            <button type="button" className={arrow} onClick={() => move(index, -1)} disabled={index === 0} aria-label={`Đưa ${row.name} lên`}>
              <ArrowUp className="size-4" aria-hidden="true" />
            </button>
            <button type="button" className={arrow} onClick={() => move(index, 1)} disabled={index === list.length - 1} aria-label={`Đưa ${row.name} xuống`}>
              <ArrowDown className="size-4" aria-hidden="true" />
            </button>
            <Link href={row.href} className="btn btn-ghost btn-sm">
              <SquarePen className="size-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Sửa</span>
            </Link>
          </li>
        ))}
      </ul>

      {canAdd ? (
        <form
          className="mt-4 flex flex-wrap gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            setError("");
            startAdding(async () => {
              const result = await addCustomSection(siteId, title);
              if (result?.error) setError(result.error);
            });
          }}
        >
          <input className="input !w-auto min-w-0 flex-1" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} placeholder="Tên mục mới, ví dụ: Quy trình làm việc" aria-label="Tên mục mới" />
          <button type="submit" className="btn btn-ghost" disabled={adding || !title.trim()}>
            <Plus className="size-4" aria-hidden="true" />
            Thêm mục
          </button>
          {error ? <p className="w-full text-sm text-danger">{error}</p> : null}
        </form>
      ) : null}
    </>
  );
}
