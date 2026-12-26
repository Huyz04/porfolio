import type { Metadata } from "next";
import { APP_NAME } from "@/lib/config";
import { fontClasses } from "@/lib/fonts";
import "../../globals.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { default: `Quản trị | ${APP_NAME}`, template: `%s | ${APP_NAME}` },
  icons: { icon: "/icon.svg" },
  robots: { index: false, follow: false },
};

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <html lang="vi" className={fontClasses}>
      <body className="app-ui min-h-dvh">{children}</body>
    </html>
  );
}
