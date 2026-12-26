"use client";

import { useServerInsertedHTML } from "next/navigation";
import { useRef } from "react";
import type { Theme } from "@/lib/types";

/**
 * Chèn script chọn sáng/tối vào <head> ở lần render server đầu tiên, chạy trước khi trình duyệt vẽ nên không bị nháy.
 * Ưu tiên: lựa chọn của người xem (localStorage) → cài đặt của chủ website → hệ điều hành.
 * `remember={false}` dùng cho bản xem trước: luôn theo cài đặt để chủ website thấy đúng kết quả.
 */
export function ThemeScript({ mode, remember = true }: { mode: Theme["mode"]; remember?: boolean }) {
  const inserted = useRef(false);
  useServerInsertedHTML(() => {
    if (inserted.current) return null;
    inserted.current = true;
    const fallback = mode === "dark" ? "true" : mode === "light" ? "false" : "window.matchMedia('(prefers-color-scheme: dark)').matches";
    const stored = remember ? "localStorage.getItem('theme')" : "null";
    const script = `(function(){try{var s=${stored};var d=s?s==='dark':${fallback};document.documentElement.classList.toggle('dark',d)}catch(e){}})();`;
    return <script dangerouslySetInnerHTML={{ __html: script }} />;
  });
  return null;
}
