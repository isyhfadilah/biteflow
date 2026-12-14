import { Logo } from "/components/atoms/Logo.js";
import { createConfirmModal } from "/components/organisms/ConfirmModal.js";
import { clearStaffSession, getStaffSession } from "/js/api.js?v=2";

function formatTodayShort() {
  return new Date().toLocaleDateString("id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short"
  });
}

let logoutModal = null;
function getLogoutModal() {
  if (!logoutModal) {
    const host = document.createElement("div");
    document.body.appendChild(host);
    logoutModal = createConfirmModal(host);
  }
  return logoutModal;
}

export function mountTopBar(targetEl, { subtitle }) {
  const staff = getStaffSession();

  targetEl.innerHTML = `
    <header class="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/70 px-4 py-2.5 flex items-center justify-between gap-2">
      ${Logo({ variant: "horizontal", size: "md", subtitle })}
      <div class="flex items-center gap-2 shrink-0">
        <span class="text-xs font-medium text-slate-400">${formatTodayShort()}</span>
        ${
          staff
            ? `<button id="topbar-logout-btn" type="button" title="Keluar (${staff.username})" aria-label="Keluar"
                       class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition">
                 <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                   <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                   <polyline points="16 17 21 12 16 7"/>
                   <line x1="21" x2="9" y1="12" y2="12"/>
                 </svg>
               </button>`
            : ""
        }
      </div>
    </header>
  `;

  const logoutBtn = targetEl.querySelector("#topbar-logout-btn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      getLogoutModal().open({
        title: "Keluar dari BiteFlow?",
        message: `Sesi aktif (${staff.fullName}) akan diakhiri dan kamu akan kembali ke halaman login.`,
        confirmLabel: "Ya, Keluar",
        onConfirm: () => {
          clearStaffSession();
          window.location.replace("/Login");
        }
      });
    });
  }
}
