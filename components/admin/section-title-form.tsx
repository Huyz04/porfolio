"use client";

import { ChevronDown } from "lucide-react";
import { useState, useTransition } from "react";
import { renameSection } from "@/app/(app)/dashboard/_actions/content";
import type { L, Locale } from "@/lib/i18n";
import { LOCALE_NAMES } from "./dynamic-form";

/** Đổi tiêu đề của mục trên trang (để trống = dùng tiêu đề mặc định). */
export function SectionTitleForm({
  siteId,
  sectionKey,
  title,
  subtitle,
  languages,
  defaults,
}: {
  siteId: string;
  sectionKey: string;
  title: L;
  subtitle: L;
  languages: Locale[];
  defaults: Record<Locale, { title: string; subtitle: string }>;
}) {
  const [values, setValues] = useState({ title, subtitle });
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  return (
    <details className="card group mb-5">
      <summary className="flex cursor-pointer list-none items-center gap-2 px-5 py-3.5 text-sm font-semibold [&::-webkit-details-marker]:hidden">
        <ChevronDown className="size-4 text-accent transition-transform group-open:rotate-180" aria-hidden="true" />
        Đổi tiêu đề mục trên trang
      </summary>
      <form
        className="space-y-4 border-t border-border p-5"
        onSubmit={(e) => {
          e.preventDefault();
          setMessage("");
          startTransition(async () => setMessage((await renameSection(siteId, sectionKey, values.title, values.subtitle)).message));
        }}
      >
        {languages.map((locale) => (
          <div key={locale} className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-medium">
              Tiêu đề{languages.length > 1 ? ` (${LOCALE_NAMES[locale]})` : ""}
              <input
                className="input mt-1.5"
                value={values.title[locale]}
                placeholder={defaults[locale].title}
                maxLength={120}
                onChange={(e) => setValues((v) => ({ ...v, title: { ...v.title, [locale]: e.target.value } }))}
              />
            </label>
            <label className="text-sm font-medium">
              Dòng mô tả
              <input
                className="input mt-1.5"
                value={values.subtitle[locale]}
                placeholder={defaults[locale].subtitle}
                maxLength={300}
                onChange={(e) => setValues((v) => ({ ...v, subtitle: { ...v.subtitle, [locale]: e.target.value } }))}
              />
            </label>
          </div>
        ))}
        <div className="flex items-center gap-3">
          <button type="submit" className="btn btn-ghost btn-sm" disabled={pending}>
            Lưu tiêu đề
          </button>
          <span role="status" className="text-sm text-success">
            {message}
          </span>
        </div>
      </form>
    </details>
  );
}
