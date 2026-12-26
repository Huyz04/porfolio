import "server-only";
import { rateLimit } from "./rate-limit";

/**
 * Báo cho chủ website khi có tin nhắn mới (tuỳ chọn, cần RESEND_API_KEY + MAIL_FROM).
 * Tin nhắn luôn được lưu trong trang quản trị dù email có gửi được hay không.
 */
export async function notifyNewMessage(input: {
  siteId: string;
  siteName: string;
  to: string;
  name: string;
  email: string;
  phone: string;
  message: string;
}) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM;
  if (!key || !from || !input.to) return;
  // Giới hạn theo website để form không bị lợi dụng làm công cụ spam email.
  if (!rateLimit(`notify:${input.siteId}`, 20, 60 * 60 * 1000)) return;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: input.to,
        reply_to: input.email,
        subject: `Tin nhắn mới trên website ${input.siteName}`,
        text: `${input.name} <${input.email}>${input.phone ? ` – ${input.phone}` : ""}\n\n${input.message}`,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) console.error("[notify] Gửi email thất bại:", response.status);
  } catch (error) {
    console.error("[notify] Gửi email thất bại:", error);
  }
}
