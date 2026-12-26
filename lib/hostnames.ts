import { rootHostname } from "./config";
import { slugify } from "./utils";

/** Tên không cho khách đăng ký: tên hệ thống và tên dễ bị dùng để giả mạo/lừa đảo. */
const RESERVED = new Set(
  (
    "www app api admin administrator root cname mail email smtp imap pop ftp ssh vpn ns ns1 ns2 dns " +
    "static assets cdn media img images files upload uploads blog help support docs status dashboard " +
    "login logout register signin signup auth account accounts billing payment pay secure security " +
    "test demo dev staging preview platform system official introduce bank vietcombank techcombank " +
    "bidv agribank vietinbank mbbank acb vpbank sacombank tpbank momo zalopay vnpay shopeepay paypal " +
    "google facebook zalo apple microsoft amazon shopee lazada tiki anthropic openai chinhphu gov police congan"
  ).split(" "),
);

const SUBDOMAIN_RE = /^[a-z0-9](?:[a-z0-9-]{1,30}[a-z0-9])$/;

export type NameCheck = { ok: true; name: string } | { ok: false; reason: string };

export function checkSubdomainName(input: string): NameCheck {
  const name = String(input ?? "").trim().toLowerCase();
  if (name.length < 3 || name.length > 32) return { ok: false, reason: "Địa chỉ dài từ 3 đến 32 ký tự." };
  if (!SUBDOMAIN_RE.test(name) || name.includes("--")) {
    return { ok: false, reason: "Chỉ dùng chữ thường không dấu, số và dấu gạch ngang (không ở đầu/cuối)." };
  }
  if (RESERVED.has(name)) return { ok: false, reason: "Tên này được hệ thống giữ lại." };
  return { ok: true, name };
}

/** "Trần Thanh Huy" -> "tranthanhhuy" */
export const suggestSubdomain = (name: string) => slugify(name).replace(/-/g, "").slice(0, 32);

const HOSTNAME_RE = /^(?=.{4,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:[a-z]{2,63}|xn--[a-z0-9-]{2,59})$/;

export function checkCustomDomain(input: string): NameCheck {
  const raw = String(input ?? "")
    .trim()
    .toLowerCase()
    .replace(/^[a-z]+:\/\//, "")
    .replace(/[/?#].*$/, "")
    .replace(/\.$/, "");
  let host = "";
  try {
    host = new URL(`http://${raw}`).hostname; // đổi tên miền có dấu sang punycode
  } catch {
    host = "";
  }
  if (!host || raw.includes("@") || raw.includes(":") || !HOSTNAME_RE.test(host)) {
    return { ok: false, reason: "Tên miền không hợp lệ. Ví dụ đúng: tencongty.vn hoặc www.tencongty.vn" };
  }
  const root = rootHostname();
  if (host === root || host.endsWith(`.${root}`)) {
    return { ok: false, reason: `Tên miền thuộc ${root} được cấp tự động, không cần thêm ở đây.` };
  }
  return { ok: true, name: host };
}
