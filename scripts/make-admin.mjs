// Cấp quyền quản trị nền tảng cho một tài khoản đã đăng ký.
//   npm run make-admin -- email@cua-ban.com
//   npm run make-admin -- email@cua-ban.com --remove
//   Trên server: docker compose exec web node scripts/make-admin.mjs email@cua-ban.com
import pg from "pg";
import { dbConfig } from "./db-config.mjs";

const [email, flag] = process.argv.slice(2);
if (!email) {
  console.error("Cách dùng: node scripts/make-admin.mjs <email> [--remove]");
  process.exit(1);
}

const client = new pg.Client(dbConfig);
await client.connect();
try {
  const admin = flag !== "--remove";
  const result = await client.query("update users set is_admin = $1 where email = $2", [admin, email.trim().toLowerCase()]);
  if (!result.rowCount) {
    console.error(`Không tìm thấy tài khoản ${email}. Hãy đăng ký trên trang quản trị trước.`);
    process.exitCode = 1;
  } else {
    console.log(admin ? `Đã cấp quyền quản trị cho ${email}.` : `Đã gỡ quyền quản trị của ${email}.`);
  }
} finally {
  await client.end();
}
