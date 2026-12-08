export const BRAND_LOGOS = {
  mark: "/images/brand/biteflow-mark.svg?v=8",
  markWhite: "/images/brand/biteflow-mark-white.svg?v=8",
  horizontal: "/images/brand/biteflow-horizontal.svg?v=8",
  stacked: "/images/brand/biteflow-stacked.svg?v=8",
  horizontalWhite: "/images/brand/biteflow-horizontal-white.svg?v=8"
};

/**
 * Reusable BiteFlow Logo Atom (1-Color Monoline 'b+f' + Bricolage Grotesque Wordmark)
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
    const iconCls = size === "sm" ? "w-11 h-11" : size === "lg" ? "w-16 h-16" : "w-14 h-14";
    const textCls = size === "sm" ? "text-xl" : size === "lg" ? "text-3xl" : "text-2xl";
    return `
      <div class="inline-flex flex-col items-center gap-1.5 select-none">
        <img src="${BRAND_LOGOS.mark}" alt="BiteFlow" class="${iconCls}" />
        <div class="text-center leading-tight">
          <div class="font-brand font-extrabold text-slate-900 ${textCls}">
            Bite<span class="text-sky-600">Flow</span>
          </div>
          <div class="text-[10px] font-semibold tracking-[0.2em] text-slate-400 uppercase mt-0.5">
            Operational POS
          </div>
        </div>
      </div>
    `;
  }

  if (variant === "mono") {
    const iconCls = size === "sm" ? "w-7 h-7" : size === "lg" ? "w-11 h-11" : "w-9 h-9";
    const textCls = size === "sm" ? "text-base" : size === "lg" ? "text-2xl" : "text-xl";
    return `
      <div class="inline-flex items-center gap-2 select-none">
        <img src="${BRAND_LOGOS.markWhite}" alt="BiteFlow" class="${iconCls} shrink-0" />
        <span class="font-brand font-extrabold text-white ${textCls}">BiteFlow</span>
      </div>
    `;
  }

  const markCls = size === "sm" ? "w-7 h-7" : size === "lg" ? "w-11 h-11" : "w-8 h-8";
  const textCls = size === "sm" ? "text-base" : size === "lg" ? "text-2xl" : "text-lg";
  return `
    <div class="inline-flex items-center gap-2 select-none">
      <img src="${BRAND_LOGOS.mark}" alt="BiteFlow" class="${markCls} shrink-0" />
      <div>
        <div class="font-brand font-extrabold text-slate-900 ${textCls} leading-none">
          Bite<span class="text-sky-600">Flow</span>
        </div>
        ${subtitle ? `<div class="text-[11px] font-medium text-slate-500 leading-tight mt-0.5">${subtitle}</div>` : ""}
      </div>
    </div>
  `;
}
