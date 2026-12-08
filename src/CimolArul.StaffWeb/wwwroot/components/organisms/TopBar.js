import { Mascot } from "/components/atoms/Mascot.js";

export function mountTopBar(targetEl, { subtitle, onRefresh }) {
  targetEl.innerHTML = `
    <header class="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/70 px-4 py-2.5 flex items-center justify-between">
      <div class="flex items-center gap-2.5">
        <div class="w-9 h-9 rounded-full bg-sky-50 border border-sky-100 flex items-center justify-center shrink-0">
          ${Mascot({ type: "ball", sizeClass: "w-7 h-7" })}
        </div>
        <div>
          <div class="font-semibold text-slate-800 text-sm leading-tight">Cimol Aa Arul</div>
          <div class="text-[11px] font-medium text-slate-500">${subtitle}</div>
        </div>
      </div>
      <button id="topbar-refresh-btn" type="button" title="Muat ulang data" aria-label="Muat ulang data"
              class="w-9 h-9 rounded-xl bg-slate-50 hover:bg-sky-50 text-slate-500 hover:text-sky-600 border border-slate-200/70 flex items-center justify-center transition active:scale-95">
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 12a9 9 0 1 1-2.64-6.36" /><path d="M21 3v6h-6" />
        </svg>
      </button>
    </header>
  `;

  if (onRefresh) {
    targetEl.querySelector("#topbar-refresh-btn").addEventListener("click", onRefresh);
  }
}
