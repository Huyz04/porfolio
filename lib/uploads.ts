import path from "node:path";

export const DATA_DIR = path.resolve(/* turbopackIgnore: true */ process.env.DATA_DIR || "data");
export const UPLOAD_ROOT = path.join(DATA_DIR, "uploads");

export const MIME: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  avif: "image/avif",
  pdf: "application/pdf",
};

/** Tên file do hệ thống sinh ra -> không thể path traversal. */
export const FILE_RE = /^[a-f0-9-]{36}\.(png|jpg|gif|webp|avif|pdf)$/;

/** Nhận diện loại file bằng "magic bytes", không tin Content-Type hay đuôi file do client gửi. */
export function sniff(buf: Buffer): keyof typeof MIME | null {
  const starts = (...bytes: number[]) => bytes.every((b, i) => buf[i] === b);
  const ascii = (from: number, to: number) => buf.subarray(from, to).toString("ascii");
  if (starts(0x89, 0x50, 0x4e, 0x47)) return "png";
  if (starts(0xff, 0xd8, 0xff)) return "jpg";
  if (starts(0x47, 0x49, 0x46, 0x38)) return "gif";
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "webp";
  if (ascii(4, 8) === "ftyp" && /^avi[fs]$/.test(ascii(8, 12))) return "avif";
  if (ascii(0, 4) === "%PDF") return "pdf";
  return null;
}
