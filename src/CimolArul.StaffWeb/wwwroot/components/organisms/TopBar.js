export function mountTopBar(targetEl, { subtitle, onRefresh }) {
  targetEl.innerHTML = `
    <header class="sticky top-0 z-30 bg-gradient-to-r from-sky-500 to-sky-600 text-white px-4 py-3.5 flex items-center justify-between shadow-sm">
      <div class="flex items-center gap-2.5">
        <div class="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center font-bold text-xs">CA</div>
        <div>
          <div class="font-bold text-sm leading-tight">Cimol Aa Arul</div>
          <div class="text-[11px] text-sky-100">${subtitle}</div>
        </div>
      </div>
      <button id="topbar-refresh-btn" class="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold transition">
        Muat Ulang
      </button>
    </header>
  `;

  if (onRefresh) {
    targetEl.querySelector("#topbar-refresh-btn").addEventListener("click", onRefresh);
  }
}
