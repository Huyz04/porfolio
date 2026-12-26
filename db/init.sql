-- Tạo tài khoản và database trên PostgreSQL cài sẵn. Chạy MỘT lần, bằng user postgres.
-- Đổi MAT_KHAU_DB thành mật khẩu của bạn (nên chỉ dùng chữ và số).
--   psql:    "C:\Program Files\PostgreSQL\17\bin\psql.exe" -U postgres -h localhost -p 5432 -f db/init.sql
--   pgAdmin: chạy từng lệnh một (CREATE DATABASE không chạy được chung với lệnh khác).
CREATE ROLE introduce WITH LOGIN PASSWORD 'HuyPanadol12';
CREATE DATABASE introduce OWNER introduce ENCODING 'UTF8' TEMPLATE template0;
