import { Logo } from "/components/atoms/Logo.js";
import { Button } from "/components/atoms/Button.js";
import { CimolMascot } from "/components/atoms/CimolMascots.js";
import { clearOwnerSession, getOwnerSession } from "/js/api.js?v=2";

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
function openAccountSheet(owner) {
  if (!accountSheet) {
    const host = document.createElement("div");
    host.innerHTML = `
      <div id="owner-sheet-backdrop" class="hidden fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-3">
        <div class="bg-white rounded-2xl shadow-xl w-full max-w-sm p-5 border border-slate-200 space-y-4" style="animation: fadeSlideUp 0.18s ease-out;">
          <div class="flex items-center gap-3.5">
            <div id="owner-sheet-avatar" class="w-12 h-12 rounded-2xl bg-gradient-to-b from-sky-50 to-sky-100/80 border border-sky-200/80 flex items-end justify-center overflow-hidden shrink-0"></div>
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-1.5">
                <h3 id="owner-sheet-name" class="text-sm font-semibold text-slate-900 truncate"></h3>
                <span id="owner-sheet-role" class="badge badge-Diproses shrink-0"></span>
              </div>
              <p id="owner-sheet-username" class="text-xs text-slate-500 truncate mt-0.5"></p>
            </div>
          </div>

          <div class="rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5 flex items-center justify-between text-xs">
            <span class="text-slate-500">Tanggal Hari Ini</span>
            <span id="owner-sheet-date" class="font-medium text-slate-700"></span>
          </div>

          <div class="flex gap-2 pt-1">
            ${Button({ id: "owner-sheet-close", label: "Tutup", variant: "neutral", className: "flex-1 py-2.5 text-xs" })}
            ${Button({ id: "owner-sheet-logout", label: "Keluar dari Akun", variant: "dangerSoft", className: "flex-1 py-2.5 text-xs" })}
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(host);

    const backdrop = host.querySelector("#owner-sheet-backdrop");
    const close = () => backdrop.classList.add("hidden");

    host.querySelector("#owner-sheet-close").addEventListener("click", close);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) close();
    });
    host.querySelector("#owner-sheet-logout").addEventListener("click", () => {
      clearOwnerSession();
      window.location.replace("/Login");
    });

    accountSheet = {
      open(o) {
        host.querySelector("#owner-sheet-avatar").innerHTML = CimolMascot({
          variant: "staff",
          sizeClass: "w-11 h-11"
        });
        host.querySelector("#owner-sheet-name").textContent = o.fullName || o.username;
        host.querySelector("#owner-sheet-role").textContent = o.role || "Owner";
        host.querySelector("#owner-sheet-username").textContent = `@${o.username}`;
        host.querySelector("#owner-sheet-date").textContent = formatTodayLong();
        backdrop.classList.remove("hidden");
      }
    };
  }

  accountSheet.open(owner);
}

export function mountTopBar(targetEl, { subtitle }) {
  const owner = getOwnerSession();

  targetEl.innerHTML = `
    <header class="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/70 px-4 py-2.5 flex items-center justify-between gap-2">
      ${Logo({ variant: "horizontal", size: "md", subtitle })}
      <div class="flex items-center gap-2.5 shrink-0">
        <span class="text-xs font-medium text-slate-400">${formatTodayShort()}</span>
        ${
          owner
            ? `<button id="topbar-owner-btn" type="button" title="Akun: ${owner.fullName}" aria-label="Menu Akun Owner"
                       class="w-9 h-9 rounded-full bg-gradient-to-b from-sky-50 to-sky-100/80 border border-sky-200/90 shadow-sm flex items-end justify-center overflow-hidden hover:border-sky-300 active:scale-95 transition">
                 ${CimolMascot({ variant: "staff", sizeClass: "w-8 h-8" })}
               </button>`
            : ""
        }
      </div>
    </header>
  `;

  const btn = targetEl.querySelector("#topbar-owner-btn");
  if (btn && owner) {
    btn.addEventListener("click", () => openAccountSheet(owner));
  }
}
