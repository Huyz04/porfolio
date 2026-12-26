"use client";

import { ArrowLeft, ArrowRight, Building2, Check, Loader2, UserRound, X } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { checkSubdomain, createSite } from "@/app/(app)/dashboard/_actions/sites";
import { suggestSubdomain } from "@/lib/hostnames";
import { COLOR_PRESETS, DEFAULT_THEME } from "@/lib/theme";
import type { SiteKind, SiteLanguages } from "@/lib/types";
import { cn } from "@/lib/utils";

const KINDS = [
  { value: "personal" as const, icon: UserRound, title: "CV / Portfolio cá nhân", text: "Giới thiệu bản thân, kinh nghiệm, dự án. Gửi nhà tuyển dụng hoặc khách hàng." },
  { value: "business" as const, icon: Building2, title: "Giới thiệu doanh nghiệp", text: "Công ty, cửa hàng, dịch vụ: sản phẩm, dự án, đội ngũ, liên hệ." },
];

const LANGUAGES: { value: SiteLanguages; label: string }[] = [
  { value: "vi", label: "Tiếng Việt" },
  { value: "both", label: "Việt + Anh" },
  { value: "en", label: "English" },
];

type NameState = { state: "idle" | "checking" | "ok" | "bad"; message?: string };

/** `personal`: chế độ một chủ, bỏ bước chọn loại website và ô địa chỉ. */
export function Wizard({ rootDomain, personal: single }: { rootDomain: string; personal: boolean }) {
  const first = single ? 1 : 0;
  const [step, setStep] = useState(first);
  const [kind, setKind] = useState<SiteKind>("personal");
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState<string | null>(null); // null = còn theo gợi ý từ tên
  const [languages, setLanguages] = useState<SiteLanguages>("vi");
  const [color, setColor] = useState<string>(DEFAULT_THEME.color);
  const [check, setCheck] = useState<NameState & { for?: string }>({ state: "idle" });
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  const subdomain = address ?? suggestSubdomain(name);
  const personal = kind === "personal";
  const status: NameState = !subdomain ? { state: "idle" } : check.for === subdomain ? check : { state: "checking" };

  const ready = name.trim().length >= 2 && (single || status.state === "ok");

  useEffect(() => {
    if (single || step !== 1 || !subdomain) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      const result = await checkSubdomain(subdomain);
      if (!cancelled) setCheck(result.ok ? { state: "ok", for: subdomain } : { state: "bad", message: result.reason, for: subdomain });
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [single, subdomain, step]);

  const finish = () => {
    setError("");
    startTransition(async () => {
      const result = await createSite({ kind, name, role, phone, subdomain, languages, color });
      if (result?.error) setError(result.error);
    });
  };

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:py-12">
      <ol className="mb-8 flex items-center gap-2" aria-label="Các bước">
        {["Loại website", "Thông tin", "Phong cách"].slice(first).map((label, i) => (
          <li key={label} className="flex-1">
            <div className={cn("h-1.5 rounded-full", i + first <= step ? "bg-accent" : "bg-border")} />
            <p className={cn("mt-1.5 text-xs", i + first === step ? "font-semibold" : "text-subtle")}>{label}</p>
          </li>
        ))}
      </ol>

      {step === 0 ? (
        <section>
          <h1 className="text-2xl font-bold">Bạn muốn tạo website gì?</h1>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {KINDS.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => {
                  setKind(item.value);
                  setStep(1);
                }}
                className="card card-hover p-6 text-left"
              >
                <span className="grid size-12 place-items-center rounded-xl bg-accent-soft text-accent">
                  <item.icon className="size-6" aria-hidden="true" />
                </span>
                <span className="mt-4 block text-lg font-semibold">{item.title}</span>
                <span className="mt-1 block text-sm text-muted">{item.text}</span>
              </button>
            ))}
          </div>
        </section>
      ) : null}

      {step === 1 ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (ready) setStep(2);
          }}
        >
          <h1 className="text-2xl font-bold">{personal ? "Giới thiệu về bạn" : "Giới thiệu về doanh nghiệp"}</h1>
          <p className="mt-1 text-sm text-muted">Chỉ cần vài dòng, mọi thứ sửa lại được sau.</p>
          <div className="card mt-6 space-y-5 p-6">
            <div>
              <label htmlFor="w-name" className="mb-1.5 block text-sm font-medium">
                {personal ? "Họ tên" : "Tên công ty / thương hiệu"} <span className="text-danger">*</span>
              </label>
              <input id="w-name" className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} autoFocus required placeholder={personal ? "Nguyễn Văn An" : "Nội thất An Phát"} />
            </div>
            <div>
              <label htmlFor="w-role" className="mb-1.5 block text-sm font-medium">
                {personal ? "Nghề nghiệp" : "Lĩnh vực / khẩu hiệu"}
              </label>
              <input id="w-role" className="input" value={role} onChange={(e) => setRole(e.target.value)} maxLength={120} placeholder={personal ? "Nhà thiết kế đồ hoạ" : "Thiết kế và thi công nội thất"} />
            </div>
            <div>
              <label htmlFor="w-phone" className="mb-1.5 block text-sm font-medium">
                Số điện thoại / Zalo
              </label>
              <input id="w-phone" type="tel" className="input" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={30} placeholder="Không bắt buộc" />
            </div>
            <div hidden={single}>
              <label htmlFor="w-sub" className="mb-1.5 block text-sm font-medium">
                Địa chỉ website <span className="text-danger">*</span>
              </label>
              <div className="input flex items-center overflow-hidden !p-0">
                <input
                  id="w-sub"
                  className="min-w-0 flex-1 bg-transparent px-3 py-2.5 outline-none"
                  value={subdomain}
                  onChange={(e) => setAddress(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                  maxLength={32}
                  spellCheck={false}
                  autoCapitalize="off"
                  placeholder="tencuaban"
                />
                <span className="select-none whitespace-nowrap bg-accent-soft px-3 py-2.5 text-sm text-muted">.{rootDomain}</span>
              </div>
              <p role="status" className={cn("mt-1.5 flex min-h-5 items-center gap-1.5 text-xs", status.state === "ok" ? "text-success" : status.state === "bad" ? "text-danger" : "text-subtle")}>
                {status.state === "checking" ? <Loader2 className="size-3.5 animate-spin" aria-hidden="true" /> : null}
                {status.state === "ok" ? <Check className="size-3.5" aria-hidden="true" /> : null}
                {status.state === "bad" ? <X className="size-3.5" aria-hidden="true" /> : null}
                {status.state === "ok" ? "Địa chỉ dùng được" : status.state === "checking" ? "Đang kiểm tra…" : status.state === "bad" ? status.message : "Bạn có thể gắn tên miền riêng sau."}
              </p>
            </div>
          </div>
          <div className="mt-6 flex justify-between">
            {single ? (
              <span />
            ) : (
              <button type="button" className="btn btn-ghost" onClick={() => setStep(0)}>
                <ArrowLeft className="size-4" aria-hidden="true" />
                Quay lại
              </button>
            )}
            <button type="submit" className="btn btn-primary" disabled={!ready}>
              Tiếp tục
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        </form>
      ) : null}

      {step === 2 ? (
        <section>
          <h1 className="text-2xl font-bold">Chọn phong cách</h1>
          <div className="card mt-6 space-y-6 p-6">
            <fieldset>
              <legend className="mb-2 text-sm font-medium">Màu chủ đạo</legend>
              <div className="flex flex-wrap gap-3">
                {COLOR_PRESETS.map((preset) => (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => setColor(preset.value)}
                    aria-pressed={color === preset.value}
                    aria-label={preset.label}
                    title={preset.label}
                    className={cn("grid size-11 place-items-center rounded-full border-2 text-white", color === preset.value ? "border-fg" : "border-transparent")}
                    style={{ background: preset.value }}
                  >
                    {color === preset.value ? <Check className="size-5" aria-hidden="true" /> : null}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="mb-2 text-sm font-medium">Ngôn ngữ website</legend>
              <div className="flex flex-wrap gap-2">
                {LANGUAGES.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setLanguages(item.value)}
                    aria-pressed={languages === item.value}
                    className={cn("btn btn-sm", languages === item.value ? "btn-primary" : "btn-ghost")}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </fieldset>
          </div>
          {error ? (
            <p role="alert" className="mt-4 text-sm text-danger">
              {error}
            </p>
          ) : null}
          <div className="mt-6 flex justify-between">
            <button type="button" className="btn btn-ghost" onClick={() => setStep(1)} disabled={pending}>
              <ArrowLeft className="size-4" aria-hidden="true" />
              Quay lại
            </button>
            <button type="button" className="btn btn-primary" onClick={finish} disabled={pending}>
              {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Check className="size-4" aria-hidden="true" />}
              Tạo website
            </button>
          </div>
        </section>
      ) : null}
    </div>
  );
}
