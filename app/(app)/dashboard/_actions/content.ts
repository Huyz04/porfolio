"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { collectionConfig, GROUP_KEYS, groupConfig, type GroupKey } from "@/lib/admin/schema";
import { normalizeFields, type SaveResult } from "@/lib/admin/normalize";
import { LIMITS } from "@/lib/config";
import { COLLECTION_KEYS, normalizedSections, siteLocales } from "@/lib/content";
import { requireSite, updateContent } from "@/lib/data/sites";
import { emptyL, locales, type L } from "@/lib/i18n";
import { customKey } from "@/lib/sections";
import { COLOR_PRESETS, isHexColor } from "@/lib/theme";
import type { CollectionKey, SectionConfig, SiteContent, Theme } from "@/lib/types";
import { newId } from "@/lib/utils";

type Row = Record<string, unknown> & { id: string; sample?: boolean; slug?: L };

const rows = (content: SiteContent, key: CollectionKey) => content[key] as unknown as Row[];
const setRows = (content: SiteContent, key: CollectionKey, list: Row[]) => {
  (content as unknown as Record<string, Row[]>)[key] = list;
};

function assertCollection(key: string): CollectionKey {
  if (!(COLLECTION_KEYS as string[]).includes(key)) throw new Error("Danh sách không tồn tại");
  return key as CollectionKey;
}

const done = () => revalidatePath("/", "layout");

/* ---------- Form đơn: thông tin chính, giới thiệu, liên hệ, SEO, cài đặt ---------- */

export async function saveGroup(siteId: string, group: GroupKey, raw: unknown): Promise<SaveResult> {
  const { site } = await requireSite(siteId);
  if (!GROUP_KEYS.includes(group)) throw new Error("Biểu mẫu không tồn tại");
  const config = groupConfig(group, site.kind);
  const { value, errors, ok } = normalizeFields(config.fields, raw, siteLocales(site.content.settings.languages));
  if (!ok) return { ok: false, message: "Vui lòng kiểm tra các ô được đánh dấu.", errors };

  await updateContent(site.id, (draft) => {
    Object.assign(config.target === "profile" ? draft.profile : draft.settings, value);
    const active = siteLocales(draft.settings.languages);
    if (!active.includes(draft.settings.defaultLocale)) draft.settings.defaultLocale = active[0];
  });
  done();
  return { ok: true, message: "Đã lưu.", data: value };
}

/* ---------- Danh sách ---------- */

/** Hai bài không được trùng địa chỉ trong cùng một ngôn ngữ. */
function uniqueSlugs(slug: L, others: Row[]): L {
  const out = { ...slug };
  for (const locale of locales) {
    const used = new Set(others.map((o) => o.slug?.[locale]));
    let candidate = out[locale];
    for (let n = 2; used.has(candidate); n++) candidate = `${out[locale]}-${n}`;
    out[locale] = candidate;
  }
  return out;
}

export async function saveItem(siteId: string, collection: string, itemId: string | null, raw: unknown): Promise<SaveResult> {
  const { site } = await requireSite(siteId);
  const key = assertCollection(collection);
  const config = collectionConfig(key, site.kind);

  // Sửa một mục mẫu thành mục thật: tạo lại slug theo tiêu đề mới, đừng giữ "du-an-mau-1".
  const before = rows(site.content, key).find((r) => r.id === itemId);
  let input = raw;
  if (before?.sample && before.slug && typeof raw === "object" && raw) {
    const typed = (raw as { slug?: L }).slug;
    if (typed && locales.every((l) => typed[l] === before.slug![l])) input = { ...raw, slug: emptyL() };
  }

  const { value, errors, ok } = normalizeFields(config.fields, input, siteLocales(site.content.settings.languages));
  if (!ok) return { ok: false, message: "Vui lòng kiểm tra các ô được đánh dấu.", errors };

  const result = await updateContent(site.id, (draft): SaveResult => {
    const current = rows(draft, key);
    const existing = itemId ? current.find((r) => r.id === itemId) : undefined;
    if (itemId && !existing) return { ok: false, message: "Mục này đã bị xoá.", errors: {} };

    // Có dữ liệu thật rồi thì bỏ toàn bộ dữ liệu mẫu của danh sách cho gọn.
    const list = current.filter((r) => !r.sample || r.id === itemId);
    if (!existing && list.length >= LIMITS.itemsPerCollection) {
      return { ok: false, message: `Tối đa ${LIMITS.itemsPerCollection} mục.`, errors: {} };
    }

    const now = new Date().toISOString();
    const id = existing?.id ?? newId();
    const item: Row = { ...value, id, createdAt: (existing?.createdAt as string) ?? now, updatedAt: now };
    if (item.slug) item.slug = uniqueSlugs(item.slug, list.filter((r) => r.id !== itemId));

    if (existing) list[list.findIndex((r) => r.id === itemId)] = item;
    else if (config.prepend) list.unshift(item);
    else list.push(item);
    setRows(draft, key, list);
    return { ok: true, message: "Đã lưu.", id, data: item.slug ? { ...value, slug: item.slug } : value };
  });
  done();
  return result;
}

