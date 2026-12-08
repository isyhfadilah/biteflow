import { formatRupiah } from "/js/api.js";
import { Button } from "/components/atoms/Button.js";

export function renderCartSummary(targetEl, { entries, notes, onReset, onSubmit, onNotesChange }) {
  const total = entries.reduce((sum, { variant, qty }) => sum + variant.price * qty, 0);

  const itemsHtml =
    entries.length === 0
      ? `<p class="text-slate-400">Belum ada varian dipilih.</p>`
      : entries
          .map(
            ({ variant, qty }) => `
              <div class="flex justify-between">
                <span>${qty}x ${variant.name}</span>
                <span class="font-semibold">${formatRupiah(variant.price * qty)}</span>
              </div>
            `
          )
          .join("");

  targetEl.innerHTML = `
    <div class="bg-white rounded-2xl border border-sky-100 p-4 shadow-sm space-y-3">
      <div class="flex items-center justify-between">
        <span class="text-xs font-semibold text-slate-500">Ringkasan Keranjang</span>
        <button id="cart-reset-btn" class="text-xs text-rose-500 hover:text-rose-600 font-semibold">Reset</button>
      </div>
      <div class="text-xs text-slate-600 space-y-1.5">${itemsHtml}</div>
      <input id="cart-notes-input" type="text" value="${notes || ""}"
             placeholder="Catatan (mis. pedas level 2, tanpa daun jeruk)"
             class="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-400" />
      <div class="flex items-center justify-between pt-1">
        <span class="text-sm font-bold text-slate-700">Total</span>
        <span class="text-lg font-extrabold text-sky-600">${formatRupiah(total)}</span>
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

  targetEl.querySelector("#cart-reset-btn").addEventListener("click", onReset);
  targetEl.querySelector("#cart-submit-btn").addEventListener("click", onSubmit);
  targetEl.querySelector("#cart-notes-input").addEventListener("input", (e) => onNotesChange(e.target.value));
}
