import { formatRupiah } from "/js/api.js";
import { Mascot } from "/components/atoms/Mascot.js";
import { QtyStepper } from "/components/molecules/QtyStepper.js";

export function MenuVariantCard({ variant, qty }) {
  const outOfStock = variant.stockQuantity <= 0;
  const selected = qty > 0;
  const cardCls = selected
    ? "bg-sky-50/40 border border-sky-300"
    : "surface-card hover:border-sky-200";

  return `
    <div class="rounded-2xl p-3.5 transition flex items-center justify-between gap-3 ${cardCls} ${outOfStock ? "opacity-55" : ""}">
      <div class="flex items-center gap-3 min-w-0">
        <div class="w-10 h-10 rounded-xl bg-amber-50/80 border border-amber-100/80 flex items-center justify-center shrink-0">
          ${Mascot({ type: "ball", sizeClass: "w-8 h-8" })}
        </div>
        <div class="min-w-0">
          <div class="font-semibold text-slate-800 text-sm truncate">${variant.name}</div>
          <div class="flex items-center gap-2 mt-0.5">
            <span class="text-xs font-semibold text-sky-600 tabular-nums">${formatRupiah(variant.price)}</span>
            <span class="text-[11px] ${outOfStock ? "text-rose-500 font-medium" : "text-slate-400"}">
              ${outOfStock ? "Stok habis" : `Stok ${variant.stockQuantity}`}
            </span>
          </div>
        </div>
      </div>
      ${QtyStepper({ id: variant.id, qty, max: variant.stockQuantity })}
    </div>
  `;
}
