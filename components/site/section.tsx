import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Section({
  id,
  eyebrow,
  title,
  subtitle,
  action,
  note,
  children,
  className,
}: {
  id: string;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  action?: ReactNode;
  /** Ghi chú chỉ hiện ở bản xem trước (vd. đang là dữ liệu mẫu) */
  note?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("py-14 sm:py-20", className)}>
      <div className="container-page">
        <header className="reveal mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
          <div className="max-w-2xl">
            {eyebrow && eyebrow !== title ? <p className="eyebrow mb-3">{eyebrow}</p> : null}
            <h2 id={`${id}-title`} className="text-3xl font-bold sm:text-4xl">
              {title}
            </h2>
            {subtitle ? <p className="mt-3 text-lg text-muted">{subtitle}</p> : null}
          </div>
          {action}
        </header>
        {note ? (
          <p className="mb-6 rounded-lg border border-dashed border-warning/60 px-4 py-2.5 text-sm text-warning">{note}</p>
        ) : null}
        {children}
      </div>
    </section>
  );
}
