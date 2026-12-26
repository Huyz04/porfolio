import { emptyL } from "../i18n";
import type { CollectionKey, SiteKind } from "../types";

/* ---------- Mô tả field: nguồn duy nhất cho form quản trị + validate phía server ---------- */

export interface Option {
  value: string;
  label: string;
}

interface FieldBase {
  key: string;
  label: string;
  help?: string;
  placeholder?: string;
  required?: boolean;
  /** Giá trị dạng { vi, en } */
  i18n?: boolean;
  /** Ít dùng: gom vào phần "Thêm tuỳ chọn" cho form gọn */
  advanced?: boolean;
}

export type SimpleField = FieldBase & {
  type:
    | "text"
    | "url"
    | "email"
    | "date"
    | "month"
    | "textarea"
    | "markdown"
    | "image"
    | "file"
    | "tags"
    | "boolean"
    | "embed"
    | "icon";
  rows?: number;
};
export type SelectField = FieldBase & { type: "select"; options: Option[] };
export type SlugField = FieldBase & { type: "slug"; from: string };
export type ListField = FieldBase & { type: "list"; fields: Field[]; itemLabel: string };
export type Field = SimpleField | SelectField | SlugField | ListField;

const statsField: ListField = {
  key: "stats",
  label: "Con số nổi bật",
  type: "list",
  itemLabel: "Số liệu",
  fields: [
    { key: "value", label: "Con số", type: "text", required: true, placeholder: "5+" },
    { key: "label", label: "Ý nghĩa", type: "text", i18n: true, required: true, placeholder: "Năm kinh nghiệm" },
  ],
};

/* ---------- Các form đơn (thông tin chung, giới thiệu, liên hệ, SEO…) ---------- */

export const GROUP_KEYS = ["hero", "about", "contact", "seo", "general"] as const;
export type GroupKey = (typeof GROUP_KEYS)[number];

export interface Group {
  label: string;
  description: string;
  /** Dữ liệu được ghi vào content.profile hay content.settings */
  target: "profile" | "settings";
  fields: Field[];
}

