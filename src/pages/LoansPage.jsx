import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";

export default function LoansPage() {
  const [loans, setLoans] = useState([]);
  const [books, setBooks] = useState([]);
  const [selectedBookId, setSelectedBookId] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadData() {
    try {
      const [loansRes, booksRes] = await Promise.all([
        apiRequest("/loans"),
        apiRequest("/books"),
      ]);
      setLoans(Array.isArray(loansRes) ? loansRes : loansRes?.data || []);
      setBooks(Array.isArray(booksRes) ? booksRes : booksRes?.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleBorrow(e) {
    e.preventDefault();
    if (!selectedBookId) return;

    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      const today = new Date().toISOString().split("T")[0];
      // Meminjam buku (POST /api/loans)
      await apiRequest("/loans", {
        method: "POST",
        body: JSON.stringify({
          book_id: Number(selectedBookId),
          tanggal_pinjam: today,
        }),
      });
      setSelectedBookId("");
      setSuccess("Peminjaman buku berhasil dicatat.");
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReturn(loanId) {
    setError("");
    setSuccess("");
    try {
      const today = new Date().toISOString().split("T")[0];
      // Mengubah status menjadi Dikembalikan (PATCH /api/loans/{id})
      await apiRequest(`/loans/${loanId}`, {
        method: "PATCH",
        body: JSON.stringify({
          status: "Dikembalikan",
          tanggal_kembali: today,
        }),
      });
      setSuccess("Status peminjaman diubah menjadi Dikembalikan.");
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(loanId) {
    if (!window.confirm("Hapus riwayat peminjaman ini?")) return;
    setError("");
    setSuccess("");
    try {
        // Menghapus riwayat peminjaman (DELETE /api/loans/{id})
        await apiRequest(`/loans/${loanId}`, { method: "DELETE" });
        setSuccess("Data peminjaman berhasil dihapus.");
        setLoans((prev) => prev.filter((item) => item.id !== loanId));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">
          Peminjaman Saya
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Kelola peminjaman buku dan status pengembalian Anda.
        </p>
      </div>

      {error && (
        <div className="p-3.5 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg">
          <strong>Error:</strong> {error}
        </div>
      )}

      {success && (
        <div className="p-3.5 text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg">
          {success}
        </div>
      )}

      {/* Form Pinjam Buku */}
      <form
        onSubmit={handleBorrow}
        className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row gap-3 items-end"
      >
        <div className="flex-1 w-full">
          <label className="block mb-1.5 text-sm font-medium text-slate-700">
            Pilih Buku untuk Dipinjam
          </label>
          <select
            value={selectedBookId}
            onChange={(e) => setSelectedBookId(e.target.value)}
            className="w-full p-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg"
            required
          >
            <option value="">-- Pilih Buku --</option>
            {books.map((book) => (
              <option key={book.id} value={book.id}>
                {book.judul} (Stok: {book.stok ?? 0})
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full sm:w-auto bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium px-5 py-2.5 rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
        >
          {submitting ? "Memproses..." : "Pinjam Buku"}
        </button>
      </form>

      {/* Tabel Daftar Peminjaman */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-x-auto">
        {loading ? (
          <p className="p-8 text-center text-slate-500">Memuat data peminjaman...</p>
        ) : loans.length === 0 ? (
          <p className="p-8 text-center text-slate-500">
            Belum ada data peminjaman.
          </p>
        ) : (
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-xs">
              <tr>
                <th className="px-5 py-3.5">ID</th>
                <th className="px-5 py-3.5">Judul Buku</th>
                <th className="px-5 py-3.5">Tgl Pinjam</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loans.map((loan) => {
                const isReturned = loan.status === "Dikembalikan";
                return (
                  <tr key={loan.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-medium text-slate-700">
                      #{loan.id}
                    </td>
                    <td className="px-5 py-3.5 font-medium text-slate-800">
                      {loan.book?.judul || `Buku #${loan.book_id}`}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">
                      {loan.tanggal_pinjam || "-"}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          isReturned
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {loan.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-2">
                      {!isReturned && (
                        <button
                          onClick={() => handleReturn(loan.id)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                        >
                          Kembalikan
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(loan.id)}
                        className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-medium px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}