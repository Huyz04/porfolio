"use client";

import { useParams } from "next/navigation";
import { getDictionary } from "@/lib/dictionary";
import { isLocale } from "@/lib/i18n";

/** not-found.tsx không nhận params nên đọc ngôn ngữ từ router. */
export function NotFoundView() {
  const params = useParams<{ locale?: string; siteId?: string }>();
  const locale = params.locale && isLocale(params.locale) ? params.locale : "vi";
  const dict = getDictionary(locale).misc;
  const home = params.siteId ? `/preview/${params.siteId}/${locale}` : `/${locale}`;
  return (
    <div className="container-page grid min-h-[60vh] place-items-center py-24 text-center">
      <div>
        <p className="eyebrow">404</p>
        <h1 className="mt-4 text-3xl font-bold sm:text-4xl">{dict.notFoundTitle}</h1>
        <p className="mt-2 text-muted">{dict.notFoundBody}</p>
        <a href={home} className="btn btn-primary mt-6">
          {dict.backHome}
        </a>
      </div>
    </div>
  );
}
