import { formatRupiah } from "/js/api.js";
import { Button } from "/components/atoms/Button.js";
import { Mascot } from "/components/atoms/Mascot.js";

export function renderCartSummary(targetEl, { entries, notes, onReset, onSubmit, onNotesChange }) {
  const total = entries.reduce((sum, { variant, qty }) => sum + variant.price * qty, 0);
  const totalPorsi = entries.reduce((sum, { qty }) => sum + qty, 0);

  const itemsHtml =
    entries.length === 0
      ? `<div class="flex items-center gap-3 py-1.5">
           ${Mascot({ type: "ball", sizeClass: "w-10 h-10 opacity-85" })}
           <div class="text-xs text-slate-400 leading-relaxed">
             Keranjang masih kosong.<br/>Ketuk <span class="text-sky-600 font-medium">+</span> pada varian cimol di atas.
           </div>
         </div>`
      : entries
          .map(
            ({ variant, qty }) => `
              <div class="flex justify-between items-center py-1 border-b border-slate-100 last:border-0">
                <span class="text-slate-600">${qty}x ${variant.name}</span>
                <span class="font-medium text-slate-800 tabular-nums">${formatRupiah(variant.price * qty)}</span>
              </div>
            `
          )
          .join("");

  targetEl.innerHTML = `
    <div class="surface-card rounded-2xl p-4 space-y-3">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-2">
          <span class="font-semibold text-slate-800 text-sm">Ringkasan Pesanan</span>
          ${totalPorsi > 0 ? `<span class="px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 text-[11px] font-medium">${totalPorsi} porsi</span>` : ""}
        </div>
        ${entries.length > 0 ? `<button id="cart-reset-btn" class="text-xs text-rose-500 hover:text-rose-600 font-medium">Reset</button>` : ""}
      </div>

      <div class="text-xs space-y-1">${itemsHtml}</div>

      <input id="cart-notes-input" type="text" value="${notes || ""}"
             placeholder="Catatan pelanggan (mis. pedas level 2, daun jeruk)"
             class="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50/60 text-xs placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-300 focus:border-sky-300" />

      <div class="flex items-center justify-between pt-1">
        <span class="text-xs font-medium text-slate-500">Total Bayar</span>
        <span class="font-display text-lg font-semibold text-sky-600 tabular-nums">${formatRupiah(total)}</span>
      </div>

      ${Button({
        id: "cart-submit-btn",
        label: "Simpan Pesanan & Buat Antrean",
        variant: "primary",
        disabled: entries.length === 0,
        className: "w-full py-3 text-sm"
      })}
    </div>
  `;

  const resetBtn = targetEl.querySelector("#cart-reset-btn");
  if (resetBtn) resetBtn.addEventListener("click", onReset);
  targetEl.querySelector("#cart-submit-btn").addEventListener("click", onSubmit);
  targetEl.querySelector("#cart-notes-input").addEventListener("input", (e) => onNotesChange(e.target.value));
}
