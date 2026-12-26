import { NextResponse, type NextRequest } from "next/server";
import { appUrl, isRootHost, personalMode, rootHostname } from "@/lib/config";
import { isLocale, negotiateLocale } from "@/lib/i18n";

/**
 * Định tuyến theo tên miền:
 *   <gốc>, www.<gốc>      -> chế độ cá nhân: portfolio (và /admin chuyển sang trang quản trị)
 *                            chế độ nhiều khách: trang giới thiệu nền tảng
 *   app.<gốc>             -> trang quản trị (/dashboard/*) và bản xem trước (/preview/*)
 *   mọi tên miền còn lại  -> website của khách (/sites/<host>/*), subdomain hoặc domain riêng
 * Proxy chỉ định tuyến; quyền truy cập được kiểm tra trong từng page/action.
 */
export function proxy(request: NextRequest) {
  // Sau khi server action redirect, Next tự gọi lại chính nó qua localhost và fetch bỏ header Host;
  // tên miền thật khi đó nằm ở x-forwarded-host (Caddy luôn ghi đè header này bằng Host của khách).
  const hostHeader = request.headers.get("x-forwarded-host")?.split(",")[0].trim() || request.headers.get("host") || "";
  const host = hostHeader.split(":")[0].toLowerCase();
  const { pathname, search } = request.nextUrl;
  const root = rootHostname();
  const preview = /^\/preview(\/|$)/.test(pathname);
  const notFound = () => new NextResponse("Not found", { status: 404 });

  if (personalMode()) {
    // Cho dễ nhớ: tenmien.com/admin -> app.tenmien.com
    if (isRootHost(host) && /^\/admin(\/|$)/.test(pathname)) return NextResponse.redirect(appUrl());
  } else if (!host || isRootHost(host) || /^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
    // Đường dẫn nội bộ không được truy cập trực tiếp.
    return preview || /^\/(dashboard|sites)(\/|$)/.test(pathname) ? notFound() : NextResponse.next();
  }

  if (host === `app.${root}`) {
    // "/sites/<id>" là địa chỉ hợp lệ của trang quản trị (được rewrite thành /dashboard/sites/<id>).
    if (/^\/dashboard(\/|$)/.test(pathname)) return notFound();
    let response: NextResponse;
    if (preview) {
      response = NextResponse.next();
    } else {
      const url = request.nextUrl.clone();
      url.pathname = `/dashboard${pathname === "/" ? "" : pathname}`;
      response = NextResponse.rewrite(url);
    }
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    return response;
  }

  const first = pathname.split("/")[1] ?? "";
  if (!isLocale(first)) {
    const locale = negotiateLocale(request.headers.get("accept-language"));
    // Dựng URL từ Host header: nextUrl có thể mang tên máy nội bộ khi chạy sau reverse proxy.
    const proto = request.headers.get("x-forwarded-proto")?.split(",")[0] || request.nextUrl.protocol.replace(":", "");
    return NextResponse.redirect(new URL(`/${locale}${pathname === "/" ? "" : pathname}${search}`, `${proto}://${hostHeader}`));
  }

  const url = request.nextUrl.clone();
  url.pathname = `/sites/${host}${pathname}`;
  const headers = new Headers(request.headers);
  headers.set("x-pathname", `${pathname}${search}`);
  return NextResponse.rewrite(url, { request: { headers } });
}

export const config = {
  // Bỏ qua API, tài nguyên Next, ảnh upload, ảnh OG và mọi file có đuôi (sitemap.xml, robots.txt, icon…).
  matcher: ["/((?!api|_next|uploads|og/|.*\\..*).*)"],
};
