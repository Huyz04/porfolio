"use client";

import { Check, Copy, Loader2 } from "lucide-react";
import { useState, useTransition } from "react";
import { addCustomDomain, changeSubdomain, removeSite, type ActionResult } from "@/app/(app)/dashboard/_actions/manage";
import { cn } from "@/lib/utils";

const Message = ({ result }: { result: ActionResult | null }) =>
  result ? (
    <p role="status" className={cn("mt-2 text-sm", result.ok ? "text-success" : "text-danger")}>
      {result.message}
    </p>
  ) : null;

export function SubdomainForm({ siteId, current, rootDomain }: { siteId: string; current: string; rootDomain: string }) {
  const [value, setValue] = useState(current);
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, startTransition] = useTransition();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!window.confirm(`Đổi địa chỉ thành ${value}.${rootDomain}?`)) return;
        startTransition(async () => setResult(await changeSubdomain(siteId, value)));
      }}
    >
      <div className="flex flex-wrap gap-2">
        <div className="input flex min-w-0 flex-1 items-center overflow-hidden !p-0">
          <input
            className="min-w-0 flex-1 bg-transparent px-3 py-2.5 outline-none"
            value={value}
            onChange={(e) => setValue(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
            maxLength={32}
            spellCheck={false}
            autoCapitalize="off"
            aria-label="Địa chỉ website"
          />
          <span className="select-none whitespace-nowrap bg-accent-soft px-3 py-2.5 text-sm text-muted">.{rootDomain}</span>
        </div>
        <button type="submit" className="btn btn-ghost" disabled={pending || value === current}>
          {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
          Đổi
        </button>
      </div>
      <Message result={result} />
    </form>
  );
}

export function AddDomainForm({ siteId }: { siteId: string }) {
  const [value, setValue] = useState("");
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, startTransition] = useTransition();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        startTransition(async () => {
          const next = await addCustomDomain(siteId, value);
          setResult(next);
          if (next.ok) setValue("");
        });
      }}
    >
      <div className="flex flex-wrap gap-2">
        <input className="input !w-auto min-w-0 flex-1" value={value} onChange={(e) => setValue(e.target.value)} placeholder="tencongty.vn" aria-label="Tên miền riêng" spellCheck={false} autoCapitalize="off" />
        <button type="submit" className="btn btn-primary" disabled={pending || !value.trim()}>
          {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
          Thêm tên miền
        </button>
      </div>
      <Message result={result} />
    </form>
  );
}

export function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="grid size-7 shrink-0 place-items-center rounded-md text-muted hover:bg-accent-soft"
      aria-label="Sao chép"
      title="Sao chép"
      onClick={async () => {
        await navigator.clipboard?.writeText(value);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
    >
      {copied ? <Check className="size-3.5 text-success" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
    </button>
  );
}

export function DeleteSiteForm({ siteId, subdomain }: { siteId: string; subdomain: string }) {
  const [value, setValue] = useState("");
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, startTransition] = useTransition();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        startTransition(async () => {
          const next = await removeSite(siteId, value);
          if (next) setResult(next);
        });
      }}
    >
      <label htmlFor="delete-confirm" className="mb-1.5 block text-sm">
        Gõ <strong>{subdomain}</strong> để xác nhận
      </label>
      <div className="flex flex-wrap gap-2">
        <input id="delete-confirm" className="input !w-auto min-w-0 flex-1" value={value} onChange={(e) => setValue(e.target.value)} spellCheck={false} autoCapitalize="off" />
        <button type="submit" className="btn btn-danger" disabled={pending || value.trim().toLowerCase() !== subdomain}>
          Xoá vĩnh viễn
        </button>
      </div>
      <Message result={result} />
    </form>
  );
}