export function groupConfig(key: GroupKey, kind: SiteKind): Group {
  const personal = kind === "personal";
  switch (key) {
    case "hero":
      return {
        label: "Thông tin chính",
        description: "Phần đầu trang: người xem thấy đầu tiên.",
        target: "profile",
        fields: personal
          ? [
              { key: "name", label: "Họ tên", type: "text", required: true },
              { key: "role", label: "Nghề nghiệp / Chức danh", type: "text", i18n: true, required: true },
              { key: "photo", label: "Ảnh đại diện", type: "image" },
              { key: "intro", label: "Giới thiệu ngắn", type: "textarea", i18n: true, rows: 3, help: "2–3 câu về bạn." },
              { key: "headline", label: "Dòng chữ lớn", type: "text", i18n: true, help: "Để trống sẽ hiện họ tên." },
              {
                key: "availability",
                label: "Trạng thái",
                type: "select",
                options: [
                  { value: "open", label: "Đang tìm cơ hội mới" },
                  { value: "limited", label: "Còn nhận thêm số ít" },
                  { value: "closed", label: "Hiện chưa nhận thêm" },
                  { value: "", label: "Không hiển thị" },
                ],
              },
              { key: "cv", label: "File CV (PDF)", type: "file", i18n: true, help: "Không tải lên thì trang tự tạo CV từ nội dung bạn nhập." },
              { key: "logo", label: "Logo trên menu", type: "image", advanced: true },
              { key: "cover", label: "Ảnh nền", type: "image", advanced: true, help: "Dùng cho bố cục “Ảnh nền”." },
            ]
          : [
              { key: "name", label: "Tên công ty / thương hiệu", type: "text", required: true },
              { key: "logo", label: "Logo", type: "image" },
              { key: "headline", label: "Tiêu đề lớn", type: "text", i18n: true, required: true, help: "Một câu nói rõ bạn cung cấp gì." },
              { key: "intro", label: "Mô tả ngắn", type: "textarea", i18n: true, rows: 3 },
              { key: "cover", label: "Ảnh lớn đầu trang", type: "image" },
              { key: "role", label: "Khẩu hiệu / lĩnh vực", type: "text", i18n: true },
              { key: "photo", label: "Ảnh minh hoạ phụ", type: "image", advanced: true, help: "Dùng cho bố cục “Chữ + ảnh”." },
            ],
      };
    case "about":
      return {
        label: personal ? "Giới thiệu" : "Về công ty",
        description: "Đoạn giới thiệu chi tiết và vài con số đáng chú ý.",
        target: "profile",
        fields: [
          {
            key: "about",
            label: "Nội dung giới thiệu",
            type: "markdown",
            i18n: true,
            rows: 10,
            help: "Xuống dòng hai lần để tách đoạn. Dùng **chữ** để in đậm, dấu - đầu dòng để liệt kê.",
          },
          statsField,
        ],
      };
    case "contact":
      return {
        label: "Liên hệ",
        description: "Thông tin để khách liên lạc. Ô để trống sẽ không hiển thị.",
        target: "profile",
        fields: [
          { key: "email", label: "Email", type: "email" },
          { key: "phone", label: "Điện thoại", type: "text" },
          { key: "zalo", label: "Số Zalo", type: "text", help: "Điền số để hiện nút “Nhắn Zalo” ở đầu trang." },
          { key: "address", label: "Địa chỉ", type: "text", i18n: true },
          ...(personal ? [] : [{ key: "openingHours", label: "Giờ làm việc", type: "text", i18n: true, placeholder: "8:00 – 17:30, T2–T7" } as Field]),
          {
            key: "mapUrl",
            label: "Bản đồ Google",
            type: "embed",
            help: "Mở Google Maps → Chia sẻ → Nhúng bản đồ → Sao chép HTML, rồi dán vào đây.",
          },
          {
            key: "socials",
            label: "Mạng xã hội",
            type: "list",
            itemLabel: "Liên kết",
            fields: [
              { key: "label", label: "Tên", type: "text", required: true, placeholder: "Facebook" },
              { key: "url", label: "Đường dẫn", type: "url", required: true, placeholder: "https://…" },
            ],
          },
        ],
      };
    case "seo":
      return {
        label: "Hiển thị trên Google & mạng xã hội",
        description: "Tiêu đề và mô tả khi người khác tìm thấy hoặc chia sẻ website.",
        target: "settings",
        fields: [
          { key: "seoTitle", label: "Tiêu đề trang", type: "text", i18n: true, required: true, help: "Nên dưới 60 ký tự." },
          { key: "seoDescription", label: "Mô tả", type: "textarea", i18n: true, rows: 3, help: "Nên 120–155 ký tự." },
          { key: "ogImage", label: "Ảnh khi chia sẻ link", type: "image", help: "1200×630. Để trống sẽ tạo tự động." },
          { key: "keywords", label: "Từ khoá", type: "tags", i18n: true, advanced: true },
          { key: "gaId", label: "Google Analytics ID", type: "text", placeholder: "G-XXXXXXXXXX", advanced: true },
          { key: "plausibleDomain", label: "Plausible domain", type: "text", advanced: true },
        ],
      };
    case "general":
      return {
        label: "Cài đặt chung",
        description: "Ngôn ngữ và cách khách liên hệ.",
        target: "settings",
        fields: [
          {
            key: "languages",
            label: "Ngôn ngữ website",
            type: "select",
            options: [
              { value: "vi", label: "Chỉ tiếng Việt" },
              { value: "en", label: "Chỉ tiếng Anh" },
              { value: "both", label: "Song ngữ Việt – Anh" },
            ],
          },
          {
            key: "defaultLocale",
            label: "Ngôn ngữ mặc định",
            type: "select",
            options: [
              { value: "vi", label: "Tiếng Việt" },
              { value: "en", label: "Tiếng Anh" },
            ],
            help: "Chỉ dùng khi website song ngữ.",
          },
          { key: "floatingContact", label: "Hiện nút Gọi / Zalo nổi ở góc màn hình", type: "boolean" },
          { key: "notifyEmail", label: "Email nhận thông báo tin nhắn", type: "email" },
        ],
      };
  }
}

/* ---------- Danh sách (dự án, dịch vụ, bài viết…) ---------- */

export interface CollectionConfig {
  key: CollectionKey;
  singular: string;
  fields: Field[];
  titleKey: string;
  subtitleKey?: string;
  imageKey?: string;
  /** Đoạn đường dẫn của trang chi tiết (nếu có slug) */
  slugBase?: "projects" | "blog";
  /** Mục mới thêm lên đầu danh sách */
  prepend?: boolean;
  defaults?: Record<string, unknown>;
}

const published: Field = { key: "published", label: "Hiển thị công khai", type: "boolean" };

