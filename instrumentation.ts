/** Chạy một lần khi server khởi động: tự cập nhật cấu trúc database. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { runMigrations } = await import("./lib/db/migrate");
  try {
    await runMigrations();
  } catch (error) {
    console.error(
      "\n[db] Không kết nối/cập nhật được database. Ở máy dev hãy chạy: docker compose -f docker-compose.dev.yml up -d\n",
      error,
    );
    if (process.env.NODE_ENV === "production") throw error;
  }
}
