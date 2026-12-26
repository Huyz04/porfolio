// Đổi email và mật khẩu của chủ website (chế độ cá nhân), dùng khi quên mật khẩu.
//   npm run set-owner -- email@cua-ban.com mat-khau-moi
//   Trên server: docker compose exec web node scripts/set-owner.mjs email@cua-ban.com mat-khau-moi
import { randomBytes, scryptSync } from "node:crypto";
import pg from "pg";
import { dbConfig } from "./db-config.mjs";

const [rawEmail, password] = process.argv.slice(2);
const email = rawEmail?.trim().toLowerCase();
if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !password || password.length < 8) {
  console.error("Cách dùng: node scripts/set-owner.mjs <email> <mật khẩu từ 8 ký tự>");
  process.exit(1);
}

// Cùng định dạng với lib/auth/password.ts
const salt = randomBytes(16);
const hash = `scrypt$${salt.toString("base64url")}$${scryptSync(password.normalize("NFKC"), salt, 64).toString("base64url")}`;

const client = new pg.Client(dbConfig);
await client.connect();
try {
  const { rows } = await client.query("select id from users order by created_at limit 1");
  if (!rows.length) {
    console.error("Chưa có tài khoản nào. Hãy mở trang quản trị để tạo.");
    process.exitCode = 1;
  } else {
    await client.query("update users set email = $1, password_hash = $2 where id = $3", [email, hash, rows[0].id]);
    await client.query("delete from sessions where user_id = $1", [rows[0].id]);
    console.log(`Đã đặt lại. Đăng nhập bằng ${email}.`);
  }
} finally {
  await client.end();
}
