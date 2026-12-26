/** Nhúng dữ liệu có cấu trúc JSON-LD. Ký tự "<" được escape để không thể thoát khỏi thẻ <script>. */
export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
