import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool, type PoolConfig } from "pg";
import * as schema from "./schema";

/** Cấu hình từ .env. Ở máy dev, biến nào bỏ trống thì dùng giá trị của docker-compose.dev.yml. */
function connection(): PoolConfig {
  const env = process.env;
  if (env.NODE_ENV === "production" && !env.POSTGRES_PASSWORD) throw new Error("Thiếu biến môi trường POSTGRES_PASSWORD");
  return {
    host: env.POSTGRES_HOST || "localhost",
    port: Number(env.POSTGRES_PORT || 5433),
    database: env.POSTGRES_DB || "introduce",
    user: env.POSTGRES_USER || "introduce",
    password: env.POSTGRES_PASSWORD || "introduce",
  };
}

type Db = NodePgDatabase<typeof schema>;
const g = globalThis as unknown as { __db?: Db };

/** Tạo kết nối khi cần dùng lần đầu (không kết nối lúc build). */
export function db(): Db {
  return (g.__db ??= drizzle(new Pool({ ...connection(), max: 10 }), { schema }));
}
