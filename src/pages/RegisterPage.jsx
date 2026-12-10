import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../api/client";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify(form),
      });
      navigate("/login", {
        state: { message: "Registrasi berhasil. Silakan login." },
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="max-w-md mx-auto my-8 p-6 sm:p-8 bg-white border border-slate-200 rounded-xl shadow-xs">
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Daftar Akun Baru</h1>
        <p className="mt-1 text-sm text-slate-500">
          Buat akun anggota perpustakaan SiPustaka.
        </p>
      </div>

      {error && (
        <div className="p-3.5 mb-4 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg">
          <strong>Error:</strong> {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block mb-1.5 text-sm font-medium text-slate-700">
            Nama Lengkap
          </label>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Nashla Affini"
            className="w-full p-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
            required
          />
        </div>

        <div>
          <label className="block mb-1.5 text-sm font-medium text-slate-700">
            Alamat Email
          </label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="nama@email.com"
            className="w-full p-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
            required
          />
        </div>

        <div>
          <label className="block mb-1.5 text-sm font-medium text-slate-700">
            Kata Sandi (Min. 8 Karakter)
          </label>
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            minLength={8}
            placeholder="••••••••"
            className="w-full p-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
            required
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-primary-600 hover:bg-primary-700 text-white font-medium text-sm py-2.5 rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
        >
          {submitting ? "Mendaftarkan..." : "Daftar Sekarang"}
        </button>
      </form>

      <p className="mt-5 text-sm text-center text-slate-500">
        Sudah punya akun?{" "}
        <Link to="/login" className="text-primary-600 font-medium hover:underline">
          Login di sini
        </Link>
      </p>
    </section>
  );
}