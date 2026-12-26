/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { ArrowDown, ArrowUp, Check, ChevronDown, Loader2, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useState, useTransition, type ReactNode } from "react";
import { Icon } from "@/components/site/icon";
import type { SaveResult } from "@/lib/admin/normalize";
import { defaultsFor, type Field, type SelectField, type SimpleField } from "@/lib/admin/schema";
import { locales, type Locale } from "@/lib/i18n";
import { ICON_NAMES } from "@/lib/icons";
import { cn, slugify } from "@/lib/utils";
import { FileControl } from "./file-control";

type Obj = Record<string, any>;
type Errors = Record<string, string>;

export const LOCALE_NAMES: Record<Locale, string> = { vi: "Tiếng Việt", en: "English" };

interface Ctx {
  errors: Errors;
  siteId: string;
  /** Ngôn ngữ đang nhập */
  locale: Locale;
  bilingual: boolean;
  /** Tự sinh slug theo tiêu đề (chỉ khi tạo mới, tránh vô tình đổi URL của bài đã đăng) */
  autoSlug: boolean;
  slugBase?: string;
}

/* ============================ Form gốc ============================ */

export function DynamicForm({
  fields,
  initial,
  siteId,
  languages,
  onSubmit,
  isNew = false,
  returnTo,
  slugBase,
  actions,
}: {
  fields: Field[];
  initial: Obj;
  siteId: string;
  /** Các ngôn ngữ website đang bật */
  languages: Locale[];
  onSubmit: (value: Obj) => Promise<SaveResult>;
  isNew?: boolean;
  /** Sau khi tạo mới thì quay về đây */
  returnTo?: string;
  slugBase?: string;
  actions?: ReactNode;
}) {
  const router = useRouter();
  const [value, setValue] = useState<Obj>(initial);
  const [saved, setSaved] = useState(() => JSON.stringify(initial));
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [locale, setLocale] = useState<Locale>(languages[0]);
  const [pending, startTransition] = useTransition();

  const dirty = useMemo(() => JSON.stringify(value) !== saved, [value, saved]);
  const editing = languages.includes(locale) ? locale : languages[0];
  const hasTranslatable = fields.some((f) => f.type === "slug" || f.type === "list" || f.i18n);

  // Cảnh báo khi rời trang mà chưa lưu (đóng tab hoặc bấm link trong trang)
  useEffect(() => {
    if (!dirty) return;
    const onUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || link.target === "_blank") return;
      if (!window.confirm("Bạn có thay đổi chưa lưu. Vẫn rời trang?")) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", onUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [dirty]);

  const submit = () => {
    setStatus(null);
    startTransition(async () => {
      const result = await onSubmit(value);
      if (result.ok) {
        setErrors({});
        setStatus({ ok: true, message: result.message });
        // Dùng lại dữ liệu đã chuẩn hoá từ server (vd. slug tự sinh, link tự thêm https://)
        const merged = result.data ? { ...value, ...result.data } : value;
        setValue(merged);
        setSaved(JSON.stringify(merged));
        if (isNew && returnTo) router.push(returnTo);
        return;
      }
      setErrors(result.errors);
      setStatus({ ok: false, message: result.message });
      const first = Object.keys(result.errors)[0];
      if (!first) return;
      const parts = first.split(".");
      const tail = parts[parts.length - 1] as Locale;
      if (locales.includes(tail)) {
        if (languages.includes(tail)) setLocale(tail);
        parts.pop();
      }
      requestAnimationFrame(() => {
        const target = document.querySelector<HTMLElement>(`[data-field="${CSS.escape(parts.join("."))}"]`);
        target?.closest("details")?.setAttribute("open", "");
        target?.scrollIntoView({ block: "center", behavior: "smooth" });
      });
    });
  };

  const ctx: Ctx = { errors, siteId, locale: editing, bilingual: languages.length > 1, autoSlug: isNew, slugBase };
  const main = fields.filter((f) => !f.advanced);
  const advanced = fields.filter((f) => f.advanced);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      noValidate
    >
      {ctx.bilingual && hasTranslatable ? (
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <span className="text-sm text-muted">Đang nhập:</span>
          <div role="group" className="flex rounded-(--radius-btn) border border-border bg-surface p-0.5">
            {languages.map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={l === editing}
                onClick={() => setLocale(l)}
                className={cn("rounded-(--radius-btn) px-3 py-1.5 text-sm font-medium", l === editing ? "bg-accent text-accent-fg" : "text-muted")}
              >
                {LOCALE_NAMES[l]}
              </button>
            ))}
          </div>
          <span className="text-xs text-subtle">Ô để trống sẽ dùng bản ngôn ngữ còn lại.</span>
        </div>
      ) : null}

      <div className="card space-y-6 p-5 sm:p-6">
        <ObjectFields fields={main} allFields={fields} value={value} onChange={setValue} path="" ctx={ctx} />
        {advanced.length ? (
          <details className="group border-t border-border pt-4">
            <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold text-accent [&::-webkit-details-marker]:hidden">
              <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden="true" />
              Thêm tuỳ chọn ({advanced.length})
            </summary>
            <div className="mt-5 space-y-6">
              <ObjectFields fields={advanced} allFields={fields} value={value} onChange={setValue} path="" ctx={ctx} />
            </div>
          </details>
        ) : null}
      </div>

      {/* Chỉ dính đáy khi có việc cần lưu: trang có nhiều form sẽ không bị chồng thanh Lưu lên nhau. */}
      <div
        className={cn(
          "z-20 -mx-1 mt-4 flex flex-wrap items-center gap-3 border-t border-border bg-bg/95 px-1 py-3 backdrop-blur",
          (isNew || dirty || pending || status) && "sticky bottom-0",
        )}
      >
        <button type="submit" disabled={pending || (!dirty && !isNew)} className="btn btn-primary">
          {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Check className="size-4" aria-hidden="true" />}
          {pending ? "Đang lưu…" : isNew ? "Thêm" : "Lưu thay đổi"}
        </button>
        <p role="status" className={cn("min-w-0 flex-1 text-sm", status?.ok ? "text-success" : status ? "text-danger" : "text-subtle")}>
          {status?.message ?? (dirty ? "Có thay đổi chưa lưu" : "")}
        </p>
        {actions}
      </div>
    </form>
  );
}

