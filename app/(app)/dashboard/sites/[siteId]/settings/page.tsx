import type { Metadata } from "next";
import { saveGroup } from "@/app/(app)/dashboard/_actions/content";
import { setPublished } from "@/app/(app)/dashboard/_actions/manage";
import { ActionButton } from "@/components/admin/action-button";
import { DeleteSiteForm } from "@/components/admin/domain-forms";
import { DynamicForm } from "@/components/admin/dynamic-form";
import { defaultsFor, groupConfig, type GroupKey } from "@/lib/admin/schema";
import { siteLocales } from "@/lib/content";
import { requireSite, type Site } from "@/lib/data/sites";

export const metadata: Metadata = { title: "Cài đặt" };

function SettingsForm({ site, group }: { site: Site; group: GroupKey }) {
  const config = groupConfig(group, site.kind);
  const settings = site.content.settings as unknown as Record<string, unknown>;
  const initial = defaultsFor(config.fields);
  for (const field of config.fields) if (settings[field.key] !== undefined) initial[field.key] = settings[field.key];
  return (
    <section>
      <h2 className="font-semibold">{config.label}</h2>
      <p className="mb-3 mt-1 text-sm text-muted">{config.description}</p>
      <DynamicForm
        // Đổi ngôn ngữ thì dựng lại form SEO để hiện đúng ô nhập
        key={`${group}-${site.content.settings.languages}`}
        fields={config.fields}
        initial={initial}
        siteId={site.id}
        languages={siteLocales(site.content.settings.languages)}
        onSubmit={saveGroup.bind(null, site.id, group)}
      />
    </section>
  );
}

export default async function SettingsPage({ params }: PageProps<"/dashboard/sites/[siteId]/settings">) {
  const { siteId } = await params;
  const { site } = await requireSite(siteId);

  return (
    <div className="space-y-8">
      <h1 className="text-xl font-bold">Cài đặt</h1>
      <SettingsForm site={site} group="general" />
      <SettingsForm site={site} group="seo" />

      {site.status === "published" ? (
        <section className="card flex flex-wrap items-center gap-3 p-5">
          <div className="min-w-0 flex-1">
            <h2 className="font-semibold">Tạm ẩn website</h2>
            <p className="text-sm text-muted">Người truy cập sẽ thấy trang “đang hoàn thiện”.</p>
          </div>
          <ActionButton action={setPublished.bind(null, site.id, false)} confirm="Ngừng hiển thị website công khai?" showMessage={false}>
            Chuyển về bản nháp
          </ActionButton>
        </section>
      ) : null}

      <section className="card border-danger/40 p-5">
        <h2 className="font-semibold text-danger">Xoá website</h2>
        <p className="mb-3 mt-1 text-sm text-muted">Xoá toàn bộ nội dung, ảnh và tin nhắn. Không khôi phục được.</p>
        <DeleteSiteForm siteId={site.id} subdomain={site.subdomain} />
      </section>
    </div>
  );
}
