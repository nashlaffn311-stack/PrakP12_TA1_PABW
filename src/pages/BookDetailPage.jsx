import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

export default function BookDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loanSuccess, setLoanSuccess] = useState("");
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    async function loadBook() {
      try {
        const res = await apiRequest(`/books/${id}`);
        setBook(res?.data || res);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadBook();
  }, [id]);

  async function handleDelete() {
    if (!window.confirm("Yakin ingin menghapus buku ini?")) return;
    setError("");
    setProcessing(true);

    try {
      await apiRequest(`/books/${id}`, { method: "DELETE" });
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setProcessing(false);
    }
  }

  async function handleBorrow() {
    setError("");
    setLoanSuccess("");
    setProcessing(true);

    try {
      const today = new Date().toISOString().split("T")[0];
      await apiRequest("/loans", {
        method: "POST",
        body: JSON.stringify({
          book_id: Number(id),
          tanggal_pinjam: today,
        }),
      });
      setLoanSuccess("Buku berhasil dipinjam! Cek menu Peminjaman Saya.");
      setBook((prev) =>
        prev && typeof prev.stok === "number"
          ? { ...prev, stok: Math.max(0, prev.stok - 1) }
          : prev
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setProcessing(false);
    }
  }

  if (loading) {
    return <p className="text-center py-12 text-slate-500">Memuat detail buku...</p>;
  }

  if (!book) {
    return (
      <div className="max-w-xl mx-auto p-6 bg-white rounded-xl border border-slate-200 text-center">
        <p className="text-rose-600 mb-4">{error || "Buku tidak ditemukan"}</p>
        <Link to="/" className="text-primary-600 font-medium hover:underline">
          ← Kembali ke Katalog
        </Link>
      </div>
    );
  }

  const hasCover = Boolean(book.cover || book.cover_path || book.cover_url || book.sampul);
  // Menampilkan sampul dari endpoint GET /api/books/{id}/cover
  const coverSrc = `${API_URL}/books/${book.id}/cover?t=${book.updated_at || ""}`;

  return (
    <section className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-xs">
      <Link
        to="/"
        className="inline-block text-sm text-slate-500 hover:text-primary-600 mb-6"
      >
        ← Kembali ke Katalog Buku
      </Link>

      {error && (
        <div className="p-3.5 mb-5 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg">
          <strong>Error:</strong> {error}
        </div>
      )}

      {loanSuccess && (
        <div className="p-3.5 mb-5 text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg flex justify-between items-center">
          <span>{loanSuccess}</span>
          <Link to="/loans" className="font-semibold underline">
            Lihat Peminjaman
          </Link>
        </div>
      )}

      <div className="grid sm:grid-cols-3 gap-6">
        <div className="sm:col-span-1 bg-primary-50 rounded-lg border border-slate-200 flex items-center justify-center overflow-hidden min-h-60">
          {hasCover ? (
            <img
              src={coverSrc}
              alt={book.judul}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-xs text-slate-400">Tidak ada sampul</span>
          )}
        </div>

        <div className="sm:col-span-2 flex flex-col justify-between">
          <div>
            <span className="inline-block text-xs font-semibold text-primary-700 bg-primary-50 px-2.5 py-1 rounded mb-2">
              Stok Tersedia: {book.stok ?? 0}
            </span>
            <h1 className="text-2xl font-bold text-slate-800">{book.judul}</h1>
            <p className="text-sm text-slate-500 mt-1">
              Penulis: <strong className="text-slate-700">{book.penulis || "-"}</strong>
            </p>

            <dl className="mt-4 space-y-2 text-sm border-t border-slate-100 pt-4">
              <div className="flex justify-between">
                <dt className="text-slate-500">Penerbit</dt>
                <dd className="font-medium text-slate-800">{book.penerbit || "-"}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Tahun Terbit</dt>
                <dd className="font-medium text-slate-800">{book.tahun_terbit || "-"}</dd>
              </div>
            </dl>
          </div>

          {token && (
            <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap gap-3">
              <button
                onClick={handleBorrow}
                disabled={processing || (book.stok ?? 0) < 1}
                className="bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
              >
                {(book.stok ?? 0) < 1 ? "Stok Habis" : "Pinjam Buku Ini"}
              </button>

              <Link
                to={`/books/${id}/edit`}
                className="bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-medium px-4 py-2 rounded-lg transition-colors"
              >
                Ubah Buku
              </Link>

              <button
                onClick={handleDelete}
                disabled={processing}
                className="bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
              >
                Hapus
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}