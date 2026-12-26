import type { Locale } from "./i18n";
import type { BuiltinSection } from "./sections";
import type { SiteKind } from "./types";

type SectionText = { nav: string; title: string; subtitle: string };
type Sections = Record<BuiltinSection, Record<SiteKind, SectionText>>;

const both = (text: SectionText): Record<SiteKind, SectionText> => ({ personal: text, business: text });
const t = (nav: string, title: string, subtitle = ""): SectionText => ({ nav, title, subtitle });

const viSections: Sections = {
  about: {
    personal: t("Giới thiệu", "Giới thiệu", "Đôi nét về tôi và cách tôi làm việc."),
    business: t("Giới thiệu", "Về chúng tôi", "Chúng tôi là ai và làm được gì cho bạn."),
  },
  services: {
    personal: t("Dịch vụ", "Dịch vụ", "Tôi có thể giúp bạn những việc sau."),
    business: t("Dịch vụ", "Dịch vụ & Sản phẩm", "Những gì chúng tôi cung cấp."),
  },
  skills: { personal: t("Kỹ năng", "Kỹ năng", "Chuyên môn và công cụ tôi sử dụng."), business: t("Năng lực", "Năng lực") },
  experience: {
    personal: t("Kinh nghiệm", "Kinh nghiệm", "Hành trình làm nghề."),
    business: t("Hành trình", "Quá trình phát triển"),
  },
  education: { personal: t("Học vấn", "Học vấn & Chứng chỉ"), business: t("Chứng nhận", "Chứng nhận & Giải thưởng") },
  projects: {
    personal: t("Dự án", "Dự án nổi bật", "Một vài việc tôi đã làm."),
    business: t("Dự án", "Dự án tiêu biểu", "Một vài công trình, sản phẩm chúng tôi đã thực hiện."),
  },
  gallery: both(t("Hình ảnh", "Hình ảnh")),
  clients: {
    personal: t("Khách hàng", "Khách hàng", "Những đơn vị đã hợp tác."),
    business: t("Đối tác", "Khách hàng & Đối tác", "Những đơn vị đã tin tưởng chúng tôi."),
  },
  team: both(t("Đội ngũ", "Đội ngũ", "Những người đứng sau công việc.")),
  testimonials: {
    personal: t("Nhận xét", "Nhận xét", "Phản hồi từ khách hàng và đồng nghiệp."),
    business: t("Đánh giá", "Khách hàng nói gì"),
  },
  faq: both(t("Hỏi đáp", "Câu hỏi thường gặp")),
  posts: { personal: t("Blog", "Bài viết mới"), business: t("Tin tức", "Tin tức mới") },
  contact: {
    personal: t("Liên hệ", "Liên hệ với tôi", "Bạn có cơ hội việc làm hay dự án? Hãy để lại lời nhắn."),
    business: t("Liên hệ", "Liên hệ", "Để lại thông tin, chúng tôi sẽ phản hồi sớm."),
  },
};

const enSections: Sections = {
  about: {
    personal: t("About", "About me", "A little about me and how I work."),
    business: t("About", "About us", "Who we are and what we can do for you."),
  },
  services: {
    personal: t("Services", "Services", "Here is how I can help you."),
    business: t("Services", "Services & Products", "What we offer."),
  },
  skills: { personal: t("Skills", "Skills", "My expertise and the tools I use."), business: t("Capabilities", "Capabilities") },
  experience: {
    personal: t("Experience", "Experience", "My career so far."),
    business: t("Journey", "Our journey"),
  },
  education: { personal: t("Education", "Education & Certificates"), business: t("Awards", "Certifications & Awards") },
  projects: {
    personal: t("Projects", "Featured projects", "A selection of my work."),
    business: t("Projects", "Selected work", "Some of the projects and products we've delivered."),
  },
  gallery: both(t("Gallery", "Gallery")),
  clients: {
    personal: t("Clients", "Clients", "Teams I've worked with."),
    business: t("Partners", "Clients & Partners", "Organisations that trust us."),
  },
  team: both(t("Team", "Our team", "The people behind the work.")),
  testimonials: {
    personal: t("Testimonials", "Testimonials", "Kind words from clients and colleagues."),
    business: t("Reviews", "What our clients say"),
  },
  faq: both(t("FAQ", "Frequently asked questions")),
  posts: { personal: t("Blog", "Latest writing"), business: t("News", "Latest news") },
  contact: {
    personal: t("Contact", "Get in touch", "Have a job opportunity or a project? Leave me a message."),
    business: t("Contact", "Contact us", "Leave your details and we'll get back to you soon."),
  },
};

