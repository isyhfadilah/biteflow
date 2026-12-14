import { apiFetch, getStaffSession, setStaffSession } from "/js/api.js";

const SPLASH_KEY = "biteflow_splash_seen";

// Jika sudah login sebagai Karyawan, langsung arahkan ke beranda
if (getStaffSession()) {
  window.location.replace("/");
}

const splashEl = document.getElementById("splash-screen");
const formEl = document.getElementById("login-form");
const usernameEl = document.getElementById("login-username");
const passwordEl = document.getElementById("login-password");
const togglePwBtn = document.getElementById("toggle-password");
const eyeIconEl = document.getElementById("eye-icon");
const submitBtn = document.getElementById("login-submit");
const errorBoxEl = document.getElementById("login-error");
const errorTextEl = document.getElementById("login-error-text");

function initSplash() {
  if (!splashEl) return;

  // Tampilkan splash sekali per sesi browser agar tidak mengganggu saat pindah/logout
  if (sessionStorage.getItem(SPLASH_KEY)) {
    splashEl.remove();
    return;
  }

  sessionStorage.setItem(SPLASH_KEY, "1");
  setTimeout(() => {
    splashEl.classList.add("splash-hide");
    setTimeout(() => splashEl.remove(), 360);
  }, 1150);
}

function showError(message) {
  errorTextEl.textContent = message;
  errorBoxEl.classList.remove("hidden");
}

function clearError() {
  errorBoxEl.classList.add("hidden");
}

togglePwBtn.addEventListener("click", () => {
  const isPassword = passwordEl.type === "password";
  passwordEl.type = isPassword ? "text" : "password";
  togglePwBtn.setAttribute("aria-label", isPassword ? "Sembunyikan password" : "Tampilkan password");
  eyeIconEl.innerHTML = isPassword
    ? `<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/>`
    : `<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>`;
});

usernameEl.addEventListener("input", clearError);
passwordEl.addEventListener("input", clearError);

formEl.addEventListener("submit", async (e) => {
  e.preventDefault();
  clearError();

  const username = usernameEl.value.trim();
  const password = passwordEl.value;

  if (!username || !password) {
    showError("Username dan password wajib diisi.");
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "Memeriksa...";

  try {
    const user = await apiFetch("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password })
    });

    if (user.role !== "Karyawan") {
      showError(`Akun "${user.username}" berperan sebagai ${user.role}. Web ini khusus operasional Karyawan.`);
      return;
    }

    setStaffSession(user);
    window.location.replace("/");
  } catch (err) {
    showError(err.message || "Username atau password tidak sesuai.");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Masuk";
  }
});

initSplash();
