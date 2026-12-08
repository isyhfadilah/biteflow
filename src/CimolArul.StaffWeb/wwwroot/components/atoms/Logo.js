export const BRAND_MARK_SRC = "/images/brand/biteflow-mark.png";

/**
 * Reusable BiteFlow Logo Atom (Studio Brand Identity)
 * @param {"mark" | "horizontal" | "stacked" | "mono"} variant
 * @param {"sm" | "md" | "lg"} size
 * @param {string} subtitle - Opsional, dipakai pada variant "horizontal"
 */
export function Logo({ variant = "horizontal", size = "md", subtitle = "" } = {}) {
  const markSizes = {
    sm: "w-7 h-7 rounded-lg",
    md: "w-9 h-9 rounded-xl",
    lg: "w-14 h-14 rounded-2xl"
  };
  const markCls = markSizes[size] || markSizes.md;

  if (variant === "mark") {
    return `<img src="${BRAND_MARK_SRC}" alt="BiteFlow" class="${markCls} object-cover shrink-0 select-none" />`;
  }

  if (variant === "stacked") {
    const iconCls = size === "sm" ? "w-11 h-11 rounded-xl" : size === "lg" ? "w-20 h-20 rounded-3xl" : "w-16 h-16 rounded-2xl";
    const textCls = size === "sm" ? "text-base" : size === "lg" ? "text-2xl" : "text-xl";
    return `
      <div class="inline-flex flex-col items-center gap-2 select-none">
        <img src="${BRAND_MARK_SRC}" alt="BiteFlow" class="${iconCls} object-cover" />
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
        <img src="${BRAND_MARK_SRC}" alt="BiteFlow" class="${markCls} object-cover ring-2 ring-white/30 shrink-0" />
        <span class="font-bold text-white ${textCls} tracking-tight">BiteFlow</span>
      </div>
    `;
  }

  // Default: horizontal lockup
  const textCls = size === "sm" ? "text-sm" : size === "lg" ? "text-xl" : "text-[15px]";
  return `
    <div class="inline-flex items-center gap-2.5 select-none">
      <img src="${BRAND_MARK_SRC}" alt="BiteFlow" class="${markCls} object-cover shrink-0" />
      <div>
        <div class="font-bold text-slate-900 ${textCls} leading-tight tracking-tight">
          Bite<span class="text-sky-600">Flow</span>
        </div>
        ${subtitle ? `<div class="text-[11px] font-medium text-slate-500 leading-tight mt-0.5">${subtitle}</div>` : ""}
      </div>
    </div>
  `;
}
