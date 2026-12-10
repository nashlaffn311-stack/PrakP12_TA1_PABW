import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <section className="max-w-lg mx-auto my-12 p-8 bg-white rounded-xl border border-slate-200 text-center shadow-xs">
      <h1 className="text-6xl font-extrabold text-primary-600 mb-3">404</h1>
      <h2 className="text-xl font-bold text-slate-800 mb-2">
        Halaman Tidak Ditemukan
      </h2>
      <p className="text-sm text-slate-500 mb-6">
        Alamat halaman yang Anda tuju tidak tersedia.
      </p>
      <Link
        to="/"
        className="inline-block bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium px-5 py-2.5 rounded-lg"
      >
        Kembali ke Katalog Buku
      </Link>
    </section>
  );
}