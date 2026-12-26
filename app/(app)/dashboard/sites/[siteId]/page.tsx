import { Check, ChevronRight, Circle, ExternalLink, Rocket } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { removeSamples } from "@/app/(app)/dashboard/_actions/content";
import { setPublished } from "@/app/(app)/dashboard/_actions/manage";
import { ActionButton } from "@/components/admin/action-button";
import { CopyButton } from "@/components/admin/domain-forms";
import { personalMode } from "@/lib/config";
import { COLLECTION_KEYS } from "@/lib/content";
import { primaryUrl, requireSite } from "@/lib/data/sites";

export const metadata: Metadata = { title: "Tổng quan" };

export default async function OverviewPage({ params, searchParams }: PageProps<"/dashboard/sites/[siteId]">) {
  const { siteId } = await params;
  const { moi } = await searchParams;
  const { site } = await requireSite(siteId);
  const url = await primaryUrl(site);
  const { content, kind } = site;
  const { profile } = content;
  const base = `/sites/${site.id}`;
  const published = site.status === "published";
  const hasSamples = COLLECTION_KEYS.some((key) => content[key].some((r) => r.sample));
  const real = (key: "projects" | "services" | "experience") => content[key].some((r) => !r.sample);

  const steps =
    kind === "personal"
      ? [
          { done: Boolean(profile.photo), label: "Thêm ảnh đại diện", href: `${base}/content/hero` },
          { done: Boolean(profile.about.vi || profile.about.en), label: "Viết vài dòng giới thiệu", href: `${base}/content/about` },
          { done: real("experience"), label: "Thêm kinh nghiệm làm việc", href: `${base}/content/experience` },
          { done: real("projects"), label: "Thêm một dự án bạn tự hào", href: `${base}/content/projects` },
          { done: Boolean(profile.email || profile.phone), label: "Kiểm tra thông tin liên hệ", href: `${base}/content/contact` },
        ]
      : [
          { done: Boolean(profile.logo), label: "Tải logo lên", href: `${base}/content/hero` },
          { done: Boolean(profile.about.vi || profile.about.en), label: "Viết giới thiệu công ty", href: `${base}/content/about` },
          { done: real("services"), label: "Thêm dịch vụ / sản phẩm", href: `${base}/content/services` },
          { done: real("projects"), label: "Thêm dự án đã thực hiện", href: `${base}/content/projects` },
          { done: Boolean((profile.address.vi || profile.address.en) && profile.phone), label: "Điền địa chỉ và số điện thoại", href: `${base}/content/contact` },
        ];
  const completed = steps.filter((s) => s.done).length;

  return (
    <div className="space-y-5">
      {moi ? (
        <div className="rounded-xl border border-success/40 bg-success/10 px-4 py-3 text-sm">
          <strong>Website của bạn đã được tạo.</strong> Thay nội dung mẫu bằng thông tin thật rồi bấm Xuất bản.
        </div>
      ) : null}

      <section className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold">
              {site.suspended ? "Website đang bị tạm ngưng" : published ? "Website đang hiển thị công khai" : "Website đang là bản nháp"}
            </h1>
            <p className="mt-1 text-sm text-muted">
              {site.suspended ? "Liên hệ quản trị để được hỗ trợ." : published ? "Mọi thay đổi bạn lưu sẽ hiện ngay." : "Chỉ bạn xem được qua bản xem trước."}
            </p>
          </div>
          {!published && !site.suspended ? (
            <div className="flex flex-wrap items-center gap-2">
              <ActionButton action={setPublished.bind(null, site.id, true)} className="btn btn-primary" showMessage={false}>
                <Rocket className="size-4" aria-hidden="true" />
                Xuất bản
              </ActionButton>
            </div>
          ) : null}
        </div>
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-border bg-bg px-3 py-2">
          <span className="min-w-0 flex-1 truncate font-mono text-sm">{url}</span>
          <CopyButton value={url} />
          {published && !site.suspended ? (
            <a href={url} target="_blank" rel="noopener" className="grid size-7 place-items-center rounded-md text-muted hover:bg-accent-soft" aria-label="Mở website">
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </a>
          ) : null}
        </div>
        {!personalMode() ? (
          <Link href={`${base}/domain`} className="mt-2 inline-block text-sm text-accent hover:underline">
            Đổi địa chỉ hoặc gắn tên miền riêng
          </Link>
        ) : null}
      </section>

      <section className="card p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Hoàn thiện website</h2>
          <span className="text-sm text-subtle">
            {completed}/{steps.length}
          </span>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-border">
          <div className="h-full rounded-full bg-success" style={{ width: `${(completed / steps.length) * 100}%` }} />
        </div>
        <ul className="mt-3 divide-y divide-border">
          {steps.map((step) => (
            <li key={step.href + step.label}>
              <Link href={step.href} className="flex items-center gap-3 py-3 text-sm">
                {step.done ? <Check className="size-4 text-success" aria-label="Đã xong" /> : <Circle className="size-4 text-subtle" aria-label="Chưa làm" />}
                <span className={step.done ? "flex-1 text-subtle line-through" : "flex-1 font-medium"}>{step.label}</span>
                <ChevronRight className="size-4 text-subtle" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {hasSamples ? (
        <section className="card flex flex-wrap items-center gap-3 p-5">
          <div className="min-w-0 flex-1">
            <h2 className="font-semibold">Đang có dữ liệu mẫu</h2>
            <p className="text-sm text-muted">Chỉ hiện ở bản xem trước, khách truy cập không bao giờ thấy.</p>
          </div>
          <ActionButton action={removeSamples.bind(null, site.id)} confirm="Xoá toàn bộ dữ liệu mẫu?" showMessage={false}>
            Xoá dữ liệu mẫu
          </ActionButton>
        </section>
      ) : null}
    </div>
  );
}
