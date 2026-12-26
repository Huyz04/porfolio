import { isCertificateAllowed } from "@/lib/data/domains";

/**
 * Caddy gọi trước khi xin chứng chỉ cho một tên miền (on-demand TLS): 200 = cho phép.
 * Caddyfile chặn /api/internal/* từ Internet.
 */
export async function GET(request: Request) {
  const domain = new URL(request.url).searchParams.get("domain")?.toLowerCase() ?? "";
  const allowed = domain !== "" && (await isCertificateAllowed(domain));
  return new Response(allowed ? "ok" : "denied", { status: allowed ? 200 : 404 });
}
