import { defineConfig } from "drizzle-kit";
import { dbConfig } from "./scripts/db-config.mjs";

// Sau khi sửa lib/db/schema.ts: npm run db:generate  (migration tự chạy khi server khởi động)
export default defineConfig({
  dialect: "postgresql",
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dbCredentials: { ...dbConfig, ssl: false },
});
