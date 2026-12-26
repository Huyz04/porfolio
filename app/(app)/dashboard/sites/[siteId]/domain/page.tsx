import { BadgeCheck, Clock, RefreshCw, Trash2 } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { removeCustomDomain, verifyCustomDomain } from "@/app/(app)/dashboard/_actions/manage";
import { ActionButton } from "@/components/admin/action-button";
import { AddDomainForm, CopyButton, SubdomainForm } from "@/components/admin/domain-forms";
import { personalMode, rootDomain } from "@/lib/config";
import { dnsRecords, listDomains, MAX_DOMAINS_PER_SITE } from "@/lib/data/domains";
import { requireSite } from "@/lib/data/sites";

export const metadata: Metadata = { title: "Tên miền" };

export default async function DomainPage({ params }: PageProps<"/dashboard/sites/[siteId]/domain">) {
  const { siteId } = await params;
  const { site } = await requireSite(siteId);
  if (personalMode()) notFound();
  const domains = await listDomains(site.id);

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold">Tên miền</h1>

      <section className="card p-5">
        <h2 className="font-semibold">Địa chỉ mặc định</h2>
        <p className="mb-3 mt-1 text-sm text-muted">Đổi địa chỉ thì link cũ vẫn tự chuyển sang link mới.</p>
        <SubdomainForm siteId={site.id} current={site.subdomain} rootDomain={rootDomain()} />
      </section>

      <section className="card p-5">
        <h2 className="font-semibold">Tên miền riêng</h2>
        <p className="mb-3 mt-1 text-sm text-muted">Dùng tên miền bạn đã mua (ví dụ tencongty.vn). Chứng chỉ HTTPS được cấp tự động.</p>

        {domains.length ? (
          <ul className="mb-4 space-y-4">
            {domains.map((domain) => (
              <li key={domain.id} className="rounded-xl border border-border p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="min-w-0 flex-1 break-all font-semibold">{domain.hostname}</p>
                  {domain.verifiedAt ? (
                    <span className="chip !text-success">
                      <BadgeCheck className="size-3.5" aria-hidden="true" />
                      Đã xác minh
                    </span>
                  ) : (
                    <span className="chip !text-warning">
                      <Clock className="size-3.5" aria-hidden="true" />
                      Chờ DNS
                    </span>
                  )}
                </div>

                {!domain.verifiedAt ? (
                  <>
                    <p className="mt-3 text-sm text-muted">Vào trang quản lý tên miền (nơi bạn mua), thêm các bản ghi sau:</p>
                    <div className="mt-2 overflow-x-auto">
                      <table className="w-full min-w-md text-left text-sm">
                        <thead className="text-xs uppercase text-subtle">
                          <tr>
                            <th className="py-1.5 pr-3 font-semibold">Loại</th>
                            <th className="py-1.5 pr-3 font-semibold">Tên</th>
                            <th className="py-1.5 font-semibold">Giá trị</th>
                          </tr>
                        </thead>
                        <tbody>
                          {dnsRecords(domain).map((record) => (
                            <tr key={record.type} className="border-t border-border align-top">
                              <td className="py-2 pr-3 font-mono">{record.type}</td>
                              <td className="py-2 pr-3 font-mono">{record.name}</td>
                              <td className="py-2">
                                <span className="flex items-start gap-1">
                                  <code className="break-all font-mono text-xs">{record.value}</code>
                                  <CopyButton value={record.value} />
                                </span>
                                <span className="text-xs text-subtle">{record.note}</span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                ) : null}

                <div className="mt-3 flex flex-wrap gap-2">
                  {!domain.verifiedAt ? (
                    <ActionButton action={verifyCustomDomain.bind(null, site.id, domain.id)} className="btn btn-primary btn-sm">
                      <RefreshCw className="size-3.5" aria-hidden="true" />
                      Kiểm tra
                    </ActionButton>
                  ) : null}
                  <ActionButton action={removeCustomDomain.bind(null, site.id, domain.id)} confirm={`Gỡ ${domain.hostname}?`} showMessage={false}>
                    <Trash2 className="size-3.5" aria-hidden="true" />
                    Gỡ
                  </ActionButton>
                </div>
              </li>
            ))}
          </ul>
        ) : null}

        {domains.length < MAX_DOMAINS_PER_SITE ? <AddDomainForm siteId={site.id} /> : null}
      </section>
    </div>
  );
}