export function collectionConfig(key: CollectionKey, kind: SiteKind): CollectionConfig {
  const personal = kind === "personal";
  const year = new Date().getFullYear();
  switch (key) {
    case "projects":
      return {
        key,
        singular: "dự án",
        titleKey: "title",
        subtitleKey: "year",
        imageKey: "cover",
        slugBase: "projects",
        prepend: true,
        defaults: { published: true, featured: true, year: String(year) },
        fields: [
          { key: "title", label: "Tên dự án", type: "text", i18n: true, required: true },
          { key: "summary", label: "Tóm tắt", type: "textarea", i18n: true, required: true, rows: 3, help: "1–2 câu." },
          { key: "cover", label: "Ảnh bìa", type: "image", help: "Nên dùng ảnh ngang 16:9." },
          { key: "body", label: "Chi tiết", type: "markdown", i18n: true, rows: 10 },
          { key: "category", label: "Lĩnh vực", type: "text", i18n: true },
          { key: "client", label: "Khách hàng", type: "text" },
          { key: "year", label: "Năm", type: "text" },
          { key: "role", label: "Vai trò của bạn", type: "text", i18n: true, advanced: !personal },
          { key: "tags", label: "Công cụ / Công nghệ", type: "tags", help: "Ngăn cách bằng dấu phẩy." },
          { key: "url", label: "Link sản phẩm", type: "url", advanced: true },
          { key: "repoUrl", label: "Link mã nguồn", type: "url", advanced: true },
          {
            key: "gallery",
            label: "Ảnh thêm",
            type: "list",
            itemLabel: "Ảnh",
            advanced: true,
            fields: [
              { key: "src", label: "Ảnh", type: "image", required: true },
              { key: "caption", label: "Chú thích", type: "text", i18n: true },
            ],
          },
          {
            key: "metrics",
            label: "Số liệu kết quả",
            type: "list",
            itemLabel: "Số liệu",
            advanced: true,
            fields: [
              { key: "value", label: "Con số", type: "text", required: true },
              { key: "label", label: "Ý nghĩa", type: "text", i18n: true, required: true },
            ],
          },
          { key: "slug", label: "Địa chỉ trang (slug)", type: "slug", from: "title", i18n: true, advanced: true, help: "Tự tạo từ tên. Đổi sau khi đã đăng sẽ làm link cũ hỏng." },
          { key: "featured", label: "Hiện ở trang chủ", type: "boolean", advanced: true },
          published,
        ],
      };
    case "services":
      return {
        key,
        singular: "dịch vụ",
        titleKey: "title",
        imageKey: "image",
        fields: [
          { key: "title", label: "Tên dịch vụ / sản phẩm", type: "text", i18n: true, required: true },
          { key: "description", label: "Mô tả", type: "textarea", i18n: true, rows: 3 },
          { key: "icon", label: "Biểu tượng", type: "icon" },
          { key: "image", label: "Ảnh", type: "image", help: "Có ảnh thì ảnh thay cho biểu tượng." },
          { key: "price", label: "Giá", type: "text", i18n: true, placeholder: "Từ 500.000đ" },
          {
            key: "features",
            label: "Gồm những gì",
            type: "list",
            itemLabel: "Dòng",
            advanced: true,
            fields: [{ key: "text", label: "Nội dung", type: "text", i18n: true, required: true }],
          },
        ],
        defaults: { icon: "rocket" },
      };
    case "experience":
      return {
        key,
        singular: "kinh nghiệm",
        titleKey: "company",
        subtitleKey: "start",
        prepend: true,
        fields: [
          { key: "company", label: "Công ty", type: "text", required: true },
          { key: "role", label: "Vị trí", type: "text", i18n: true, required: true },
          { key: "start", label: "Từ tháng", type: "month", required: true },
          { key: "end", label: "Đến tháng", type: "month", help: "Để trống nếu đang làm." },
          { key: "description", label: "Công việc & thành tích", type: "markdown", i18n: true, rows: 5 },
          { key: "location", label: "Địa điểm", type: "text", i18n: true, advanced: true },
          { key: "url", label: "Website công ty", type: "url", advanced: true },
          { key: "tags", label: "Kỹ năng sử dụng", type: "tags", advanced: true },
        ],
      };
    case "education":
      return {
        key,
        singular: personal ? "học vấn / chứng chỉ" : "chứng nhận",
        titleKey: "school",
        subtitleKey: "period",
        prepend: true,
        fields: [
          { key: "title", label: "Bằng cấp / Chứng chỉ", type: "text", i18n: true, required: true },
          { key: "school", label: "Trường / Đơn vị cấp", type: "text", required: true },
          { key: "period", label: "Thời gian", type: "text", placeholder: "2018 – 2022" },
          { key: "description", label: "Ghi chú", type: "textarea", i18n: true, rows: 2, advanced: true },
          { key: "url", label: "Link xác minh", type: "url", advanced: true },
        ],
      };
    case "skills":
      return {
        key,
        singular: "nhóm kỹ năng",
        titleKey: "name",
        fields: [
          { key: "name", label: "Tên nhóm", type: "text", i18n: true, required: true, placeholder: "Thiết kế" },
          { key: "items", label: "Kỹ năng", type: "tags", help: "Ngăn cách bằng dấu phẩy." },
        ],
      };
    case "team":
      return {
        key,
        singular: "thành viên",
        titleKey: "name",
        imageKey: "photo",
        fields: [
          { key: "name", label: "Họ tên", type: "text", required: true },
          { key: "role", label: "Chức vụ", type: "text", i18n: true },
          { key: "photo", label: "Ảnh", type: "image" },
          { key: "bio", label: "Giới thiệu", type: "textarea", i18n: true, rows: 2 },
        ],
      };
    case "clients":
      return {
        key,
        singular: "khách hàng / đối tác",
        titleKey: "name",
        imageKey: "logo",
        fields: [
          { key: "name", label: "Tên", type: "text", required: true },
          { key: "logo", label: "Logo", type: "image", help: "Để trống sẽ hiện tên. Chỉ đăng khi được đối tác đồng ý." },
          { key: "url", label: "Website", type: "url" },
        ],
      };
    case "testimonials":
      return {
        key,
        singular: "nhận xét",
        titleKey: "name",
        subtitleKey: "company",
        imageKey: "avatar",
        fields: [
          { key: "name", label: "Người nhận xét", type: "text", required: true },
          { key: "quote", label: "Nội dung", type: "textarea", i18n: true, required: true, rows: 4 },
          { key: "role", label: "Chức danh", type: "text", i18n: true },
          { key: "company", label: "Công ty", type: "text" },
          { key: "avatar", label: "Ảnh", type: "image" },
        ],
      };
    case "faq":
      return {
        key,
        singular: "câu hỏi",
        titleKey: "question",
        fields: [
          { key: "question", label: "Câu hỏi", type: "text", i18n: true, required: true },
          { key: "answer", label: "Trả lời", type: "textarea", i18n: true, required: true, rows: 4 },
        ],
      };
    case "gallery":
      return {
        key,
        singular: "ảnh",
        titleKey: "caption",
        imageKey: "image",
        fields: [
          { key: "image", label: "Ảnh", type: "image", required: true },
          { key: "caption", label: "Chú thích", type: "text", i18n: true },
        ],
      };
    case "posts":
      return {
        key,
        singular: "bài viết",
        titleKey: "title",
        subtitleKey: "publishedAt",
        imageKey: "cover",
        slugBase: "blog",
        prepend: true,
        defaults: { published: true, publishedAt: new Date().toISOString().slice(0, 10) },
        fields: [
          { key: "title", label: "Tiêu đề", type: "text", i18n: true, required: true },
          { key: "excerpt", label: "Mô tả ngắn", type: "textarea", i18n: true, required: true, rows: 2 },
          { key: "cover", label: "Ảnh bìa", type: "image" },
          { key: "content", label: "Nội dung", type: "markdown", i18n: true, required: true, rows: 16 },
          { key: "publishedAt", label: "Ngày đăng", type: "date", required: true },
          { key: "tags", label: "Thẻ", type: "tags", advanced: true },
          { key: "slug", label: "Địa chỉ trang (slug)", type: "slug", from: "title", i18n: true, advanced: true },
          published,
        ],
      };
    case "custom":
      return {
        key,
        singular: "mục tự do",
        titleKey: "title",
        imageKey: "image",
        fields: [
          { key: "title", label: "Tiêu đề mục", type: "text", i18n: true, required: true },
          { key: "body", label: "Nội dung", type: "markdown", i18n: true, rows: 8 },
          { key: "image", label: "Ảnh", type: "image" },
          { key: "buttonLabel", label: "Chữ trên nút", type: "text", i18n: true, placeholder: "Xem thêm" },
          { key: "buttonUrl", label: "Nút dẫn tới", type: "url", placeholder: "https://…" },
        ],
      };
  }
}

/* ---------- Giá trị mặc định cho form tạo mới ---------- */

export function defaultsFor(fields: Field[], overrides: Record<string, unknown> = {}): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const f of fields) {
    if (f.key in overrides) out[f.key] = overrides[f.key];
    else if (f.type === "slug") out[f.key] = emptyL();
    else if (f.type === "list") out[f.key] = [];
    else if (f.type === "boolean") out[f.key] = false;
    else if (f.type === "tags") out[f.key] = f.i18n ? { vi: [], en: [] } : [];
    else if (f.i18n) out[f.key] = emptyL();
    else out[f.key] = "";
  }
  return out;
}
