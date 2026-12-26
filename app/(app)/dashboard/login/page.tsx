import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/admin/auth-form";
import { getUser } from "@/lib/auth/session";
import { personalMode } from "@/lib/config";
import { hasUsers } from "@/lib/data/users";

export const metadata: Metadata = { title: "Đăng nhập" };

export default async function LoginPage() {
  if (await getUser()) redirect("/");
  // Lần đầu cài đặt: chưa có tài khoản nào thì tạo tài khoản chủ trước.
  if (personalMode() && !(await hasUsers())) redirect("/register");
  return <AuthForm mode="login" personal={personalMode()} />;
}