const vi = {
  sections: viSections,
  hero: {
    greeting: "Xin chào, tôi là",
    ctaProjects: "Xem dự án",
    ctaServices: "Xem dịch vụ",
    ctaContact: "Liên hệ",
    ctaZalo: "Nhắn Zalo",
    downloadCv: "Tải CV",
    viewCv: "Xem CV",
    availability: { open: "Đang tìm cơ hội mới", limited: "Còn nhận thêm số ít", closed: "Hiện chưa nhận thêm" },
  },
  projects: {
    all: "Tất cả dự án",
    viewAll: "Xem tất cả",
    viewCase: "Xem chi tiết",
    role: "Vai trò",
    year: "Năm",
    client: "Khách hàng",
    category: "Lĩnh vực",
    tags: "Công cụ / Công nghệ",
    liveSite: "Xem sản phẩm",
    source: "Mã nguồn",
    gallery: "Hình ảnh",
    previous: "Trước",
    next: "Tiếp theo",
    ctaTitle: "Bạn quan tâm?",
    ctaBody: "Hãy liên hệ để trao đổi thêm.",
    empty: "Chưa có nội dung.",
  },
  blog: { viewAll: "Xem tất cả bài viết", minRead: "phút đọc", back: "Tất cả bài viết", empty: "Chưa có bài viết nào." },
  contact: {
    name: "Họ tên",
    email: "Email",
    phone: "Số điện thoại (không bắt buộc)",
    message: "Nội dung",
    send: "Gửi lời nhắn",
    sending: "Đang gửi…",
    success: "Cảm ơn bạn! Lời nhắn đã được gửi.",
    invalid: "Vui lòng nhập đủ họ tên, email hợp lệ và nội dung (tối thiểu 10 ký tự).",
    tooMany: "Bạn gửi quá nhanh, vui lòng thử lại sau ít phút.",
    error: "Không gửi được, vui lòng thử lại hoặc liên hệ trực tiếp.",
    direct: "Liên hệ trực tiếp",
    emailLabel: "Email",
    phoneLabel: "Điện thoại",
    zaloLabel: "Zalo",
    addressLabel: "Địa chỉ",
    hoursLabel: "Giờ làm việc",
    map: "Bản đồ",
    call: "Gọi điện",
  },
  cv: {
    title: "Sơ yếu lý lịch",
    print: "In / Lưu PDF",
    back: "Về trang chủ",
    summary: "Giới thiệu",
  },
  footer: { rights: "Bảo lưu mọi quyền.", top: "Lên đầu trang", madeWith: "Tạo bằng" },
  misc: {
    skip: "Bỏ qua, đến nội dung chính",
    theme: "Đổi giao diện sáng/tối",
    language: "Ngôn ngữ",
    menu: "Mở menu",
    close: "Đóng",
    present: "Hiện tại",
    home: "Trang chủ",
    notFoundTitle: "Không tìm thấy trang",
    notFoundBody: "Trang bạn tìm không tồn tại hoặc đã được chuyển đi.",
    backHome: "Về trang chủ",
    breadcrumb: "Đường dẫn",
  },
  holding: {
    draftTitle: "Trang đang được hoàn thiện",
    draftBody: "Website này chưa được xuất bản. Vui lòng quay lại sau.",
    suspendedTitle: "Trang tạm ngưng",
    suspendedBody: "Website này đang tạm ngưng hoạt động.",
  },
  preview: {
    sample: "Dữ liệu mẫu: chỉ bạn thấy ở bản xem trước, không hiện trên trang công khai.",
    form: "Form liên hệ hoạt động sau khi xuất bản.",
  },
};

export type Dictionary = typeof vi;

const en: Dictionary = {
  sections: enSections,
  hero: {
    greeting: "Hi, I'm",
    ctaProjects: "View projects",
    ctaServices: "Our services",
    ctaContact: "Get in touch",
    ctaZalo: "Chat on Zalo",
    downloadCv: "Download CV",
    viewCv: "View CV",
    availability: { open: "Open to opportunities", limited: "Limited availability", closed: "Not available right now" },
  },
  projects: {
    all: "All projects",
    viewAll: "View all",
    viewCase: "View details",
    role: "Role",
    year: "Year",
    client: "Client",
    category: "Category",
    tags: "Tools / Tech",
    liveSite: "Visit",
    source: "Source code",
    gallery: "Gallery",
    previous: "Previous",
    next: "Next",
    ctaTitle: "Interested?",
    ctaBody: "Get in touch to talk about it.",
    empty: "Nothing here yet.",
  },
  blog: { viewAll: "View all posts", minRead: "min read", back: "All posts", empty: "No posts yet." },
  contact: {
    name: "Name",
    email: "Email",
    phone: "Phone (optional)",
    message: "Message",
    send: "Send message",
    sending: "Sending…",
    success: "Thank you! Your message has been sent.",
    invalid: "Please enter your name, a valid email and a message (at least 10 characters).",
    tooMany: "You're sending too fast — please try again in a few minutes.",
    error: "Couldn't send your message. Please try again or contact us directly.",
    direct: "Reach us directly",
    emailLabel: "Email",
    phoneLabel: "Phone",
    zaloLabel: "Zalo",
    addressLabel: "Address",
    hoursLabel: "Opening hours",
    map: "Map",
    call: "Call",
  },
  cv: { title: "Curriculum vitae", print: "Print / Save PDF", back: "Back to site", summary: "Profile" },
  footer: { rights: "All rights reserved.", top: "Back to top", madeWith: "Made with" },
  misc: {
    skip: "Skip to main content",
    theme: "Toggle light/dark theme",
    language: "Language",
    menu: "Open menu",
    close: "Close",
    present: "Present",
    home: "Home",
    notFoundTitle: "Page not found",
    notFoundBody: "The page you're looking for doesn't exist or has moved.",
    backHome: "Back to home",
    breadcrumb: "Breadcrumb",
  },
  holding: {
    draftTitle: "This site is being built",
    draftBody: "This website hasn't been published yet. Please check back later.",
    suspendedTitle: "Site unavailable",
    suspendedBody: "This website is temporarily unavailable.",
  },
  preview: {
    sample: "Sample content: only visible to you in preview, never on the public site.",
    form: "The contact form works after publishing.",
  },
};

const dictionaries: Record<Locale, Dictionary> = { vi, en };
export const getDictionary = (locale: Locale): Dictionary => dictionaries[locale];
