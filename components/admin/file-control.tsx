"use client";

import { FileText, ImagePlus, Link2, Loader2, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

const MAX_SIDE = 2000;

/** Thu nhỏ ảnh lớn ngay trên máy khách: tải lên nhanh hơn, đỡ tốn dung lượng, ảnh chụp điện thoại không bị quá cỡ. */
async function shrink(file: File): Promise<File> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size < 600 * 1024) return file;
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.86));
    return blob && blob.size < file.size ? new File([blob], "anh.webp", { type: blob.type }) : file;
  } catch {
    return file;
  }
}

export function FileControl({
  id,
  siteId,
  kind,
  value,
  onChange,
  invalid,
}: {
  id: string;
  siteId: string;
  kind: "image" | "file";
  value: string;
  onChange: (next: string) => void;
  invalid: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [showLink, setShowLink] = useState(false);
  const [dragging, setDragging] = useState(false);
  const isImage = kind === "image" && Boolean(value);

  async function upload(file: File) {
    setBusy(true);
    setError("");
    try {
      const body = new FormData();
      body.append("siteId", siteId);
      body.append("file", await shrink(file));
      const response = await fetch("/api/upload", { method: "POST", body });
      const json = (await response.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!response.ok || !json.url) throw new Error(json.error ?? "Tải lên thất bại");
      onChange(json.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Tải lên thất bại");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div>
      <div
        className={cn(
          "flex flex-wrap items-center gap-3 rounded-(--radius-input) border border-dashed p-3",
          dragging ? "border-accent bg-accent-soft" : invalid ? "border-danger" : "border-border",
        )}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const file = e.dataTransfer.files?.[0];
          if (file) upload(file);
        }}
      >
        <span className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-lg border border-border bg-surface text-subtle">
          {isImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="size-full object-contain" />
          ) : value ? (
            <FileText className="size-6 text-success" aria-hidden="true" />
          ) : (
            <ImagePlus className="size-6" aria-hidden="true" />
          )}
        </span>
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept={kind === "image" ? "image/png,image/jpeg,image/webp,image/avif,image/gif" : "application/pdf"}
          className="sr-only"
          onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
        />
        <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => inputRef.current?.click()}>
          {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <ImagePlus className="size-4" aria-hidden="true" />}
          {busy ? "Đang tải…" : value ? "Đổi file" : kind === "image" ? "Chọn ảnh" : "Chọn file PDF"}
        </button>
        {value ? (
          <>
            {kind === "file" ? (
              <a href={value} target="_blank" rel="noopener noreferrer" className="text-sm text-accent hover:underline">
                Xem file
              </a>
            ) : null}
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => onChange("")}>
              <Trash2 className="size-4" aria-hidden="true" />
              Gỡ
            </button>
          </>
        ) : (
          <button type="button" className="inline-flex items-center gap-1 text-xs text-subtle hover:text-fg" onClick={() => setShowLink((v) => !v)}>
            <Link2 className="size-3.5" aria-hidden="true" />
            Dán link
          </button>
        )}
      </div>
      {showLink && !value.startsWith("/uploads/") ? (
        <input className="input mt-2" value={value} onChange={(e) => onChange(e.target.value)} placeholder="https://…" inputMode="url" />
      ) : null}
      {error ? <p className="mt-1 text-xs text-danger">{error}</p> : null}
    </div>
  );
}
