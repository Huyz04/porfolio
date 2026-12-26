import type { CollectionKey, SiteKind } from "./types";

/** Các mục có sẵn ở trang chủ. "about" và "contact" sửa bằng form riêng, còn lại là danh sách. */
export const BUILTIN_SECTIONS = [
  "about",
  "services",
  "skills",
  "experience",
  "education",
  "projects",
  "gallery",
  "clients",
  "team",
  "testimonials",
  "faq",
  "posts",
  "contact",
] as const;

export type BuiltinSection = (typeof BUILTIN_SECTIONS)[number];

export const isBuiltin = (key: string): key is BuiltinSection => (BUILTIN_SECTIONS as readonly string[]).includes(key);

export const collectionOfSection: Partial<Record<BuiltinSection, CollectionKey>> = {
  services: "services",
  skills: "skills",
  experience: "experience",
  education: "education",
  projects: "projects",
  gallery: "gallery",
  clients: "clients",
  team: "team",
  testimonials: "testimonials",
  faq: "faq",
  posts: "posts",
};

/** Thứ tự mặc định và mục nào bật sẵn cho từng loại website. Mục không liệt kê thì loại đó không dùng. */
export const PRESET_SECTIONS: Record<SiteKind, [BuiltinSection, boolean][]> = {
  personal: [
    ["about", true],
    ["skills", true],
    ["experience", true],
    ["education", true],
    ["projects", true],
    ["services", false],
    ["gallery", false],
    ["testimonials", false],
    ["clients", false],
    ["posts", false],
    ["faq", false],
    ["contact", true],
  ],
  business: [
    ["about", true],
    ["services", true],
    ["projects", true],
    ["gallery", true],
    ["clients", true],
    ["team", true],
    ["testimonials", true],
    ["faq", true],
    ["posts", false],
    ["contact", true],
  ],
};

export const customKey = (id: string) => `custom:${id}`;
export const customIdOf = (key: string) => (key.startsWith("custom:") ? key.slice(7) : null);

/** Tên mục hiển thị trong trang quản trị. */
export const SECTION_NAMES: Record<BuiltinSection, Record<SiteKind, string>> = {
  about: { personal: "Giới thiệu", business: "Về công ty" },
  services: { personal: "Dịch vụ", business: "Dịch vụ / Sản phẩm" },
  skills: { personal: "Kỹ năng", business: "Năng lực" },
  experience: { personal: "Kinh nghiệm", business: "Quá trình phát triển" },
  education: { personal: "Học vấn & Chứng chỉ", business: "Chứng nhận" },
  projects: { personal: "Dự án", business: "Dự án tiêu biểu" },
  gallery: { personal: "Thư viện ảnh", business: "Hình ảnh" },
  clients: { personal: "Khách hàng", business: "Khách hàng & Đối tác" },
  team: { personal: "Đội ngũ", business: "Đội ngũ" },
  testimonials: { personal: "Nhận xét", business: "Khách hàng nói gì" },
  faq: { personal: "Hỏi đáp", business: "Câu hỏi thường gặp" },
  posts: { personal: "Blog", business: "Tin tức" },
  contact: { personal: "Liên hệ", business: "Liên hệ" },
};
