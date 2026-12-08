import { Logo } from "/components/atoms/Logo.js";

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
      ${Logo({ sizeClass: "w-9 h-9", showWordmark: true, subtitle })}
      <span class="text-xs font-medium text-slate-400">${formatTodayShort()}</span>
    </header>
  `;
}