/* ============================ Nhóm field ============================ */

function ObjectFields({
  fields,
  allFields = fields,
  value,
  onChange,
  path,
  ctx,
}: {
  fields: Field[];
  /** Toàn bộ field của object (kể cả phần "Thêm tuỳ chọn") để tự sinh slug */
  allFields?: Field[];
  value: Obj;
  onChange: (next: Obj) => void;
  path: string;
  ctx: Ctx;
}) {
  const change = (key: string, next: unknown) => {
    const updated: Obj = { ...value, [key]: next };
    if (ctx.autoSlug) {
      for (const f of allFields) {
        if (f.type !== "slug" || f.from !== key) continue;
        const slugs: Obj = { ...(value[f.key] ?? {}) };
        const before: Obj = value[key] ?? {};
        const after: Obj = (next as Obj) ?? {};
        for (const l of locales) {
          const current = slugs[l] ?? "";
          if (!current || current === slugify(before[l] ?? "")) slugs[l] = slugify(after[l] ?? "");
        }
        updated[f.key] = slugs;
      }
    }
    onChange(updated);
  };

  return (
    <>
      {fields.map((field) => (
        <FieldBlock
          key={field.key}
          field={field}
          value={value[field.key]}
          onChange={(next) => change(field.key, next)}
          path={path ? `${path}.${field.key}` : field.key}
          ctx={ctx}
        />
      ))}
    </>
  );
}

function Label({ field, htmlFor, ctx }: { field: Field; htmlFor?: string; ctx: Ctx }) {
  const translated = field.type === "slug" || (field.type !== "list" && field.i18n);
  return (
    <label htmlFor={htmlFor} className="mb-1.5 flex items-center gap-2 text-sm font-medium">
      <span>
        {field.label}
        {field.required ? <span className="text-danger"> *</span> : null}
      </span>
      {translated && ctx.bilingual ? (
        <span className="rounded bg-accent-soft px-1.5 py-0.5 text-[10px] font-bold uppercase text-accent">{ctx.locale}</span>
      ) : null}
    </label>
  );
}

const Help = ({ children }: { children?: string }) => (children ? <p className="mt-1.5 text-xs text-subtle">{children}</p> : null);

