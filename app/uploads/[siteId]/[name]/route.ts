import { promises as fs } from "node:fs";
import path from "node:path";
import { isUuid } from "@/lib/db/errors";
import { FILE_RE, MIME, UPLOAD_ROOT } from "@/lib/uploads";

export async function GET(_request: Request, { params }: RouteContext<"/uploads/[siteId]/[name]">) {
  const { siteId, name } = await params;
  const match = FILE_RE.exec(name);
  if (!isUuid(siteId) || !match) return new Response("Not found", { status: 404 });

  try {
    const file = await fs.readFile(path.join(/* turbopackIgnore: true */ UPLOAD_ROOT, siteId, name));
    return new Response(new Uint8Array(file), {
      headers: {
        "Content-Type": MIME[match[1]],
        "Content-Length": String(file.length),
        // Tên file không bao giờ dùng lại nên cache vĩnh viễn được.
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
