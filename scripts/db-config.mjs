// Cấu hình database cho các script dòng lệnh: đọc .env nếu có (trong container thì dùng env của Compose).
try {
  process.loadEnvFile();
} catch {
  // Không có file .env
}

const env = process.env;

export const dbConfig = {
  host: env.POSTGRES_HOST || "localhost",
  port: Number(env.POSTGRES_PORT || 5433),
  database: env.POSTGRES_DB || "introduce",
  user: env.POSTGRES_USER || "introduce",
  password: env.POSTGRES_PASSWORD || "introduce",
};
