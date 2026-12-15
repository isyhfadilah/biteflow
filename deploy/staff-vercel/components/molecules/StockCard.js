import { formatRupiah } from "/js/api.js";
import { Badge } from "/components/atoms/Badge.js";
import { Button } from "/components/atoms/Button.js";
import { Mascot } from "/components/atoms/Mascot.js";

export function StockCard({ variant }) {
  const lowStock = variant.stockQuantity <= 10;
  return `
    <div class="surface-card rounded-2xl p-4 space-y-3">
      <div class="flex items-center justify-between gap-3">
        <div class="flex items-center gap-3 min-w-0">
          <div class="w-10 h-10 rounded-xl bg-amber-50/80 border border-amber-100/80 flex items-center justify-center shrink-0">
            ${Mascot({ type: "ball", sizeClass: "w-8 h-8" })}
          </div>
          <div class="min-w-0">
            <div class="font-semibold text-slate-800 text-sm truncate">${variant.name}</div>
            <div class="text-xs text-sky-600 font-medium tabular-nums">${formatRupiah(variant.price)}</div>
          </div>
        </div>
        ${Badge({ label: `Stok: ${variant.stockQuantity}`, variant: lowStock ? "rose" : "sky" })}
      </div>
      <div class="grid grid-cols-2 gap-2">
        ${Button({ label: "Stok Awal", variant: "soft", className: "py-2 text-xs", attrs: `data-action="initial" data-id="${variant.id}"` })}
        ${Button({ label: "Koreksi Fisik", variant: "neutral", className: "py-2 text-xs", attrs: `data-action="correct" data-id="${variant.id}"` })}
      </div>
    </div>
  `;
}
