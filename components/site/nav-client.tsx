"use client";

import { Menu, Moon, Sun, X } from "lucide-react";
import Link from "next/link";
import { useSelectedLayoutSegments } from "next/navigation";
import { useEffect, useState } from "react";
import type { SlugMap } from "@/lib/content";
import type { Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * Nút đổi ngôn ngữ: giữ nguyên trang đang xem. Với trang chi tiết (dự án/bài viết),
 * tra bảng slug để sang đúng URL của ngôn ngữ kia.
 * Dùng segment của route (không dùng usePathname) vì website được rewrite theo tên miền.
 */
export function LanguageSwitcher({
  locale,
  locales,
  base,
  slugMap,
  label,
}: {
  locale: Locale;
  locales: Locale[];
  base: string;
  slugMap: SlugMap;
  label: string;
}) {
  const segments = useSelectedLayoutSegments();
  const parts = segments
    .filter((s) => !s.startsWith("_") && !s.startsWith("/_") && !s.startsWith("("))
    .join("/")
    .split("/")
    .filter(Boolean);

  const hrefFor = (target: Locale) => {
    const next = [...parts];
    const section = next[0];
    if ((section === "projects" || section === "blog") && next[1]) {
      const entry = slugMap[section].find((e) => e[locale] === next[1]);
      if (entry) next[1] = entry[target];
    }
    return `${base}/${target}${next.length ? `/${next.join("/")}` : ""}`;
  };

  return (
    <div role="group" aria-label={label} className="flex rounded-full border border-border bg-surface p-0.5 text-xs font-semibold">
      {locales.map((l) => (
        // Đổi ngôn ngữ tải lại cả trang để <html lang> và font được cập nhật đúng.
        <a
          key={l}
          href={hrefFor(l)}
          hrefLang={l}
          lang={l}
          aria-current={l === locale ? "true" : undefined}
          className={cn("rounded-full px-2.5 py-1.5 transition-colors", l === locale ? "bg-accent text-accent-fg" : "text-muted hover:text-fg")}
        >
          {l.toUpperCase()}
        </a>
      ))}
    </div>
  );
}

export function ThemeToggle({ label }: { label: string }) {
  const toggle = () => {
    const el = document.documentElement;
    const dark = !el.classList.contains("dark");
    el.classList.toggle("dark", dark);
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {
      /* chế độ riêng tư có thể chặn localStorage */
    }
  };
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className="grid size-9 shrink-0 place-items-center rounded-full border border-border bg-surface text-muted transition-colors hover:text-fg"
    >
      <Sun className="hidden size-4 dark:block" aria-hidden="true" />
      <Moon className="size-4 dark:hidden" aria-hidden="true" />
    </button>
  );
}

export function MobileNav({
  items,
  openLabel,
  closeLabel,
}: {
  items: { href: string; label: string }[];
  openLabel: string;
  closeLabel: string;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? closeLabel : openLabel}
        onClick={() => setOpen((v) => !v)}
        className="grid size-9 place-items-center rounded-full border border-border bg-surface text-fg"
      >
        {open ? <X className="size-4" aria-hidden="true" /> : <Menu className="size-4" aria-hidden="true" />}
      </button>
      {open ? (
        <nav id="mobile-menu" className="absolute inset-x-0 top-full max-h-[75vh] overflow-y-auto border-b border-border bg-bg px-5 py-3 shadow-lg">
          <ul className="flex flex-col">
            {items.map((item) => (
              <li key={item.href}>
                <Link href={item.href} onClick={() => setOpen(false)} className="block rounded-lg px-2 py-3 text-base font-medium text-fg hover:bg-accent-soft">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </div>
  );
}
