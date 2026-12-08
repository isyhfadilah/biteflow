import { formatRupiah } from "/js/api.js";
import { QtyStepper } from "/components/molecules/QtyStepper.js";

export function MenuVariantCard({ variant, qty }) {
  const outOfStock = variant.stockQuantity <= 0;
  return `
    <div class="bg-white rounded-2xl border border-sky-100 p-3.5 shadow-sm flex items-center justify-between gap-3 ${outOfStock ? "opacity-55" : ""}">
      <div class="min-w-0">
        <div class="font-bold text-slate-800 text-sm truncate">${variant.name}</div>
        <div class="text-xs font-semibold text-sky-600 mt-0.5">${formatRupiah(variant.price)}</div>
        <div class="text-[11px] text-slate-500">
          Stok siap jual:
          <strong class="${outOfStock ? "text-rose-600" : "text-slate-700"}">${variant.stockQuantity}</strong>
        </div>
      </div>
      ${QtyStepper({ id: variant.id, qty, max: variant.stockQuantity })}
    </div>
  `;
}
