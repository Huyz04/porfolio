import { ICON_NAMES } from "../icons";
import { locales, type Locale } from "../i18n";
import { SLUG_RE, safeHref, slugify } from "../utils";
import type { Field, SelectField, SimpleField } from "./schema";

/**
 * Làm sạch + kiểm tra dữ liệu gửi từ form dựa trên mô tả field:
 * - bỏ mọi khoá không nằm trong schema (chống mass-assignment),
 * - ép kiểu, cắt khoảng trắng, giới hạn độ dài,
 * - chặn URL nguy hiểm (javascript:, data:...).
 */

export type FieldErrors = Record<string, string>;

export type SaveResult =
  | { ok: true; message: string; id?: string; data?: Record<string, unknown> }
  | { ok: false; message: string; errors: FieldErrors };

const MAX = { text: 300, textarea: 4000, markdown: 60_000, tag: 60, tags: 40, list: 60, embed: 2000 } as const;

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Nhận cả đoạn <iframe …> Google cho sao chép, chỉ giữ lại link nhúng bản đồ. */
export function mapEmbedUrl(raw: string): string | null {
  const value = raw.trim();
  const src = /<iframe[^>]*\ssrc=["']([^"']+)["']/i.exec(value)?.[1] ?? value;
  return /^https:\/\/(www\.)?google\.com\/maps\/(embed|d\/embed)[?/]/.test(src) && !/[\s"'<>]/.test(src) ? src : null;
}

function normalizeScalar(field: SimpleField | SelectField, raw: unknown, path: string, errors: FieldErrors): unknown {
  switch (field.type) {
    case "boolean":
      return raw === true || raw === "true";

    case "tags": {
      const list = Array.isArray(raw) ? raw : typeof raw === "string" ? raw.split(",") : [];
      const seen = new Set<string>();
      const tags: string[] = [];
      for (const item of list) {
        const tag = String(item ?? "").trim().slice(0, MAX.tag);
        if (tag && !seen.has(tag.toLowerCase())) {
          seen.add(tag.toLowerCase());
          tags.push(tag);
        }
      }
      return tags.slice(0, MAX.tags);
    }

    case "select": {
      const value = String(raw ?? "");
      if (!field.options.some((o) => o.value === value)) {
        if (value) errors[path] = "Giá trị không hợp lệ";
        return field.options[0]?.value ?? "";
      }
      return value;
    }

    case "icon": {
      const value = String(raw ?? "");
      return (ICON_NAMES as readonly string[]).includes(value) ? value : "";
    }
  }

  let value = typeof raw === "string" ? raw.replace(/\r\n/g, "\n").trim() : "";
  const limit =
    field.type === "markdown" ? MAX.markdown : field.type === "textarea" ? MAX.textarea : field.type === "embed" ? MAX.embed : MAX.text;
  if (value.length > limit) {
    errors[path] = `Tối đa ${limit.toLocaleString("vi-VN")} ký tự`;
    return value.slice(0, limit);
  }
  if (!value) return "";

  switch (field.type) {
    case "url":
      // "facebook.com/abc" -> tự thêm https:// cho khách đỡ phải nhớ
      if (!safeHref(value) && /^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(value)) value = `https://${value}`;
      if (!safeHref(value)) errors[path] = "Link không hợp lệ (ví dụ đúng: https://facebook.com/ten-ban)";
      break;
    case "image":
    case "file":
      if (!/^(https?:\/\/|\/(?!\/))/i.test(value)) errors[path] = "Đường dẫn không hợp lệ";
      break;
    case "email":
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) errors[path] = "Email không hợp lệ";
      break;
    case "date":
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(value))) errors[path] = "Ngày không hợp lệ";
      break;
    case "month":
      if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) errors[path] = "Tháng không hợp lệ (YYYY-MM)";
      break;
    case "embed": {
      const url = mapEmbedUrl(value);
      if (!url) errors[path] = "Hãy dán đoạn mã “Nhúng bản đồ” lấy từ Google Maps";
      else value = url;
      break;
    }
  }
  return value;
}

const isEmptyValue = (v: unknown) => v === "" || v == null || (Array.isArray(v) && v.length === 0);

function normalizeObject(
  fields: Field[],
  raw: unknown,
  path: string,
  errors: FieldErrors,
  active: Locale[],
): Record<string, unknown> {
  const src = isRecord(raw) ? raw : {};
  const out: Record<string, unknown> = {};
  const join = (key: string) => (path ? `${path}.${key}` : key);

  for (const field of fields) {
    const p = join(field.key);

    if (field.type === "slug") continue; // xử lý ở lượt sau, khi đã có tiêu đề

    if (field.type === "list") {
      const items = Array.isArray(src[field.key]) ? (src[field.key] as unknown[]) : [];
      if (items.length > MAX.list) errors[p] = `Tối đa ${MAX.list} mục`;
      out[field.key] = items.slice(0, MAX.list).map((item, i) => normalizeObject(field.fields, item, `${p}.${i}`, errors, active));
      if (field.required && items.length === 0) errors[p] = "Cần ít nhất một mục";
      continue;
    }

    if (field.i18n) {
      const rawL = isRecord(src[field.key]) ? (src[field.key] as Record<string, unknown>) : {};
      const result: Record<string, unknown> = {};
      for (const locale of locales) result[locale] = normalizeScalar(field, rawL[locale], `${p}.${locale}`, errors);
      if (field.required && active.every((l) => isEmptyValue(result[l]))) {
        errors[`${p}.${active[0]}`] = active.length > 1 ? "Nhập ít nhất một ngôn ngữ" : "Bắt buộc";
      }
      out[field.key] = result;
      continue;
    }

    const value = normalizeScalar(field, src[field.key], p, errors);
    if (field.required && isEmptyValue(value) && field.type !== "boolean") errors[p] = "Bắt buộc";
    out[field.key] = value;
  }

  // Slug: lấy từ giá trị nhập, hoặc sinh từ tiêu đề; thiếu ngôn ngữ nào thì mượn ngôn ngữ còn lại.
  for (const field of fields) {
    if (field.type !== "slug") continue;
    const p = join(field.key);
    const rawL = isRecord(src[field.key]) ? (src[field.key] as Record<string, unknown>) : {};
    const title = (out[field.from] ?? {}) as Partial<Record<Locale, string>>;
    const slugs: Record<string, string> = {};
    for (const locale of locales) {
      const typed = typeof rawL[locale] === "string" ? slugify(rawL[locale] as string) : "";
      slugs[locale] = typed || slugify(title[locale] ?? "");
    }
    const fallback = slugs.vi || slugs.en;
    for (const locale of locales) {
      const slug = slugs[locale] || fallback;
      if (!slug || !SLUG_RE.test(slug)) errors[`${p}.${locale}`] = "Không tạo được slug, hãy nhập tiêu đề hoặc slug";
      slugs[locale] = slug ?? "";
    }
    out[field.key] = slugs;
  }

  return out;
}

export function normalizeFields(fields: Field[], raw: unknown, active: Locale[]) {
  const errors: FieldErrors = {};
  const value = normalizeObject(fields, raw, "", errors, active);
  return { value, errors, ok: Object.keys(errors).length === 0 };
}
