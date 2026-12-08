export function Logo({ sizeClass = "w-9 h-9", showWordmark = true, subtitle = "" }) {
  const icon = `<img src="/images/biteflow-logo.svg?v=2" alt="BiteFlow Logo" class="${sizeClass} shrink-0 select-none" />`;

  if (!showWordmark) return icon;

  return `
    <div class="flex items-center gap-2.5">
      ${icon}
      <div>
        <div class="font-semibold text-slate-900 text-sm leading-tight tracking-tight">
          Bite<span class="text-sky-600">Flow</span>
        </div>
        ${subtitle ? `<div class="text-[11px] font-medium text-slate-500">${subtitle}</div>` : ""}
      </div>
    </div>
  `;
}
