const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem("access_token");
  const isFormData = options.body instanceof FormData;

  const headers = {
    Accept: "application/json",
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error(
      "Tidak dapat terhubung ke server. Pastikan backend Laravel (php artisan serve) sedang berjalan."
    );
  }
  // Handle response kosong (misal 204 No Content)
  if (response.status === 204) return null;

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401 && token) {
      localStorage.removeItem("access_token");
      localStorage.removeItem("user");
      window.dispatchEvent(new Event("auth:expired"));
    }
    // Gabungkan pesan validasi 422 dari Form Request Laravel
    const validationMessage = data?.errors
      ? Object.values(data.errors).flat().join(" ")
      : "";

    const message =
      validationMessage ||
      data?.message ||
      `Request gagal dengan status ${response.status}`;

    const error = new Error(message);
    error.status = response.status;
    error.errors = data?.errors || null;
    throw error;
  }
  return data;
}