function FieldBlock({
  field,
  value,
  onChange,
  path,
  ctx,
}: {
  field: Field;
  value: any;
  onChange: (next: any) => void;
  path: string;
  ctx: Ctx;
}) {
  const id = useId();

  if (field.type === "boolean") {
    return (
      <div data-field={path}>
        <label className="flex cursor-pointer items-center gap-3">
          <input type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} className="size-5 shrink-0 accent-[var(--accent)]" />
          <span className="text-sm font-medium">{field.label}</span>
        </label>
        <Help>{field.help}</Help>
      </div>
    );
  }

  if (field.type === "list") {
    const items: Obj[] = Array.isArray(value) ? value : [];
    const move = (index: number, dir: -1 | 1) => {
      const copy = [...items];
      [copy[index], copy[index + dir]] = [copy[index + dir], copy[index]];
      onChange(copy);
    };
    return (
      <div data-field={path}>
        <p className="mb-1.5 text-sm font-medium">{field.label}</p>
        <div className="space-y-3">
          {items.map((item, index) => (
            <div key={index} className="rounded-xl border border-border bg-bg/60 p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold text-subtle">
                  {field.itemLabel} {index + 1}
                </span>
                <div className="flex gap-1">
                  <IconButton label="Lên" onClick={() => move(index, -1)} disabled={index === 0}>
                    <ArrowUp className="size-3.5" aria-hidden="true" />
                  </IconButton>
                  <IconButton label="Xuống" onClick={() => move(index, 1)} disabled={index === items.length - 1}>
                    <ArrowDown className="size-3.5" aria-hidden="true" />
                  </IconButton>
                  <IconButton label="Xoá" onClick={() => onChange(items.filter((_, i) => i !== index))} danger>
                    <Trash2 className="size-3.5" aria-hidden="true" />
                  </IconButton>
                </div>
              </div>
              <div className="space-y-4">
                <ObjectFields
                  fields={field.fields}
                  value={item}
                  onChange={(next) => onChange(items.map((it, i) => (i === index ? next : it)))}
                  path={`${path}.${index}`}
                  ctx={{ ...ctx, autoSlug: false }}
                />
              </div>
            </div>
          ))}
        </div>
        <button type="button" onClick={() => onChange([...items, defaultsFor(field.fields)])} className="btn btn-ghost btn-sm mt-3">
          <Plus className="size-4" aria-hidden="true" />
          Thêm {field.itemLabel.toLowerCase()}
        </button>
        {ctx.errors[path] ? <p className="mt-2 text-sm text-danger">{ctx.errors[path]}</p> : null}
        <Help>{field.help}</Help>
      </div>
    );
  }

  if (field.type === "slug" || field.i18n) {
    const v: Obj = value ?? {};
    const error = ctx.errors[`${path}.${ctx.locale}`];
    const inputId = `${id}-${ctx.locale}`;
    const set = (next: unknown) => onChange({ ...v, [ctx.locale]: next });
    return (
      <div data-field={path}>
        <Label field={field} htmlFor={inputId} ctx={ctx} />
        {field.type === "slug" ? (
          <SlugControl id={inputId} value={v[ctx.locale] ?? ""} onChange={set} invalid={Boolean(error)} prefix={`/${ctx.locale}/${ctx.slugBase ?? ""}/`} />
        ) : (
          // key theo ngôn ngữ để ô nhập không giữ lại nội dung của ngôn ngữ trước
          <Control key={ctx.locale} id={inputId} field={field} value={v[ctx.locale]} onChange={set} invalid={Boolean(error)} siteId={ctx.siteId} />
        )}
        {error ? <p className="mt-1 text-xs text-danger">{error}</p> : null}
        <Help>{field.help}</Help>
      </div>
    );
  }

  const error = ctx.errors[path];
  return (
    <div data-field={path}>
      <Label field={field} htmlFor={id} ctx={ctx} />
      <Control id={id} field={field} value={value} onChange={onChange} invalid={Boolean(error)} siteId={ctx.siteId} />
      {error ? <p className="mt-1 text-xs text-danger">{error}</p> : null}
      <Help>{field.help}</Help>
    </div>
  );
}

/* ============================ Control đơn ============================ */

