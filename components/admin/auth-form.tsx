"use client";

import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useActionState } from "react";
import { login, register, type AuthState } from "@/app/(app)/dashboard/_actions/auth";

export function AuthForm({ mode, personal }: { mode: "login" | "register"; personal: boolean }) {
  const isRegister = mode === "register";
  const [state, action, pending] = useActionState<AuthState, FormData>(isRegister ? register : login, {});

  return (
    <main className="grid min-h-dvh place-items-center px-5 py-10">
      <div className="w-full max-w-sm">
        <h1 className="text-center text-2xl font-bold">{isRegister ? "Tạo tài khoản" : "Đăng nhập"}</h1>
        <p className="mt-2 text-center text-sm text-muted">
          {isRegister ? (personal ? "Đây là tài khoản chủ website, chỉ tạo một lần." : "Có website riêng chỉ sau vài phút.") : "Quản lý website của bạn."}
        </p>

        <form action={action} className="card mt-6 space-y-4 p-6">
          {isRegister ? (
            <div>
              <label htmlFor="name" className="mb-1.5 block text-sm font-medium">
                Tên của bạn
              </label>
              <input id="name" name="name" className="input" autoComplete="name" required maxLength={80} defaultValue={state.values?.name} />
            </div>
          ) : null}
          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-medium">
              Email
            </label>
            <input id="email" name="email" type="email" className="input" autoComplete="email" required defaultValue={state.values?.email} />
          </div>
          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-medium">
              Mật khẩu
            </label>
            <input
              id="password"
              name="password"
              type="password"
              className="input"
              autoComplete={isRegister ? "new-password" : "current-password"}
              required
              minLength={isRegister ? 8 : undefined}
            />
            {isRegister ? <p className="mt-1.5 text-xs text-subtle">Ít nhất 8 ký tự.</p> : null}
          </div>

          {state.error ? (
            <p role="alert" className="text-sm text-danger">
              {state.error}
            </p>
          ) : null}

          <button type="submit" className="btn btn-primary w-full" disabled={pending}>
            {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
            {isRegister ? "Đăng ký" : "Đăng nhập"}
          </button>
        </form>

        {!personal ? (
          <p className="mt-5 text-center text-sm text-muted">
            {isRegister ? "Đã có tài khoản? " : "Chưa có tài khoản? "}
            <Link href={isRegister ? "/login" : "/register"} className="font-semibold text-accent hover:underline">
              {isRegister ? "Đăng nhập" : "Đăng ký"}
            </Link>
          </p>
        ) : null}
        {!isRegister ? (
          <p className="mt-4 text-center text-xs text-subtle">{personal ? "Quên mật khẩu? Đặt lại bằng lệnh trên máy chủ (xem README)." : "Quên mật khẩu? Liên hệ quản trị để được cấp lại."}</p>
        ) : null}
      </div>
    </main>
  );
}
