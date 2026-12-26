export const locales = ["vi", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "vi";

export const isLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value);

/** Giá trị theo ngôn ngữ: { vi: "...", en: "..." } */
export type L<T = string> = Record<Locale, T>;

export const otherLocale = (locale: Locale): Locale => (locale === "vi" ? "en" : "vi");

export const ogLocales: Record<Locale, string> = { vi: "vi_VN", en: "en_US" };

export const emptyL = (): L => ({ vi: "", en: "" });

const isEmpty = (x: unknown) =>
  x == null || (typeof x === "string" && x.trim() === "") || (Array.isArray(x) && x.length === 0);

/**
 * Lấy giá trị theo ngôn ngữ, nếu ngôn ngữ đó để trống thì dùng ngôn ngữ còn lại
 * (tránh hiển thị khoảng trống khi chưa dịch xong).
 */
export function pick<T extends string | unknown[]>(
  value: Partial<L<T>> | undefined | null,
  locale: Locale,
): T {
  const primary = value?.[locale];
  if (!isEmpty(primary)) return primary as T;
  const fallback = value?.[otherLocale(locale)];
  if (!isEmpty(fallback)) return fallback as T;
  return (primary ?? fallback ?? "") as T;
}

/** Chọn ngôn ngữ từ header Accept-Language. Không có header -> mặc định; ngôn ngữ lạ -> tiếng Anh. */
export function negotiateLocale(acceptLanguage: string | null | undefined): Locale {
  if (!acceptLanguage) return defaultLocale;
  const tags = acceptLanguage
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().split(";");
      const q = params.find((p) => p.trim().startsWith("q="));
      return { tag: tag.toLowerCase(), q: q ? Number(q.trim().slice(2)) || 0 : 1 };
    })
    .filter((t) => t.tag && t.q > 0)
    .sort((a, b) => b.q - a.q);
  for (const { tag } of tags) {
    const base = tag.split("-")[0];
    if (isLocale(base)) return base;
  }
  return "en";
}
