# Portfolio cá nhân có trang quản trị

Website portfolio song ngữ Việt / Anh, render ở máy chủ để SEO tốt. Toàn bộ nội dung và giao diện chỉnh trong trang quản trị.

Mặc định chạy ở **chế độ cá nhân**: một chủ, một website tại domain chính. Đặt `MULTI_TENANT=1` để bật chế độ nhiều khách (hướng product sau này).

Công nghệ: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, PostgreSQL 17 + Drizzle, Caddy.

## Chạy ở máy dev

Cần Node.js (đã kiểm thử với bản 24) và Docker. **Không cần file `.env`.**

```bash
npm install
npm run db:up       # PostgreSQL trong Docker, cổng 5433
npm run dev
```

| Địa chỉ | Là gì |
|---|---|
| `http://localhost:3000` | Portfolio |
| `http://localhost:3000/admin` | Chuyển sang trang quản trị `http://app.localhost:3000` |

Lần đầu mở trang quản trị sẽ tạo tài khoản chủ; sau đó đăng ký bị khoá.

Quên mật khẩu hoặc muốn đổi email đăng nhập:

```bash
npm run set-owner -- email@cua-ban.com mat-khau-moi
```

Khi bật `MULTI_TENANT=1`: website của khách ở `<ten>.localhost:3000`, và `npm run make-admin -- email` cấp quyền quản trị nền tảng.

### Dùng PostgreSQL cài sẵn thay cho Docker

1. Sửa mật khẩu trong `db/init.sql` rồi chạy file đó bằng user `postgres`.
2. Thêm vào `.env` (đúng mật khẩu và cổng của bạn):

   ```
   POSTGRES_HOST=localhost
   POSTGRES_PORT=5432
   POSTGRES_DB=introduce
   POSTGRES_USER=introduce
   POSTGRES_PASSWORD=MAT_KHAU_DB
   ```
3. `npm run dev`. App tự tạo bảng khi khởi động (hoặc tự chạy `db/schema.sql` trước đó).

## Trang quản trị

| Trang quản trị | Dùng để |
|---|---|
| Tổng quan | Xuất bản, danh sách việc cần làm |
| Nội dung | Sửa đầu trang, bật/tắt và đổi thứ tự mục, thêm tối đa 5 mục tự do |
| Giao diện | Màu chủ đạo, bố cục đầu trang, kiểu chữ, bo góc, sáng/tối. Bấm là áp dụng |
| Tin nhắn | Hộp thư của form liên hệ |
| Tên miền | Chỉ ở chế độ nhiều khách: đổi địa chỉ, gắn tên miền riêng |
| Cài đặt | Ngôn ngữ, nút Gọi/Zalo, email nhận thông báo, SEO, ẩn hoặc xoá website |

- Chế độ nhiều khách có hai loại website: **cá nhân** (kèm trang CV in / lưu PDF) và **doanh nghiệp**.
- Website mới có sẵn **dữ liệu mẫu**, chỉ thấy ở bản xem trước, không bao giờ hiện cho khách truy cập.
- Mục chưa có nội dung tự ẩn khỏi trang và menu.
- Sửa nội dung của website đã xuất bản thì thay đổi hiện ngay.

## Kiến trúc

### Định tuyến theo tên miền (`proxy.ts`)

Bảng dưới là chế độ nhiều khách. Ở chế độ cá nhân, domain gốc và `www.` phục vụ thẳng portfolio.

| Host | Nội dung | Mã nguồn |
|---|---|---|
| `introduce.com`, `www.` | Trang giới thiệu nền tảng | `app/(marketing)` |
| `app.introduce.com` | Quản trị và xem trước | `app/(app)/dashboard`, `app/(preview)` |
| Còn lại | Website của khách | `app/(site)/sites/[host]` |

Cookie đăng nhập chỉ thuộc `app.`, website của khách không đọc được.

### Database (`lib/db/schema.ts`)

