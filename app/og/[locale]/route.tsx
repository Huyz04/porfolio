import { ImageResponse } from "next/og";
import { APP_NAME, isRootHost, personalMode } from "@/lib/config";
import { resolveSiteByHost } from "@/lib/data/sites";
import { isLocale, pick } from "@/lib/i18n";
import { hostnameOf } from "@/lib/request";
import { DEFAULT_THEME, isHexColor } from "@/lib/theme";
import { initials } from "@/lib/utils";

export const dynamic = "force-dynamic";

const size = { width: 1200, height: 630 };

/** Ảnh Open Graph tự tạo theo website đang truy cập, dùng khi khách chưa đặt ảnh chia sẻ. */
export async function GET(request: Request, { params }: RouteContext<"/og/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) return new Response("Not found", { status: 404 });

  const host = hostnameOf(request.headers.get("host"));
  let name = APP_NAME;
  let role = "";
  let headline = locale === "vi" ? "Tạo website giới thiệu trong vài phút" : "Your website in minutes";
  let color: string = DEFAULT_THEME.color;

  if (personalMode() || !isRootHost(host)) {
    const found = await resolveSiteByHost(host);
    if (!found || found.site.status !== "published" || found.site.suspended) return new Response("Not found", { status: 404 });
    const { profile, settings } = found.site.content;
    name = profile.name;
    role = pick(profile.role, locale);
    headline = pick(profile.headline, locale) || name;
    if (headline === role) role = "";
    if (isHexColor(settings.theme.color)) color = settings.theme.color;
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          color: "#ffffff",
          background: `linear-gradient(135deg, #0b0b12 0%, #0b0b12 35%, ${color} 130%)`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 64, height: 64, borderRadius: 18, background: color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28 }}>
            {initials(name)}
          </div>
          <div style={{ fontSize: 34, fontWeight: 700 }}>{name}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          {role ? <div style={{ fontSize: 30, opacity: 0.8 }}>{role}</div> : null}
          <div style={{ fontSize: 66, fontWeight: 800, lineHeight: 1.15 }}>{headline.slice(0, 90)}</div>
        </div>
      </div>
    ),
    { ...size, headers: { "Cache-Control": "public, max-age=0, s-maxage=3600" } },
  );
}
