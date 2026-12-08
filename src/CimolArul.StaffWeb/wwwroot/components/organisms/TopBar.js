import { Mascot } from "/components/atoms/Mascot.js";

function formatTodayShort() {
  return new Date().toLocaleDateString("id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short"
  });
}

export function mountTopBar(targetEl, { subtitle }) {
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
      <span class="text-xs font-medium text-slate-400">${formatTodayShort()}</span>
    </header>
  `;
}
