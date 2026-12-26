"use client";

import { Loader2 } from "lucide-react";
import { useState, useTransition, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type Result = { ok: boolean; message: string } | void;

/** Nút chạy một server action, có hỏi xác nhận và hiện kết quả. */
export function ActionButton({
  action,
  confirm,
  children,
  className = "btn btn-ghost btn-sm",
  label,
  disabled,
  showMessage = true,
}: {
  action: () => Promise<Result>;
  confirm?: string;
  children: ReactNode;
  className?: string;
  /** aria-label cho nút chỉ có icon */
  label?: string;
  disabled?: boolean;
  showMessage?: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<Result>(undefined);

  return (
    <>
      <button
        type="button"
        className={className}
        disabled={pending || disabled}
        aria-label={label}
        title={label}
        onClick={() => {
          if (confirm && !window.confirm(confirm)) return;
          startTransition(async () => setResult(await action()));
        }}
      >
        {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
        {children}
      </button>
      {showMessage && result ? (
        <p role="status" className={cn("w-full text-sm", result.ok ? "text-success" : "text-danger")}>
          {result.message}
        </p>
      ) : null}
    </>
  );
}
