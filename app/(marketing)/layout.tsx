import type { Metadata } from "next";
import { APP_NAME, rootUrl } from "@/lib/config";
import { fontClasses } from "@/lib/fonts";
import "../globals.css";

export const dynamic = "force-dynamic";

const description = "Tạo website CV, portfolio hoặc trang giới thiệu doanh nghiệp trong vài phút: có địa chỉ riêng, song ngữ Việt – Anh, chuẩn SEO, không cần biết code.";

export function generateMetadata(): Metadata {
  const title = `${APP_NAME} – Website giới thiệu cho cá nhân và doanh nghiệp`;
  return {
    metadataBase: new URL(rootUrl()),
    title,
    description,
    icons: { icon: "/icon.svg" },
    alternates: { canonical: "/" },
    openGraph: { type: "website", title, description, url: "/", siteName: APP_NAME, locale: "vi_VN", images: [{ url: "/og/vi", width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title, description, images: ["/og/vi"] },
  };
}

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" data-scroll-behavior="smooth" className={fontClasses}>
      <body>{children}</body>
    </html>
  );
}
