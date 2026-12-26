import type { L, Locale } from "./i18n";

export type SiteKind = "personal" | "business";
export type SiteStatus = "draft" | "published";
export type SiteLanguages = "vi" | "en" | "both";
export type Availability = "" | "open" | "limited" | "closed";

export interface Theme {
  /** Màu thương hiệu dạng #rrggbb */
  color: string;
  font: "modern" | "friendly" | "classic";
  corners: "sharp" | "soft" | "round";
  mode: "auto" | "light" | "dark";
  hero: "split" | "centered" | "cover";
}

export interface Settings {
  languages: SiteLanguages;
  defaultLocale: Locale;
  theme: Theme;
  seoTitle: L;
  seoDescription: L;
  keywords: L<string[]>;
  ogImage: string;
  gaId: string;
  plausibleDomain: string;
  /** Nút gọi/Zalo nổi ở góc màn hình */
  floatingContact: boolean;
  /** Email nhận thông báo khi có tin nhắn mới (cần cấu hình Resend) */
  notifyEmail: string;
}

/** Thông tin của người (CV) hoặc công ty (doanh nghiệp). */
export interface Profile {
  name: string;
  /** Chức danh (cá nhân) hoặc khẩu hiệu (doanh nghiệp) */
  role: L;
  headline: L;
  intro: L;
  about: L; // markdown
  photo: string;
  logo: string;
  cover: string;
  email: string;
  phone: string;
  zalo: string;
  address: L;
  mapUrl: string;
  openingHours: L;
  availability: Availability;
  cv: L; // URL file CV tải lên (tuỳ chọn)
  socials: { label: string; url: string }[];
  stats: { value: string; label: L }[];
}

export interface SectionConfig {
  /** "about", "projects"… hoặc "custom:<id>" */
  key: string;
  enabled: boolean;
  /** Tiêu đề khách tự đặt; trống thì dùng tiêu đề mặc định */
  title?: L;
  subtitle?: L;
}

interface Item {
  id: string;
  /** Dữ liệu mẫu: chỉ hiện ở bản xem trước, không bao giờ hiện trên trang công khai. */
  sample?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Experience extends Item {
  company: string;
  url: string;
  role: L;
  location: L;
  start: string; // YYYY-MM
  end: string; // YYYY-MM, rỗng = hiện tại
  description: L;
  tags: string[];
}

export interface Education extends Item {
  title: L; // bằng cấp / chứng chỉ
  school: string;
  period: string;
  description: L;
  url: string;
}

export interface SkillGroup extends Item {
  name: L;
  items: string[];
}

export interface Project extends Item {
  slug: L;
  title: L;
  summary: L;
  body: L; // markdown
  category: L;
  client: string;
  role: L;
  year: string;
  cover: string;
  gallery: { src: string; caption: L }[];
  tags: string[];
  url: string;
  repoUrl: string;
  metrics: { value: string; label: L }[];
  featured: boolean;
  published: boolean;
}

export interface Service extends Item {
  title: L;
  description: L;
  icon: string;
  image: string;
  price: L;
  features: { text: L }[];
}

export interface TeamMember extends Item {
  name: string;
  role: L;
  photo: string;
  bio: L;
}

export interface Client extends Item {
  name: string;
  logo: string;
  url: string;
}

export interface Testimonial extends Item {
  name: string;
  role: L;
  company: string;
  avatar: string;
  quote: L;
}

export interface Faq extends Item {
  question: L;
  answer: L;
}

export interface Photo extends Item {
  image: string;
  caption: L;
}

export interface Post extends Item {
  slug: L;
  title: L;
  excerpt: L;
  content: L;
  cover: string;
  tags: string[];
  publishedAt: string; // YYYY-MM-DD
  published: boolean;
}

/** Mục tự do khách tự thêm: tiêu đề, nội dung, ảnh, nút bấm. */
export interface CustomBlock extends Item {
  title: L;
  body: L;
  image: string;
  buttonLabel: L;
  buttonUrl: string;
}

export interface Collections {
  experience: Experience[];
  education: Education[];
  skills: SkillGroup[];
  projects: Project[];
  services: Service[];
  team: TeamMember[];
  clients: Client[];
  testimonials: Testimonial[];
  faq: Faq[];
  gallery: Photo[];
  posts: Post[];
  custom: CustomBlock[];
}

export type CollectionKey = keyof Collections;

export interface SiteContent extends Collections {
  settings: Settings;
  profile: Profile;
  /** Thứ tự và bật/tắt các mục ở trang chủ */
  sections: SectionConfig[];
}
