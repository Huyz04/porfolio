import "server-only";
import { headers } from "next/headers";

export const hostnameOf = (host: string | null | undefined) => (host ?? "").split(":")[0].toLowerCase();

export async function requestHostname(): Promise<string> {
  return hostnameOf((await headers()).get("host"));
}

/** Sau Caddy, X-Forwarded-For là IP thật (Caddy ghi đè giá trị do client gửi). */
export async function clientIp(): Promise<string> {
  const h = await headers();
  // Chỉ đặt CLIENT_IP_HEADER khi mọi truy cập đều đi qua proxy ghi đè header đó (vd Cloudflare Tunnel).
  const trusted = process.env.CLIENT_IP_HEADER && h.get(process.env.CLIENT_IP_HEADER);
  if (trusted) return trusted;
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local";
}
