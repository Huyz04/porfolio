import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { eq, sum } from "drizzle-orm";
import { getUser } from "@/lib/auth/session";
import { LIMITS, rootHostname } from "@/lib/config";
import { getSiteById } from "@/lib/data/sites";
import { db } from "@/lib/db";
import { assets } from "@/lib/db/schema";
import { rateLimit } from "@/lib/rate-limit";
import { hostnameOf } from "@/lib/request";
import { MIME, sniff, UPLOAD_ROOT } from "@/lib/uploads";

const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(request: Request) {
  // Website của khách cùng "site" với app.<gốc> nên cookie SameSite=Lax chưa đủ: phải kiểm tra Origin.
  const host = request.headers.get("host");
  const origin = request.headers.get("origin");
  if (hostnameOf(host) !== `app.${rootHostname()}` || !origin || new URL(origin).host !== host) {
    return fail("Yêu cầu không hợp lệ", 403);
  }

  const user = await getUser();
  if (!user) return fail("Phiên đăng nhập đã hết, hãy đăng nhập lại", 401);
  if (!rateLimit(`upload:${user.id}`, 60, 10 * 60 * 1000)) return fail("Bạn tải lên quá nhanh, thử lại sau ít phút", 429);

  if (Number(request.headers.get("content-length") ?? 0) > LIMITS.uploadBytes + 100_000) {
    return fail("File tối đa 8 MB", 413);
  }
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  const site = await getSiteById(String(form?.get("siteId") ?? ""));
  if (!site || (site.ownerId !== user.id && !user.isAdmin)) return fail("Không tìm thấy website", 404);
  if (!(file instanceof File) || file.size === 0) return fail("Chưa chọn file", 400);
  if (file.size > LIMITS.uploadBytes) return fail("File tối đa 8 MB", 413);

  const buffer = Buffer.from(await file.arrayBuffer());
  const ext = sniff(buffer);
  if (!ext) return fail("Chỉ nhận ảnh (PNG, JPG, WEBP, GIF, AVIF) hoặc PDF", 415);

  const [used] = await db().select({ total: sum(assets.size) }).from(assets).where(eq(assets.siteId, site.id));
  if (Number(used?.total ?? 0) + buffer.length > LIMITS.storagePerSite()) {
    return fail("Website đã dùng hết dung lượng lưu trữ", 413);
  }

  const name = `${randomUUID()}.${ext}`;
  const dir = path.join(/* turbopackIgnore: true */ UPLOAD_ROOT, site.id);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(/* turbopackIgnore: true */ dir, name), buffer);
  await db().insert(assets).values({ siteId: site.id, filename: name, mime: MIME[ext], size: buffer.length });

  return Response.json({ url: `/uploads/${site.id}/${name}` });
}
