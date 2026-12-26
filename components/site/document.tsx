import Script from "next/script";
import type { ReactNode } from "react";
import { ThemeScript } from "@/components/theme-script";
import { fontClasses } from "@/lib/fonts";
import type { Locale } from "@/lib/i18n";
import { themeProps } from "@/lib/theme";
import type { Settings } from "@/lib/types";

/** Khung <html> của website khách: ngôn ngữ, font, màu thương hiệu, thống kê truy cập. */
export function SiteDocument({
  locale,
  settings,
  preview = false,
  analytics = false,
  children,
}: {
  locale: Locale;
  settings: Settings;
  preview?: boolean;
  analytics?: boolean;
  children: ReactNode;
}) {
  // Chỉ nhận đúng định dạng ID để dữ liệu khách nhập không thể chèn mã tuỳ ý vào <script>.
  const gaId = analytics && /^G-[A-Z0-9]{4,20}$/.test(settings.gaId) ? settings.gaId : "";
  const plausible = analytics && /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(settings.plausibleDomain) ? settings.plausibleDomain : "";
  const { style, ...attributes } = themeProps(settings.theme);

  return (
    <html lang={locale} data-scroll-behavior="smooth" suppressHydrationWarning className={fontClasses}>
      <body className="site-theme" style={style} {...attributes}>
        <ThemeScript mode={settings.theme.mode} remember={!preview} />
        {children}
        {gaId ? (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
            <Script id="ga-init" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${gaId}');`}
            </Script>
          </>
        ) : null}
        {plausible ? <Script defer data-domain={plausible} src="https://plausible.io/js/script.js" strategy="afterInteractive" /> : null}
      </body>
    </html>
  );
}