export async function deleteItem(siteId: string, collection: string, itemId: string) {
  const { site } = await requireSite(siteId);
  const key = assertCollection(collection);
  await updateContent(site.id, (draft) => {
    setRows(draft, key, rows(draft, key).filter((r) => r.id !== itemId));
  });
  done();
}

export async function moveItem(siteId: string, collection: string, itemId: string, direction: -1 | 1) {
  const { site } = await requireSite(siteId);
  const key = assertCollection(collection);
  await updateContent(site.id, (draft) => {
    const list = rows(draft, key);
    const from = list.findIndex((r) => r.id === itemId);
    const to = from + (direction === -1 ? -1 : 1);
    if (from < 0 || to < 0 || to >= list.length) return;
    [list[from], list[to]] = [list[to], list[from]];
  });
  done();
}

/** Xoá dữ liệu mẫu ở mọi danh sách. */
export async function removeSamples(siteId: string) {
  const { site } = await requireSite(siteId);
  await updateContent(site.id, (draft) => {
    for (const key of COLLECTION_KEYS) setRows(draft, key, rows(draft, key).filter((r) => !r.sample));
  });
  done();
}

/* ---------- Bố cục trang chủ ---------- */

const normalized = (draft: SiteContent, kind: "personal" | "business") =>
  normalizedSections(draft.sections, kind, draft.custom.map((b) => b.id));

/** Lưu thứ tự và bật/tắt. Tiêu đề khách tự đặt được giữ nguyên. */
export async function saveSections(siteId: string, input: { key: string; enabled: boolean }[]) {
  const { site } = await requireSite(siteId);
  if (!Array.isArray(input)) return;
  await updateContent(site.id, (draft) => {
    const current = new Map(normalized(draft, site.kind).map((s) => [s.key, s]));
    const next: SectionConfig[] = [];
    for (const entry of input) {
      const section = current.get(entry?.key);
      if (!section) continue;
      next.push({ ...section, enabled: Boolean(entry.enabled) });
      current.delete(entry.key);
    }
    draft.sections = [...next, ...current.values()];
  });
  done();
}

const shortL = (value: unknown, max: number): L => {
  const source = (value ?? {}) as Partial<L>;
  return { vi: String(source.vi ?? "").trim().slice(0, max), en: String(source.en ?? "").trim().slice(0, max) };
};

export async function renameSection(siteId: string, key: string, title: L, subtitle: L): Promise<SaveResult> {
  const { site } = await requireSite(siteId);
  await updateContent(site.id, (draft) => {
    draft.sections = normalized(draft, site.kind).map((s) =>
      s.key === key ? { ...s, title: shortL(title, 120), subtitle: shortL(subtitle, 300) } : s,
    );
  });
  done();
  return { ok: true, message: "Đã lưu." };
}

export async function addCustomSection(siteId: string, title: string): Promise<{ error: string }> {
  const { site } = await requireSite(siteId);
  const name = String(title ?? "").trim().slice(0, 120);
  if (!name) return { error: "Hãy đặt tên cho mục mới." };
  const id = newId();
  const added = await updateContent(site.id, (draft) => {
    if (draft.custom.length >= LIMITS.customSections) return false;
    const [first] = siteLocales(draft.settings.languages);
    draft.custom.push({ id, title: { ...emptyL(), [first]: name }, body: emptyL(), image: "", buttonLabel: emptyL(), buttonUrl: "" });
    const sections = normalized(draft, site.kind).filter((s) => s.key !== customKey(id));
    const contact = sections.findIndex((s) => s.key === "contact");
    sections.splice(contact < 0 ? sections.length : contact, 0, { key: customKey(id), enabled: true });
    draft.sections = sections;
    return true;
  });
  if (!added) return { error: `Tối đa ${LIMITS.customSections} mục tự thêm.` };
  done();
  redirect(`/sites/${site.id}/content/custom/${id}`);
}

export async function deleteCustomSection(siteId: string, blockId: string) {
  const { site } = await requireSite(siteId);
  await updateContent(site.id, (draft) => {
    draft.custom = draft.custom.filter((b) => b.id !== blockId);
    draft.sections = draft.sections.filter((s) => s.key !== customKey(blockId));
  });
  done();
  redirect(`/sites/${site.id}/content`);
}

/* ---------- Giao diện ---------- */

const OPTIONS = {
  font: ["modern", "friendly", "classic"],
  corners: ["sharp", "soft", "round"],
  mode: ["auto", "light", "dark"],
  hero: ["split", "centered", "cover"],
} as const;

export async function saveTheme(siteId: string, patch: Partial<Theme>): Promise<SaveResult> {
  const { site } = await requireSite(siteId);
  const clean: Record<string, string> = {};
  if (patch.color !== undefined) {
    const color = String(patch.color).toLowerCase();
    if (!isHexColor(color) && !COLOR_PRESETS.some((c) => c.value === color)) {
      return { ok: false, message: "Mã màu không hợp lệ.", errors: {} };
    }
    clean.color = color;
  }
  for (const [key, allowed] of Object.entries(OPTIONS)) {
    const value = patch[key as keyof Theme];
    if (value !== undefined && (allowed as readonly string[]).includes(value)) clean[key] = value;
  }
  await updateContent(site.id, (draft) => {
    Object.assign(draft.settings.theme, clean);
  });
  done();
  return { ok: true, message: "Đã lưu." };
}
