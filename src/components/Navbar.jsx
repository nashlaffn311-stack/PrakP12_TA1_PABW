import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function Navbar() {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-xs">
      <nav className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap justify-between items-center gap-4">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary-600 text-white flex items-center justify-center font-bold">
              S
            </div>
            <span className="text-xl font-bold text-slate-800 tracking-tight">
              Si<span className="text-primary-600">Pustaka</span>
            </span>
          </Link>

          <div className="flex items-center gap-4 text-sm font-medium">
            <Link
              to="/"
              className="text-slate-600 hover:text-primary-600 transition-colors"
            >
              Katalog Buku
            </Link>
            {token && (
              <Link
                to="/loans"
                className="text-slate-600 hover:text-primary-600 transition-colors"
              >
                Peminjaman Saya
              </Link>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          {token ? (
            <>
              {user?.name && (
                <span className="hidden sm:inline-block text-sm text-slate-600">
                  Halo, <strong className="text-slate-800">{user.name}</strong>
                </span>
              )}
              <Link
                to="/books/new"
                className="bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium px-3.5 py-2 rounded-lg transition-colors"
              >
                + Tambah Buku
              </Link>
              <button
                onClick={handleLogout}
                className="text-sm font-medium text-rose-600 hover:bg-rose-50 px-3 py-2 rounded-lg transition-colors cursor-pointer"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm font-medium text-slate-700 hover:bg-slate-100 px-3.5 py-2 rounded-lg transition-colors"
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium px-3.5 py-2 rounded-lg transition-colors"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}