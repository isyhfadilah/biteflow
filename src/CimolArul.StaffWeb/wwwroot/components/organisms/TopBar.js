import { Logo } from "/components/atoms/Logo.js";
import { Button } from "/components/atoms/Button.js";
import { CimolMascot } from "/components/atoms/CimolMascots.js";
import { clearStaffSession, getStaffSession } from "/js/api.js?v=2";

function formatTodayShort() {
  return new Date().toLocaleDateString("id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short"
  });
}

function formatTodayLong() {
  return new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

let accountSheet = null;
function openAccountSheet(staff) {
  if (!accountSheet) {
    const host = document.createElement("div");
    host.innerHTML = `
      <div id="account-sheet-backdrop" class="hidden fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-3">
        <div class="bg-white rounded-2xl shadow-xl w-full max-w-sm p-5 border border-slate-200 space-y-4" style="animation: fadeSlideUp 0.18s ease-out;">
          <div class="flex items-center gap-3.5">
            <div id="account-sheet-avatar" class="w-12 h-12 rounded-2xl bg-gradient-to-b from-sky-50 to-sky-100/80 border border-sky-200/80 flex items-center justify-center shrink-0"></div>
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-1.5">
                <h3 id="account-sheet-name" class="text-sm font-semibold text-slate-900 truncate"></h3>
                <span id="account-sheet-role" class="badge badge-Menunggu shrink-0"></span>
              </div>
              <p id="account-sheet-username" class="text-xs text-slate-500 truncate mt-0.5"></p>
            </div>
          </div>

          <div class="rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5 flex items-center justify-between text-xs">
            <span class="text-slate-500">Shift Hari Ini</span>
            <span id="account-sheet-date" class="font-medium text-slate-700"></span>
          </div>

          <div class="flex gap-2 pt-1">
            ${Button({ id: "account-sheet-close", label: "Tutup", variant: "neutral", className: "flex-1 py-2.5 text-xs" })}
            ${Button({ id: "account-sheet-logout", label: "Keluar dari Akun", variant: "dangerSoft", className: "flex-1 py-2.5 text-xs" })}
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(host);

    const backdrop = host.querySelector("#account-sheet-backdrop");
    const close = () => backdrop.classList.add("hidden");

    host.querySelector("#account-sheet-close").addEventListener("click", close);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) close();
    });
    host.querySelector("#account-sheet-logout").addEventListener("click", () => {
      clearStaffSession();
      window.location.replace("/Login");
    });

    accountSheet = {
      open(s) {
        host.querySelector("#account-sheet-avatar").innerHTML = CimolMascot({
          variant: "cooking",
          sizeClass: "w-10 h-10"
        });
        host.querySelector("#account-sheet-name").textContent = s.fullName || s.username;
        host.querySelector("#account-sheet-role").textContent = s.role || "Karyawan";
        host.querySelector("#account-sheet-username").textContent = `@${s.username}`;
        host.querySelector("#account-sheet-date").textContent = formatTodayLong();
        backdrop.classList.remove("hidden");
      }
    };
  }

  accountSheet.open(staff);
}

export function mountTopBar(targetEl, { subtitle }) {
  const staff = getStaffSession();

  targetEl.innerHTML = `
    <header class="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/70 px-4 py-2.5 flex items-center justify-between gap-2">
      ${Logo({ variant: "horizontal", size: "md", subtitle })}
      <div class="flex items-center gap-2.5 shrink-0">
        <span class="text-xs font-medium text-slate-400">${formatTodayShort()}</span>
        ${
          staff
            ? `<button id="topbar-account-btn" type="button" title="Akun: ${staff.fullName}" aria-label="Menu Akun"
                       class="relative w-9 h-9 rounded-full bg-gradient-to-b from-sky-50 to-sky-100/80 border border-sky-200/90 shadow-sm flex items-center justify-center hover:border-sky-300 active:scale-95 transition">
                 ${CimolMascot({ variant: "cooking", sizeClass: "w-7 h-7" })}
                 <span class="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-white" aria-hidden="true"></span>
               </button>`
            : ""
        }
      </div>
    </header>
  `;

  const accountBtn = targetEl.querySelector("#topbar-account-btn");
  if (accountBtn && staff) {
    accountBtn.addEventListener("click", () => openAccountSheet(staff));
  }
}
