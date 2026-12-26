import { ArrowRight, Building2, Check, FileText, Globe, Inbox, Languages, Palette, Search, UserRound } from "lucide-react";
import { APP_NAME, appUrl, rootDomain } from "@/lib/config";

const AUDIENCES = [
  {
    icon: UserRound,
    title: "CV / Portfolio cá nhân",
    text: "Dành cho người đi làm, sinh viên, freelancer.",
    points: ["Kinh nghiệm, kỹ năng, học vấn, dự án", "Trang CV in hoặc lưu PDF một chạm", "Gửi một đường link thay vì file đính kèm"],
  },
  {
    icon: Building2,
    title: "Giới thiệu doanh nghiệp",
    text: "Dành cho công ty nhỏ, cửa hàng, nhà cung cấp dịch vụ.",
    points: ["Dịch vụ, sản phẩm, dự án, đội ngũ, khách hàng", "Nút gọi và Zalo, bản đồ chỉ đường", "Nhận yêu cầu tư vấn qua form liên hệ"],
  },
];

const FEATURES = [
  { icon: Palette, title: "Tự chỉnh giao diện", text: "Chọn màu, kiểu chữ, bố cục. Xem trước ngay khi sửa." },
  { icon: Languages, title: "Song ngữ Việt – Anh", text: "Bật khi cần, mỗi ngôn ngữ một địa chỉ riêng." },
  { icon: Search, title: "Chuẩn SEO", text: "Dựng sẵn ở máy chủ, có sitemap, ảnh chia sẻ mạng xã hội." },
  { icon: Globe, title: "Tên miền riêng", text: "Dùng địa chỉ có sẵn hoặc gắn tên miền của bạn, có HTTPS." },
  { icon: Inbox, title: "Hộp thư liên hệ", text: "Tin nhắn của khách nằm gọn trong trang quản trị." },
  { icon: FileText, title: "Không cần biết code", text: "Chỉ điền vào ô, bật tắt mục, đổi thứ tự bằng nút bấm." },
];

const STEPS = [
  ["Đăng ký và chọn địa chỉ", "Trả lời vài câu, website có ngay với bố cục mẫu."],
  ["Điền nội dung của bạn", "Thay mẫu bằng ảnh, thông tin, dự án thật."],
  ["Xuất bản", "Bấm một nút và gửi link cho mọi người."],
];

export default function LandingPage() {
  const register = appUrl("/register");
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-border/70 bg-bg/80 backdrop-blur-xl">
        <div className="container-page flex h-16 items-center justify-between">
          <span className="flex items-center gap-2 text-lg font-bold">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icon.svg" alt="" className="size-8" />
            {APP_NAME}
          </span>
          <div className="flex gap-2">
            <a href={appUrl("/login")} className="btn btn-ghost btn-sm">
              Đăng nhập
            </a>
            <a href={register} className="btn btn-primary btn-sm">
              Tạo website
            </a>
          </div>
        </div>
      </header>

      <main>
        <section className="relative isolate">
          <div className="hero-backdrop" aria-hidden="true" />
          <div className="container-page py-20 text-center sm:py-28">
            <h1 className="mx-auto max-w-3xl text-4xl font-bold leading-[1.15] sm:text-6xl">
              Website giới thiệu của riêng bạn, <span className="text-gradient">xong trong vài phút</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-muted">
              Một trang CV để xin việc, hay trang giới thiệu cho doanh nghiệp. Địa chỉ dạng <strong className="text-fg">tenban.{rootDomain()}</strong> hoặc tên miền riêng.
            </p>
            <a href={register} className="btn btn-primary mt-9">
              Bắt đầu ngay
              <ArrowRight className="size-4" aria-hidden="true" />
            </a>
          </div>
        </section>

        <section className="container-page grid gap-5 pb-16 md:grid-cols-2">
          {AUDIENCES.map((item) => (
            <article key={item.title} className="card p-7">
              <span className="grid size-12 place-items-center rounded-xl bg-accent-soft text-accent">
                <item.icon className="size-6" aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-2xl font-bold">{item.title}</h2>
              <p className="mt-1 text-muted">{item.text}</p>
              <ul className="mt-5 space-y-2.5 text-sm">
                {item.points.map((point) => (
                  <li key={point} className="flex items-start gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                    {point}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </section>

        <section className="border-y border-border bg-surface/60 py-16">
          <div className="container-page">
            <h2 className="text-center text-3xl font-bold">Ba bước là có website</h2>
            <ol className="mt-10 grid gap-5 md:grid-cols-3">
              {STEPS.map(([title, text], i) => (
                <li key={title} className="card p-6">
                  <span className="grid size-9 place-items-center rounded-full bg-accent text-sm font-bold text-accent-fg">{i + 1}</span>
                  <h3 className="mt-4 font-semibold">{title}</h3>
                  <p className="mt-1 text-sm text-muted">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="container-page py-16">
          <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <li key={f.title} className="flex gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">
                  <f.icon className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-semibold">{f.title}</h3>
                  <p className="mt-1 text-sm text-muted">{f.text}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-14 text-center">
            <a href={register} className="btn btn-primary">
              Tạo website của bạn
              <ArrowRight className="size-4" aria-hidden="true" />
            </a>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="container-page py-6 text-sm text-subtle">
          © {new Date().getFullYear()} {APP_NAME}
        </div>
      </footer>
    </>
  );
}
