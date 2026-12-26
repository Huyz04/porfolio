import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-[70vh] place-items-center px-5 text-center">
      <div>
        <h1 className="text-2xl font-bold">Không tìm thấy</h1>
        <p className="mt-2 text-muted">Trang này không tồn tại hoặc bạn không có quyền truy cập.</p>
        <Link href="/" className="btn btn-primary mt-5">
          Về trang quản trị
        </Link>
      </div>
    </main>
  );
}
