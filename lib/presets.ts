import { emptyL, type L, type Locale } from "./i18n";
import { PRESET_SECTIONS } from "./sections";
import { DEFAULT_THEME, isHexColor } from "./theme";
import type { Collections, SiteContent, SiteKind, SiteLanguages } from "./types";

export interface NewSiteInput {
  kind: SiteKind;
  name: string;
  /** Nghề nghiệp (cá nhân) hoặc lĩnh vực/khẩu hiệu (doanh nghiệp) */
  role: string;
  languages: SiteLanguages;
  color: string;
  email: string;
  phone: string;
}

const l = (vi: string, en: string): L => ({ vi, en });

/**
 * Dữ liệu mẫu để khách thấy bố cục ngay lần đầu. Đánh dấu sample: true nên
 * KHÔNG bao giờ xuất hiện trên trang công khai (xem lib/content.ts).
 */
function samples(kind: SiteKind): Partial<Collections> {
  const s = <T extends object>(id: string, item: T) => ({ id: `mau-${id}`, sample: true, ...item });

  const project = (n: number) =>
    s(`du-an-${n}`, {
      slug: l(`du-an-mau-${n}`, `sample-project-${n}`),
      title: l(`Dự án mẫu ${n}`, `Sample project ${n}`),
      summary: l(
        "Mô tả ngắn: bài toán là gì, bạn đã làm gì và kết quả ra sao.",
        "Short summary: the problem, what you did and the outcome.",
      ),
      body: l("## Bài toán\n\n…\n\n## Cách làm\n\n…\n\n## Kết quả\n\n…", "## Problem\n\n…\n\n## Approach\n\n…\n\n## Outcome\n\n…"),
      category: emptyL(),
      client: "",
      role: emptyL(),
      year: String(new Date().getFullYear()),
      cover: "",
      gallery: [],
      tags: [],
      url: "",
      repoUrl: "",
      metrics: [],
      featured: true,
      published: true,
    });

  const service = (n: number, icon: string) =>
    s(`dich-vu-${n}`, {
      title: l(`Dịch vụ mẫu ${n}`, `Sample service ${n}`),
      description: l(
        "Mô tả ngắn dịch vụ: làm gì, cho ai, điểm khác biệt.",
        "What the service is, who it's for and what makes it different.",
      ),
      icon,
      image: "",
      price: emptyL(),
      features: [{ text: l("Quyền lợi nổi bật", "Key benefit") }],
    });

  const common: Partial<Collections> = {
    projects: [project(1), project(2), project(3)],
    services: [service(1, "rocket"), service(2, "shield"), service(3, "users")],
    testimonials: [1, 2].map((n) =>
      s(`nhan-xet-${n}`, {
        name: `Khách hàng mẫu ${n}`,
        role: l("Chức danh", "Job title"),
        company: "Công ty mẫu",
        avatar: "",
        quote: l("Lời nhận xét của khách hàng sẽ hiện ở đây.", "Your client's feedback will appear here."),
      }),
    ),
    faq: [1, 2].map((n) =>
      s(`hoi-dap-${n}`, {
        question: l(`Câu hỏi thường gặp ${n}?`, `Common question ${n}?`),
        answer: l("Câu trả lời ngắn gọn, rõ ràng.", "A short, clear answer."),
      }),
    ),
    clients: [1, 2, 3, 4].map((n) => s(`khach-${n}`, { name: `Đối tác ${n}`, logo: "", url: "" })),
  };

  if (kind === "business") {
    return {
      ...common,
      team: [1, 2, 3].map((n) =>
        s(`thanh-vien-${n}`, { name: `Thành viên ${n}`, role: l("Vị trí", "Position"), photo: "", bio: emptyL() }),
      ),
    };
  }

  return {
    ...common,
    skills: [
      s("ky-nang-1", { name: l("Chuyên môn", "Expertise"), items: ["Kỹ năng 1", "Kỹ năng 2", "Kỹ năng 3"] }),
      s("ky-nang-2", { name: l("Công cụ", "Tools"), items: ["Công cụ 1", "Công cụ 2"] }),
    ],
    experience: [
      s("kinh-nghiem-1", {
        company: "Công ty mẫu",
        url: "",
        role: l("Vị trí của bạn", "Your position"),
        location: emptyL(),
        start: `${new Date().getFullYear() - 2}-01`,
        end: "",
        description: l("- Việc bạn phụ trách\n- Kết quả bạn tạo ra", "- What you were responsible for\n- What you achieved"),
        tags: [],
      }),
    ],
    education: [
      s("hoc-van-1", {
        title: l("Ngành học / Bằng cấp", "Degree / Major"),
        school: "Trường mẫu",
        period: `${new Date().getFullYear() - 6} – ${new Date().getFullYear() - 2}`,
        description: emptyL(),
        url: "",
      }),
    ],
  };
}

export function createContent(input: NewSiteInput): SiteContent {
  const { kind, name } = input;
  const personal = kind === "personal";
  const role = input.role.trim();
  const defaultLocale: Locale = input.languages === "en" ? "en" : "vi";
  const title = role ? `${name} — ${role}` : name;

  return {
    settings: {
      languages: input.languages,
      defaultLocale,
      theme: {
        ...DEFAULT_THEME,
        color: isHexColor(input.color) ? input.color : DEFAULT_THEME.color,
        hero: personal ? "split" : "centered",
      },
      seoTitle: l(title, title),
      seoDescription: personal
        ? l(`Hồ sơ, kinh nghiệm và thông tin liên hệ của ${name}.`, `Profile, experience and contact details of ${name}.`)
        : l(`Giới thiệu ${name}: dịch vụ, dự án và thông tin liên hệ.`, `About ${name}: services, work and contact details.`),
      keywords: { vi: [name, role].filter(Boolean), en: [name, role].filter(Boolean) },
      ogImage: "",
      gaId: "",
      plausibleDomain: "",
      floatingContact: true,
      notifyEmail: input.email,
    },
    profile: {
      name,
      role: l(role, role),
      headline: personal ? emptyL() : l(role ? `${role}` : name, role ? `${role}` : name),
      intro: personal
        ? l("Cảm ơn bạn đã ghé thăm trang của tôi.", "Thank you for visiting my page.")
        : l("Cảm ơn quý khách đã ghé thăm. Liên hệ với chúng tôi để được tư vấn.", "Thanks for stopping by. Contact us to learn more."),
      about: emptyL(),
      photo: "",
      logo: "",
      cover: "",
      email: input.email,
      phone: input.phone,
      zalo: input.phone,
      address: emptyL(),
      mapUrl: "",
      openingHours: emptyL(),
      availability: personal ? "open" : "",
      cv: emptyL(),
      socials: [],
      stats: [],
    },
    sections: PRESET_SECTIONS[kind].map(([key, enabled]) => ({ key, enabled })),
    experience: [],
    education: [],
    skills: [],
    projects: [],
    services: [],
    team: [],
    clients: [],
    testimonials: [],
    faq: [],
    gallery: [],
    posts: [],
    custom: [],
    ...samples(kind),
  };
}
