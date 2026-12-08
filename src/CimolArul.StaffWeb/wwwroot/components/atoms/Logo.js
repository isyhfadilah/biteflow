export const BRAND_LOGOS = {
  mark: "/images/brand/biteflow-mark.svg?v=7",
  markWhite: "/images/brand/biteflow-mark-white.svg?v=7",
  horizontal: "/images/brand/biteflow-horizontal.svg?v=7",
  stacked: "/images/brand/biteflow-stacked.svg?v=7",
  horizontalWhite: "/images/brand/biteflow-horizontal-white.svg?v=7"
};

/**
 * Reusable BiteFlow Logo Atom (1-Color Monoline 'b+f' Identity)
 * @param {"mark" | "horizontal" | "stacked" | "mono"} variant
 * @param {"sm" | "md" | "lg"} size
 * @param {string} subtitle - Opsional, dipakai pada variant "horizontal"
 */
export function Logo({ variant = "horizontal", size = "md", subtitle = "" } = {}) {
  if (variant === "mark") {
    const cls = size === "sm" ? "w-7 h-7" : size === "lg" ? "w-14 h-14" : "w-9 h-9";
    return `<img src="${BRAND_LOGOS.mark}" alt="BiteFlow" class="${cls} shrink-0 select-none" />`;
  }

  if (variant === "stacked") {
    const cls = size === "sm" ? "h-20" : size === "lg" ? "h-36" : "h-28";
    return `<img src="${BRAND_LOGOS.stacked}" alt="BiteFlow Operational POS" class="${cls} w-auto select-none" />`;
  }

  if (variant === "mono") {
    const cls = size === "sm" ? "h-7" : size === "lg" ? "h-11" : "h-9";
    return `<img src="${BRAND_LOGOS.horizontalWhite}" alt="BiteFlow" class="${cls} w-auto select-none" />`;
  }

  // Horizontal lockup: jika tanpa subtitle, langsung pakai SVG lengkap dengan tulisan
  if (!subtitle) {
    const cls = size === "sm" ? "h-7" : size === "lg" ? "h-11" : "h-9";
    return `<img src="${BRAND_LOGOS.horizontal}" alt="BiteFlow" class="${cls} w-auto select-none" />`;
  }

  const markCls = size === "sm" ? "w-7 h-7" : size === "lg" ? "w-11 h-11" : "w-9 h-9";
  const textCls = size === "sm" ? "text-sm" : size === "lg" ? "text-xl" : "text-[15px]";
  return `
    <div class="inline-flex items-center gap-2 select-none">
      <img src="${BRAND_LOGOS.mark}" alt="BiteFlow" class="${markCls} shrink-0" />
      <div>
        <div class="font-bold text-slate-900 ${textCls} leading-tight tracking-tight">
          Bite<span class="text-sky-600">Flow</span>
        </div>
        <div class="text-[11px] font-medium text-slate-500 leading-tight mt-0.5">${subtitle}</div>
      </div>
    </div>
  `;
}
