"use client";

import { ExternalLink, Monitor, Smartphone } from "lucide-react";
import { useSelectedLayoutSegments } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const WIDTH = { desktop: 1280, mobile: 390 };

type Props = { siteId: string; locale: string; version: number };

/** Chỉ các trang làm thay đổi giao diện mới cần xem trước (Tin nhắn, Tên miền, Cài đặt thì không). */
export function PreviewPane(props: Props) {
  const segments = useSelectedLayoutSegments();
  const visible = !segments.length || segments[0] === "content" || segments[0] === "design";
  return visible ? <PreviewFrame {...props} segments={segments} /> : null;
}

/**
 * Xem trước ngay cạnh form (chỉ hiện trên màn hình rộng). `version` đổi sau mỗi lần lưu nên khung tự tải lại.
 * Đang sửa mục nào thì khung cuộn tới mục đó.
 */
function PreviewFrame({ siteId, locale, version, segments }: Props & { segments: string[] }) {
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setSize({ width: entry.contentRect.width, height: entry.contentRect.height }));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const section = segments[0] === "content" ? segments[1] : undefined;
  const anchor = !section || section === "hero" || section === "custom" ? "" : section === "posts" ? "blog" : section;
  const path = `/preview/${siteId}/${locale}`;
  const src = `${path}?v=${version}${anchor ? `#${anchor}` : ""}`;

  const width = WIDTH[device];
  const scale = size.width ? Math.min(1, size.width / width) : 0;
  const tab = (value: "desktop" | "mobile") => cn("grid size-8 place-items-center rounded-md", device === value ? "bg-accent text-accent-fg" : "text-muted");

  return (
    <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] min-w-0 flex-col border-l border-border bg-bg p-4 xl:flex">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-sm font-semibold">Xem trước</p>
        <div className="flex items-center gap-1">
          <button type="button" className={tab("desktop")} onClick={() => setDevice("desktop")} aria-label="Máy tính" aria-pressed={device === "desktop"}>
            <Monitor className="size-4" aria-hidden="true" />
          </button>
          <button type="button" className={tab("mobile")} onClick={() => setDevice("mobile")} aria-label="Điện thoại" aria-pressed={device === "mobile"}>
            <Smartphone className="size-4" aria-hidden="true" />
          </button>
          <a href={path} target="_blank" rel="noopener" className="grid size-8 place-items-center rounded-md text-muted" aria-label="Mở trong tab mới" title="Mở trong tab mới">
            <ExternalLink className="size-4" aria-hidden="true" />
          </a>
        </div>
      </div>
      <div ref={box} className="relative min-h-0 flex-1 overflow-hidden">
        {scale ? (
          <iframe
            key={`${version}-${anchor}`}
            src={src}
            title="Xem trước website"
            className="absolute left-1/2 top-0 origin-top rounded-xl border border-border bg-white shadow-sm"
            style={{ width, height: size.height / scale, transform: `translateX(-50%) scale(${scale})` }}
          />
        ) : null}
      </div>
    </aside>
  );
}
