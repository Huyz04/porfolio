import { LogOut, ShieldCheck, UserRound } from "lucide-react";
import Link from "next/link";
import { logout } from "@/app/(app)/dashboard/_actions/auth";
import type { User } from "@/lib/auth/session";
import { APP_NAME, personalMode } from "@/lib/config";

export function TopBar({ user }: { user: User }) {
  const link = "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium text-muted hover:bg-accent-soft hover:text-fg";
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface">
      <div className="flex h-14 items-center justify-between gap-3 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-bold">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icon.svg" alt="" className="size-7" />
          {personalMode() ? "Quản trị portfolio" : APP_NAME}
        </Link>
        <nav className="flex items-center gap-1" aria-label="Tài khoản">
          {!personalMode() ? (
            <Link href="/" className={link}>
              Website của tôi
            </Link>
          ) : null}
          {user.isAdmin && !personalMode() ? (
            <Link href="/platform" className={link}>
              <ShieldCheck className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">Quản trị nền tảng</span>
            </Link>
          ) : null}
          <Link href="/account" className={link} title={user.email}>
            <UserRound className="size-4" aria-hidden="true" />
            <span className="hidden max-w-32 truncate sm:inline">{user.name}</span>
          </Link>
          <form action={logout}>
            <button type="submit" className={link} aria-label="Đăng xuất" title="Đăng xuất">
              <LogOut className="size-4" aria-hidden="true" />
            </button>
          </form>
        </nav>
      </div>
    </header>
  );
}
