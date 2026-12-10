import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

export default function BookFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    judul: "",
    penulis: "",
    penerbit: "",
    tahun_terbit: "",
    stok: 1,
  });
  const [coverFile, setCoverFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isEdit) return;

    async function loadBook() {
      try {
        const res = await apiRequest(`/books/${id}`);
        const book = res?.data || res;
        setForm({
          judul: book.judul || "",
          penulis: book.penulis || "",
          penerbit: book.penerbit || "",
          tahun_terbit: book.tahun_terbit || "",
          stok: book.stok ?? 1,
        });
        if (book.sampul || book.sampul_url || book.cover) {
          setPreviewUrl(`${API_URL}/books/${id}/cover`);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadBook();
  }, [id, isEdit]);

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function handleFileChange(e) {
    const selected = e.target.files?.[0] || null;
    setError("");

    if (!selected) {
      setCoverFile(null);
      return;
    }

    setCoverFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    const formData = new FormData();
    formData.append("judul", form.judul);
    formData.append("penulis", form.penulis);
    formData.append("penerbit", form.penerbit);
    formData.append("tahun_terbit", form.tahun_terbit);
    formData.append("stok", form.stok);

    if (coverFile) {
      formData.append("cover", coverFile);
    }

    if (isEdit) {
      formData.append("_method", "PATCH");
    }

    try {
      const res = await apiRequest(isEdit ? `/books/${id}` : "/books", {
        method: "POST",
        body: formData,
      });
      const savedBook = res?.data || res;
      navigate(`/books/${savedBook?.id ?? id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <p className="text-center py-12 text-slate-500">Memuat form buku...</p>;
  }

  return (
    <section className="max-w-xl mx-auto bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-xs">
      <Link
        to={isEdit ? `/books/${id}` : "/"}
        className="inline-block text-sm text-slate-500 hover:text-primary-600 mb-4"
      >
        ← Batal & Kembali
      </Link>

      <h1 className="text-2xl font-bold text-slate-800 mb-6">
        {isEdit ? "Ubah Data Buku" : "Tambah Buku Baru"}
      </h1>

      {error && (
        <div className="p-3.5 mb-5 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg">
          <strong>Error:</strong> {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block mb-1.5 text-sm font-medium text-slate-700">
            Judul Buku
          </label>
          <input
            type="text"
            name="judul"
            value={form.judul}
            onChange={handleChange}
            className="w-full p-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg"
            required
          />
        </div>

        <div>
          <label className="block mb-1.5 text-sm font-medium text-slate-700">
            Penulis
          </label>
          <input
            type="text"
            name="penulis"
            value={form.penulis}
            onChange={handleChange}
            className="w-full p-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg"
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-1">
            <label className="block mb-1.5 text-sm font-medium text-slate-700">
              Penerbit
            </label>
            <input
              type="text"
              name="penerbit"
              value={form.penerbit}
              onChange={handleChange}
              className="w-full p-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg"
              required
            />
          </div>

          <div>
            <label className="block mb-1.5 text-sm font-medium text-slate-700">
              Tahun Terbit
            </label>
            <input
              type="number"
              name="tahun_terbit"
              value={form.tahun_terbit}
              onChange={handleChange}
              placeholder="2025"
              className="w-full p-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg"
              required
            />
          </div>

          <div>
            <label className="block mb-1.5 text-sm font-medium text-slate-700">
              Stok
            </label>
            <input
              type="number"
              name="stok"
              min={0}
              value={form.stok}
              onChange={handleChange}
              className="w-full p-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg"
              required
            />
          </div>
        </div>

        <div>
          <label className="block mb-1.5 text-sm font-medium text-slate-700">
            Sampul Buku (JPG, JPEG, PNG — Maks. 2 MB)
          </label>
          <input
            type="file"
            name="cover"
            onChange={handleFileChange}
            className="w-full p-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
          />

          {previewUrl && (
            <div className="mt-3">
              <p className="text-xs text-slate-500 mb-1.5">Pratinjau Sampul:</p>
              <img
                src={previewUrl}
                alt="Pratinjau Sampul"
                className="h-44 rounded-lg border border-slate-200 object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-primary-600 hover:bg-primary-700 text-white font-medium text-sm py-2.5 rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
        >
          {submitting
            ? "Menyimpan..."
            : isEdit
            ? "Simpan Perubahan"
            : "Simpan Buku"}
        </button>
      </form>
    </section>
  );
}