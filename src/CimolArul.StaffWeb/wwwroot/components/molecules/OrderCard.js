import { formatRupiah, formatTime } from "/js/api.js";
import { Badge } from "/components/atoms/Badge.js";
import { Button } from "/components/atoms/Button.js";

export function OrderCard({ order }) {
  const itemsHtml = order.items
    .map(
      (i) =>
        `<li class="flex items-start justify-between gap-2 text-xs py-1 border-b border-slate-50 last:border-0">
          <div>
            <div class="text-slate-800 font-medium">${i.quantity}x ${i.variantName}</div>
            <div class="text-[11px] text-amber-700 font-medium">Bumbu: ${i.flavorSummary}</div>
          </div>
          <span class="font-medium text-slate-700 tabular-nums shrink-0">${formatRupiah(i.subtotal)}</span>
        </li>`
    )
    .join("");

  let actionsHtml = "";
  if (order.status === "Menunggu") {
    actionsHtml = `
      <div class="flex gap-2 pt-3 border-t border-slate-100">
        ${Button({ label: "Mulai Proses", variant: "primary", className: "flex-1 py-2 text-xs", attrs: `data-action="process" data-id="${order.id}"` })}
        ${Button({ label: "Batal", variant: "dangerSoft", className: "px-3.5 py-2 text-xs", attrs: `data-action="cancel" data-id="${order.id}"` })}
      </div>`;
  } else if (order.status === "Diproses") {
    actionsHtml = `
      <div class="pt-3 border-t border-slate-100">
        ${Button({ label: "Tandai Selesai", variant: "success", className: "w-full py-2 text-xs", attrs: `data-action="complete" data-id="${order.id}"` })}
      </div>`;
  }

  return `
    <div class="surface-card order-card-stripe order-stripe-${order.status} rounded-2xl pl-4 pr-4 py-3.5 space-y-2.5">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-2">
          <span class="font-display px-2.5 py-0.5 rounded-lg bg-slate-900 text-white font-semibold text-sm tracking-tight">${order.queueCode}</span>
          <span class="text-xs text-slate-400">${formatTime(order.createdAtUtc)} WIB · ${order.totalDoughGrams}g</span>
        </div>
        ${Badge({ label: order.status, variant: order.status })}
      </div>
      <ul class="space-y-0.5 pt-0.5">${itemsHtml}</ul>
      ${order.notes ? `<div class="text-xs bg-amber-50/70 text-amber-800 border border-amber-100 px-2.5 py-1.5 rounded-lg">Catatan: ${order.notes}</div>` : ""}
      <div class="flex justify-between items-center pt-2 border-t border-dashed border-slate-200/80">
        <span class="text-xs text-slate-500">Total Pesanan</span>
        <span class="font-display text-base font-semibold text-sky-600 tabular-nums">${formatRupiah(order.totalAmount)}</span>
      </div>
      ${actionsHtml}
    </div>
  `;
}
