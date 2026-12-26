import type { Metadata } from "next";
import { PasswordForm } from "@/components/admin/password-form";
import { TopBar } from "@/components/admin/top-bar";
import { requireUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Tài khoản" };

export default async function AccountPage() {
  const user = await requireUser();
  return (
    <>
      <TopBar user={user} />
      <main className="mx-auto max-w-md space-y-5 px-4 py-8">
        <h1 className="text-2xl font-bold">Tài khoản</h1>
        <div className="card p-5 text-sm">
          <p className="font-semibold">{user.name}</p>
          <p className="text-muted">{user.email}</p>
        </div>
        <PasswordForm />
      </main>
    </>
  );
}
