"use client";

import { Check, Loader2 } from "lucide-react";
import { useState, useTransition, type ReactNode } from "react";
import { saveTheme } from "@/app/(app)/dashboard/_actions/content";
import { COLOR_PRESETS, isHexColor } from "@/lib/theme";
import type { Theme } from "@/lib/types";
import { cn } from "@/lib/utils";

function Choice({ active, onClick, title, children }: { active: boolean; onClick: () => void; title: string; children?: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn("rounded-xl border-2 bg-surface p-3 text-left text-sm", active ? "border-accent" : "border-border hover:border-accent/50")}
    >
      {children}
      <span className="block font-medium">{title}</span>
    </button>
  );
}

const bar = "block rounded-sm bg-border";

function LayoutSketch({ kind }: { kind: Theme["hero"] }) {
  if (kind === "split") {
    return (
      <span className="mb-2 flex h-14 items-center gap-2 rounded-lg bg-bg p-2">
        <span className="flex-1 space-y-1">
          <span className={`${bar} h-2 w-full !bg-subtle`} />
          <span className={`${bar} h-1.5 w-3/4`} />
          <span className="block h-2 w-8 rounded-sm bg-accent" />
        </span>
        <span className={`${bar} h-10 w-9`} />
      </span>
    );
  }
  return (
    <span className={cn("mb-2 flex h-14 flex-col items-center justify-center gap-1 rounded-lg p-2", kind === "cover" ? "bg-subtle" : "bg-bg")}>
      <span className={cn(`${bar} h-2 w-3/4`, kind === "cover" ? "!bg-white" : "!bg-subtle")} />
      <span className={`${bar} h-1.5 w-1/2`} />
      <span className="block h-2 w-8 rounded-sm bg-accent" />
    </span>
  );
}

export function ThemeEditor({ siteId, initial }: { siteId: string; initial: Theme }) {
  const [theme, setTheme] = useState(initial);
  const [hex, setHex] = useState(initial.color);
  const [status, setStatus] = useState("");
  const [pending, startTransition] = useTransition();

  const change = (patch: Partial<Theme>) => {
    setTheme((t) => ({ ...t, ...patch }));
    if (patch.color) setHex(patch.color);
    setStatus("");
    startTransition(async () => setStatus((await saveTheme(siteId, patch)).message));
  };

  const legend = "mb-3 text-sm font-semibold";

  return (
    <div className="card space-y-8 p-5 sm:p-6">
      <fieldset>
        <legend className={legend}>Màu chủ đạo</legend>
        <div className="flex flex-wrap items-center gap-3">
          {COLOR_PRESETS.map((preset) => (
            <button
              key={preset.value}
              type="button"
              onClick={() => change({ color: preset.value })}
              aria-pressed={theme.color === preset.value}
              aria-label={preset.label}
              title={preset.label}
              className={cn("grid size-10 place-items-center rounded-full border-2 text-white", theme.color === preset.value ? "border-fg" : "border-transparent")}
              style={{ background: preset.value }}
            >
              {theme.color === preset.value ? <Check className="size-4" aria-hidden="true" /> : null}
            </button>
          ))}
        </div>
        <div className="mt-3 flex items-center gap-2">
          <input type="color" value={theme.color} onChange={(e) => setHex(e.target.value)} onBlur={(e) => e.target.value !== theme.color && change({ color: e.target.value })} aria-label="Chọn màu khác" className="h-10 w-12 cursor-pointer rounded-lg border border-border bg-surface p-1" />
          <input
            className="input !w-32 font-mono"
            value={hex}
            onChange={(e) => {
              setHex(e.target.value);
              if (isHexColor(e.target.value)) change({ color: e.target.value.toLowerCase() });
            }}
            aria-label="Mã màu thương hiệu"
            maxLength={7}
            spellCheck={false}
          />
          <span className="text-xs text-subtle">Màu logo của bạn</span>
        </div>
      </fieldset>

      <fieldset>
        <legend className={legend}>Bố cục đầu trang</legend>
        <div className="grid grid-cols-3 gap-3">
          {(
            [
              ["split", "Chữ + ảnh"],
              ["centered", "Canh giữa"],
              ["cover", "Ảnh nền"],
            ] as const
          ).map(([value, label]) => (
            <Choice key={value} title={label} active={theme.hero === value} onClick={() => change({ hero: value })}>
              <LayoutSketch kind={value} />
            </Choice>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className={legend}>Kiểu chữ</legend>
        <div className="grid grid-cols-3 gap-3">
          {(
            [
              ["modern", "Hiện đại", "var(--font-inter)"],
              ["friendly", "Thân thiện", "var(--font-friendly)"],
              ["classic", "Cổ điển", "var(--font-classic)"],
            ] as const
          ).map(([value, label, family]) => (
            <Choice key={value} title={label} active={theme.font === value} onClick={() => change({ font: value })}>
              <span className="mb-1 block text-2xl" style={{ fontFamily: family }}>
                Ăạữ
              </span>
            </Choice>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className={legend}>Bo góc</legend>
        <div className="grid grid-cols-3 gap-3">
          {(
            [
              ["sharp", "Vuông", "3px"],
              ["soft", "Mềm", "10px"],
              ["round", "Tròn", "999px"],
            ] as const
          ).map(([value, label, radius]) => (
            <Choice key={value} title={label} active={theme.corners === value} onClick={() => change({ corners: value })}>
              <span className="mb-2 block h-7 w-16 bg-accent" style={{ borderRadius: radius }} />
            </Choice>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className={legend}>Nền sáng / tối</legend>
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["auto", "Theo máy người xem"],
              ["light", "Luôn sáng"],
              ["dark", "Luôn tối"],
            ] as const
          ).map(([value, label]) => (
            <button key={value} type="button" aria-pressed={theme.mode === value} onClick={() => change({ mode: value })} className={cn("btn btn-sm", theme.mode === value ? "btn-primary" : "btn-ghost")}>
              {label}
            </button>
          ))}
        </div>
      </fieldset>

      <p role="status" className="flex min-h-5 items-center gap-2 text-sm text-success">
        {pending ? <Loader2 className="size-4 animate-spin text-subtle" aria-hidden="true" /> : null}
        {status}
      </p>
    </div>
  );
}
