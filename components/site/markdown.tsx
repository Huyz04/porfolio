import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn, isExternal, safeHref } from "@/lib/utils";

/** Render Markdown an toàn: react-markdown không cho HTML thô và tự chặn javascript: URL. */
export function Markdown({ children, className }: { children: string; className?: string }) {
  if (!children?.trim()) return null;
  return (
    <div className={cn("md", className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a({ href, children: content }) {
            const safe = safeHref(href);
            if (!safe) return <>{content}</>;
            if (isExternal(safe)) {
              return (
                <a href={safe} target="_blank" rel="noopener noreferrer">
                  {content}
                </a>
              );
            }
            return safe.startsWith("/") ? <Link href={safe}>{content}</Link> : <a href={safe}>{content}</a>;
          },
          img({ src, alt }) {
            if (typeof src !== "string") return null;
            // eslint-disable-next-line @next/next/no-img-element
            return <img src={src} alt={alt ?? ""} loading="lazy" decoding="async" />;
          },
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
