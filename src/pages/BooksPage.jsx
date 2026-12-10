import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

export default function BooksPage() {
  const { token } = useAuth();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadBooks() {
      try {
        // Mengambil daftar buku secara publik
        const res = await apiRequest("/books");
        setBooks(Array.isArray(res) ? res : res?.data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadBooks();
  }, []);

  return (
    <section>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">
            Katalog Koleksi Buku
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Daftar koleksi buku perpustakaan SiPustaka.
          </p>
        </div>

        {token && (
          <Link
            to="/books/new"
            className="inline-flex items-center justify-center bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors"
          >
            + Tambah Buku Baru
          </Link>
        )}
      </div>

      {error && (
        <div className="p-4 mb-6 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg">
          <strong>Error:</strong> {error}
        </div>
      )}

      {loading ? (
        <p className="text-center py-12 text-slate-500">Memuat daftar buku...</p>
      ) : books.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-dashed border-slate-300">
          <p className="text-slate-600 font-medium">Belum ada buku tersedia.</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {books.map((book) => {
            const hasCover = Boolean(book.cover || book.cover_path || book.cover_url);
            const coverSrc = `${API_URL}/books/${book.id}/cover`;

            return (
              <article
                key={book.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div>
                  <div className="h-48 bg-primary-50 flex items-center justify-center overflow-hidden border-b border-slate-100">
                    {hasCover ? (
                      <img
                        src={coverSrc}
                        alt={book.title}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <span className="text-xs font-medium text-primary-600 bg-primary-100 px-3 py-1 rounded-full">
                        Tanpa Sampul
                      </span>
                    )}
                  </div>

                  <div className="p-5">
                    <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                      <span>{book.publisher || "Penerbit Umum"}</span>
                      <span className="font-semibold text-primary-700 bg-primary-50 px-2 py-0.5 rounded">
                        Stok: {book.stock ?? 0}
                      </span>
                    </div>

                    <h2 className="text-lg font-bold text-slate-800 line-clamp-1">
                      <Link
                        to={`/books/${book.id}`}
                        className="hover:text-primary-600 transition-colors"
                      >
                        {book.title}
                      </Link>
                    </h2>

                    <p className="text-sm text-slate-500 mt-1">
                      Penulis: {book.author || "-"} ({book.year || "-"})
                    </p>
                  </div>
                </div>

                <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex justify-between items-center">
                  <Link
                    to={`/books/${book.id}`}
                    className="text-sm font-medium text-primary-600 hover:underline"
                  >
                    Lihat Detail & Pinjam →
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}