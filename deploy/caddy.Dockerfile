# Caddy kèm plugin Cloudflare DNS để xin chứng chỉ wildcard *.domain-của-bạn
FROM caddy:2-builder AS builder
RUN xcaddy build --with github.com/caddy-dns/cloudflare

FROM caddy:2
COPY --from=builder /usr/bin/caddy /usr/bin/caddy
