import { formatRupiah, formatTime } from "/js/api.js";
import { Badge } from "/components/atoms/Badge.js";
import { Button } from "/components/atoms/Button.js";

export function OrderCard({ order }) {
  const itemsHtml = order.items
    .map(
      (i) =>
        `<li class="flex justify-between text-xs text-slate-600">
          <span>${i.quantity}x ${i.variantName}</span>
          <span>${formatRupiah(i.subtotal)}</span>
        </li>`
    )
    .join("");

  let actionsHtml = "";
  if (order.status === "Menunggu") {
    actionsHtml = `
      <div class="flex gap-2 pt-3 border-t border-slate-100">
        ${Button({ label: "Mulai Proses", variant: "primary", className: "flex-1 py-2.5 text-xs", attrs: `data-action="process" data-id="${order.id}"` })}
        ${Button({ label: "Batal", variant: "dangerSoft", className: "px-3.5 py-2.5 text-xs", attrs: `data-action="cancel" data-id="${order.id}"` })}
      </div>`;
  } else if (order.status === "Diproses") {
    actionsHtml = `
      <div class="pt-3 border-t border-slate-100">
        ${Button({ label: "Tandai Selesai", variant: "success", className: "w-full py-2.5 text-xs", attrs: `data-action="complete" data-id="${order.id}"` })}
      </div>`;
  }

  return `
    <div class="bg-white rounded-2xl border border-sky-100 p-4 shadow-sm space-y-2.5">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-2">
          <span class="px-2.5 py-1 rounded-lg bg-sky-100 text-sky-800 font-extrabold text-sm">${order.queueCode}</span>
          <span class="text-xs text-slate-400">${formatTime(order.createdAtUtc)}</span>
        </div>
        ${Badge({ label: order.status, variant: order.status })}
      </div>
      <ul class="space-y-1">${itemsHtml}</ul>
      ${order.notes ? `<div class="text-xs bg-sky-50 text-sky-800 px-2.5 py-1.5 rounded-lg">Catatan: ${order.notes}</div>` : ""}
      <div class="flex justify-between text-sm font-bold text-slate-900 pt-1">
        <span>Total</span><span>${formatRupiah(order.totalAmount)}</span>
      </div>
      ${actionsHtml}
    </div>
  `;
}
