import { Mascot } from "/components/atoms/Mascot.js";

export function mountTopBar(targetEl, { subtitle, onRefresh }) {
  targetEl.innerHTML = `
    <header class="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/70 px-4 py-3 flex items-center justify-between">
      <div class="flex items-center gap-2.5">
        ${Mascot({ type: "ball", sizeClass: "w-8 h-8", sticker: true })}
        <div>
          <div class="font-display font-semibold text-slate-800 text-[15px] leading-tight">
            Cimol Aa Arul
          </div>
          <div class="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
            <span class="text-sky-600">${subtitle}</span>
            <span class="text-slate-300">•</span>
            <span>Kenyal · Gurih</span>
          </div>
        </div>
      </div>
      <button id="topbar-refresh-btn" title="Muat Ulang"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-100 text-xs font-medium transition active:scale-95">
        <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 12a9 9 0 1 1-2.64-6.36" /><path d="M21 3v6h-6" />
        </svg>
        <span>Segarkan</span>
      </button>
    </header>
  `;

  if (onRefresh) {
    targetEl.querySelector("#topbar-refresh-btn").addEventListener("click", onRefresh);
  }
}