| Bảng | Chứa |
|---|---|
| `users`, `sessions` | Tài khoản và phiên đăng nhập |
| `sites` | Một dòng mỗi website; toàn bộ nội dung và giao diện là **một cột JSONB** `content` |
| `domains`, `subdomain_redirects` | Tên miền riêng, địa chỉ cũ |
| `assets` | File đã upload (để tính dung lượng) |
| `messages` | Tin nhắn từ form liên hệ |

Nhờ `content` là JSONB, thêm một ô nhập mới **không cần đổi database**. Khi sửa `schema.ts` thì chạy `npm run db:generate`; server tự áp dụng migration lúc khởi động.

### Thư mục

```
app/            các trang và API (upload, health, tls-ask, og, sitemap, robots)
components/     site/ (website của khách) · admin/ (trang quản trị)
lib/
  types.ts        kiểu dữ liệu của một website
  admin/schema.ts MÔ TẢ CÁC Ô NHẬP: nguồn duy nhất cho form và kiểm tra dữ liệu
  sections.ts     danh sách mục, thứ tự mặc định theo loại website
  presets.ts      nội dung mẫu khi tạo website
  dictionary.ts   chữ cố định trên website (vi / en)
  data/ auth/ db/
drizzle/        migration SQL
deploy/         Caddyfile và image Caddy
```

### Thêm một ô nhập mới

1. Thêm kiểu vào `lib/types.ts`.
2. Thêm một dòng vào `lib/admin/schema.ts`: form và kiểm tra phía server tự có. Đặt `advanced: true` để ô nằm trong "Thêm tuỳ chọn".
3. Hiển thị ở component tương ứng trong `components/site/`.

## Deploy: build ở máy, server chỉ pull (cách đang dùng)

Ở máy local:

```bash
docker build --platform linux/amd64 -t huyz04/portfolio:latest .
docker push huyz04/portfolio:latest
```

Chép `deploy/server/` (gồm `docker-compose.yml` và `.env`) lên server. Điền `TUNNEL_TOKEN` vào `.env`, rồi:

```bash
docker compose pull && docker compose up -d
```

Cloudflare Tunnel: thêm Public Hostname `huyth.id.vn`, `www.huyth.id.vn`, `app.huyth.id.vn`, cả ba trỏ tới `http://web:3000`.

Các cách dưới đây (build ngay trên VPS) là phương án khác, không cần cho cách trên.

## Đưa lên VPS

Cần: VPS Linux có Docker (kèm Compose), mở cổng 80 và 443, nên từ 2 GB RAM vì image được build ngay trên máy.

### 1. Cloudflare

- **DNS:** ba bản ghi A `@`, `www`, `app` trỏ về IP của VPS, bật **Proxied** (mây cam).
- **SSL/TLS → Overview:** chọn **Full (strict)**.
- **SSL/TLS → Origin Server → Create Certificate** cho `huyth.id.vn` và `*.huyth.id.vn`. Trên VPS, lưu hai đoạn nhận được vào `deploy/certs/origin.pem` và `deploy/certs/origin.key`.

### 2. Cấu hình và chạy

```bash
cp .env.example .env     # điền POSTGRES_PASSWORD (ROOT_DOMAIN đã là huyth.id.vn)
docker compose up -d --build
docker compose logs -f caddy web
```

VPS đã có nginx/Traefik hoặc Cloudflare Tunnel chiếm cổng 80/443: không dùng Caddy, chạy lệnh dưới rồi trỏ `huyth.id.vn`, `www`, `app` vào `http://127.0.0.1:3100`. Proxy phải giữ `Host` và đặt `X-Forwarded-Host`, `X-Forwarded-Proto`, `X-Forwarded-For`; nên chặn `/api/internal/`.

```bash
docker compose -f docker-compose.yml -f docker-compose.proxy.yml up -d --build
```

**Ngay sau khi chạy**, mở `https://huyth.id.vn/admin` để tạo tài khoản chủ (người đăng ký đầu tiên là chủ). Database production là database mới, trống; bảng được tạo tự động.

Cập nhật phiên bản mới: `git pull && docker compose up -d --build`.

