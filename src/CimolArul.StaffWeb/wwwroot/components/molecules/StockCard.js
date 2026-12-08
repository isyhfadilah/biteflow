import { formatRupiah } from "/js/api.js";
import { Badge } from "/components/atoms/Badge.js";
import { Button } from "/components/atoms/Button.js";

export function StockCard({ variant }) {
  const lowStock = variant.stockQuantity <= 10;
  return `
    <div class="bg-white rounded-2xl border border-sky-100 p-4 shadow-sm space-y-3">
      <div class="flex items-start justify-between gap-2">
        <div>
          <div class="font-bold text-slate-800 text-sm">${variant.name}</div>
          <div class="text-xs text-sky-600 font-semibold">${formatRupiah(variant.price)}</div>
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
