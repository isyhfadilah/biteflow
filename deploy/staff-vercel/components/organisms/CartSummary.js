import { formatRupiah } from "/js/api.js";
import { Button } from "/components/atoms/Button.js";
import { Mascot } from "/components/atoms/Mascot.js";

export function renderCartSummary(targetEl, { items, notes, onRemoveItem, onReset, onSubmit, onNotesChange }) {
  const total = items.reduce((sum, item) => sum + item.portion.price * item.quantity, 0);
  const totalPorsi = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalGrams = items.reduce((sum, item) => sum + item.portion.doughGramsPerPortion * item.quantity, 0);

  const itemsHtml =
    items.length === 0
      ? `<div class="flex items-center gap-3 py-1.5">
           ${Mascot({ type: "ball", sizeClass: "w-10 h-10 opacity-85" })}
           <div class="text-xs text-slate-400 leading-relaxed">
             Keranjang masih kosong.<br/>Pilih ukuran porsi & bumbu di atas, lalu tekan <span class="text-sky-600 font-medium">Tambah</span>.
           </div>
         </div>`
      : items
          .map(
            (item, idx) => `
              <div class="flex items-start justify-between gap-2 py-2 border-b border-slate-100 last:border-0">
                <div class="min-w-0">
                  <div class="text-xs font-semibold text-slate-800">
                    ${item.quantity}x ${item.portion.name}
                  </div>
                  <div class="text-[11px] text-sky-600 mt-0.5">
                    Bumbu: ${item.flavors.join(", ")}
                  </div>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                  <span class="text-xs font-medium text-slate-700 tabular-nums">${formatRupiah(item.portion.price * item.quantity)}</span>
                  <button data-remove-idx="${idx}" class="text-slate-400 hover:text-rose-500 text-xs font-semibold px-1" title="Hapus">&times;</button>
                </div>
              </div>
            `
          )
          .join("");

  targetEl.innerHTML = `
    <div class="surface-card rounded-2xl p-4 space-y-3">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-2">
          <span class="font-semibold text-slate-800 text-sm">Ringkasan Pesanan</span>
          ${totalPorsi > 0 ? `<span class="px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 text-[11px] font-medium">${totalPorsi} porsi · ${totalGrams}g</span>` : ""}
        </div>
        ${items.length > 0 ? `<button id="cart-reset-btn" class="text-xs text-rose-500 hover:text-rose-600 font-medium">Reset</button>` : ""}
      </div>

      <div>${itemsHtml}</div>

      <input id="cart-notes-input" type="text" value="${notes || ""}"
             placeholder="Catatan tambahan (mis. pisah bumbu, goreng kering)"
             class="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50/60 text-xs placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-300 focus:border-sky-300" />

      <div class="flex items-center justify-between pt-1">
        <span class="text-xs font-medium text-slate-500">Total Bayar</span>
        <span class="font-display text-lg font-semibold text-sky-600 tabular-nums">${formatRupiah(total)}</span>
      </div>

      ${Button({
        id: "cart-submit-btn",
        label: "Simpan Pesanan & Buat Antrean",
        variant: "primary",
        disabled: items.length === 0,
        className: "w-full py-3 text-sm"
      })}
    </div>
  `;

  const resetBtn = targetEl.querySelector("#cart-reset-btn");
  if (resetBtn) resetBtn.addEventListener("click", onReset);
  targetEl.querySelector("#cart-submit-btn").addEventListener("click", onSubmit);
  targetEl.querySelector("#cart-notes-input").addEventListener("input", (e) => onNotesChange(e.target.value));
  targetEl.querySelectorAll("button[data-remove-idx]").forEach((btn) => {
    btn.addEventListener("click", () => onRemoveItem(Number(btn.dataset.removeIdx)));
  });
}
