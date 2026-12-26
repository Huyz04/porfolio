import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * Ảnh lấp đầy khung cha (cha cần `relative` và có kích thước/aspect-ratio).
 * - Ảnh nội bộ (/uploads/...) đi qua next/image (tự resize, AVIF/WebP, lazy).
 * - Ảnh từ URL ngoài dùng <img> thường để không phải khai báo từng domain trong next.config.
 */
export function SmartImage({
  src,
  alt,
  sizes = "(min-width: 1024px) 33vw, 100vw",
  className,
  eager = false,
}: {
  src: string;
  alt: string;
  sizes?: string;
  className?: string;
  /** Ảnh nằm ngay màn hình đầu tiên */
  eager?: boolean;
}) {
  if (src.startsWith("/")) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "auto"}
        className={cn("object-cover", className)}
      />
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      referrerPolicy="no-referrer"
      className={cn("absolute inset-0 h-full w-full object-cover", className)}
    />
  );
}
