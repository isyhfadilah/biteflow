import { Button } from "/components/atoms/Button.js";

export function createStockModal(targetEl, { onSave }) {
  targetEl.innerHTML = `
    <div id="stock-modal-backdrop" class="hidden fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-3">
      <div class="bg-white rounded-3xl shadow-xl w-full max-w-sm p-5 border border-sky-100">
        <h3 id="stock-modal-title" class="text-base font-bold text-slate-900">Update Stok</h3>
        <p id="stock-modal-subtitle" class="text-xs text-slate-500 mb-4"></p>

        <form id="stock-modal-form" class="space-y-3">
          <input type="hidden" id="stock-modal-variant-id" />
          <input type="hidden" id="stock-modal-mode" />
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1" for="stock-modal-qty">Jumlah Stok Siap Jual</label>
            <input id="stock-modal-qty" type="number" min="0" required
                   class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1" for="stock-modal-note">Keterangan / Alasan</label>
            <input id="stock-modal-note" type="text" required
                   class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400" />
          </div>
          <div class="flex gap-2 pt-2">
            ${Button({ id: "stock-modal-cancel", label: "Batal", variant: "neutral", className: "flex-1 py-2.5 text-xs" })}
            ${Button({ type: "submit", label: "Simpan", variant: "primary", className: "flex-1 py-2.5 text-xs" })}
          </div>
        </form>
      </div>
    </div>
  `;

  const backdrop = targetEl.querySelector("#stock-modal-backdrop");
  const form = targetEl.querySelector("#stock-modal-form");

  const close = () => backdrop.classList.add("hidden");

  targetEl.querySelector("#stock-modal-cancel").addEventListener("click", close);

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = Number(targetEl.querySelector("#stock-modal-variant-id").value);
    const mode = targetEl.querySelector("#stock-modal-mode").value;
    const qty = Number(targetEl.querySelector("#stock-modal-qty").value);
    const note = targetEl.querySelector("#stock-modal-note").value.trim();
    await onSave({ id, mode, qty, note, close });
  });

  return {
    open(variant, mode) {
      targetEl.querySelector("#stock-modal-variant-id").value = variant.id;
      targetEl.querySelector("#stock-modal-mode").value = mode;
      targetEl.querySelector("#stock-modal-title").textContent =
        mode === "initial" ? "Catat Stok Awal" : "Koreksi Stok Fisik";
      targetEl.querySelector("#stock-modal-subtitle").textContent =
        `${variant.name} (Saat ini: ${variant.stockQuantity})`;
      targetEl.querySelector("#stock-modal-qty").value = variant.stockQuantity;
      targetEl.querySelector("#stock-modal-note").value =
        mode === "initial" ? "Stok awal hari ini" : "";
      backdrop.classList.remove("hidden");
    },
    close
  };
}
