import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { TopBar } from "@/components/admin/top-bar";
import { Wizard } from "@/components/admin/wizard";
import { requireUser } from "@/lib/auth/session";
import { LIMITS, personalMode, rootDomain } from "@/lib/config";
import { countSites } from "@/lib/data/sites";

export const metadata: Metadata = { title: "Tạo website" };

export default async function NewSitePage() {
  const user = await requireUser();
  const personal = personalMode();
  const owned = await countSites(user.id);
  if (personal && owned) redirect("/");
  const full = !user.isAdmin && owned >= LIMITS.sitesPerUser();
  return (
    <>
      <TopBar user={user} />
      <main>
        {full ? (
          <p className="mx-auto max-w-lg px-4 py-16 text-center text-muted">Mỗi tài khoản tạo tối đa {LIMITS.sitesPerUser()} website.</p>
        ) : (
          <Wizard rootDomain={rootDomain()} personal={personal} />
        )}
      </main>
    </>
  );
}
