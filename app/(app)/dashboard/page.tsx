import { Building2, ExternalLink, Plus, SquarePen, UserRound } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { TopBar } from "@/components/admin/top-bar";
import { requireUser } from "@/lib/auth/session";
import { LIMITS, personalMode } from "@/lib/config";
import { listSites, primaryUrl } from "@/lib/data/sites";

export default async function SitesPage() {
  const user = await requireUser();
  const sites = await listSites(user.id);
  // Chế độ cá nhân chỉ có một website: vào thẳng, không cần danh sách.
  if (personalMode() && sites[0]) redirect(`/sites/${sites[0].id}`);
  // Chưa có website nào thì vào thẳng bước tạo, khỏi qua trang trống.
  if (!sites.length && (personalMode() || !user.isAdmin)) redirect("/new");

  const cards = await Promise.all(sites.map(async (site) => ({ site, url: await primaryUrl(site) })));
  const canCreate = user.isAdmin || sites.length < LIMITS.sitesPerUser();

  return (
    <>
      <TopBar user={user} />
      <main className="mx-auto max-w-3xl px-4 py-8">
        <div className="mb-5 flex items-center justify-between gap-3">
          <h1 className="text-2xl font-bold">Website của tôi</h1>
          {canCreate ? (
            <Link href="/new" className="btn btn-primary btn-sm">
              <Plus className="size-4" aria-hidden="true" />
              Tạo website
            </Link>
          ) : null}
        </div>
        {cards.length ? (
          <ul className="space-y-3">
            {cards.map(({ site, url }) => {
              const Icon = site.kind === "business" ? Building2 : UserRound;
              return (
                <li key={site.id} className="card flex flex-wrap items-center gap-4 p-4">
                  <span className="grid size-11 place-items-center rounded-xl bg-accent-soft text-accent">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{site.content.profile.name}</p>
                    <p className="truncate text-sm text-subtle">{url.replace(/^https?:\/\//, "")}</p>
                  </div>
                  <span className={`chip ${site.suspended ? "!text-danger" : site.status === "published" ? "!text-success" : "!text-warning"}`}>
                    {site.suspended ? "Tạm ngưng" : site.status === "published" ? "Đang hiển thị" : "Bản nháp"}
                  </span>
                  {site.status === "published" && !site.suspended ? (
                    <a href={url} target="_blank" rel="noopener" className="btn btn-ghost btn-sm">
                      <ExternalLink className="size-3.5" aria-hidden="true" />
                      Xem
                    </a>
                  ) : null}
                  <Link href={`/sites/${site.id}`} className="btn btn-ghost btn-sm">
                    <SquarePen className="size-3.5" aria-hidden="true" />
                    Quản lý
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="card p-8 text-center text-muted">Chưa có website nào.</p>
        )}
      </main>
    </>
  );
}