### Chế độ nhiều khách (sau này)

Cần DNS **Cloudflare** (bản ghi A `@` và `*`, để **DNS only**), API Token quyền *Edit zone DNS*, thêm `SERVER_IP` và `CLOUDFLARE_API_TOKEN` vào `.env`, rồi:

```bash
docker compose -f docker-compose.yml -f docker-compose.multi.yml up -d --build
```

### Tên miền riêng của khách (chế độ nhiều khách)

1. Khách thêm tên miền ở trang **Tên miền**, hệ thống hiện hai bản ghi cần tạo:
   - TXT `_introduce`: chứng minh quyền sở hữu.
   - A `@` trỏ về IP máy chủ, hoặc CNAME trỏ về `cname.<domain>` nếu là tên miền con.
2. Khách bấm **Kiểm tra**.
3. Lần truy cập đầu tiên, Caddy hỏi `/api/internal/tls-ask` rồi mới xin chứng chỉ, nên người lạ không thể bắt máy chủ cấp chứng chỉ tuỳ tiện.

### Sao lưu và khôi phục

Dữ liệu nằm ở database và volume ảnh upload. Sao lưu **cả hai**, rồi chép ra ngoài VPS:

```bash
docker compose exec -T db sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" --clean --if-exists' | gzip > db-$(date +%F).sql.gz
docker compose exec -T web tar -C /data -czf - . > uploads-$(date +%F).tar.gz
```

Khôi phục (ghi đè dữ liệu hiện tại):

```bash
gunzip -c db-YYYY-MM-DD.sql.gz | docker compose exec -T db sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
docker compose exec -T web tar -C /data -xzf - < uploads-YYYY-MM-DD.tar.gz
```

Đừng xoá volume `caddy_data` (chứng chỉ SSL). Không chạy `docker compose down -v` trên máy thật vì lệnh này xoá toàn bộ dữ liệu.

## Biến môi trường

| Biến | Ý nghĩa | Mặc định |
|---|---|---|
| `ROOT_DOMAIN` | Domain gốc | `localhost:3000` |
| `POSTGRES_HOST`, `POSTGRES_PORT` | Máy chủ database (Compose tự đặt) | `localhost`, `5433` |
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | Tên database và tài khoản | `introduce` (production bắt buộc đặt mật khẩu) |
| `SERVER_IP` | IP hiện cho khách khi trỏ tên miền | |
| `DATA_DIR` | Thư mục ảnh upload | `./data` |
| `APP_NAME` | Tên thương hiệu (build lại sau khi đổi; ở dev dùng `NEXT_PUBLIC_APP_NAME`) | `Introduce` |
| `RESEND_API_KEY`, `MAIL_FROM` | Email báo có tin nhắn mới | tắt |
| `MAX_SITES_PER_USER`, `MAX_STORAGE_MB` | Giới hạn mỗi tài khoản / website | 3, 100 |

## Bảo mật

- Mật khẩu băm bằng scrypt; database chỉ lưu mã băm của phiên đăng nhập; phiên hết hạn sau 30 ngày.
- Mọi trang quản trị và server action tự kiểm tra quyền sở hữu website.
- Dữ liệu nhập được lọc theo schema, chặn link `javascript:`, chỉ cho nhúng bản đồ Google Maps.
- Upload kiểm tra nội dung file thật (ảnh hoặc PDF, tối đa 8 MB).
- Giới hạn tần suất cho đăng ký, đăng nhập, upload và form liên hệ.

## Chưa có

- Xác thực email và "quên mật khẩu" tự phục vụ (hiện quản trị nền tảng cấp lại mật khẩu).
- Gói trả phí, thanh toán.
- Tính năng AI tạo website (đang tạm hoãn).
- Chạy nhiều instance: bộ đếm giới hạn tần suất đang nằm trong bộ nhớ.

> Dự án dùng Next.js 16, nhiều API khác bản cũ. Đọc `AGENTS.md` và tài liệu trong `node_modules/next/dist/docs/` trước khi sửa phần liên quan tới framework.
