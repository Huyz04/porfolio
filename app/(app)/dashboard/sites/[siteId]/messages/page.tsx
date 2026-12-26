import { Mail, MailOpen, Phone, Reply, Trash2 } from "lucide-react";
import type { Metadata } from "next";
import { markMessage, removeMessage } from "@/app/(app)/dashboard/_actions/manage";
import { ActionButton } from "@/components/admin/action-button";
import { listMessages } from "@/lib/data/messages";
import { requireSite } from "@/lib/data/sites";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Tin nhắn" };

export default async function MessagesPage({ params }: PageProps<"/dashboard/sites/[siteId]/messages">) {
  const { siteId } = await params;
  const { site } = await requireSite(siteId);
  const messages = await listMessages(site.id);
  const time = new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Ho_Chi_Minh" });

  return (
    <div>
      <h1 className="text-xl font-bold">Tin nhắn</h1>
      <p className="mb-5 mt-1 text-sm text-muted">Khách gửi qua form liên hệ trên website.</p>
      {messages.length ? (
        <ul className="space-y-3">
          {messages.map((m) => (
            <li key={m.id} className={cn("card p-4", !m.read && "border-l-4 !border-l-accent")}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-semibold">{m.name}</p>
                <p className="text-xs text-subtle">{time.format(m.createdAt)}</p>
              </div>
              <p className="text-sm text-muted">
                {m.email}
                {m.phone ? ` · ${m.phone}` : ""}
              </p>
              <p className="mt-3 whitespace-pre-wrap break-words text-sm">{m.message}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <a href={`mailto:${m.email}`} className="btn btn-ghost btn-sm">
                  <Reply className="size-3.5" aria-hidden="true" />
                  Trả lời
                </a>
                {m.phone ? (
                  <a href={`tel:${m.phone.replace(/[^\d+]/g, "")}`} className="btn btn-ghost btn-sm">
                    <Phone className="size-3.5" aria-hidden="true" />
                    Gọi
                  </a>
                ) : null}
                <ActionButton action={markMessage.bind(null, site.id, m.id, !m.read)} showMessage={false}>
                  {m.read ? <Mail className="size-3.5" aria-hidden="true" /> : <MailOpen className="size-3.5" aria-hidden="true" />}
                  {m.read ? "Đánh dấu chưa đọc" : "Đã đọc"}
                </ActionButton>
                <ActionButton action={removeMessage.bind(null, site.id, m.id)} confirm="Xoá tin nhắn này?" className="btn btn-danger btn-sm" showMessage={false}>
                  <Trash2 className="size-3.5" aria-hidden="true" />
                  Xoá
                </ActionButton>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="card p-8 text-center text-sm text-muted">Chưa có tin nhắn nào.</p>
      )}
    </div>
  );
}
