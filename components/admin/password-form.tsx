"use client";

import { useActionState } from "react";
import { changePassword, type AuthState } from "@/app/(app)/dashboard/_actions/auth";

export function PasswordForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(changePassword, {});
  return (
    <form action={action} className="card space-y-4 p-5">
      <h2 className="font-semibold">Đổi mật khẩu</h2>
      <label className="block text-sm font-medium">
        Mật khẩu hiện tại
        <input name="current" type="password" autoComplete="current-password" className="input mt-1.5" required />
      </label>
      <label className="block text-sm font-medium">
        Mật khẩu mới
        <input name="password" type="password" autoComplete="new-password" className="input mt-1.5" required minLength={8} />
      </label>
      {state.error ? <p className="text-sm text-danger">{state.error}</p> : null}
      {state.ok ? <p className="text-sm text-success">{state.ok}</p> : null}
      <button type="submit" className="btn btn-primary btn-sm" disabled={pending}>
        Đổi mật khẩu
      </button>
    </form>
  );
}
