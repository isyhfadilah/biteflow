export const API_BASE =
  window.APP_CONFIG && typeof window.APP_CONFIG.apiBaseUrl === "string"
    ? window.APP_CONFIG.apiBaseUrl
    : "http://localhost:5150";

const SESSION_KEY = "biteflow_staff_session";

export function getStaffSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.username || parsed.role !== "Karyawan") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function setStaffSession(user) {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

export function clearStaffSession() {
  sessionStorage.removeItem(SESSION_KEY);
}

export function requireStaffAuth() {
  const session = getStaffSession();
  if (!session) {
    window.location.replace("/Login");
    return null;
  }
  return session;
}

export const CURRENT_STAFF = {
  get userId() {
    return getStaffSession()?.userId ?? 0;
  },
  get username() {
    return getStaffSession()?.username ?? "karyawan";
  },
  get fullName() {
    return getStaffSession()?.fullName ?? "Karyawan BiteFlow";
  },
  get role() {
    return getStaffSession()?.role ?? "Karyawan";
  }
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
