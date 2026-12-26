"use server";

import { after } from "next/server";
import { createMessage } from "@/lib/data/messages";
import { resolveSiteByHost } from "@/lib/data/sites";
import { isLocale } from "@/lib/i18n";
import { notifyNewMessage } from "@/lib/notify";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp, requestHostname } from "@/lib/request";

export type ContactState = {
  status: "idle" | "success" | "invalid" | "rate" | "error";
  values?: { name: string; email: string; phone: string; message: string };
};

const text = (data: FormData, key: string, max: number) => String(data.get(key) ?? "").trim().slice(0, max);

export async function sendMessage(_prev: ContactState, data: FormData): Promise<ContactState> {
  const values = {
    name: text(data, "name", 100),
    email: text(data, "email", 200),
    phone: text(data, "phone", 30),
    message: text(data, "message", 4000),
  };
  if (text(data, "website", 200)) return { status: "success" }; // bot rơi vào honeypot

  if (values.name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email) || values.message.length < 10) {
    return { status: "invalid", values };
  }

  try {
    // Website xác định theo tên miền đang truy cập, không tin id do client gửi lên.
    const found = await resolveSiteByHost(await requestHostname());
    if (!found || found.site.status !== "published" || found.site.suspended) return { status: "error", values };
    const { site } = found;

    if (!rateLimit(`contact:${site.id}:${await clientIp()}`, 5, 10 * 60 * 1000)) return { status: "rate", values };

    const locale = text(data, "locale", 2);
    await createMessage({ siteId: site.id, ...values, locale: isLocale(locale) ? locale : "vi" });
    after(() =>
      notifyNewMessage({
        siteId: site.id,
        siteName: site.content.profile.name,
        to: site.content.settings.notifyEmail,
        ...values,
      }),
    );
    return { status: "success" };
  } catch (error) {
    console.error("[contact]", error);
    return { status: "error", values };
  }
}
