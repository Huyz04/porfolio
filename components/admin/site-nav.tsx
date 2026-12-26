"use client";

import { Globe, Inbox, LayoutDashboard, Palette, Settings, SquarePen } from "lucide-react";
import Link from "next/link";
import { useSelectedLayoutSegments } from "next/navigation";
import { cn } from "@/lib/utils";

const ITEMS = [
  { segment: "", label: "Tổng quan", icon: LayoutDashboard },
  { segment: "content", label: "Nội dung", icon: SquarePen },
  { segment: "design", label: "Giao diện", icon: Palette },
  { segment: "messages", label: "Tin nhắn", icon: Inbox },
  { segment: "domain", label: "Tên miền", icon: Globe },
  { segment: "settings", label: "Cài đặt", icon: Settings },
];

export function SiteNav({ siteId, unread, personal }: { siteId: string; unread: number; personal: boolean }) {
  const [current = ""] = useSelectedLayoutSegments();
  return (
    <nav aria-label="Quản lý website" className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
      {ITEMS.filter((item) => !personal || item.segment !== "domain").map((item) => {
        const active = current === item.segment;
        return (
          <Link
            key={item.segment}
            href={`/sites/${siteId}${item.segment ? `/${item.segment}` : ""}`}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex shrink-0 items-center gap-2.5 rounded-(--radius-btn) px-3 py-2.5 text-sm font-medium",
              active ? "bg-accent text-accent-fg" : "text-muted hover:bg-accent-soft hover:text-fg",
            )}
          >
            <item.icon className="size-4" aria-hidden="true" />
            {item.label}
            {item.segment === "messages" && unread > 0 ? (
              <span className={cn("ml-auto rounded-full px-1.5 text-xs font-bold", active ? "bg-white/25" : "bg-danger text-white")}>{unread}</span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
