import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/admin/auth-form";
import { getUser } from "@/lib/auth/session";
import { personalMode } from "@/lib/config";
import { hasUsers } from "@/lib/data/users";

export const metadata: Metadata = { title: "Đăng ký" };

export default async function RegisterPage() {
  if (await getUser()) redirect("/");
  if (personalMode() && (await hasUsers())) redirect("/login");
  return <AuthForm mode="register" personal={personalMode()} />;
}
