export const BRAND_LOGOS = {
  mark: "/images/brand/biteflow-mark.svg?v=3",
  horizontal: "/images/brand/biteflow-horizontal.svg?v=3",
  stacked: "/images/brand/biteflow-stacked.svg?v=3",
  monoWhite: "/images/brand/biteflow-mono-white.svg?v=3"
};

/**
 * Reusable BiteFlow Logo Atom
 * @param {"mark" | "horizontal" | "stacked" | "mono"} variant
 * @param {"sm" | "md" | "lg"} size
 * @param {string} subtitle - Opsional, dipakai pada variant "horizontal"
 */
export function Logo({ variant = "horizontal", size = "md", subtitle = "" } = {}) {
  if (variant === "mark") {
    const dims = size === "sm" ? "w-7 h-7" : size === "lg" ? "w-14 h-14" : "w-9 h-9";
    return `<img src="${BRAND_LOGOS.mark}" alt="BiteFlow" class="${dims} shrink-0 select-none" />`;
  }

  if (variant === "stacked") {
    const dims = size === "sm" ? "h-20" : size === "lg" ? "h-36" : "h-28";
    return `<img src="${BRAND_LOGOS.stacked}" alt="BiteFlow Operational POS" class="${dims} w-auto select-none" />`;
  }

  if (variant === "mono") {
    const dims = size === "sm" ? "h-7" : size === "lg" ? "h-11" : "h-9";
    return `<img src="${BRAND_LOGOS.monoWhite}" alt="BiteFlow" class="${dims} w-auto select-none" />`;
  }

  // Default: horizontal lockup (ikon + wordmark + opsional subjudul halaman)
  if (!subtitle) {
    const dims = size === "sm" ? "h-7" : size === "lg" ? "h-11" : "h-9";
    return `<img src="${BRAND_LOGOS.horizontal}" alt="BiteFlow" class="${dims} w-auto select-none" />`;
  }

  const iconDims = size === "sm" ? "w-7 h-7" : size === "lg" ? "w-11 h-11" : "w-9 h-9";
  return `
    <div class="flex items-center gap-2.5">
      <img src="${BRAND_LOGOS.mark}" alt="BiteFlow" class="${iconDims} shrink-0 select-none" />
      <div>
        <div class="font-semibold text-slate-900 text-sm leading-tight tracking-tight">
          Bite<span class="text-sky-600">Flow</span>
        </div>
        <div class="text-[11px] font-medium text-slate-500">${subtitle}</div>
      </div>
    </div>
  `;
}
