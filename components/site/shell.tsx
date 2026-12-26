import { Phone } from "lucide-react";
import type { ReactNode } from "react";
import type { SiteContext } from "@/lib/site-context";
import { telHref, zaloHref } from "./contact-section";
import { Footer } from "./footer";
import { Header } from "./header";

/** Nút gọi / Zalo nổi ở góc màn hình. */
function FloatingContact({ ctx }: { ctx: SiteContext }) {
  const { content, dict } = ctx;
  const { phone, zalo } = content.profile;
  if (!content.settings.floatingContact || (!phone && !zalo)) return null;
  return (
    <div className="no-print fixed bottom-6 right-5 z-30 flex flex-col items-center gap-5 sm:bottom-8 sm:right-8">
      {zalo ? (
        <a href={zaloHref(zalo)} target="_blank" rel="noopener noreferrer" aria-label="Zalo" title="Zalo" className="float-contact bg-[#0068ff] text-sm font-extrabold">
          Zalo
        </a>
      ) : null}
      {phone ? (
        <a href={telHref(phone)} aria-label={dict.contact.call} title={dict.contact.call} className="float-contact float-call bg-[#15803d]">
          <Phone className="float-ring-icon size-6 fill-current" aria-hidden="true" />
        </a>
      ) : null}
    </div>
  );
}

export function SiteShell({ ctx, children }: { ctx: SiteContext; children: ReactNode }) {
  return (
    <div id="top" className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2">
        {ctx.dict.misc.skip}
      </a>
      <Header ctx={ctx} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer ctx={ctx} />
      <FloatingContact ctx={ctx} />
    </div>
  );
}
