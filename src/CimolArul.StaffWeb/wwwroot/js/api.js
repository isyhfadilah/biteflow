export const API_BASE =
  (window.APP_CONFIG && window.APP_CONFIG.apiBaseUrl) || "http://localhost:5150";

// Mode sementara tanpa login (nanti diambil dari session login di tahap akhir)
export const CURRENT_STAFF = {
  username: "karyawan",
  fullName: "Karyawan Cimol Aa Arul",
  role: "Karyawan"
};

export function formatRupiah(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(amount);
}

export function formatTime(iso) {
  return new Date(iso).toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit"
  });
}

export async function apiFetch(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options
  });

  if (!res.ok) {
    let message = `Gagal (${res.status})`;
    try {
      const err = await res.json();
      message = err.detail || err.title || message;
    } catch {}
    throw new Error(message);
  }

  return res.json();
}
