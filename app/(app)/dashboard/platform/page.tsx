import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { resetUserPassword, suspendSite } from "@/app/(app)/dashboard/_actions/manage";
import { ActionButton } from "@/components/admin/action-button";
import { TopBar } from "@/components/admin/top-bar";
import { requireUser } from "@/lib/auth/session";
import { personalMode, subdomainUrl } from "@/lib/config";
import { listAllSites } from "@/lib/data/sites";

export const metadata: Metadata = { title: "Quản trị nền tảng" };

export default async function PlatformPage() {
  const user = await requireUser();
  if (!user.isAdmin || personalMode()) notFound();
  const sites = await listAllSites();

  return (
    <>
      <TopBar user={user} />
      <main className="mx-auto max-w-4xl px-4 py-8">
        <h1 className="text-2xl font-bold">Quản trị nền tảng</h1>
        <p className="mt-1 text-sm text-muted">{sites.length} website. Tạm ngưng website vi phạm, cấp lại mật khẩu cho khách.</p>
        <ul className="card mt-5 divide-y divide-border">
          {sites.map((site) => (
            <li key={site.id} className="flex flex-wrap items-center gap-3 px-4 py-3 text-sm">
              <div className="min-w-0 flex-1">
                <a href={subdomainUrl(site.subdomain)} target="_blank" rel="noopener" className="block truncate font-semibold hover:text-accent">
                  {site.subdomain}
                </a>
                <p className="truncate text-xs text-subtle">
                  {site.ownerEmail} · {site.kind === "business" ? "Doanh nghiệp" : "Cá nhân"} · {site.createdAt.toLocaleDateString("vi-VN")}
                </p>
              </div>
              <span className={`chip ${site.suspended ? "!text-danger" : ""}`}>{site.suspended ? "Tạm ngưng" : site.status === "published" ? "Đang hiển thị" : "Nháp"}</span>
              <Link href={`/sites/${site.id}`} className="btn btn-ghost btn-sm">
                Mở
              </Link>
              <ActionButton
                action={suspendSite.bind(null, site.id, !site.suspended)}
                confirm={site.suspended ? `Mở lại ${site.subdomain}?` : `Tạm ngưng ${site.subdomain}?`}
                className={site.suspended ? "btn btn-ghost btn-sm" : "btn btn-danger btn-sm"}
                showMessage={false}
              >
                {site.suspended ? "Mở lại" : "Ngưng"}
              </ActionButton>
              {site.ownerId !== user.id ? (
                <ActionButton action={resetUserPassword.bind(null, site.ownerId)} confirm={`Cấp mật khẩu tạm cho ${site.ownerEmail}?`}>
                  Cấp lại mật khẩu
                </ActionButton>
              ) : null}
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}
