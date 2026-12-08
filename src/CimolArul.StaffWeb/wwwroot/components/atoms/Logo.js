export const BRAND_MARK_SRC = "/images/brand/biteflow-mark.svg?v=7";
export const BRAND_MARK_WHITE_SRC = "/images/brand/biteflow-mark-white.svg?v=7";

/**
 * Reusable BiteFlow Logo Atom (1-Color Negative-Space Identity)
 * @param {"mark" | "horizontal" | "stacked" | "mono"} variant
 * @param {"sm" | "md" | "lg"} size
 * @param {string} subtitle - Opsional, dipakai pada variant "horizontal"
 */
export function Logo({ variant = "horizontal", size = "md", subtitle = "" } = {}) {
  const markSizes = {
    sm: "w-7 h-7",
    md: "w-9 h-9",
    lg: "w-14 h-14"
  };
  const markCls = markSizes[size] || markSizes.md;

  if (variant === "mark") {
    return `<img src="${BRAND_MARK_SRC}" alt="BiteFlow" class="${markCls} shrink-0 select-none" />`;
  }

  if (variant === "stacked") {
    const iconCls = size === "sm" ? "w-11 h-11" : size === "lg" ? "w-20 h-20" : "w-16 h-16";
    const textCls = size === "sm" ? "text-base" : size === "lg" ? "text-2xl" : "text-xl";
    return `
      <div class="inline-flex flex-col items-center gap-2 select-none">
        <img src="${BRAND_MARK_SRC}" alt="BiteFlow" class="${iconCls}" />
        <div class="text-center leading-tight">
          <div class="font-bold text-slate-900 ${textCls} tracking-tight">
            Bite<span class="text-sky-600">Flow</span>
          </div>
          <div class="text-[10px] font-semibold tracking-[0.18em] text-slate-400 uppercase mt-0.5">
            Operational POS
          </div>
        </div>
      </div>
    `;
  }

  if (variant === "mono") {
    const textCls = size === "sm" ? "text-sm" : size === "lg" ? "text-xl" : "text-base";
    return `
      <div class="inline-flex items-center gap-2.5 select-none">
        <img src="${BRAND_MARK_WHITE_SRC}" alt="BiteFlow" class="${markCls} shrink-0" />
        <span class="font-bold text-white ${textCls} tracking-tight">BiteFlow</span>
      </div>
    `;
  }

  const textCls = size === "sm" ? "text-sm" : size === "lg" ? "text-xl" : "text-[15px]";
  return `
    <div class="inline-flex items-center gap-2.5 select-none">
      <img src="${BRAND_MARK_SRC}" alt="BiteFlow" class="${markCls} shrink-0" />
      <div>
        <div class="font-bold text-slate-900 ${textCls} leading-tight tracking-tight">
          Bite<span class="text-sky-600">Flow</span>
        </div>
        ${subtitle ? `<div class="text-[11px] font-medium text-slate-500 leading-tight mt-0.5">${subtitle}</div>` : ""}
      </div>
    </div>
  `;
}