function Control({
  id,
  field,
  value,
  onChange,
  invalid,
  siteId,
}: {
  id: string;
  field: SimpleField | SelectField;
  value: any;
  onChange: (next: any) => void;
  invalid: boolean;
  siteId: string;
}) {
  const common = { id, "aria-invalid": invalid || undefined, className: "input" } as const;

  switch (field.type) {
    case "textarea":
      return (
        <textarea {...common} rows={field.rows ?? 4} value={value ?? ""} placeholder={field.placeholder} onChange={(e) => onChange(e.target.value)} className="input resize-y" />
      );
    case "markdown":
      return (
        <textarea
          {...common}
          rows={field.rows ?? 8}
          value={value ?? ""}
          placeholder={field.placeholder}
          onChange={(e) => onChange(e.target.value)}
          className="input resize-y leading-relaxed"
        />
      );
    case "embed":
      return (
        <textarea
          {...common}
          rows={3}
          value={value ?? ""}
          placeholder={'<iframe src="https://www.google.com/maps/embed?…'}
          onChange={(e) => onChange(e.target.value)}
          className="input resize-y font-mono text-xs"
          spellCheck={false}
        />
      );
    case "select":
      return (
        <select {...common} value={value ?? ""} onChange={(e) => onChange(e.target.value)}>
          {field.options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      );
    case "tags":
      return <TagsControl {...common} value={Array.isArray(value) ? value : []} onChange={onChange} />;
    case "image":
    case "file":
      return <FileControl id={id} siteId={siteId} kind={field.type} value={value ?? ""} onChange={onChange} invalid={invalid} />;
    case "icon":
      return (
        <div id={id} role="radiogroup" className="flex max-h-40 flex-wrap gap-1.5 overflow-y-auto rounded-(--radius-input) border border-border p-2">
          {ICON_NAMES.map((name) => (
            <button
              key={name}
              type="button"
              role="radio"
              aria-checked={value === name}
              aria-label={name}
              title={name}
              onClick={() => onChange(name)}
              className={cn(
                "grid size-9 place-items-center rounded-lg border",
                value === name ? "border-accent bg-accent text-accent-fg" : "border-transparent text-muted hover:bg-accent-soft",
              )}
            >
              <Icon name={name} className="size-4" />
            </button>
          ))}
        </div>
      );
    case "boolean":
      return null;
    default:
      return (
        <input
          {...common}
          type={field.type === "date" ? "date" : field.type === "month" ? "month" : field.type === "email" ? "email" : "text"}
          inputMode={field.type === "url" ? "url" : undefined}
          value={value ?? ""}
          placeholder={field.placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      );
  }
}

function SlugControl({
  id,
  value,
  onChange,
  invalid,
  prefix,
}: {
  id: string;
  value: string;
  onChange: (next: string) => void;
  invalid: boolean;
  prefix: string;
}) {
  return (
    <div className={cn("input flex items-center overflow-hidden !p-0", invalid && "!border-danger")}>
      <span className="select-none whitespace-nowrap bg-accent-soft px-3 py-[0.65rem] font-mono text-xs text-subtle">{prefix}</span>
      <input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={(e) => onChange(slugify(e.target.value))}
        className="min-w-0 flex-1 bg-transparent px-3 py-2 font-mono text-sm outline-none"
        placeholder="tu-dong-tao-tu-tieu-de"
        spellCheck={false}
        autoCapitalize="off"
      />
    </div>
  );
}

function TagsControl({
  id,
  value,
  onChange,
  ...rest
}: {
  id: string;
  value: string[];
  onChange: (next: string[]) => void;
  className?: string;
  "aria-invalid"?: boolean;
}) {
  // Giữ chuỗi gõ dở trong state cục bộ để dấu phẩy/khoảng trắng không bị "nuốt" khi đang gõ.
  const [raw, setRaw] = useState(() => value.join(", "));
  return (
    <input
      id={id}
      {...rest}
      value={raw}
      placeholder="Ví dụ: Photoshop, Figma, AutoCAD"
      onChange={(e) => {
        setRaw(e.target.value);
        onChange(
          e.target.value
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
        );
      }}
      onBlur={() => setRaw(value.join(", "))}
    />
  );
}

function IconButton({
  children,
  label,
  onClick,
  disabled,
  danger,
}: {
  children: ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={cn(
        "grid size-8 place-items-center rounded-lg border border-border bg-surface text-muted transition-colors hover:text-fg disabled:opacity-30",
        danger && "hover:border-danger hover:text-danger",
      )}
    >
      {children}
    </button>
  );
}
